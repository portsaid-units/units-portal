/* الواجهة: القائمة، التنقل، والصفحات */
const $ = (s, el = document) => el.querySelector(s);
const main = $('#main');
const ICONS = {
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', wrench: 'M14.500 6.500a4 4 0 0 1 5-5l-2.500 2.500 3 3L22.500 4.500a4 4 0 0 1-5.500 5L8 18.500a2.100 2.100 0 0 1-3-3z',
  shield: 'M12 3l8 3v6c0 4.500-3.400 7.800-8 9-4.600-1.200-8-4.500-8-9V6zM9 12l2 2 4-4', pause: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M10 9v6M14 9v6',
  check: 'M4 5h16v15H4zM8 3v4M16 3v4M8.500 13l2.500 2.500 4.500-5', siren: 'M6 18v-5a6 6 0 0 1 12 0v5M4 21h16v-3H4zM12 2v2M3.500 6l1.500 1M20.500 6L19 7',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 1.500-2 2.500-4 2.500',
  bolt: 'M13 2L4.500 13.500H11L10 22l8.500-11.500H12z', battery: 'M3 8h15v9H3zM21 11v3M7 11v3M11 11v3', flame: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1.500-2 .5-6 2-9.500z',
  gauge: 'M4 18a9 9 0 1 1 16 0M12 14l4-5M12 14h.01', plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4', route: 'M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 19h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7',
  truck: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4', box: 'M12 3l8.500 4.500v9L12 21l-8.500-4.500v-9zM3.500 7.500L12 12l8.500-4.500M12 12v9',
  list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01', calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  building: 'M5 21V4h10v17M15 10h4v11M3 21h18M8.500 8h3M8.500 12h3M8.500 16h3', database: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  book: 'M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14', menu: 'M4 6h16M4 12h16M4 18h16', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4', refresh: 'M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4l2.500-2.500M21 20v-5.500h-5.500',
  moon: 'M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z', alert: 'M12 4l9.500 16h-19zM12 10v4M12 17h.01', good: 'M5 12.500l4.500 4.500L19 7.500', bad: 'M6 6l12 12M18 6L6 18', info: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', mute: 'M6 12h12', sign: 'M4 20h16M6 16l1-4 9-9 3 3-9 9z', warn: 'M12 6v7M12 17.500h.01', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', back: 'M9 5l7 7-7 7',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const badge = s => { const t = toneOf(s); return `<span class="badge ${t}">${icon(t)}${esc(s || 'غير محددة')}</span>`; };
/* سبب التعليق تحت الحالة. مش مكتوب في الشيت: بيتقال كده صراحة */
const why = r => { const s = r[S] || ''; return isClosed(s) || !r[WHY] && s !== 'معلق' ? '' : `<small class="why">${esc(r[WHY] || 'السبب غير مسجل')}${r[PAPER] ? '' : paperLink(r)}</small>`; };
/* مكان الورقة في ملف المستخلص. عارض Drive ممكن يفتح من أول صفحة، فرقم الصفحة مكتوب جنب اللينك */
const pageLink = (file, n) => file ? ` <a href="${/^https:/.test(file) ? '' : 'files/claims/'}${file}#page=${n}" target="_blank" rel="noopener noreferrer">اضغط هنا</a> (ص ${n})` : '';
const paperLink = r => { const m = (r[PAPER_AT] || '').match(/^(صيانة|دعم) (\S+) ص (\d+)$/), files = m && CLAIM_FILES[m[1] === 'دعم' ? 'support' : 'maintenance'], k = m && Object.keys(files).sort().reverse().find(x => norm(AR_MONTHS[x.slice(5) - 1]) === norm(m[2])); return k ? pageLink(files[k], m[3]) : ''; };
/* ختم أو توقيع ناقص في الورقة: خط صغير بلون لوحده */
const paper = r => r[PAPER] ? `<small class="paper">${esc(r[PAPER])}${paperLink(r)}</small>` : '';
const under = r => why(r) + paper(r);
const link = (id, q) => `#/${id}` + (q ? '?' + new URLSearchParams(q) : '');
const unitName = v => { const u = Store.data.units?.units; if (!u || !v) return ''; const n = v.replace(/^وحدة\s+/, ''); return u.some(x => x.name === n) ? n : ''; };
const unitLink = v => { const n = unitName(v); return n ? `<a href="#/unit/${encodeURIComponent(n)}">${esc(v)}</a>` : esc(v); };

/* لينك لصف واحد جوه جدول تابته */
const to = (href, html) => `<a class="rowlink" href="${esc(href)}">${html}</a>`;
const rowLink = (id, r, html) => r._row ? `<a class="rowlink" href="${esc(link(id, { row: r._row }))}">${html}</a>` : html;

/* ---------- القائمة ---------- */
function drawNav(active) {
  const item = (id, title, ic, n) => `<a href="#/${id}"${id === active ? ' aria-current="page"' : ''}>${icon(ic)}<span>${title}</span>${n != null ? `<b>${n}</b>` : ''}</a>`;
  const groups = [...new Set(TABS.map(t => t.group))];
  $('#nav').innerHTML = item('home', 'لوحة التحكم', 'home') + item('today', 'أعمال اليوم', 'check') + item('week', 'خطة الأسبوع', 'calendar') + TABS.filter(t => t.top).map(t => item(t.id, t.title, t.icon)).join('') + item('guide', 'دليل استخدام البوابة', 'book') + groups.map(g => `<h2>${g}</h2>` + TABS.filter(t => t.group === g && !t.top).map(t => item(t.id, t.title, t.icon, Store.error[t.id] ? '!' : Store.data[t.id]?.rows.length)).join('')).join('');
}
function drawSync() {
  const n = Object.keys(Store.pending).length, stamp = Object.values(Store.data).map(d => d.stamp).find(Boolean);
  $('#sync').innerHTML = n ? '<i class="dot busy"></i>جاري التحديث…' : Store.fetchedAt ? `<i class="dot"></i><span>اتسحبت ${Store.fetchedAt.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' })}${stamp ? `<small>آخر تعديل بالشيت ${esc(stamp)}</small>` : ''}</span>` : '<i class="dot off"></i>غير متصل';
  $('#refresh').classList.toggle('spin', !!n);
  const st = Object.entries(Store.stale), b = $('#banner'); b.hidden = !st.length;
  if (st.length) b.innerHTML = `${icon('alert')} تعذر تحديث ${st.length === 1 ? `«${TAB[st[0][0]].title}»` : st.length + ' تابات'}. المعروض آخر نسخة محفوظة على جهازك من ${new Date(Math.min(...st.map(x => x[1]))).toLocaleString('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })}.`;
}

/* ---------- عناصر مشتركة ---------- */
const kpi = (label, value, sub, href, tone, ic) => `<${href ? `a href="${esc(href)}"` : 'div'} class="kpi ${tone || ''}"><span class="kl">${ic ? icon(ic) : ''}${esc(label)}</span><strong>${value}</strong>${sub ? `<span class="ks">${sub}</span>` : ''}</${href ? 'a' : 'div'}>`;
const head = (title, desc, extra = '') => `<div class="phead"><div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>${extra}</div>`;
const empty = (t, s) => `<div class="empty">${icon('list')}<b>${esc(t)}</b><p>${esc(s)}</p></div>`;
const failed = id => `<div class="empty err">${icon('alert')}<b>تعذر تحميل «${TAB[id].title}»</b><p>${esc(Store.error[id] || '')}</p><button class="btn" data-retry="${id}">إعادة المحاولة</button></div>`;
const skeleton = '<div class="sk h"></div><div class="kpis">' + '<div class="sk k"></div>'.repeat(4) + '</div><div class="sk t"></div>';
const isLate = r => r['@الديدلاين'] && r['@الديدلاين'] < todayISO() && !isClosed(r[S]);
const money = n => fmt(Math.round(n)) + ' <small>ج.م</small>';
const count = (rows, f) => rows.filter(f).length;

function cellHTML(tab, c, r) {
  const v = r[c.key];
  if (!v && c.key === D && r._cm) return '<span class="nil">بدون تاريخ</span>';
  if (!v) return '<span class="nil">–</span>';
  if (c.key === S || tab.status?.includes(c.key)) return badge(v) + (c.key === S && isLate(r) ? ' <span class="badge bad">' + icon('info') + 'متأخر</span>' : '') + (c.key === S ? under(r) : paper(r));
  if (c.key === PAPER_AT) return `${esc(v)}${paperLink(r).replace(/ \(.*$/, '')}`;
  if (r['@' + c.key]) return `<time dir="ltr">${fmtDate(r['@' + c.key])}</time>`;
  if (c.key === F) return unitLink(v);
  if (isMoneyCol(c.key) && num(v) != null) return `<span class="n">${fmt(num(v))} ج.م</span>`;
  if (isTimeCol(c.key) && num(v) != null) { const m = v.match(/^(\d{1,2}):(\d{2})/); const h = m ? +m[1] + m[2] / 60 : num(v); return `<span class="n" dir="ltr">${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}</span>`; }
  return esc(v);
}

/* الصف كله بيفتح صفحة السجل */
const rowAttr = h => h ? ` class="go" data-href="${esc(h)}"` : '';
const recordHref = (tab, r) => tab.id === 'indicators' ? (unitName(r[F]) ? '#/unit/' + encodeURIComponent(unitName(r[F])) : '') : r._row ? link(tab.id, { row: r._row }) : '';
function recordHTML(tab, d, r) {
  if (!r) return empty('السجل ده مش موجود', 'ممكن يكون اتنقل أو اتشال من الشيت.');
  return `<section class="card record"><header><h3>بيانات السجل</h3><div>${unitName(r[F]) ? `<a class="btn ghost" href="#/unit/${encodeURIComponent(unitName(r[F]))}">${icon('building')}ملف المنشأة</a>` : ''}<a class="btn ghost" href="#/${tab.id}">عرض كل السجلات</a></div></header><dl class="kv">${d.cols.filter(c => c.key !== PAPER).map(c => `<div><dt>${esc(c.label)}</dt><dd>${cellHTML(tab, c, r)}</dd></div>`).join('')}</dl></section>`;
}
/* صفوف ملف المنشأة مجمعة في تابة لوحدها، فبندوّر على أصل السجل في تابات الشغل بالمنشأة وأطول نص */
function sourceRow(name, cells) {
  const v = cells.map(x => (x || '').trim()).sort((a, b) => b.length - a.length)[0] || ''; if (v.length < 5) return null;
  for (const t of TABS) { if (['units', 'static', 'indicators', 'claims'].includes(t.id)) continue; const r = (Store.data[t.id]?.rows || []).find(r => unitName(r[F]) === name && Object.values(r).includes(v)); if (r) return [t, r]; }
  return [];
}
function sourceHref(name, cells) { const x = sourceRow(name, cells); return !x ? '' : x.length ? link(x[0].id, { row: x[1]._row }) : link('search', { q: name }); }
const sourceWhy = (name, cells, v) => { const x = sourceRow(name, cells), r = x?.[1]; return under({ [S]: v.split('|')[0].trim().split(' ')[0], [WHY]: r?.[WHY], [PAPER]: r?.[PAPER], [PAPER_AT]: r?.[PAPER_AT] }); };

/* ---------- صفحة تابة ---------- */
const UI = {}; // حالة الفلاتر لكل تابة
const PAGE = 25;
const tabKpis = {
  corrective: r => [['إجمالي الأعطال', r.length], ['تم إصلاحها', count(r, x => isClosed(x[S])), 'good'], ['مفتوحة', count(r, x => !isClosed(x[S])), 'warn'], ['نسبة الإنجاز', r.length ? Math.round(count(r, x => isClosed(x[S])) / r.length * 100) + '%' : '–']],
  suspended: r => [['إجمالي الأعمال', r.length], ['جاري تنفيذها', count(r, x => x[S] === 'جاري')], ['معلقة', count(r, x => x[S] === 'معلق'), 'warn'], ['منشآت', new Set(r.map(x => x[F])).size]],
  generators: r => [['عدد المولدات', r.length], ['عطلانة', count(r, x => x['حالة المولد'] === 'عطلان'), 'bad'], ['حالتها غير مسجلة', count(r, x => x['حالة المولد'] === 'غير مسجلة')], ['ساعات تشغيلها غير مسجلة', count(r, x => !x['ساعات التشغيل'])]],
  ups: r => [['عدد الأجهزة', r.length], ['سليمة', count(r, x => x[S] === 'سليم'), 'good'], ['تحتاج صيانة', count(r, x => !isClosed(x[S])), 'warn']],
  plans: r => [['إجمالي الزيارات', r.length], ['تمت', count(r, x => isClosed(x[S])), 'good'], ['النهارده', count(r, x => x['@' + D] === todayISO())], ['متأخرة', count(r, isLate), 'bad']],
  vehicles: r => { const s = c => r.reduce((a, x) => a + (num(x[c]) || 0), 0); return [['إجمالي التكلفة', money(s('إجمالي اليوم'))], ['ساعات الحضور', fmt(s('الحضور اليومي – الساعات'))], ['ساعات إضافية', fmt(s('الإضافي – الساعات'))], ['عدد التحركات', r.length]]; },
  orders: r => { const s = f => r.filter(f).reduce((a, x) => a + (num(x['مبلغ عرض السعر']) || 0), 0); return [['عدد الطلبات', r.length], ['إجمالي عروض الأسعار', money(s(() => true))], ['قيمة الموافق عليه', money(s(x => x['الموافقة'] === 'موافق')), 'good'], ['في انتظار الموافقة', count(r, x => x['الموافقة'] === 'في الانتظار'), 'warn']]; },
  support: r => [['عدد السجلات', r.length], ['تم', count(r, x => isClosed(x[S])), 'good'], ['معلق', count(r, x => !isClosed(x[S]) && toneOf(x[S]) !== 'sign'), 'warn'], ['غير ممضية', count(r, x => toneOf(x[S]) === 'sign'), 'sign']],
  drills: r => [['عدد المناورات', r.length], ['سليمة', count(r, x => x['النتيجة'] === 'سليم'), 'good'], ['دقائق التشغيل', fmt(r.reduce((a, x) => a + (num(x['مدة التشغيل']) || 0), 0))]],
  outages: r => [['عدد الانقطاعات', r.length], ['دقائق الانقطاع', fmt(r.reduce((a, x) => a + (num(x['المدة']) || 0), 0))]],
};
const defKpis = r => [['عدد السجلات', r.length], ...(r.length && S in r[0] ? [['تم', count(r, x => isClosed(x[S])), 'good'], ['مفتوحة', count(r, x => !isClosed(x[S])), 'warn'], ['متأخرة عن الديدلاين', count(r, isLate), 'bad']] : [])];

function filterRows(tab, d, st) {
  const q = norm(st.q).split(' ').filter(Boolean);
  let rows = d.rows.filter(r => Object.entries(st.f).every(([c, v]) => !v || (c === '@m' ? (r['@' + D] || r._cm || '').startsWith(v) : r[c] === v)) && (!q.length || (t => q.every(w => t.includes(w)))(norm(d.cols.map(c => r[c.key] + ' ' + (r['@' + c.key] ? fmtDate(r['@' + c.key]) : '')).join(' ')))));
  const [c, dir] = st.sort;
  if (c) {
    const val = r => r['@' + c] ?? (/^[\d.,\s]+(EGP|%)?$|^EGP/.test(latin(r[c] || '')) ? num(r[c]) : r[c] || '');
    rows = rows.slice().sort((a, b) => { const x = val(a), y = val(b); if (x === '' || y === '') return (x === '') - (y === ''); return dir * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'ar')); });
  }
  return rows;
}
function tabPage(tab, d, params) {
  const has = c => d.cols.some(x => x.key === c), dated = d.rows.some(r => r['@' + D]);
  const st = UI[tab.id] ||= { q: '', f: {}, sort: dated ? [D, tab.sort === 'asc' ? 1 : -1] : ['', 1], page: 1, allCols: false };
  if (params && [...params].length) { st.row = +params.get('row') || 0; st.f = Object.fromEntries([...params].filter(([k]) => k !== 'q' && k !== 'row')); st.q = params.get('q') || ''; st.page = 1; } else if (params) st.row = 0;
  const months = [...new Set(d.rows.map(r => (r['@' + D] || r._cm || '').slice(0, 7)).filter(Boolean))].sort().reverse();
  const sel = (key, label, opts) => `<label><span>${esc(label)}</span><select data-f="${esc(key)}"><option value="">الكل</option>${opts.map(([v, t]) => `<option value="${esc(v)}"${st.f[key] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  let extra = '';
  if (tab.id === 'indicators') extra = `<div class="kpis">${kpi('أعلى نسبة إنجاز', unitLink(d.best) || '–', 'حسب تابة المؤشرات', '', 'good')}${kpi('أقل نسبة إنجاز', unitLink(d.worst) || '–', 'حسب تابة المؤشرات', '', 'warn')}${kpi('أكتر أعمال معلقة', unitLink(d.most) || '–', 'حسب تابة المؤشرات')}${kpi('إجمالي الأعمال المعلقة', fmt(d.rows.reduce((a, r) => a + (num(r['أعمال معلقة']) || 0), 0)), 'مجموع كل المنشآت')}</div>` + overview();
  if (tab.id === 'support') { const n = count(d.rows, r => r[S] === 'غير ممضية'); if (n) extra = `<p class="chips"><a href="${esc(link('support', { [S]: 'غير ممضية' }))}">${icon('sign')}الزيارات غير الممضية (${n})</a></p>`; }
  if (d.rates?.length) extra = `<p class="note">${d.rates.map(([a, b]) => `${esc(a)}: <b>${esc(b)} ج.م</b>`).join(' · ')}</p>`;
  if (st.row) { main.innerHTML = head(tab.title, tab.desc) + recordHTML(tab, d, d.rows.find(r => r._row === st.row)); return; }
  main.innerHTML = head(tab.title, tab.desc) + extra + (d.rows.length ? `
    <div class="tools"><label class="grow"><span>بحث</span><input type="search" id="q" value="${esc(st.q)}" placeholder="كلمة من أي عمود"></label>
      ${tab.filters.filter(has).map(c => sel(c, c, tally(d.rows, r => r[c]).map(([v, n]) => [v, `${v} (${n})`]))).join('')}
      ${months.length > 1 ? sel('@m', 'الشهر', months.map(m => [m, `${AR_MONTHS[m.slice(5) - 1]} ${m.slice(0, 4)}`])) : ''}
      <button class="btn ghost" id="clear" type="button">مسح الفلاتر</button></div>
    <div id="res"></div>` : empty('مفيش سجلات لسه', 'أول ما حد يسجل في تابة «' + tab.title + '» في الشيت، البيانات هتظهر هنا لوحدها.'));
  if (d.rows.length) drawResults(tab, d, st);
}
/* رسوم محسوبة لحظيًا من تابات المصدر جوه صفحة المؤشرات */
function overview() {
  const g = id => Store.data[id]?.rows || [], a = 'تصحيحية', b = 'وقائية';
  const bins = timeBins([{ rows: g('corrective'), col: D, get: () => a }, { rows: g('preventive'), col: D, get: () => b }]);
  return `<div class="charts">${bins.length ? columnChart('الأعطال والزيارات الوقائية شهريًا', bins, [a, b], { [a]: 'var(--c2)', [b]: 'var(--c1)' }) : ''}${donutOf('حالة الأعطال التصحيحية', g('corrective'), r => r[S])}${donutOf('حالة الأعمال المتعلقة', g('suspended'), r => r[S])}${donutOf('حالة أجهزة UPS', g('ups'), r => r[S])}</div>`;
}
function drawResults(tab, d, st) {
  const rows = filterRows(tab, d, st), pages = Math.max(1, Math.ceil(rows.length / PAGE)); st.page = Math.min(st.page, pages);
  const own = d.cols.filter(c => ![WHY, PAPER, PAPER_AT].includes(c.key)), used = own.filter(c => d.rows.some(r => r[c.key])), cols = st.allCols ? own : used, hidden = own.length - used.length;
  const part = rows.slice((st.page - 1) * PAGE, st.page * PAGE), filtered = st.q || Object.values(st.f).some(Boolean);
  const ks = tab.id === 'indicators' ? [] : (tabKpis[tab.id] || defKpis)(rows);
  const lead = cols.find(c => c.key !== F && c.key !== S && d.rows.some(r => (r[c.key] || '').length > 12) && !d.rows.some(r => r['@' + c.key])) || cols[0], long = c => d.rows.some(r => (r[c.key] || '').length > 45);
  const bare = st.f['@m'] ? count(rows, r => !r['@' + D]) : 0;
  const mini = rows.length > 2 ? tabCharts(tab, d, rows) : '';
  $('#res').innerHTML = `${ks.length ? `<div class="kpis">${ks.map(([l, v, t]) => kpi(l, typeof v === 'number' ? fmt(v) : v, '', '', v ? t : '')).join('')}</div>` : ''}
    ${bare ? `<p class="hint">منهم ${bare} بدون تاريخ، محسوبين على الشهر ده لأنهم في ملف المستخلص بتاعه.</p>` : ''}
    ${mini ? `<div class="charts">${mini}</div>` : ''}
    <section class="card tablecard"><header><h3>السجلات <small>${rows.length}${filtered ? ` من ${d.rows.length}` : ''}</small></h3><div>${hidden ? `<button class="btn ghost" id="cols" type="button">${st.allCols ? 'إخفاء الأعمدة الفاضية' : `إظهار ${hidden === 1 ? 'عمود فاضي' : 'الأعمدة الفاضية (' + hidden + ')'}`}</button>` : ''}<button class="btn ghost" id="csv" type="button">${icon('down')}تنزيل CSV</button></div></header>
    ${rows.length ? `<div class="scroll"><table class="data"><thead><tr>${cols.map(c => `<th aria-sort="${st.sort[0] === c.key ? (st.sort[1] > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${esc(c.key)}">${esc(c.label)}</button></th>`).join('')}</tr></thead>
    <tbody>${part.map(r => `<tr${rowAttr(recordHref(tab, r))}>${cols.map(c => `<td data-l="${esc(c.label)}"${long(c) ? ' class="long"' : ''}${r[c.key] ? '' : ' data-nil'}>${c === lead && r[c.key] && c.key !== F && recordHref(tab, r) ? to(recordHref(tab, r), cellHTML(tab, c, r)) : cellHTML(tab, c, r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${pages > 1 ? `<footer class="pager"><button class="btn ghost" data-page="${st.page - 1}" ${st.page < 2 ? 'disabled' : ''}>السابق</button><span>صفحة ${st.page} من ${pages}</span><button class="btn ghost" data-page="${st.page + 1}" ${st.page >= pages ? 'disabled' : ''}>التالي</button></footer>` : ''}` : empty('مفيش نتائج', 'جرّب كلمة تانية أو امسح الفلاتر.')}</section>`;
  fitScroll();
}
function exportCSV(tab, d, rows) {
  const q = v => { v = String(v || ''); if (/^[=+@\t]|^-\D/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const txt = '\uFEFF' + [d.cols.map(c => q(c.label)), ...rows.map(r => d.cols.map(c => q(r['@' + c.key] ? fmtDate(r['@' + c.key]) : r[c.key])))].map(r => r.join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv' })); a.download = `${tab.title} ${todayISO()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- الرئيسية ---------- */
const HOME = ['corrective', 'preventive', 'suspended', 'generators', 'ups', 'orders', 'plans', 'fire', 'notes', 'emergency'];
function homePage() {
  const g = id => Store.data[id]?.rows, na = (id, f) => { const r = g(id); return r ? f(r) : kpi(TAB[id].title, '–', 'تعذر التحميل', link(id)); };
  const open = r => !isClosed(r[S]), t0 = todayISO(), t7 = todayISO(7);
  const kpis = [
    na('corrective', r => kpi('أعطال تصحيحية', r.length, `${count(r, open)} مفتوحة · ${count(r, x => !open(x))} تم إصلاحها`, link('corrective'), '', 'wrench')),
    na('corrective', r => kpi('نسبة إنجاز الأعطال', r.length ? Math.round(count(r, x => !open(x)) / r.length * 100) + '%' : '–', `<span class="meter"><i style="width:${r.length ? count(r, x => !open(x)) / r.length * 100 : 0}%"></i></span>`, link('corrective'), '', 'good')),
    na('suspended', r => kpi('أعمال متعلقة', r.length, `${count(r, x => x[S] === 'معلق')} معلقة · ${count(r, x => x[S] === 'جاري')} جاري تنفيذها`, link('suspended'), '', 'pause')),
    na('orders', r => kpi('طلبات في انتظار الموافقة', count(r, x => x['الموافقة'] === 'في الانتظار'), `بقيمة ${money(r.filter(x => x['الموافقة'] === 'في الانتظار').reduce((a, x) => a + (num(x['مبلغ عرض السعر']) || 0), 0))}`, link('orders', { 'الموافقة': 'في الانتظار' }), '', 'box')),
    na('generators', r => { const b = count(r, x => x['حالة المولد'] === 'عطلان'); return kpi('مولدات عطلانة', b, `من ${r.length} · ${count(r, x => x['حالة المولد'] === 'غير مسجلة')} حالتها غير مسجلة`, link('generators', b ? { 'حالة المولد': 'عطلان' } : null), b ? 'bad' : '', 'bolt'); }),
    na('ups', r => { const b = count(r, open); return kpi('UPS تحتاج صيانة', b, `من ${r.length} جهاز`, link('ups', b ? { [S]: 'يحتاج صيانة' } : null), b ? 'warn' : '', 'battery'); }),
    na('preventive', r => kpi('زيارات وقائية', r.length, `${count(r, x => (x['@' + D] || '').slice(0, 7) === t0.slice(0, 7))} في الشهر الحالي`, link('preventive'), '', 'shield')),
    na('plans', r => kpi('زيارات النهارده', count(r, x => x['@' + D] === t0), `${count(r, x => open(x) && x['@' + D] > t0 && x['@' + D] <= t7)} في السبع أيام الجاية${count(r, isLate) ? ` · ${count(r, isLate)} متأخرة` : ''}`, link('plans'), '', 'route')),
  ].join('');
  const A = [], add = (id, f, txt, st) => (g(id) || []).filter(f).forEach(r => A.push({ id, r, txt: txt(r), st: st(r) }));
  add('emergency', open, r => r['وصف البلاغ'], r => r[S]);
  add('generators', r => r['حالة المولد'] === 'عطلان', r => r['ملاحظات'] || 'مولد عطلان', r => r['حالة المولد']);
  add('fire', open, r => `${r['العنصر']}${r['ملاحظات'] ? ': ' + r['ملاحظات'] : ''}`, r => r[S]);
  add('notes', r => open(r) && r['@الديدلاين'] && r['@الديدلاين'] <= t7, r => `${r['المطلوب']} (قبل ${fmtDate(r['@الديدلاين'])})`, r => isLate(r) ? 'متأخر' : r[S]);
  add('ups', open, r => `UPS ${r['جهاز UPS والقدرة']}${r['ملاحظات'] ? ': ' + r['ملاحظات'] : ''}`, r => r[S]);
  add('corrective', open, r => r['وصف العطل'], r => r[S]);
  const attention = A.length ? `<ul class="alist">${A.slice(0, 9).map(a => `<li>${icon(TAB[a.id].icon)}<div><b>${unitLink(a.r[F])}</b><p>${rowLink(a.id, a.r, esc(a.txt))}</p></div><div class="wst">${badge(a.st)}${a.st === a.r[S] ? under(a.r) : ''}</div></li>`).join('')}</ul>${A.length > 9 ? `<p class="hint">و${A.length - 9} بنود تانية في صفحاتها.</p>` : ''}` : empty('مفيش حاجة مستعجلة', 'كل المسجل سليم.');
  const next = (g('plans') || []).filter(r => open(r) && r['@' + D] >= t0).sort((a, b) => a['@' + D].localeCompare(b['@' + D]));
  const days = [...new Set(next.map(r => r['@' + D]))].slice(0, 2);
  const visits = days.length ? days.map(d => `<h4>${d === t0 ? 'النهارده' : d === todayISO(1) ? 'بكرة' : ''} <time dir="ltr">${fmtDate(d)}</time></h4><ul class="vlist">${next.filter(r => r['@' + D] === d).slice(0, 5).map(r => `<li><b>${unitLink(r[F])}</b><span>${rowLink('plans', r, esc(r['العمل المطلوب']))}</span><em>${esc(r['المجموعة'] === '—' ? 'بدون مجموعة' : r['المجموعة'])}</em></li>`).join('')}</ul>${count(next, r => r['@' + D] === d) > 5 ? `<p class="hint">و${count(next, r => r['@' + D] === d) - 5} زيارات كمان</p>` : ''}`).join('') : empty('مفيش زيارات مخططة', 'ضيف الزيارات في تابة الخطط وخط السير.');
  const co = Store.data.corrective, pr = Store.data.preventive, su = Store.data.suspended;
  const series = ['تصحيحية', 'وقائية'], bins = timeBins([{ rows: co?.rows || [], col: D, get: () => series[0] }, { rows: pr?.rows || [], col: D, get: () => series[1] }]);
  const bad = HOME.filter(id => Store.error[id] && !Store.data[id]);
  const groups = [...new Set(TABS.map(t => t.group))];
  const launch = `<nav class="launch" aria-label="صفحات الموقع">${groups.map(x => `<div><h2>${x}</h2><div class="lgrid">${TABS.filter(t => t.group === x).map(t => `<a href="#/${t.id}">${icon(t.icon)}<span>${t.title}</span></a>`).join('')}</div></div>`).join('')}</nav>`;
  main.innerHTML = `<div class="hero"><div><h1>لوحة التحكم</h1><p>ملخص صيانة الوحدات الصحية والمخازن ببورسعيد</p></div><div class="clock"><b id="ctime"></b><span id="cdate"></span></div><a class="btn" href="#/week">${icon('calendar')}خطة الأسبوع</a></div>` + (bad.length ? bad.map(failed).join('') : '') + `<div class="kpis eight">${kpis}</div>${launch}
    <div class="two"><section class="card"><header><h3>محتاج تدخل</h3></header>${attention}</section><section class="card"><header><h3>الزيارات الجاية</h3><a href="#/week">خطة الأسبوع</a></header>${visits}</section></div>
    <div class="charts">${co && pr && bins.length ? columnChart('الأعطال والزيارات الوقائية شهريًا', bins, series, { 'تصحيحية': 'var(--c2)', 'وقائية': 'var(--c1)' }) : ''}
    ${co ? barChart('الأعطال حسب الورشة', tally(co.rows, r => r[W])) : ''}${su?.rows.length ? donutOf('الأعمال المتعلقة حسب السبب', su.rows, r => r['سبب التعليق'] || 'بدون سبب مسجل') : ''}</div>`;
  tick();
}
const donutOf = (title, rows, get) => { const i = tally(rows, get); return i.length ? donutChart(title, i, colorMap(i.map(x => x[0]))) : ''; };
function tick() {
  const t = $('#ctime'); if (!t) return; const n = new Date();
  t.textContent = n.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  $('#cdate').textContent = n.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
setInterval(tick, 1000);

/* ---------- الوحدات ---------- */
function unitsPage(d) {
  const st = UI.units ||= { q: '', only: '' };
  main.innerHTML = head('ملفات الوحدات', TAB.units.desc) + `<div class="tools"><label class="grow"><span>بحث</span><input type="search" id="uq" value="${esc(st.q)}" placeholder="اسم المنشأة أو موديل المعدة"></label><label><span>عرض</span><select id="uo">${[['', 'كل المنشآت'], ['open', 'عندها أعمال مفتوحة'], ['ups', 'UPS يحتاج صيانة'], ['gen', 'مولد عطلان']].map(([v, t]) => `<option value="${v}"${st.only === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div><div id="ures"></div>`;
  drawUnits(d, st);
}
function drawUnits(d, st) {
  const q = norm(st.q), list = d.units.filter(u => norm([u.name, u.gen.model, u.ups.model].join(' ')).includes(q) && (!st.only || (st.only === 'open' ? u.open : st.only === 'ups' ? u.ups.state && !isClosed(u.ups.state) : u.gen.state === 'عطلان')));
  $('#ures').innerHTML = `<p class="hint">${list.length} منشأة</p>` + (list.length ? `<div class="ugrid">${list.map(u => `<a class="card ucard" href="#/unit/${encodeURIComponent(u.name)}"><h3>${esc(u.name)}</h3><dl><div><dt>مفتوح</dt><dd${u.open ? ' class="w"' : ''}>${u.open}</dd></div><div><dt>تم</dt><dd>${u.done}</dd></div><div><dt>زيارات مخططة</dt><dd>${u.planned}</dd></div></dl><p>${icon('bolt')}<span>${esc(u.gen.model || 'مفيش مولد مسجل')}</span>${u.gen.state ? badge(u.gen.state) : ''}</p><p>${icon('battery')}<span>${esc(u.ups.model || 'مفيش UPS مسجل')}</span>${u.ups.state ? badge(u.ups.state) : ''}</p></a>`).join('')}</div>` : empty('مفيش نتائج', 'جرّب اسم تاني.'));
}
function unitPage(d, name) {
  const u = d.units.find(x => x.name === name);
  if (!u) { main.innerHTML = empty('المنشأة دي مش موجودة', 'ارجع لقائمة ملفات الوحدات.'); return; }
  const kv = o => `<dl class="kv">${o.map(([k, v]) => `<div><dt>${k}</dt><dd>${v || '<span class="nil">غير مسجل</span>'}</dd></div>`).join('')}</dl>`, dt = s => { const x = parseDate(s); return x ? fmtDate(x) : esc(s); };
  main.innerHTML = `<a class="crumb" href="#/units">${icon('back')}ملفات الوحدات</a>` + head(u.name, 'ملف المنشأة', `<a class="btn ghost" href="${esc(link('search', { q: u.name }))}">${icon('search')}كل سجلات المنشأة</a>`) + `<div class="kpis">${kpi('أعمال مفتوحة', u.open, '', '', u.open ? 'warn' : '')}${kpi('أعمال تمت', u.done, '', '', u.done ? 'good' : '')}${kpi('زيارات مخططة', u.planned)}</div>
    <div class="two even"><section class="card"><header><h3>المولد</h3></header>${kv([['الموديل', esc(u.gen.model)], ['ساعات التشغيل', esc(u.gen.hours)], ['آخر تغيير', dt(u.gen.last || '')], ['الحالة', u.gen.state && badge(u.gen.state)]])}</section><section class="card"><header><h3>UPS</h3></header>${kv([['الموديل', esc(u.ups.model)], ['آخر تغيير', dt(u.ups.last || '')], ['الحالة', u.ups.state && badge(u.ups.state)]])}</section></div>
    ${u.sections.map(s => `<section class="card tablecard"><header><h3>${esc(s.title)} <small>${s.rows.length}</small></h3></header>${s.rows.length ? `<div class="scroll"><table class="data"><thead><tr>${s.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r => `<tr${rowAttr(sourceHref(u.name, r))}>${s.cols.map((c, i) => { const v = (r[i] || '').replace(/\|?\s*⏰\s*/g, ' ').trim(), iso = parseDate(v); return `<td data-l="${esc(c)}"${v.length > 45 ? ' class="long"' : ''}${v ? '' : ' data-nil'}>${!v ? '<span class="nil">–</span>' : iso ? `<time dir="ltr">${fmtDate(iso)}</time>` : c === S || c === 'النتيجة' ? badge(v) + (c !== S || !s.cols.includes(WHY) ? sourceWhy(u.name, r, v) : '') : esc(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="none">مفيش سجلات</p>'}</section>`).join('')}`;
}
function staticPage(d) {
  const tech = d.blocks.find(b => b.title.startsWith('الفنيين'));
  main.innerHTML = head('البيانات الثابتة', TAB.static.desc) + (tech ? `<div class="charts one">${barChart('الفنيين حسب التخصص', tally(tech.rows, r => r['التخصص']), { top: 15 })}</div>` : '') +
    `<div class="tools"><label class="grow"><span>بحث</span><input type="search" id="sq" placeholder="اسم منشأة أو شخص أو تخصص"></label></div><div class="blocks">` + d.blocks.map(b => { const cols = b.cols.filter(c => b.rows.some(r => r[c.key])); return `<section class="card tablecard"><header><h3>${esc(b.title)} <small>${b.rows.length}</small></h3></header><div class="scroll"><table class="data"><thead><tr>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${cols.map(c => `<td data-l="${esc(c.label)}"${r[c.key] ? '' : ' data-nil'}>${r[c.key] ? (c.key === F ? unitLink(r[c.key]) : esc(r[c.key])) : '<span class="nil">–</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`; }).join('') + '</div>';
}
function searchPage(q) {
  const w = norm(q).split(' ').filter(Boolean); let total = 0;
  const out = !w.length ? '' : TABS.filter(t => Store.data[t.id]?.cols && t.id !== 'indicators').map(t => {
    const d = Store.data[t.id], hits = d.rows.filter(r => { const s = norm(d.cols.map(c => r[c.key]).join(' ')); return w.every(x => s.includes(x)); }); total += hits.length;
    return hits.length ? `<section class="card"><header><h3>${t.title} <small>${hits.length}</small></h3><a href="${esc(link(t.id, { q }))}">افتح في الجدول</a></header><ul class="alist">${hits.slice(0, 4).map(r => `<li>${icon(t.icon)}<div><b>${unitLink(r[F] || r['العربية'] || '')}</b><p>${esc(d.cols.filter(c => r[c.key] && ![F, S, D].includes(c.key)).slice(0, 3).map(c => r[c.key]).join(' · ') || 'افتح السجل').replace(/^.*$/s, x => t.id === 'claims' ? to(link('claims', { q: r[CI] }), x) : t.parse === 'units' || t.id === 'static' ? x : rowLink(t.id, r, x))}</p></div>${r['@' + D] ? `<time dir="ltr">${fmtDate(r['@' + D])}</time>` : ''}</li>`).join('')}</ul></section>` : '';
  }).join('');
  const units = w.length ? (Store.data.units?.units || []).filter(u => w.every(x => norm(u.name).includes(x))) : [];
  main.innerHTML = head(`نتائج «${q}»`, total + ' سجل') + (units.length ? `<p class="chips">${units.map(u => `<a href="#/unit/${encodeURIComponent(u.name)}">${icon('building')}${esc(u.name)}</a>`).join('')}</p>` : '') + (out || (units.length ? '' : empty('مفيش نتائج', 'جرّب كلمة أقصر أو اسم المنشأة.')));
}

/* ---------- التنقل ---------- */
let token = 0;
async function route(keep) {
  const my = ++token, [path, qs] = location.hash.replace(/^#\/?/, '').split('?'), [id = 'home', arg] = (path || 'home').split('/');
  const params = new URLSearchParams(qs || ''), tab = TAB[id === 'unit' ? 'units' : id];
  const need = id === 'home' ? HOME : id === 'week' ? ['plans'] : id === 'today' ? TODAY.map(t => t.id) : id === 'indicators' ? ['indicators', 'corrective', 'preventive', 'suspended', 'ups'] : id === 'search' ? TABS.map(t => t.id) : id === 'claims' && arg === 'support' ? ['claims', 'support'] : id === 'claims' && arg === 'maintenance' ? ['claims', ...WORK_TABS] : tab ? [tab.id] : [];
  drawNav(id === 'unit' ? 'units' : id); closeMenu();
  document.title = (id === 'home' ? 'لوحة التحكم' : id === 'week' ? 'خطة الأسبوع' : id === 'today' ? 'أعمال اليوم' : id === 'search' ? 'بحث' : id === 'guide' ? 'دليل استخدام البوابة' : id === 'unit' ? decodeURIComponent(arg || '') : tab?.title || '') + ' | صيانة الوحدات الصحية – بورسعيد';
  if (!keep) { if (need.some(n => !Store.data[n])) main.innerHTML = skeleton; window.scrollTo(0, 0); }
  await Promise.allSettled(need.map(n => Store.data[n] ? 0 : Store.get(n))); if (my !== token) return;
  drawNav(id === 'unit' ? 'units' : id); drawSync();
  if (id === 'home') return homePage();
  if (id === 'today') return todayPage();
  if (id === 'guide') return guidePage();
  if (id === 'search') return searchPage(params.get('q') || '');
  if (id === 'week') { Store.data.plans ? weekPage(Store.data.plans) : main.innerHTML = failed('plans'); return; }
  if (!tab) { main.innerHTML = empty('الصفحة دي مش موجودة', 'اختار صفحة من القائمة.'); return; }
  const d = Store.data[tab.id]; if (!d) { main.innerHTML = failed(tab.id); return; }
  if (id === 'unit') unitPage(d, decodeURIComponent(arg || '')); else if (id === 'units') unitsPage(d); else if (id === 'static') staticPage(d); else if (id === 'claims') claimsPage(d, keep ? null : params, arg); else tabPage(tab, d, keep ? null : params);
  fitScroll();
}
/* الجدول اللي مايدخلش في عرض الشاشة بيتحول لكروت بدل السكرول الأفقي */
function fitScroll() { document.querySelectorAll('.scroll').forEach(x => { x.classList.remove('cards'); if (x.scrollWidth > x.clientWidth + 1) x.classList.add('cards'); }); }
async function refreshAll(force) {
  const jobs = TABS.map(t => Store.get(t.id, force)); drawSync();
  await Promise.allSettled(jobs); drawSync();
  if (!main.contains(document.activeElement) || !/INPUT|SELECT/.test(document.activeElement.tagName)) await route(true); else drawNav(location.hash.slice(2).split(/[?/]/)[0] || 'home');
}
const current = () => { const t = TAB[location.hash.slice(2).split(/[?/]/)[0]]; return t && [t, Store.data[t.id], UI[t.id]]; };
function closeMenu() { document.body.classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); }

main.addEventListener('input', e => {
  const c = current(); if (!c) return; const [t, d, st] = c, el = e.target;
  if (el.id === 'q') { st.q = el.value; st.page = 1; drawResults(t, d, st); }
  else if (el.dataset.f) { st.f[el.dataset.f] = el.value; st.page = 1; drawResults(t, d, st); }
  else if (el.id === 'uq') { st.q = el.value; drawUnits(d, st); }
  else if (el.id === 'uo') { st.only = el.value; drawUnits(d, st); }
  else if (el.id === 'sq') { const q = norm(el.value); document.querySelectorAll('.blocks tbody tr').forEach(r => { r.hidden = !norm(r.textContent).includes(q); }); document.querySelectorAll('.blocks section').forEach(s => { s.hidden = !s.querySelector('tbody tr:not([hidden])'); }); }
});
main.addEventListener('click', e => {
  const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a,button,input') && !String(getSelection())) { location.hash = tr.dataset.href; return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('swap')) { const c = b.closest('.chart'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'رسم' : 'جدول'; $('.plot', c).hidden = on; $('.alt', c).hidden = !on; return; }
  if (b.dataset.retry) { Store.get(b.dataset.retry, true).catch(() => {}).finally(() => route(true)); drawSync(); return; }
  const c = current(); if (!c || !c[2]) return; const [t, d, st] = c;
  if (b.id === 'clear') { UI[t.id] = null; if (location.hash.includes('?')) location.hash = '#/' + t.id; else tabPage(t, d); }
  else if (b.id === 'cols') { st.allCols = !st.allCols; drawResults(t, d, st); }
  else if (b.id === 'csv') exportCSV(t, d, filterRows(t, d, st));
  else if (b.dataset.sort) { const k = b.dataset.sort; st.sort = [k, st.sort[0] === k ? -st.sort[1] : 1]; drawResults(t, d, st); [...document.querySelectorAll('[data-sort]')].find(x => x.dataset.sort === k)?.focus(); }
  else if (b.dataset.page) { st.page = +b.dataset.page; drawResults(t, d, st); $('.tablecard').scrollIntoView(); }
  else if (b.dataset.fcol) { const k = b.dataset.fcol; st.f[k] = st.f[k] === b.dataset.fval ? '' : b.dataset.fval; st.page = 1; tabPage(t, d); }
});
/* التلميح */
const tip = $('#tip');
function showTip(el, x, y) {
  const [a, ...r] = el.dataset.tip.split('|'); tip.innerHTML = `<b>${esc(a)}</b>${r.map(s => `<span>${esc(s)}</span>`).join('')}`; tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; tip.style.top = (y - h - 14 < 8 ? y + 18 : y - h - 14) + 'px';
}
document.addEventListener('pointermove', e => { const el = e.target.closest?.('[data-tip]'); el ? showTip(el, e.clientX, e.clientY) : (tip.hidden = true); });
document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el && el.matches(':focus-visible')) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); } else tip.hidden = true; });
document.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

$('#menu').innerHTML = icon('menu'); $('#refresh').innerHTML = icon('refresh'); $('#theme').innerHTML = icon('moon'); $('.gs-ic').innerHTML = icon('search');
$('#menu').onclick = () => { const o = document.body.classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); if (o) $('#nav a').focus(); };
$('#scrim').onclick = closeMenu; document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); tip.hidden = true; } });
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
$('#refresh').onclick = () => refreshAll(true);
$('#theme').onclick = () => { const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('cafm:theme', r.dataset.theme); } catch (e) {} };
$('#gsearch').onsubmit = e => { e.preventDefault(); const q = $('#gq').value.trim(); if (q) location.hash = link('search', { q }); };
addEventListener('hashchange', () => route()); addEventListener('resize', fitScroll);
setInterval(() => { if (!document.hidden) refreshAll(true); }, REFRESH_MINUTES * 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Store.fetchedAt && Date.now() - Store.fetchedAt > REFRESH_MINUTES * 60000) refreshAll(true); });
/* البداية بعد تحميل كل ملفات الموقع، علشان الصفحات اللي في ملفات تانية تكون جاهزة */
addEventListener('DOMContentLoaded', () => { Store.warm(); route().then(() => refreshAll(false)); drawSync(); });
