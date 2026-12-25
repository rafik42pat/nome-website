/* ============================================================
   NOMĒ WEBSITE SETTINGS — the only file to edit for day-to-day changes
   ============================================================ */
window.NOME_CONFIG = {

  /* SALES MODE
     'preview' : no partner signed yet. Gift buttons say "Enquire about this gift" (WhatsApp). No orders taken.
     'partner' : gifting partner live. Buttons go to the partner's NOMĒ page. No orders taken here.
     'direct'  : NOT BUILT YET. Only switch after the exclusivity agreement has ended and been checked. */
  salesMode: 'preview',

  /* GIFTING PARTNER (used in 'partner' mode) */
  partner: {
    name: '',                       // e.g. 'Floward'
    url: '',                        // the partner's NOMĒ product page
    logo: '',                       // optional, e.g. 'images/partner-logo.png'
    passesPersonalisation: false    // true ONLY if the partner's page really accepts ?occasion=&name=&message=
  },

  /* PRICE (shown as recommended retail price) */
  rrp: 299,
  currency: 'AED',

  /* THE THREE SETS: one source for names, launch status and availability on every page.
     launch: 'available' = orders open (only after operations confirms delivery)
             'soon'      = preview + WhatsApp enquiries, "Launching soon"
             'coming'    = preview only; every action goes to the launch sign-up for this set */
  gifts: {
    him:  { name: 'For Him',       set: 'Day & Night for Him', sticker: 'FOR HIM',       launch: 'soon',   status: 'Launching soon', ar: 'مجموعة النهار والمساء للرجال' },
    her:  { name: 'For Her',       set: 'Day & Night for Her', sticker: 'FOR HER',       launch: 'coming', status: 'Coming 2027',   ar: 'مجموعة النهار والمساء للنساء' },
    both: { name: 'For Him & Her', set: 'Night for Two',       sticker: 'FOR HIM & HER', launch: 'coming', status: 'Coming 2027',   ar: 'ليلة لشخصين' }
  },

  /* DELIVERY (pre-launch: no promises). Fill in only once operations confirms coverage, cut-offs and timing. */
  deliveryPrelaunch: 'We’ll confirm your delivery date on WhatsApp before you order.',
  deliveryConfirmed: '',            // e.g. 'Next-day delivery for standard gifts, up to two days for personalised, across the UAE.'

  deliveryDetails: [],              // shown under the delivery line once confirmed, e.g. ['Delivery in Dubai: AED 25', 'Personalised gifts: order by 2pm']

  /* UNBOXING FILM — leave empty to keep the photograph. When the video is ready, put the files in /video and fill these in. */
  film: {
    landscape: { mp4: '', webm: '' },   // e.g. { mp4: 'video/unboxing-1920.mp4', webm: 'video/unboxing-1920.webm' }
    portrait:  { mp4: '', webm: '' }    // shown on phones; falls back to landscape
  },

  /* CUSTOMER REVIEWS — the section stays hidden until there is at least one genuine review with verified: true.
     Only add reviews from real customers who agreed to be published.
     { verified: true, rating: 5, text: '…', firstName: '…', location: '', occasion: '', photo: '' } */
  reviews: [],

  /* DELIVERY LINE — leave empty until the partner's service is confirmed
     e.g. 'Personalised gifting available with 48-hour delivery in eligible areas.' */
  deliveryNote: '',

  /* CONTACT */
  whatsapp: '971553212583',
  email: 'info@nomeparfum.com',
  instagram: '',                    // e.g. 'nomeparfum'
  tiktok: '',

  /* CORPORATE & PARTNER ENQUIRIES
     formEndpoint: a Formspree (or similar) URL. Empty = enquiries open WhatsApp instead. */
  formEndpoint: '',

  /* MAILING LIST ("Keep Me Updated")
     listEndpoint: the Brevo (or similar) form URL. Empty = sign-ups open WhatsApp instead,
     and nothing on the site claims automatic emails. */
  listEndpoint: '',
  acceptingPartners: false,         // false = /become-a-partner says new partnerships are not being accepted

  /* PERSONALISATION LIMITS (fit the band's printing space) */
  nameMax: 28,
  messageMax: 32,
  cardMax: 300,                     // message card inside the box
  signMax: 40,                      // card sign-off, e.g. 'With love, Your Family'
  cardTheme: 'match',               // 'white' (black text) or 'black' (silver text)

  /* ANALYTICS — loaded only after the visitor accepts cookies */
  ga4: '',                          // e.g. 'G-XXXXXXXXXX'
  metaPixel: ''                     // e.g. '1234567890'
};
