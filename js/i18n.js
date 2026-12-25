/* NOMĒ language switch (English / العربية).
   The chosen language is kept in the address (?lang=ar) and remembered for the next page.
   Arabic strings below: the hero copy is the approved brief text; the rest are drafts awaiting native-speaker approval. */
(function () {
  const AR = {
    'nav.collections': 'المجموعات',
    'nav.fragrances': 'عطورنا',
    'nav.personalisation': 'تخصيص الهدية',
    'nav.story': 'قصتنا',
    'nav.corporate': 'هدايا الشركات',
    'nav.menu': 'القائمة',
    'strip.text': 'تخصيص مجاني مع كل مجموعة',
    'hero.eyebrow': 'مجموعة النهار والمساء للرجال',
    'hero.h1': '<span>عطران.</span><em>وهدية لا تُنسى.</em>',
    'hero.lead': '<span>اسمه على العلبة وكلماتك على البطاقة.</span> <span>نخصّص هديتك بالعربية أو الإنجليزية مجاناً.</span>',
    'hero.price': '<strong>٢٩٩ د.إ.</strong> <span>أو دو بارفان، ٢ × ١٠٠ مل</span>',
    'hero.alt': 'عطرا بلاك بيرش وأمبر ليف في علبة مفتوحة مع شريط بلون عنابي يحمل اسم أحمد وبطاقة إهداء.',
    'title.home': 'نومي للعطور · مجموعة النهار والمساء للرجال',
    'hero.cta': 'خصّص هديتك',
    'hero.explore': 'اكتشف المجموعة',
    'hero.launch': 'قريباً في الإمارات',
    'hero.notify': 'أبلغني عند الإطلاق',
    'benefit.1': 'تخصيص مجاني',
    'benefit.2': 'علبة هدايا نومي المميّزة',
    'benefit.3': 'صُنع في الإمارات',
    'sticky.cta': 'خصّص هديتك · ٢٩٩ د.إ.'
  };
  let lang = 'en';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') { lang = q; localStorage.setItem('nome_lang', q); }
    else lang = localStorage.getItem('nome_lang') || 'en';
  } catch (e) {}
  window.nomeLang = lang;
  const html = document.documentElement;
  html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  function apply() {
    if (lang === 'ar') {
      document.querySelectorAll('[data-i18n]').forEach(el => { const t = AR[el.dataset.i18n]; if (t) el.innerHTML = t; });
      document.querySelectorAll('[data-i18n-alt]').forEach(el => { const t = AR[el.dataset.i18nAlt]; if (t) el.alt = t; });
      const tt = document.documentElement.dataset.i18nTitle; if (tt && AR[tt]) document.title = AR[tt];
      document.querySelectorAll('[data-i18n-label]').forEach(el => { const t = AR[el.dataset.i18nLabel]; if (t) el.setAttribute('aria-label', t); });
    }
    document.querySelectorAll('[data-lang-switch]').forEach(a => {
      const to = lang === 'ar' ? 'en' : 'ar', u = new URL(location.href);
      u.searchParams.set('lang', to);
      a.href = u.pathname + u.search + u.hash;
      (a.querySelector('span') || a).textContent = to === 'ar' ? 'العربية' : 'English'; a.setAttribute('aria-label', to === 'ar' ? 'العربية' : 'English');
      a.lang = to; a.setAttribute('hreflang', to);
      a.addEventListener('click', () => { try { localStorage.setItem('nome_lang', to); } catch (e) {} });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
