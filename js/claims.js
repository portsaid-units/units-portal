/* المستخلصات: قطع الغيار شهر بشهر من تابة «المستخلصات»، وعروض الأسعار، ومستخلصات الدعم الفني جوه صفحة الدعم الفني.
   المرفقات ملفات PDF في files/claims. ملف جديد = سطر جديد هنا. */
const CLAIM_FILES = { parts: {}, maintenance: {}, support: { '2026-09': 'support-2026-09.pdf', '2026-10': 'support-2026-10.pdf' },
  quotes: { POQ150: 'poq150.pdf', POQ151: 'poq151.pdf', POQ153: 'poq153.pdf', POQ155: 'poq155.pdf', POQ156: 'poq156.pdf' } };
const CU = 'الإجمالي', CM = 'الشهر', CI = 'البند', CD = 'تاريخ التركيب';
const egp = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ج.م';
const total = rows => rows.reduce((a, r) => a + (num(r[CU]) || 0), 0);
function monthKey(s) { const m = latin(s || '').match(/(\S+)\s+(\d{4})/), i = m ? AR_MONTHS.findIndex(x => norm(x) === norm(m[1])) : -1; return i < 0 ? '' : `${m[2]}-${String(i + 1).padStart(2, '0')}`; }
const monthName = k => `${AR_MONTHS[k.slice(5) - 1]} ${k.slice(0, 4)}`;

/* التابة فيها 3 جداول جنب بعض: القطع A:G ، إجماليات الشيت H:I ، عروض الأسعار K:Q */
PARSERS.claims = (raw, tab) => {
  const h = findHeader(raw, tab.anchors), q = raw[h].indexOf('رقم العرض');
  const cols = colsFrom(raw[h], 7).map(c => c.key === 'الوحدة / المركز' ? { ...c, key: F } : c);
  const rows = toRows(raw, h + 1, cols, {}).filter(r => r[CI]);
  rows.forEach(r => { r._m = monthKey(r[CM]); });
  const quotes = q < 0 ? [] : raw.slice(h + 1).filter(r => /^POQ/i.test(r[q] || '')).map(r => ({ no: r[q], date: r[q + 1], what: r[q + 2], place: r[q + 3], sum: num(r[q + 4]) || 0, st: r[q + 5] }));
  const sheet = {}; raw.slice(h).forEach(r => { const m = (r[7] || '').match(/^إجمالي\s+(\S+)$/), v = num(r[8]); if (m && v != null) sheet[norm(m[1])] = v; });
  return { header: h + 1, cols, rows, quotes, sheet };
};

