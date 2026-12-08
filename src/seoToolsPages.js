const APP_URL = 'https://sslalerts.info';

const TOOLS_META = [
  {
    slug: 'dns-lookup',
    shortName: 'DNS Lookup',
    category: 'DNS & Diagnostics',
    icon: '🌐',
    title: 'Free DNS Lookup Tool — Check A, AAAA, MX, TXT, CNAME & CAA Records',
    metaDescription: 'Instant online DNS record lookup for A, AAAA, CNAME, MX, NS, TXT, SOA, SRV, CAA, and PTR records. Free to use without signup.',
    keywords: 'dns lookup, dns record checker, check txt record, mx lookup, caa record checker, propagate dns check',
    h1: 'Free DNS Record Lookup',
    subtitle: 'Inspect A, AAAA, CNAME, CAA, MX, NS, PTR, SOA, SRV, and TXT records for any domain — no account required.',
    guideTitle: 'How DNS Record Lookup Helps Prevent Outages & SSL Failures',
    guideParagraphs: [
      'Before any TLS handshake happens, visitors rely on DNS records to locate your server IP address (A/AAAA), verify CDN routing (CNAME), authorize Certificate Authorities (CAA), and validate domain ownership (TXT records for Let\'s Encrypt or email SPF/DKIM).',
      'Misconfigured CAA records or stale CNAME entries are one of the leading silent causes of automated Let\'s Encrypt SSL renewal failures. Use this lookup tool to verify live DNS propagation immediately.'
    ],
    cliSnippet: 'dig +short example.com A\ndig +short _acme-challenge.example.com TXT\ndig +short example.com CAA',
    faqs: [
      {
        q: 'What DNS records are checked by this tool?',
        a: 'You can query ALL common record types at once or filter individually for A, AAAA, CNAME, CAA, MX, NS, PTR, SOA, SRV, and TXT records.'
      },
      {
        q: 'Why should I check CAA records for SSL certificates?',
        a: 'CAA (Certification Authority Authorization) records specify which Certificate Authorities can issue SSL certificates for your domain. If letsencrypt.org is missing when CAA records exist, automated renewals will fail.'
      },
      {
        q: 'How do I verify Let\'s Encrypt DNS-01 challenges?',
        a: 'Enter _acme-challenge.yourdomain.com and select the TXT filter pill to confirm your validation token has propagated publicly before verifying.'
      },
      {
        q: 'Does SSL Alerts monitor my SSL certificate automatically?',
        a: 'Yes. DNS resolution alone does not guarantee HTTPS works. Create a Free Forever account to monitor up to 5 domains with WhatsApp, Microsoft Teams, and Email alerts.'
      }
    ]
  },
  {
    slug: 'ssl-checker',
    shortName: 'SSL Checker',
    category: 'SSL Diagnostics',
    icon: '🔒',
    title: 'Free SSL Checker Online — Test Live SSL Certificate & Chain Installation',
    metaDescription: 'Check if an SSL certificate is properly installed on any website or custom port. Inspect expiration days left, TLS protocol, cipher suite, and trust chain with zero signup.',
    keywords: 'ssl checker, check ssl certificate, ssl installation checker, verify ssl chain, tls version test',
    h1: 'Live SSL Installation Checker',
    subtitle: 'Perform a real-time TLS handshake to inspect certificate expiry, issuer, cipher suite, and chain trust — no signup needed.',
    guideTitle: 'Why Checking Live SSL Installation Matters',
    guideParagraphs: [
      'Even after installing a new certificate on Nginx, Apache, Cloudflare, or a load balancer, missing intermediate certificates or misconfigured server blocks can cause mobile browsers and API clients to reject your site with trust errors.',
      'This checker connects directly over TLS (identical to a visitor\'s browser on port 443 or any custom port) to verify your leaf certificate, intermediate chain trust, negotiated TLS protocol (TLS 1.2 / 1.3), and exact remaining days.'
    ],
    cliSnippet: 'openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates -issuer -subject',
    faqs: [
      {
        q: 'How does the SSL Installation Checker work?',
        a: 'It establishes a live TLS connection to your hostname and port, reads the certificate presented by the server, checks whether the CA chain validates cleanly, and displays expiration dates and fingerprints.'
      },
      {
        q: 'Can I check non-standard ports besides 443?',
        a: 'Yes. Change the port number input (for example 8443, 465, or 993) to inspect mail servers, API gateways, or internal panels.'
      },
      {
        q: 'What happens if my SSL certificate expires?',
        a: 'Modern browsers block visitors with a full-screen security warning, breaking payments, webhooks, and APIs while causing an immediate drop in Google search rankings.'
      },
      {
        q: 'How can I get alerted before it expires?',
        a: 'Sign up for SSL Alerts Free Tier (free forever for 5 domains) to receive instant notifications on WhatsApp, Microsoft Teams, and Email before expiry.'
      }
    ]
  },
  {
    slug: 'certificate-decoder',
    shortName: 'Cert Decoder',
    category: 'SSL Diagnostics',
    icon: '🔍',
    title: 'Online SSL Certificate Decoder — Inspect X.509 PEM Certificates',
    metaDescription: 'Decode any X.509 SSL certificate in PEM format instantly. View Common Name (CN), SAN domains, Issuer, validity dates, serial number, and SHA-256 fingerprint.',
    keywords: 'ssl certificate decoder, decode x509 certificate, pem decoder online, view cert san domains, check certificate expiration pem',
    h1: 'SSL Certificate Decoder (X.509 PEM)',
    subtitle: 'Paste any PEM certificate block to decode Subject CN, SANs, issuer, expiration dates, key size, and fingerprints.',
    guideTitle: 'Inspecting PEM Certificates Before Deployment',
    guideParagraphs: [
      'SSL certificates delivered by Certificate Authorities are typically Base64-encoded X.509 PEM files starting with -----BEGIN CERTIFICATE-----. Reading raw Base64 manually is impossible without decoding.',
      'Decoding your certificate verifies you have the exact leaf certificate (not an intermediate CA), confirms all required subdomains are present under Subject Alternative Names (SANs), and checks expiration dates before pushing files to production.'
    ],
    cliSnippet: 'openssl x509 -in certificate.crt -text -noout',
    faqs: [
      {
        q: 'Are pasted certificates stored on your servers?',
        a: 'No. Diagnostic decoding happens transiently in memory and is immediately discarded after displaying your results.'
      },
      {
        q: 'What certificate format is supported?',
        a: 'Standard X.509 PEM format beginning with -----BEGIN CERTIFICATE----- and ending with -----END CERTIFICATE-----.'
      },
      {
        q: 'Why check Subject Alternative Names (SANs)?',
        a: 'Modern browsers ignore the legacy Common Name (CN) field and require every domain and subdomain (such as both example.com and www.example.com) to appear inside SANs.'
      },
      {
        q: 'Can I track private or internal certificates for expiration?',
        a: 'Yes. Inside your free SSL Alerts dashboard, click "+ Add internal certificate" to track expiry dates on internal PEM files unreachable from the public internet.'
      }
    ]
  },
  {
    slug: 'csr-decoder',
    shortName: 'CSR Decoder',
    category: 'SSL Diagnostics',
    icon: '📋',
    title: 'Online CSR Decoder — Verify Certificate Signing Requests',
    metaDescription: 'Decode and verify a Certificate Signing Request (CSR) PEM online. Inspect Common Name, Organization, SANs, RSA/ECDSA key size, and SPKI hash before buying an SSL certificate.',
    keywords: 'csr decoder, decode csr online, check csr details, inspect certificate signing request',
    h1: 'Certificate Signing Request (CSR) Decoder',
    subtitle: 'Verify the domain names, organization metadata, SANs, and public key hash inside any CSR before submitting to a CA.',
    guideTitle: 'Why Verify Your CSR Before Ordering a Certificate',
    guideParagraphs: [
      'A typo in your Common Name, missing country code, weak 1024-bit key, or missing SAN domain inside a Certificate Signing Request can delay certificate issuance or force re-keying with DigiCert, Sectigo, or GlobalSign.',
      'Paste your CSR block above to inspect every embedded X.509 subject field and confirm the cryptographic SPKI SHA-256 hash matches your private key.'
    ],
    cliSnippet: 'openssl req -in server.csr -noout -text',
    faqs: [
      {
        q: 'What is inside a CSR file?',
        a: 'A CSR contains your public key, Common Name (domain), Subject Alternative Names, optional organization details, and a cryptographic signature proving you hold the matching private key.'
      },
      {
        q: 'Should I ever paste my private key into a CSR decoder?',
        a: 'No! A CSR decoder only needs the public CSR block (-----BEGIN CERTIFICATE REQUEST-----). Never share private keys publicly.'
      },
      {
        q: 'What key size should I verify before submitting to a CA?',
        a: 'Most public Certificate Authorities require at least RSA 2048-bit (or ECDSA P-256) and will reject CSRs smaller than 2048 bits.'
      }
    ]
  },
  {
    slug: 'ssl-key-matcher',
    shortName: 'Key Matcher',
    category: 'SSL Diagnostics',
    icon: '🔑',
    title: 'Certificate Key Matcher — Check If Private Key Matches Certificate or CSR',
    metaDescription: 'Verify whether an SSL private key matches a certificate or CSR by comparing public key SPKI hashes and RSA/ECDSA modulus online. Instant and unstored.',
    keywords: 'certificate key matcher, ssl key match checker, check if private key matches certificate, modulus mismatch ssl',
    h1: 'Certificate & Private Key Matcher',
    subtitle: 'Check whether a certificate (or CSR) and private key form a valid cryptographic pair before reloading Nginx or Apache.',
    guideTitle: 'Eliminate "SSL: Key Values Mismatch" Server Crashes',
    guideParagraphs: [
      'Deploying a renewed SSL certificate with the wrong private key causes Nginx, Apache, or HAProxy to fail on reload with errors like "key values mismatch" or "SSL_CTX_use_PrivateKey_file failed".',
      'Our matcher computes the exact cryptographic SPKI SHA-256 fingerprint of both inputs (supporting both RSA and ECDSA keys) so you know with 100% certainty whether they match before touching production.'
    ],
    cliSnippet: 'openssl x509 -noout -modulus -in cert.crt | openssl md5\nopenssl rsa -noout -modulus -in private.key | openssl md5',
    faqs: [
      {
        q: 'Can I compare a CSR with a Private Key as well as a Certificate?',
        a: 'Yes! Paste any combination of Certificate + Private Key or CSR + Private Key to verify their public key hashes match.'
      },
      {
        q: 'Does this support ECC / ECDSA keys as well as RSA?',
        a: 'Yes. We compare standard SPKI public key hashes, so RSA, ECDSA, and Ed25519 keys all verify reliably.'
      },
      {
        q: 'Is my private key saved anywhere?',
        a: 'Never. Inputs are compared purely in memory for the single request and immediately discarded.'
      }
    ]
  },
  {
    slug: 'certificate-chain-validator',
    shortName: 'Chain Validator',
    category: 'SSL Diagnostics',
    icon: '🔗',
    title: 'SSL Certificate Chain Validator — Check Intermediate CA Ordering',
    metaDescription: 'Validate your fullchain PEM file online. Detect missing intermediate CAs, expired certificates in the chain, and wrong certificate ordering.',
    keywords: 'certificate chain validator, check ssl chain pem, fullchain validator, missing intermediate certificate',
    h1: 'SSL Certificate Chain Validator',
    subtitle: 'Paste your full certificate chain PEM to verify ordering, detect missing intermediates, and spot expired CA certs.',
    guideTitle: 'Fixing "Incomplete Certificate Chain" Warnings',
    guideParagraphs: [
      'If desktop Chrome trusts your site while Android phones, curl, or Python requests throw "unable to get local issuer certificate", your server is almost certainly missing an Intermediate CA in its fullchain file.',
      'Paste the combined PEM bundle above to inspect each level (Leaf -> Intermediate CA -> Root CA) and spot missing or expired links.'
    ],
    cliSnippet: 'openssl verify -CAfile chain.pem cert.pem',
    faqs: [
      {
        q: 'What is the correct order inside fullchain.pem?',
        a: 'Always place your domain leaf certificate first at the top of the file, followed by each Intermediate CA moving upward toward the Root CA.'
      },
      {
        q: 'Should the Root CA be included in the server bundle?',
        a: 'Usually no—browsers and OS trust stores already ship Root CAs. Serving the leaf plus all Intermediate CAs is optimal.'
      },
      {
        q: 'What does Chain Validator check?',
        a: 'It parses every certificate block in the PEM, labels each level (Leaf, Intermediate CA, Root CA), checks for expiration, and warns if intermediates are missing.'
      }
    ]
  },
  {
    slug: 'csr-generator',
    shortName: 'CSR Generator',
    category: 'Certificate Generator',
    icon: '📝',
    title: 'Free Online CSR Generator — Generate CSR & RSA Private Key Instantly',
    metaDescription: 'Generate a Certificate Signing Request (CSR) and RSA 2048/3072/4096-bit private key online without registration. Supports multi-domain SANs and instant .tar.gz download.',
    keywords: 'csr generator, generate csr online, create csr and private key, san csr generator, free ssl csr tool',
    h1: 'Free Online CSR & Private Key Generator',
    subtitle: 'Generate a ready-to-submit CSR and RSA private key (2048–4096 bit) with multi-domain SANs — zero signup, zero server storage.',
    guideTitle: 'Generate a CA-Ready CSR in Seconds',
    guideParagraphs: [
      'Buying a certificate from DigiCert, Sectigo, GlobalSign, or GoDaddy starts with generating a Certificate Signing Request (.csr) and a matching Private Key (.key).',
      'Fill in your primary domain, add optional SAN domains, and download a clean .tar.gz bundle containing your .csr, .key, and README. When used without signing in, nothing is stored on our servers.'
    ],
    cliSnippet: 'openssl req -new -newkey rsa:2048 -nodes -keyout example.com.key -out example.com.csr -subj "/C=IN/O=Company/CN=example.com"',
    faqs: [
      {
        q: 'Are guest-generated CSRs and Private Keys stored on SSL Alerts servers?',
        a: 'No. When you generate a CSR without signing in, files are delivered directly to your browser and are never written to our database or disk.'
      },
      {
        q: 'Can I include multiple domains (SANs) inside the CSR?',
        a: 'Yes. Click "+ Add Domain" to include www variants, subdomains, or extra hostnames in the Subject Alternative Name extension.'
      },
      {
        q: 'Which key size should I choose?',
        a: 'RSA 2048-bit is the fast industry standard accepted by every Certificate Authority. Choose 4096-bit for strict compliance environments.'
      },
      {
        q: 'Why create a Free Forever account?',
        a: 'Signed-in users get optional vault storage until renewal, plus 24/7 automated SSL expiry monitoring with WhatsApp, Microsoft Teams, and Email alerts for up to 5 domains free.'
      }
    ]
  },
  {
    slug: 'self-signed-certificate-generator',
    shortName: 'Self-Signed SSL',
    category: 'Certificate Generator',
    icon: '📜',
    title: 'Free Self-Signed SSL Certificate & Internal Root CA Generator',
    metaDescription: 'Generate a self-signed SSL certificate signed by a custom Internal Root CA (ca.crt), complete with SANs and Nginx/Apache configs. No signup required.',
    keywords: 'self signed certificate generator, internal root ca generator, localhost ssl generator, create self signed ssl with san',
    h1: 'Self-Signed SSL & Internal Root CA Generator',
    subtitle: 'Create an internal Root CA (ca.crt), SAN-enabled server cert, private key, and ready-to-paste Nginx/Apache configs without signup.',
    guideTitle: 'Trusted Localhost, Staging & Private Network SSL',
    guideParagraphs: [
      'Plain single-file self-signed certificates trigger annoying browser warnings on localhost and internal IPs. Instead, this generator creates a real two-tier PKI: a custom Internal Root CA (ca.crt) and a leaf certificate signed by it with full Subject Alternative Names (DNS names or private IPs like 192.168.x.x).',
      'Install ca.crt once in your OS/browser trust store and every internal service signed by it opens cleanly with a green padlock. Download your .tar.gz bundle ephemerally—nothing is stored on our servers for guests.'
    ],
    cliSnippet: 'openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -sha256 -days 365 -nodes -subj "/CN=internal.example.com"',
    faqs: [
      {
        q: 'Does this include Subject Alternative Names (SANs) for modern Chrome/Edge?',
        a: 'Yes! Chrome requires SAN entries (both DNS names and IP addresses) rather than relying solely on CN. Add internal hostnames or IPs via "+ Add DNS name or IP address".'
      },
      {
        q: 'What files are inside the downloaded .tar.gz bundle?',
        a: 'You receive ca.crt, domain.crt, domain.key, domain.csr, ready-to-use nginx.conf and apache.conf snippets, and a README guide.'
      },
      {
        q: 'Can I get expiry alerts for private/internal self-signed certs?',
        a: 'Yes! Sign up free and paste your PEM in Dashboard -> "+ Add internal certificate" to track internal certificates unreachable from the public internet.'
      }
    ]
  },
  {
    slug: 'letsencrypt-certificate-generator',
    shortName: "Let's Encrypt Generator",
    category: 'Certificate Generator',
    icon: '🔐',
    title: "Free Online Let's Encrypt SSL Certificate Generator (DNS-01 ACME)",
    metaDescription: "Generate free browser-trusted 90-day Let's Encrypt SSL certificates right from your browser using DNS-01 TXT verification. Zero server SSH or Certbot needed.",
    keywords: "lets encrypt certificate generator online, generate lets encrypt ssl browser, dns-01 ssl generator, free 90 day ssl cert",
    h1: "Free Let's Encrypt SSL Certificate Generator",
    subtitle: "Issue authentic 90-day browser-trusted SSL certificates via DNS-01 TXT verification — zero SSH or Certbot setup required.",
    guideTitle: "Issue Browser-Trusted SSL Without Touching Server CLI",
    guideParagraphs: [
      "Traditional Certbot setups require SSH access, port 80 open, and root permissions. With browser-based DNS-01 ACME verification, you can generate genuine Let's Encrypt certificates for shared hosting, cPanel, firewalled APIs, or staging environments by adding one TXT record.",
      "Once DNS verifies, download cert.pem, privkey.pem, chain.pem, and fullchain.pem immediately as a .tar.gz archive. Guest generations are never saved on our server."
    ],
    cliSnippet: 'certbot certonly --manual --preferred-challenges dns -d example.com',
    faqs: [
      {
        q: 'Do I need SSH or root access on my server?',
        a: 'No. Because verification uses a DNS TXT record (_acme-challenge), you only need access to your domain DNS dashboard (Cloudflare, GoDaddy, Namecheap, Route53, etc.).'
      },
      {
        q: 'How long are Let\'s Encrypt certificates valid?',
        a: 'Every Let\'s Encrypt certificate is valid for 90 days. Remember to monitor it so you never miss renewal.'
      },
      {
        q: 'Can SSL Alerts warn me on WhatsApp before the 90 days end?',
        a: 'Yes! Add your domain to your Free Forever SSL Alerts account (up to 5 domains free) to get automatic WhatsApp, Microsoft Teams, and Email alerts before expiration.'
      }
    ]
  }
];

