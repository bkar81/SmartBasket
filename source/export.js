/* Smart Basket™ export engine — draws bill/list pages on canvas, builds PDF and CSV.
   Everything runs offline; fonts and pictures come from the app itself. */
'use strict';
const SBExport = (() => {
  const W = 1080;
  const MULTI = ['#1f56c8', '#ef7d16', '#23a04b', '#e03a3a', '#8a3fc4', '#0e9696', '#d9880c', '#c2367a'];
  const THEMES = [
    { id: 'notebook', name: 'Notebook', kind: 'note', bg: '#fdfdfb', rule: '#d9e2ee', ink: '#18215c', sub: '#1f43a0', soft: '#5d6680', accent: '#18215c', swatch: '#fdfdf7', swatchInk: '#18215c', swatchLine: '#d9e2ee', multi: true },
    { id: 'green', name: 'Classic Green', kind: 'table', bg: '#f4faf6', band: '#1f7a4d', bandInk: '#ffffff', bandSub: '#d6f0e1', rule: '#cfe4d6', ink: '#163a28', sub: '#2c6b49', soft: '#5f7d6c', accent: '#1f7a4d', swatch: '#1f7a4d', swatchInk: '#ffffff', swatchLine: '#1f7a4d' },
    { id: 'ivory', name: 'Premium Ivory', kind: 'table', bg: '#fbf7ee', rule: '#e4d8bf', ink: '#3a2e1c', sub: '#7a6240', soft: '#8b7a5e', accent: '#9c6f14', double: true, swatch: '#fbf7ee', swatchInk: '#7a5a12', swatchLine: '#e4d8bf' },
    { id: 'modern', name: 'Modern White', kind: 'table', bg: '#ffffff', rule: '#e6e9ef', ink: '#161a22', sub: '#4b5466', soft: '#6b7383', accent: '#2457d6', swatch: '#ffffff', swatchInk: '#2457d6', swatchLine: '#d8dce4' },
    { id: 'pink', name: 'Pastel Pink', kind: 'note', bg: '#fff4f7', rule: '#f5d2dc', ink: '#57203a', sub: '#a83a62', soft: '#8c5a6e', accent: '#c93d6d', swatch: '#fff0f4', swatchInk: '#a83a62', swatchLine: '#f5d2dc', multi: true },
    { id: 'dark', name: 'Elegant Dark', kind: 'table', bg: '#15181d', rule: '#2c3139', ink: '#efe9dd', sub: '#d9a441', soft: '#a39c8e', accent: '#d9a441', swatch: '#15181d', swatchInk: '#d9a441', swatchLine: '#2c3139' }
  ];
  const SCRIPTS = '"SB Tamil","SB Devanagari"';
  function family(font) {
    if (font === 'Font1') return `"SB Font1",${SCRIPTS},sans-serif`;
    if (font === 'Font2') return `"SB Font2",${SCRIPTS},sans-serif`;
    if (!font || font === 'system') return `system-ui,-apple-system,"Segoe UI",Roboto,Arial,${SCRIPTS},sans-serif`;
    return `"${font}",${SCRIPTS},sans-serif`;
  }
  async function loadFonts(font) {
    if (!document.fonts) return;
    const loads = [['SB Tamil', 'தக்காளி'], ['SB Devanagari', 'टमाटर']].map(([f, t]) => document.fonts.load(`40px "${f}"`, t).catch(() => { }));
    if (font === 'Font1' || font === 'Font2') loads.push(document.fonts.load(`40px "SB ${font}"`, 'Aa₹0').catch(() => { }));
    await Promise.all(loads);
    await document.fonts.ready;
  }
  const imgCache = new Map();
  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (!imgCache.has(src)) imgCache.set(src, new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));
    return imgCache.get(src);
  }
  const isLatin = s => !/[ऀ-෿]/.test(s);

  function setFont(ctx, fam, size) { ctx.font = `${size}px ${fam}`; }
  /* shrink text to fit; truncate with an ellipsis if still too wide */
  function fit(ctx, fam, text, maxW, size, min) {
    let s = size; setFont(ctx, fam, s);
    while (ctx.measureText(text).width > maxW && s > min) { s -= 2; setFont(ctx, fam, s); }
    if (ctx.measureText(text).width <= maxW) return { text, size: s };
    let t = text; while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return { text: t + '…', size: s };
  }
  function drawImageIn(ctx, im, x, y, w, h) {
    if (!im) return;
    const iw = im.naturalWidth || im.width || w, ih = im.naturalHeight || im.height || h;
    const sc = Math.min(w / iw, h / ih); const dw = iw * sc, dh = ih * sc;
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh), dw, dh);
  }
  /* multi-coloured title: per letter for Latin text, per word for Indian scripts (keeps shaping intact) */
  function drawTitle(ctx, fam, text, x, y, size, align, colors) {
    setFont(ctx, fam, size);
    const total = ctx.measureText(text).width;
    let cx = align === 'left' ? x : x - total / 2;
    ctx.textAlign = 'left';
    if (colors.length === 1) { ctx.fillStyle = colors[0]; ctx.fillText(text, cx, y); return; }
    const parts = isLatin(text) ? [...text] : text.split(/(\s+)/);
    let i = 0;
    for (const part of parts) {
      if (part.trim()) { ctx.fillStyle = colors[i++ % colors.length]; ctx.fillText(part, cx, y); }
      cx += ctx.measureText(part).width;
    }
  }
  function underline(ctx, x1, x2, y, color, width) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.quadraticCurveTo((x1 + x2) / 2, y + 5, x2, y - 2); ctx.stroke(); ctx.restore();
  }
  const NOTE_X = 70, NOTE_SIZE = 48;
  /* note page looks: paper, ink and text size */
  const INKS = { blue: '#18215c', royal: '#1d46b4', black: '#1c1c1c', red: '#c0262d', green: '#17703a', violet: '#5b2a9e', maroon: '#7a1f2b' };
  const PAPERS = { white: '#fdfdfb', cream: '#fbf5e6', yellow: '#fff6cf' };
  const SIZES = { s: { size: 40, LH: 72 }, m: { size: 48, LH: 86 }, l: { size: 58, LH: 102 } };
  function noteTheme(n) {
    const ink = INKS[n.ink] || INKS.blue;
    return { id: 'note-' + n.paper, name: 'Note', kind: 'note', bg: PAPERS[n.paperColor] || PAPERS.white, rule: n.paperColor === 'yellow' ? '#e3d9a8' : '#d6dfec', ink, sub: ink, soft: '#5d6680', accent: ink, multi: true, paper: n.paper };
  }
  /* turn typed text into page rows: numbering, * highlight, [ ] tick boxes, hanging indent for wrapped lines */
  function noteRows(ctx, fam, o, x0, size) {
    const n = o.note || {}; const rows = []; let num = 0, section = null;
    const pal = ['#1d46b4', '#c0262d', '#17703a', '#5b2a9e', '#7a1f2b', '#1c1c1c', '#b0610a'];
    const secColors = n.sectionColors || {}; let secIdx = 0;
    setFont(ctx, fam, size);
    const lines = String(o.text || '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
    for (let raw of lines) {
      raw = raw.replace(/\s+$/, '');
      if (!raw.trim()) { rows.push({ text: '' }); continue; }
      let hl = false, box = null, t = raw, own = null;
      const lead = t.match(/^\s*/)[0]; t = t.slice(lead.length);
      const cm = t.match(/^\{c=(\w+)\}\s*/); if (cm) { own = INKS[cm[1]] || null; t = t.slice(cm[0].length); }
      const hm = t.match(/^#+\s*(.*)$/);
      if (hm && hm[1].replace(/\u200b/g, '').trim()) {
        const name = hm[1].replace(/\u200b/g, '').trim(); const key = name.toLowerCase();
        const color = own || INKS[secColors[key]] || pal[secIdx++ % pal.length];
        section = { name, color }; num = 0;
        rows.push({ head: true, text: name, color, tx: x0 }); continue;
      }
      let must = false;
      if (/^!\s*/.test(t)) { must = true; t = t.replace(/^!\s*/, ''); }
      if (/^\*\s*/.test(t)) { hl = true; t = t.replace(/^\*\s*/, ''); }
      const bm = t.match(/^\[( |x|X|✓)?\]\s*/);
      if (bm) { box = bm[1] && bm[1].trim() ? 'done' : 'empty'; t = t.slice(bm[0].length); }
      t = t.replace(/^\u200b/, '');
      if (!t.trim() && !box && !must) { rows.push({ text: '' }); continue; }
      let pre = '';
      if (!box && n.bullets === 'num') pre = (++num) + '. ';
      else if (!box && n.bullets === 'dot') pre = '•  ';
      const indent = ctx.measureText(lead).width;
      const starW = must ? size * 0.8 : 0;
      const preW = (box ? size * 0.95 : (pre ? ctx.measureText(pre).width : 0)) + starW;
      const parts = wrapLine(ctx, fam, t, W - x0 - indent - preW - 40, size);
      const color = own || (section ? section.color : must ? (o.must && o.must.ink) : null);
      parts.forEach((p, i) => rows.push({ text: p, pre: i ? '' : pre, box: i ? null : box, hl, must: must && !i, color, section: section && section.name, tx: x0 + indent + preW, px: x0 + indent, sx: x0 + indent + preW - starW }));
    }
    while (rows.length && !rows[rows.length - 1].text && !rows[rows.length - 1].box && !rows[rows.length - 1].head) rows.pop();
    return rows.length ? rows : [{ text: '' }];
  }
  /* five-point star drawn as a shape, so it looks the same in every font */
  function drawStar(ctx, cx, cy, R, color) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? R * .45 : R; const a = -Math.PI / 2 + i * Math.PI / 5; ctx[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /* Pro mode for lists: her own groups with headings and colours, must-buy items first if asked */
  function proEntries(o) {
    const groups = (o.groups || []); const ids = new Set(groups.map(g => g.id));
    const top = o.must && o.must.top;
    const order = arr => top ? arr.filter(r => r.must).concat(arr.filter(r => !r.must)) : arr;
    const grouped = o.rows.some(r => r.group && ids.has(r.group));
    if (!grouped) return order(o.rows).map(r => Object.assign({}, r, { color: r.must ? o.must.ink : null }));
    const out = [];
    for (const g of groups) {
      const items = o.rows.filter(r => r.group === g.id); if (!items.length) continue;
      out.push({ head: true, text: g.name, color: g.color });
      order(items).forEach(r => out.push(Object.assign({}, r, { color: g.color, section: g.name })));
    }
    const rest = o.rows.filter(r => !r.group || !ids.has(r.group));
    if (rest.length) { out.push({ head: true, text: 'Others', color: null }); order(rest).forEach(r => out.push(Object.assign({}, r, { color: r.must ? o.must.ink : null, section: 'Others' }))); }
    return out;
  }
  /* split into pages; headings repeat with “(contd.)” when a section runs onto the next page */
  function paginateEntries(entries, per, countHeads) {
    per = Math.max(1, per | 0); const pages = []; let cur = [], n = 0, lastHead = null;
    for (const e of entries) {
      if (e.head) { lastHead = e; if (countHeads) { if (n >= per) { pages.push(cur); cur = []; n = 0; } n++; } cur.push(e); continue; }
      if (n >= per) { pages.push(cur); cur = []; n = 0; if (lastHead && e.section) { cur.push(Object.assign({}, lastHead, { contd: true })); if (countHeads) n++; } }
      cur.push(e); n++;
    }
    pages.push(cur);
    return pages.filter((p, i) => p.length || i === 0).map(p => { while (p.length > 1 && p[p.length - 1].head) p.pop(); return p; });
  }
  /* wrap one typed line to the page width; very long words are broken by letter */
  function wrapLine(ctx, fam, text, maxW, size) {
    setFont(ctx, fam, size);
    if (!text.trim()) return [''];
    if (ctx.measureText(text).width <= maxW) return [text];
    const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
    const letters = w => seg ? [...seg.segment(w)].map(x => x.segment) : [...w];
    const out = []; let cur = '';
    for (const tok of text.split(/(\s+)/)) {
      if (!tok) continue;
      const test = cur + tok;
      if (ctx.measureText(test).width <= maxW) { cur = test; continue; }
      if (cur.trim()) { out.push(cur.replace(/\s+$/, '')); cur = ''; }
      if (/^\s+$/.test(tok)) continue;
      if (ctx.measureText(tok).width <= maxW) { cur = tok; continue; }
      for (const ch of letters(tok)) { if (ctx.measureText(cur + ch).width > maxW && cur) { out.push(cur); cur = ''; } cur += ch; }
    }
    if (cur.trim()) out.push(cur.replace(/\s+$/, ''));
    return out.length ? out : [''];
  }
  function paginate(rows, per) {
    per = Math.max(1, per | 0); const pages = [];
    for (let i = 0; i < rows.length; i += per) pages.push(rows.slice(i, i + per));
    return pages.length ? pages : [[]];
  }

  async function render(o) {
    await loadFonts(o.font);
    let th = THEMES.find(t => t.id === o.theme) || THEMES[0];
    if (o.ink && INKS[o.ink] && th.kind === 'note') th = Object.assign({}, th, { ink: INKS[o.ink], sub: INKS[o.ink] });
    const fam = family(o.font);
    let rows = o.rows;
    if (o.mode === 'note') {
      /* free text: every typed line becomes one or more ruled lines (long lines wrap) */
      const n = o.note || {}; th = noteTheme(n);
      const sz = SIZES[n.size] || SIZES.m;
      const x0 = n.paper === 'margin' ? 122 : NOTE_X;
      o = Object.assign({}, o, { _note: { LH: sz.LH, size: sz.size, x0 }, header: { title: String(n.title || '').trim(), details: '', footer: '', showDate: n.showDate !== false, align: 'center', titleStyle: 'multi', logo: '' } });
      rows = noteRows(document.createElement('canvas').getContext('2d'), fam, o, x0, sz.size);
    }
    let pages;
    if (o.mode === 'note') pages = paginateEntries(rows, o.perPage, true);
    else if (o.pro) { rows = proEntries(o); pages = paginateEntries(rows, o.perPage, false); }
    else pages = paginate(rows, o.perPage);
    o = Object.assign({}, o, { _hasMust: rows.some(r => r.must) });
    const imgs = new Map();
    await Promise.all([...new Set((o.mode === 'note' ? [] : o.rows).map(r => r.img).concat(o.header.logo ? [o.header.logo] : []))].map(async s => imgs.set(s, await loadImage(s))));
    const out = [];
    for (let pi = 0; pi < pages.length; pi++) out.push(drawPage(o, th, fam, pages[pi], pi, pages.length, imgs));
    return out;
  }

  function drawPage(o, th, fam, rows, pi, pageCount, imgs) {
    const LH = o._note ? o._note.LH : th.kind === 'note' ? 86 : 84;
    const PAD = 40, M = 44;
    const h = o.header || {};
    const bill = o.mode === 'bill';
    const last = pi === pageCount - 1;
    const details = String(h.details || '').split('\n').map(s => s.trim()).filter(Boolean);
    const dateStr = h.showDate ? o.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    /* slot plan: every text line sits on a ruled line */
    const slots = [];
    if (h.title) slots.push({ t: 'title', n: 2 });
    details.forEach((d, i) => slots.push({ t: 'detail', text: d, last: i === details.length - 1 }));
    if (dateStr) slots.push({ t: 'date' });
    if (th.kind === 'table') slots.push({ t: 'gap' });
    rows.forEach(r => slots.push(r.head ? { t: 'ghead', r } : o.mode === 'note' ? { t: 'line', r } : { t: 'item', r }));
    const keyOn = o._hasMust && o.must && o.must.key && last;
    if (o.mode === 'note' && last && o.note && String(o.note.sign || '').trim()) slots.push({ t: 'gapline' }, { t: 'sign' });
    if (bill) {
      const pageSum = rows.reduce((a, r) => a + (r.amount || 0), 0);
      if (pageCount > 1 && o.subtotals) slots.push({ t: 'sum', label: last ? 'This page' : 'Page total', v: pageSum });
      if (last) {
        if (o.discount || o.delivery) slots.push({ t: 'sum', label: 'All items', v: o.itemsTotal });
        if (o.discount) slots.push({ t: 'sum', label: 'Discount', v: -o.discount });
        if (o.delivery) slots.push({ t: 'sum', label: 'Delivery', v: o.delivery });
        slots.push({ t: 'total' });
      }
    } else if (last && o.mode !== 'note') slots.push({ t: 'count' });
    if (keyOn) slots.push({ t: 'key' });
    if (h.footer) slots.push({ t: 'footer' });
    if (pageCount > 1) slots.push({ t: 'page' });
    const lines = slots.reduce((a, s) => a + (s.n || 1), 0);
    const H = PAD + lines * LH + Math.round(LH * .6);

    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'alphabetic';
    const lineY = k => PAD + k * LH; // y of ruled line k (1-based)
    /* background */
    const titleLines = h.title ? 2 : 0;
    const headLines = titleLines + details.length + (dateStr ? 1 : 0);
    if (th.band && headLines) { ctx.fillStyle = th.band; ctx.fillRect(0, 0, W, lineY(headLines) + 14); }
    if (th.kind === 'note' && th.paper !== 'plain') {
      if (th.paper === 'squared') {
        ctx.strokeStyle = th.rule; ctx.lineWidth = 1; const g = LH / 2;
        for (let x = (W % g) / 2; x < W; x += g) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
        for (let y = PAD + LH - g * Math.floor((PAD + LH) / g); y < H; y += g) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
      }
      ctx.strokeStyle = th.rule; ctx.lineWidth = 2;
      for (let y = PAD + LH; y < H - 6; y += LH) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
      if (th.paper === 'margin') { ctx.strokeStyle = '#e8a3a3'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(100.5, 0); ctx.lineTo(100.5, H); ctx.stroke(); }
    }
    const alignX = h.align === 'left' ? M : W / 2;
    let k = 0;
    const textX = 176, picX = M - 14, picW = 124;
    for (const s of slots) {
      const n = s.n || 1; k += n; const y = lineY(k); const base = y - 15;
      ctx.textAlign = 'left';
      if (s.t === 'title') {
        const logo = h.logo ? imgs.get(h.logo) : null;
        const avail = W - 2 * M - (logo ? 130 : 0);
        const f = fit(ctx, fam, h.title, avail, 100, 44);
        const colors = th.band ? [th.bandInk] : (h.titleStyle === 'multi' && th.multi) ? MULTI : [h.titleStyle === 'multi' || th.id === 'dark' ? th.accent : (h.titleColor || th.accent)];
        let tx = alignX;
        if (logo) {
          setFont(ctx, fam, f.size); const tw = ctx.measureText(f.text).width;
          const lx = h.align === 'left' ? M : W / 2 - (tw + 130) / 2;
          drawImageIn(ctx, logo, lx, y - LH * 2 + 18, 112, LH * 2 - 30);
          tx = h.align === 'left' ? M + 130 : lx + 130 + tw / 2;
        }
        drawTitle(ctx, fam, f.text, tx, base - 6, f.size, logo && h.align !== 'left' ? 'center' : h.align === 'left' ? 'left' : 'center', colors);
        if (!details.length) underlineHead(ctx, th, fam, f.text, f.size, tx, base + 10, h.align === 'left' && !logo ? 'left' : 'center');
      } else if (s.t === 'detail') {
        const f = fit(ctx, fam, s.text, W - 2 * M, 46, 26);
        ctx.fillStyle = th.band ? th.bandSub : th.sub; ctx.textAlign = h.align === 'left' ? 'left' : 'center';
        ctx.fillText(f.text, alignX, base);
        if (s.last) underlineHead(ctx, th, fam, f.text, f.size, alignX, base + 12, h.align === 'left' ? 'left' : 'center');
      } else if (s.t === 'date') {
        setFont(ctx, fam, 34); ctx.fillStyle = th.band ? th.bandSub : th.soft; ctx.textAlign = h.align === 'left' ? 'left' : 'center';
        ctx.fillText(dateStr, alignX, base);
      } else if (s.t === 'line') {
        const r = s.r, nt = o._note || { size: NOTE_SIZE, x0: NOTE_X }, size = nt.size;
        setFont(ctx, fam, size); ctx.textAlign = 'left';
        const tx = r.tx != null ? r.tx : nt.x0;
        if (r.hl && r.text) { const w = ctx.measureText(r.text).width; ctx.fillStyle = 'rgba(255,221,64,.55)'; ctx.fillRect(tx - 6, base - size * .78, w + 12, size * .98); }
        if (r.box) {
          const bs = size * .62, bx = r.px, by = base - bs;
          ctx.strokeStyle = r.color && th.kind === 'note' ? r.color : th.ink; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bs, bs);
          if (r.box === 'done') { ctx.beginPath(); ctx.moveTo(bx + bs * .18, by + bs * .52); ctx.lineTo(bx + bs * .42, by + bs * .78); ctx.lineTo(bx + bs * .86, by + bs * .2); ctx.stroke(); }
        }
        ctx.fillStyle = r.color && th.kind === 'note' ? r.color : th.ink;
        if (r.pre) ctx.fillText(r.pre, r.px, base);
        if (r.must) drawStar(ctx, r.sx + size * .34, base - size * .32, size * .3, o.must.star);
        if (r.text) ctx.fillText(r.text, tx, base);
        if (th.kind === 'table') { ctx.strokeStyle = th.rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M, y + .5); ctx.lineTo(W - M, y + .5); ctx.stroke(); }
      } else if (s.t === 'ghead') {
        const r = s.r, note = o.mode === 'note';
        const size = (note ? (o._note ? o._note.size : NOTE_SIZE) : 46) + 4;
        const x = note ? (o._note ? o._note.x0 : NOTE_X) : M + 4;
        const col = (th.kind === 'note' || th.id !== 'dark') && r.color ? r.color : th.accent;
        const txt = r.text + (r.contd ? ' (contd.)' : '');
        const f = fit(ctx, fam, txt, W - x - 40, size, 28);
        ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(f.text, x, base);
        const tw = ctx.measureText(f.text).width; underline(ctx, x - 2, x + tw + 4, base + 10, col, 3);
      } else if (s.t === 'key') {
        const note = o.mode === 'note', x = note ? (o._note ? o._note.x0 : NOTE_X) : textX;
        drawStar(ctx, x + 14, base - 14, 15, o.must.star);
        const f = fit(ctx, fam, String(o.must.keyText || '= must buy'), W - x - 70, 36, 24);
        setFont(ctx, fam, f.size); ctx.fillStyle = th.soft; ctx.textAlign = 'left'; ctx.fillText(f.text, x + 38, base);
      } else if (s.t === 'sign') {
        const size = (o._note ? o._note.size : NOTE_SIZE) + 4;
        const f = fit(ctx, fam, String(o.note.sign).trim(), W - 2 * M, size, 28);
        ctx.fillStyle = th.ink; ctx.textAlign = 'right'; ctx.fillText(f.text, W - 60, base);
      } else if (s.t === 'item') {
        const r = s.r; const im = imgs.get(r.img);
        drawImageIn(ctx, im, picX, y - LH + 2, picW, LH);
        ctx.fillStyle = r.color && th.kind === 'note' ? r.color : th.ink;
        const sOff = r.must ? 44 : 0;
        if (r.must) drawStar(ctx, textX + 17, base - 17, 16, o.must.star);
        if (th.kind === 'note') {
          const parts = [r.name, r.qtyText]; if (bill && r.amount != null) parts.push(o.money(r.amount));
          const f = fit(ctx, fam, parts.join(' - '), W - textX - sOff - 30, 52, 28);
          ctx.fillText(f.text, textX + sOff, base);
        } else {
          const amtX = W - M, qtyRight = bill ? W - 250 : W - M;
          setFont(ctx, fam, 40); ctx.textAlign = 'right';
          const qf = fit(ctx, fam, r.qtyText, 230, 40, 26); ctx.fillStyle = th.soft; ctx.fillText(qf.text, qtyRight, base);
          setFont(ctx, fam, qf.size); const qw = ctx.measureText(qf.text).width;
          if (bill) { const af = fit(ctx, fam, r.amount != null ? o.money(r.amount) : '—', 200, 42, 26); ctx.fillStyle = th.ink; ctx.fillText(af.text, amtX, base); }
          ctx.textAlign = 'left'; ctx.fillStyle = r.color && th.id !== 'dark' ? r.color : th.ink;
          const nf = fit(ctx, fam, r.name, qtyRight - qw - 30 - textX - sOff, 44, 26); ctx.fillText(nf.text, textX + sOff, base);
          ctx.strokeStyle = th.rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M, y + .5); ctx.lineTo(W - M, y + .5); ctx.stroke();
        }
      } else if (s.t === 'sum') {
        const txt = `${s.label} = ${o.money(s.v)}`;
        setFont(ctx, fam, 38); ctx.fillStyle = th.soft;
        if (th.kind === 'note') ctx.fillText(txt, textX, base);
        else { ctx.textAlign = 'right'; ctx.fillText(txt, W - M, base); }
      } else if (s.t === 'total') {
        const txt = `Total = ${o.money(o.total)}`;
        const f = fit(ctx, fam, txt, W - textX - 30, 60, 34);
        ctx.fillStyle = th.ink;
        if (th.kind === 'note') { ctx.fillText(f.text, textX - 20, base - 2); const tw = ctx.measureText(f.text).width; underline(ctx, textX - 26, textX - 20 + tw + 8, base + 12, th.ink, 3); }
        else {
          ctx.textAlign = 'right'; ctx.fillStyle = th.accent; ctx.fillText(f.text, W - M, base - 2);
          ctx.strokeStyle = th.accent; ctx.lineWidth = 3; const tw = ctx.measureText(f.text).width;
          ctx.beginPath(); ctx.moveTo(W - M - tw, base + 12); ctx.lineTo(W - M, base + 12); ctx.stroke();
        }
      } else if (s.t === 'count') {
        setFont(ctx, fam, 36); ctx.fillStyle = th.soft;
        const n = o.rows.length; const txt = `${n} item${n === 1 ? '' : 's'}`;
        if (th.kind === 'note') ctx.fillText(txt, textX, base); else { ctx.textAlign = 'right'; ctx.fillText(txt, W - M, base); }
      } else if (s.t === 'footer') {
        const f = fit(ctx, fam, h.footer, W - 2 * M, 36, 24); ctx.fillStyle = th.sub; ctx.textAlign = 'center'; ctx.fillText(f.text, W / 2, base);
      } else if (s.t === 'page') {
        setFont(ctx, fam, 30); ctx.fillStyle = th.soft; ctx.textAlign = 'center'; ctx.fillText(`Page ${pi + 1} of ${pageCount}`, W / 2, base);
      } else if (s.t === 'gap' && th.double) {
        ctx.strokeStyle = th.accent; ctx.lineWidth = 2;
        [y - LH / 2 - 4, y - LH / 2 + 4].forEach(yy => { ctx.beginPath(); ctx.moveTo(M, yy); ctx.lineTo(W - M, yy); ctx.stroke(); });
      }
    }
    return c;
  }
  function underlineHead(ctx, th, fam, text, size, x, y, align) {
    setFont(ctx, fam, size); const w = ctx.measureText(text).width;
    const x1 = align === 'left' ? x - 4 : x - w / 2 - 6, x2 = align === 'left' ? x + w + 4 : x + w / 2 + 6;
    underline(ctx, x1, x2, y, th.band ? th.bandSub : th.sub, 3);
  }

  /* ---- PDF: one JPEG image per page, page size follows the image ---- */
  async function pdf(canvases) {
    const enc = new TextEncoder();
    const chunks = []; let len = 0; const offs = [];
    const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    const n = canvases.length;
    const imgs = [];
    for (const c of canvases) { const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); imgs.push(new Uint8Array(await blob.arrayBuffer())); }
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${canvases.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`));
    canvases.forEach((c, i) => {
      const pw = 595.28, ph = +(pw * c.height / c.width).toFixed(2);
      const p = 3 + i * 3, cs = p + 1, im = p + 2;
      obj(p, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${cs} 0 R >>`));
      const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im${i} Do Q`;
      obj(cs, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
      obj(im, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgs[i].length} >>\nstream\n`); push(imgs[i]); push('\nendstream'); });
    });
    const total = 3 + n * 3;
    const xref = len;
    push(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  /* ---- CSV: UTF-8 with BOM, quoted cells, spreadsheet formula injection blocked ---- */
  function cell(v) {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  /* note line without its formatting marks, for CSV */
  function plainLine(t) {
    let s = String(t).replace(/^\s*\{c=\w+\}\s*/, '');
    if (/^#+\s*/.test(s)) return s.replace(/^#+\s*/, '').replace(/\u200b/g, '');
    let ch = '';
    for (;;) {
      if (/^!\s*/.test(s)) { ch += '★ '; s = s.replace(/^!\s*/, ''); continue; }
      if (/^\*\s*/.test(s)) { s = s.replace(/^\*\s*/, ''); continue; }
      const b = s.match(/^\[( |x|X|✓)?\]\s*/); if (b) { ch = (b[1] && b[1].trim() ? '[x] ' : '[ ] ') + ch; s = s.slice(b[0].length); continue; }
      break;
    }
    return ch + s.replace(/\u200b/g, '');
  }
  function csv(o, list) {
    if (o.mode === 'note') {
      const title = [o.note && o.note.title || '', list && list.name || ''];
      return '\uFEFF' + [title, ...String(o.text || '').replace(/\r\n?/g, '\n').split('\n').map(t => [plainLine(t)])].map(l => l.map(cell).join(',')).join('\r\n') + '\r\n';
    }
    const rupees = p => p == null ? '' : (p / 100).toFixed(2);
    const head = ['#', 'Item', 'English name', 'Quantity', 'Unit', 'Quantity (as written)', 'Rate (₹)', 'Rate per', 'Amount (₹)', 'Bought'];
    const lines = [head];
    o.rows.forEach((r, i) => lines.push([i + 1, r.name, r.en, r.qty, r.unit, r.qtyText, rupees(r.rate), r.rate != null ? r.rateUnit : '', rupees(r.amount), r.done ? 'Yes' : '']));
    if (o.mode === 'bill') {
      lines.push([]);
      lines.push(['', 'Items total', '', '', '', '', '', '', rupees(o.itemsTotal)]);
      if (o.discount) lines.push(['', 'Discount', '', '', '', '', '', '', rupees(-o.discount)]);
      if (o.delivery) lines.push(['', 'Delivery', '', '', '', '', '', '', rupees(o.delivery)]);
      lines.push(['', 'Total', '', '', '', '', '', '', rupees(o.total)]);
    }
    const title = [o.header && o.header.title || '', list && list.name || ''];
    return '﻿' + [title, ...lines].map(l => l.map(cell).join(',')).join('\r\n') + '\r\n';
  }

  return { plainLine, THEMES, MULTI, INKS, render, pdf, csv, loadFonts, family, paginate };
})();
