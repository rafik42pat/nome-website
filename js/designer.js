/* NOMĒ gift designer.
   Every personalisation link lands here: ./?gift=him&occasion=birthday#personalise  (or &band=love)
   The gift is kept in this browser tab, so changing the site language or page never loses it. */
(function () {
  const B = window.NOME_BANDS, C = window.NOME_CONFIG, T = window.T || (s => s), $ = id => document.getElementById(id);
  if (!B || !$('pers')) return;
  document.head.insertAdjacentHTML('beforeend', '<style>' + B.fontCSS('fonts/') + '</style>');
  const track = (n, p) => window.nomeTrack && nomeTrack(n, p);
  const siteAr = window.nomeLang === 'ar';
  const P = $('pers'), mq = matchMedia('(max-width: 840px)');
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- the gift ---------- */
  const NEUTRAL = 'deco';                       // no occasion chosen yet: a neutral "For You" band
  const FIELDS = { rname: 'name', rmsg: 'message', rcard: 'card', rsign: 'sign' };
  const LIMIT = { rname: C.nameMax, rmsg: C.messageMax, rcard: C.cardMax || 300, rsign: C.signMax || 40 };
  const S = { gift: 'him', pres: 'personalised', occ: '', band: NEUTRAL, header: 'foryou', name: '', message: '', cardLang: 'en', card: '', sign: '', by: '', step: 1 };
  const KEY = 'nome_gift';
  let restored = false;
  try { const o = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (o) { Object.keys(S).forEach(k => { if (typeof o[k] === typeof S[k]) S[k] = o[k]; }); restored = true; } } catch (e) {}
  if (!C.gifts[S.gift]) S.gift = 'him'; if (!B.BY_ID[S.band]) S.band = NEUTRAL;
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const OCC = [
    { id: 'birthday', name: 'Birthday', band: 'birthday' }, { id: 'anniversary', name: 'Anniversary', band: 'love' },
    { id: 'wedding', name: 'Wedding', band: 'mabrook' }, { id: 'eid', name: 'Eid', band: 'eid' },
    { id: 'dad', name: 'Father’s Day', band: 'dad' }, { id: 'congrats', name: 'Congratulations', band: 'congrats' },
    { id: 'thanks', name: 'Thank You', band: 'thanks' }, { id: 'ramadan', name: 'Ramadan', band: 'ramadan' },
    { id: 'national', name: 'UAE National Day', band: 'national' }, { id: 'seasons', name: 'Season’s Greetings', band: 'seasons' }
  ];
  const OCC_BY = Object.fromEntries(OCC.map(o => [o.id, o]));
  const ALIAS = { love: 'anniversary', mabrook: 'wedding', fathers: 'dad', congratulations: 'congrats' };
  const G = () => C.gifts[S.gift];
  const std = () => S.pres === 'standard';
  const band = () => std() ? 'signature' : S.band;
  const prem = () => !!B.BY_ID[band()].premium;
  const header = () => prem() ? S.header : '';
  const headerText = () => { if (!prem()) return ''; const h = B.HEADERS.find(x => x.id === S.header) || B.HEADERS[0]; return /[؀-ۿ]/.test(S.name) ? h.ar : h.en; };
  const t = k => S[k].trim();
  const needName = () => !std() && !t('name') && G().launch !== 'coming';

  /* exactly what was entered; Standard sends no custom fields */
  window.nomeGift = () => ({
    gift: S.gift, setName: G().set, launch: G().launch, presentation: S.pres,
    design: band(), designName: B.BY_ID[band()].name, header: std() ? '' : headerText(), cardLang: S.cardLang,
    occasion: std() || !S.occ ? '' : OCC_BY[S.occ].name,
    by: G().launch === 'coming' ? '' : S.by,      // kept in S, so it returns with a collection that can be ordered
    ...(std() ? { name: '', message: '', card: '', sign: '' } : { name: t('name'), message: t('message'), card: t('card'), sign: t('sign') })
  });

  /* ---------- message suggestions, in the card's language (not the site's) ---------- */
  const PRESETS = {
    en: {
      birthday: 'Wishing you happiness, success, and many more unforgettable moments in the year ahead.',
      anniversary: 'Here is to every memory we share and all the chapters still to come.',
      wedding: 'Wishing you both a lifetime of love, laughter and happiness together.',
      eid: 'Sending warm wishes to you and your loved ones on this special occasion.',
      dad: 'Thank you for everything you are and everything you do. We love you.',
      congrats: 'So proud of everything you have achieved. Wishing you continued success.',
      thanks: 'A small gesture of appreciation for everything you do.',
      ramadan: 'Wishing you and your family a blessed and peaceful Ramadan.'
    },
    ar: {
      birthday: 'أتمنى لك عاماً مليئاً بالسعادة والنجاح ولحظات لا تُنسى.',
      anniversary: 'إلى كل ذكرى جمعتنا، وإلى كل الفصول التي لم تُكتب بعد.',
      wedding: 'ألف مبروك، ونتمنى لكما عمراً من المحبة والسعادة معاً.',
      eid: 'أطيب التهاني لك ولأحبتك بهذه المناسبة السعيدة. عيدكم مبارك.',
      dad: 'شكراً على كل ما أنت عليه وكل ما تفعله من أجلنا. نحبك.',
      congrats: 'فخورون بكل ما حققته، ونتمنى لك دوام النجاح.',
      thanks: 'لفتة بسيطة تقديراً لكل ما تقدّمه.',
      ramadan: 'نتمنى لك ولعائلتك شهراً مباركاً مليئاً بالسكينة.'
    }
  };
  const isPreset = x => ['en', 'ar'].some(l => Object.values(PRESETS[l]).includes(x));
  const SIGN_PH = { en: 'With love, Your Family', ar: 'مع خالص المحبة، عائلتك' };
  const SAMPLE = { en: { card: 'Wishing you happiness, success and many more special moments.', sign: 'With love, Your Family' },
                   ar: { card: 'أتمنى لك السعادة والنجاح ولحظات جميلة لا تنتهي.', sign: 'مع خالص المحبة، عائلتك' } };

  /* ---------- build the choices ---------- */
  $('occChips').innerHTML = OCC.map(o => `<button type="button" data-occ="${o.id}" aria-pressed="false">${T(o.name)}</button>`).join('');
  const thumb = d => `<button type="button" class="thumb" data-id="${d.id}" aria-pressed="false"><span class="tb"></span><span>${T(d.name)}</span></button>`;
  $('thumbs').innerHTML = B.DESIGNS.filter(d => !d.standard && !d.premium).map(thumb).join('');
  $('thumbsP').innerHTML = B.DESIGNS.filter(d => d.premium).map(thumb).join('');
  $('rhead').innerHTML = B.HEADERS.map(h => `<option value="${h.id}">${h.en} · ${h.ar}</option>`).join('');
  $('rinspire').insertAdjacentHTML('beforeend', Object.keys(PRESETS.en).map(k => `<option value="${k}">${T(OCC_BY[k].name)}</option>`).join(''));
  Object.keys(FIELDS).forEach(id => { $(id).maxLength = LIMIT[id]; $(id).value = S[FIELDS[id]]; });
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $('rby').min = today.toISOString().slice(0, 10); $('rby').value = S.by;

  /* ---------- drawing ---------- */
  const press = (sel, key, val) => document.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === val));
  let near = false;                            // pictures and band fonts load only when the designer is close to view
  function pictures(shot, card) {
    if (!near) { card.parentNode.hidden = std(); return; }
    const sampleName = siteAr ? 'أحمد' : 'Ahmed', nm = std() ? '' : (t('name') || sampleName);
    shot.innerHTML = NOME_SHOT({ design: band(), name: nm, line: std() ? '' : t('message'), header: header(), gift: S.gift }); B.fit(shot);
    card.parentNode.hidden = std();
    if (std()) return;
    const x = SAMPLE[S.cardLang], own = t('card') || t('sign');
    card.innerHTML = B.cardSVG(t('name') || (S.cardLang === 'ar' ? 'أحمد' : 'Ahmed'), own ? t('card') : x.card, 'front', C.cardTheme === 'match' ? 'match:' + band() : C.cardTheme, own ? t('sign') : x.sign, S.cardLang);
    B.fit(card);
  }
  function draw() {
    press('#giftSeg button', 'gift', S.gift); press('#presSeg button', 'pres', S.pres); press('#langSeg button', 'lang', S.cardLang);
    press('#occChips button', 'occ', S.occ); press('.thumb', 'id', S.band);
    P.classList.toggle('is-standard', std()); $('persFields').hidden = std();
    $('rheadWrap').hidden = !prem(); $('rhead').value = S.header;
    Object.keys(FIELDS).forEach(id => { $(id + 'C').textContent = `${S[FIELDS[id]].length}/${LIMIT[id]}`; });
    $('rsign').placeholder = SIGN_PH[S.cardLang];
    $('designName').textContent = T(B.BY_ID[S.band].name);
    $('greetHint').textContent = T(S.cardLang === 'ar' ? 'The card opens with their name, then your message and sign-off, written right to left.' : 'The card opens with “Dear” and their name, then your message and sign-off.');
    $('sampleNote').hidden = std() || (!!t('name') && !!(t('card') || t('sign')));
    pictures($('shot'), $('cardPv'));
    if ($('bigView').open) pictures($('bigShot'), $('bigCard'));
    if (t('name')) { $('nameErr').hidden = true; $('ctaErr').hidden = true; $('rname').removeAttribute('aria-invalid'); }
    summary(); save(); place();
    window.nomeRefreshCTAs && nomeRefreshCTAs();
  }
  const fmtDate = (iso, lang) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } };
  window.nomeDate = iso => fmtDate(iso, siteAr ? 'ar-AE-u-nu-arab' : 'en-GB');
  function summary() {
    const o = nomeGift(), rows = [['Collection', T(o.setName)], ['Presentation', T(std() ? 'Standard' : 'Personalised')]];
    if (o.occasion) rows.push(['Occasion', T(o.occasion)]);
    rows.push(['Band', T(o.designName)]);
    if (!std()) {
      if (o.header) rows.push(['Band header', o.header]);
      rows.push(['Recipient', o.name]);
      if (o.message) rows.push(['Band line', o.message]);
      if (o.card || o.sign) rows.push(['Card language', T(o.cardLang === 'ar' ? 'Arabic' : 'English')]);
      if (o.card) rows.push(['Message', o.card]);
      if (o.sign) rows.push(['Signature', o.sign]);
    }
    if (o.by) rows.push(['Required by', fmtDate(o.by, siteAr ? 'ar-AE' : 'en-GB')]);
    $('summary').innerHTML = rows.map(([k, x]) => `<div><dt>${T(k)}</dt><dd>${x ? `<bdi>${esc(x)}</bdi>` : `<i>${T('Not added yet')}</i>`}</dd></div>`).join('');
    const coming = G().launch === 'coming';
    $('designerLede').textContent = T(coming ? 'Preview your gift and receive a notification when this collection launches.' : 'See it take shape, then send us the details on WhatsApp.');
    document.querySelectorAll('[data-delivery-confirmed],[data-delivery-details]').forEach(el => { if (P.contains(el)) el.classList.toggle('off', coming); });
    $('availLine').textContent = coming ? T('Preview your gift and receive a notification when this collection launches.') : G().launch === 'available' ? T('Available in the UAE.') : T('Launching soon in the UAE. We’ll confirm availability, delivery and payment on WhatsApp before you order.');
    $('ctaNote').hidden = coming; $('byWrap').hidden = coming;
  }

  /* ---------- desktop: the preview column sits below the header and fits the screen, so its controls are always reachable ---------- */
  function place() {
    const R = $('persRight'); if (mq.matches) { R.style.top = R.style.maxHeight = ''; R.classList.remove('flow'); return; }
    const head = (document.querySelector('.mast') || {}).offsetHeight || 0, room = innerHeight - head - 24;
    R.classList.toggle('flow', room < 470);            // very short window: let the column scroll with the page
    R.style.top = head + 12 + 'px'; R.style.maxHeight = room < 470 ? '' : room + 'px';
  }
  addEventListener('resize', place);

  /* ---------- choices ---------- */
  function setBand(id, how) {
    if (!B.BY_ID[id]) return;
    S.band = id; S.pres = 'personalised';
    if (B.BY_ID[id].premium) S.header = B.BY_ID[id].header || 'foryou';
    else if (!S.occ || OCC_BY[S.occ].band !== id) { const o = OCC.find(x => x.band === id); S.occ = o && id !== 'love' ? o.id : ''; }   // "With Love" suits many occasions: leave it to the customer
    track('band_design_select', { design: id, via: how || 'thumb' });
  }
  function setOcc(id, how) { S.occ = id; if (id) setBand(OCC_BY[id].band, how || 'occasion'); else S.band = NEUTRAL; }
  $('occChips').addEventListener('click', e => { const b = e.target.closest('[data-occ]'); if (b) { closeAsk(); setOcc(S.occ === b.dataset.occ ? '' : b.dataset.occ); draw(); } });
  ['thumbs', 'thumbsP'].forEach(id => $(id).addEventListener('click', e => { const b = e.target.closest('.thumb'); if (b) { closeAsk(); setBand(b.dataset.id); draw(); } }));
  $('giftSeg').addEventListener('click', e => { const b = e.target.closest('[data-gift]'); if (b) { S.gift = b.dataset.gift; track('gift_select', { gift: S.gift }); draw(); } });
  $('presSeg').addEventListener('click', e => { const b = e.target.closest('[data-pres]'); if (b) { S.pres = b.dataset.pres; track('presentation_select', { presentation: S.pres }); draw(); go(S.step); } });
  $('rhead').addEventListener('change', () => { S.header = $('rhead').value; draw(); });
  $('rby').addEventListener('change', () => { S.by = $('rby').value; draw(); });
  let started = false, completed = false;
  Object.keys(FIELDS).forEach(id => $(id).addEventListener('input', () => {
    S[FIELDS[id]] = $(id).value;
    if (!started) { started = true; track('designer_start', { design: S.band }); }
    draw();
  }));
  $('rname').addEventListener('change', () => { if (!completed && t('name')) { completed = true; track('preview_complete', { design: S.band }); } });

  /* ---------- suggested messages: never change the band or the customer's words without asking ---------- */
  let pending = null;
  function ask(text, yes, no, onYes) {
    $('askText').textContent = text; $('askYes').textContent = yes; $('askNo').textContent = no;
    pending = onYes; $('ask').hidden = false; $('askYes').focus();
  }
  function closeAsk() { $('ask').hidden = true; pending = null; $('rinspire').value = ''; }
  $('askYes').addEventListener('click', () => { const f = pending; closeAsk(); f && f(); });
  $('askNo').addEventListener('click', closeAsk);
  function usePreset(k) { S.card = $('rcard').value = PRESETS[S.cardLang][k]; track('card_preset_select', { preset: k, lang: S.cardLang }); draw(); }
  $('rinspire').addEventListener('change', () => {
    const k = $('rinspire').value; if (!PRESETS.en[k]) return;
    const cur = B.BY_ID[S.band], want = B.BY_ID[OCC_BY[k].band], own = t('card') && !isPreset(t('card'));
    const switchTo = () => { setOcc(k, 'suggestion'); usePreset(k); };
    if (S.band === want.id) {
      if (own) ask(T('Replace your message with this suggestion?'), T('Replace my message'), T('Keep my message'), () => usePreset(k));
      else { usePreset(k); $('rinspire').value = ''; }
    } else if (S.band === NEUTRAL && !own) { switchTo(); $('rinspire').value = ''; }     // nothing chosen yet, nothing to lose
    else {
      ask(T(own ? 'Your band is {a}. Switch to the {b} band and replace your message with this suggestion?' : 'Your band is {a}. Switch to the {b} band and use this message?').replace('{a}', T(cur.name)).replace('{b}', T(want.name)),
        T('Switch to {b}').replace('{b}', T(want.name)), T('Keep {a}').replace('{a}', T(cur.name)), switchTo);
    }
  });
  /* card language is independent of the site language; the customer's own words are never translated */
  $('langSeg').addEventListener('click', e => {
    const b = e.target.closest('[data-lang]'); if (!b || b.dataset.lang === S.cardLang) return;
    const was = S.cardLang, k = Object.keys(PRESETS[was]).find(x => PRESETS[was][x] === t('card'));
    S.cardLang = b.dataset.lang;
    if (k) S.card = $('rcard').value = PRESETS[S.cardLang][k];        // an untouched suggestion follows the card language
    track('card_language', { lang: S.cardLang }); draw();
  });

  /* ---------- enlarge / view preview ---------- */
  function openBig(cardOnly) { $('bigView').classList.toggle('card-only', cardOnly === true); $('bigView').showModal(); pictures($('bigShot'), $('bigCard')); track('preview_enlarge', { design: S.band }); }
  document.querySelectorAll('[data-view-preview]').forEach(b => b.addEventListener('click', () => openBig()));
  document.querySelectorAll('[data-view-card]').forEach(b => b.addEventListener('click', () => openBig(true)));
  $('closeBig').addEventListener('click', () => $('bigView').close());
  $('bigView').addEventListener('click', e => { if (e.target === $('bigView')) $('bigView').close(); });

  /* ---------- a personalised gift needs a name ---------- */
  function showNameError(focus) {
    $('nameErr').hidden = false; $('ctaErr').hidden = false; $('rname').setAttribute('aria-invalid', 'true'); place();
    if (focus) { $('rname').focus({ preventScroll: true }); $('rname').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  P.querySelector('[data-cta="gift"]').addEventListener('click', e => {
    if (needName()) { e.preventDefault(); e.stopImmediatePropagation(); showNameError(); return; }
    track('whatsapp_open', { gift: S.gift, presentation: S.pres, design: band() });
  }, true);
  $('fixName').addEventListener('click', () => { go(2, true); showNameError(true); });

  /* ---------- phones: three steps ---------- */
  function go(n, scroll) {
    if (std() && n === 2) n = S.step < 2 ? 3 : 1;
    if (n === 3 && mq.matches && needName()) { S.step = 2; P.dataset.step = 2; paintSteps(); showNameError(true); save(); return; }
    S.step = n; P.dataset.step = n; paintSteps(); save();
    if (n === 3) draw(); if (n === 2) { B.fit($('thumbs')); B.fit($('thumbsP')); }
    if (scroll && mq.matches) P.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (scroll) track('designer_step', { step: n });
  }
  function paintSteps() {
    P.querySelectorAll('[data-go]').forEach(b => { const i = +b.dataset.go; b.setAttribute('aria-current', i === S.step ? 'step' : 'false'); b.classList.toggle('done', i < S.step); b.disabled = std() && i === 2; });
    P.querySelector('.bar i').style.width = (S.step / 3 * 100) + '%';
    P.querySelector('[data-back]').hidden = S.step === 1;
    P.querySelector('[data-next]').hidden = S.step === 3;
  }
  P.addEventListener('click', e => {
    const b = e.target.closest('[data-go],[data-next],[data-back]'); if (!b) return;
    if (b.dataset.go) go(+b.dataset.go, true);
    else if (b.hasAttribute('data-next')) go(S.step + 1, true);
    else go(std() && S.step === 3 ? 1 : S.step - 1, true);
  });
  /* keep the field being typed in above the phone keyboard */
  if (window.visualViewport) {
    const lift = () => { const el = document.activeElement; if (!mq.matches || !el || !el.matches('input,textarea,select') || !el.closest('form,#pers')) return;
      const r = el.getBoundingClientRect(), vv = window.visualViewport; if (r.bottom > vv.offsetTop + vv.height - 16 || r.top < vv.offsetTop + 70) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    visualViewport.addEventListener('resize', lift);
  }

  /* ---------- links into the designer ---------- */
  function open(g, occ, bandId, smooth) {
    if (g && C.gifts[g]) S.gift = g;
    occ = ALIAS[occ] || occ;
    if (occ && OCC_BY[occ]) { setOcc(occ, 'link'); S.pres = 'personalised'; }
    if (bandId && B.BY_ID[bandId]) setBand(bandId, 'link');
    draw(); go(1);
    $('personalise').scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }
  document.addEventListener('click', e => {      // links on this page keep work in progress; nothing reloads
    const a = e.target.closest('[data-go-designer],[data-nav-personalise]'); if (!a) return;
    e.preventDefault();
    if (a.dataset.track) track(a.dataset.track);
    open(a.dataset.goDesigner || '', a.dataset.occasion, a.dataset.band, true);
    history.replaceState(null, '', location.pathname + (siteAr ? '?lang=ar' : '') + '#personalise');
  });

  /* ---------- sticky "Personalise your gift · AED 299" (phones) ---------- */
  const sticky = $('stickyCta'), hero = $('heroCta');
  if (sticky && hero && 'IntersectionObserver' in window) {
    let heroGone = false, typing = false; const blockers = new Set();
    const upd = () => { sticky.hidden = !(mq.matches && heroGone && blockers.size === 0 && !typing); };
    new IntersectionObserver(es => { es.forEach(x => heroGone = !x.isIntersecting && x.boundingClientRect.top < 0); upd(); }).observe(hero);
    const bo = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? blockers.add(x.target) : blockers.delete(x.target)); upd(); }, { threshold: 0 });
    ['personalise', 'updates', 'corporate', 'gifts'].forEach(id => $(id) && bo.observe($(id)));
    document.querySelector('footer') && bo.observe(document.querySelector('footer'));
    document.addEventListener('focusin', e => { if (e.target.matches('input,textarea,select')) { typing = true; upd(); } });
    document.addEventListener('focusout', () => { typing = false; setTimeout(upd, 150); });
    mq.addEventListener('change', upd);
  }
  mq.addEventListener('change', () => { paintSteps(); place(); });

  /* ---------- start ---------- */
  const q = new URLSearchParams(location.search);
  let switched = false; try { switched = !!sessionStorage.getItem('nome_return'); } catch (e) {}
  P.dataset.step = S.step; paintSteps(); draw();
  if (!switched && (q.get('gift') || q.get('occasion') || q.get('band'))) open(q.get('gift'), q.get('occasion'), q.get('band'), false);
  // band text is measured with the band fonts, so redraw once they have loaded. Fetched only when the designer is near.
  const fonts = () => { near = true; document.querySelectorAll('.thumb').forEach(b => b.firstChild.innerHTML = B.bandSVG(b.dataset.id, '', '', 'front')); draw(); return Promise.all(['700 20px ARQ', '300 20px NSD', '400 20px NSD', 'italic 300 20px NSD', 'italic 400 20px NSD', '400 20px OS', '600 20px OS'].map(f => document.fonts.load(f, 'Aaمحمد'))).catch(() => {}).then(() => { draw(); B.fit($('thumbs')); B.fit($('thumbsP')); }); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); fonts(); } }, { rootMargin: '1200px' }); io.observe(P); } else fonts();
})();
