/* Smart Basket™ — Your Shopping Companion. Developed by B.Y.K.
   Offline-first PWA: no network calls, no tracking. Data lives in IndexedDB on this device. */
'use strict';
const APP_VERSION = '1.5.0';
const CATALOG_VERSION = 'catalog-1.0.0';
const STORE_KEY = 'state';

/* ---------- small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const now = () => new Date().toISOString();
const trimNum = n => { const r = Math.round(n * 1000) / 1000; return String(r); };

const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  basket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z"/><path d="M8.5 9l3.5-5 3.5 5"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5" stroke-linecap="round"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke-linecap="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" stroke-linecap="round"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
  bill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  grip: '<svg viewBox="0 0 14 20" fill="currentColor"><circle cx="4" cy="5" r="1.7"/><circle cx="10" cy="5" r="1.7"/><circle cx="4" cy="10" r="1.7"/><circle cx="10" cy="10" r="1.7"/><circle cx="4" cy="15" r="1.7"/><circle cx="10" cy="15" r="1.7"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
  starO: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M7 11l5 5 5-5M4 20h16"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 11h8M8 15h8M8 19h5"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>'
};


/* in-app documents, so the page also works as a single standalone file */
const DOCS = {
  guide: { title: 'User guide', html: `
<h4>Start</h4><p>On Home tap <b>New shopping list</b> or <b>Create vendor bill</b>. You can also search any item in English, Tamil, Thanglish, Hindi or Hinglish (tomato, தக்காளி, thakkali, टमाटर, tamatar).</p>
<h4>Add items</h4><p>Tap <b>Add items</b>, pick an item, then set the quantity with the quick buttons (100 g – 2 kg) or type any amount such as 580 g or 1.017 kg. Choose kg, g, piece, dozen, bunch, packet or your own unit. <b>Show as</b> renames an item for this list only.</p>
<h4>Shopping list or vendor bill</h4><p>A shopping list has no prices: tick items as you buy them. A vendor bill adds rate, amount, discount, delivery and total. Rates are per kg for weights and per piece, dozen, bunch or packet otherwise.</p>
<h4>Share</h4><p>Tap <b>Preview &amp; share</b>. Choose the names, bill style, heading and items per page, then share to WhatsApp or download PNG, JPEG, PDF or CSV. Long lists split into pages and every page repeats the heading.</p>
<h4>Write a note</h4><p>The toolbar at the bottom of a note works on the line where the cursor is (or the lines you select): <b>Tick</b> adds a tick box (tap the box to tick it), <b>Must</b> adds a ★, <b>Section</b> makes a coloured heading for the lines under it, <b>Colour</b> picks a pen colour for the line, <b>Mark</b> highlights it, <b>List</b> switches numbering, <b>Insert</b> adds ½ ¼ ¾ ₹ kg and the date, <b>View</b> shows the finished page and <b>Page</b> has paper, paper colour, pen colour, text size, date and signature.</p><p>On Home tap <b>Write a note</b> and type or paste anything: a list in any language (½ kilo, 1 kg, தக்காளி), medicines (“Paracetamol 500 – 3 tablets”), or a message. Each line becomes a line on the notebook page and long lines wrap. Type the note's own heading at the top. Start a line with <b>*</b> to highlight it, <b>[ ]</b> for a tick box or <b>[x]</b> for a ticked one. Use the buttons above the page to add ½, ¼, ¾, ₹, kg or today's date. Under <b>Page style</b> choose ink colour, ruled, plain, squared or margin paper, paper colour, numbering, text size and a signature. Turn on <b>Page view</b> to see the handwritten page while typing. Pages, sharing, saving and templates work the same as for lists.</p>
<h4>★ Pro mode</h4><p>Turn on <b>Pro mode</b> in the Basket to make your own groups (Sambar, Guests, Festival…) and mark items <b>Must buy</b>. Each group prints as a heading in its own pen colour, must-buy items get a dark-red ★, and a key line explains the star. <b>Must buy on top</b> moves them first inside each group. In notes, start a line with <b>#</b> for a coloured section and <b>!</b> for must-buy. Simple lists stay exactly as before.</p>
<h4>Save and reuse</h4><p>Save lists from the Basket. Saved lists can be reopened, copied, kept as templates or sent to family as a list file, which they import from Home → Saved lists.</p>
<h4>Settings</h4><ul><li><b>General</b>: theme, default names, second line, your own name sets (for example “Vendor 1”).</li><li><b>Products</b>: correct names, add your own items and pictures.</li><li><b>Headings</b>: the title and any lines (name, address, phone) printed on top.</li><li><b>Bill design</b>: six styles, Font 1 / Font 2, “Half Kilo” or “500 g”, items per page.</li><li><b>Backup</b>: full backup and restore, product list and saved lists.</li></ul>
<h4>Install</h4><p>Open the app link in Chrome (Android) and choose <b>Install app</b>, or Safari (iPhone) → Share → <b>Add to Home Screen</b>. After the first visit it works without internet. The single file can also be opened directly; then lists are kept in that browser only.</p>` },
  privacy: { title: 'Privacy policy', html: `
<p>Smart Basket™ by B.Y.K keeps everything — lists, bills, headings, item edits, pictures and settings — only on your device. Nothing is sent to B.Y.K or anyone else.</p>
<p>There is no login, no analytics, no advertising and no third-party service. The app makes no network requests except to check for a newer version of its own files when installed from the web and online.</p>
<p>Data leaves your device only when you choose to share or download a file. Backups contain everything you typed, including names, addresses and phone numbers in headings, so keep them safe.</p>
<p>To delete your data use Settings → Backup → Reset app, clear this site's data in your browser, or uninstall the app.</p>` },
  terms: { title: 'Terms of use', html: `
<p>Smart Basket™ is free for personal and small-business use.</p>
<p>Amounts are calculated from the quantities and rates you type. Please check every bill before sharing or paying; B.Y.K is not responsible for errors in prices, quantities, totals or names.</p>
<p>Tamil and Hindi names are provided as a convenience and may contain mistakes; correct them in Settings → Products. Pictures you add must be ones you may use.</p>
<p>The app is provided “as is”, without warranty. Keep a backup of anything important.</p>
<p>Font 1 and Font 2 (BKHand), the Smart Basket artwork and item pictures belong to B.Y.K. Noto Sans fonts are used under the SIL Open Font License.</p>` }
};

/* ---------- reference data ---------- */
const LANGS = [['en', 'English'], ['ta', 'Tamil'], ['tanglish', 'Thanglish'], ['hi', 'Hindi'], ['hinglish', 'Hinglish']];
const OLD_LANGS = ['te', 'teRoman', 'ml', 'manglish'];
const CAT_STYLE = [
  { s: 'Vegetables', pic: 'sb-002' }, { s: 'Gourds', pic: 'sb-013' }, { s: 'Roots & tubers', pic: 'sb-005' },
  { s: 'Greens', pic: 'sb-032' }, { s: 'Beans & peas', pic: 'sb-020' }, { s: 'Herbs & spices', pic: 'sb-029' },
  { s: 'Fruits', pic: 'sb-044' }, { s: 'Bananas', pic: 'sb-181' }, { s: 'Mangoes', pic: 'sb-182' }
].map((c, i) => Object.assign(c, { bg: ['#e3f4e6', '#eaf5d9', '#f8ead9', '#dcf2e2', '#ecf2d8', '#dff1ec', '#fbe2e8', '#fdf0cf', '#fde8cf'][i], fg: ['#23793f', '#4b7a12', '#8f4c12', '#13703a', '#556b10', '#0f6b5e', '#a8264a', '#8c5d00', '#9a5a00'][i] }));
const UNITS = ['kg', 'g', 'piece', 'dozen', 'bunch', 'packet'];
const QUICK_G = [100, 250, 500, 750, 1000, 2000];
const STD_FONTS = ['Arial', 'Georgia', 'Verdana', 'Trebuchet MS', 'Times New Roman', 'Courier New'];
const isMass = u => u === 'kg' || u === 'g';

/* ---------- storage (IndexedDB with localStorage fallback) ---------- */
const DB = {
  db: null,
  open() {
    return new Promise(res => {
      if (!('indexedDB' in window)) return res(false);
      let req;
      try { req = indexedDB.open('smartbasket', 1); } catch { return res(false); }
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onsuccess = () => { this.db = req.result; res(true); };
      req.onerror = () => res(false);
    });
  },
  get(k) {
    if (!this.db) { try { return Promise.resolve(JSON.parse(localStorage.getItem('sb-' + k))); } catch { return Promise.resolve(null); } }
    return new Promise((res, rej) => { const r = this.db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result ?? null); r.onerror = () => rej(r.error); });
  },
  put(k, v) {
    if (!this.db) { localStorage.setItem('sb-' + k, JSON.stringify(v)); return Promise.resolve(); }
    return new Promise((res, rej) => { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('aborted')); });
  }
};

let S = null; // app state
let saveTimer = 0, saveWarned = false;
function persist(immediate) {
  clearTimeout(saveTimer);
  const run = () => DB.put(STORE_KEY, S).catch(err => {
    if (saveWarned) return; saveWarned = true;
    dialog({ title: 'Could not save', msg: 'This device refused to store more data (' + (err && err.name || 'storage error') + ').\nExport a full backup from Settings → Backup, then remove some uploaded pictures or old lists.', ok: 'OK', cancel: null }).then(() => { saveWarned = false; });
  });
  if (immediate) return run();
  saveTimer = setTimeout(run, 250);
}

/* ---------- state model ---------- */
function seedProduct(c) {
  return { id: c.id, cat: c.cat, names: { ...c.names }, aliases: [...(c.aliases || [])], unit: c.unit || 'kg', rate: null, rateUnit: c.unit === 'g' ? 'kg' : (c.unit || 'kg'), fav: false, img: '', builtin: true, check: c.check || '' };
}
function newList(mode = 'shop') {
  return { pro: mode !== 'note' && !!(S && S.settings && S.settings.proDefault), id: uid('l'), name: mode === 'bill' ? 'New bill' : mode === 'note' ? 'New note' : 'New list', mode, rows: [], text: '', note: mode === 'note' ? { ...NOTE_DEFAULTS } : undefined, lang: null, headerId: null, theme: null, discount: 0, delivery: 0, template: false, saved: false, dirty: false, createdAt: now(), updatedAt: now() };
}
function defaultHeader() {
  return { id: 'h-default', name: 'My list', title: 'My Vegetable List', details: '', footer: '', showDate: true, align: 'center', titleStyle: 'multi', titleColor: '#1f4fa8', logo: '' };
}
function defaults() {
  return {
    v: 2, catalogVersion: CATALOG_VERSION,
    products: SB_CATALOG.map(seedProduct),
    deleted: [],
    categories: [...SB_CATEGORIES],
    profiles: [...LANGS.map(([key, label]) => ({ key, label, builtin: true })), ...[1, 2].map(n => ({ key: 'c' + n, label: 'Custom ' + n, builtin: false }))],
    headers: [defaultHeader()],
    lists: [], history: [], groups: [],
    current: newList('shop'),
    settings: { appTheme: 'dark', lang: 'en', second: 'tanglish', font: 'Font1', qtyStyle: 'words', billTheme: 'notebook', perPage: 12, subtotals: true, priceMemory: true, shopPrices: false, notePerPage: 18, billInk: 'blue', starColor: 'darkred', mustInk: 'red', mustKey: true, keyText: '= must buy, others if available', mustTop: false, proDefault: false, headerId: 'h-default', pinch: false, defaultUnit: 'kg' }
  };
}
/* fill missing keys from defaults; add new built-in catalogue items */
function normalize(st) {
  const d = defaults();
  const out = Object.assign({}, d, st || {});
  out.settings = Object.assign({}, d.settings, (st && st.settings) || {});
  if (!Array.isArray(out.products)) out.products = d.products;
  out.deleted = Array.isArray(out.deleted) ? out.deleted : [];
  out.products = out.products.filter(p => p && p.id && p.names && typeof p.names === 'object').map(p => Object.assign({ aliases: [], unit: 'kg', rate: null, rateUnit: 'kg', fav: false, img: '', cat: 0 }, p));
  if (!Array.isArray(out.profiles) || !out.profiles.length) out.profiles = d.profiles;
  for (const [key, label] of LANGS) if (!out.profiles.some(p => p.key === key)) out.profiles.push({ key, label, builtin: true });
  if (!Array.isArray(out.headers) || !out.headers.length) out.headers = d.headers;
  out.lists = Array.isArray(out.lists) ? out.lists : [];
  out.groups = Array.isArray(out.groups) ? out.groups.filter(g => g && g.id && g.name) : [];
  if (!st) out.catalogVersion = CATALOG_VERSION;
  out.history = Array.isArray(out.history) ? out.history : [];
  if (!out.current || !Array.isArray(out.current.rows)) out.current = newList('shop');
  out.categories = [...SB_CATEGORIES];
  out.profiles = out.profiles.filter(p => !(p.builtin && OLD_LANGS.includes(p.key)) && !OLD_LANGS.includes(p.key));
  if (out.catalogVersion !== CATALOG_VERSION) upgradeCatalog(out);
  for (const p of out.products) { OLD_LANGS.forEach(k => delete p.names[k]); if (!Number.isInteger(p.cat) || p.cat < 0 || p.cat >= out.categories.length) p.cat = 0; }
  if (!out.profiles.some(p => p.key === out.settings.lang)) out.settings.lang = 'en';
  if (out.settings.second && !out.profiles.some(p => p.key === out.settings.second)) out.settings.second = 'tanglish';
  if (out.current.lang && !out.profiles.some(p => p.key === out.current.lang)) out.current.lang = null;
  out.lists.forEach(l => { if (l.lang && !out.profiles.some(p => p.key === l.lang)) l.lang = null; });
  out.v = 2;
  return out;
}
/* move older saved data onto the final 119-item catalogue */
function upgradeCatalog(st) {
  const cat = new Map(SB_CATALOG.map(c => [c.id, c]));
  const used = new Set();
  const mark = l => l && (l.rows || []).forEach(r => used.add(r.pid));
  mark(st.current); st.lists.forEach(mark); st.history.forEach(h => mark(h.list));
  st.products = st.products.filter(p => !p.builtin || cat.has(p.id) || used.has(p.id));
  for (const p of st.products) {
    const c = cat.get(p.id); if (!c || !p.builtin) { if (p.builtin && !c) p.builtin = false; continue; }
    const custom = {}; Object.keys(p.names).filter(k => /^c\d+$/.test(k) || !LANGS.some(([x]) => x === k) && !OLD_LANGS.includes(k)).forEach(k => custom[k] = p.names[k]);
    p.names = Object.assign({}, c.names, custom); p.cat = c.cat; p.aliases = [...(c.aliases || [])]; p.unit = c.unit; p.check = c.check || '';
    if (p.rate == null) p.rateUnit = defRateUnit(c.unit);
    delete p.review; delete p.note;
  }
  const have = new Set(st.products.map(p => p.id));
  for (const c of SB_CATALOG) if (!have.has(c.id)) st.products.push(seedProduct(c));
  st.deleted = (st.deleted || []).filter(id => cat.has(id));
  st.catalogVersion = CATALOG_VERSION;
}
/* migrate prototype data (localStorage 'smartbasket-v1') */
function migrateLegacy(old) {
  const st = defaults();
  const byEn = new Map(st.products.map(p => [String(p.names.en || '').toLowerCase(), p]));
  const legacyMap = new Map();
  for (const m of old.master || []) {
    const en = (m.names && m.names.English || '').trim();
    let p = byEn.get(en.toLowerCase());
    if (!p) {
      p = { id: uid('sb-u'), cat: /fruit/i.test(m.category || '') ? 6 : 0, names: { en: en || 'Item' }, aliases: [], unit: m.unit || 'kg', rate: null, rateUnit: 'kg', fav: false, img: '', builtin: false };
      st.products.push(p); byEn.set(en.toLowerCase(), p);
    }
    if (m.image && /^data:image\//.test(m.image)) p.img = m.image;
    if (m.rate > 0) p.rate = Math.round(m.rate * 100);
    legacyMap.set(String(m.id), p.id);
  }
  for (const id of old.favorites || []) { const pid = legacyMap.get(String(id)); const p = st.products.find(x => x.id === pid); if (p) p.fav = true; }
  const conv = rows => (rows || []).map(r => ({ pid: legacyMap.get(String(r.id)), qty: +r.qty || 1, unit: UNITS.includes(r.unit) ? r.unit : 'kg', rate: r.rate > 0 ? Math.round(r.rate * 100) : null, rateUnit: r.unit === 'g' ? 'kg' : (r.unit || 'kg'), amt: null, override: r.override || '', done: !!r.done })).filter(r => r.pid);
  const os = old.settings || {};
  st.current.rows = conv(old.basket); st.current.mode = os.mode === 'bill' ? 'bill' : 'shop';
  for (const h of old.history || []) { const l = newList(st.current.mode); l.name = h.name || 'Saved list'; l.rows = conv(h.basket); l.saved = true; st.lists.push(l); }
  if (os.header || os.details) Object.assign(st.headers[0], { title: os.header || st.headers[0].title, details: os.details || '', footer: os.footer || '' });
  if (os.font) st.settings.font = os.font;
  if (os.per) st.settings.perPage = Math.max(1, Math.min(40, +os.per || 12));
  if (os.dark === false) st.settings.appTheme = 'light';
  return st;
}

/* ---------- product helpers ---------- */
let PIDX = new Map();
const reindex = () => { PIDX = new Map(S.products.map(p => [p.id, p])); };
const prod = id => PIDX.get(id);
const langOf = () => S.current.lang || S.settings.lang;
const pName = (p, lang) => (p && (p.names[lang] || p.names.en)) || 'Unknown item';
const profLabel = key => (S.profiles.find(p => p.key === key) || { label: key }).label;
function secondLine(p, lang) {
  const k = S.settings.second;
  if (!k || k === lang) return '';
  const v = p.names[k];
  return v && v !== pName(p, lang) ? v : '';
}
function haystack(p) { return (Object.values(p.names).join(' ') + ' ' + (p.aliases || []).join(' ')).toLowerCase(); }
function searchProducts(q, limit = 60) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const scored = [];
  for (const p of S.products) {
    const h = haystack(p); if (!h.includes(q)) continue;
    const names = Object.values(p.names).concat(p.aliases || []).map(n => String(n).toLowerCase());
    let score = 3;
    if (names.some(n => n === q)) score = 0;
    else if (names.some(n => n.startsWith(q))) score = 1;
    else if (names.some(n => n.split(/\s+/).some(w => w.startsWith(q)))) score = 2;
    const best = Math.min(...names.filter(n => n.includes(q)).map(n => n.length));
    scored.push([score, best, p]);
  }
  scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return scored.slice(0, limit).map(x => x[2]);
}
const ART = new Map();
/* built-in pictures and logo are embedded in this page as WebP; turn them into short blob: URLs once */
function dataToBlobUrl(d) {
  const i = d.indexOf(','); const bin = atob(d.slice(i + 1)); const u = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
  return URL.createObjectURL(new Blob([u], { type: d.slice(5, d.indexOf(';')) }));
}
const BUILTIN_IMG = new Map(SB_CATALOG.map(c => [c.id, dataToBlobUrl(c.img)]));
const LOGO = dataToBlobUrl(SB_LOGO);
function art(p) {
  if (!p) return '';
  if (p.img) return p.img;
  if (BUILTIN_IMG.has(p.id)) return BUILTIN_IMG.get(p.id);
  if (ART.has(p.id)) return ART.get(p.id);
  const st = CAT_STYLE[p.cat] || CAT_STYLE[0];
  const ini = String(p.names.en || '?').replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="26" fill="${st.bg}"/><path d="M72 13c-13 0-21 8-21 19 11 0 21-6 21-19z" fill="${st.fg}" opacity=".5"/><text x="50" y="68" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${ini.length > 1 ? 32 : 38}" fill="${st.fg}">${ini}</text></svg>`;
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  ART.set(p.id, url); return url;
}
const pic = (p, cls = '') => `<span class="pic ${cls}"><img src="${esc(art(p))}" alt="" loading="lazy"></span>`;