const TOOLS_BY_SLUG = Object.fromEntries(TOOLS_META.map(t => [t.slug, t]));

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function renderToolWidget(slug) {
  switch (slug) {
    case 'dns-lookup':
      return `
        <div class="lookup-panel">
          <form class="lookup-form" id="pubDnsForm">
            <input type="text" id="pubDnsDomain" placeholder="example.com" autocomplete="off" required>
            <button type="submit" class="btn btn-accent">Look up</button>
          </form>
          <div class="lookup-types" id="pubDnsTypes">
            ${['ALL','A','AAAA','CNAME','CAA','MX','NS','PTR','SOA','SRV','TXT'].map((t, i) =>
              `<button type="button" class="type-pill${i === 0 ? ' active' : ''}" data-type="${t}">${t}</button>`
            ).join('')}
          </div>
          <div id="pubDnsResults" class="lookup-results"></div>
        </div>
      `;

    case 'ssl-checker':
      return `
        <div class="lookup-panel">
          <form class="lookup-form" id="pubSslCheckForm" style="flex-wrap:wrap;">
            <input type="text" id="pubCheckHost" placeholder="example.com" autocomplete="off" required style="flex:2; min-width:220px;">
            <input type="number" id="pubCheckPort" value="443" min="1" max="65535" placeholder="443" style="max-width:110px;">
            <button type="submit" class="btn btn-accent">Check SSL</button>
          </form>
          <div id="pubSslCheckResult" class="result-box"></div>
        </div>
      `;

    case 'certificate-decoder':
      return `
        <div class="lookup-panel">
          <form id="pubCertDecodeForm">
            <div class="tool-form-group">
              <label for="pubCertDecodeInput">Certificate PEM:</label>
              <textarea id="pubCertDecodeInput" rows="8" placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"></textarea>
            </div>
            <div class="tool-actions">
              <button type="submit" class="btn btn-primary">Decode Certificate</button>
              <button type="button" class="btn btn-ghost" id="pubCertDecodeClear">Clear</button>
            </div>
          </form>
          <div id="pubCertDecodeResult" class="result-box"></div>
        </div>
      `;

    case 'csr-decoder':
      return `
        <div class="lookup-panel">
          <form id="pubCsrDecodeForm">
            <div class="tool-form-group">
              <label for="pubCsrDecodeInput">CSR (Certificate Signing Request) PEM:</label>
              <textarea id="pubCsrDecodeInput" rows="8" placeholder="-----BEGIN CERTIFICATE REQUEST-----&#10;...&#10;-----END CERTIFICATE REQUEST-----"></textarea>
            </div>
            <div class="tool-actions">
              <button type="submit" class="btn btn-primary">Decode CSR</button>
              <button type="button" class="btn btn-ghost" id="pubCsrDecodeClear">Clear</button>
            </div>
          </form>
          <div id="pubCsrDecodeResult" class="result-box"></div>
        </div>
      `;

    case 'ssl-key-matcher':
      return `
        <div class="lookup-panel">
          <form id="pubMatchForm">
            <div class="tool-form-group">
              <label for="pubMatchInputA">Certificate or CSR (PEM format):</label>
              <textarea id="pubMatchInputA" rows="6" placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"></textarea>
            </div>
            <div class="tool-form-group">
              <label for="pubMatchInputB">Private Key (PEM format):</label>
              <textarea id="pubMatchInputB" rows="6" placeholder="-----BEGIN PRIVATE KEY-----&#10;...&#10;-----END PRIVATE KEY-----"></textarea>
            </div>
            <div class="tool-actions">
              <button type="submit" class="btn btn-primary">Check Key Match</button>
              <button type="button" class="btn btn-ghost" id="pubMatchClear">Clear</button>
            </div>
          </form>
          <div id="pubMatchResult" class="result-box"></div>
        </div>
      `;

    case 'certificate-chain-validator':
      return `
        <div class="lookup-panel">
          <form id="pubChainForm">
            <div class="tool-form-group">
              <label for="pubChainInput">Certificate Chain (PEM format — leaf first, then intermediate CA):</label>
              <textarea id="pubChainInput" rows="9" placeholder="-----BEGIN CERTIFICATE-----&#10;(leaf certificate)&#10;-----END CERTIFICATE-----&#10;-----BEGIN CERTIFICATE-----&#10;(intermediate CA)&#10;-----END CERTIFICATE-----"></textarea>
            </div>
            <div class="tool-actions">
              <button type="submit" class="btn btn-primary">Validate Chain</button>
              <button type="button" class="btn btn-ghost" id="pubChainClear">Clear</button>
            </div>
          </form>
          <div id="pubChainResult" class="result-box"></div>
        </div>
      `;

    case 'csr-generator':
      return `
        <div class="lookup-panel" style="background:var(--paper); border:1px solid var(--line); border-radius:14px; padding:24px;">
          <div id="pubCsrFormWrap">
            <form id="pubCsrGenForm" class="generator-form-grid">
              <div class="field full">
                <label for="pubCsrDomain">Domain Name *</label>
                <input type="text" id="pubCsrDomain" required placeholder="example.com">
              </div>
              <div class="field full">
                <label>Additional Domains / SANs</label>
                <div id="pubCsrSansContainer" class="san-list-container"></div>
                <button type="button" class="add-san-btn" id="pubAddCsrSanBtn">+ Add Domain</button>
              </div>
              <div class="field">
                <label for="pubCsrOrg">Organization</label>
                <input type="text" id="pubCsrOrg" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubCsrOu">Organizational Unit</label>
                <input type="text" id="pubCsrOu" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubCsrCity">City / Locality</label>
                <input type="text" id="pubCsrCity" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubCsrState">State / Province</label>
                <input type="text" id="pubCsrState" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubCsrCountry">Country Code</label>
                <input type="text" id="pubCsrCountry" maxlength="2" value="IN" placeholder="IN">
              </div>
              <div class="field">
                <label for="pubCsrEmail">Email</label>
                <input type="email" id="pubCsrEmail" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubCsrKeySize">Key Size</label>
                <select id="pubCsrKeySize">
                  <option value="2048" selected>2048 (RSA 2048-bit)</option>
                  <option value="3072">3072 (RSA 3072-bit)</option>
                  <option value="4096">4096 (RSA 4096-bit)</option>
                </select>
              </div>
              <div class="field full">
                <div class="modal-actions" style="margin-top:8px;">
                  <button type="submit" class="btn btn-primary" id="pubCsrSubmitBtn">Generate CSR &amp; Private Key</button>
                </div>
              </div>
            </form>
          </div>
          <div id="pubCsrResultWrap" style="display:none;"></div>
        </div>
      `;

    case 'self-signed-certificate-generator':
      return `
        <div class="lookup-panel" style="background:var(--paper); border:1px solid var(--line); border-radius:14px; padding:24px;">
          <div id="pubSsFormWrap">
            <form id="pubSsGenForm" class="generator-form-grid">
              <div class="field full">
                <label for="pubSsDomain">Domain / Hostname *</label>
                <input type="text" id="pubSsDomain" required placeholder="internal.example.com">
              </div>
              <div class="field full">
                <label>Additional SANs (DNS names or internal IPs)</label>
                <div id="pubSsSansContainer" class="san-list-container"></div>
                <button type="button" class="add-san-btn" id="pubAddSsSanBtn">+ Add DNS name or IP address</button>
              </div>
              <div class="field">
                <label for="pubSsOrg">Organization</label>
                <input type="text" id="pubSsOrg" value="My Company Inc" placeholder="My Company Inc">
              </div>
              <div class="field">
                <label for="pubSsOu">Organizational Unit</label>
                <input type="text" id="pubSsOu" value="IT Department" placeholder="IT Department">
              </div>
              <div class="field">
                <label for="pubSsCity">City / Locality</label>
                <input type="text" id="pubSsCity" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubSsState">State / Province</label>
                <input type="text" id="pubSsState" placeholder="Optional">
              </div>
              <div class="field">
                <label for="pubSsCountry">Country Code</label>
                <input type="text" id="pubSsCountry" maxlength="2" value="IN" placeholder="IN">
              </div>
              <div class="field">
                <label for="pubSsDays">Validity (days)</label>
                <input type="number" id="pubSsDays" value="365" min="1" max="3650">
              </div>
              <div class="field">
                <label for="pubSsKeySize">Key Size</label>
                <select id="pubSsKeySize">
                  <option value="2048" selected>2048 (RSA 2048-bit)</option>
                  <option value="3072">3072 (RSA 3072-bit)</option>
                  <option value="4096">4096 (RSA 4096-bit)</option>
                </select>
              </div>
              <div class="field full">
                <div class="modal-actions" style="margin-top:8px;">
                  <button type="submit" class="btn btn-primary" id="pubSsSubmitBtn">Generate Self-Signed Bundle</button>
                </div>
              </div>
            </form>
          </div>
          <div id="pubSsResultWrap" style="display:none;"></div>
        </div>
      `;

    case 'letsencrypt-certificate-generator':
      return `
        <div class="lookup-panel" style="background:var(--paper); border:1px solid var(--line); border-radius:14px; padding:24px;">
          <div id="pubLeStep1">
            <form id="pubLeForm" class="generator-form-grid">
              <div class="field full">
                <label for="pubLeDomain">Domain Name *</label>
                <input type="text" id="pubLeDomain" required placeholder="example.com">
              </div>
              <div class="field full">
                <div class="modal-actions">
                  <button type="submit" class="btn btn-primary" id="pubLeStartBtn">Start Let's Encrypt Challenge</button>
                </div>
              </div>
            </form>
          </div>
          <div id="pubLeStep2" style="display:none;"></div>
          <div id="pubLeStep3" style="display:none;"></div>
        </div>
      `;

    default:
      return '';
  }
}

