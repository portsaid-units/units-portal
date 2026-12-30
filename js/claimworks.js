/* تفاصيل مستخلص الصيانة: أعمال الشهر من تابات الشغل نفسها (الوقائية، التصحيحية، المناورات، تتبع الطلبات). من غير أي مبالغ.
   السجل بيتبع شهر تاريخه، ولو من غير تاريخ بيتبع المستخلص المكتوب في نصه: «مستخلص صيانة <شهر>» */
const WORK_TABS = ['preventive', 'corrective', 'drills', 'orders'], NEED_DATE = 'تاريخ طلب الاحتياج', DRILL_KIND = 'النوع', WORK_NOTE = 'ملاحظات', WORK_FEW = 10;
const WORK_COLS = { preventive: [D, F, 'العمل المطلوب', S, WORK_NOTE], corrective: [D, F, W, 'وصف العطل', S], drills: [D, F, DRILL_KIND, 'مدة التشغيل', 'النتيجة', WORK_NOTE], orders: [NEED_DATE, F, 'وصف الطلب', 'المرحلة الحالية'] };
const workDate = (id, r) => r['@' + (id === 'orders' ? NEED_DATE : D)] || '';
function workMonth(id, r) {
  const iso = workDate(id, r); if (iso) return iso.slice(0, 7);
  const m = `${r[WORK_NOTE] || ''} ${r['وصف العطل'] || ''} ${r['وصف الطلب'] || ''}`.match(/مستخلص صيانة (\S+?)[،:.\s]/); if (!m) return '';
  return Object.keys(CLAIM_FILES.maintenance).sort().reverse().find(k => norm(AR_MONTHS[k.slice(5) - 1]) === norm(m[1])) || '';
}
const drillType = r => /مناورة حريق/.test(r[WORK_NOTE] || '') ? 'حريق' : 'مولد';
/* أسماء القطع من نص الاحتياج، والقطعة بتتحسب مرة واحدة لكل وحدة حتى لو اتكررت في زياراتها */
function wantedParts(rows) {
  const units = new Map(), name = new Map();
  for (const r of rows) {
    const m = (r['وصف الطلب'] || '').match(/^احتياج من مستخلص صيانة \S+:(.*)$/s); if (!m) continue;
    for (const p of m[1].split(' | ')[0].split('||').join('،').replace(/\([^)]*\)/g, '').split('،')) {
      const t = p.replace(/^\s*(\d+\/\d+|من غير تاريخ):/, '').replace(/\s+\d+\s*كيلو/, '').replace(/^\s*\d+\s+/, '').replace(/\s+/g, ' ').trim(), k = norm(t); if (t.length < 3 || t === 'عاجل') continue;
      if (!name.has(k)) { name.set(k, t); units.set(k, new Set()); } units.get(k).add(r[F]);
    }
  }
  return [...units].map(([k, u]) => [name.get(k), u.size]).sort((a, b) => b[1] - a[1]);
}

