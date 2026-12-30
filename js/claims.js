/* المستخلصات: قطع الغيار شهر بشهر من تابة «المستخلصات»، وعروض الأسعار، ومستخلصات الصيانة، ومستخلصات الدعم الفني. كل نوع في تبويب.
   المرفقات ملفات PDF في files/claims. ملف جديد = سطر جديد هنا. */
const CLAIM_FILES = { parts: { '2026-03': 'https://drive.google.com/file/d/15aCnbw7IWSjHPBiqqeffOpigf4R7-Taw/view', '2026-07': 'https://drive.google.com/file/d/13ylwfEY3JDa4C0Kur027Wn2EXr14J-JH/view', '2026-08': 'https://drive.google.com/file/d/1uzfKfN1vB1R9yIH0ZFUKDrDJdIVRcnyZ/view', '2026-09': 'https://drive.google.com/file/d/1oEPhQeQdvKWPDjEhy7oNbeAoawGKlMSJ/view', '2026-10': 'https://drive.google.com/file/d/13VvBnD_juGp7gPK86_F2OgPSGhI-j8-c/view', '2026-11': 'https://drive.google.com/file/d/1gf54tBxJD5ulCAeMoW5omCgrgsGs_dlX/view' }, /* لينكات خاصة: بتفتح للإيميلات المصرح لها بس */
  partsExtra: { '2026-09': [['مستخلص كباسات التكييف', 'https://drive.google.com/file/d/14wuH8D0I6gLOLSdP9kYq_v8k6gOkuvGS/view']] }, /* ملف تاني لنفس الشهر، خاص برضه */
  maintenance: { '2026-11': 'https://drive.google.com/file/d/1m328-NbWNRjPOv_iIBnWGF3_70HcJqQJ/view' }, support: { '2026-09': 'support-2026-09.pdf', '2026-10': 'support-2026-10.pdf', '2026-11': 'support-2026-11.pdf' },
  quotes: { POQ150: 'poq150.pdf', POQ151: 'poq151.pdf', POQ153: 'poq153.pdf', POQ155: 'poq155.pdf', POQ156: 'poq156.pdf' } };
/* أغلفة الدعم الفني: مساندة وعن الإدارة الهندسية ماضيين، والاعتماد فاضي */
const SUPPORT_COVERS = { '2026-09': 'توقيع «يعتمد» ناقص على الغلاف', '2026-10': 'توقيع «يعتمد» ناقص على الغلاف', '2026-11': 'توقيع «يعتمد» ناقص على الغلاف' };
const CU = 'الإجمالي', CM = 'الشهر', CI = 'البند', CD = 'تاريخ التركيب';
const egp = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ج.م';
const total = rows => rows.reduce((a, r) => a + (num(r[CU]) || 0), 0);
function monthKey(s) { const m = latin(s || '').match(/(\S+)\s+(\d{4})/), i = m ? AR_MONTHS.findIndex(x => norm(x) === norm(m[1])) : -1; return i < 0 ? '' : `${m[2]}-${String(i + 1).padStart(2, '0')}`; }
/* شهر المستخلص المكتوب في نص السجل: «مستخلص صيانة <شهر>» */
function claimMonth(r) { const m = `${r['ملاحظات'] || ''} ${r['وصف العطل'] || ''} ${r['وصف الطلب'] || ''}`.match(/مستخلص صيانة (\S+?)[،:.\s]/); return m && Object.keys(CLAIM_FILES.maintenance).sort().reverse().find(k => norm(AR_MONTHS[k.slice(5) - 1]) === norm(m[1])) || ''; }
const monthName = k => `${AR_MONTHS[k.slice(5) - 1]} ${k.slice(0, 4)}`;