function renderSharedHead({ title, description, keywords, canonicalUrl, schemaJson }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}">` : ''}
<link rel="canonical" href="${escapeHtml(canonicalUrl)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${escapeHtml(canonicalUrl)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${APP_URL}/assets/mark.svg">
<link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
<link rel="stylesheet" href="/css/style.css?v=20261208-seo-v1">
<script type="application/ld+json">${schemaJson}</script>
</head>
<body>`;
}

function renderSharedNavbar() {
  return `
<nav class="topnav-wrap" id="topnavWrap">
  <div class="container">
    <div class="topnav">
      <a href="/" class="brand">
        <img src="/assets/mark.svg" alt="SSL Alerts">
        <span class="brand-word">SSL Alerts</span>
      </a>
      <div class="topnav-links">
        <a href="/ssl-checker">SSL Checker</a>
        <a href="/dns-lookup">DNS Lookup</a>
        <a href="/csr-generator">CSR Generator</a>
        <a href="/ssl-tools">All Free Tools</a>
        <a href="/#pricing">Pricing</a>
        <a href="/docs">Docs</a>
      </div>
      <div style="display:flex; gap:10px;" id="navButtons">
        <a href="/login" class="btn btn-ghost btn-sm">Log in</a>
        <a href="/signup" class="btn btn-primary btn-sm">Start free</a>
      </div>
    </div>
  </div>
