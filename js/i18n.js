/* NOMĒ site language (English / العربية). The choice is kept in the address (?lang=ar) and remembered.
   All Arabic wording lives in js/ar.js, which is loaded only for Arabic visitors. */
(function () {
  let lang = 'en';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') { lang = q; localStorage.setItem('nome_lang', q); }
    else lang = localStorage.getItem('nome_lang') === 'ar' ? 'ar' : 'en';
  } catch (e) {}
  window.nomeLang = lang;
  const html = document.documentElement, norm = window.nomeNorm = s => s.replace(/\s+/g, ' ').replace(/'/g, '’').trim();
  html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  window.T = s => (lang === 'ar' && window.NOME_AR && NOME_AR[norm(String(s))]) || s;
  if (lang === 'ar') document.write('<script src="js/ar.js?v=2"><\/script><style id="arHold">body{visibility:hidden}</style>');

  /* translate the words of a page, leaving links, prices and names in place */
  window.nomeTranslate = function (root) {
    if (lang !== 'ar' || !window.NOME_AR) return;
    const K = window.NOME_AR_KEYS || {};
    root.querySelectorAll('[data-i18n]').forEach(el => { const t = K[el.dataset.i18n]; if (t) el.innerHTML = t; });
    root.querySelectorAll('[data-i18n-alt]').forEach(el => { const t = K[el.dataset.i18nAlt]; if (t) el.alt = t; });
    root.querySelectorAll('label').forEach(l => { if (!l.dataset.label && l.firstChild && l.firstChild.nodeType === 3) l.dataset.label = l.firstChild.textContent.trim(); });
    root.querySelectorAll('option').forEach(o => { const v = o.value; o.dataset.en = o.text; o.value = v; });
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script,style,.signature,.language,[data-keep]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const todo = []; while (w.nextNode()) todo.push(w.currentNode);
    todo.forEach(n => { const k = norm(n.nodeValue), t = k && NOME_AR[k]; if (t) n.nodeValue = (/^\s/.test(n.nodeValue) ? ' ' : '') + t + (/\s$/.test(n.nodeValue) ? ' ' : ''); });
    root.querySelectorAll('[alt],[aria-label],[placeholder],[data-caption]').forEach(el => ['alt', 'aria-label', 'placeholder'].forEach(a => { const v = el.getAttribute(a), t = v && NOME_AR[norm(v)]; if (t) el.setAttribute(a, t); }));
  };
  /* called once at the end of <body>, before the other scripts */
  window.nomeApplyLang = function () {
    if (lang === 'ar') { nomeTranslate(document.body); document.title = T(document.title); const h = document.getElementById('arHold'); h && h.remove(); }
    document.querySelectorAll('[data-lang-switch]').forEach(a => {
      const to = lang === 'ar' ? 'en' : 'ar';
      const url = () => { const u = new URL(location.href); u.searchParams.delete('gift'); u.searchParams.delete('occasion'); u.searchParams.delete('band'); u.searchParams.set('lang', to); return u.pathname + u.search; };
      a.href = url();
      (a.querySelector('span') || a).textContent = to === 'ar' ? 'العربية' : 'English'; a.setAttribute('aria-label', to === 'ar' ? 'العربية' : 'English');
      a.lang = to; a.setAttribute('hreflang', to);
      a.addEventListener('click', () => {
        a.href = url();
        try {
          localStorage.setItem('nome_lang', to);
          const mid = 160, s = [...document.querySelectorAll('main section[id]')].find(x => { const r = x.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
          sessionStorage.setItem('nome_return', JSON.stringify(s && scrollY > 200 ? { id: s.id, off: -s.getBoundingClientRect().top / s.offsetHeight } : {}));
        } catch (e) {}
      });
    });
  };
  addEventListener('error', () => { const h = document.getElementById('arHold'); h && h.remove(); });
  setTimeout(() => { const h = document.getElementById('arHold'); h && h.remove(); }, 4000);
})();
