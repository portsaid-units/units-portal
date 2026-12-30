/* رسوم بيانية بدون أي مكتبة خارجية */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 });
const TONE_COLOR = { good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', info: 'var(--c1)', mute: 'var(--mute)', sign: 'var(--c7)' };
const OTHER = 'أخرى';

/* اللون بيتبع القيمة نفسها (من كل البيانات مش المفلترة) */
function colorMap(names) {
  const tones = names.map(toneOf), known = names.every(n => Object.values(TONES).flat().includes(n) || /معلق|مؤجل|يحتاج|الانتظار/.test(n));
  if (known && new Set(tones).size === names.length) return Object.fromEntries(names.map((n, i) => [n, TONE_COLOR[tones[i]]]));
  return Object.fromEntries(names.map((n, i) => [n, n === OTHER || i > 6 ? 'var(--mute)' : `var(--c${i + 1})`]));
}
function tally(rows, get, val) {
  const m = new Map();
  for (const r of rows) { const k = get(r); if (!k) continue; const v = val ? val(r) : 1; if (v == null) continue; m.set(k, (m.get(k) || 0) + v); }
  return [...m].sort((a, b) => b[1] - a[1]);
}
const dataTable = (head, rows) => `<table class="mini"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(typeof c === 'number' ? fmt(c) : c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const card = (title, body, table, wide) => `<section class="card chart${wide ? ' wide' : ''}"><header><h3>${esc(title)}</h3><button type="button" class="swap" aria-pressed="false">جدول</button></header><div class="plot">${body}</div><div class="alt" hidden>${table}</div></section>`;
const legend = (names, colors, vals) => `<ul class="legend">${names.map((n, i) => `<li><i style="background:${colors[n]}"></i><span>${esc(n)}</span>${vals ? `<b>${fmt(vals[i])}</b>` : ''}</li>`).join('')}</ul>`;

function barChart(title, items, { unit = '', top = 10, filterCol = '' } = {}) {
  const shown = items.slice(0, top), max = Math.max(...shown.map(x => x[1]), 1), rest = items.length - shown.length;
  const el = filterCol ? 'button' : 'div';
  const body = `<div class="hbars">${shown.map(([n, v]) => `<${el} ${filterCol ? `type="button" data-fcol="${esc(filterCol)}" data-fval="${esc(n)}"` : 'tabindex="0"'} class="hbar" data-tip="${esc(n)}|${fmt(v)} ${esc(unit)}"><span class="hl">${esc(n)}</span><span class="ht"><i style="width:${v / max * 100}%"></i></span><b>${fmt(v)}${unit === '%' ? '%' : ''}</b></${el}>`).join('')}</div>${rest > 0 ? `<p class="hint">أعلى ${top} من ${items.length}. الباقي في الجدول.</p>` : ''}`;
  return card(title + (unit && unit !== '%' ? ` (${unit})` : ''), body, dataTable(['البند', unit || 'العدد'], items));
}
function donutChart(title, items, colors) {
  const total = items.reduce((a, x) => a + x[1], 0), R = 42, C = 2 * Math.PI * R; let off = 0;
  const arcs = items.map(([n, v]) => {
    const len = v / total * C, gap = items.length > 1 ? 1.6 : 0, p = Math.round(v / total * 100);
    const s = `<circle r="${R}" cx="60" cy="60" fill="none" style="stroke:${colors[n]}" stroke-width="15" stroke-dasharray="${Math.max(len - gap, .8)} ${C}" stroke-dashoffset="${-off}" tabindex="0" data-tip="${esc(n)}|${fmt(v)} (${p}%)"/>`;
    off += len; return s;
  }).join('');
  const body = `<div class="donut"><div class="ring"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(title + ': ' + items.map(x => x[0] + ' ' + x[1]).join('، '))}"><g transform="rotate(-90 60 60)">${arcs}</g></svg><div class="mid"><b>${fmt(total)}</b><small>الإجمالي</small></div></div>${legend(items.map(x => x[0]), colors, items.map(x => x[1]))}</div>`;
  return card(title, body, dataTable(['البند', 'العدد', 'النسبة'], items.map(([n, v]) => [n, v, Math.round(v / total * 100) + '%'])));
}
function niceMax(m) { const steps = [4, 8, 12, 16, 20, 40, 60, 80, 100, 200, 400, 1000]; return steps.find(s => s >= m) || Math.ceil(m / 1000) * 1000; }
/* bins: [{label, tip, values:{series:n}}] */
function columnChart(title, bins, series, colors) {
  const sum = b => series.reduce((a, s) => a + (b.values[s] || 0), 0), max = niceMax(Math.max(...bins.map(sum), 1));
  const grid = [1, .75, .5, .25, 0].map(f => `<span style="bottom:${f * 100}%"><em>${fmt(max * f)}</em></span>`).join('');
  const cols = bins.map(b => {
    const t = sum(b), tip = [b.tip, ...series.filter(s => b.values[s]).map(s => `${s}: ${b.values[s]}`)];
    return `<div class="col" tabindex="0" data-tip="${esc(tip.join('|'))}${t ? '' : '|لا يوجد'}"><div class="stack" style="height:${t / max * 100}%">${series.filter(s => b.values[s]).reverse().map(s => `<i style="flex:${b.values[s]};background:${colors[s]}"></i>`).join('')}</div><span class="cl">${esc(b.label)}</span></div>`;
  }).join('');
  const body = `${series.length > 1 ? legend(series, colors) : ''}<div class="columns${bins.length > 8 ? ' many' : ''}"><div class="grid">${grid}</div>${cols}</div>`;
  return card(title, body, dataTable(['الفترة', ...series], bins.map(b => [b.tip, ...series.map(s => b.values[s] || 0)])), true);
}
function timeBins(sets, daily) { // sets: [{rows, col, get(row)->series}]
  const m = new Map();
  for (const { rows, col, get } of sets) for (const r of rows) {
    const d = r['@' + col] || (!daily && col === D && r._cm); if (!d) continue; const k = daily ? d : d.slice(0, 7);
    if (!m.has(k)) m.set(k, {}); const s = get(r); m.get(k)[s] = (m.get(k)[s] || 0) + 1;
  }
  let keys = [...m.keys()].sort();
  if (!daily && keys.length > 1) { // الشهور الفاضية لازم تبان صفر
    const out = []; let [y, mo] = keys[0].split('-').map(Number); const last = keys.at(-1);
    for (let i = 0; i < 60; i++) { const k = `${y}-${String(mo).padStart(2, '0')}`; out.push(k); if (k === last) break; if (++mo > 12) { mo = 1; y++; } }
    keys = out;
  }
  keys = keys.slice(daily ? -14 : -12);
  return keys.map(k => { const [y, mo, d] = k.split('-'); return { label: daily ? `${+d}/${+mo}` : AR_MONTHS[mo - 1], tip: daily ? fmtDate(k) : `${AR_MONTHS[mo - 1]} ${y}`, values: m.get(k) || {} }; });
}