/* ---------- quantities and money (integer paise; grams for mass) ---------- */
const grams = r => r.unit === 'kg' ? Math.round(r.qty * 1000) : r.unit === 'g' ? Math.round(r.qty) : null;
const defRateUnit = unit => isMass(unit) ? 'kg' : unit;
function amountOf(r) {
  if (r.amt != null && Number.isFinite(r.amt)) return r.amt;
  if (r.rate == null || !Number.isFinite(r.rate)) return null;
  const ru = r.rateUnit || defRateUnit(r.unit);
  const g = grams(r);
  if (g != null) return ru === 'kg' ? Math.round(g * r.rate / 1000) : null;
  return ru === r.unit ? Math.round(r.qty * r.rate) : null;
}
const unitMismatch = r => r.amt == null && r.rate != null && amountOf(r) == null;
function totals(list) {
  let items = 0, priced = 0;
  for (const r of list.rows) { const a = amountOf(r); if (a != null) { items += a; priced++; } }
  const total = Math.max(0, items - (list.discount || 0) + (list.delivery || 0));
  return { items, priced, total };
}
function money(paise) {
  if (paise == null) return '';
  const neg = paise < 0; const v = Math.abs(paise) / 100;
  const s = Number.isInteger(v) ? v.toLocaleString('en-IN') : v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (neg ? '-' : '') + '₹' + s;
}
function parseMoney(str) {
  str = String(str ?? '').replace(/[₹,\s]/g, ''); if (str === '') return null;
  const n = Number(str); if (!Number.isFinite(n) || n < 0 || n > 10000000) return NaN;
  return Math.round(n * 100);
}
function parseQty(str) {
  const n = Number(String(str ?? '').replace(/,/g, '.').trim());
  return Number.isFinite(n) && n > 0 && n <= 100000 ? n : NaN;
}
const PLURAL = { piece: 'pieces', dozen: 'dozen', bunch: 'bunches', packet: 'packets' };
function qtyUnits(r) {
  if (r.unit === 'g') return Math.round(r.qty) + ' g';
  if (r.unit === 'kg') return trimNum(r.qty) + ' kg';
  const n = trimNum(r.qty);
  return n + ' ' + (r.qty === 1 ? r.unit : (PLURAL[r.unit] || r.unit));
}
function qtyWords(r) {
  const g = grams(r);
  if (g != null) {
    if (g < 1000) return g === 250 ? 'Pav Kilo' : g === 500 ? 'Half Kilo' : g + ' gm';
    const k = Math.floor(g / 1000), rem = g % 1000;
    if (!rem) return k + ' Kilo';
    if (rem === 500) return k + '.5 Kilo';
    return k + ' Kilo ' + rem + ' gm';
  }
  const n = trimNum(r.qty);
  if (r.unit === 'piece') return r.qty === 1 ? '1 No' : n + ' Nos';
  if (r.unit === 'dozen') return n + ' Dozen';
  if (r.unit === 'bunch') return n + ' Bunch';
  if (r.unit === 'packet') return n + ' Packet';
  return n + ' ' + r.unit;
}
const rateLabel = r => r.rate == null ? '' : money(r.rate) + '/' + (r.rateUnit || defRateUnit(r.unit));

/* notes: free text written line by line */
const isNote = l => l && l.mode === 'note';
const noteLines = l => String(l.text || '').split(/\r\n?|\n/).filter(t => t.trim()).length;
const hasContent = l => isNote(l) ? !!String(l.text || '').trim() : l.rows.length > 0;
const perPageOf = l => isNote(l) ? S.settings.notePerPage : S.settings.perPage;
const NOTE_DEFAULTS = { title: '', showDate: true, ink: 'blue', paper: 'ruled', paperColor: 'white', bullets: 'none', size: 'm', sign: '' };
const NOTE_ENUMS = { ink: ['blue', 'royal', 'black', 'red', 'green', 'violet', 'maroon'], paper: ['ruled', 'plain', 'squared', 'margin'], paperColor: ['white', 'cream', 'yellow'], bullets: ['none', 'num', 'dot'], size: ['s', 'm', 'l'] };
function noteOpts(l) {
  const n = Object.assign({}, NOTE_DEFAULTS, (l && l.note) || {});
  for (const [k, vals] of Object.entries(NOTE_ENUMS)) if (!vals.includes(n[k])) n[k] = NOTE_DEFAULTS[k];
  n.title = String(n.title || '').slice(0, 80); n.sign = String(n.sign || '').slice(0, 80); n.showDate = n.showDate !== false;
  const sc = {}; if (n.sectionColors && typeof n.sectionColors === 'object') for (const [k, v] of Object.entries(n.sectionColors)) if (INK_COLORS[v] && typeof k === 'string') sc[k.slice(0, 40)] = v;
  n.sectionColors = sc;
  return n;
}

/* ---------- UI state ---------- */
const ui = { screen: 'home', stack: [], next: null, noteColour: false, noteMore: false, notePV: false, noteStyleOpen: false, homeQ: '', pickQ: '', pickCat: 'all', savedTab: 'saved', savedQ: '', setTab: 'general', prodQ: '', prodCat: 'all', pending: null };
const layers = [];
const depth = () => ui.stack.length + layers.length;

/* ---------- rendering ---------- */
function topMain() {
  const dark = S.settings.appTheme === 'dark';
  return `<header class="top"><img class="logo" src="${LOGO}" alt="Smart Basket"><div class="grow"><div class="t1">Smart Basket™</div><div class="t2">Your Shopping Companion</div></div>
  <button class="ibtn gold" data-a="theme" aria-label="Switch to ${dark ? 'light' : 'dark'} theme">${dark ? I.sun : I.moon}</button></header>`;
}
function topSub(title, sub, right = '') {
  return `<header class="top"><button class="ibtn ghost" data-a="back" aria-label="Back">${I.back}</button><div class="grow"><h1>${esc(title)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>${right}</header>`;
}
function renderNav() {
  const tabs = [['home', 'Home', I.home], ['basket', 'Basket', I.basket], ['settings', 'Settings', I.settings], ['about', 'About', I.about]];
  const root = { picker: 'basket', preview: 'basket', saved: 'home' }[ui.screen] || ui.screen;
  const n = S.current.rows.length;
  $('#nav').innerHTML = `<div class="in">${tabs.map(([k, l, ic]) => `<button class="${root === k ? 'on' : ''}" data-a="tab" data-t="${k}" aria-label="${l}"${root === k ? ' aria-current="page"' : ''}>${ic}${l}${k === 'basket' && n ? `<span class="badge">${n}</span>` : ''}</button>`).join('')}</div>`;
}
function render() {
  document.documentElement.dataset.theme = S.settings.appTheme;
  const f = SCREENS[ui.screen] || SCREENS.home;
  $('#app').innerHTML = f();
  renderNav();
  if (ui.screen === 'preview') Preview.refresh();
  if (ui.screen === 'basket' && ui.notePV && isNote(S.current)) NotePV.schedule(30);
  if ($('#ned')) NoteEd.mount(); else document.body.classList.remove('noting');
}
function refreshKeepScroll() { const y = window.scrollY; render(); window.scrollTo(0, y); }

