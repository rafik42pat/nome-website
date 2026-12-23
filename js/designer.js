/* NOMĒ homepage: gift designer, examples, deep links and the mobile sticky button.
   Every personalisation link on the site lands here: ./?gift=him&occasion=birthday#personalise */
(function () {
  const B = window.NOME_BANDS, C = window.NOME_CONFIG, $ = id => document.getElementById(id);
  if (!B || !$('pers')) return;
  document.head.insertAdjacentHTML('beforeend', '<style>' + B.fontCSS('fonts/') + '</style>');
  const track = (n, p) => window.nomeTrack && nomeTrack(n, p);
  $('rname').maxLength = C.nameMax; $('rmsg').maxLength = C.messageMax; $('rcard').maxLength = C.cardMax || 300; $('rsign').maxLength = C.signMax || 40;

  /* ---------- state ---------- */
  const NEUTRAL = 'deco';            // no occasion chosen yet: a neutral "For You" design
  let sel = NEUTRAL, gift = 'him', pres = 'personalised', cardLang = 'en', started = false, completed = false;
  const GL = { him: 'No.1 Black Birch (day) and No.2 Amber Leaf (night)', her: 'No.3 Rose Petal (day) and No.4 Saffron Amber (night)', both: 'No.2 Amber Leaf and No.4 Saffron Amber, one for each of you' };
  const G = k => (C.gifts && C.gifts[k]) || { name: k, set: k, sticker: k.toUpperCase(), launch: 'soon' };
  const v = () => ({ name: $('rname').value.trim(), message: $('rmsg').value.trim(), card: $('rcard').value.trim(), sign: $('rsign').value.trim() });
  const D = () => pres === 'standard' ? 'signature' : sel;
  const isPrem = () => !!(B.BY_ID[D()] || {}).premium;
  const H = () => isPrem() ? $('rhead').value : '';
  $('rhead').innerHTML = B.HEADERS.map(h => `<option value="${h.id}">${h.en} · ${h.ar}</option>`).join('');
  $('rhead').value = B.BY_ID[NEUTRAL].header || 'foryou';
  const headerText = () => { if (!isPrem()) return ''; const h = B.HEADERS.find(x => x.id === H()); return /[؀-ۿ]/.test($('rname').value) ? h.ar : h.en; };

  /* the order exactly as entered; Standard sends no custom fields */
  window.nomeGift = () => ({
    gift, giftName: G(gift).name, setName: G(gift).set || G(gift).name, launch: G(gift).launch,
    presentation: pres, design: D(), designName: B.BY_ID[D()].name, header: pres === 'standard' ? '' : headerText(), cardLang,
    ...(pres === 'standard' ? { name: '', message: '', card: '', sign: '' } : v())
  });

  /* ---------- message suggestions (English and Arabic) ---------- */
  const OCC = { birthday: 'birthday', love: 'love', congrats: 'congrats', eid: 'eid', thanks: 'thanks' };   // suggestion -> band
  const PRESETS = {
    en: {
      birthday: 'Wishing you happiness, success, and many more unforgettable moments in the year ahead.',
      love: 'Here is to every memory we share and all the chapters still to come.',
      congrats: 'So proud of everything you have achieved. Wishing you continued success.',
      eid: 'Sending warm wishes to you and your loved ones on this special occasion.',
      thanks: 'A small gesture of appreciation for everything you do.'
    },
    ar: {
      birthday: 'أتمنى لك عاماً مليئاً بالسعادة والنجاح ولحظات لا تُنسى.',
      love: 'إلى كل ذكرى جمعتنا، وإلى كل الفصول التي لم تُكتب بعد.',
      congrats: 'فخورون بكل ما حققته، ونتمنى لك دوام النجاح.',
      eid: 'أطيب التهاني لك ولأحبتك بهذه المناسبة السعيدة. عيدكم مبارك.',
      thanks: 'لفتة بسيطة تقديراً لكل ما تقدّمه.'
    }
  };
  const SIGN_PH = { en: 'e.g. With love, Your Family', ar: 'مثال: مع خالص المحبة، عائلتك' };
  const SAMPLE = { en: { card: 'Wishing you happiness, success and many more special moments.', sign: 'With love, Your Family' },
                   ar: { card: 'أتمنى لك السعادة والنجاح ولحظات جميلة لا تنتهي.', sign: 'مع خالص المحبة، عائلتك' } };
  const allPresets = () => Object.values(PRESETS.en).concat(Object.values(PRESETS.ar));
  const isOwnText = t => t && !allPresets().includes(t);

  /* ---------- drawing ---------- */
  function draw() {
    const g = v(), std = pres === 'standard', G0 = G(gift);
    const sample = !std && (!g.name || (!g.card && !g.sign));
    const shownName = std ? '' : (g.name || 'Ahmed'), shownMsg = std ? '' : g.message;
    const svg = B.bandSVG(D(), shownName, shownMsg, 'front', H());
    $('rheadWrap').hidden = !isPrem() || std;
    $('persFields').hidden = $('persRight').hidden = $('cardWrap').hidden = std;
    $('sampleNote').hidden = !sample;
    document.querySelectorAll('#presSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.pres === pres));
    document.querySelectorAll('#langSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === cardLang));
    $('boxBand').innerHTML = svg; B.fit($('boxBand'));
    const S = SAMPLE[cardLang];
    const cardSvg = B.cardSVG(g.name || 'Ahmed', g.card || (g.sign ? '' : S.card), 'front', C.cardTheme === 'match' ? 'match:' + D() : C.cardTheme, g.card || g.sign ? g.sign : S.sign, cardLang);
    $('cardPv').innerHTML = cardSvg; B.fit($('cardPv'));
    if ($('bigView').open) { $('bigBand').innerHTML = svg; B.fit($('bigBand')); $('bigCard').innerHTML = std ? '' : cardSvg; $('bigCard').hidden = std; B.fit($('bigCard')); }
    $('c1').textContent = `${g.name.length}/${C.nameMax}`; $('c2').textContent = `${g.message.length}/${C.messageMax}`;
    $('c3').textContent = `${g.card.length}/${C.cardMax || 300}`; $('c4').textContent = `${g.sign.length}/${C.signMax || 40}`;
    $('rsign').placeholder = SIGN_PH[cardLang];
    $('greetHint').textContent = cardLang === 'ar' ? 'The card opens with their name, then your message and sign-off, written right to left.' : 'The card opens with “Dear” and their name, then your message and sign-off.';
    const d = B.BY_ID[sel];
    $('designName').textContent = 'Band: ' + (sel === NEUTRAL ? d.name + ' (no occasion)' : d.name);
    $('boxStk').textContent = $('bigStk').textContent = G0.sticker;
    $('giftLine').textContent = GL[gift] + (G0.status ? ' · ' + G0.status : '');
    document.querySelectorAll('#giftSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.gift === gift));
    document.querySelectorAll('.thumb').forEach(t => t.setAttribute('aria-pressed', t.dataset.id === sel));
    summary();
    if (g.name) { $('nameErr').hidden = true; $('ctaErr').hidden = true; }
    window.nomeRefreshCTAs && nomeRefreshCTAs();
  }
  /* final review: only what the customer actually entered */
  function summary() {
    const o = window.nomeGift(), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const rows = [['Set', o.setName], ['Price', `${C.currency} ${C.rrp}`], ['Presentation', o.presentation === 'standard' ? 'Standard' : 'Personalised'], ['Band', o.presentation === 'standard' ? 'NOMĒ Signature' : o.designName]];
    if (o.presentation !== 'standard') {
      if (o.header) rows.push(['Header', o.header]);
      rows.push(['Name', o.name || '<i>Not added yet</i>']);
      if (o.message) rows.push(['Band line', o.message]);
      if (o.card || o.sign) rows.push(['Card language', o.cardLang === 'ar' ? 'Arabic' : 'English']);
      if (o.card) rows.push(['Card', o.card]);
      if (o.sign) rows.push(['Sign-off', o.sign]);
    }
    $('summary').innerHTML = rows.map(([k, val]) => `<div><dt>${k}</dt><dd dir="auto">${val.startsWith('<i>') ? val : esc(val)}</dd></div>`).join('');
    const G0 = G(gift);
    $('availLine').textContent = G0.launch === 'coming' ? `${G0.set} is coming in 2027. You can preview it now and we’ll tell you when it launches.` : G0.launch === 'available' ? `${G0.set} is available in the UAE.` : `${G0.set} is launching soon in the UAE. Enquire now and we’ll confirm the details with you.`;
    $('ctaNote').hidden = G0.launch === 'coming';
  }

  /* ---------- band thumbnails, grouped ---------- */
  const thumb = d => `<button type="button" class="thumb" data-id="${d.id}" aria-pressed="false"><span class="tb">${B.bandSVG(d.id, '', '', 'front')}</span>${d.name}</button>`;
  $('thumbs').innerHTML = B.DESIGNS.filter(d => !d.standard && !d.premium).map(thumb).join('');
  $('thumbsP').innerHTML = B.DESIGNS.filter(d => d.premium).map(thumb).join('');
  function pickBand(id, how) {
    if (!B.BY_ID[id]) return;
    sel = id; pres = 'personalised';
    if (B.BY_ID[id].premium) $('rhead').value = B.BY_ID[id].header || 'foryou';
    track('band_design_select', { design: id, via: how || 'thumb' }); draw();
  }
  $('thumbs').addEventListener('click', e => { const t = e.target.closest('.thumb'); if (t) pickBand(t.dataset.id); });
  $('thumbsP').addEventListener('click', e => { const t = e.target.closest('.thumb'); if (t) pickBand(t.dataset.id); });

  /* ---------- "Inspire me": never change the band or the customer's words without asking ---------- */
  let pending = null;
  function ask(text, yes, no, onYes, onNo) {
    $('askText').textContent = text; $('askYes').textContent = yes; $('askNo').textContent = no;
    pending = { onYes, onNo }; $('ask').hidden = false; $('askYes').focus();
  }
  function closeAsk() { $('ask').hidden = true; pending = null; $('rinspire').value = ''; }
  $('askYes').addEventListener('click', () => { const p = pending; closeAsk(); p && p.onYes && p.onYes(); });
  $('askNo').addEventListener('click', () => { const p = pending; closeAsk(); p && p.onNo && p.onNo(); });
  function applyPreset(k) {
    $('rcard').value = PRESETS[cardLang][k]; track('card_preset_select', { preset: k, lang: cardLang }); draw();
    $('rcard').focus(); $('rcard').setSelectionRange($('rcard').value.length, $('rcard').value.length);
  }
  $('rinspire').addEventListener('change', () => {
    const k = $('rinspire').value; if (!PRESETS.en[k]) return;
    const band = OCC[k], cur = B.BY_ID[sel], want = B.BY_ID[band];
    const bandIsOccasion = !cur.premium && !cur.standard;
    const own = isOwnText($('rcard').value.trim());
    if (bandIsOccasion && sel !== band) {
      // e.g. Eid Mubarak band + "Birthday" suggestion: offer to switch both together, or keep everything as it is
      ask(`Your band is ${cur.name}. Switch to the ${want.name} band and use the ${$('rinspire').selectedOptions[0].text.toLowerCase()} message${own ? ' instead of your own words' : ''}?`,
          `Switch to ${want.name}`, `Keep ${cur.name}`,
          () => { pickBand(band, 'inspire'); applyPreset(k); }, () => {});
    } else if (own) {
      ask('Replace your message with this suggestion?', 'Replace my message', 'Keep my message', () => { if (!bandIsOccasion) pickBand(band, 'inspire'); applyPreset(k); }, () => {});
    } else {
      if (!bandIsOccasion || sel === NEUTRAL) pickBand(band, 'inspire');
      applyPreset(k); $('rinspire').value = '';
    }
  });

  /* ---------- card language (independent of the site language and of the name) ---------- */
  $('langSeg').addEventListener('click', e => {
    const b = e.target.closest('[data-lang]'); if (!b || b.dataset.lang === cardLang) return;
    const t = $('rcard').value.trim(), was = cardLang; cardLang = b.dataset.lang;
    const k = Object.keys(PRESETS[was]).find(x => PRESETS[was][x] === t);
    if (k) $('rcard').value = PRESETS[cardLang][k];        // an untouched suggestion follows the language
    track('card_language', { lang: cardLang }); draw();
  });

  /* ---------- set and presentation ---------- */
  const pickGift = k => { if (!C.gifts[k]) return; gift = k; track('gift_select', { gift: k }); draw(); };
  $('giftSeg').addEventListener('click', e => { const b = e.target.closest('[data-gift]'); if (b) pickGift(b.dataset.gift); });
  $('presSeg').addEventListener('click', e => { const b = e.target.closest('[data-pres]'); if (b) { pres = b.dataset.pres; track('presentation_select', { presentation: pres }); draw(); go(step); } });
  $('rhead').addEventListener('change', () => { track('band_header_select', { header: $('rhead').value }); draw(); });
  ['rname', 'rmsg', 'rcard', 'rsign'].forEach(id => $(id).addEventListener('input', () => {
    if (!started) { started = true; track('designer_start', { design: sel }); }
    draw();
  }));
  $('rname').addEventListener('change', () => { if (!completed && $('rname').value.trim()) { completed = true; track('preview_complete', { design: sel }); } });

  /* ---------- enlarge ---------- */
  $('enlargeBtn').addEventListener('click', () => { $('bigView').showModal(); draw(); track('preview_enlarge', { design: sel }); });
  $('closeBig').addEventListener('click', () => $('bigView').close());

  /* ---------- enquiry: a personalised gift needs a name ---------- */
  document.querySelector('[data-cta="gift"]').addEventListener('click', e => {
    if (pres === 'personalised' && !$('rname').value.trim() && G(gift).launch !== 'coming') {
      e.preventDefault(); e.stopImmediatePropagation();
      $('ctaErr').hidden = false; $('nameErr').hidden = false;
      return;
    }
    track('whatsapp_open', { gift, presentation: pres, design: D() });
  }, true);
  $('fixName').addEventListener('click', () => { go(2, true); $('rname').focus(); });

  /* ---------- mobile: three steps. Desktop shows everything, preview beside the fields ---------- */
  const P = $('pers'), mq = matchMedia('(max-width: 840px)');
  let step = 1;
  function go(n, scroll) {
    if (pres === 'standard' && n === 2) n = step < 2 ? 3 : 1;
    step = n; P.dataset.step = n;
    P.querySelectorAll('[data-go]').forEach(b => { b.setAttribute('aria-selected', +b.dataset.go === n); b.disabled = pres === 'standard' && b.dataset.go === '2'; });
    const nav = P.querySelector('.stepnav');
    nav.querySelector('[data-back]').hidden = n === 1;
    nav.querySelector('[data-next]').textContent = n === 1 && pres !== 'standard' ? 'Next: Personalise' : 'Next: Review';
    if (n === 3) { draw(); B.fit($('boxBand')); B.fit($('cardPv')); }
    if (n === 2) { B.fit($('thumbs')); B.fit($('thumbsP')); }
    if (scroll && mq.matches) P.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (scroll) track('designer_step', { step: n });
  }
  P.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-next],[data-back]'); if (!t) return;
    if (t.dataset.go) go(+t.dataset.go, true);
    else if (t.hasAttribute('data-next')) go(step + 1, true);
    else go(pres === 'standard' && step === 3 ? 1 : step - 1, true);
  });

  /* ---------- deep links: ?gift=him&occasion=birthday#personalise ---------- */
  const OCC_LINK = { birthday: 'birthday', love: 'love', anniversary: 'love', wedding: 'mabrook', mabrook: 'mabrook', eid: 'eid', dad: 'dad', fathers: 'dad', congrats: 'congrats', congratulations: 'congrats', thanks: 'thanks', ramadan: 'ramadan', national: 'national', seasons: 'seasons' };
  function openDesigner(g, occ, keep) {
    if (g && C.gifts[g]) gift = g;
    if (occ && OCC_LINK[occ]) { sel = OCC_LINK[occ]; pres = 'personalised'; }
    draw(); go(1);
    const target = document.getElementById('personalise');
    target.scrollIntoView({ behavior: keep ? 'smooth' : 'auto', block: 'start' });
  }
  const q = new URLSearchParams(location.search);
  // links on this page keep work in progress and scroll; nothing reloads
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go-designer],[data-nav-personalise]'); if (!a) return;
    e.preventDefault();
    if (a.dataset.track) track(a.dataset.track);
    openDesigner(a.dataset.goDesigner || 'him', a.dataset.occasion, true);
    history.replaceState(null, '', location.pathname + (location.search.includes('lang=') ? '?lang=' + (window.nomeLang || 'en') : '') + '#personalise');
  });

  /* ---------- finished examples ---------- */
  const renderExamples = () => document.querySelectorAll('[data-ex]').forEach(f => {
    const [id, name] = f.dataset.ex.split('|'), slot = f.querySelector('.band-slot');
    slot.innerHTML = B.bandSVG(id, name, '', 'front'); B.fit(slot);
  });
  renderExamples();

  /* ---------- sticky "Personalise your gift · AED 299" (phones) ---------- */
  const sticky = $('stickyCta'), hero = $('heroCta');
  if (sticky && hero && 'IntersectionObserver' in window) {
    let heroGone = false, blocked = 0, typing = false;
    const blockers = new Set();
    const upd = () => { sticky.hidden = !(mq.matches && heroGone && blockers.size === 0 && !typing); };
    new IntersectionObserver(es => { es.forEach(x => heroGone = !x.isIntersecting && x.boundingClientRect.top < 0); upd(); }).observe(hero);
    const bo = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? blockers.add(x.target) : blockers.delete(x.target)); upd(); }, { threshold: 0 });
    ['personalise', 'updates', 'corporate', 'gifts'].forEach(id => $(id) && bo.observe($(id)));
    document.querySelector('footer') && bo.observe(document.querySelector('footer'));
    document.addEventListener('focusin', e => { if (e.target.matches('input,textarea,select')) { typing = true; upd(); } });
    document.addEventListener('focusout', () => { typing = false; setTimeout(upd, 150); });
    mq.addEventListener('change', upd);
  }

  draw(); go(1);
  if (q.get('gift') || q.get('occasion') || location.hash === '#personalise') {
    if (q.get('gift') || q.get('occasion')) openDesigner(q.get('gift'), q.get('occasion'), false);
  }
  // band text is measured with the band fonts: redraw once they have actually loaded
  const bandFonts = ["700 20px ARQ", "300 20px NSD", "400 20px NSD", "italic 300 20px NSD", "italic 400 20px NSD", "400 20px OS", "600 20px OS"];
  Promise.all(bandFonts.map(f => document.fonts.load(f, 'Aaمحمد'))).catch(() => {}).then(() => document.fonts.ready).then(() => {
    draw(); renderExamples(); B.fit($('thumbs')); B.fit($('thumbsP'));
  });
})();
