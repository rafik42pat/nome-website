/* Shared behaviour for every NOMĒ page: buttons by sales mode, contact links, cookie consent, analytics. */
(function () {
  const C = window.NOME_CONFIG || {};
  const T = window.T || (s => s), ar = window.nomeLang === 'ar';
  const money = ar ? `${String(C.rrp).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])} د.إ.` : `${C.currency} ${C.rrp}`;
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
      window.nomeTranslate && nomeTranslate(bar); document.body.appendChild(bar);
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
      a.textContent = T(kind === 'gift' ? 'Order this gift through our gifting partner' : 'Shop NOMĒ at our gifting partner');
      let url = C.partner.url;
      const g = giftDetails();
      if (kind === 'gift' && g && C.partner.passesPersonalisation) {
        const u = new URL(url); u.searchParams.set('occasion', g.design); if (g.name) u.searchParams.set('name', g.name); if (g.message) u.searchParams.set('message', g.message); if (g.card) u.searchParams.set('card', g.card); if (g.card && g.sign) u.searchParams.set('signoff', g.sign); url = u.toString();
      }
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
    } else {
      const g = kind === 'gift' ? giftDetails() : null;
      if (g && g.launch === 'coming') {             // set not on sale yet: never imply it can be bought
        a.textContent = T('Notify me at launch'); a.href = './?collection=' + g.gift + '#updates'; a.removeAttribute('target'); a.dataset.notify = g.gift;
        return;
      }
      delete a.dataset.notify;
      a.textContent = T('Enquire on WhatsApp');
      const t = g ? giftMessage(g) : T("Hi NOMĒ, I'd like to know more about NOMĒ.");
      a.href = wa(t); a.target = '_blank'; a.rel = 'noopener';
    }
  }
  /* the WhatsApp draft: exactly what the customer entered, nothing invented, empty lines left out */
  function giftMessage(g) {
    const L = [T('Hello NOMĒ,'), '', T('I would like to enquire about the following gift.'), ''], add = (k, v) => { if (v) L.push(`${T(k)} – ${v}`); };
    const std = g.presentation === 'standard';
    // labels and our own option names follow the site language; the customer's words are sent exactly as typed
    add('Collection', T(g.setName)); add('Price', money); add('Presentation', T(std ? 'Standard' : 'Personalised'));
    add('Occasion', g.occasion && T(g.occasion)); add('Band', T(g.designName)); add('Band header', g.header); add('Recipient', g.name); add('Band line', g.message);
    if (g.card || g.sign) add('Card language', T(g.cardLang === 'ar' ? 'Arabic' : 'English'));
    add('Message', g.card); add('Signature', g.sign);
    if (g.by) add('Required by', window.nomeDate ? nomeDate(g.by) : g.by);
    L.push('', T('Please confirm availability, delivery and payment details.'));
    return L.join('\n');
  }
  window.nomeGiftMessage = giftMessage;
  window.nomeRefreshCTAs = () => $$('[data-cta]').forEach(setCTA);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cta]'); if (!a) return;
    nomeTrack(partnerLive ? 'partner_click' : 'gift_enquiry_click', { placement: a.dataset.placement || a.dataset.cta, partner: partnerLive ? C.partner.name : '' });
  });

  /* ---------- text that depends on settings ---------- */
  $$('[data-rrp]').forEach(el => el.textContent = money);
  $$('[data-gift-status]').forEach(el => { const t = (C.gifts && C.gifts[el.dataset.giftStatus] || {}).status; el.textContent = t ? T(t) : ''; el.hidden = !t; });
  $$('[data-partner-note]').forEach(el => {
    if (partnerLive) el.textContent = C.partner.passesPersonalisation
      ? `Your chosen band, name, message and card will be sent to ${C.partner.name} with your order.`
      : `You'll enter your band choice, name, message and card on ${C.partner.name}'s website when you order.`;
    else el.textContent = T('NOMĒ is launching soon in the UAE. Send us your gift details on WhatsApp and we will be in touch.');
  });
  $$('[data-partner-name]').forEach(el => el.textContent = partnerLive ? C.partner.name : 'our gifting partner');
  $$('[data-partner-logo]').forEach(el => { if (partnerLive && C.partner.logo) { el.src = C.partner.logo; el.alt = C.partner.name; el.hidden = false; } });
  $$('[data-delivery]').forEach(el => { el.textContent = T(C.deliveryConfirmed || C.deliveryPrelaunch || ''); el.hidden = !el.textContent; });
  $$('[data-delivery-confirmed]').forEach(el => { el.textContent = T(C.deliveryConfirmed || ''); el.hidden = !C.deliveryConfirmed; });
  $$('[data-delivery-details]').forEach(el => { const d = C.deliveryDetails || []; el.hidden = !d.length; el.innerHTML = ''; d.forEach(x => { const li = document.createElement('li'); li.textContent = T(x); el.append(li); }); });
  /* launch status per set, from config */
  $$('[data-set-status]').forEach(el => { const g = (C.gifts || {})[el.dataset.setStatus] || {}; el.textContent = g.status ? T(g.status) : ''; el.hidden = !g.status; });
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
  $$('[data-wa]').forEach(a => { a.href = wa(T(a.dataset.wa || 'Hi NOMĒ')); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-email]').forEach(a => { a.href = 'mailto:' + C.email; if (!a.textContent.trim()) a.textContent = C.email; });
  $$('[data-instagram]').forEach(a => { if (C.instagram) { a.href = 'https://instagram.com/' + C.instagram; a.hidden = false; } else a.hidden = true; });
  $$('[data-tiktok]').forEach(a => { if (C.tiktok) { a.href = 'https://www.tiktok.com/@' + C.tiktok; a.hidden = false; } else a.hidden = true; });
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  $$('[data-partners-closed]').forEach(el => el.hidden = !!C.acceptingPartners);

  /* ---------- enquiry forms (corporate / partner) ---------- */
  $$('form[data-enquiry]').forEach(f => {
    const status = f.querySelector('.form-status');
    /* messages in the site's language, whatever language the browser is set to */
    f.addEventListener('invalid', e => { const v = e.target.validity; e.target.setCustomValidity(T(v.valueMissing ? (e.target.type === 'checkbox' ? 'Please tick this box to continue.' : e.target.tagName === 'SELECT' ? 'Please choose an option.' : 'Please fill in this field.') : v.typeMismatch ? 'Please enter a valid email address.' : 'Please check this field.')); }, true);
    ['input', 'change'].forEach(n => f.addEventListener(n, e => e.target.setCustomValidity && e.target.setCustomValidity('')));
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
          f.reset(); status.textContent = T(isList ? 'Thank you for signing up. Please check your inbox to confirm your email address.' : 'Thank you. We have received your enquiry and will reply within 2 working days.');
        } catch (err) { status.textContent = T('Sorry, something went wrong. Please message us on WhatsApp instead.'); }
        return;
      }
      const lines = [isList ? T('Hi NOMĒ, please add me to your mailing list.') : T('Hello NOMĒ, this is a corporate gifting enquiry.')];
      for (const [k, v] of data.entries()) if (typeof v === 'string' && v.trim() && k !== 'website') { const lb = f.querySelector(`[name="${k}"]`).closest('label'); const sel = f.elements[k]; const val = sel.tagName === 'SELECT' ? sel.selectedOptions[0].dataset.en || sel.selectedOptions[0].text : v; lines.push(`${lb.dataset.label || lb.firstChild.textContent.trim()}: ${val}`); }
      const hasFile = Array.from(data.values()).some(v => v instanceof File && v.size);
      if (hasFile) lines.push('(I will send our logo in this chat.)');
      window.open(wa(lines.join('\n')), '_blank');
      status.textContent = T(hasFile ? 'WhatsApp has opened with your enquiry. Please attach your logo in the chat.' : isList ? 'WhatsApp has opened. Send the message and we will add you to our mailing list.' : 'WhatsApp has opened with your enquiry.');
    });
  });

  /* ---------- picture galleries (collections page) ---------- */
  let lb;
  function lightbox(src, alt) {
    if (!lb) {
      lb = document.createElement('dialog'); lb.className = 'big zoom'; lb.innerHTML = `<button type="button" class="btn btn-line close">${T('Close')}</button><img alt="">`;
      document.body.append(lb); lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.close')) lb.close(); });
    }
    const i = lb.querySelector('img'); i.src = src; i.alt = alt || ''; lb.setAttribute('aria-label', alt || T('Enlarged picture')); lb.showModal();
  }
  $$('[data-gallery]').forEach(g => {
    const main = g.querySelector('.g-main img'), cap = g.querySelector('.g-cap');
    g.addEventListener('click', e => {
      const b = e.target.closest('.g-thumbs button');
      if (b) {
        g.querySelectorAll('.g-thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b));
        main.removeAttribute('srcset'); main.src = b.dataset.src; main.alt = b.getAttribute('aria-label'); if (cap) cap.textContent = b.getAttribute('aria-label');
      } else if (e.target.closest('.g-main')) lightbox(main.currentSrc || main.src, main.alt);
    });
  });

  /* ---------- unboxing film: the photograph stays until a video file is set in config.js ---------- */
  const film = document.querySelector('[data-film]'), F = C.film || {};
  if (film && 'IntersectionObserver' in window) {
    const has = x => x && (x.mp4 || x.webm), port = matchMedia('(max-width: 840px)').matches && has(F.portrait) ? F.portrait : has(F.landscape) ? F.landscape : has(F.portrait) ? F.portrait : null;
    if (port) {
      const still = film.querySelector('img'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
      if (port === F.portrait) film.classList.add('portrait');
      let v = null, byHand = false;
      const ICON = { play: 'M7 4l13 8-13 8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z', off: 'M4 9v6h4l5 5V4L8 9zM16 9l5 6M21 9l-5 6', on: 'M4 9v6h4l5 5V4L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' };
      const bar = document.createElement('div'); bar.className = 'film-ctl';
      bar.innerHTML = ['play', 'sound'].map(k => `<button type="button" data-f="${k}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path/></svg></button>`).join('');
      const [bp, bs] = bar.children, paint = () => {
        const on = v && !v.paused; bp.setAttribute('aria-label', T(on ? 'Pause the film' : 'Play the film')); bp.querySelector('path').setAttribute('d', on ? ICON.pause : ICON.play);
        const m = !v || v.muted; bs.setAttribute('aria-label', T(m ? 'Turn sound on' : 'Turn sound off')); bs.querySelector('path').setAttribute('d', m ? ICON.off : ICON.on); bs.hidden = !v;
      };
      const make = () => {
        if (v) return; v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata'; v.setAttribute('aria-label', still.alt);
        [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(([k, t]) => { if (port[k]) { const s = document.createElement('source'); s.src = port[k]; s.type = t; v.append(s); } });
        v.addEventListener('playing', () => film.classList.add('rolling')); ['play', 'pause', 'volumechange'].forEach(n => v.addEventListener(n, paint));
        v.lastElementChild.addEventListener('error', () => { v.remove(); bar.remove(); film.classList.remove('rolling', 'portrait'); });   // file missing: the photograph stays
        still.after(v); paint();
      };
      const play = () => { make(); const p = v.play(); p && p.catch(() => {}); };
      bp.addEventListener('click', () => { if (v && !v.paused) { byHand = true; v.pause(); } else { byHand = false; play(); } });
      bs.addEventListener('click', () => { v.muted = !v.muted; });
      film.append(bar); paint();
      new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { if (!calm && !byHand) play(); } else if (v && !v.paused) v.pause(); }), { threshold: .35 }).observe(film);
    }
  }

  /* ---------- reviews: hidden until genuine, verified reviews are added in config.js ---------- */
  const rv = document.getElementById('reviews'), real = (C.reviews || []).filter(x => x && x.verified === true && x.text && x.firstName);
  if (rv && real.length) {
    const list = rv.querySelector('.rv-list');
    real.forEach(x => {
      const f = document.createElement('figure'), n = Math.max(1, Math.min(5, Math.round(x.rating || 0)));
      if (x.photo) { const i = new Image(); i.src = x.photo; i.alt = ''; i.loading = 'lazy'; f.append(i); }
      if (x.rating) { const st = document.createElement('p'); st.className = 'stars'; st.textContent = '★'.repeat(n) + '☆'.repeat(5 - n); st.setAttribute('role', 'img'); st.setAttribute('aria-label', T('{n} out of 5').replace('{n}', n)); f.append(st); }
      const b = document.createElement('blockquote'); b.dir = 'auto'; b.textContent = x.text; const c = document.createElement('figcaption');
      c.textContent = [x.firstName, x.location, x.occasion && T(x.occasion), T('Verified customer')].filter(Boolean).join(' · '); f.append(b, c); list.append(f);
    });
    rv.hidden = false;
  }

  window.nomeRefreshCTAs();
  /* ---------- after a language switch, come back to the same part of the page ---------- */
  try {
    const back = JSON.parse(sessionStorage.getItem('nome_return') || 'null');
    if (back) {
      const el = back.id && document.getElementById(back.id), top = () => el && scrollTo({ top: el.getBoundingClientRect().top + scrollY + back.off * el.offsetHeight, behavior: 'instant' });
      history.scrollRestoration = 'manual';
      const done = () => { top(); setTimeout(() => { top(); sessionStorage.removeItem('nome_return'); }, 120); };
      if (document.readyState === 'complete') done(); else { requestAnimationFrame(top); addEventListener('load', done); }
    }
  } catch (e) {}
})();