const pdfLink = (file, name) => file ? `<a class="btn ghost" href="files/claims/${file}" download="${esc(name)}.pdf">${icon('down')}تحميل PDF</a>` : '<span class="badge mute">المرفق لسه متضافش</span>';
const fileList = items => `<ul class="alist files">${items.map(([name, file, sub]) => `<li>${icon('box')}<div><b>${esc(name)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${pdfLink(file, name)}</li>`).join('')}</ul>`;
const plainTable = (heads, rows) => `<div class="scroll"><table class="data"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(heads[i])}">${c || '<span class="nil">–</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const dateCell = s => { const d = parseDate(s); return d ? `<time dir="ltr">${fmtDate(d)}</time>` : esc(s); };

function claimsPage(d, params) {
  const months = [...new Set(d.rows.map(r => r._m).filter(Boolean))].sort().reverse(), st = UI.claims ||= { m: months[0] || 'all', q: '', all: false };
  if (params?.get('q')) { st.q = params.get('q'); st.m = 'all'; }
  if (params?.get('m')) st.m = params.get('m');
  if (st.m !== 'all' && !months.includes(st.m)) st.m = months[0] || 'all';
  const odd = d.rows.filter(r => !r._m).length;
  main.innerHTML = head(TAB.claims.title, TAB.claims.desc) + `<h2 class="sec">مستخلصات قطع الغيار</h2>` + (d.rows.length ? `
    <div class="tools"><div class="wdays" role="group" aria-label="اختيار الشهر">${[...months.map(m => [m, monthName(m)]), ['all', 'كل الشهور']].map(([v, t]) => `<button type="button" data-cm="${v}" aria-pressed="${st.m === v}">${t}</button>`).join('')}</div>
    <label class="grow"><span>بحث في البنود</span><input type="search" id="cq" value="${esc(st.q)}" placeholder="اسم البند أو الوحدة"></label></div>
    ${odd ? `<p class="hint">تنبيه: ${odd} بند شهره فاضي أو مش مفهوم في الشيت، وبيظهر في «كل الشهور» بس.</p>` : ''}<div id="cres"></div>` : empty('مفيش بنود لسه', 'البنود بتظهر أول ما تتسجل في تابة «المستخلصات».'))
    + quotesHTML(d.quotes) + `<h2 class="sec">مستخلصات الصيانة</h2>${Object.keys(CLAIM_FILES.maintenance).length ? `<section class="card">${fileList(Object.entries(CLAIM_FILES.maintenance).map(([m, f]) => ['مستخلص صيانة ' + monthName(m), f]))}</section>` : empty('لسه مفيش مستخلصات صيانة', 'هتظهر هنا أول ما ملفاتها تتضاف.')}`;
  if (d.rows.length) drawClaims(d, st);
}
function drawClaims(d, st) {
  const words = norm(st.q).split(' ').filter(Boolean), inMonth = d.rows.filter(r => st.m === 'all' || r._m === st.m);
  const rows = inMonth.filter(r => { const t = norm([r[CI], r[F], r[CD]].join(' ')); return words.every(w => t.includes(w)); });
  const sum = total(rows), val = r => num(r[CU]), byUnit = tally(rows, r => r[F], val), byItem = tally(rows, r => r[CI], val), months = [...new Set(d.rows.map(r => r._m).filter(Boolean))].sort();
  const want = st.m === 'all' ? null : d.sheet[norm(AR_MONTHS[st.m.slice(5) - 1])], full = total(inMonth);
  const shown = st.all ? rows : rows.slice(0, PAGE), files = st.m === 'all' ? months.slice().reverse() : [st.m];
  $('#cres').innerHTML = !rows.length ? empty('مفيش نتائج', 'جرّب كلمة تانية.') : `
    <div class="kpis">${kpi('إجمالي المستخلص', egp(sum).replace(' ج.م', ' <small>ج.م</small>'))}${kpi('عدد البنود', rows.length)}${kpi('عدد الوحدات', byUnit.length)}${kpi('أعلى وحدة', esc(byUnit[0][0]), esc(egp(byUnit[0][1])))}</div>
    ${want != null && Math.abs(want - full) > .05 ? `<p class="hint">تنبيه: مجموع البنود ${egp(full)}، والإجمالي المكتوب في الشيت ${egp(want)}.</p>` : ''}
    <div class="charts">${st.m === 'all' ? barChart('قيمة المستخلصات حسب الشهر', months.map(m => [monthName(m), total(rows.filter(r => r._m === m))]), { unit: 'ج.م' }) : ''}${barChart('القيمة حسب الوحدة', byUnit, { unit: 'ج.م' })}${barChart('أعلى البنود قيمة', byItem, { unit: 'ج.م' })}${barChart('أكتر الوحدات بنودًا', tally(rows, r => r[F]), { top: 8 })}</div>
    <section class="card tablecard"><header><h3>البنود <small>${rows.length}</small></h3>${rows.length > PAGE ? `<button class="btn ghost" type="button" id="call">${st.all ? 'عرض أول ' + PAGE : 'عرض الكل'}</button>` : ''}</header>
    ${plainTable([...(st.m === 'all' ? [CM] : []), CD, 'الوحدة / المركز', CI, 'العدد', 'سعر الوحدة', CU], shown.map(r => [...(st.m === 'all' ? [esc(r[CM])] : []), dateCell(r[CD]), unitLink(r[F]), esc(r[CI]), esc(r['العدد']), num(r['سعر الوحدة']) == null ? '' : `<span class="n">${egp(num(r['سعر الوحدة']))}</span>`, num(r[CU]) == null ? '' : `<span class="n">${egp(num(r[CU]))}</span>`]))}</section>
    <section class="card"><header><h3>تحميل المرفقات</h3></header>${fileList(files.map(m => ['مستخلص قطع غيار ' + monthName(m), CLAIM_FILES.parts[m], 'النسخة الممضية والمختومة']))}</section>`;
  fitScroll();
}
function quotesHTML(qs) {
  if (!qs.length) return '';
  const file = q => CLAIM_FILES.quotes[(q.no.match(/^POQ\d+/i) || [''])[0].toUpperCase()], sts = tally(qs, q => q.st);
  return `<h2 class="sec">عروض أسعار قطع الغيار</h2><div class="kpis">${kpi('إجمالي العروض', egp(qs.reduce((a, q) => a + q.sum, 0)).replace(' ج.م', ' <small>ج.م</small>'), 'قبل ضريبة 14%')}${kpi('عدد العروض', qs.length)}${sts.map(([s, n]) => kpi(s, n)).join('')}</div>
    <div class="charts">${barChart('قيمة كل عرض', qs.map(q => [`${q.no} ${q.what}`, q.sum]).sort((a, b) => b[1] - a[1]), { unit: 'ج.م' })}${donutOf('حالة العروض', qs, q => q.st)}</div>
    <section class="card tablecard"><header><h3>العروض <small>${qs.length}</small></h3></header>${plainTable(['رقم العرض', 'التاريخ', 'البيان', 'المكان', 'الإجمالي قبل الضريبة', 'الحالة', 'المرفق'], qs.map(q => [`<b dir="ltr">${esc(q.no)}</b>`, dateCell(q.date), esc(q.what), unitLink(q.place), `<span class="n">${egp(q.sum)}</span>`, badge(q.st), pdfLink(file(q), `عرض سعر ${q.no}`)]))}</section>`;
}
/* جوه صفحة الدعم الفني: كل زيارة نتيجتها بتبدأ بـ «مستخلص <شهر> <سنة>:» */
function supportClaims(d) {
  const by = {}; for (const r of d.rows) { const m = (r['نتيجة الزيارة'] || '').match(/^مستخلص\s+(\S+\s+\d{4})/), k = m && monthKey(m[1]); if (k) (by[k] ||= []).push(r); }
  const keys = [...new Set([...Object.keys(by), ...Object.keys(CLAIM_FILES.support)])].sort().reverse(); if (!keys.length) return '';
  return `<h2 class="sec">مستخلصات الدعم الفني</h2><section class="card">${fileList(keys.map(k => { const v = by[k] || [], done = count(v, r => isClosed(r[S])); return ['مستخلص دعم فني ' + monthName(k), CLAIM_FILES.support[k], `${v.length} زيارات: ${done} تم و${v.length - done} معلق`]; }))}</section>`;
}
main.addEventListener('click', e => {
  const b = e.target.closest('button'), d = Store.data.claims, st = UI.claims; if (!b || !d || !st || !/^#\/claims\b/.test(location.hash)) return;
  if (b.dataset.cm) { st.m = b.dataset.cm; st.all = false; document.querySelectorAll('[data-cm]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawClaims(d, st); }
  else if (b.id === 'call') { st.all = !st.all; drawClaims(d, st); }
});
main.addEventListener('input', e => { if (e.target.id === 'cq') { UI.claims.q = e.target.value; UI.claims.all = false; drawClaims(Store.data.claims, UI.claims); } });
