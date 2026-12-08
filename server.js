const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cookieParser = require('cookie-parser');

const { startScheduler } = require('./src/scheduler');
const authRoutes = require('./src/routes/auth');
const domainRoutes = require('./src/routes/domains');
const groupRoutes = require('./src/routes/groups');
const toolsRoutes = require('./src/routes/tools');
const alertEmailsRoutes = require('./src/routes/alertEmails');
const certificatesRoutes = require('./src/routes/certificates');
const ssltoolsRoutes = require('./src/routes/ssltools');
const teamsGraphRoutes = require('./src/routes/teamsGraph');
const whatsappRoutes = require('./src/routes/whatsapp');
const { router: billingRoutes, handleWebhook, handleRazorpayWebhook, handleDodoWebhook } = require('./src/routes/billing');
const jwt = require('jsonwebtoken');
const { COOKIE_NAME, JWT_SECRET } = require('./src/auth');
const { db } = require('./src/db');
const { securityHeadersMiddleware } = require('./src/security');
const { trackPageViewMiddleware, trackAction } = require('./src/analyticsTracker');
const { TOOLS_META, renderToolPage, renderToolsHubPage } = require('./src/seoToolsPages');

const app = express();
app.disable('x-powered-by');
app.use(securityHeadersMiddleware);

// Payment webhooks need the raw body for signature verification — must be
// registered BEFORE express.json().
app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), handleWebhook);
app.post('/api/billing/razorpay/webhook', express.raw({ type: 'application/json' }), handleRazorpayWebhook);
app.post('/api/billing/dodo/webhook', express.raw({ type: 'application/json' }), handleDodoWebhook);

app.use(express.json());
app.use(cookieParser());
app.use(trackPageViewMiddleware);

// Client-side analytics event beacon (for tracking interactive buttons/tabs)
app.post('/api/analytics/track', (req, res) => {
  const { action, path: eventPath, metadata } = req.body || {};
  if (!action) return res.status(400).json({ error: 'Missing action' });

  let userId = null;
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded?.uid || null;
    } catch (_) {}
  }

  trackAction({
    req,
    userId,
    actionType: String(action),
    path: eventPath || req.headers['referer'] || '/',
    metadata
  });

  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/domains', domainRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/tools', toolsRoutes);
app.use('/api/alert-emails', alertEmailsRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/ssltools', ssltoolsRoutes);
app.use('/api/integrations/teams', teamsGraphRoutes);
app.use('/api/integrations/whatsapp', whatsappRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// If already logged in, redirect away from login/signup straight to dashboard
async function redirectIfLoggedIn(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload && payload.uid) {
      const user = await db.getOne('SELECT id FROM users WHERE id = ?', [payload.uid]);
      if (user) {
        return res.redirect('/dashboard');
      }
    }
  } catch (_) {}
  next();
}

app.get(['/login', '/login.html', '/signup', '/signup.html'], redirectIfLoggedIn);

// Dedicated indexable SEO tool pages (Option A: clean URLs without #hash redirects)
app.get(['/tools', '/tools.html'], (req, res) => {
  const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  res.redirect(301, '/dns-lookup' + qs);
});

app.get('/ssltools', (req, res) => {
  res.redirect(301, '/ssl-tools');
});

app.get('/ssl-tools', (req, res) => {
  res.type('html').send(renderToolsHubPage());
});

for (const tool of TOOLS_META) {
  app.get('/' + tool.slug, (req, res) => {
    res.type('html').send(renderToolPage(tool.slug));
  });
}

// Admin panel is isolated in dedicated container (harisree-admin-panel on port 3005)
// Explicitly reject any admin URLs on this customer container with 404 Not Found
app.all(['/admin', '/admin.html', '/admin/*', '/api/admin', '/api/admin/*'], (req, res) => {
  res.status(404).send('Not Found');
});

// Clean URLs: redirect any request ending in .html (e.g. /dashboard.html -> /dashboard, /index.html -> /)
app.use((req, res, next) => {
  if (req.path === '/index.html') {
    const query = req.url.slice(req.path.length);
    return res.redirect(301, '/' + query);
  }
  if (req.path.endsWith('.html')) {
    const cleanPath = req.path.slice(0, -5);
    const query = req.url.slice(req.path.length);
    return res.redirect(301, cleanPath + query);
  }
  next();
});

// Microsoft Identity Association for Azure Publisher Domain Verification
app.get('/.well-known/microsoft-identity-association.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.sendFile(path.join(__dirname, 'public', '.well-known', 'microsoft-identity-association.json'));
});

// Serve static assets with automatic .html extension resolution for clean URLs
app.use(express.static(path.join(__dirname, 'public'), {
  dotfiles: 'allow',
  extensions: ['html']
}));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// Catch-all error handler — without this, an unexpected throw inside a route
// bubbles up and can take the whole process down, turning one bad request
// into a site-wide 502.
app.use((err, req, res, next) => {
  console.error('[server] unhandled route error:', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Something went wrong on our end.' });
});

// Last-resort guards so a stray async rejection can't kill the server.
process.on('unhandledRejection', (reason) => {
  console.error('[server] unhandled promise rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[server] uncaught exception:', err);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`SSL Alerts listening on port ${PORT}`);
  startScheduler();
});
