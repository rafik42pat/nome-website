/* Shared behaviour for every NOMĒ page: buttons by sales mode, contact links, cookie consent, analytics. */
(function () {
  const C = window.NOME_CONFIG || {};
  const $$ = s => Array.from(document.querySelectorAll(s));
  const wa = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
  const partnerLive = C.salesMode === 'partner' && C.partner && C.partner.url;

  /* ---------- analytics (only after consent) ---------- */
  let consent = null;
  try { consent = localStorage.getItem('nome_consent'); } catch (e) {}
  function loadAnalytics() {
    if (C.ga4 && !window.gtag) {
      const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.ga4; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', C.ga4);
    }
    if (C.metaPixel && !window.fbq) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', C.metaPixel); fbq('track', 'PageView');
    }
  }
  /* mobile menu */
  const hdr = document.querySelector('header'), mb = document.querySelector('.menu-btn');
  if (hdr && mb) {
    const setMenu = open => { hdr.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); const pa = mb.querySelector('path'); if (pa) pa.setAttribute('d', open ? 'M5 3l18 18M23 3 5 21' : 'M2 8h24M2 16h24'); };
    mb.addEventListener('click', () => setMenu(!hdr.classList.contains('open')));
    hdr.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', e => { if (!hdr.contains(e.target)) setMenu(false); });
  }
  /* mark the current page in the menu */
  const here = location.pathname.split('/').pop().replace(/\.html$/, '') || '';
  document.querySelectorAll('.links a').forEach(a => { const t = (a.getAttribute('href') || '').split(/[?#]/)[0].replace(/\.html$/, ''); if (t && t === here) a.setAttribute('aria-current', 'page'); });
  window.nomeTrack = function (name, params) {
    try { if (window.gtag) gtag('event', name, params || {}); if (window.fbq) fbq('trackCustom', name, params || {}); } catch (e) {}
  };
  if ((C.ga4 || C.metaPixel)) {
    if (consent === 'yes') loadAnalytics();
    else if (consent !== 'no') {
      const bar = document.createElement('div'); bar.className = 'consent'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Cookie consent');
      bar.innerHTML = `<p>We use cookies to understand how visitors use our site. <a href="privacy.html">Privacy policy</a></p><div><button type="button" class="btn btn-line" data-c="no">Decline</button><button type="button" class="btn btn-fill" data-c="yes">Accept</button></div>`;
      document.body.appendChild(bar);
      bar.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; try { localStorage.setItem('nome_consent', b.dataset.c); } catch (err) {} if (b.dataset.c === 'yes') loadAnalytics(); bar.remove(); });
    }
  }

  /* ---------- call-to-action buttons ----------
     data-cta="primary"  -> main purchase button
     data-cta="gift"     -> purchase button under the personalisation preview (uses window.nomeGift()) */
  function giftDetails() { return (window.nomeGift && window.nomeGift()) || null; }
  function setCTA(a) {
    const kind = a.dataset.cta;
    if (partnerLive) {
      a.textContent = kind === 'gift' ? 'Order this gift through our gifting partner' : 'Shop NOMĒ at our gifting partner';
      let url = C.partner.url;
      const g = giftDetails();
      if (kind === 'gift' && g && C.partner.passesPersonalisation) {
        const u = new URL(url); u.searchParams.set('occasion', g.design); if (g.name) u.searchParams.set('name', g.name); if (g.message) u.searchParams.set('message', g.message); if (g.card) u.searchParams.set('card', g.card); if (g.card && g.sign) u.searchParams.set('signoff', g.sign); url = u.toString();
      }
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
    } else {
      const g = kind === 'gift' ? giftDetails() : null;
      if (g && g.launch === 'coming') {             // set not on sale yet: never imply it can be bought
        a.textContent = 'Notify me at launch'; a.href = './?collection=' + g.gift + '#updates'; a.removeAttribute('target'); a.dataset.notify = g.gift;
        return;
      }
      delete a.dataset.notify;
      a.textContent = kind === 'gift' ? 'Enquire on WhatsApp' : 'Enquire on WhatsApp';
      const t = g ? giftMessage(g) : "Hi NOMĒ, I'd like to know more about NOMĒ.";
      a.href = wa(t); a.target = '_blank'; a.rel = 'noopener';
    }
  }
  /* the WhatsApp draft: exactly what the customer entered, nothing invented, empty lines left out */
  function giftMessage(g) {
    const L = [`Hi NOMĒ, I'd like to enquire about this gift.`, `Set: ${g.setName}`, `Price: ${C.currency} ${C.rrp}`];
    if (g.presentation === 'standard') { L.push('Presentation: Standard', 'Band: NOMĒ Signature'); return L.join('\n'); }
    L.push('Presentation: Personalised', `Band: ${g.designName}`);
    if (g.header) L.push(`Header: ${g.header}`);
    if (g.name) L.push(`Name: ${g.name}`);
    if (g.message) L.push(`Band line: ${g.message}`);
    if (g.card || g.sign) L.push(`Card language: ${g.cardLang === 'ar' ? 'Arabic' : 'English'}`);
    if (g.sign) L.push(`Sign-off: ${g.sign}`);
    if (g.card) L.push(`Card: ${g.card}`);
    return L.join('\n');
  }
  window.nomeGiftMessage = giftMessage;
  window.nomeRefreshCTAs = () => $$('[data-cta]').forEach(setCTA);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cta]'); if (!a) return;
    nomeTrack(partnerLive ? 'partner_click' : 'gift_enquiry_click', { placement: a.dataset.placement || a.dataset.cta, partner: partnerLive ? C.partner.name : '' });
  });

  /* ---------- text that depends on settings ---------- */
  $$('[data-rrp]').forEach(el => el.textContent = `${C.currency} ${C.rrp}`);
  $$('[data-gift-status]').forEach(el => { const t = (C.gifts && C.gifts[el.dataset.giftStatus] || {}).status; el.textContent = t || ''; el.hidden = !t; });
  $$('[data-partner-note]').forEach(el => {
    if (partnerLive) el.textContent = C.partner.passesPersonalisation
      ? `Your chosen band, name, message and card will be sent to ${C.partner.name} with your order.`
      : `You'll enter your band choice, name, message and card on ${C.partner.name}'s website when you order.`;
    else el.textContent = 'NOMĒ is launching soon in the UAE. Send us your gift details on WhatsApp and we will be in touch.';
  });
  $$('[data-partner-name]').forEach(el => el.textContent = partnerLive ? C.partner.name : 'our gifting partner');
  $$('[data-partner-logo]').forEach(el => { if (partnerLive && C.partner.logo) { el.src = C.partner.logo; el.alt = C.partner.name; el.hidden = false; } });
  $$('[data-delivery]').forEach(el => { el.textContent = C.deliveryConfirmed || C.deliveryPrelaunch || ''; el.hidden = !el.textContent; });
  /* launch status per set, from config */
  $$('[data-set-status]').forEach(el => { const g = (C.gifts || {})[el.dataset.setStatus] || {}; el.textContent = g.status || ''; el.hidden = !g.status; });
  $$('[data-set-only]').forEach(el => { const g = (C.gifts || {})[el.dataset.setOnly.split(':')[0]] || {}; el.hidden = el.dataset.setOnly.split(':')[1] !== (g.launch === 'coming' ? 'coming' : 'open'); });
  /* "Notify me at launch" links: land on the sign-up with that set chosen */
  function chooseCollection(k) { const s = document.querySelector('form[data-enquiry="updates"] [name="collection"]'); if (s && k) s.value = k; }
  try { const q = new URLSearchParams(location.search).get('collection'); if (q) chooseCollection(q); } catch (e) {}
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-notify]'); if (!a) return;
    nomeTrack('notify_click', { collection: a.dataset.notify });
    const f = document.getElementById('updates');
    if (f) { e.preventDefault(); chooseCollection(a.dataset.notify); f.scrollIntoView({ behavior: 'smooth' }); setTimeout(() => { const i = f.querySelector('input[type=email]'); i && i.focus({ preventScroll: true }); }, 500); }
  });
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa || 'Hi NOMĒ'); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-email]').forEach(a => { a.href = 'mailto:' + C.email; if (!a.textContent.trim()) a.textContent = C.email; });
  $$('[data-instagram]').forEach(a => { if (C.instagram) { a.href = 'https://instagram.com/' + C.instagram; a.hidden = false; } else a.hidden = true; });
  $$('[data-tiktok]').forEach(a => { if (C.tiktok) { a.href = 'https://www.tiktok.com/@' + C.tiktok; a.hidden = false; } else a.hidden = true; });
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  $$('[data-partners-closed]').forEach(el => el.hidden = !!C.acceptingPartners);

  /* ---------- enquiry forms (corporate / partner) ---------- */
  $$('form[data-enquiry]').forEach(f => {
    const status = f.querySelector('.form-status');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const kind = f.dataset.enquiry, data = new FormData(f);
      nomeTrack(kind + '_enquiry');
      const isList = kind === 'updates';
      if (isList && f.elements.website && f.elements.website.value) return;   // spam trap
      const endpoint = isList ? C.listEndpoint : C.formEndpoint;
      if (endpoint) {
        data.append('_subject', `NOMĒ ${kind} enquiry`);
        try {
          const r = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!r.ok) throw new Error();
          f.reset(); status.textContent = isList ? 'Thank you for signing up. Please check your inbox to confirm your email address.' : 'Thank you. We have received your enquiry and will reply within 2 working days.';
        } catch (err) { status.textContent = 'Sorry, something went wrong. Please message us on WhatsApp instead.'; }
        return;
      }
      const lines = [isList ? 'Hi NOMĒ, please add me to your mailing list.' : `NOMĒ ${kind} enquiry`];
      for (const [k, v] of data.entries()) if (typeof v === 'string' && v.trim() && k !== 'website') { const lb = f.querySelector(`[name="${k}"]`).closest('label'); lines.push(`${lb.dataset.label || lb.firstChild.textContent.trim()}: ${v}`); }
      const hasFile = Array.from(data.values()).some(v => v instanceof File && v.size);
      if (hasFile) lines.push('(I will send our logo in this chat.)');
      window.open(wa(lines.join('\n')), '_blank');
      status.textContent = hasFile ? 'WhatsApp has opened with your enquiry. Please attach your logo in the chat.' : isList ? 'WhatsApp has opened. Send the message and we will add you to our mailing list.' : 'WhatsApp has opened with your enquiry.';
    });
  });

  window.nomeRefreshCTAs();
})();