const SCREENS = {
  home() {
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const cur = S.current, n = cur.rows.length, done = cur.rows.filter(r => r.done).length;
    const favs = S.products.filter(p => p.fav);
    const recent = [...S.lists].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 3);
    const lang = langOf();
    return topMain() + `<main>
    <section class="hero"><img src="${LOGO}" alt="Basket of fresh vegetables and fruits"><div class="greet">${greet}</div><div class="tag">Shopping lists and vendor bills, fully offline</div></section>
    <div class="acts">
      <button class="act gold" data-a="newList" data-mode="shop">${I.cart}<div><b>New shopping list</b><span>Pick items, send to vendor</span></div></button>
      <button class="act greenline" data-a="newList" data-mode="bill">${I.bill}<div><b>Create vendor bill</b><span>Rates, totals, share</span></div></button>
      <button class="act wide" data-a="newList" data-mode="note">${I.note}<div><b>Write a note</b><span>Type or paste anything — a list, medicines, a message. It comes out handwritten.</span></div></button>
    </div>
    <label class="search">${I.search}<span class="sr">Search items</span><input data-in="homeQ" value="${esc(ui.homeQ)}" placeholder="Search ${S.products.length} items — thakkali, tamatar…" autocomplete="off"></label>
    <div id="homeRes">${homeResults()}</div>
    ${isNote(cur) && hasContent(cur) ? `<div class="card" style="display:flex;flex-direction:column;gap:8px">
      <div class="between"><div style="min-width:0"><div class="cap">Continue</div><div style="font-size:16px;font-weight:700">${esc(cur.name)}</div></div><button class="btn sm primary" data-a="tab" data-t="basket">Open ${I.arrow}</button></div>
      <div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${noteLines(cur)} line${noteLines(cur) === 1 ? '' : 's'} · ${esc(SBExport.plainLine(String(cur.text).trim().split(/\n/)[0]))}</div></div>` : ''}
    ${n && !isNote(cur) ? `<div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="between"><div><div class="cap">Continue</div><div style="font-size:16px;font-weight:700">${esc(cur.name)}</div></div><button class="btn sm primary" data-a="tab" data-t="basket">Open ${I.arrow}</button></div>
      ${cur.mode === 'shop' ? `<div class="row"><div class="prog"><i style="width:${Math.round(done / n * 100)}%"></i></div><span class="small muted">${done} of ${n} bought</span></div>`
        : `<div class="between"><span class="small muted">${n} item${n > 1 ? 's' : ''} · vendor bill</span><b style="color:var(--accent-text)">${money(totals(cur).total)}</b></div>`}
    </div>` : ''}
    <div class="between"><h2 class="h2">Saved lists</h2><button class="link" data-a="go" data-s="saved">See all (${S.lists.length})</button></div>
    ${recent.length ? recent.map(listCard).join('') : `<div class="card small muted">Save a list from the Basket to reuse it next week. Lists shared by family can be imported here too. <button class="link" data-a="importFile">Import a list</button></div>`}
    <div class="between"><h2 class="h2">Browse produce</h2><span class="small muted">${S.products.length} items</span></div>
    <div class="cats">${S.categories.map((c, i) => { const st = CAT_STYLE[i] || CAT_STYLE[0]; const cnt = S.products.filter(p => p.cat === i).length; return `<button class="cat" data-a="browse" data-c="${i}" aria-label="${esc(c)}, ${cnt} items"><img src="${esc(BUILTIN_IMG.get(st.pic) || '')}" alt=""><span class="cl">${esc(st.s)}</span><span class="cn">${cnt} items</span></button>`; }).join('')}</div>
    <div class="between"><h2 class="h2">Favourites</h2>${favs.length ? `<button class="link" data-a="browse" data-c="fav">See all</button>` : ''}</div>
    ${favs.length ? `<div class="hscroll">${favs.slice(0, 20).map(p => `<button class="fav" data-a="pick" data-id="${esc(p.id)}">${pic(p)}<small>${esc(pName(p, lang))}</small></button>`).join('')}</div>`
      : `<div class="card small muted">Tap the star on any item to keep it here for quick adding.</div>`}
    <div style="height:6px"></div></main>`;
  },
  basket() {
    if (isNote(S.current)) return noteScreen(S.current);
    const L = S.current, lang = langOf(), bill = L.mode === 'bill';
    const t = totals(L);
    const meta = `${L.rows.length} item${L.rows.length === 1 ? '' : 's'} · ${L.saved ? (L.dirty ? 'unsaved changes' : 'saved') : 'not saved yet'}`;
    return `<header class="top"><img class="logo" src="${LOGO}" alt=""><button class="grow" data-a="renameList" aria-label="Rename list" style="border:0;background:none;text-align:left;padding:0;color:var(--text);min-width:0"><span class="h1t">${esc(L.name)} <span style="color:var(--dim);display:inline-block;width:14px;vertical-align:-1px">${I.pencil}</span></span><span class="sub" style="display:block">${meta}</span></button>
      <button class="ibtn gold" data-a="saveList" aria-label="Save list">${I.save}</button><button class="ibtn ghost" data-a="basketMenu" aria-label="More options">${I.more}</button></header>
    <main>
      <div class="seg" role="tablist"><button class="${!bill ? 'on' : ''}" data-a="mode" data-m="shop" role="tab" aria-selected="${!bill}">Shopping list</button><button class="${bill ? 'on' : ''}" data-a="mode" data-m="bill" role="tab" aria-selected="${bill}">Vendor bill (₹)</button></div>
      <div class="pills"><button class="pill on" data-a="pickLang">Names: ${esc(profLabel(lang))} ▾</button><button class="pill" data-a="go" data-s="picker">${I.plus.replace('<svg', '<svg width="16" height="16"')} Add items</button><button class="pill ${L.pro ? 'on' : ''}" data-a="togglePro" aria-pressed="${!!L.pro}">★ Pro mode</button>${L.pro ? `<button class="pill" data-a="manageGroups">My groups</button>` : ''}${!bill && L.rows.some(r => r.done) ? `<button class="pill" data-a="uncheckAll">Untick all</button>` : ''}</div>
      ${L.pro && L.rows.length ? `<p class="small muted" style="margin:0">Pro mode: tap an item to mark it <b>Must buy</b> or put it in one of your groups (Sambar, Guests…). Each group prints in its own pen colour.</p>` : ''}
      ${L.rows.length ? (L.pro ? proOrder(L).map(({ g, items }) => `<div class="card flush"><div class="ghead" style="--gc:${g ? INK_COLORS[g.ink] || '#888' : 'var(--dim)'}"><i></i>${esc(g ? g.name : (S.groups.some(x => L.rows.some(r => r.group === x.id)) ? 'Others' : 'Items'))}<span class="small muted">${items.length}</span></div><div class="rows">${items.map(i => basketRow(L.rows[i], i, lang, bill, true)).join('')}</div></div>`).join('')
        : `<div class="card flush"><div class="rows" id="rows">${L.rows.map((r, i) => basketRow(r, i, lang, bill)).join('')}</div></div>`)
        : `<div class="card empty"><img src="${LOGO}" alt=""><p style="margin:8px 0 12px">Your basket is empty.</p><button class="btn primary" data-a="go" data-s="picker">${I.plus} Add items</button></div>`}
      ${bill && L.rows.length ? `<div class="card totals">
        <div class="set-row"><span class="lbl">Items total${t.priced < L.rows.length ? ` <span class="small muted">(${L.rows.length - t.priced} without price)</span>` : ''}</span><b>${money(t.items)}</b></div>
        <div class="set-row"><label class="lbl" for="disc">Discount</label><input id="disc" class="mini-in" inputmode="decimal" data-ch="discount" value="${L.discount ? L.discount / 100 : ''}" placeholder="₹0"></div>
        <div class="set-row"><label class="lbl" for="deliv">Delivery</label><input id="deliv" class="mini-in" inputmode="decimal" data-ch="delivery" value="${L.delivery ? L.delivery / 100 : ''}" placeholder="₹0"></div>
        <div class="set-row"><span class="lbl" style="font-weight:800">Total</span><span class="tot">${money(t.total)}</span></div></div>` : ''}
      ${!bill && L.rows.length ? `<p class="small muted" style="margin:0;text-align:center">Tick items as you buy. ${L.pro ? 'Items are shown by group.' : 'Drag ⠿ to reorder.'} Tap an item to change it.</p>` : ''}
    </main>
    ${L.rows.length ? `<div class="actionbar"><button class="btn" data-a="go" data-s="picker">${I.plus} Add</button><button class="btn primary" style="flex:1" data-a="go" data-s="preview">Preview &amp; share ${I.arrow}</button></div>` : ''}`;
  },
  picker() {
    const lang = langOf(), inB = new Map(S.current.rows.map(r => [r.pid, r]));
    const items = pickerList();
    const chips = [['all', 'All'], ['fav', '★ Favourites'], ['in', `In basket · ${S.current.rows.length}`], ...S.categories.map((c, i) => [String(i), (CAT_STYLE[i] || {}).s || c])];
    return topSub('Add items', `${S.current.rows.length} in ${S.current.name}`, `<button class="btn sm primary" data-a="back">Done</button>`) + `<main>
      <label class="search">${I.search}<span class="sr">Search items</span><input data-in="pickQ" value="${esc(ui.pickQ)}" placeholder="Type any name — vendakkai, bhindi, okra" autocomplete="off"></label>
      <div class="pills">${chips.map(([k, l]) => `<button class="pill ${ui.pickCat === k && !ui.pickQ ? 'on' : ''}" data-a="pickCat" data-c="${k}">${esc(l)}</button>`).join('')}</div>
      <div id="ptiles">${pickerTiles(items, lang, inB)}</div><div style="height:8px"></div></main>`;
  },
  preview() {
    const L = S.current, note = isNote(L);
    return topSub('Preview', note ? `Note · ${noteLines(L)} lines` : `${L.mode === 'bill' ? 'Vendor bill' : 'Shopping list'} · ${L.rows.length} items`, '') + `<main>
      <div class="card"><div class="optgrid">
        <label class="field ${note ? 'hidden' : ''}"><span>Names in</span><select class="input" data-ch="pv-lang">${S.profiles.map(p => `<option value="${esc(p.key)}" ${langOf() === p.key ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select></label>
        <label class="field ${note ? 'hidden' : ''}"><span>Style</span><select class="input" data-ch="pv-theme">${SBExport.THEMES.map(t => `<option value="${t.id}" ${(L.theme || S.settings.billTheme) === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label>
        <label class="field ${note ? 'hidden' : ''}"><span>Pen colour</span><select class="input" data-ch="pv-ink">${INK_LIST.map(([v, l]) => `<option value="${v}" ${(L.ink || S.settings.billInk) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field ${note ? 'hidden' : ''}"><span>Heading</span><select class="input" data-ch="pv-header">${S.headers.map(h => `<option value="${esc(h.id)}" ${(L.headerId || S.settings.headerId) === h.id ? 'selected' : ''}>${esc(h.name || h.title)}</option>`).join('')}</select></label>
        <label class="field"><span>${note ? 'Lines' : 'Items'} per page</span><input class="input" type="number" min="1" max="40" inputmode="numeric" data-ch="pv-per" value="${perPageOf(L)}"></label>
      </div></div>
      ${L.pro || note ? `<div class="card" style="padding:4px 14px">${!note ? tog('mustTop', 'Must buy on top', 'Inside each group') : ''}${tog('mustKey', 'Show what ★ means', 'A key line at the end')}</div>` : ''}
      <div id="pvStatus" class="small muted" style="text-align:center">Preparing preview…</div>
      <div class="pages" id="pages"></div>
      <button class="btn green block" data-a="exp" data-f="share">${I.share} Share as image</button>
      <div class="exp4"><button class="btn sm" data-a="exp" data-f="png">PNG</button><button class="btn sm" data-a="exp" data-f="jpeg">JPEG</button><button class="btn sm" data-a="exp" data-f="pdf">PDF</button><button class="btn sm" data-a="exp" data-f="csv">CSV</button></div>
      <button class="btn block" data-a="shareListJson">${I.list} Send editable ${note ? 'note' : 'list'} file (JSON)</button>
      <div style="height:6px"></div></main>`;
  },
  saved() {
    const items = savedList();
    const tabs = [['saved', `Saved · ${S.lists.length}`], ['templates', 'Templates'], ['history', 'History']];
    return topSub('Saved lists', 'Reopen, edit, duplicate or share', '') + `<main>
      <div class="seg">${tabs.map(([k, l]) => `<button class="${ui.savedTab === k ? 'on' : ''}" data-a="savedTab" data-t="${k}">${l}</button>`).join('')}</div>
      <label class="search">${I.search}<span class="sr">Search saved lists</span><input data-in="savedQ" value="${esc(ui.savedQ)}" placeholder="Search saved lists" autocomplete="off"></label>
      <div id="savedItems" style="display:flex;flex-direction:column;gap:10px">${savedItems(items)}</div>
      <button class="btn block" data-a="importFile" style="border-style:dashed;color:var(--accent-text)">${I.upload} Import a list someone shared</button>
      <div style="height:6px"></div></main>`;
  },
  settings() {
    const tabs = [['general', 'General'], ['products', 'Products'], ['headings', 'Headings'], ['design', 'Bill design'], ['backup', 'Backup']];
    return `<header class="top"><img class="logo" src="${LOGO}" alt=""><div class="grow"><h1>Settings</h1><div class="sub">Saved on this device</div></div></header><main>
      <div class="stabs" role="tablist">${tabs.map(([k, l]) => `<button class="${ui.setTab === k ? 'on' : ''}" data-a="setTab" data-t="${k}" role="tab" aria-selected="${ui.setTab === k}">${l}</button>`).join('')}</div>
      ${SETTINGS[ui.setTab]()}<div style="height:6px"></div></main>`;
  },
  about() {
    return topMain() + `<main>
      <div class="card about-hero"><img src="${LOGO}" alt="Smart Basket"><div style="font-size:24px;font-weight:800">Smart Basket™</div><div class="muted">Your Shopping Companion</div><div style="font-weight:700;margin-top:4px">Developed by B.Y.K</div>
        <div class="small muted">Version ${APP_VERSION}</div><div class="small muted">Free · Private · Offline</div>
        <button class="btn sm" style="margin-top:8px" data-a="checkUpdate">Check for updates</button></div>
      <div class="feat">
        <div><b>Shopping lists</b>Pick items with pictures and send a neat list to your vendor.</div>
        <div><b>Vendor bills</b>Rates per kg, piece, dozen or bunch with exact totals.</div>
        <div><b>Your language</b>Tamil, Thanglish, Hindi and Hinglish names, plus your own name sets.</div>
        <div><b>Handwritten bills</b>Notebook style in Font 1 or Font 2, five more styles.</div>
        <div><b>Saved lists</b>Reuse last week's list, duplicate it, or share it as a file.</div>
        <div><b>Image, PDF, CSV</b>Share to WhatsApp or download, even with no internet.</div>
        <div><b>Your own items</b>Add products and pictures; nothing needs re-installing.</div>
        <div><b>Private</b>No login, no ads, no tracking. Data stays on this device.</div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:2px">
        <button class="set-row" data-a="doc" data-d="guide" style="border:0;border-bottom:1px solid var(--border-soft);background:none;width:100%;color:var(--text);text-align:left"><span class="lbl">User guide</span><span class="muted">›</span></button>
        <button class="set-row" data-a="doc" data-d="privacy" style="border:0;border-bottom:1px solid var(--border-soft);background:none;width:100%;color:var(--text);text-align:left"><span class="lbl">Privacy policy</span><span class="muted">›</span></button>
        <button class="set-row" data-a="doc" data-d="terms" style="border:0;background:none;width:100%;color:var(--text);text-align:left"><span class="lbl">Terms of use</span><span class="muted">›</span></button>
      </div>
      <div style="height:6px"></div></main>`;
  }
};

function noteScreen(L) {
  const lines = noteLines(L), n = noteOpts(L);
  const meta = `Note · ${lines} line${lines === 1 ? '' : 's'} · ${L.saved ? (L.dirty ? 'unsaved changes' : 'saved') : 'not saved yet'}`;
  const tb = (act, icon, label, extra = '') => `<button class="tbtn" data-tb="${act}" aria-label="${label}" ${extra}>${icon}<small>${label}</small></button>`;
  return `<header class="top"><img class="logo" src="${LOGO}" alt=""><button class="grow" data-a="renameList" aria-label="Rename note" style="border:0;background:none;text-align:left;padding:0;color:var(--text);min-width:0"><span class="h1t">${esc(L.name)} <span style="color:var(--dim);display:inline-block;width:14px;vertical-align:-1px">${I.pencil}</span></span><span class="sub" id="noteMeta" style="display:block">${meta}</span></button>
      <button class="ibtn gold" data-a="saveList" aria-label="Save note">${I.save}</button><button class="ibtn ghost" data-a="basketMenu" aria-label="More options">${I.more}</button></header>
    <main class="notemain">
      <input class="input notehead" data-nf="title" maxlength="80" value="${esc(n.title)}" placeholder="Heading (optional) — e.g. Medicines, Amma's list" aria-label="Heading printed on top">
      <div id="ned" class="ned paper-${n.paperColor} pp-${n.paper}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note" spellcheck="false" data-ph="Type or paste anything, one line at a time…" style="--ink:${INK_COLORS[n.ink]};font-family:${esc(SBExport.family(S.settings.font))}"></div>
      ${ui.notePV ? `<div class="between"><span class="h2">Page view</span><button class="link" data-tb="view">Hide</button></div><div class="pages" id="notePages"><div class="small muted" style="text-align:center">Drawing…</div></div>` : ''}
      <div style="height:${ui.noteMore ? 150 : 96}px"></div>
    </main>
    <div class="ntool" id="ntool" role="toolbar" aria-label="Note toolbar">
      <div class="nrow ${ui.noteColour ? '' : 'hidden'}" id="ncolours">${[['', 'Auto'], ...INK_LIST].map(([v, l]) => `<button class="csw" data-tb="color" data-v="${v}" aria-label="${l} pen" style="${v ? 'background:' + INK_COLORS[v] : ''}">${v ? '' : 'Auto'}</button>`).join('')}</div>
      <div class="nrow ${ui.noteMore ? '' : 'hidden'}" id="nmore">${[['1/2', '½'], ['1/4', '¼'], ['3/4', '¾'], ['₹', '₹'], [' kg', 'kg'], [' g', 'g'], [' Nos', 'Nos'], ['@date', 'Date']].map(([v, l]) => `<button class="pill" data-tb="ins" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>
      <div class="nwrap"><div class="nbar">
        ${tb('box', '<span class="ti">☐</span>', 'Tick')}
        ${tb('must', '<span class="ti" style="color:#c0392b">★</span>', 'Must')}
        ${tb('head', '<span class="ti" style="font-weight:900">H</span>', 'Section')}
        ${tb('colours', `<span class="ti"><span class="dot" style="background:${INK_COLORS[n.ink]}"></span></span>`, 'Colour')}
        ${tb('hl', '<span class="ti hlb">A</span>', 'Mark')}
        ${tb('list', `<span class="ti">${n.bullets === 'num' ? '1.' : n.bullets === 'dot' ? '•' : '≡'}</span>`, n.bullets === 'num' ? '1 2 3' : n.bullets === 'dot' ? 'Dots' : 'List')}
        ${tb('undo', '<span class="ti">↶</span>', 'Undo')}
        ${tb('more', '<span class="ti">½</span>', 'Insert')}
        ${tb('view', '<span class="ti">👁</span>', ui.notePV ? 'Hide' : 'View')}
        ${tb('page', '<span class="ti">⚙</span>', 'Page')}
      </div>
      <button class="tbtn go" data-a="go" data-s="preview" id="notePreview" ${hasContent(L) ? '' : 'disabled'} aria-label="Preview and share">${I.arrow}<small>Share</small></button></div>
    </div>`;
}
/* ---------- rich notepad: each line is a block with its own formatting, saved as simple marks in the text ---------- */
const NoteEd = {
  undo: [], last: '', t: 0,
  esc0: t => /^[#!*[{​]/.test(t) ? '​' + t : t,
  parse(text) {
    const n = noteOpts(S.current);
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(raw => {
      let t = raw; const a = {};
      const cm = t.match(/^\s*\{c=(\w+)\}\s*/); if (cm) { if (INK_COLORS[cm[1]]) a.c = cm[1]; t = t.slice(cm[0].length); }
      const hm = t.match(/^#+\s*(.*)$/);
      if (hm) { a.head = 1; t = hm[1]; if (!a.c && n.sectionColors[t.trim().toLowerCase()]) a.c = n.sectionColors[t.trim().toLowerCase()]; return { t: t.replace(/^​/, ''), a }; }
      for (;;) {
        if (/^!\s*/.test(t)) { a.must = 1; t = t.replace(/^!\s*/, ''); continue; }
        if (/^\*\s*/.test(t)) { a.hl = 1; t = t.replace(/^\*\s*/, ''); continue; }
        const b = t.match(/^\[( |x|X|✓)?\]\s*/); if (b) { a.box = b[1] && b[1].trim() ? 'done' : 'empty'; t = t.slice(b[0].length); continue; }
        break;
      }
      return { t: t.replace(/^​/, ''), a };
    });
  },
  line(l) {
    const a = l.a, p = (a.c ? `{c=${a.c}} ` : '');
    if (a.head) return p + '# ' + this.esc0(l.t);
    return p + (a.must ? '! ' : '') + (a.hl ? '* ' : '') + (a.box ? (a.box === 'done' ? '[x] ' : '[ ] ') : '') + this.esc0(l.t);
  },
  el() { return $('#ned'); },
  mount() {
    const ed = this.el(); if (!ed) return;
    const lines = this.parse(S.current.text);
    ed.innerHTML = lines.map(l => this.html(l)).join('') || this.html({ t: '', a: {} });
    this.last = S.current.text || ''; this.undo = [];
    this.decorate();
  },
  html(l) {
    const a = l.a || {};
    const attrs = Object.entries(a).filter(([, v]) => v).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
    return `<div class="nl"${attrs}>${l.t ? esc(l.t) : '<br>'}</div>`;
  },
  /* make every child a proper line div (browsers sometimes add text nodes or spans) */
  normalize() {
    const ed = this.el(); if (!ed) return;
    [...ed.childNodes].forEach(nd => {
      if (nd.nodeType === 3) { if (!nd.textContent) { nd.remove(); return; } const d = document.createElement('div'); d.className = 'nl'; nd.replaceWith(d); d.appendChild(nd); return; }
      if (nd.nodeType !== 1) { nd.remove(); return; }
      if (nd.tagName !== 'DIV') { const d = document.createElement('div'); d.className = 'nl'; nd.replaceWith(d); d.appendChild(nd); return; }
      nd.classList.add('nl');
      const inner = nd.querySelectorAll('div'); if (inner.length) { const parts = nd.innerText.split('\n'); const frag = document.createDocumentFragment(); parts.forEach((t, i) => { const d = nd.cloneNode(false); d.textContent = t; if (!t) d.innerHTML = '<br>'; frag.appendChild(d); }); nd.replaceWith(frag); }
    });
    if (!ed.children.length) ed.innerHTML = '<div class="nl"><br></div>';
  },
  read() {
    return [...this.el().children].map(d => {
      const a = {}; ['head', 'must', 'hl', 'box', 'c'].forEach(k => { if (d.dataset[k]) a[k] = d.dataset[k]; });
      return { t: (d.innerText || '').replace(/\n/g, ' ').replace(/​/g, ''), a };
    });
  },
  save(pushUndo = true) {
    const lines = this.read();
    while (lines.length > 1 && !lines[lines.length - 1].t && !Object.keys(lines[lines.length - 1].a).length) lines.pop();
    const text = lines.map(l => this.line(l)).join('\n');
    if (text === this.last) return;
    if (pushUndo) { this.undo.push(this.last); if (this.undo.length > 60) this.undo.shift(); }
    this.last = text; S.current.text = text.slice(0, 20000); touch();
    const has = hasContent(S.current), n = noteLines(S.current);
    const pv = $('#notePreview'); if (pv) pv.disabled = !has;
    const m = $('#noteMeta'); if (m) m.textContent = `Note · ${n} line${n === 1 ? '' : 's'} · ${S.current.saved ? 'unsaved changes' : 'not saved yet'}`;
    if (ui.notePV) NotePV.schedule();
  },
  /* colours, numbering, boxes and stars shown live in the editor */
  decorate() {
    const ed = this.el(); if (!ed) return;
    const n = noteOpts(S.current); const ink = INK_COLORS[n.ink];
    const auto = ['royal', 'red', 'green', 'violet', 'maroon', 'black', 'blue']; let ai = 0, sec = null, num = 0;
    const meas = document.createElement('canvas').getContext('2d'); meas.font = `22px ${SBExport.family(S.settings.font)}`;
    for (const d of ed.children) {
      const a = d.dataset; const empty = !(d.innerText || '').trim();
      if (a.head) { sec = INK_COLORS[a.c] || INK_COLORS[auto[ai++ % auto.length]]; num = 0; d.style.color = sec; d.style.setProperty('--pl', '0px'); d.removeAttribute('data-pre'); continue; }
      d.style.color = a.c ? INK_COLORS[a.c] : sec || (a.must ? INK_COLORS[S.settings.mustInk] || INK_COLORS.red : ink);
      let pre = '';
      if (!empty || a.box || a.must) {
        if (a.box) pre = a.box === 'done' ? '☑ ' : '☐ ';
        else if (n.bullets === 'num' && !empty) pre = (++num) + '. ';
        else if (n.bullets === 'dot' && !empty) pre = '•  ';
      }
      const pw = pre ? meas.measureText(pre).width + 2 : 0;
      if (pre) d.dataset.pre = pre; else d.removeAttribute('data-pre');
      d.style.setProperty('--sx', pw + 'px');
      d.style.setProperty('--pl', (pw + (a.must ? 24 : 0)) + 'px');
    }
    const cb = $('#ntool .dot'); if (cb) cb.style.background = ink;
  },
  linesInSelection() {
    const ed = this.el(), sel = window.getSelection(); if (!ed || !sel.rangeCount) return [];
    const r = sel.getRangeAt(0); if (!ed.contains(r.startContainer)) return [];
    const lineOf = nd => { while (nd && nd.parentNode !== ed) nd = nd.parentNode; return nd; };
    const a = lineOf(r.startContainer), b = lineOf(r.endContainer); if (!a) return [];
    const all = [...ed.children]; const i = all.indexOf(a), j = Math.max(i, all.indexOf(b));
    return all.slice(i, j + 1);
  },
  lastLines: [],
  apply(fn) {
    let ls = this.linesInSelection(); if (!ls.length) ls = this.lastLines.filter(d => d.isConnected);
    if (!ls.length) { const ed = this.el(); ls = ed && ed.lastElementChild ? [ed.lastElementChild] : []; }
    if (!ls.length) return;
    fn(ls); this.decorate(); this.save();
  },
  toggle(key, val = '1') {
    this.apply(ls => {
      const on = ls.every(d => d.dataset[key]);
      ls.forEach(d => {
        if (on) delete d.dataset[key]; else { d.dataset[key] = val; if (key === 'head') { delete d.dataset.must; delete d.dataset.box; delete d.dataset.hl; } else delete d.dataset.head; }
      });
    });
  },
  /* Enter: new line keeps the tick box (unticked) and colour, but not section, star or highlight */
  splitLine(inherit = true) {
    const sel = window.getSelection(); if (!sel.rangeCount) return;
    const r = sel.getRangeAt(0); const ed = this.el();
    let line = r.startContainer; while (line && line.parentNode !== ed) line = line.parentNode;
    if (!line) return;
    /* Enter on an empty tick-box line ends the checklist, like a notepad */
    if (inherit && !(line.innerText || '').trim() && (line.dataset.box || line.dataset.must)) { delete line.dataset.box; delete line.dataset.must; this.decorate(); this.save(); return; }
    r.deleteContents();
    const tail = document.createRange(); tail.setStart(r.startContainer, r.startOffset); tail.setEndAfter(line.lastChild || line);
    const frag = tail.extractContents();
    const nd = document.createElement('div'); nd.className = 'nl';
    const txt = (frag.textContent || '');
    nd.textContent = txt; if (!txt) nd.innerHTML = '<br>';
    if (!(line.innerText || '').replace(/\n/g, '')) line.innerHTML = '<br>';
    const a = line.dataset;
    if (inherit && a.box) nd.dataset.box = 'empty'; if (a.c && !a.head) nd.dataset.c = a.c;
    line.after(nd);
    const nr = document.createRange(); nr.setStart(nd.firstChild && nd.firstChild.nodeType === 3 ? nd.firstChild : nd, 0); nr.collapse(true); sel.removeAllRanges(); sel.addRange(nr);
    this.decorate(); this.save();
    nd.scrollIntoView({ block: 'nearest' });
  },
  insertText(text) {
    const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    lines.forEach((t, i) => { if (i) this.splitLine(false); if (t) document.execCommand('insertText', false, t); });
    this.normalize(); this.decorate(); this.save();
  },
  doUndo() {
    if (!this.undo.length) { toast('Nothing to undo'); return; }
    const prev = this.undo.pop(); S.current.text = prev; this.last = prev; touch();
    const ed = this.el(); ed.innerHTML = this.parse(prev).map(l => this.html(l)).join('') || this.html({ t: '', a: {} }); this.decorate();
    if (ui.notePV) NotePV.schedule();
  }
};
function notePageSheet() {
  let L;
  const html = () => {
    const n = noteOpts(S.current);
    const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${n[k] === v ? 'on' : ''}" data-ps="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const sw = (k, v, label, bg, fg) => `<button class="sw ${n[k] === v ? 'on' : ''}" data-ps="${k}" data-v="${v}" style="background:${bg};color:${fg}">${label}</button>`;
    return `<h3>Page</h3>
      <div class="set-row"><span class="lbl">Show date</span><label class="toggle"><input type="checkbox" data-psd="1" ${n.showDate ? 'checked' : ''} aria-label="Show date"><i></i></label></div>
      <div><div class="cap" style="margin-bottom:6px">Pen colour (whole note)</div><div class="swatches">${INK_LIST.map(([v, l]) => sw('ink', v, l, INK_COLORS[v], '#fff')).join('')}</div></div>
      <div><div class="cap" style="margin-bottom:6px">Paper</div>${seg('paper', [['ruled', 'Ruled'], ['plain', 'Plain'], ['squared', 'Squared'], ['margin', 'Margin']])}</div>
      <div><div class="cap" style="margin-bottom:6px">Paper colour</div><div class="swatches">${sw('paperColor', 'white', 'White', '#fdfdfb', '#1b1d22')}${sw('paperColor', 'cream', 'Cream', '#fbf5e6', '#1b1d22')}${sw('paperColor', 'yellow', 'Yellow', '#fff6cf', '#1b1d22')}</div></div>
      <div><div class="cap" style="margin-bottom:6px">Numbering</div>${seg('bullets', [['none', 'None'], ['num', '1. 2. 3.'], ['dot', '• Dots']])}</div>
      <div><div class="cap" style="margin-bottom:6px">Text size on the page</div>${seg('size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']])}</div>
      <div><div class="cap" style="margin-bottom:6px">Star colour</div><div class="swatches">${STAR_LIST.map(([v, l, c]) => `<button class="sw ${S.settings.starColor === v ? 'on' : ''}" data-st="${v}" style="background:${c};color:#fff">★ ${l}</button>`).join('')}</div></div>
      <div class="set-row"><span><span class="lbl">Show what ★ means</span><br><span class="hint">“★ ${esc(S.settings.keyText)}” at the end</span></span><label class="toggle"><input type="checkbox" data-psk="1" ${S.settings.mustKey ? 'checked' : ''} aria-label="Show what star means"><i></i></label></div>
      <label class="field"><span>Signature (after the last line)</span><input class="input" data-pss="1" maxlength="80" value="${esc(n.sign)}" placeholder="e.g. — Amma, Thank you"></label>
      <button class="btn primary block" data-ps="close">Done</button>`;
  };
  const redraw = () => { const box = L.el.firstElementChild; const y = box.scrollTop; box.innerHTML = '<div class="grab"></div>' + html(); box.scrollTop = y; };
  const setN = (k, v) => { S.current.note = Object.assign(noteOpts(S.current), { [k]: v }); touch(); };
  L = openLayer(html(), { onClose: () => refreshKeepScroll() });
  L.el.addEventListener('click', e => {
    const b = e.target.closest('[data-ps],[data-st]'); if (!b) return;
    if (b.dataset.st) { S.settings.starColor = b.dataset.st; persist(); redraw(); return; }
    if (b.dataset.ps === 'close') { closeLayer(); return; }
    setN(b.dataset.ps, b.dataset.v); redraw();
  });
  L.el.addEventListener('change', e => {
    if (e.target.dataset.psd) setN('showDate', e.target.checked);
    if (e.target.dataset.psk) { S.settings.mustKey = e.target.checked; persist(); }
  });
  L.el.addEventListener('input', e => { if (e.target.dataset.pss) setN('sign', e.target.value.slice(0, 80)); });
}
const STAR_LIST = [['darkred', 'Dark red', '#9B1C1C'], ['red', 'Red', '#c0262d'], ['gold', 'Gold', '#c8961e'], ['green', 'Green', '#17703a'], ['royal', 'Blue', '#1d46b4'], ['black', 'Black', '#1c1c1c']];
const STAR_COLORS = Object.fromEntries(STAR_LIST.map(([k, , c]) => [k, c]));
const groupById = id => S.groups.find(g => g.id === id);
/* display order for Pro lists: her groups in order, then items without a group; must-buy first when asked */
function proOrder(L) {
  const idx = L.rows.map((r, i) => i);
  const top = S.settings.mustTop;
  const sortMust = a => top ? a.filter(i => L.rows[i].must).concat(a.filter(i => !L.rows[i].must)) : a;
  const out = [];
  for (const g of S.groups) { const a = idx.filter(i => L.rows[i].group === g.id); if (a.length) out.push({ g, items: sortMust(a) }); }
  const rest = idx.filter(i => !groupById(L.rows[i].group));
  if (rest.length) out.push({ g: null, items: sortMust(rest) });
  return out;
}
const INK_LIST = [['blue', 'Dark blue'], ['royal', 'Blue'], ['black', 'Black'], ['red', 'Red'], ['green', 'Green'], ['violet', 'Violet'], ['maroon', 'Maroon']];
const SECTION_AUTO = ['royal', 'red', 'green', 'violet', 'maroon', 'black'];
const noteSections = L => String(L.text || '').split(/\r\n?|\n/).map(t => t.trim().match(/^#+\s*(.+)$/)).filter(Boolean).map(m => m[1].trim());
const INK_COLORS = { blue: '#18215c', royal: '#1d46b4', black: '#1c1c1c', red: '#c0262d', green: '#17703a', violet: '#5b2a9e', maroon: '#7a1f2b' };
/* live page view under the note editor */
const NotePV = {
  t: 0, token: 0,
  schedule(ms = 600) { clearTimeout(this.t); this.t = setTimeout(() => this.draw(), ms); },
  async draw() {
    const box = $('#notePages'); if (!box || !isNote(S.current)) return;
    const my = ++this.token;
    if (!hasContent(S.current)) { box.innerHTML = '<div class="small muted" style="text-align:center">Start typing to see the page.</div>'; return; }
    try {
      const cs = await SBExport.render(Preview.opts());
      if (my !== this.token || !$('#notePages')) return;
      $('#notePages').innerHTML = cs.map((c, i) => `<img src="${c.toDataURL('image/jpeg', .8)}" alt="Page ${i + 1} of ${cs.length}">`).join('');
    } catch (e) { box.textContent = 'Could not draw the page.'; }
  }
};
function homeResults() {
  if (!ui.homeQ.trim()) return '';
  const res = searchProducts(ui.homeQ, 8), lang = langOf();
  if (!res.length) return `<div class="card small muted">No item matches “${esc(ui.homeQ)}”. You can add it in Settings → Products.</div>`;
  return `<div class="card" style="padding:4px 12px"><div class="results">${res.map(p => `<button class="res" data-a="pick" data-id="${esc(p.id)}">${pic(p)}<span><span class="nm">${esc(pName(p, lang))}</span><br><span class="al">${esc(altNames(p, lang))}</span></span><span class="plus" aria-hidden="true">+</span></button>`).join('')}</div></div>`;
}
function altNames(p, lang) {
  const seen = new Set([pName(p, lang)]); const out = [];
  for (const k of ['en', 'ta', 'tanglish', 'hi', 'hinglish']) { const v = p.names[k]; if (v && !seen.has(v)) { seen.add(v); out.push(v); } }
  return out.slice(0, 3).join(' · ');
}
function listCard(l) {
  const t = totals(l);
  const pics = l.rows.slice(0, 4).map(r => prod(r.pid)).filter(Boolean).map(p => pic(p)).join('');
  return `<button class="listcard" data-a="listMenu" data-id="${esc(l.id)}"><div class="row"><span style="flex:1;font-size:15.5px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.name)}</span>${l.template ? '<span class="badge2 tpl">Template</span>' : ''}<span class="badge2 ${l.mode}">${l.mode === 'bill' ? 'Bill' : l.mode === 'note' ? 'Note' : 'Shopping'}</span></div>
    ${isNote(l) ? `<div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${noteLines(l)} lines · ${fmtDate(l.updatedAt)} · ${esc(SBExport.plainLine(String(l.text || '').trim().split(/\n/)[0]))}</div>` : `<div class="row"><span class="thumbs">${pics}</span><span class="small muted" style="flex:1">${l.rows.length} item${l.rows.length === 1 ? '' : 's'} · ${fmtDate(l.updatedAt)}</span>${l.mode === 'bill' && t.priced ? `<b style="color:var(--accent-text)">${money(t.total)}</b>` : ''}</div>`}</button>`;
}
function savedItems(items) {
  if (ui.savedTab === 'history') {
    if (!items.length) return `<div class="card small muted">Every list or bill you share or download is kept here automatically (last 50).</div>`;
    return items.map(h => `<button class="listcard" data-a="histMenu" data-id="${esc(h.id)}"><div class="row"><span style="flex:1;font-weight:700">${esc(h.list.name)}</span><span class="badge2 ${h.list.mode}">${h.list.mode === 'bill' ? 'Bill' : h.list.mode === 'note' ? 'Note' : 'Shopping'}</span></div><div class="small muted">${isNote(h.list) ? noteLines(h.list) + ' lines' : h.list.rows.length + ' items'} · shared ${fmtDate(h.at, true)}${h.list.mode === 'bill' ? ' · ' + money(totals(h.list).total) : ''}</div></button>`).join('');
  }
  if (!items.length) return `<div class="card small muted">${ui.savedTab === 'templates' ? 'Mark any saved list as a template (for example “Weekly veggies”) to start new lists from it quickly.' : 'No saved lists yet. Build a list in Basket and tap the save button.'}</div>`;
  return items.map(listCard).join('');
}
function fmtDate(iso, time) {
  if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return '';
  const today = new Date(); const y = new Date(Date.now() - 864e5);
  const same = (a, b) => a.toDateString() === b.toDateString();
  const t = time ? ' ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '';
  if (same(d, today)) return 'today' + t;
  if (same(d, y)) return 'yesterday' + t;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + t;
}
function basketRow(r, i, lang, bill, pro) {
  const p = prod(r.pid);
  const name = r.override || pName(p, lang);
  const sub = r.override ? pName(p, lang) : secondLine(p, lang);
  const a = amountOf(r);
  return `<div class="brow ${r.done && !bill ? 'done' : ''}" data-i="${i}">
    ${pro ? '<span style="width:6px"></span>' : `<button class="handle" data-drag="${i}" aria-label="Drag to reorder ${esc(name)}">${I.grip}</button>`}
    ${pic(p)}
    <button class="info" data-a="editRow" data-i="${i}"><span class="nm">${pro && r.must ? '<span class="musttag">★ Must</span> ' : ''}${esc(name)}</span><span class="al">${r.override ? '<span class="ov">This list only · </span>' : ''}${esc(sub)}${bill && r.rate != null ? (sub ? ' · ' : '') + esc(rateLabel(r)) : ''}</span></button>
    <button class="qtyp" data-a="editRow" data-i="${i}">${esc(qtyUnits(r))}</button>
    ${bill ? (unitMismatch(r) ? `<span class="amt warn">Check unit</span>` : `<span class="amt">${a == null ? '<span class="muted small">—</span>' : esc(money(a))}</span>`)
      : `<button class="chk ${r.done ? 'on' : ''}" data-a="toggleDone" data-i="${i}" aria-label="${r.done ? 'Mark not bought' : 'Mark bought'}" aria-pressed="${!!r.done}">${I.check}</button>`}
  </div>`;
}
function pickerList() {
  if (ui.pickQ.trim()) return searchProducts(ui.pickQ, 250);
  if (ui.pickCat === 'fav') return S.products.filter(p => p.fav);
  if (ui.pickCat === 'in') return S.current.rows.map(r => prod(r.pid)).filter(Boolean);
  if (ui.pickCat === 'all') return S.products;
  return S.products.filter(p => p.cat === +ui.pickCat);
}
function savedList() {
  const q = ui.savedQ.trim().toLowerCase();
  if (ui.savedTab === 'history') return S.history.filter(h => !q || h.list.name.toLowerCase().includes(q));
  return S.lists.filter(l => (ui.savedTab === 'templates' ? l.template : true) && (!q || l.name.toLowerCase().includes(q))).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}
function pickerTiles(items, lang, inB) {
  if (!items.length) return `<div class="card small muted">${ui.pickCat === 'fav' ? 'No favourites yet. Open any item and tap the star.' : `No item matches. Add new items in Settings → Products.`}</div>`;
  return `<div class="ptiles">${items.map(p => { const r = inB.get(p.id); return `<button class="ptile ${r ? 'in' : ''}" data-a="pick" data-id="${esc(p.id)}">${p.fav ? `<span class="st" aria-label="Favourite">★</span>` : ''}${r ? `<span class="q">${esc(qtyUnits(r))}</span>` : ''}${pic(p)}<b>${esc(pName(p, lang))}</b><small>${esc(secondLine(p, lang))}</small></button>`; }).join('')}</div>`;
}

/* ---------- settings tabs ---------- */
const SETTINGS = {
  general() {
    const st = S.settings;
    return `<div class="card"><h2 class="h2" style="margin-bottom:6px">App</h2>
      <div class="set-row"><span class="lbl">Theme</span><div class="seg" style="width:180px"><button class="${st.appTheme === 'dark' ? 'on' : ''}" data-a="setVal" data-k="appTheme" data-v="dark">Dark</button><button class="${st.appTheme === 'light' ? 'on' : ''}" data-a="setVal" data-k="appTheme" data-v="light">Light</button></div></div>
      ${tog('pinch', 'Allow pinch-zoom', 'Zoom the app with two fingers')}</div>
    <div class="card"><h2 class="h2">Item names</h2><p class="small muted" style="margin:4px 0 10px">Names used on screen and on new lists. Each list can still pick its own in Basket.</p>
      <div class="lchips">${S.profiles.map(p => `<button class="pill ${st.lang === p.key ? 'on' : ''}" data-a="setVal" data-k="lang" data-v="${esc(p.key)}">${esc(p.label)}</button>`).join('')}</div>
      <div class="set-row" style="margin-top:8px"><span class="lbl">Second line on screen</span><select data-ch="set-second"><option value="">None</option>${S.profiles.map(p => `<option value="${esc(p.key)}" ${st.second === p.key ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select></div></div>
    <div class="card"><div class="between"><h2 class="h2">Your own name sets</h2><button class="link" data-a="addProfile">+ Add</button></div>
      <p class="small muted" style="margin:4px 0 6px">For example “Vendor 1” with the names one vendor understands. Fill them in Products.</p>
      ${S.profiles.filter(p => !p.builtin).map(p => `<div class="set-row"><span class="lbl">${esc(p.label)}</span><span><button class="link" data-a="renameProfile" data-k="${esc(p.key)}">Rename</button> <button class="link" style="color:var(--red)" data-a="delProfile" data-k="${esc(p.key)}">Delete</button></span></div>`).join('') || '<p class="small muted">None yet.</p>'}</div>
    <div class="card"><h2 class="h2" style="margin-bottom:6px">Defaults</h2>
      <div class="set-row"><span class="lbl">Default unit</span><select data-ch="set-defaultUnit">${UNITS.map(u => `<option ${st.defaultUnit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
      ${tog('priceMemory', 'Remember last rates', 'Rates typed in a bill are offered next time')}
      ${tog('shopPrices', 'Prices in shopping lists', 'Show the optional price box in shopping mode')}</div>`;
  },
  products() {
    const q = ui.prodQ.trim();
    let items = q ? searchProducts(q, 300) : S.products;
    if (ui.prodCat !== 'all') items = items.filter(p => ui.prodCat === 'fav' ? p.fav : ui.prodCat === 'custom' ? !p.builtin : p.cat === +ui.prodCat);
    const fb = S.products.filter(p => p.check === 'hi').length;
    return `<div class="row"><label class="search" style="flex:1">${I.search}<span class="sr">Search products</span><input data-in="prodQ" value="${esc(ui.prodQ)}" placeholder="Search products" autocomplete="off"></label><button class="btn primary" data-a="editProduct" style="height:48px">${I.plus} New</button></div>
      <div class="pills"><button class="pill ${ui.prodCat === 'all' ? 'on' : ''}" data-a="prodCat" data-c="all">All · ${S.products.length}</button><button class="pill ${ui.prodCat === 'fav' ? 'on' : ''}" data-a="prodCat" data-c="fav">★ Favourites</button><button class="pill ${ui.prodCat === 'custom' ? 'on' : ''}" data-a="prodCat" data-c="custom">My items</button>${S.categories.map((c, i) => `<button class="pill ${ui.prodCat === String(i) ? 'on' : ''}" data-a="prodCat" data-c="${i}">${esc((CAT_STYLE[i] || {}).s || c)}</button>`).join('')}</div>
      ${fb ? `<div class="card small muted">${fb} greens and yams have no common Hindi name; the nearest name is shown and marked “Check Hindi”. Tap any item to correct a name.</div>` : ''}
      <div class="card" style="padding:4px 12px" id="prodList">${prodRows(items)}</div>`;
  },
  headings() {
    return `<p class="small muted" style="margin:0">The heading printed at the top of every page. Type anything — your name, address, phone, or a title like “Sabzi &amp; Fruit Bill”.</p>
      ${S.headers.map(h => `<div class="card" style="display:flex;flex-direction:column;gap:8px">
        <div class="between"><b>${esc(h.name || 'Heading')}</b>${S.settings.headerId === h.id ? '<span class="badge2 bill">Default</span>' : `<button class="link" data-a="setVal" data-k="headerId" data-v="${esc(h.id)}">Make default</button>`}</div>
        <div style="text-align:${h.align === 'left' ? 'left' : 'center'};padding:10px;border-radius:12px;background:#fffdf6;color:#1b2559;font-family:'SB Font1','SB Tamil','SB Devanagari',cursive">
          <div style="font-size:22px">${titleHTML(h)}</div>${h.details ? `<div style="white-space:pre-line;font-size:15px;color:#1f3f8f">${esc(h.details)}</div>` : ''}</div>
        <div class="row" style="justify-content:flex-end"><button class="btn sm" data-a="editHeader" data-id="${esc(h.id)}">${I.pencil} Edit</button></div></div>`).join('')}
      <button class="btn block" data-a="editHeader" style="border-style:dashed;color:var(--accent-text)">${I.plus} New heading</button>`;
  },
  design() {
    const st = S.settings;
    return `<div class="card"><h2 class="h2" style="margin-bottom:10px">Bill style</h2><div class="themes">${SBExport.THEMES.map(t => `<button class="${st.billTheme === t.id ? 'on' : ''}" data-a="setVal" data-k="billTheme" data-v="${t.id}" style="background:${t.swatch};color:${t.swatchInk};border-color:${t.swatchLine}">${t.name}</button>`).join('')}</div></div>
    <div class="card"><h2 class="h2">Pen colour</h2><p class="small muted" style="margin:4px 0 10px">Ink for the handwritten styles (Notebook and Pastel Pink). Each list can also pick its own on the Preview screen.</p>
      <div class="swatches">${INK_LIST.map(([v, l]) => `<button class="sw ${st.billInk === v ? 'on' : ''}" data-a="setVal" data-k="billInk" data-v="${v}" aria-pressed="${st.billInk === v}" style="background:${INK_COLORS[v]};color:#fff">${l}</button>`).join('')}</div></div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 class="h2">★ Pro mode</h2>
      <p class="small muted" style="margin:0">Pro lists have your own groups and must-buy items. In notes, start a line with <b>!</b> for must-buy and <b>#</b> for a section heading.</p>
      ${tog('proDefault', 'Start new lists in Pro mode', '')}
      <div><div class="cap" style="margin-bottom:6px">Star colour</div><div class="swatches">${STAR_LIST.map(([v, l, c]) => `<button class="sw ${st.starColor === v ? 'on' : ''}" data-a="setVal" data-k="starColor" data-v="${v}" style="background:${c};color:#fff">★ ${l}</button>`).join('')}</div></div>
      <div><div class="cap" style="margin-bottom:6px">Must-buy pen colour (items without a group)</div><div class="swatches">${INK_LIST.map(([v, l]) => `<button class="sw ${st.mustInk === v ? 'on' : ''}" data-a="setVal" data-k="mustInk" data-v="${v}" style="background:${INK_COLORS[v]};color:#fff">${l}</button>`).join('')}</div></div>
      ${tog('mustTop', 'Must buy on top', 'Must-buy items first inside each group')}
      ${tog('mustKey', 'Show what ★ means', 'A key line at the end of the list')}
      <label class="field"><span>Key line text (after the ★)</span><input class="input" data-ch="set-keyText" maxlength="60" value="${esc(st.keyText)}"></label>
      <button class="btn block" data-a="manageGroups">My groups (${S.groups.length})</button></div>
    <div class="card"><h2 class="h2" style="margin-bottom:10px">Bill font</h2><div class="fontpick">
      <button class="${st.font === 'Font1' ? 'on' : ''}" data-a="setVal" data-k="font" data-v="Font1"><span class="aa" style="font-family:'SB Font1'">Aa</span><small>Font 1</small></button>
      <button class="${st.font === 'Font2' ? 'on' : ''}" data-a="setVal" data-k="font" data-v="Font2"><span class="aa" style="font-family:'SB Font2'">Aa</span><small>Font 2</small></button>
      <button class="${STD_FONTS.includes(st.font) || st.font === 'system' ? 'on' : ''}" data-a="setVal" data-k="font" data-v="system"><span class="aa">Aa</span><small>System</small></button></div>
      <div class="set-row"><span class="lbl">Other fonts</span><select data-ch="set-font"><option value="">Choose…</option>${STD_FONTS.map(f => `<option ${st.font === f ? 'selected' : ''} style="font-family:'${f}'">${f}</option>`).join('')}</select></div>
      <p class="small muted" style="margin:4px 0 0">The font is used for English and English-spelt names. Tamil and Hindi names always use a matching Tamil or Hindi font.</p></div>
    <div class="card"><h2 class="h2" style="margin-bottom:6px">Layout</h2>
      <div class="set-row"><span class="lbl">Quantities</span><div class="seg" style="width:210px"><button class="${st.qtyStyle === 'words' ? 'on' : ''}" data-a="setVal" data-k="qtyStyle" data-v="words">Half Kilo</button><button class="${st.qtyStyle === 'units' ? 'on' : ''}" data-a="setVal" data-k="qtyStyle" data-v="units">500 g</button></div></div>
      <div class="set-row"><label class="lbl" for="perpage">Items per page</label><input id="perpage" class="mini-in" type="number" min="1" max="40" inputmode="numeric" data-ch="set-perPage" value="${st.perPage}"></div>
      ${tog('subtotals', 'Page subtotals', 'On bills with more than one page')}</div>
    <button class="btn primary block" data-a="go" data-s="preview" ${hasContent(S.current) ? '' : 'disabled'}>Preview current ${S.current.mode === 'bill' ? 'bill' : S.current.mode === 'note' ? 'note' : 'list'}</button>`;
  },
  backup() {
    return `<div class="card"><h2 class="h2">Full backup</h2><p class="small muted" style="margin:4px 0 10px">Everything: items, pictures, lists, headings and settings. Use it to move to a new phone.</p>
        <div class="grid2"><button class="btn" data-a="exportData" data-k="full">${I.download} Export</button><button class="btn" data-a="importFile">${I.upload} Restore</button></div></div>
      <div class="card"><h2 class="h2">Product list</h2><p class="small muted" style="margin:4px 0 10px">All items with names, rates and pictures. Share it so family gets the same items.</p>
        <div class="grid2"><button class="btn" data-a="exportData" data-k="master">${I.download} Export</button><button class="btn" data-a="importFile">${I.upload} Import</button></div></div>
      <div class="card"><h2 class="h2">Saved lists</h2><p class="small muted" style="margin:4px 0 10px">All saved lists in one file, with the items and pictures they use.</p>
        <button class="btn block" data-a="exportData" data-k="lists">${I.download} Export all lists</button></div>
      <div class="card"><h2 class="h2">Storage</h2><p class="small muted" id="storeInfo" style="margin:4px 0 10px">Checking…</p>
        <button class="btn danger block" data-a="resetApp">Reset app</button></div>`;
  }
};
function tog(k, label, hint) {
  return `<div class="set-row"><span><span class="lbl">${label}</span>${hint ? `<br><span class="hint">${hint}</span>` : ''}</span><label class="toggle"><input type="checkbox" data-ch="tog-${k}" ${S.settings[k] ? 'checked' : ''} aria-label="${label}"><i></i></label></div>`;
}
function prodRows(items) {
  if (!items.length) return '<p class="small muted">No items.</p>';
  const lang = langOf();
  return items.slice(0, 400).map(p => `<button class="prod" data-a="editProduct" data-id="${esc(p.id)}">${pic(p)}<span style="flex:1;min-width:0"><b>${esc(pName(p, lang))}</b>${p.fav ? ' <span style="color:var(--accent)">★</span>' : ''}<br><span class="small muted">${esc(altNames(p, lang) || 'English name only')}</span></span>${p.check === 'hi' ? '<span class="rv">Check Hindi</span>' : !p.builtin ? '<span class="rv">My item</span>' : ''}</button>`).join('');
}
function titleHTML(h) {
  const t = esc(h.title || '');
  if (h.titleStyle !== 'multi') return `<span style="color:${esc(h.titleColor || '#1f4fa8')}">${t}</span>`;
  let i = 0; return [...(h.title || '')].map(ch => ch.trim() ? `<span style="color:${SBExport.MULTI[i++ % SBExport.MULTI.length]}">${esc(ch)}</span>` : ch).join('');
}

/* ---------- layers: sheets and dialogs ---------- */
function openLayer(html, { cls = 'sheet', onClose, dlg = false } = {}) {
  const bg = document.createElement('div');
  bg.className = dlg ? 'dlg-bg' : 'ov-bg';
  bg.innerHTML = `<div class="${dlg ? 'dlg' : cls}" role="dialog" aria-modal="true">${dlg ? '' : '<div class="grab"></div>'}${html}</div>`;
  $('#layer').appendChild(bg);
  const L = { el: bg, onClose }; layers.push(L);
  history.pushState({ d: depth() }, '');
  bg.addEventListener('click', e => { if (e.target === bg && !dlg) closeLayer(); });
  setTimeout(() => { const f = bg.querySelector('[autofocus]'); if (f) f.focus(); }, 60);
  return L;
}
function closeLayer() { if (layers.length) history.back(); }
function dropLayer() {
  const L = layers.pop(); if (!L) return;
  L.el.remove(); if (L.onClose) L.onClose();
}
function dialog({ title, msg = '', ok = 'OK', cancel = 'Cancel', danger = false, input = null, extra = null }) {
  return new Promise(res => {
    let result = null;
    const html = `<h3>${esc(title)}</h3>${msg ? `<p>${esc(msg)}</p>` : ''}${input ? `<input class="input" id="dlgIn" value="${esc(input.value || '')}" placeholder="${esc(input.placeholder || '')}" maxlength="${input.max || 80}" autofocus>` : ''}
      <div class="btns">${cancel ? `<button class="btn sm" data-r="cancel">${esc(cancel)}</button>` : ''}${extra ? `<button class="btn sm" data-r="extra">${esc(extra)}</button>` : ''}<button class="btn sm ${danger ? 'danger' : 'primary'}" data-r="ok">${esc(ok)}</button></div>`;
    const L = openLayer(html, { dlg: true, onClose: () => res(result) });
    L.el.addEventListener('click', e => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      const r = b.dataset.r;
      result = r === 'ok' ? (input ? ($('#dlgIn', L.el).value.trim()) : true) : r === 'extra' ? 'extra' : null;
      closeLayer();
    });
    if (input) L.el.addEventListener('keydown', e => { if (e.key === 'Enter') { result = $('#dlgIn', L.el).value.trim(); closeLayer(); } });
  });
}
let toastT = 0;
function toast(msg) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2400);
}
function menuSheet(title, items) {
  return new Promise(res => {
    let pick = null;
    const L = openLayer(`<h3>${esc(title)}</h3><div style="display:flex;flex-direction:column;gap:8px">${items.map((it, i) => `<button class="btn block ${it.danger ? 'danger' : ''}" style="justify-content:flex-start" data-m="${i}">${esc(it.label)}</button>`).join('')}</div>`, { onClose: () => res(pick) });
    L.el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; pick = items[+b.dataset.m].v; closeLayer(); });
  });
}

/* ---------- navigation ---------- */
function go(screen) {
  if (ui.screen === screen) return;
  ui.stack.push(ui.screen); ui.screen = screen;
  history.pushState({ d: depth() }, '');
  render(); window.scrollTo(0, 0);
}
function tab(t) {
  if (layers.length) return;
  if (ui.screen === t && !ui.stack.length) { render(); window.scrollTo(0, 0); return; }
  if (depth() > 0) { ui.pending = t; history.go(-depth()); return; }
  if (t !== 'home') { ui.stack = ['home']; ui.screen = t; history.pushState({ d: 1 }, ''); } else ui.screen = 'home';
  if (ui.next) { const n = ui.next; ui.next = null; ui.stack.push(ui.screen); ui.screen = n; history.pushState({ d: depth() }, ''); }
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', e => {
  const target = (e.state && e.state.d) || 0;
  let screenChanged = false;
  while (depth() > target) {
    if (layers.length) dropLayer();
    else { ui.screen = ui.stack.pop() || 'home'; screenChanged = true; }
  }
  if (ui.pending) {
    const t = ui.pending; ui.pending = null; ui.stack = [];
    if (t !== 'home') { ui.stack = ['home']; ui.screen = t; history.pushState({ d: 1 }, ''); } else ui.screen = 'home';
    screenChanged = true;
    if (ui.next) { const n = ui.next; ui.next = null; ui.stack.push(ui.screen); ui.screen = n; history.pushState({ d: depth() }, ''); }
  }
  if (screenChanged) { render(); window.scrollTo(0, 0); }
});

/* ---------- list operations ---------- */
function touch() { S.current.updatedAt = now(); S.current.dirty = true; persist(); }
async function confirmLeaveCurrent() {
  const c = S.current;
  if (!hasContent(c) || (c.saved && !c.dirty)) return true;
  const what = isNote(c) ? `${noteLines(c)} line${noteLines(c) === 1 ? '' : 's'}` : `${c.rows.length} item${c.rows.length > 1 ? 's' : ''}`;
  const r = await dialog({ title: c.saved ? 'Save changes first?' : `Save this ${isNote(c) ? 'note' : 'list'} first?`, msg: `“${c.name}” has ${what}${c.saved ? ' with unsaved changes' : ' and is not saved'}.`, ok: 'Save', extra: "Don't save", cancel: 'Cancel' });
  if (r === null) return false;
  if (r === true) return await saveCurrent();
  return true;
}
async function saveCurrent(asNew) {
  const c = S.current;
  if (!c.saved || asNew) {
    const name = await dialog({ title: asNew ? 'Save as a new ' + (isNote(c) ? 'note' : 'list') : 'Save ' + (isNote(c) ? 'note' : 'list'), input: { value: ['New list', 'New bill', 'New note'].includes(c.name) ? (isNote(c) ? noteOpts(c).title : '') : (asNew ? c.name + ' (copy)' : c.name), placeholder: 'e.g. Weekly veggies' }, ok: 'Save' });
    if (!name) return false;
    if (asNew) { c.id = uid('l'); c.createdAt = now(); c.template = false; }
    c.name = name.slice(0, 80);
  }
  c.saved = true; c.dirty = false; c.updatedAt = now();
  const copy = clone(c);
  const i = S.lists.findIndex(l => l.id === c.id);
  if (i >= 0) S.lists[i] = copy; else S.lists.push(copy);
  persist(); toast('Saved “' + c.name + '”'); refreshKeepScroll();
  return true;
}
async function openSavedList(id, asCopy) {
  const l = S.lists.find(x => x.id === id); if (!l) return;
  if (!(await confirmLeaveCurrent())) return;
  const c = clone(l);
  if (asCopy) { c.id = uid('l'); c.name = l.name; c.saved = false; c.template = false; c.createdAt = now(); c.rows.forEach(r => r.done = false); }
  c.dirty = false; S.current = c; persist();
  tab('basket');
}
/* picking items while a note is open starts a new shopping list */
async function ensureItemList() {
  if (!isNote(S.current)) return true;
  if (!(await confirmLeaveCurrent())) return false;
  S.current = newList('shop'); persist(); renderNav();
  return true;
}
function upsertRow(pid, data, index) {
  const rows = S.current.rows;
  if (index != null && rows[index]) Object.assign(rows[index], data);
  else {
    const at = rows.findIndex(r => r.pid === pid);
    if (at >= 0) Object.assign(rows[at], data); else rows.push(Object.assign({ pid, done: false }, data));
  }
  if (S.settings.priceMemory && data.rate != null) { const p = prod(pid); if (p) { p.rate = data.rate; p.rateUnit = data.rateUnit; } }
  touch();
}

/* ---------- quantity sheet ---------- */
function openQty(pid, index) {
  const p = prod(pid); if (!p) return;
  const L0 = S.current, bill = L0.mode === 'bill';
  if (index == null) { const at = L0.rows.findIndex(r => r.pid === pid); if (at >= 0) index = at; }
  const existing = index != null ? L0.rows[index] : null;
  const unit0 = existing ? existing.unit : (p.unit || S.settings.defaultUnit);
  const w = existing ? clone(existing) : { qty: unit0 === 'kg' ? 1 : unit0 === 'g' ? 500 : 1, unit: unit0, rate: p.rate ?? null, rateUnit: p.rate != null ? (p.rateUnit || defRateUnit(unit0)) : defRateUnit(unit0), amt: null, override: '' };
  if (!isMass(w.unit) && w.rateUnit === 'kg' && w.rate != null && p.rate != null && !existing) { /* memory was per kg, keep */ }
  const showPrice = bill || S.settings.shopPrices;
  let L;
  const lang = langOf();
  const namesLine = [...new Set(['ta', 'tanglish', 'hi', 'hinglish', 'te', 'ml', 'en'].map(k => p.names[k]).filter(v => v && v !== pName(p, lang)))].slice(0, 4);
  const html = () => {
    const a = amountOf(w);
    const rateUnits = isMass(w.unit) ? ['kg'] : [w.unit];
    const qty = w.unit === 'g' ? Math.round(w.qty) : trimNum(w.qty);
    return `<div class="row"><span class="pic" style="width:74px;height:74px;border-radius:18px">${`<img src="${esc(art(p))}" alt="">`}</span>
        <div style="flex:1;min-width:0"><h3>${esc(pName(p, lang))}</h3><div class="small muted">${esc(namesLine.join(' · '))}</div></div>
        <button class="ibtn ${p.fav ? 'gold' : ''}" data-q="fav" aria-label="${p.fav ? 'Remove from favourites' : 'Add to favourites'}" aria-pressed="${p.fav}">${p.fav ? I.star : I.starO}</button></div>
      <div class="qbig"><button data-q="minus" aria-label="Less">−</button><input id="qIn" inputmode="decimal" value="${qty}" aria-label="Quantity in ${w.unit}"><span class="u">${esc(w.unit)}</span><button class="plus" data-q="plus" aria-label="More">+</button></div>
      ${isMass(w.unit) ? `<div class="qchips">${QUICK_G.map(g => `<button data-q="quick" data-g="${g}" class="${grams(w) === g ? 'on' : ''}">${g < 1000 ? g + ' g' : g / 1000 + ' kg'}</button>`).join('')}</div>` : ''}
      <div class="uchips">${[...UNITS, ...(UNITS.includes(w.unit) ? [] : [w.unit])].map(u => `<button data-q="unit" data-u="${esc(u)}" class="${w.unit === u ? 'on' : ''}">${esc(u)}</button>`).join('')}<button data-q="customUnit" style="border-style:dashed">+ custom</button></div>
      ${showPrice ? `<div class="grid2"><label class="field"><span>Rate ${bill ? '' : '(optional)'}</span><span class="row" style="gap:6px"><input id="rIn" class="input" inputmode="decimal" placeholder="₹" value="${w.rate != null ? w.rate / 100 : ''}" style="flex:1"><span class="small muted" style="white-space:nowrap">/ ${esc(rateUnits[0])}</span></span></label>
        <label class="field"><span>Amount ${w.amt != null ? '(typed)' : ''}</span><input id="aIn" class="input" inputmode="decimal" placeholder="${a != null && w.amt == null ? esc(money(a)) : '₹'}" value="${w.amt != null ? w.amt / 100 : ''}" style="font-weight:800;color:var(--green)"></label></div>
        ${unitMismatch(w) ? `<div class="small" style="color:var(--red)">The rate is per ${esc(w.rateUnit)} but the quantity is in ${esc(w.unit)}. Type the amount, or change the unit.</div>` : `<div class="amountbox">${a != null ? esc(money(a)) : '₹ —'}<span class="small" style="margin-left:auto;font-weight:600;color:var(--dim)">${a != null && w.amt == null ? esc(qtyUnits(w)) + ' × ' + esc(rateLabel(w)) : w.amt != null ? 'Amount typed by you' : 'Type a rate or amount'}</span></div>`}` : ''}
 ${L0.pro ? `<div class="set-row" style="min-height:48px"><span><span class="lbl" style="font-weight:700">★ Must buy</span><br><span class="hint">Printed with a star in the must-buy colour</span></span><label class="toggle"><input type="checkbox" id="mIn" ${w.must ? 'checked' : ''} aria-label="Must buy"><i></i></label></div>
      <div><div class="cap" style="margin-bottom:6px">Group</div><div class="uchips"><button data-q="grp" data-g="" class="${!w.group ? 'on' : ''}">None</button>${S.groups.map(g => `<button data-q="grp" data-g="${esc(g.id)}" class="${w.group === g.id ? 'on' : ''}" style="${w.group === g.id ? '' : 'border-color:' + (INK_COLORS[g.ink] || '#888') + ';color:' + (INK_COLORS[g.ink] || 'inherit')}">${esc(g.name)}</button>`).join('')}<button data-q="newGrp" style="border-style:dashed">+ New group</button></div></div>` : ''}
      <label class="field"><span>Show as (this list only)</span><input id="oIn" class="input" maxlength="60" value="${esc(w.override || '')}" placeholder="e.g. ${esc(p.names.c1 || 'Nattu ' + (p.names.tanglish || p.names.en))}"></label>
      <div class="row" style="padding-top:2px">${existing ? `<button class="btn danger" data-q="remove">Remove</button>` : `<button class="btn" data-q="cancel">Cancel</button>`}<button class="btn primary" style="flex:1" data-q="ok">${existing ? 'Update' : 'Add to basket'}</button></div>`;
  };
  const readInputs = () => {
    const q = $('#qIn', L.el); if (q) { const v = parseQty(q.value); if (!isNaN(v)) w.qty = w.unit === 'g' ? Math.round(v) : v; }
    const r = $('#rIn', L.el); if (r) { const v = parseMoney(r.value); w.rate = v === null ? null : isNaN(v) ? w.rate : v; w.rateUnit = defRateUnit(w.unit); }
    const a = $('#aIn', L.el); if (a) { const v = parseMoney(a.value); w.amt = v === null ? null : isNaN(v) ? w.amt : v; }
    const o = $('#oIn', L.el); if (o) w.override = o.value.trim().slice(0, 60);
    const mi = $('#mIn', L.el); if (mi) w.must = mi.checked;
  };
  const redraw = () => { const y = L.el.firstElementChild.scrollTop; L.el.firstElementChild.innerHTML = '<div class="grab"></div>' + html(); L.el.firstElementChild.scrollTop = y; };
  L = openLayer(html());
  L.el.addEventListener('input', e => {
    if (e.target.id === 'qIn' || e.target.id === 'rIn' || e.target.id === 'aIn') {
      readInputs();
      const box = $('.amountbox', L.el), a = amountOf(w);
      if (box) box.firstChild.textContent = a != null ? money(a) : '₹ —';
    }
  });
  L.el.addEventListener('change', e => { if (['qIn', 'rIn', 'aIn'].includes(e.target.id)) { readInputs(); redraw(); } });
  L.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    readInputs();
    const k = b.dataset.q;
    if (k === 'fav') { p.fav = !p.fav; persist(); redraw(); return; }
    if (k === 'grp') { w.group = b.dataset.g || null; redraw(); return; }
    if (k === 'newGrp') { const g = await newGroup(); if (g) { w.group = g.id; redraw(); } return; }
    if (k === 'minus' || k === 'plus') {
      const step = w.unit === 'kg' ? 0.25 : w.unit === 'g' ? 50 : 1;
      let v = w.qty + (k === 'plus' ? step : -step);
      if (w.unit === 'kg') v = Math.round(v * 1000) / 1000;
      if (v > 0) w.qty = v; redraw(); return;
    }
    if (k === 'quick') { const g = +b.dataset.g; if (g < 1000) { w.unit = 'g'; w.qty = g; } else { w.unit = 'kg'; w.qty = g / 1000; } w.rateUnit = 'kg'; redraw(); return; }
    if (k === 'unit') {
      const u = b.dataset.u;
      if (w.unit === 'kg' && u === 'g') w.qty = Math.round(w.qty * 1000);
      else if (w.unit === 'g' && u === 'kg') w.qty = w.qty / 1000;
      else if (isMass(w.unit) !== isMass(u)) w.qty = 1;
      w.unit = u; w.rateUnit = defRateUnit(u);
      if (w.rate != null && p.rate != null && p.rateUnit !== w.rateUnit) w.rate = null;
      redraw(); return;
    }
    if (k === 'customUnit') {
      const u = await dialog({ title: 'Custom unit', input: { placeholder: 'e.g. basket, box, heap', max: 16 }, ok: 'Use' });
      if (u) { if (isMass(w.unit)) w.qty = 1; w.unit = u.toLowerCase().slice(0, 16); w.rateUnit = w.unit; redraw(); }
      return;
    }
    if (k === 'cancel') { closeLayer(); return; }
    if (k === 'remove') { S.current.rows.splice(index, 1); touch(); closeLayer(); refreshKeepScroll(); toast('Removed ' + pName(p, lang)); return; }
    if (k === 'ok') {
      const qv = parseQty($('#qIn', L.el).value);
      if (isNaN(qv)) { toast('Enter a quantity more than 0'); return; }
      if ($('#rIn', L.el) && isNaN(parseMoney($('#rIn', L.el).value))) { toast('Rate must be a number'); return; }
      if ($('#aIn', L.el) && isNaN(parseMoney($('#aIn', L.el).value))) { toast('Amount must be a number'); return; }
      w.qty = w.unit === 'g' ? Math.round(qv) : qv;
      if (w.unit === 'kg' && w.qty >= 50 && Number.isInteger(w.qty)) { w.unit = 'g'; toast(`Taken as ${w.qty} g`); }
      upsertRow(pid, { qty: w.qty, unit: w.unit, rate: w.rate, rateUnit: w.rateUnit, amt: w.amt, override: w.override, must: !!w.must, group: w.group || null }, index);
      closeLayer(); refreshKeepScroll(); if (!existing) toast('Added ' + pName(p, lang));
    }
  });
}

/* ---------- Pro mode groups ---------- */
async function newGroup() {
  const name = await dialog({ title: 'New group', msg: 'For example Sambar, Guests, Weekly, Festival.', input: { placeholder: 'Group name', max: 30 }, ok: 'Add' });
  if (!name) return null;
  const used = S.groups.map(g => g.ink), auto = ['royal', 'red', 'green', 'violet', 'maroon', 'black', 'blue']; const free = auto.find(k => !used.includes(k)) || auto[S.groups.length % auto.length];
  const g = { id: uid('g'), name: name.slice(0, 30), ink: free }; S.groups.push(g); persist(); return g;
}
function manageGroups() {
  let L;
  const html = () => `<h3>My groups</h3><p class="small muted" style="margin:0">Groups appear as headings on Pro lists, in this order. Each group's items print in its pen colour.</p>
    ${S.groups.length ? S.groups.map((g, i) => `<div class="card" style="display:flex;flex-direction:column;gap:8px;padding:10px 12px">
      <div class="row"><input class="input" data-gname="${esc(g.id)}" value="${esc(g.name)}" maxlength="30" style="flex:1;color:${INK_COLORS[g.ink]};font-weight:700" aria-label="Group name">
        <button class="ibtn" data-g="up" data-id="${esc(g.id)}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button class="ibtn" data-g="down" data-id="${esc(g.id)}" aria-label="Move down" ${i < S.groups.length - 1 ? '' : 'disabled'}>↓</button><button class="ibtn" data-g="del" data-id="${esc(g.id)}" aria-label="Delete group" style="color:var(--red)">✕</button></div>
      <div class="swatches">${INK_LIST.map(([v, l]) => `<button class="sw ${g.ink === v ? 'on' : ''}" data-g="ink" data-id="${esc(g.id)}" data-v="${v}" style="background:${INK_COLORS[v]};color:#fff;min-width:0;height:34px" aria-label="${l}">${g.ink === v ? '✓' : ''}</button>`).join('')}</div></div>`).join('') : '<p class="small muted">No groups yet.</p>'}
    <div class="row"><button class="btn" data-g="add">${I.plus} New group</button><button class="btn primary" style="flex:1" data-g="close">Done</button></div>`;
  const redraw = () => { const box = L.el.firstElementChild; const y = box.scrollTop; box.innerHTML = '<div class="grab"></div>' + html(); box.scrollTop = y; };
  L = openLayer(html(), { onClose: () => refreshKeepScroll() });
  L.el.addEventListener('change', e => { const id = e.target.dataset.gname; if (!id) return; const g = groupById(id); const v = e.target.value.trim().slice(0, 30); if (g && v) { g.name = v; persist(); } });
  L.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-g]'); if (!b) return;
    const k = b.dataset.g, g = groupById(b.dataset.id), i = S.groups.indexOf(g);
    if (k === 'close') { closeLayer(); return; }
    if (k === 'add') { if (await newGroup()) redraw(); return; }
    if (k === 'ink' && g) { g.ink = b.dataset.v; persist(); redraw(); return; }
    if ((k === 'up' && i > 0) || (k === 'down' && i < S.groups.length - 1)) { const j = k === 'up' ? i - 1 : i + 1; [S.groups[i], S.groups[j]] = [S.groups[j], S.groups[i]]; persist(); redraw(); return; }
    if (k === 'del' && g) {
      if (!(await dialog({ title: `Delete “${g.name}”?`, msg: 'Items in this group move to “Others”. Nothing else is deleted.', ok: 'Delete', danger: true }))) return;
      S.groups = S.groups.filter(x => x !== g);
      [S.current, ...S.lists].forEach(l => (l.rows || []).forEach(r => { if (r.group === g.id) r.group = null; }));
      persist(); redraw();
    }
  });
}

/* ---------- product editor ---------- */
function editProduct(id) {
  const orig = id ? prod(id) : null;
  const p = orig ? clone(orig) : { id: uid('sb-u'), cat: 0, names: { en: '' }, aliases: [], unit: S.settings.defaultUnit, rate: null, rateUnit: defRateUnit(S.settings.defaultUnit), fav: false, img: '', builtin: false };
  let L;
  const html = () => `<div class="row"><span class="pic" style="width:84px;height:84px;border-radius:20px"><img src="${esc(art(p.names.en ? p : Object.assign({}, p, { names: { en: '?' } })))}" alt=""></span>
      <div style="flex:1"><h3>${orig ? 'Edit item' : 'New item'}</h3><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px"><button class="btn sm" data-p="img">${I.upload} ${p.img ? 'Change' : 'Add'} picture</button>${p.img ? `<button class="btn sm" data-p="noimg">Remove</button>` : ''}</div>
      <div class="small muted" style="margin-top:4px">SVG, PNG, JPEG or WebP up to 2 MB</div></div></div>
    <div class="grid2"><label class="field"><span>Category</span><select class="input" data-pf="cat">${S.categories.map((c, i) => `<option value="${i}" ${p.cat === i ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="field"><span>Default unit</span><select class="input" data-pf="unit">${[...new Set([...UNITS, p.unit])].map(u => `<option ${p.unit === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label></div>
    <label class="field"><span>Last rate (₹ per ${esc(defRateUnit(p.unit))})</span><input class="input" data-pf="rate" inputmode="decimal" value="${p.rate != null ? p.rate / 100 : ''}" placeholder="Optional"></label>
    ${S.profiles.map(pr => `<label class="field"><span>${esc(pr.label)}${pr.key === 'en' ? ' (required)' : ''}</span><input class="input" data-nm="${esc(pr.key)}" maxlength="60" value="${esc(p.names[pr.key] || '')}" placeholder="${pr.key === 'en' ? 'English name' : 'Leave empty to show English'}"></label>`).join('')}
    <label class="field"><span>Other search words (comma separated)</span><input class="input" data-pf="aliases" value="${esc((p.aliases || []).join(', '))}" placeholder="e.g. lady finger, vendi"></label>
    ${p.check === 'hi' ? `<div class="small muted">The Hindi name is the nearest common name; please check it.</div>` : ''}
    <div class="row">${orig ? `<button class="btn danger" data-p="del">Delete</button>` : `<button class="btn" data-p="cancel">Cancel</button>`}<button class="btn primary" style="flex:1" data-p="save">Save item</button></div>`;
  const read = () => {
    $$('[data-nm]', L.el).forEach(i => { const v = i.value.trim().slice(0, 60); if (v) p.names[i.dataset.nm] = v; else delete p.names[i.dataset.nm]; });
    p.cat = +$('[data-pf=cat]', L.el).value; p.unit = $('[data-pf=unit]', L.el).value; p.rateUnit = defRateUnit(p.unit);
    const r = parseMoney($('[data-pf=rate]', L.el).value); p.rate = r === null || isNaN(r) ? null : r;
    p.aliases = $('[data-pf=aliases]', L.el).value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 20);
  };
  const redraw = () => { read(); const box = L.el.firstElementChild; const y = box.scrollTop; box.innerHTML = '<div class="grab"></div>' + html(); box.scrollTop = y; };
  L = openLayer(html());
  L.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const k = b.dataset.p;
    if (k === 'img') { const data = await pickImage(); if (data) { p.img = data; ART.delete(p.id); redraw(); } return; }
    if (k === 'noimg') { p.img = ''; ART.delete(p.id); redraw(); return; }
    if (k === 'cancel') { closeLayer(); return; }
    if (k === 'del') {
      const used = S.lists.some(l => l.rows.some(r => r.pid === p.id)) || S.current.rows.some(r => r.pid === p.id);
      const ok = await dialog({ title: 'Delete this item?', msg: used ? 'It is used in saved lists or the basket. Those rows will show “Unknown item”.' : 'You can add it again later.', ok: 'Delete', danger: true });
      if (!ok) return;
      S.products = S.products.filter(x => x.id !== p.id); if (orig.builtin) S.deleted.push(p.id);
      reindex(); persist(); closeLayer(); refreshKeepScroll(); return;
    }
    if (k === 'save') {
      read();
      if (!p.names.en) { toast('English name is required'); return; }
      ART.delete(p.id);
      if (orig && orig.check && orig.names.hi !== p.names.hi) p.check = '';
      if (orig) Object.assign(orig, p); else S.products.push(p);
      reindex(); persist(); closeLayer(); refreshKeepScroll(); toast('Saved ' + p.names.en);
    }
  });
}

/* ---------- heading editor ---------- */
function editHeader(id) {
  const orig = S.headers.find(h => h.id === id);
  const h = orig ? clone(orig) : Object.assign(defaultHeader(), { id: uid('h'), name: 'Heading ' + (S.headers.length + 1), title: 'My Shopping List' });
  let L;
  const html = () => `<h3>${orig ? 'Edit heading' : 'New heading'}</h3>
    <label class="field"><span>Name of this heading (only you see this)</span><input class="input" data-h="name" maxlength="40" value="${esc(h.name)}"></label>
    <label class="field"><span>Title (big, first line)</span><input class="input" data-h="title" maxlength="60" value="${esc(h.title)}" placeholder="e.g. Sabzi & Fruit List"></label>
    <label class="field"><span>More lines (anything — name, address, phone)</span><textarea class="input" data-h="details" maxlength="400" placeholder="Priya&#10;Tambaram, Chennai&#10;Phone: 9XXXXXXXXX">${esc(h.details)}</textarea></label>
    <label class="field"><span>Footer (optional, last line)</span><input class="input" data-h="footer" maxlength="80" value="${esc(h.footer)}" placeholder="e.g. Please deliver before 10 am"></label>
    <div class="set-row"><span class="lbl">Title colour</span><div class="seg" style="width:200px"><button class="${h.titleStyle === 'multi' ? 'on' : ''}" data-hb="multi">Colourful</button><button class="${h.titleStyle !== 'multi' ? 'on' : ''}" data-hb="single">One colour</button></div></div>
    ${h.titleStyle !== 'multi' ? `<div class="set-row"><label class="lbl" for="hcol">Colour</label><input id="hcol" type="color" data-h="titleColor" value="${esc(h.titleColor || '#1f4fa8')}" style="width:60px;height:40px;border:0;background:none"></div>` : ''}
    <div class="set-row"><span class="lbl">Alignment</span><div class="seg" style="width:180px"><button class="${h.align === 'left' ? 'on' : ''}" data-ha="left">Left</button><button class="${h.align !== 'left' ? 'on' : ''}" data-ha="center">Centre</button></div></div>
    <div class="set-row"><span class="lbl">Show date</span><label class="toggle"><input type="checkbox" data-h="showDate" ${h.showDate ? 'checked' : ''} aria-label="Show date"><i></i></label></div>
    <div class="set-row"><span><span class="lbl">Logo</span><br><span class="hint">Small picture next to the title</span></span><span class="row">${h.logo ? `<img src="${esc(h.logo)}" alt="" style="width:40px;height:40px;object-fit:contain">` : ''}<button class="btn sm" data-hx="logo">${h.logo ? 'Change' : 'Add'}</button>${h.logo ? `<button class="btn sm" data-hx="nologo">Remove</button>` : ''}</span></div>
    <div class="row">${orig && S.headers.length > 1 ? `<button class="btn danger" data-hx="del">Delete</button>` : `<button class="btn" data-hx="cancel">Cancel</button>`}<button class="btn primary" style="flex:1" data-hx="save">Save heading</button></div>`;
  const read = () => { $$('[data-h]', L.el).forEach(i => { h[i.dataset.h] = i.type === 'checkbox' ? i.checked : i.value; }); };
  const redraw = () => { read(); const box = L.el.firstElementChild; const y = box.scrollTop; box.innerHTML = '<div class="grab"></div>' + html(); box.scrollTop = y; };
  L = openLayer(html());
  L.el.addEventListener('click', async e => {
    const t = e.target.closest('[data-hb],[data-ha],[data-hx]'); if (!t) return;
    if (t.dataset.hb) { h.titleStyle = t.dataset.hb; redraw(); return; }
    if (t.dataset.ha) { h.align = t.dataset.ha; redraw(); return; }
    const k = t.dataset.hx;
    if (k === 'logo') { const d = await pickImage(); if (d) { h.logo = d; redraw(); } return; }
    if (k === 'nologo') { h.logo = ''; redraw(); return; }
    if (k === 'cancel') { closeLayer(); return; }
    if (k === 'del') { if (!(await dialog({ title: 'Delete this heading?', ok: 'Delete', danger: true }))) return; S.headers = S.headers.filter(x => x.id !== h.id); if (S.settings.headerId === h.id) S.settings.headerId = S.headers[0].id; persist(); closeLayer(); refreshKeepScroll(); return; }
    if (k === 'save') { read(); h.title = h.title.trim(); if (orig) Object.assign(orig, h); else S.headers.push(h); persist(); closeLayer(); refreshKeepScroll(); toast('Heading saved'); }
  });
}

/* ---------- images: pick, validate, sanitise ---------- */
function sanitizeSVG(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return null;
  doc.querySelectorAll('script,foreignObject,iframe,object,embed,audio,video,animate,set,animateMotion,animateTransform,handler,listener').forEach(n => n.remove());
  doc.querySelectorAll('*').forEach(el => {
    for (const a of [...el.attributes]) {
      const n = a.name.toLowerCase(), v = a.value.trim().toLowerCase();
      if (n.startsWith('on')) el.removeAttribute(a.name);
      else if ((n === 'href' || n === 'xlink:href' || n === 'src') && !(v.startsWith('#') || v.startsWith('data:image/png') || v.startsWith('data:image/jpeg') || v.startsWith('data:image/webp'))) el.removeAttribute(a.name);
      else if (n === 'style' && /url\(|expression|javascript:/i.test(v)) el.removeAttribute(a.name);
    }
  });
  doc.querySelectorAll('style').forEach(s => { if (/@import|url\(|javascript:/i.test(s.textContent)) s.remove(); });
  if (!root.getAttribute('viewBox') && root.getAttribute('width') && root.getAttribute('height')) root.setAttribute('viewBox', `0 0 ${parseFloat(root.getAttribute('width'))} ${parseFloat(root.getAttribute('height'))}`);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(root));
}
function loadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('bad image')); im.src = src; }); }
async function rasterToData(blobUrl) {
  const im = await loadImg(blobUrl);
  const max = 320, sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * sc)); c.height = Math.max(1, Math.round(im.naturalHeight * sc));
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  const webp = c.toDataURL('image/webp', .86);
  return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/png');
}
function pickFile(accept) {
  return new Promise(res => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept;
    inp.onchange = () => res(inp.files && inp.files[0] || null);
    inp.click();
  });
}
async function pickImage() {
  const f = await pickFile('image/svg+xml,image/png,image/jpeg,image/webp,.svg');
  if (!f) return null;
  if (f.size > 2 * 1024 * 1024) { await dialog({ title: 'Picture too large', msg: 'Please choose a picture under 2 MB.', cancel: null }); return null; }
  try {
    if (f.type === 'image/svg+xml' || /\.svg$/i.test(f.name)) {
      const d = sanitizeSVG(await f.text()); if (!d) throw new Error('svg');
      await loadImg(d); return d;
    }
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error('type');
    const url = URL.createObjectURL(f);
    try { return await rasterToData(url); } finally { URL.revokeObjectURL(url); }
  } catch {
    await dialog({ title: 'Could not use this picture', msg: 'Use an SVG, PNG, JPEG or WebP picture.', cancel: null }); return null;
  }
}
/* validate image data that arrives inside imported files */
function cleanImageData(d) {
  if (typeof d !== 'string' || !d) return '';
  if (d.length > 3 * 1024 * 1024) return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d)) return d;
  if (d.startsWith('data:image/svg+xml')) {
    try {
      const comma = d.indexOf(','); const meta = d.slice(0, comma); const body = d.slice(comma + 1);
      const text = /;base64/.test(meta) ? decodeURIComponent(escape(atob(body))) : decodeURIComponent(body);
      return sanitizeSVG(text) || '';
    } catch { return ''; }
  }
  return '';
}

