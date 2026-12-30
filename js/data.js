/* سحب الـ CSV من الشيت وتحويله لجداول */
const csvUrl = gid => `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${gid}`;

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(x => x.trim()));
}

const latin = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const norm = s => latin(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
const num = s => { const m = latin(s || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const EN_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/* الشيت فيه 4 صيغ تاريخ: 26/12/2026 و 2026-12-26 و 24 December 26 و ٢٣ ديسمبر ٢٠٢٦. الناتج ISO أو null */
function parseDate(s) {
  s = latin(s || '').replace('⏰', '').trim(); let m, y, mo, d;
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) [d, mo, y] = [+m[1], +m[2], +m[3]];
  else if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else if ((m = s.match(/^(\d{1,2})\s+(\S+)\s+(\d{2,4})$/))) {
    d = +m[1]; y = +m[3]; if (y < 100) y += 2000;
    mo = AR_MONTHS.findIndex(x => norm(x) === norm(m[2])) + 1 || EN_MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1;
  }
  if (!y || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
const fmtDate = iso => iso.split('-').reverse().join('/');
const todayISO = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const isDateCol = c => /تاريخ|ديدلاين|اتقدم/.test(c);
const isMoneyCol = c => /مبلغ|إجمالي اليوم/.test(c);
const isTimeCol = c => /حضور$|انصراف$|الخروج$|العودة$/.test(c);
const keyOf = h => h.replace(/\s*\(.*\)\s*$/, '').trim();

class SheetShapeError extends Error {}
function findHeader(rows, anchors) {
  const i = rows.slice(0, 30).findIndex(r => { const k = r.map(keyOf); return anchors.every(a => k.includes(a)); });
  if (i < 0) throw new SheetShapeError('صف العناوين اتغير في الشيت: مش لاقي الأعمدة ' + anchors.join('، '));
  return i;
}
function toRows(raw, start, cols, tab, stop) {
  const out = [];
  for (let i = start; i < raw.length; i++) {
    const o = { _row: i + 1 }; let any = false;
    for (const c of cols) { const v = raw[i][c.i] || ''; o[c.key] = v; if (v) any = true; }
    if (!any) { if (stop) break; continue; }
    for (const c of cols) if (!o[c.key]) {
      if (tab.blank && tab.blank[c.key]) o[c.key] = tab.blank[c.key];
      else if (c.key === S) o[c.key] = 'غير محددة';
    }
    for (const c of cols) if (isDateCol(c.key)) { const d = parseDate(o[c.key]); if (d) o['@' + c.key] = d; }
    out.push(o);
  }
  return out;
}
const colsFrom = (header, limit = 99) => {
  const seen = {}, out = [];
  header.slice(0, limit).forEach((h, i) => {
    if (!h || h === '—') return;
    let key = keyOf(h); if (seen[key]) key += ' ' + ++seen[key]; else seen[key] = 1;
    out.push({ i, key, label: h.length > 24 ? key : h });
  });
  return out;
};

const PARSERS = {
  table(raw, tab) {
    const h = findHeader(raw, tab.anchors), cols = colsFrom(raw[h]);
    return { header: h + 1, cols, rows: toRows(raw, h + 1, cols, tab) };
  },
  /* صفين عناوين (مجموعة + تفصيل) وتحتهم صفوف أسعار الساعة */
  vehicles(raw, tab) {
    const h = findHeader(raw, tab.anchors); let g = '';
    const head = raw[h].map((c, i) => { if (c) g = c; const sub = (raw[h + 1] || [])[i]; return sub ? `${keyOf(g)} – ${sub}` : c; });
    const cols = colsFrom(head), all = toRows(raw, h + 2, cols, tab);
    const rows = all.filter(r => r['العربية']);
    const rates = raw.filter(r => /^سعر ساعة/.test(r[0])).map(r => [r[0], r.slice(1).find(Boolean) || '']);
    return { header: h + 1, cols, rows, rates };
  },
  indicators(raw, tab) {
    const h = findHeader(raw, tab.anchors), cols = colsFrom(raw[h], 8);
    const pick = t => (raw.slice(0, h).find(r => r[0].startsWith(t)) || [])[1] || '';
    return { header: h + 1, cols, rows: toRows(raw, h + 1, cols, tab, true), best: pick('أفضل وحدة'), worst: pick('أقل وحدة'), most: pick('أكتر وحدة') };
  },
  units(raw) {
    const units = []; let u, sec;
    const after = s => (s || '').split(':').slice(1).join(':').trim();
    raw.forEach((r, i) => {
      const a = r[0];
      if (a.startsWith('🏥')) { units.push(u = { name: a.replace('🏥', '').trim(), row: i + 1, gen: {}, ups: {}, sections: [] }); sec = null; }
      else if (!u || !a && !r.some(Boolean)) return;
      else if (a.startsWith('⚡')) u.gen = { model: r[1], hours: after(r[2]), last: after(r[3]), state: after(r[4]) };
      else if (a.startsWith('🔋')) u.ups = { model: r[1], state: after(r[2]), last: after(r[3]) };
      else if (a.startsWith('▪')) u.sections.push(sec = { title: a.replace('▪', '').trim(), cols: [D, ...r.slice(1, 5).map(x => x.split('|')[0].trim()).filter(Boolean)], rows: [] });
      else if (sec && r.slice(1).some(Boolean)) sec.rows.push(r.slice(0, sec.cols.length));
    });
    if (!units.length) throw new SheetShapeError('شكل تابة ملفات الوحدات اتغير في الشيت');
    for (const x of units) {
      const all = x.sections.filter(s => /المعلقة|المنفذ/.test(s.title)).flatMap(s => s.rows.map(r => r[s.cols.indexOf(S)] || ''));
      x.done = all.filter(isClosed).length; x.open = all.length - x.done;
      x.planned = (x.sections.find(s => /المخططة/.test(s.title))?.rows || []).filter(r => !isClosed(r[3])).length;
    }
    return { units, rows: units };
  },
  /* أكتر من جدول تحت بعض. بلوك التعليمات مابيتعرضش، وعمود التليفون بيتشال */
  static(raw, tab) {
    const h = findHeader(raw, [F, 'المولد']), ar = s => s.split('|')[0].trim();
    const isTitle = r => r[0].includes('|') && !r.slice(1).some(Boolean);
    const end = raw.findIndex((r, i) => i > h && isTitle(r));
    const cols = colsFrom(raw[h], 4), blocks = [{ title: 'المنشآت', cols, rows: toRows(raw.slice(0, end < 0 ? undefined : end), h + 1, cols, {}) }];
    raw.forEach((r, i) => {
      if (i <= h || !isTitle(r) || /تعليمات/.test(r[0]) || !(raw[i + 1] || [])[1]) return;
      const c = colsFrom(raw[i + 1].map(ar)).filter(x => !/تليفون|موبايل/.test(x.key));
      let e = raw.findIndex((x, j) => j > i + 1 && isTitle(x)); if (e < 0) e = raw.length;
      const rows = toRows(raw.slice(0, e), i + 2, c, {});
      if (rows.length) blocks.push({ title: ar(r[0]), cols: c, rows });
    });
    return { blocks, rows: blocks[0].rows };
  },
};

function buildTab(tab, text) {
  const raw = parseCSV(text), d = PARSERS[tab.parse || 'table'](raw, tab);
  if (tab.id === 'corrective') for (const r of d.rows) if (!r['@' + D]) r._cm = claimMonth(r); // ورقة من غير تاريخ: بتتحسب على شهر المستخلص اللي هي فيه
  const stamp = raw.slice(0, 3).flat().find(c => c.startsWith('آخر تحديث'));
  d.stamp = stamp ? stamp.replace('آخر تحديث', '').trim() : '';
  return d;
}

/* مخزن البيانات */
const Store = {
  data: {}, error: {}, stale: {}, old: {}, pending: {}, queue: [], active: 0, fetchedAt: null,
  get(id, force) {
    if (this.pending[id]) return this.pending[id];
    if (this.data[id] && !force && !this.stale[id] && !this.old[id]) return Promise.resolve(this.data[id]);
    return (this.pending[id] = this._load(TAB[id]).finally(() => { delete this.pending[id]; }));
  },
  /* أول ما الموقع يفتح: نعرض آخر نسخة محفوظة على الجهاز فورًا، والجديد بيتسحب وراها */
  warm() {
    for (const t of TABS) try { const c = JSON.parse(localStorage.getItem('cafm:tab:' + t.gid)); if (c && !this.data[t.id]) { this.data[t.id] = buildTab(t, c.text); this.old[t.id] = c.at; } } catch (e) {}
  },
  slot() { return new Promise(r => { this.active < 6 ? (this.active++, r()) : this.queue.push(r); }); },
  free() { const n = this.queue.shift(); n ? n() : this.active--; },
  async _fetch(gid) {
    let last;
    for (let a = 0; a < 3; a++) {
      if (a) await new Promise(r => setTimeout(r, 700 * 2 ** a + Math.random() * 400));
      await this.slot();
      try {
        const r = await fetch(csvUrl(gid), { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout?.(20000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const t = await r.text();
        if (/^\s*</.test(t)) throw new Error('الشيت مش متاح للعرض العام');
        return t;
      } catch (e) { last = e; } finally { this.free(); }
    }
    throw last;
  },
  async _load(tab) {
    const k = 'cafm:tab:' + tab.gid;
    try {
      const text = await this._fetch(tab.gid);
      this.data[tab.id] = buildTab(tab, text);
      delete this.error[tab.id]; delete this.stale[tab.id]; delete this.old[tab.id];
      this.fetchedAt = new Date();
      try { localStorage.setItem(k, JSON.stringify({ at: Date.now(), text })); } catch (e) {}
    } catch (e) {
      // تغيّر شكل الشيت لازم يبان للمستخدم، ومايتغطاش بنسخة قديمة
      if (e instanceof SheetShapeError) { delete this.data[tab.id]; this.error[tab.id] = e.message; throw e; }
      let old = null; try { old = JSON.parse(localStorage.getItem(k)); if (old) this.data[tab.id] = buildTab(tab, old.text); } catch (x) { old = null; }
      if (!old) { this.error[tab.id] = navigator.onLine ? 'تعذر الوصول للشيت. جرّب التحديث بعد شوية.' : 'مفيش اتصال بالإنترنت.'; throw e; }
      this.stale[tab.id] = old.at;
    }
    return this.data[tab.id];
  },
};
