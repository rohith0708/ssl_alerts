(function () {
  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  let currentIsGuest = true;
  fetch('/api/auth/me')
    .then(res => {
      if (res.ok) {
        currentIsGuest = false;
        const navBtns = document.getElementById('navButtons');
        if (navBtns) {
          navBtns.innerHTML = '<a href="/dashboard" class="btn btn-primary btn-sm">Go to dashboard</a>';
        }
      }
    })
    .catch(() => {});

  const topnavWrap = document.getElementById('topnavWrap');
  if (topnavWrap) {
    window.addEventListener('scroll', () => {
      topnavWrap.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  function advantageBannerHtml(title, domain) {
    if (!currentIsGuest) return '';
    const q = domain ? `?domain=${encodeURIComponent(domain)}` : '';
    return `
      <div class="tools-advantage-banner" style="margin-top:20px; padding:18px 22px; background:linear-gradient(135deg, #0A192F 0%, #0F2B48 100%); border:1px solid #1E3A5F; border-radius:12px; color:#fff; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; box-shadow:0 8px 24px rgba(10,25,47,0.2);">
        <div style="flex:1; min-width:240px;">
          <div style="display:inline-flex; align-items:center; gap:6px; background:rgba(13,148,136,0.25); border:1px solid rgba(20,184,166,0.4); padding:3px 9px; border-radius:20px; font-size:11px; font-weight:700; color:#5EEAD4; margin-bottom:6px;">
            <span>🛡️</span> Free Tier Platform Advantage
          </div>
          <h4 style="margin:0 0 4px; font-size:16px; font-weight:700; color:#FFFFFF;">${esc(title)}</h4>
          <p style="margin:0; font-size:12.5px; line-height:1.5; color:#CBD5E1;">
            Monitor up to 5 domains <strong>free forever</strong>. Get instant expiry alerts on <strong>WhatsApp</strong>, <strong>Microsoft Teams</strong> &amp; <strong>Email</strong> before downtime hurts traffic or Google rankings.
          </p>
        </div>
        <div>
          <a href="/signup${q}" class="btn btn-primary btn-sm" style="background:#0D9488; border-color:#0D9488; padding:9px 18px; font-size:13px; font-weight:600; white-space:nowrap; text-decoration:none; color:#fff;">
            Start Free Monitoring &rarr;
          </a>
        </div>
      </div>
    `;
  }

  function ephemeralNoticeHtml() {
    if (!currentIsGuest) return '';
    return `
      <div style="margin-top:14px; padding:12px 16px; background:#F8FAFC; border:1px solid #CBD5E1; border-left:4px solid #0D9488; border-radius:6px; font-size:13px; color:#334155;">
        <strong>ℹ️ Guest Privacy Notice:</strong> Because you generated this without signing in, your certificate files and private key <strong>are not stored on our server</strong>. Copy or download them now.
      </div>
    `;
  }

  function showBox(el, html, type) {
    if (!el) return;
    let out = html;
    if (currentIsGuest && (type === 'success' || type === 'info')) {
      out += advantageBannerHtml('Protect Your Domains 24/7 with SSL Alerts');
    }
    el.innerHTML = out;
    el.className = 'result-box visible ' + (type || 'info');
  }

  function copyById(id, btn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.select();
    const origText = btn ? btn.textContent : '';
    const done = () => {
      if (btn) {
        btn.textContent = '✓ Copied';
        setTimeout(() => { btn.textContent = origText; }, 1500);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.value).then(done).catch(() => {
        document.execCommand('copy');
        done();
      });
    } else {
      document.execCommand('copy');
      done();
    }
  }

  async function downloadBundle(data, fallbackFilename) {
    if (data.id && !currentIsGuest) {
      window.location.href = `/api/certificates/download/${encodeURIComponent(data.id)}`;
      return;
    }
    const files = data.fileContents;
    if (!files || typeof files !== 'object') {
      alert('No certificate files available to download.');
      return;
    }
    const res = await fetch('/api/certificates/download-bundle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ files, filename: fallbackFilename })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      alert(errData.error || 'Download failed.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fallbackFilename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 2000);
  }

  function addSanRow(containerId, placeholder) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'san-input-row';
    row.innerHTML = `
      <input type="text" class="pub-san-input" placeholder="${esc(placeholder)}">
      <button type="button" class="san-remove-btn" title="Remove">&times;</button>
    `;
    row.querySelector('.san-remove-btn').addEventListener('click', () => row.remove());
    container.appendChild(row);
  }

  // 1. DNS Lookup
  const dnsForm = document.getElementById('pubDnsForm');
  if (dnsForm) {
    let activeDnsType = 'ALL';
    const domainInput = document.getElementById('pubDnsDomain');
    const typesWrap = document.getElementById('pubDnsTypes');
    const resultsEl = document.getElementById('pubDnsResults');

    async function runDns(domain, type) {
      const clean = String(domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      if (!clean) return;
      resultsEl.innerHTML = `<div class="lookup-status">Looking up ${esc(clean)}…</div>`;
      try {
        const res = await fetch(`/api/tools/dns-lookup?domain=${encodeURIComponent(clean)}&type=${encodeURIComponent(type)}`);
        const data = await res.json();
        if (!res.ok) {
          resultsEl.innerHTML = `<div class="lookup-status lookup-error">${esc(data.error || 'Lookup failed.')}</div>`;
          return;
        }
        let groups = data.results || [];
        if (type === 'ALL' || type === 'ANY') {
          const withRecords = groups.filter(r => r.records && r.records.length > 0);
          if (withRecords.length === 0) {
            resultsEl.innerHTML = `<div class="lookup-status">No DNS records found for ${esc(clean)}.</div>`;
            return;
          }
          groups = withRecords;
        } else {
          const target = groups[0];
          if (!target || (!target.records?.length && target.error)) {
            resultsEl.innerHTML = `
              <div class="lookup-group">
                <div class="lookup-group-type">${esc(type)}</div>
                <div class="lookup-empty">${esc(target?.error || `No ${type} records found.`)}</div>
              </div>`;
            return;
          }
        }
        resultsEl.innerHTML = groups.map(group => `
          <div class="lookup-group">
            <div class="lookup-group-type">${esc(group.type)}</div>
            ${group.records && group.records.length > 0
              ? `<table class="lookup-table"><tbody>${group.records.map(r => `
                  <tr>
                    <td class="lookup-value">${esc(r.value)}</td>
                    ${r.priority !== undefined ? `<td class="lookup-meta">priority ${esc(r.priority)}${r.weight !== undefined ? `, weight ${esc(r.weight)}` : ''}</td>` : '<td></td>'}
                  </tr>`).join('')}</tbody></table>`
              : `<div class="lookup-empty">${esc(group.error || 'No records found.')}</div>`}
          </div>`).join('') + advantageBannerHtml(`Monitor ${clean} 24/7 — Free Forever`, clean);
      } catch (e) {
        resultsEl.innerHTML = `<div class="lookup-status lookup-error">Network error — please try again.</div>`;
      }
    }

    typesWrap?.addEventListener('click', (e) => {
      const btn = e.target.closest('.type-pill');
      if (!btn) return;
      typesWrap.querySelectorAll('.type-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      activeDnsType = btn.dataset.type || 'ALL';
      const dom = domainInput.value.trim();
      if (dom) runDns(dom, activeDnsType);
    });

    dnsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (domainInput.value.trim()) runDns(domainInput.value.trim(), activeDnsType);
    });

    const preDom = new URLSearchParams(window.location.search).get('domain');
    if (preDom) {
      domainInput.value = preDom;
      const preType = new URLSearchParams(window.location.search).get('type');
      if (preType) {
        activeDnsType = preType.toUpperCase();
        typesWrap?.querySelectorAll('.type-pill').forEach(p => {
          p.classList.toggle('active', p.dataset.type === activeDnsType);
        });
      }
      runDns(preDom, activeDnsType);
    }
  }

  // 2. SSL Checker
  const checkForm = document.getElementById('pubSslCheckForm');
  if (checkForm) {
    const hostEl = document.getElementById('pubCheckHost');
    const portEl = document.getElementById('pubCheckPort');
    const resEl = document.getElementById('pubSslCheckResult');

    async function runCheck(host, port) {
      const clean = String(host || '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
      if (!clean) return;
      showBox(resEl, '<h4>Checking TLS Handshake…</h4><p>Inspecting live certificate chain and expiration window.</p>', 'info');
      try {
        const res = await fetch('/api/ssltools/check-installation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hostname: clean, domain: clean, port: parseInt(port, 10) || 443 })
        });
        const data = await res.json();
        if (!res.ok || (!data.installed && !data.leaf)) {
          throw new Error(data.error || 'Could not retrieve SSL certificate.');
        }
        const cert = data.certificate || data.leaf || {};
        const conn = data.connection || {};
        const subCn = typeof cert.subject === 'object' ? (cert.subject?.CN || 'N/A') : (cert.subject || 'N/A');
        const issName = typeof cert.issuer === 'object' ? (cert.issuer?.CN || cert.issuer?.O || 'N/A') : (cert.issuer || 'N/A');
        const chainStatus = data.chainValid ? '✅ Trusted Chain' : (data.chainError ? `❌ ${data.chainError}` : '⚠️ Incomplete / Self-Signed');

        const html = `
          <div class="ssl-tool-detail-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #f1f5f9;flex-wrap:wrap;gap:8px;">
              <h4 style="margin:0;color:#0A2740;font-size:15px;font-weight:700;">🔒 SSL Results for ${esc(clean)}</h4>
              <span style="background:${data.chainValid ? '#dcfce7' : '#fef3c7'};color:${data.chainValid ? '#16a34a' : '#b45309'};padding:3px 10px;border-radius:12px;font-weight:700;font-size:12px;">
                ${data.chainValid ? 'Chain Valid' : 'Untrusted / Self-Signed'}
              </span>
            </div>
            <table class="ssl-detail-table">
              <tr><th>Common Name</th><td><strong>${esc(subCn)}</strong></td></tr>
              <tr><th>Issuer</th><td>${esc(issName)}</td></tr>
              <tr><th>Valid From</th><td>${esc(cert.validFrom || 'N/A')}</td></tr>
              <tr><th>Valid To</th><td>${esc(cert.validTo || 'N/A')}</td></tr>
              <tr><th>Protocol &amp; Cipher</th><td>${esc(conn.protocol || data.protocol || 'TLS')} — ${esc(conn.cipher || data.cipher || 'N/A')}</td></tr>
              <tr><th>Chain Status</th><td>${esc(chainStatus)}</td></tr>
              <tr><th>SHA-256 Fingerprint</th><td><code style="font-size:11px;">${esc(cert.fingerprint256 || cert.fingerprint || 'N/A')}</code></td></tr>
            </table>
          </div>
          ${advantageBannerHtml(`Monitor ${clean} 24/7 — Free Forever`, clean)}
        `;
        resEl.innerHTML = html;
        resEl.className = 'result-box visible ' + (data.chainValid ? 'success' : 'info');
      } catch (err) {
        showBox(resEl, `<h4>Check Failed</h4><p>${esc(err.message)}</p>`, 'error');
      }
    }

    checkForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runCheck(hostEl.value, portEl.value);
    });

    const preHost = new URLSearchParams(window.location.search).get('domain');
    if (preHost) {
      hostEl.value = preHost;
      runCheck(preHost, portEl.value);
    }
  }

  // 3. Certificate Decoder
  const certDecodeForm = document.getElementById('pubCertDecodeForm');
  if (certDecodeForm) {
    const input = document.getElementById('pubCertDecodeInput');
    const resEl = document.getElementById('pubCertDecodeResult');
    document.getElementById('pubCertDecodeClear')?.addEventListener('click', () => {
      input.value = '';
      resEl.className = 'result-box';
    });
    certDecodeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pem = input.value.trim();
      if (!pem) return showBox(resEl, '<p>Paste a certificate in PEM format first.</p>', 'error');
      showBox(resEl, '<h4>Decoding…</h4>', 'info');
      try {
        const res = await fetch('/api/ssltools/decode-cert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pem, certText: pem })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Decode failed');
        const sansHtml = (data.subjectAltNames && data.subjectAltNames.length)
          ? data.subjectAltNames.map(s => `<span class="san-tag-badge">${esc(s)}</span>`).join(' ')
          : '<span style="color:#94a3b8">None</span>';
        const statusBadge = data.expired
          ? '<span style="background:#fee2e2;color:#dc2626;padding:3px 10px;border-radius:12px;font-weight:700;font-size:12px;">Expired</span>'
          : `<span style="background:#dcfce7;color:#16a34a;padding:3px 10px;border-radius:12px;font-weight:700;font-size:12px;">Valid (${data.daysLeft} days left)</span>`;
        const html = `
          <div class="ssl-tool-detail-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #f1f5f9;">
              <h4 style="margin:0;color:#0A2740;font-size:15px;font-weight:700;">📜 Certificate Details</h4>
              ${statusBadge}
            </div>
            <table class="ssl-detail-table">
              <tr><th>Common Name (CN)</th><td><strong>${esc(data.commonName || 'N/A')}</strong></td></tr>
              <tr><th>Organization (O)</th><td>${esc(data.organization || 'N/A')}</td></tr>
              <tr><th>Issuer</th><td>${esc(data.issuerCN || data.issuer || 'N/A')}</td></tr>
              <tr><th>Valid From</th><td>${esc(data.validFrom || 'N/A')}</td></tr>
              <tr><th>Valid To</th><td>${esc(data.validTo || 'N/A')}</td></tr>
              <tr><th>SANs (Alt Names)</th><td>${sansHtml}</td></tr>
              <tr><th>Key Details</th><td>${esc(data.keyType || 'RSA')} ${data.keySize ? `${esc(data.keySize)}-bit` : ''}</td></tr>
              <tr><th>Serial Number</th><td><code style="font-size:11px;">${esc(data.serialNumber || 'N/A')}</code></td></tr>
              <tr><th>SHA-256 Fingerprint</th><td><code style="font-size:11px;">${esc(data.fingerprint256 || 'N/A')}</code></td></tr>
            </table>
          </div>`;
        showBox(resEl, html, data.expired ? 'error' : 'success');
      } catch (err) {
        showBox(resEl, `<h4>Error</h4><p>${esc(err.message)}</p>`, 'error');
      }
    });
  }

  // 4. CSR Decoder
  const csrDecodeForm = document.getElementById('pubCsrDecodeForm');
  if (csrDecodeForm) {
    const input = document.getElementById('pubCsrDecodeInput');
    const resEl = document.getElementById('pubCsrDecodeResult');
    document.getElementById('pubCsrDecodeClear')?.addEventListener('click', () => {
      input.value = '';
      resEl.className = 'result-box';
    });
    csrDecodeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pem = input.value.trim();
      if (!pem) return showBox(resEl, '<p>Paste a CSR in PEM format first.</p>', 'error');
      showBox(resEl, '<h4>Decoding…</h4>', 'info');
      try {
        const res = await fetch('/api/ssltools/decode-csr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pem, csrText: pem })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'CSR decode failed');
        const sansHtml = (data.subjectAltNames && data.subjectAltNames.length)
          ? data.subjectAltNames.map(s => `<span class="san-tag-badge">${esc(s)}</span>`).join(' ')
          : '<span style="color:#94a3b8">None</span>';
        const html = `
          <div class="ssl-tool-detail-card">
            <h4 style="margin:0 0 12px;color:#0A2740;font-size:15px;font-weight:700;">📝 CSR Decoded</h4>
            <table class="ssl-detail-table">
              <tr><th>Common Name (CN)</th><td><strong>${esc(data.commonName || 'N/A')}</strong></td></tr>
              <tr><th>Organization (O)</th><td>${esc(data.organization || 'N/A')}</td></tr>
              <tr><th>Organizational Unit (OU)</th><td>${esc(data.organizationalUnit || 'N/A')}</td></tr>
              <tr><th>City / State / Country</th><td>${esc(data.locality || '-')} / ${esc(data.state || '-')} / ${esc(data.country || '-')}</td></tr>
              <tr><th>SANs</th><td>${sansHtml}</td></tr>
              <tr><th>Key Info</th><td>${esc(data.keyType || 'RSA')} ${esc(data.keySize || '')}</td></tr>
              <tr><th>Signature Algorithm</th><td>${esc(data.signatureAlgorithm || 'N/A')}</td></tr>
              <tr><th>SPKI SHA-256 Hash</th><td><code style="font-size:11px;">${esc(data.spkiHash || 'N/A')}</code></td></tr>
            </table>
          </div>`;
        showBox(resEl, html, 'success');
      } catch (err) {
        showBox(resEl, `<h4>Error</h4><p>${esc(err.message)}</p>`, 'error');
      }
    });
  }

  // 5. Key Matcher
  const matchForm = document.getElementById('pubMatchForm');
  if (matchForm) {
    const inA = document.getElementById('pubMatchInputA');
    const inB = document.getElementById('pubMatchInputB');
    const resEl = document.getElementById('pubMatchResult');
    document.getElementById('pubMatchClear')?.addEventListener('click', () => {
      inA.value = '';
      inB.value = '';
      resEl.className = 'result-box';
    });
    matchForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!inA.value.trim() || !inB.value.trim()) {
        return showBox(resEl, '<p>Please enter both certificate/CSR and private key.</p>', 'error');
      }
      showBox(resEl, '<h4>Comparing…</h4>', 'info');
      try {
        const res = await fetch('/api/ssltools/match-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ inputA: inA.value.trim(), inputB: inB.value.trim() })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Match check failed');
        const ok = !!data.match;
        const html = `
          <div class="ssl-tool-detail-card" style="border-left:4px solid ${ok ? '#16a34a' : '#dc2626'};">
            <h4 style="margin:0 0 8px;color:#0A2740;">${ok ? '✅ Exact Cryptographic Match' : '❌ Keys Do Not Match'}</h4>
            <p style="margin:0;font-size:13.5px;color:#334155;">${esc(data.message || '')}</p>
          </div>`;
        showBox(resEl, html, ok ? 'success' : 'error');
      } catch (err) {
        showBox(resEl, `<h4>Error</h4><p>${esc(err.message)}</p>`, 'error');
      }
    });
  }

  // 6. Chain Validator
  const chainForm = document.getElementById('pubChainForm');
  if (chainForm) {
    const inChain = document.getElementById('pubChainInput');
    const resEl = document.getElementById('pubChainResult');
    document.getElementById('pubChainClear')?.addEventListener('click', () => {
      inChain.value = '';
      resEl.className = 'result-box';
    });
    chainForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!inChain.value.trim()) return showBox(resEl, '<p>Paste a certificate chain PEM first.</p>', 'error');
      showBox(resEl, '<h4>Validating Chain…</h4>', 'info');
      try {
        const res = await fetch('/api/ssltools/validate-chain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pem: inChain.value.trim() })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Validation failed');
        const issuesHtml = (data.issues && data.issues.length)
          ? `<div style="margin:10px 0;color:#dc2626;background:#fef2f2;border:1px solid #fecaca;padding:10px 14px;border-radius:6px;">
              <strong>⚠ Issues Detected:</strong><ul style="margin:6px 0 0 18px;">${data.issues.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
            </div>`
          : '';
        const certList = data.certs || data.certificates || [];
        const certsHtml = certList.map((c, idx) => {
          const level = idx === 0 ? 'Leaf (Server Certificate)' : (idx === certList.length - 1 && c.isCa ? 'Root CA' : 'Intermediate CA');
          return `
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:6px;padding:12px;margin-top:10px;font-size:12.5px;line-height:1.6;">
              <strong>Level ${idx + 1}: ${level}</strong><br>
              Subject: <strong>${esc(c.commonName || c.subject)}</strong><br>
              Issuer: ${esc(c.issuer)}<br>
              Expires: ${esc(c.validTo)} ${c.expired ? '<span style="color:#dc2626;font-weight:700;">(EXPIRED)</span>' : ''}
            </div>`;
        }).join('');
        const html = `
          <div class="ssl-tool-detail-card">
            <h4 style="margin:0 0 8px;color:#0A2740;">${data.valid ? '✅ Valid Certificate Chain' : '⚠️ Chain Issues Found'}</h4>
            ${issuesHtml}
            <div>${certsHtml}</div>
          </div>`;
        showBox(resEl, html, data.valid ? 'success' : 'error');
      } catch (err) {
        showBox(resEl, `<h4>Error</h4><p>${esc(err.message)}</p>`, 'error');
      }
    });
  }

  // 7. CSR Generator
  const csrGenForm = document.getElementById('pubCsrGenForm');
  if (csrGenForm) {
    document.getElementById('pubAddCsrSanBtn')?.addEventListener('click', () => {
      addSanRow('pubCsrSansContainer', 'www.example.com');
    });
    csrGenForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const domain = document.getElementById('pubCsrDomain').value.trim();
      const sans = Array.from(document.querySelectorAll('#pubCsrSansContainer .pub-san-input')).map(i => i.value.trim()).filter(Boolean);
      const btn = document.getElementById('pubCsrSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'Generating…';
      try {
        const res = await fetch('/api/certificates/csr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain,
            sans,
            organization: document.getElementById('pubCsrOrg').value.trim(),
            organizationalUnit: document.getElementById('pubCsrOu').value.trim(),
            locality: document.getElementById('pubCsrCity').value.trim(),
            state: document.getElementById('pubCsrState').value.trim(),
            country: document.getElementById('pubCsrCountry').value.trim() || 'IN',
            email: document.getElementById('pubCsrEmail').value.trim(),
            keySize: parseInt(document.getElementById('pubCsrKeySize').value, 10) || 2048
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate CSR');

        document.getElementById('pubCsrFormWrap').style.display = 'none';
        const wrap = document.getElementById('pubCsrResultWrap');
        wrap.style.display = 'block';
        wrap.innerHTML = `
          <div class="generator-hero">
            <h4>✅ CSR &amp; Private Key Generated</h4>
            <p>Generated cleanly for <strong>${esc(data.domain)}</strong>.</p>
          </div>
          <div class="modal-actions" style="margin:14px 0; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="pubDownloadCsrBtn">⬇ Download Bundle (.tar.gz)</button>
            <button type="button" class="btn btn-ghost" id="pubResetCsrBtn">Generate Another</button>
          </div>
          <div class="tool-form-group">
            <label><strong>📝 CSR (Submit to CA):</strong></label>
            <textarea id="pubOutCsrText" rows="6" readonly style="font-family:monospace;font-size:11px;">${esc(data.csrText)}</textarea>
            <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;" id="pubCopyCsrBtn">📋 Copy CSR</button>
          </div>
          <div class="tool-form-group">
            <label><strong>🔑 Private Key (Keep Confidential):</strong></label>
            <textarea id="pubOutKeyText" rows="6" readonly style="font-family:monospace;font-size:11px;">${esc(data.keyText)}</textarea>
            <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;" id="pubCopyKeyBtn">📋 Copy Private Key</button>
          </div>
          ${ephemeralNoticeHtml()}
          ${advantageBannerHtml(`Monitor ${data.domain} 24/7 — Free Forever`, data.domain)}
        `;

        document.getElementById('pubDownloadCsrBtn').onclick = () => downloadBundle(data, `csr-${data.domain}.tar.gz`);
        document.getElementById('pubCopyCsrBtn').onclick = (ev) => copyById('pubOutCsrText', ev.target);
        document.getElementById('pubCopyKeyBtn').onclick = (ev) => copyById('pubOutKeyText', ev.target);
        document.getElementById('pubResetCsrBtn').onclick = () => {
          wrap.style.display = 'none';
          document.getElementById('pubCsrFormWrap').style.display = 'block';
        };
      } catch (err) {
        alert(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Generate CSR & Private Key';
      }
    });
  }

  // 8. Self-Signed Generator
  const ssGenForm = document.getElementById('pubSsGenForm');
  if (ssGenForm) {
    document.getElementById('pubAddSsSanBtn')?.addEventListener('click', () => {
      addSanRow('pubSsSansContainer', 'internal.local or 192.168.1.10');
    });
    ssGenForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const domain = document.getElementById('pubSsDomain').value.trim();
      const sans = Array.from(document.querySelectorAll('#pubSsSansContainer .pub-san-input')).map(i => i.value.trim()).filter(Boolean);
      const btn = document.getElementById('pubSsSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'Generating…';
      try {
        const res = await fetch('/api/certificates/selfsigned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain,
            sans,
            organization: document.getElementById('pubSsOrg').value.trim() || 'My Company Inc',
            organizationalUnit: document.getElementById('pubSsOu').value.trim() || 'IT Department',
            locality: document.getElementById('pubSsCity').value.trim(),
            state: document.getElementById('pubSsState').value.trim(),
            country: document.getElementById('pubSsCountry').value.trim() || 'IN',
            validityDays: parseInt(document.getElementById('pubSsDays').value, 10) || 365,
            keySize: parseInt(document.getElementById('pubSsKeySize').value, 10) || 2048
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate certificate');

        document.getElementById('pubSsFormWrap').style.display = 'none';
        const wrap = document.getElementById('pubSsResultWrap');
        wrap.style.display = 'block';
        wrap.innerHTML = `
          <div class="generator-hero">
            <h4>✅ Self-Signed Certificate &amp; Internal Root CA Ready</h4>
            <p>Generated for <strong>${esc(data.domain)}</strong>.</p>
          </div>
          <div class="modal-actions" style="margin:14px 0; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="pubDownloadSsBtn">⬇ Download All Files (.tar.gz)</button>
            <button type="button" class="btn btn-ghost" id="pubResetSsBtn">Generate Another</button>
          </div>
          <div class="tool-form-group">
            <label><strong>🏛️ Root CA Certificate (ca.crt):</strong></label>
            <textarea id="pubOutCaCert" rows="6" readonly style="font-family:monospace;font-size:11px;">${esc(data.caCert)}</textarea>
            <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;" id="pubCopyCaBtn">📋 Copy Root CA</button>
          </div>
          <div class="tool-form-group">
            <label><strong>📄 Domain Certificate (.crt):</strong></label>
            <textarea id="pubOutDomCert" rows="6" readonly style="font-family:monospace;font-size:11px;">${esc(data.domainCert)}</textarea>
            <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;" id="pubCopyDomBtn">📋 Copy Domain Cert</button>
          </div>
          ${ephemeralNoticeHtml()}
          ${advantageBannerHtml(`Track ${data.domain} Expiry 24/7 — Free Forever`, data.domain)}
        `;

        document.getElementById('pubDownloadSsBtn').onclick = () => downloadBundle(data, `selfsigned-${data.domain}.tar.gz`);
        document.getElementById('pubCopyCaBtn').onclick = (ev) => copyById('pubOutCaCert', ev.target);
        document.getElementById('pubCopyDomBtn').onclick = (ev) => copyById('pubOutDomCert', ev.target);
        document.getElementById('pubResetSsBtn').onclick = () => {
          wrap.style.display = 'none';
          document.getElementById('pubSsFormWrap').style.display = 'block';
        };
      } catch (err) {
        alert(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Generate Self-Signed Bundle';
      }
    });
  }

  // 9. Let's Encrypt Generator
  const leForm = document.getElementById('pubLeForm');
  if (leForm) {
    let activeOrderId = null;
    const step1 = document.getElementById('pubLeStep1');
    const step2 = document.getElementById('pubLeStep2');
    const step3 = document.getElementById('pubLeStep3');

    function resetLe() {
      activeOrderId = null;
      step1.style.display = 'block';
      step2.style.display = 'none';
      step3.style.display = 'none';
    }

    leForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const domain = document.getElementById('pubLeDomain').value.trim();
      const btn = document.getElementById('pubLeStartBtn');
      btn.disabled = true;
      btn.textContent = 'Creating Challenge…';
      try {
        const res = await fetch('/api/certificates/letsencrypt/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to start ACME challenge');
        activeOrderId = data.id;
        const ch = (data.challenges && data.challenges[0]) || {};

        step1.style.display = 'none';
        step2.style.display = 'block';
        step2.innerHTML = `
          <div class="generator-hero">
            <h4>📋 DNS Verification Required</h4>
            <p>Add this TXT record to your DNS zone, verify propagation using <a href="/dns-lookup?domain=${encodeURIComponent(ch.recordName || '')}&type=TXT" target="_blank" style="color:#0D9488;font-weight:600;">DNS Lookup</a>, then click Verify.</p>
          </div>
          <div class="generator-form-grid" style="margin-top:16px;">
            <div class="field full">
              <label>Record Type</label>
              <input type="text" value="TXT" readonly>
            </div>
            <div class="field full">
              <label>TXT Host / Name</label>
              <input type="text" id="pubLeTxtName" value="${esc(ch.recordName)}" readonly onclick="this.select()">
            </div>
            <div class="field full">
              <label>TXT Value</label>
              <input type="text" id="pubLeTxtVal" value="${esc(ch.recordValue)}" readonly onclick="this.select()">
            </div>
          </div>
          <div class="modal-actions" style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="pubLeVerifyBtn">I've Added the DNS Record — Issue Certificate</button>
            <button type="button" class="btn btn-ghost" id="pubLeBackBtn">Start Over</button>
          </div>
        `;
        document.getElementById('pubLeBackBtn').onclick = resetLe;
        document.getElementById('pubLeVerifyBtn').onclick = async (ev) => {
          const vBtn = ev.target;
          vBtn.disabled = true;
          vBtn.textContent = 'Verifying DNS & Issuing…';
          try {
            const vRes = await fetch(`/api/certificates/letsencrypt/complete/${encodeURIComponent(activeOrderId)}`, { method: 'POST' });
            const vData = await vRes.json();
            if (!vRes.ok) throw new Error(vData.error || 'Verification failed');

            step2.style.display = 'none';
            step3.style.display = 'block';
            step3.innerHTML = `
              <div class="generator-hero">
                <h4>✅ Let's Encrypt Certificate Issued</h4>
                <p>Ready for <strong>${esc(vData.domain)}</strong>.</p>
              </div>
              <div style="margin-top:14px;">
                <strong>Included Files:</strong>
                <ul style="margin:6px 0 14px 18px; color:#334155;">
                  ${(vData.files || []).map(f => `<li>${esc(f)}</li>`).join('')}
                </ul>
              </div>
              <div class="modal-actions" style="display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" id="pubLeDlBtn">⬇ Download Files (.tar.gz)</button>
                <button type="button" class="btn btn-ghost" id="pubLeResetBtn">Generate Another</button>
              </div>
              ${ephemeralNoticeHtml()}
              ${advantageBannerHtml(`Monitor ${vData.domain} Before 90-Day Expiry`, vData.domain)}
            `;
            document.getElementById('pubLeDlBtn').onclick = () => downloadBundle(vData, `letsencrypt-${vData.domain}.tar.gz`);
            document.getElementById('pubLeResetBtn').onclick = resetLe;
          } catch (vErr) {
            alert(vErr.message);
            vBtn.disabled = false;
            vBtn.textContent = "I've Added the DNS Record — Issue Certificate";
          }
        };
      } catch (err) {
        alert(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = "Start Let's Encrypt Challenge";
      }
    });
  }
})();