/* رسوم تابة كاملة: rows = المفلترة ، all = الكل (لتثبيت الألوان) */
function tabCharts(tab, data, rows) {
  const has = c => data.cols.some(x => x.key === c), all = data.rows;
  return (tab.charts || []).map(c => {
    if (c.t === 'months' || c.t === 'days') {
      if (!has(D) || (c.by && !has(c.by))) return '';
      const names = c.by ? tally(all, r => r[c.by]).map(x => x[0]) : ['العدد'];
      const bins = timeBins([{ rows, col: D, get: r => c.by ? r[c.by] : 'العدد' }], c.t === 'days');
      return bins.length ? columnChart(c.title, bins, names.filter(n => bins.some(b => b.values[n])), c.by ? colorMap(names) : { 'العدد': 'var(--c1)' }) : '';
    }
    if (!has(c.col) || (c.value && !has(c.value))) return '';
    const get = r => r[c.col] && (c.map ? c.map(r[c.col]) : r[c.col]);
    if (c.t === 'bar') {
      const items = tally(rows, get, c.value && (r => num(r[c.value]))).filter(x => x[1] > 0 || c.keepZero);
      return items.length ? barChart(c.title, items, { unit: c.unit, top: c.top, filterCol: !c.map && tab.filters.includes(c.col) ? c.col : '' }) : '';
    }
    const order = tally(all, get).map(x => x[0]), keep = new Set(order.length > 6 ? order.slice(0, 5) : order);
    const g2 = r => { const v = get(r); return v && (keep.has(v) ? v : OTHER); };
    const items = tally(rows, g2);
    return items.length ? donutChart(c.title, items, colorMap([...keep, ...(order.length > keep.size ? [OTHER] : [])])) : '';
  }).join('');
}