/* ---------- files: download / share / import ---------- */
function download(blob, name) {
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
async function shareOrDownload(files, title) {
  if (navigator.canShare && navigator.share) {
    try { if (navigator.canShare({ files })) { await navigator.share({ files, title }); return 'shared'; } }
    catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
  }
  for (const f of files) download(f, f.name);
  return 'downloaded';
}
const slug = s => String(s || 'list').replace(/[^A-Za-z0-9஀-௿ऀ-ॿఀ-౿ഀ-ൿ]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'list';
const stamp = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };
function envelope(type, data) { return { app: 'SmartBasket', type, version: 2, appVersion: APP_VERSION, exportedAt: now(), data }; }
function productsFor(lists) { const ids = new Set(); lists.forEach(l => l.rows.forEach(r => ids.add(r.pid))); return S.products.filter(p => ids.has(p.id)); }
function listPayload(list) {
  const l = clone(list); delete l.dirty;
  const usedProfiles = S.profiles.filter(p => !p.builtin);
  const h = S.headers.find(x => x.id === (l.headerId || S.settings.headerId));
  const groups = S.groups.filter(g => (l.rows || []).some(r => r.group === g.id));
  return envelope('list', { list: l, products: clone(productsFor([l])), profiles: usedProfiles, header: h ? clone(h) : null, groups: clone(groups) });
}
async function exportData(kind) {
  let env, name;
  if (kind === 'full') { const st = clone(S); env = envelope('full', st); name = `SmartBasket-backup-${stamp()}.json`; }
  else if (kind === 'master') { env = envelope('master', { products: clone(S.products), categories: S.categories, profiles: S.profiles }); name = `SmartBasket-products-${stamp()}.json`; }
  else { env = envelope('lists', { lists: clone(S.lists), products: clone(productsFor(S.lists)), profiles: S.profiles.filter(p => !p.builtin) }); name = `SmartBasket-lists-${stamp()}.json`; }
  const file = new File([JSON.stringify(env)], name, { type: 'application/json' });
  download(file, name); toast('Saved ' + name);
}
async function shareListJson(list) {
  const name = `SmartBasket-${slug(list.name)}.json`;
  const file = new File([JSON.stringify(listPayload(list))], name, { type: 'application/json' });
  const r = await shareOrDownload([file], list.name);
  if (r !== 'cancelled') toast(r === 'shared' ? 'List shared' : 'List file downloaded');
}
async function importFile() {
  const f = await pickFile('application/json,.json');
  if (!f) return;
  if (f.size > 60 * 1024 * 1024) { dialog({ title: 'File too large', msg: 'This file is over 60 MB.', cancel: null }); return; }
  let env;
  try { env = JSON.parse(await f.text()); } catch { dialog({ title: 'Not a Smart Basket file', msg: 'The file could not be read as JSON.', cancel: null }); return; }
  try { await handleImport(env); } catch (e) { console.error(e); dialog({ title: 'Import failed', msg: 'Nothing was changed. ' + (e.message || ''), cancel: null }); }
}
function cleanProduct(p) {
  if (!p || typeof p !== 'object' || !p.names || typeof p.names !== 'object') return null;
  const names = {};
  for (const [k, v] of Object.entries(p.names)) if (typeof v === 'string' && v.trim() && /^[A-Za-z0-9_-]{1,24}$/.test(k)) names[k] = v.trim().slice(0, 60);
  if (!names.en) return null;
  const unit = typeof p.unit === 'string' && p.unit.trim() ? p.unit.trim().slice(0, 16) : 'kg';
  const rate = Number.isFinite(p.rate) && p.rate >= 0 && p.rate <= 1e9 ? Math.round(p.rate) : null;
  return { id: String(p.id || uid('sb-u')).slice(0, 40), cat: Number.isInteger(p.cat) && p.cat >= 0 && p.cat < S.categories.length ? p.cat : 0, names, aliases: Array.isArray(p.aliases) ? p.aliases.filter(a => typeof a === 'string').map(a => a.slice(0, 40)).slice(0, 20) : [], unit, rate, rateUnit: defRateUnit(unit), fav: !!p.fav, img: cleanImageData(p.img), builtin: !!p.builtin, review: typeof p.review === 'string' ? p.review.slice(0, 60) : '', note: typeof p.note === 'string' ? p.note.slice(0, 200) : '' };
}
function cleanRow(r) {
  if (!r || typeof r !== 'object') return null;
  const qty = Number(r.qty); if (!Number.isFinite(qty) || qty <= 0 || qty > 100000) return null;
  const unit = typeof r.unit === 'string' && r.unit.trim() ? r.unit.trim().slice(0, 16) : 'kg';
  const num = v => Number.isFinite(v) && v >= 0 && v <= 1e9 ? Math.round(v) : null;
  return { pid: String(r.pid || ''), qty, unit, rate: num(r.rate), rateUnit: typeof r.rateUnit === 'string' ? r.rateUnit.slice(0, 16) : defRateUnit(unit), amt: num(r.amt), override: typeof r.override === 'string' ? r.override.slice(0, 60) : '', done: !!r.done, must: !!r.must, group: typeof r.group === 'string' ? r.group.slice(0, 40) : null };
}
function cleanList(l) {
  if (!l || typeof l !== 'object') return null;
  if (!Array.isArray(l.rows)) { if (l.mode !== 'note') return null; l = Object.assign({}, l, { rows: [] }); }
  const num = v => Number.isFinite(v) && v >= 0 && v <= 1e9 ? Math.round(v) : 0;
  return { id: uid('l'), name: String(l.name || 'Imported list').slice(0, 80), mode: ['bill', 'note'].includes(l.mode) ? l.mode : 'shop', rows: l.rows.map(cleanRow).filter(Boolean), text: typeof l.text === 'string' ? l.text.slice(0, 20000) : '', note: l.mode === 'note' ? noteOpts(l) : undefined, lang: typeof l.lang === 'string' ? l.lang : null, headerId: typeof l.headerId === 'string' ? l.headerId : null, theme: SBExport.THEMES.some(t => t.id === l.theme) ? l.theme : null, ink: SBExport.INKS[l.ink] ? l.ink : null, pro: !!l.pro, discount: num(l.discount), delivery: num(l.delivery), template: !!l.template, saved: true, dirty: false, createdAt: now(), updatedAt: now() };
}
/* merge incoming products; returns id remap (incoming id -> local id) */
function mergeProducts(incoming, { overwrite = false } = {}) {
  const map = new Map(); let added = 0, updated = 0;
  for (const raw of incoming) {
    const p = cleanProduct(raw); if (!p) continue;
    const local = prod(p.id);
    if (!local) { S.products.push(p); PIDX.set(p.id, p); map.set(raw.id, p.id); added++; S.deleted = S.deleted.filter(d => d !== p.id); continue; }
    const same = String(local.names.en).toLowerCase() === String(p.names.en).toLowerCase();
    if (same) {
      map.set(raw.id, local.id);
      if (overwrite) { Object.assign(local, p, { fav: local.fav || p.fav }); ART.delete(local.id); updated++; }
      else {
        let ch = false;
        for (const [k, v] of Object.entries(p.names)) if (!local.names[k]) { local.names[k] = v; ch = true; }
        if (!local.img && p.img) { local.img = p.img; ART.delete(local.id); ch = true; }
        if (ch) updated++;
      }
    } else {
      const byName = S.products.find(x => String(x.names.en).toLowerCase() === String(p.names.en).toLowerCase());
      if (byName) { map.set(raw.id, byName.id); continue; }
      const np = Object.assign(p, { id: uid('sb-u'), builtin: false }); S.products.push(np); PIDX.set(np.id, np); map.set(raw.id, np.id); added++;
    }
  }
  return { map, added, updated };
}
/* groups arriving in a shared list: reuse a local group with the same name, otherwise add it */
function mergeGroups(list) {
  const m = new Map();
  for (const g of Array.isArray(list) ? list : []) {
    if (!g || typeof g.name !== 'string' || !g.name.trim()) continue;
    const name = g.name.trim().slice(0, 30);
    let local = S.groups.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!local) { local = { id: uid('g'), name, ink: INK_COLORS[g.ink] ? g.ink : 'blue' }; S.groups.push(local); }
    m.set(String(g.id), local.id);
  }
  return m;
}
function mergeProfiles(list) {
  for (const pr of list || []) {
    if (!pr || typeof pr.key !== 'string' || !/^[A-Za-z0-9_-]{1,24}$/.test(pr.key)) continue;
    if (!S.profiles.some(p => p.key === pr.key)) S.profiles.push({ key: pr.key, label: String(pr.label || pr.key).slice(0, 30), builtin: false });
  }
}
async function handleImport(env) {
  // legacy prototype backup (raw state with master/basket)
  if (env && Array.isArray(env.master) && !env.app) {
    const ok = await dialog({ title: 'Older Smart Basket backup', msg: `Found ${env.master.length} items and ${(env.history || []).length} saved lists from the earlier test version. Replace everything on this device with it?`, ok: 'Replace', danger: true });
    if (!ok) return; S = normalize(migrateLegacy(env)); reindex(); persist(true); render(); toast('Backup restored'); return;
  }
  if (!env || env.app !== 'SmartBasket' || !env.data) throw new Error('This is not a Smart Basket file.');
  const d = env.data;
  if (env.type === 'list') {
    const l = cleanList(d.list); if (!l) throw new Error('The list inside the file is damaged.');
    const prods = Array.isArray(d.products) ? d.products : [];
    const newCount = prods.filter(p => p && !prod(p.id)).length;
    const ok = await dialog({ title: isNote(l) ? 'Import note?' : 'Import list?', msg: `“${l.name}” — ${isNote(l) ? noteLines(l) + ' lines, note' : l.rows.length + ' items, ' + (l.mode === 'bill' ? 'vendor bill' : 'shopping list')}.${newCount ? `\n${newCount} new item${newCount > 1 ? 's' : ''} will be added to your products.` : ''}\nYour existing lists stay as they are.`, ok: 'Import' });
    if (!ok) return;
    mergeProfiles(d.profiles);
    const { map } = mergeProducts(prods);
    l.rows.forEach(r => { r.pid = map.get(r.pid) || r.pid; });
    const gmap = mergeGroups(d.groups); l.rows.forEach(r => { r.group = r.group ? gmap.get(r.group) || null : null; });
    l.rows = l.rows.filter(r => prod(r.pid));
    if (d.header && d.header.title) {
      const h = Object.assign(defaultHeader(), { name: String(d.header.name || 'Imported').slice(0, 40), title: String(d.header.title).slice(0, 60), details: String(d.header.details || '').slice(0, 400), footer: String(d.header.footer || '').slice(0, 80), showDate: d.header.showDate !== false, align: d.header.align === 'left' ? 'left' : 'center', titleStyle: d.header.titleStyle === 'single' ? 'single' : 'multi', titleColor: /^#[0-9a-f]{6}$/i.test(d.header.titleColor || '') ? d.header.titleColor : '#1f4fa8', logo: cleanImageData(d.header.logo), id: uid('h') });
      const same = S.headers.find(x => x.title === h.title && x.details === h.details);
      if (same) l.headerId = same.id; else { S.headers.push(h); l.headerId = h.id; }
    } else l.headerId = null;
    if (l.lang && !S.profiles.some(p => p.key === l.lang)) l.lang = null;
    S.lists.push(l); persist(); toast('Imported “' + l.name + '”');
    ui.savedTab = 'saved'; if (ui.screen !== 'saved') go('saved'); else render();
    return;
  }
  if (env.type === 'lists') {
    const ls = (d.lists || []).map(cleanList).filter(Boolean);
    const ok = await dialog({ title: 'Import lists?', msg: `${ls.length} saved lists will be added. Your existing lists stay.`, ok: 'Import' });
    if (!ok) return;
    mergeProfiles(d.profiles); const { map } = mergeProducts(d.products || []);
    ls.forEach(l => { l.rows.forEach(r => r.pid = map.get(r.pid) || r.pid); l.rows = l.rows.filter(r => prod(r.pid)); l.headerId = null; S.lists.push(l); });
    persist(); render(); toast(ls.length + ' lists imported'); return;
  }
  if (env.type === 'master') {
    const prods = d.products || [];
    const r = await dialog({ title: 'Import product list?', msg: `${prods.length} items in this file.\nMerge: add new items and fill missing names and pictures.\nReplace: use the file's version of matching items.`, ok: 'Replace matching', extra: 'Merge', cancel: 'Cancel' });
    if (!r) return;
    mergeProfiles(d.profiles);
    const res = mergeProducts(prods, { overwrite: r === true });
    persist(); render(); dialog({ title: 'Products imported', msg: `${res.added} added, ${res.updated} updated.`, cancel: null }); return;
  }
  if (env.type === 'full') {
    const r = await dialog({ title: 'Restore full backup?', msg: `Backup from ${fmtDate(env.exportedAt, true) || 'unknown date'}: ${(d.products || []).length} items, ${(d.lists || []).length} saved lists.\nReplace: this device becomes exactly the backup.\nMerge: add the backup's items and lists to what is here.`, ok: 'Replace all', extra: 'Merge', cancel: 'Cancel', danger: true });
    if (!r) return;
    if (r === true) {
      const st = normalize(d);
      st.products = (d.products || []).map(cleanProduct).filter(Boolean);
      st.lists = (d.lists || []).map(l => { const c = cleanList(l); if (c && l.id) c.id = String(l.id).slice(0, 40); return c; }).filter(Boolean);
      st.headers = (d.headers || []).filter(h => h && h.id).map(h => Object.assign(defaultHeader(), h, { logo: cleanImageData(h.logo) }));
      if (!st.headers.length) st.headers = [defaultHeader()];
      if (d.current) { const c = cleanList(d.current); if (c) { c.id = String(d.current.id || c.id); c.saved = !!d.current.saved; st.current = c; } }
      S = normalize(st); reindex();
    } else {
      mergeProfiles(d.profiles); const { map } = mergeProducts(d.products || []);
      (d.lists || []).map(cleanList).filter(Boolean).forEach(l => { l.rows.forEach(x => x.pid = map.get(x.pid) || x.pid); l.rows = l.rows.filter(x => prod(x.pid)); l.headerId = null; S.lists.push(l); });
      for (const h of d.headers || []) if (h && h.title && !S.headers.some(x => x.title === h.title && x.details === h.details)) S.headers.push(Object.assign(defaultHeader(), h, { id: uid('h'), logo: cleanImageData(h.logo) }));
    }
    persist(true); render(); toast('Backup restored'); return;
  }
  throw new Error('Unknown file type.');
}

/* ---------- preview & export ---------- */
const Preview = {
  canvases: [], token: 0,
  opts() {
    const L = S.current;
    const header = S.headers.find(h => h.id === (L.headerId || S.settings.headerId)) || S.headers[0];
    const lang = langOf();
    const rows = L.rows.map(r => { const p = prod(r.pid); return { must: !!(L.pro && r.must), group: L.pro ? r.group || null : null, name: r.override || pName(p, lang), en: p ? p.names.en : '', img: art(p), qtyText: S.settings.qtyStyle === 'words' ? qtyWords(r) : qtyUnits(r), qty: r.qty, unit: r.unit, rate: r.rate, rateUnit: r.rateUnit || defRateUnit(r.unit), amount: amountOf(r), done: !!r.done }; });
    const t = totals(L);
    const st = S.settings;
    return { pro: !!L.pro && !isNote(L), groups: S.groups.map(g => ({ id: g.id, name: g.name, color: INK_COLORS[g.ink] || INK_COLORS.blue })), must: { ink: INK_COLORS[st.mustInk] || INK_COLORS.red, star: STAR_COLORS[st.starColor] || STAR_COLORS.darkred, key: !!st.mustKey, keyText: st.keyText, top: !!st.mustTop }, rows, text: L.text || '', note: isNote(L) ? noteOpts(L) : null, ink: L.ink || S.settings.billInk, header, mode: L.mode, theme: L.theme || S.settings.billTheme, font: S.settings.font, perPage: perPageOf(L), subtotals: S.settings.subtotals, discount: L.discount || 0, delivery: L.delivery || 0, itemsTotal: t.items, total: t.total, money, date: new Date() };
  },
  async refresh() {
    const my = ++this.token; const box = $('#pages'), st = $('#pvStatus');
    if (!box) return;
    if (!hasContent(S.current)) { st.textContent = isNote(S.current) ? 'Type your note first.' : 'Add items to the basket first.'; box.innerHTML = ''; this.canvases = []; return; }
    try {
      const cs = await SBExport.render(this.opts());
      if (my !== this.token || !$('#pages')) return;
      this.canvases = cs;
      $('#pages').innerHTML = cs.map((c, i) => `<img src="${c.toDataURL('image/jpeg', .82)}" alt="Page ${i + 1} of ${cs.length}">`).join('');
      $('#pvStatus').textContent = cs.length > 1 ? `${cs.length} pages · ${perPageOf(S.current)} ${isNote(S.current) ? 'lines' : 'items'} per page` : '1 page';
    } catch (e) { console.error(e); if ($('#pvStatus')) $('#pvStatus').textContent = 'Could not draw the preview: ' + e.message; }
  },
  async export(fmt) {
    const L = S.current; if (!hasContent(L)) return;
    if (!this.canvases.length) await this.refresh();
    const base = `SmartBasket-${slug(L.name)}-${stamp()}`;
    let files = [];
    if (fmt === 'csv') files = [new File([SBExport.csv(this.opts(), L)], base + '.csv', { type: 'text/csv' })];
    else if (fmt === 'pdf') files = [new File([await SBExport.pdf(this.canvases)], base + '.pdf', { type: 'application/pdf' })];
    else {
      const type = fmt === 'jpeg' ? 'image/jpeg' : 'image/png';
      const ext = fmt === 'jpeg' ? 'jpg' : 'png';
      for (let i = 0; i < this.canvases.length; i++) {
        const blob = await new Promise(r => this.canvases[i].toBlob(r, type, .93));
        files.push(new File([blob], base + (this.canvases.length > 1 ? `-page${i + 1}` : '') + '.' + ext, { type }));
      }
    }
    const res = fmt === 'share' ? await shareOrDownload(files, L.name) : (files.forEach(f => download(f, f.name)), 'downloaded');
    if (res === 'cancelled') return;
    S.history.unshift({ id: uid('hs'), at: now(), list: clone(L) }); S.history = S.history.slice(0, 50); persist();
    toast(res === 'shared' ? 'Shared' : `${files.length} file${files.length > 1 ? 's' : ''} downloaded`);
  }
};

/* ---------- drag to reorder ---------- */
let drag = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-drag]'); if (!h) return;
  const row = h.closest('.brow'); const list = $('#rows'); if (!row || !list) return;
  e.preventDefault();
  drag = { from: +h.dataset.drag, row, list, startY: e.clientY, rows: $$('.brow', list), id: e.pointerId };
  drag.mids = drag.rows.map(r => { const b = r.getBoundingClientRect(); return b.top + b.height / 2; });
  row.classList.add('dragging'); h.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dy = e.clientY - drag.startY; drag.row.style.transform = `translateY(${dy}px)`;
  const y = drag.mids[drag.from] + dy;
  const to = Math.max(0, Math.min(drag.rows.length - 1, drag.mids.filter((m, i) => i !== drag.from && y > m).length));
  drag.to = to;
  const hgt = drag.row.getBoundingClientRect().height;
  drag.rows.forEach((r, i) => { if (i === drag.from) return; let off = 0; if (drag.from < to && i > drag.from && i <= to) off = -hgt; if (drag.from > to && i < drag.from && i >= to) off = hgt; r.style.transform = off ? `translateY(${off}px)` : ''; r.style.transition = 'transform .12s'; });
});
const endDrag = e => {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const { from, to } = drag; drag.rows.forEach(r => { r.style.transform = ''; r.style.transition = ''; }); drag.row.classList.remove('dragging');
  drag = null;
  if (to != null && to !== from) { const rows = S.current.rows; const [m] = rows.splice(from, 1); rows.splice(to, 0, m); touch(); refreshKeepScroll(); }
};
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* ---------- actions ---------- */
const A = {
  back: () => history.back(),
  tab: el => tab(el.dataset.t),
  go: el => go(el.dataset.s),
  theme: () => { S.settings.appTheme = S.settings.appTheme === 'dark' ? 'light' : 'dark'; persist(); refreshKeepScroll(); },
  async newList(el) {
    if (!(await confirmLeaveCurrent())) return;
    const mode = el.dataset.mode;
    const tpls = S.lists.filter(l => l.template && l.mode === mode);
    if (tpls.length) {
      const pick = await menuSheet(mode === 'bill' ? 'New vendor bill' : mode === 'note' ? 'Write a note' : 'New shopping list', [{ label: 'Start empty', v: '' }, ...tpls.map(t => ({ label: 'From template: ' + t.name, v: t.id }))]);
      if (pick === null) return;
      if (pick) { const t = S.lists.find(x => x.id === pick); const c = clone(t); Object.assign(c, { id: uid('l'), saved: false, template: false, dirty: false, createdAt: now(), updatedAt: now() }); c.rows.forEach(r => r.done = false); S.current = c; persist(); tab('basket'); return; }
    }
    S.current = newList(mode); persist(); tab('basket');
  },
  async browse(el) { if (!(await ensureItemList())) return; ui.pickCat = el.dataset.c; ui.pickQ = ''; ui.next = 'picker'; tab('basket'); },
  async pick(el) { if (!(await ensureItemList())) return; openQty(el.dataset.id); },
  pickCat(el) { ui.pickCat = el.dataset.c; ui.pickQ = ''; refreshKeepScroll(); },
  editRow: el => { const r = S.current.rows[+el.dataset.i]; if (r) openQty(r.pid, +el.dataset.i); },
  toggleDone(el) { const r = S.current.rows[+el.dataset.i]; if (!r) return; r.done = !r.done; touch(); refreshKeepScroll(); },
  uncheckAll() { S.current.rows.forEach(r => r.done = false); touch(); refreshKeepScroll(); },
  mode(el) { S.current.mode = el.dataset.m; touch(); refreshKeepScroll(); },
  async pickLang() {
    const k = await menuSheet('Show item names in', S.profiles.map(p => ({ label: p.label + (p.key === langOf() ? '  ✓' : ''), v: p.key })));
    if (k) { S.current.lang = k; touch(); refreshKeepScroll(); }
  },
  async renameList() {
    const n = await dialog({ title: 'List name', input: { value: S.current.name, placeholder: 'e.g. Weekly veggies' }, ok: 'Save' });
    if (n) { S.current.name = n.slice(0, 80); touch(); if (S.current.saved) { const i = S.lists.findIndex(l => l.id === S.current.id); if (i >= 0) { S.lists[i].name = S.current.name; } } refreshKeepScroll(); }
  },
  saveList: () => saveCurrent(false),
  secColor(el) { const n = noteOpts(S.current); n.sectionColors[el.dataset.s] = el.dataset.v; S.current.note = n; touch(); refreshKeepScroll(); },
  togglePro() { S.current.pro = !S.current.pro; touch(); refreshKeepScroll(); if (S.current.pro && !S.groups.length) toast('Tip: tap an item to mark Must buy or add a group'); },
  manageGroups: () => manageGroups(),
  noteSet(el) { S.current.note = Object.assign(noteOpts(S.current), { [el.dataset.k]: el.dataset.v }); touch(); refreshKeepScroll(); },
  async clearNote() { if (await dialog({ title: 'Clear the note?', msg: 'All the text will be removed. Saved copies are not affected.', ok: 'Clear', danger: true })) { S.current.text = ''; touch(); refreshKeepScroll(); } },
  async basketMenu() {
    const c = S.current;
    const items = [
      { label: c.saved ? 'Save changes' : (isNote(c) ? 'Save note' : 'Save list'), v: 'save' },
      ...(c.saved ? [{ label: 'Save as a new ' + (isNote(c) ? 'note' : 'list'), v: 'saveNew' }] : []),
      { label: 'Rename', v: 'rename' },
      { label: 'Send editable ' + (isNote(c) ? 'note' : 'list') + ' file (JSON)', v: 'json' },
      ...(isNote(c) ? [{ label: c.template ? 'Stop using as template' : 'Use as template', v: 'tpl' }, ...(S.lists.some(l => l.template && l.mode === 'note') ? [{ label: 'Start from a template', v: 'fromTpl' }] : [])] : []),
      { label: 'Import a list file', v: 'import' },
      { label: 'Open saved lists', v: 'saved' },
      ...(c.rows.length ? [{ label: 'Clear all items', v: 'clear', danger: true }] : [])
    ];
    const k = await menuSheet(c.name, items);
    if (k === 'save') saveCurrent(false);
    else if (k === 'saveNew') saveCurrent(true);
    else if (k === 'rename') A.renameList();
    else if (k === 'json') { if (!hasContent(c)) toast(isNote(c) ? 'The note is empty' : 'The list is empty'); else shareListJson(c); }
    else if (k === 'import') importFile();
    else if (k === 'saved') go('saved');
    else if (k === 'tpl') { c.template = !c.template; if (c.saved) { const i = S.lists.findIndex(l => l.id === c.id); if (i >= 0) S.lists[i].template = c.template; persist(); toast(c.template ? 'Kept as a template' : 'No longer a template'); refreshKeepScroll(); } else { c.dirty = true; if (!(await saveCurrent(false))) c.template = false; } }
    else if (k === 'fromTpl') {
      const tpls = S.lists.filter(l => l.template && l.mode === 'note');
      const id = await menuSheet('Start from a template', tpls.map(t => ({ label: t.name, v: t.id })));
      if (id && (await confirmLeaveCurrent())) { const t = clone(S.lists.find(x => x.id === id)); Object.assign(t, { id: uid('l'), saved: false, template: false, dirty: false, createdAt: now(), updatedAt: now() }); S.current = t; persist(); refreshKeepScroll(); }
    }
    else if (k === 'clear') { if (await dialog({ title: 'Clear all items?', msg: `Remove all ${c.rows.length} items from “${c.name}”? Saved copies are not affected.`, ok: 'Clear', danger: true })) { c.rows = []; touch(); refreshKeepScroll(); } }
  },
  async listMenu(el) {
    const l = S.lists.find(x => x.id === el.dataset.id); if (!l) return;
    const k = await menuSheet(l.name, [
      { label: 'Open and edit', v: 'open' }, { label: 'Start a new list from this', v: 'copy' },
      { label: l.template ? 'Remove from templates' : 'Use as template', v: 'tpl' }, { label: 'Rename', v: 'rename' },
      { label: 'Send list file (JSON)', v: 'json' }, { label: 'Delete', v: 'del', danger: true }]);
    if (k === 'open') openSavedList(l.id);
    else if (k === 'copy') openSavedList(l.id, true);
    else if (k === 'tpl') { l.template = !l.template; if (S.current.id === l.id) S.current.template = l.template; persist(); refreshKeepScroll(); }
    else if (k === 'rename') { const n = await dialog({ title: 'Rename list', input: { value: l.name }, ok: 'Save' }); if (n) { l.name = n.slice(0, 80); l.updatedAt = now(); if (S.current.id === l.id) S.current.name = l.name; persist(); refreshKeepScroll(); } }
    else if (k === 'json') shareListJson(l);
    else if (k === 'del') { if (await dialog({ title: 'Delete list?', msg: `“${l.name}” will be removed from saved lists.`, ok: 'Delete', danger: true })) { S.lists = S.lists.filter(x => x.id !== l.id); if (S.current.id === l.id) { S.current.saved = false; } persist(); refreshKeepScroll(); } }
  },
  async histMenu(el) {
    const h = S.history.find(x => x.id === el.dataset.id); if (!h) return;
    const k = await menuSheet(h.list.name, [{ label: 'Open as a new list', v: 'open' }, { label: 'Send list file (JSON)', v: 'json' }, { label: 'Remove from history', v: 'del', danger: true }]);
    if (k === 'open') { if (!(await confirmLeaveCurrent())) return; const c = clone(h.list); Object.assign(c, { id: uid('l'), saved: false, dirty: false, template: false }); c.rows.forEach(r => r.done = false); S.current = c; persist(); tab('basket'); }
    else if (k === 'json') shareListJson(h.list);
    else if (k === 'del') { S.history = S.history.filter(x => x.id !== h.id); persist(); refreshKeepScroll(); }
  },
  savedTab(el) { ui.savedTab = el.dataset.t; refreshKeepScroll(); },
  setTab(el) { ui.setTab = el.dataset.t; render(); if (ui.setTab === 'backup') storageInfo(); },
  setVal(el) { S.settings[el.dataset.k] = el.dataset.v; persist(); refreshKeepScroll(); },
  prodCat(el) { ui.prodCat = el.dataset.c; refreshKeepScroll(); },
  editProduct: el => editProduct(el.dataset.id),
  editHeader: el => editHeader(el.dataset.id),
  async addProfile() {
    const n = await dialog({ title: 'New name set', input: { placeholder: 'e.g. Vendor 1', max: 30 }, ok: 'Add' });
    if (!n) return; let i = 1; while (S.profiles.some(p => p.key === 'c' + i)) i++;
    S.profiles.push({ key: 'c' + i, label: n.slice(0, 30), builtin: false }); persist(); refreshKeepScroll();
  },
  async renameProfile(el) {
    const p = S.profiles.find(x => x.key === el.dataset.k); if (!p) return;
    const n = await dialog({ title: 'Rename name set', input: { value: p.label, max: 30 }, ok: 'Save' }); if (n) { p.label = n.slice(0, 30); persist(); refreshKeepScroll(); }
  },
  async delProfile(el) {
    const p = S.profiles.find(x => x.key === el.dataset.k); if (!p) return;
    const used = S.products.filter(x => x.names[p.key]).length;
    if (!(await dialog({ title: `Delete “${p.label}”?`, msg: used ? `${used} items have names in this set. They will be removed.` : '', ok: 'Delete', danger: true }))) return;
    S.profiles = S.profiles.filter(x => x.key !== p.key); S.products.forEach(x => delete x.names[p.key]);
    if (S.settings.lang === p.key) S.settings.lang = 'en'; if (S.settings.second === p.key) S.settings.second = '';
    if (S.current.lang === p.key) S.current.lang = null;
    persist(); refreshKeepScroll();
  },
  exp: el => Preview.export(el.dataset.f),
  doc(el) { const d = DOCS[el.dataset.d]; if (d) openLayer(`<h3>${esc(d.title)}</h3><div class="doc">${d.html}</div><button class="btn primary block" data-q="close">Close</button>`).el.addEventListener('click', e => { if (e.target.closest('[data-q=close]')) closeLayer(); }); },
  shareListJson: () => shareListJson(S.current),
  importFile: () => importFile(),
  exportData: el => exportData(el.dataset.k),
  async resetApp() {
    if (!(await dialog({ title: 'Reset Smart Basket?', msg: 'All lists, your items, pictures, headings and settings on this device will be erased. Export a full backup first if you need it.', ok: 'Continue', danger: true }))) return;
    const t = await dialog({ title: 'Type RESET to confirm', input: { placeholder: 'RESET', max: 10 }, ok: 'Erase everything', danger: true });
    if (t !== 'RESET') { if (t !== null) toast('Not erased'); return; }
    S = defaults(); reindex(); persist(true); ui.stack = []; ui.screen = 'home'; render(); toast('App reset');
  },
  async checkUpdate() {
    if (!('serviceWorker' in navigator)) { toast('Updates are automatic in this browser'); return; }
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) { toast('Offline mode not active yet'); return; }
    try { await reg.update(); } catch { toast('No internet — try again later'); return; }
    const w = reg.waiting || reg.installing;
    if (w) { toast('Updating…'); const go = () => { w.postMessage('skipWaiting'); }; if (w.state === 'installed') go(); else w.addEventListener('statechange', () => { if (w.state === 'installed') go(); }); }
    else toast('You have the latest version');
  }
};