</nav>`;
}

function renderSharedFooter() {
  return `
<footer class="site-footer-new">
  <div class="container footer-grid">
    <div class="footer-brand">
      <a href="/" class="brand">
        <img src="/assets/mark.svg" alt="SSL Alerts">
        <span class="brand-word">SSL Alerts</span>
      </a>
      <p>Automated SSL expiry alerts via WhatsApp, Microsoft Teams &amp; Email. Free forever for up to 5 domains.</p>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Free SSL &amp; DNS Tools</div>
      <a href="/ssl-checker">SSL Checker</a>
      <a href="/dns-lookup">DNS Lookup</a>
      <a href="/certificate-decoder">Certificate Decoder</a>
      <a href="/csr-decoder">CSR Decoder</a>
      <a href="/ssl-key-matcher">Key &amp; Cert Matcher</a>
      <a href="/certificate-chain-validator">Chain Validator</a>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Generators &amp; Docs</div>
      <a href="/csr-generator">CSR Generator</a>
      <a href="/self-signed-certificate-generator">Self-Signed SSL</a>
      <a href="/letsencrypt-certificate-generator">Let's Encrypt SSL</a>
      <a href="/ssl-tools">All Tools Directory</a>
      <a href="/docs">Documentation</a>
    </div>
    <div class="footer-col">
      <div class="footer-col-title">Platform</div>
      <a href="/#pricing">Pricing ($0 Free Tier)</a>
      <a href="/login">Log in</a>
      <a href="/signup">Create Free Account</a>
      <a href="mailto:support@sslalerts.info">Support</a>
    </div>
  </div>
  <div class="footer-bottom container">
    <span>&copy; Copyright ${new Date().getFullYear()} Harisree Technologies Pvt Ltd. All Rights Reserved</span>
  </div>