/* تبويبات الصفحة: #/claims/<التبويب>. من غير تبويب بيفتح قطع الغيار، عشان لينكات البنود القديمة تفضل شغالة */
const CLAIM_TABS = [['maintenance', 'مستخلصات الصيانة'], ['parts', 'مستخلصات قطع الغيار'], ['support', 'مستخلصات الدعم الفني']];
/* فولدر «معاملات» على Drive: بيفتح للإيميلات المصرح لها بس */
const CLAIMS_FOLDER = 'https://drive.google.com/drive/folders/1F_p_tP5qgtbSmsfq6ETv6T8m5hRj5DaQ';
const folderLink = `<p class="pdfs"><a class="btn" href="${CLAIMS_FOLDER}" target="_blank" rel="noopener noreferrer">${icon('down')}لتحميل ملفات الـPDF اضغط هنا</a><span class="hint">بيفتح فولدر المعاملات على Drive، للإيميلات المصرح لها بس.</span></p>`;
const claimTabs = on => `<nav class="wdays switch" aria-label="أنواع المستخلصات">${CLAIM_TABS.map(([id, t]) => `<a href="#/claims/${id}"${id === on ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;

/* التابة فيها جداول جنب بعض: القطع A:G ، إجماليات الشيت H:I ، عروض الأسعار K:Q ، النواقص S:X وتحتها ملخص كل شهر */
PARSERS.claims = (raw, tab) => {
  const h = findHeader(raw, tab.anchors), q = raw[h].indexOf('رقم العرض');
  const cols = colsFrom(raw[h], 7).map(c => c.key === 'الوحدة / المركز' ? { ...c, key: F } : c);
  const rows = toRows(raw, h + 1, cols, {}).filter(r => r[CI]);
  rows.forEach(r => { r._m = monthKey(r[CM]); });
  const quotes = q < 0 ? [] : raw.slice(h + 1).filter(r => /^POQ/i.test(r[q] || '')).map(r => ({ no: r[q], date: r[q + 1], what: r[q + 2], place: r[q + 3], sum: num(r[q + 4]) || 0, st: r[q + 5] }));
  const sheet = {}; raw.slice(h).forEach(r => { const m = (r[7] || '').match(/^إجمالي\s+(\S+)$/), v = num(r[8]); if (m && v != null) sheet[norm(m[1])] = v; });
  const n = raw[h].findIndex(c => /^نواقص/.test(c)), side = n < 0 ? [] : raw.slice(h + 1).map(r => r.slice(n, n + 7)), at = side.findIndex(r => /^ملخص/.test(r[0]));
  const isMonth = s => AR_MONTHS.some(x => norm(x) === norm(s.split(' ')[0]));
  const gaps = side.slice(0, at < 0 ? undefined : at).filter(r => r[0] && isMonth(r[0])).map(r => ({ m: norm(r[0].split(' ')[0]), month: r[0], no: r[1], unit: r[2], what: r[3], st: r[4], note: r[5], page: r[6] }));
  const cover = {}; if (at >= 0) side.slice(at + 1).filter(r => r[0] && isMonth(r[0])).forEach(r => { cover[norm(r[0].split(' ')[0])] = { deals: num(r[1]), sum: num(r[2]), units: num(r[3]), lines: num(r[4]), names: r[5] }; });
  return { header: h + 1, cols, rows, quotes, sheet, gaps, cover };
};

const pdfLink = (file, name) => /^https:/.test(file || '') ? `<a class="btn ghost" href="${file}" target="_blank" rel="noopener noreferrer">${icon('down')}فتح من Drive</a>` : file ? `<a class="btn ghost" href="files/claims/${file}" download="${esc(name)}.pdf">${icon('down')}تحميل PDF</a>` : '<span class="badge mute">المرفق لسه متضافش</span>';
const fileList = items => `<ul class="alist files">${items.map(([name, file, sub, href, note]) => `<li>${icon('box')}<div><b>${href ? to(href, esc(name)) : esc(name)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}${note || ''}</div>${pdfLink(file, name)}</li>`).join('')}</ul>`;
const plainTable = (heads, rows, hrefs = []) => `<div class="scroll"><table class="data"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, n) => `<tr${rowAttr(hrefs[n])}>${r.map((c, i) => `<td data-l="${esc(heads[i])}">${c || '<span class="nil">–</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const dateCell = s => { const d = parseDate(s); return d ? `<time dir="ltr">${fmtDate(d)}</time>` : esc(s); };

function claimsPage(d, params, arg) {
  const on = CLAIM_TABS.some(([id]) => id === arg) ? arg : 'parts', top = head(TAB.claims.title, TAB.claims.desc) + claimTabs(on) + folderLink;
  if (on === 'maintenance') { main.innerHTML = top; maintClaims(params); return; }
  if (on === 'support') { const v = Store.data.support; main.innerHTML = top + (v ? supportClaims(v) || empty('لسه مفيش مستخلصات دعم فني', 'هتظهر هنا أول ما ملفاتها تتضاف.') : failed('support')); return; }
  const months = [...new Set(d.rows.map(r => r._m).filter(Boolean))].sort().reverse(), st = UI.claims ||= { m: months[0] || 'all', q: '', all: false };
  if (params?.get('q')) { st.q = params.get('q'); st.m = 'all'; }
  if (params?.get('m')) { st.m = params.get('m'); st.q = params.get('q') || ''; }
  if (st.m !== 'all' && !months.includes(st.m)) st.m = months[0] || 'all';
  const odd = d.rows.filter(r => !r._m).length;
  main.innerHTML = top + (d.rows.length ? `
    <div class="tools"><div class="wdays" role="group" aria-label="اختيار الشهر">${[...months.map(m => [m, monthName(m)]), ['all', 'كل الشهور']].map(([v, t]) => `<button type="button" data-cm="${v}" aria-pressed="${st.m === v}">${t}</button>`).join('')}</div>
    <label class="grow"><span>بحث في البنود</span><input type="search" id="cq" value="${esc(st.q)}" placeholder="اسم البند أو الوحدة"></label></div>
    ${odd ? `<p class="hint">تنبيه: ${odd} بند شهره فاضي أو مش مفهوم في الشيت، وبيظهر في «كل الشهور» بس.</p>` : ''}<div id="cres"></div>` : empty('مفيش بنود لسه', 'البنود بتظهر أول ما تتسجل في تابة «المستخلصات».'))
    + quotesHTML(d.quotes);
  if (d.rows.length) drawClaims(d, st);
}
function drawClaims(d, st) {
  const words = norm(st.q).split(' ').filter(Boolean), inMonth = d.rows.filter(r => st.m === 'all' || r._m === st.m);
  const rows = inMonth.filter(r => { const t = norm([r[CI], r[F], r[CD]].join(' ')); return words.every(w => t.includes(w)); });
  const sum = total(rows), val = r => num(r[CU]), byUnit = tally(rows, r => r[F], val), byItem = tally(rows, r => r[CI], val), months = [...new Set(d.rows.map(r => r._m).filter(Boolean))].sort();
  const want = st.m === 'all' ? null : d.sheet[norm(AR_MONTHS[st.m.slice(5) - 1])], full = total(inMonth);
  const shown = st.all ? rows : rows.slice(0, PAGE), files = st.m === 'all' ? months.slice().reverse() : [st.m];
  const seen = new Set(), unitGaps = r => { const k = r._m + placeKey(r[F]); if (seen.has(k)) return ''; seen.add(k); return signGaps(d, r._m, g => placeKey(g.unit) === placeKey(r[F])); }; // مرة واحدة لكل وحدة في الشهر
  $('#cres').innerHTML = !rows.length ? empty('مفيش نتائج', 'جرّب كلمة تانية.') : `
    <div class="kpis">${kpi('إجمالي المستخلص', egp(sum).replace(' ج.م', ' <small>ج.م</small>'))}${kpi('عدد البنود', rows.length)}${kpi('عدد الوحدات', byUnit.length)}${kpi('أعلى وحدة', esc(byUnit[0][0]), esc(egp(byUnit[0][1])))}</div>
    ${want != null && Math.abs(want - full) > .05 ? `<p class="hint">تنبيه: مجموع البنود ${egp(full)}، والإجمالي المكتوب في الشيت ${egp(want)}.</p>` : ''}
    <div class="charts">${st.m === 'all' ? barChart('قيمة المستخلصات حسب الشهر', months.map(m => [monthName(m), total(rows.filter(r => r._m === m))]), { unit: 'ج.م' }) : ''}${barChart('القيمة حسب الوحدة', byUnit, { unit: 'ج.م' })}${barChart('أعلى البنود قيمة', byItem, { unit: 'ج.م' })}${barChart('أكتر الوحدات بنودًا', tally(rows, r => r[F]), { top: 8 })}${barChart('عدد البنود حسب النوع (تصنيف تلقائي من الاسم)', tally(rows, partType))}${st.m === 'all' ? barChart('عدد البنود حسب الشهر', months.map(m => [monthName(m), count(rows, r => r._m === m)]), { top: 12 }) : ''}${donutOf('حالة نواقص المستخلص', d.gaps.filter(g => st.m === 'all' || g.m === norm(AR_MONTHS[st.m.slice(5) - 1])), g => g.st || 'ناقص')}</div>
    ${st.m === 'all' ? '' : coverHTML(d, st.m)}
    <section class="card tablecard"><header><h3>${st.m === 'all' ? 'البنود' : 'بنود الفاتورة'} <small>${rows.length}</small></h3>${rows.length > PAGE ? `<button class="btn ghost" type="button" id="call">${st.all ? 'عرض أول ' + PAGE : 'عرض الكل'}</button>` : ''}</header>
    ${plainTable([...(st.m === 'all' ? [CM] : []), CD, 'الوحدة / المركز', CI, 'العدد', 'سعر الوحدة', CU], shown.map(r => [...(st.m === 'all' ? [esc(r[CM])] : []), dateCell(r[CD]), unitLink(r[F]) + unitGaps(r), to(link('claims', { q: r[CI] }), esc(r[CI])), esc(r['العدد']), num(r['سعر الوحدة']) == null ? '' : `<span class="n">${egp(num(r['سعر الوحدة']))}</span>`, num(r[CU]) == null ? '' : `<span class="n">${egp(num(r[CU]))}</span>`]), shown.map(r => link('claims', { q: r[CI] })))}</section>
    ${gapsHTML(d, st.m)}
    <section class="card"><header><h3>تحميل المرفقات</h3></header>${fileList(files.flatMap(m => [['مستخلص قطع غيار ' + monthName(m), CLAIM_FILES.parts[m], CLAIM_FILES.parts[m] ? 'النسخة الممضية والمختومة. بتفتح للإيميلات المصرح لها بس.' : ''], ...(CLAIM_FILES.partsExtra[m] || []).map(([t, f]) => [t + ' ' + monthName(m), f, 'بتفتح للإيميلات المصرح لها بس.'])]))}</section>`;
  fitScroll();
}
function quotesHTML(qs) {
  if (!qs.length) return '';
  const file = q => CLAIM_FILES.quotes[(q.no.match(/^POQ\d+/i) || [''])[0].toUpperCase()], sts = tally(qs, q => q.st);
  return `<h2 class="sec">عروض أسعار قطع الغيار</h2><div class="kpis">${kpi('إجمالي العروض', egp(qs.reduce((a, q) => a + q.sum, 0)).replace(' ج.م', ' <small>ج.م</small>'), 'قبل ضريبة 14%')}${kpi('عدد العروض', qs.length)}${sts.map(([s, n]) => kpi(s, n)).join('')}</div>
    <div class="charts">${barChart('قيمة كل عرض', qs.map(q => [`${q.no} ${q.what}`, q.sum]).sort((a, b) => b[1] - a[1]), { unit: 'ج.م' })}${donutOf('حالة العروض', qs, q => q.st)}</div>
    <section class="card tablecard"><header><h3>العروض <small>${qs.length}</small></h3></header>${plainTable(['رقم العرض', 'التاريخ', 'البيان', 'المكان', 'الإجمالي قبل الضريبة', 'الحالة', 'المرفق'], qs.map(q => [`<b dir="ltr">${esc(q.no)}</b>`, dateCell(q.date), esc(q.what), unitLink(q.place), `<span class="n">${egp(q.sum)}</span>`, badge(q.st), pdfLink(file(q), `عرض سعر ${q.no}`)]))}</section>`;
}
/* غلاف المستخلص: ملخص الشيت لكل شهر، والبنود في الجدول اللي تحته */
function coverHTML(d, m) {
  const c = d.cover[norm(AR_MONTHS[m.slice(5) - 1])], title = `<header><h3>فاتورة فيبكو <small>${monthName(m)}</small></h3></header>`;
  if (!c) return `<section class="card">${title}<p class="hint">ملخص الشهر ده لسه متسجلش في الشيت. البنود والأسعار في الجدول اللي تحت.</p></section>`;
  const sum = total(d.rows.filter(r => r._m === m)), row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<section class="card">${title}${signGaps(d, m, isCover)}<dl class="kv">${row('عدد المعاملات (مبدئي)', c.deals ?? '–')}${row('إجمالي المبلغ', c.sum == null ? '–' : egp(c.sum))}${row('عدد الوحدات', c.units ?? '–')}${row('عدد سطور البنود', c.lines ?? '–')}</dl>${c.names ? `<p class="hint"><b>الوحدات:</b> ${esc(c.names)}</p>` : ''}${c.sum != null && Math.abs(c.sum - sum) > .05 ? `<p class="hint">تنبيه: مجموع البنود ${egp(sum)} مختلف عن الملخص.</p>` : ''}</section>`;
}
/* النواقص اللي هي ختم أو توقيع أو اعتماد: بتظهر تحت الوحدة في البنود وتحت الغلاف. صفحتها: «ص 12» أو «كباسات ص 8» */
const gapPage = g => { const m = (g.page || '').match(/^(كباسات )?ص (\d+)$/), k = m && Object.keys(CLAIM_FILES.parts).sort().reverse().find(x => norm(AR_MONTHS[x.slice(5) - 1]) === g.m); return k ? pageLink(m[1] ? CLAIM_FILES.partsExtra[k]?.[0][1] : CLAIM_FILES.parts[k], m[2]) : ''; };
const isCover = g => /^غلاف/.test(g.unit || ''), placeKey = s => norm(s || '').replace(/^(وحده|مركز)\s+/, '');
const signGaps = (d, m, f) => d.gaps.filter(g => m && g.m === norm(AR_MONTHS[m.slice(5) - 1]) && /توقيع|ختم|اعتماد/.test(g.what || '') && f(g)).map(g => `<small class="paper">${isCover(g) ? `${esc(g.unit)}: ` : /^\d/.test(g.no) ? `معاملة ${esc(g.no)}: ` : ''}${esc(g.what)} (${esc(g.st || 'ناقص')})${gapPage(g)}</small>`).join('');
/* رقم المعاملة بيفتح بنود نفس الوحدة في نفس الشهر، لو ليها بنود */
function gapLink(d, g, only) {
  const r = d.rows.find(r => r._m && norm(AR_MONTHS[r._m.slice(5) - 1]) === g.m && placeKey(r[F]) === placeKey(g.unit));
  if (only) return r ? link('claims', { m: r._m, q: r[F] }) : '';
  return r ? to(link('claims', { m: r._m, q: r[F] }), esc(g.no)) : esc(g.no);
}
function gapsHTML(d, m) {
  const list = d.gaps.filter(g => m === 'all' || g.m === norm(AR_MONTHS[m.slice(5) - 1])), ask = g => /تأكيد/.test(g.st); if (!list.length) return '';
  return `<section class="card tablecard"><header><h3>نواقص المستخلص <small>${list.length}</small></h3>${list.some(ask) ? `<span class="badge sign">${icon('sign')}${count(list, ask)} محتاج تأكيد</span>` : ''}</header>${plainTable(['الشهر', 'رقم المعاملة', 'الوحدة / المركز', 'الناقص', 'الحالة', 'ملاحظة'], list.map(g => [esc(g.month), gapLink(d, g), unitLink(g.unit), esc(g.what) + (gapPage(g) && `<small class="paper">${gapPage(g)}</small>`), `<span class="badge ${ask(g) ? 'sign' : 'warn'}">${icon(ask(g) ? 'sign' : 'warn')}${esc(g.st || 'ناقص')}</span>`, esc(g.note)]), list.map(g => gapLink(d, g, true)))}</section>`;
}
/* تبويب الدعم الفني: كل زيارة نتيجتها بتبدأ بـ «مستخلص <شهر> <سنة>:» */
function supportClaims(d) {
  const by = {}; for (const r of d.rows) { const m = (r['نتيجة الزيارة'] || '').match(/^مستخلص\s+(\S+\s+\d{4})/), k = m && monthKey(m[1]); if (k) (by[k] ||= []).push(r); }
  const keys = [...new Set([...Object.keys(by), ...Object.keys(CLAIM_FILES.support)])].sort().reverse(); if (!keys.length) return '';
  return `<section class="card">${fileList(keys.map(k => { const v = by[k] || [], done = count(v, r => isClosed(r[S])); return ['مستخلص دعم فني ' + monthName(k), CLAIM_FILES.support[k], `${v.length} زيارات: ${done} تم و${v.length - done} معلق`, v.length ? link('support', { q: 'مستخلص ' + monthName(k) }) : '', SUPPORT_COVERS[k] ? `<small class="paper">${SUPPORT_COVERS[k]}${pageLink(CLAIM_FILES.support[k], 1)}</small>` : '']; }))}</section>`;
}
main.addEventListener('click', e => {
  const b = e.target.closest('button'), d = Store.data.claims, st = UI.claims; if (!b || !d || !st || !/^#\/claims\b/.test(location.hash)) return;
  if (b.dataset.cm) { st.m = b.dataset.cm; st.all = false; document.querySelectorAll('[data-cm]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawClaims(d, st); }
  else if (b.id === 'call') { st.all = !st.all; drawClaims(d, st); }
});
main.addEventListener('input', e => { if (e.target.id === 'cq') { UI.claims.q = e.target.value; UI.claims.all = false; drawClaims(Store.data.claims, UI.claims); } });