async function storageInfo() {
  const el = $('#storeInfo'); if (!el) return;
  let txt = `${S.products.length} items (${S.products.filter(p => p.img).length} with your pictures), ${S.lists.length} saved lists.`;
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); txt += ` Using ${(e.usage / 1048576).toFixed(1)} MB of ${(e.quota / 1048576).toFixed(0)} MB available.`; } } catch { }
  el.textContent = txt;
}

/* ---------- notepad events ---------- */
document.addEventListener('beforeinput', e => {
  if (e.target.id !== 'ned') return;
  if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') { e.preventDefault(); NoteEd.splitLine(); }
});
document.addEventListener('paste', e => {
  if (!e.target.closest || !e.target.closest('#ned')) return;
  e.preventDefault(); NoteEd.insertText((e.clipboardData || window.clipboardData).getData('text/plain') || '');
});
document.addEventListener('focusin', e => { if (e.target.id === 'ned') document.body.classList.add('noting'); });
document.addEventListener('focusout', e => { if (e.target.id === 'ned') setTimeout(() => { if (document.activeElement && document.activeElement.id !== 'ned') document.body.classList.remove('noting'); }, 150); });
document.addEventListener('selectionchange', () => { const ls = NoteEd.linesInSelection ? (($('#ned') && NoteEd.linesInSelection()) || []) : []; if (ls.length) NoteEd.lastLines = ls; });
if (window.visualViewport) {
  const kb = () => { const v = window.visualViewport; const off = Math.max(0, window.innerHeight - v.height - v.offsetTop); document.documentElement.style.setProperty('--kb', off + 'px'); };
  visualViewport.addEventListener('resize', kb); visualViewport.addEventListener('scroll', kb);
}
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-tb]') && e.target.closest('#ntool')) e.preventDefault(); });
document.addEventListener('click', e => {
  const ed = e.target.closest && e.target.closest('#ned');
  if (ed) {
    const line = e.target.closest('.nl');
    if (line && line.dataset.box) { const r = line.getBoundingClientRect(); if (e.clientX - r.left < 30) { line.dataset.box = line.dataset.box === 'done' ? 'empty' : 'done'; NoteEd.decorate(); NoteEd.save(); } }
    return;
  }
  const b = e.target.closest('[data-tb]'); if (!b) return;
  const k = b.dataset.tb;
  if (k === 'box') NoteEd.toggle('box', 'empty');
  else if (k === 'must') NoteEd.toggle('must');
  else if (k === 'head') NoteEd.toggle('head');
  else if (k === 'hl') NoteEd.toggle('hl');
  else if (k === 'colours') { ui.noteColour = !ui.noteColour; ui.noteMore = false; $('#ncolours').classList.toggle('hidden', !ui.noteColour); $('#nmore').classList.add('hidden'); }
  else if (k === 'color') { const v = b.dataset.v; NoteEd.apply(ls => ls.forEach(d => { if (v) d.dataset.c = v; else delete d.dataset.c; })); }
  else if (k === 'list') {
    const n = noteOpts(S.current); n.bullets = { none: 'num', num: 'dot', dot: 'none' }[n.bullets]; S.current.note = n; touch();
    b.querySelector('.ti').textContent = n.bullets === 'num' ? '1.' : n.bullets === 'dot' ? '•' : '≡'; b.querySelector('small').textContent = n.bullets === 'num' ? '1 2 3' : n.bullets === 'dot' ? 'Dots' : 'List';
    NoteEd.decorate(); if (ui.notePV) NotePV.schedule(50);
  }
  else if (k === 'undo') NoteEd.doUndo();
  else if (k === 'more') { ui.noteMore = !ui.noteMore; ui.noteColour = false; $('#nmore').classList.toggle('hidden', !ui.noteMore); $('#ncolours').classList.add('hidden'); }
  else if (k === 'ins') {
    let v = b.dataset.v; if (v === '@date') v = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const ed = $('#ned'); if (document.activeElement !== ed) { ed.focus(); const r = document.createRange(); r.selectNodeContents(ed.lastElementChild || ed); r.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); }
    const sl = getSelection(); const before = sl.rangeCount && sl.anchorNode && sl.anchorNode.nodeType === 3 ? sl.anchorNode.textContent.slice(0, sl.anchorOffset) : '';
    if (before && /\S$/.test(before) && /^[0-9A-Za-z]/.test(v)) v = ' ' + v;
    NoteEd.insertText(v);
  }
  else if (k === 'view') { ui.notePV = !ui.notePV; refreshKeepScroll(); }
  else if (k === 'page') notePageSheet();
});
document.addEventListener('input', e => {
  if (e.target.id !== 'ned') return;
  NoteEd.normalize(); NoteEd.decorate(); NoteEd.save();
});
/* quick-insert buttons keep the keyboard open and type at the cursor */
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-ins]')) e.preventDefault(); });
function insertInNote(v) {
  const ta = $('#noteText'); if (!ta) return;
  if (v === '@date') v = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const st = ta.selectionStart ?? ta.value.length, en = ta.selectionEnd ?? st;
  if (v.endsWith(' ') && v.length <= 4 && /[\[*#!]/.test(v[0])) { const ls = ta.value.lastIndexOf('\n', st - 1) + 1; ta.setRangeText(v, ls, ls, 'end'); }
  else { const prev = ta.value.slice(0, st).slice(-1); if (prev && /[^\s(]/.test(prev) && /^[0-9₹A-Za-z]/.test(v) && !/^₹/.test(v) || (prev && /[^\s]/.test(prev) && /^\d+ /.test(v))) v = ' ' + v; ta.setRangeText(v, st, en, 'end'); }
  ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
}
document.addEventListener('toggle', e => { if (e.target.id === 'noteStyle') ui.noteStyleOpen = e.target.open; }, true);
/* ---------- event wiring ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('[data-ins]')) { insertInNote(e.target.closest('[data-ins]').dataset.ins); return; }
  const el = e.target.closest('[data-a]'); if (!el || drag) return;
  if (el.tagName === 'INPUT') return;
  const f = A[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); }
});
let inT = 0;
document.addEventListener('input', e => {
  if (e.target.dataset && e.target.dataset.nf && e.target.type !== 'checkbox') {
    S.current.note = Object.assign(noteOpts(S.current), { [e.target.dataset.nf]: e.target.value.slice(0, 80) }); touch();
    if (ui.notePV) NotePV.schedule(); return;
  }
  if (e.target.dataset && e.target.dataset.note) {
    S.current.text = e.target.value.slice(0, 20000); touch();
    if (ui.notePV) NotePV.schedule();
    const has = hasContent(S.current), n = noteLines(S.current);
    const pv = $('#notePreview'); if (pv) pv.disabled = !has;
    const cl = $('[data-a=clearNote]'); if (cl) cl.disabled = !has;
    const m = $('#noteMeta'); if (m) m.textContent = `Note · ${n} line${n === 1 ? '' : 's'} · ${S.current.saved ? 'unsaved changes' : 'not saved yet'}`;
    e.target.style.height = 'auto'; e.target.style.height = Math.max(360, e.target.scrollHeight + 4) + 'px';
    return;
  }
  const k = e.target.dataset.in; if (!k) return;
  ui[k] = e.target.value;
  clearTimeout(inT);
  inT = setTimeout(() => {
    if (k === 'homeQ') { const box = $('#homeRes'); if (box) box.innerHTML = homeResults(); }
    else if (k === 'pickQ') { const box = $('#ptiles'); if (box) box.innerHTML = pickerTiles(pickerList(), langOf(), new Map(S.current.rows.map(r => [r.pid, r]))); $$('.pills .pill').forEach(p => p.classList.toggle('on', !ui.pickQ && p.dataset.c === ui.pickCat)); }
    else if (k === 'savedQ') { const box = $('#savedItems'); if (box) box.innerHTML = savedItems(savedList()); }
    else if (k === 'prodQ') { const box = $('#prodList'); if (box) { const q = ui.prodQ.trim(); let items = q ? searchProducts(q, 300) : S.products; if (ui.prodCat !== 'all') items = items.filter(p => ui.prodCat === 'fav' ? p.fav : ui.prodCat === 'custom' ? !p.builtin : p.cat === +ui.prodCat); box.innerHTML = prodRows(items); } }
  }, 120);
});
document.addEventListener('change', e => {
  if (e.target.dataset.nf === 'showDate') { S.current.note = Object.assign(noteOpts(S.current), { showDate: e.target.checked }); touch(); if (ui.notePV) NotePV.schedule(50); return; }
  if (e.target.dataset.a === 'notePV') { ui.notePV = e.target.checked; refreshKeepScroll(); return; }
  const k = e.target.dataset.ch; if (!k) return;
  const v = e.target.value;
  if (k.startsWith('tog-')) { S.settings[k.slice(4)] = e.target.checked; if (k === 'tog-pinch') applyPinch(); persist(); if (ui.screen === 'preview') Preview.refresh(); else if (k === 'tog-mustTop' && ui.screen === 'basket') refreshKeepScroll(); if (ui.notePV) NotePV.schedule(50); return; }
  if (k === 'set-second') S.settings.second = v;
  else if (k === 'set-defaultUnit') S.settings.defaultUnit = v;
  else if (k === 'set-keyText') S.settings.keyText = v.trim().slice(0, 60) || '= must buy, others if available';
  else if (k === 'set-font') { if (v) S.settings.font = v; }
  else if (k === 'pv-per' && isNote(S.current)) { const n = Math.round(+v); S.settings.notePerPage = Number.isFinite(n) ? Math.max(1, Math.min(40, n)) : 18; e.target.value = S.settings.notePerPage; }
  else if (k === 'set-perPage' || k === 'pv-per') { const n = Math.round(+v); S.settings.perPage = Number.isFinite(n) ? Math.max(1, Math.min(40, n)) : 12; e.target.value = S.settings.perPage; }
  else if (k === 'pv-lang') { S.current.lang = v; touch(); }
  else if (k === 'pv-theme') { S.current.theme = v; touch(); }
  else if (k === 'pv-ink') { S.current.ink = v; touch(); }
  else if (k === 'pv-header') { S.current.headerId = v; touch(); }
  else if (k === 'discount' || k === 'delivery') { const m = parseMoney(v); if (isNaN(m)) { toast('Enter a valid amount'); e.target.value = ''; return; } S.current[k] = m || 0; touch(); }
  persist();
  if (k.startsWith('pv-')) Preview.refresh(); else refreshKeepScroll();
});
function applyPinch() { $('#vp').setAttribute('content', S.settings.pinch ? 'width=device-width,initial-scale=1,viewport-fit=cover' : 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && layers.length) closeLayer(); });

/* ---------- start ---------- */
(async function start() {
  await DB.open();
  let st = null;
  try { st = await DB.get(STORE_KEY); } catch { }
  if (!st) {
    try { const legacy = JSON.parse(localStorage.getItem('smartbasket-v1') || 'null'); if (legacy && legacy.master) { st = migrateLegacy(legacy); } } catch { }
  }
  S = normalize(st); reindex();
  if (!st) persist(true);
  applyPinch();
  history.replaceState({ d: 0 }, '');
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('service-worker.js').catch(() => { });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded) return; reloaded = true; location.reload(); });
  }
  // warm fonts so the first export is right
  SBExport.loadFonts(S.settings.font).catch(() => { });
})();