</footer>
<script src="/js/public-tools.js?v=20261208-seo-v1"></script>
</body>
</html>`;
}

function renderToolPage(slug) {
  const tool = TOOLS_BY_SLUG[slug];
  if (!tool) return null;

  const canonicalUrl = `${APP_URL}/${tool.slug}`;
  const schemaObj = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${tool.shortName} — SSL Alerts`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      url: canonicalUrl,
      description: tool.metaDescription,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a
        }
      }))
    }
  ];

  const switcherHtml = TOOLS_META.map(item => `
    <a href="/${item.slug}" class="seo-tool-pill${item.slug === tool.slug ? ' active' : ''}">
      <span>${item.icon}</span> ${escapeHtml(item.shortName)}
    </a>
  `).join('');

  const faqsHtml = tool.faqs.map(f => `
    <div class="faq-card">
      <h3>${escapeHtml(f.q)}</h3>
      <p>${escapeHtml(f.a)}</p>
    </div>
  `).join('');

  return `${renderSharedHead({
    title: tool.title,
    description: tool.metaDescription,
    keywords: tool.keywords,
    canonicalUrl,
    schemaJson: JSON.stringify(schemaObj).replace(/</g, '\\u003c')
  })}
${renderSharedNavbar()}

<main>
  <section class="container section tools-hero" style="padding-bottom:28px;">
    <div class="seo-tool-switcher" aria-label="Free SSL and DNS Tools">
      ${switcherHtml}
    </div>

    <div class="section-head" style="margin: 0 auto 28px; text-align:center; max-width: 720px;">
      <h1 style="font-family: var(--serif); font-size: 36px; color: var(--navy); margin-bottom:10px;">${escapeHtml(tool.h1)}</h1>
      <p>${escapeHtml(tool.subtitle)}</p>
    </div>

    ${renderToolWidget(tool.slug)}
  </section>

  <section class="container section" style="padding-top:16px; padding-bottom:28px;">
    <div class="tools-cta-card">
      <div>
        <h2>Monitor your domains 24/7 — Free Forever</h2>
        <p>Don't wait for an expired certificate to take down your website or drop your Google rankings. Track up to <strong>5 domains completely free</strong> with instant <strong>WhatsApp, Microsoft Teams &amp; Email</strong> alerts.</p>
      </div>
      <a href="/signup" class="btn btn-accent">Start Free Forever &rarr;</a>
    </div>
  </section>

  <section class="container section seo-guide-section">
    <div class="seo-guide-grid">
      <div class="seo-guide-copy">
        <h2>${escapeHtml(tool.guideTitle)}</h2>
        ${tool.guideParagraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
      <div class="seo-cli-card">
        <div class="seo-cli-label">OpenSSL / Terminal Equivalent</div>
        <pre><code>${escapeHtml(tool.cliSnippet)}</code></pre>
      </div>
    </div>

    <div style="margin-top:40px;">
      <h2 style="font-family:var(--serif); font-size:26px; color:var(--navy); margin-bottom:20px;">Frequently Asked Questions</h2>
      <div class="faq-grid">
        ${faqsHtml}
      </div>
    </div>
  </section>
</main>

${renderSharedFooter()}`;
}