function maintClaims(params) {
  const st = UI.mclaims ||= { m: '', all: {} }, months = new Set(Object.keys(CLAIM_FILES.maintenance));
  for (const id of WORK_TABS) for (const r of Store.data[id]?.rows || []) { const k = workMonth(id, r); if (k) months.add(k); }
  const keys = [...months].sort().reverse(); if (params?.get('m')) st.m = params.get('m');
  if (st.m !== 'all' && !keys.includes(st.m)) st.m = Object.keys(CLAIM_FILES.maintenance).sort().at(-1) || keys[0] || 'all';
  main.insertAdjacentHTML('beforeend', `<div class="tools"><div class="wdays" role="group" aria-label="اختيار الشهر">${[...keys.map(m => [m, monthName(m)]), ['all', 'كل الشهور']].map(([v, t]) => `<button type="button" data-mm="${v}" aria-pressed="${st.m === v}">${t}</button>`).join('')}</div></div><div id="mres"></div>`);
  drawMaint(st);
}
function drawMaint(st) {
  const one = st.m !== 'all', got = {}; for (const id of WORK_TABS) got[id] = (Store.data[id]?.rows || []).filter(r => !one || workMonth(id, r) === st.m);
  const { preventive: pv, corrective: co, drills: dr, orders: or } = got, fire = count(dr, r => drillType(r) === 'حريق');
  const files = Object.entries(CLAIM_FILES.maintenance).filter(([m]) => !one || m === st.m).sort().reverse(), bare = count(co, r => !workDate('corrective', r));
  const units = new Set([...pv, ...co, ...dr].map(r => r[F]).filter(Boolean)).size, n = (id, v) => Store.data[id] ? v : '–';
  const split = rows => tally(rows, r => r[S]).map(([s, c]) => `${c} ${esc(s)}`).join(' · '), bar = (t, rows, get, o) => rows.length ? barChart(t, tally(rows, get), o) : '';
  const names = ['تصحيحية', 'وقائية'], bins = one ? [] : timeBins([{ rows: co.map(r => ({ ...r, ['@' + D]: r['@' + D] || (workMonth('corrective', r) && workMonth('corrective', r) + '-01') })), col: D, get: () => names[0] }, { rows: pv, col: D, get: () => names[1] }]), wanted = wantedParts(or);
  const block = (id, rows, title, charts, hint = '') => !Store.data[id] ? failed(id) : `<h2 class="sec">${title}</h2>${hint}${rows.length ? `${charts ? `<div class="charts">${charts}</div>` : ''}${workTable(id, rows, st)}` : empty('مفيش سجلات للشهر ده', 'بتظهر أول ما تتسجل في الشيت.')}`;
  $('#mres').innerHTML = `<section class="card wfile">${files.length ? fileList(files.map(([m, f]) => ['مستخلص صيانة ' + monthName(m), f, 'بيفتح للإيميلات المصرح لها بس.'])) : `<p class="hint">ملف مستخلص ${monthName(st.m)} لسه متضافش. المعروض هو المسجل في الشيت للشهر ده.</p>`}</section>
    <div class="kpis">${kpi('الزيارات الوقائية', n('preventive', pv.length), split(pv))}${kpi('الأعطال التصحيحية', n('corrective', co.length), split(co))}${kpi('المناورات', n('drills', dr.length), `${dr.length - fire} مولد · ${fire} حريق`)}${kpi('طلبات الاحتياج', n('orders', or.length))}${kpi('الوحدات والمواقع', units, 'في الزيارات والأعطال والمناورات')}</div>
    ${bins.length ? `<div class="charts">${columnChart('الأعطال والزيارات الوقائية شهريًا', bins, names, { [names[0]]: 'var(--c2)', [names[1]]: 'var(--c1)' })}</div>` : ''}
    ${block('preventive', pv, 'الصيانة الوقائية', donutOf('حالة الزيارات', pv, r => r[S]) + bar('الزيارات حسب الوحدة', pv, r => r[F]) + bar('الزيارات حسب النوع', pv, r => keyOf(r['العمل المطلوب']), { top: 6 }))}
    ${block('corrective', co, 'الصيانة التصحيحية', donutOf('حالة الأعطال', co, r => r[S]) + bar('الأعطال حسب النوع (الورشة)', co, r => r[W]) + bar('الأعطال حسب الوحدة', co, r => r[F]), bare ? `<p class="hint">${bare} أمر شغل ورقهم من غير تاريخ، فداخلين في العدد هنا، ومش بيظهروا لما تختار الشهر في صفحة الصيانة التصحيحية.</p>` : '')}
    ${block('drills', dr, 'المناورات', donutOf('المناورات حسب النوع', dr, drillType) + donutOf('نتيجة المناورات', dr, r => r['النتيجة']) + bar('المناورات حسب الوحدة', dr, r => r[F]))}
    ${block('orders', or, 'تتبع الطلبات', bar('الطلبات حسب المرحلة', or, r => r['المرحلة الحالية']) + (wanted.length ? barChart('أكتر القطع المطلوبة (عدد الوحدات)', wanted) : ''))}`;
  fitScroll();
}
function workTable(id, rows, st) {
  const tab = TAB[id], label = k => k === W ? 'النوع' : Store.data[id].cols.find(c => c.key === k)?.label || k, list = rows.slice().sort((a, b) => workDate(id, b).localeCompare(workDate(id, a))), all = st.all[id];
  const lead = { preventive: 'العمل المطلوب', corrective: 'وصف العطل', drills: DRILL_KIND, orders: 'وصف الطلب' }[id];
  const cell = (k, r) => { const h = k === DRILL_KIND ? esc(drillType(r)) : k === D || k === NEED_DATE ? (workDate(id, r) ? cellHTML(tab, { key: k }, r) : '<span class="badge mute">من غير تاريخ</span>') : k === WORK_NOTE || k === 'وصف العطل' || k === 'وصف الطلب' ? `<span class="clamp">${cellHTML(tab, { key: k }, r)}</span>` : cellHTML(tab, { key: k }, r); return k === lead && (r[k] || k === DRILL_KIND) ? rowLink(id, r, h) : h; };
  return `<section class="card tablecard"><header><h3>السجلات <small>${rows.length}</small></h3><div>${rows.length > WORK_FEW ? `<button class="btn ghost" type="button" data-mall="${id}">${all ? 'عرض أول ' + WORK_FEW : 'عرض الكل'}</button>` : ''}</div></header><div class="scroll"><table class="data"><thead><tr>${WORK_COLS[id].map(k => `<th>${esc(label(k))}</th>`).join('')}</tr></thead><tbody>${(all ? list : list.slice(0, WORK_FEW)).map(r => `<tr${rowAttr(recordHref(tab, r))}>${WORK_COLS[id].map(k => `<td data-l="${esc(label(k))}"${(r[k] || '').length > 45 ? ' class="long"' : ''}>${cell(k, r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
main.addEventListener('click', e => {
  const b = e.target.closest('button'), st = UI.mclaims; if (!b || !st || !$('#mres')) return;
  if (b.dataset.mm) { st.m = b.dataset.mm; st.all = {}; document.querySelectorAll('[data-mm]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawMaint(st); }
  else if (b.dataset.mall) { const id = b.dataset.mall; st.all[id] = !st.all[id]; drawMaint(st); $(`[data-mall="${id}"]`)?.focus(); }
});

/* نوع بند قطع الغيار: تصنيف تلقائي من اسم البند، واللي مايتعرفش بيروح «أخرى». الترتيب مهم: الأخص الأول */
const PART_TYPES = [
  ['مصاعد', /مصعد|زرار|زر الطلب|براشوت|حبل منظم/], ['حريق', /حريق/],
  ['مولدات وديزل', /فلتر|زيت|رشاشات|للراجع|شربون|مياه خضراء|ردياتير|طلمبه الجاز|بطاريه جافه|طقم اولسيه|اصلاح داخلي|كتاوت شحن/],
  ['تكييف وتبريد', /تكييف|كباس|فريون|ثلاجه|مروحه|مكثف|سخان|ثيرمو|ثرموستات|حساس تبريد|خزان|عود فضه|ماسوره (ربع|نحاس)|نحاس ربع|نحاس 3|وصله 3 لنيه|نبل نحاس|عزل|تسريب|فيز سيكونس|تبريد|سليكونات شحن|صامول/],
  ['غسالات', /غساله/],
  ['سباكة', /محبس|صرف|خلاط|حنفي|شطاف|شطف|قلب نص|قلب نحاس|كبشه|كومب|قاعده ابيض|حوض|سديل|سيدله|مسمار قاعده|هاند|كوع|جلبه|جلب |ماسوره|نبل|نقاص|طبه|جوان|ايديال|صندوق|لحام بولي|رشاش|سوسته شجره|لكسمبورج|مقبض نص|سانسير|افيز|بلاعه|ستاير/],
  ['أبواب ونجارة', /اكره|كالون|سوسته|مانيج|سلندر|مفصل|غلق ذاتي|قلاب|مجرى|شانون|موكيت/],
  ['كهرباء وإنارة', /كشاف|لمبه|بلفونير|سلك|كابل|مفتاح|بريزه|حبايه|ليد|سبوت|شاسيه|علبه خارج|علبه شاسيه|وش$|باور|قاطع|بطاري|ترانس|دكت|داكت|دك|كباستور|ريليه|دايود|مقاومه|ic|باتش|وصله نت|سويتش|شفاط|فيتوس|عصفوريه|سماعه|تايمر/],
  ['دهانات ومباني', /لاكيه|بستله|لون|سبراي|نفض|اسمنت|رمل|طوب|معجون|وش ابيض|سافيتو|سيفيتو|لاصق|لصق|شيكاره|سيليكون|حديد|صاج|لحام/],
];
const partType = r => { const t = norm(r[CI]); return (PART_TYPES.find(([, re]) => re.test(t)) || [OTHER])[0]; };