function renderToolsHubPage() {
  const canonicalUrl = `${APP_URL}/ssl-tools`;
  const title = 'Free SSL & DNS Diagnostic Tools Online — No Signup Required | SSL Alerts';
  const description = 'Complete suite of free online SSL & DNS tools: SSL Installation Checker, DNS Lookup, Certificate Decoder, CSR Generator, Self-Signed Root CA, Key Matcher, and Let\'s Encrypt generator.';
  const schemaObj = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Free SSL & DNS Tools — SSL Alerts',
    url: canonicalUrl,
    description
  };

  const cardsHtml = TOOLS_META.map(t => `
    <a href="/${t.slug}" class="seo-hub-card">
      <div class="seo-hub-badge">${escapeHtml(t.category)}</div>
      <div class="seo-hub-icon">${t.icon}</div>
      <h3>${escapeHtml(t.shortName)}</h3>
      <p>${escapeHtml(t.subtitle)}</p>
      <span class="seo-hub-link">Open tool &rarr;</span>
    </a>
  `).join('');

  return `${renderSharedHead({
    title,
    description,
    keywords: 'free ssl tools, ssl checker, dns lookup tool, csr generator, pem decoder, certificate generator',
    canonicalUrl,
    schemaJson: JSON.stringify(schemaObj).replace(/</g, '\\u003c')
  })}
${renderSharedNavbar()}

<main>
  <section class="container section tools-hero">
    <div class="section-head" style="margin: 0 auto 36px; text-align:center; max-width: 720px;">
      <h1 style="font-family: var(--serif); font-size: 38px; color: var(--navy);">Free SSL &amp; DNS Tools Suite</h1>
      <p>Fast, privacy-first cryptographic diagnostics, DNS inspection, and certificate generators. Zero signup required — nothing is stored on our servers for guests.</p>
    </div>

    <div class="seo-hub-grid">
      ${cardsHtml}
    </div>
  </section>

  <section class="container section" style="padding-top:16px;">
    <div class="tools-cta-card">
      <div>
        <h2>Protect your domains automatically — Free Forever</h2>
        <p>Start with our permanent Free Tier (5 domains) and receive immediate expiry alerts on <strong>WhatsApp</strong>, <strong>Microsoft Teams</strong>, and <strong>Email</strong>.</p>
      </div>
      <a href="/signup" class="btn btn-accent">Create Free Account &rarr;</a>
    </div>
  </section>
</main>

${renderSharedFooter()}`;
}

module.exports = {
  TOOLS_META,
  TOOLS_BY_SLUG,
  renderToolPage,
  renderToolsHubPage
};
