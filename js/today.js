/* أعمال اليوم: صفوف النهارده بس من تابات الشغل. "النهارده" من تاريخ جهاز الزائر وبيتحسب مع كل رسم. */
const TODAY = [ // work = وصف العمل، by = المجموعة أو الورشة، note = عمود السبب لو موجود في التابة
  { id: 'plans', work: r => r['العمل المطلوب'], by: r => r['المجموعة'] },
  { id: 'support', work: r => r['نتيجة الزيارة'], by: r => [r['الشركة'], r['النظام']].filter(Boolean).join(' · ') },
  { id: 'corrective', work: r => r['وصف العطل'], by: r => r[W] },
  { id: 'preventive', work: r => r['العمل المطلوب'], by: r => r[W] },
  { id: 'drills', status: 'النتيجة', work: r => ['مناورة', r['المناورة'], r['مدة التشغيل'] && `لمدة ${r['مدة التشغيل']} دقيقة`].filter(Boolean).join(' '), by: r => r['ملاحظات'] },
];
const NOTE = 'ملاحظات';
const dayTone = s => /معلق/.test(s) ? 'bad' : /مؤجل|جزئي/.test(s) ? 'late' : toneOf(s);

/* أول تاريخ جاي مكتوب في الملاحظات بعد كلمة زي "لحد" أو "يوم" (السنة اختيارية)، وإلا الديدلاين لو لسه جاي */
function untilDate(r, t0) {
  const re = /(?:لحد|لغاية|ليوم|يوم|إلى|الى|لتاريخ|موعد)[^\d،.|]{0,14}(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}(?:\/\d{4})?|\d{1,2}\s+[^\s\d]+(?:\s+\d{4})?)/g;
  for (const [, s] of latin(r[NOTE] || '').matchAll(re)) {
    const y = +t0.slice(0, 4); let d = parseDate(s);
    if (!d) { const sep = s.includes('/') ? '/' : ' '; d = parseDate(s + sep + y); if (d && d < t0 && +t0.slice(5, 7) - d.slice(5, 7) > 6) d = parseDate(s + sep + (y + 1)); }
    if (d > t0) return d;
  }
  return r['@الديدلاين'] > t0 ? r['@الديدلاين'] : '';
}

function todayItem(t, r, t0) {
  const s = r[t.status || S] || 'غير محددة', tone = dayTone(s), open = tone === 'bad' || tone === 'late';
  let work = t.work(r) || 'العمل مش مكتوب في الشيت', why = '';
  if (open) {
    if (r[WHY]) why = r[WHY];
    else if (NOTE in r) why = r[NOTE] || 'مش مكتوب في الشيت';
    else { const i = work.lastIndexOf(' | '); if (i > 0) { why = work.slice(i + 3).replace(/^بحاجة لمتابعة:\s*/, ''); work = work.slice(0, i); } } // التابة دي مفيهاش عمود ملاحظات
  }
  const until = open && untilDate(r, t0), by = t.by(r);
  return `<li><div><b>${unitLink(r[F] || 'منشأة غير محددة')}</b><p class="twork">${rowLink(t.id, r, esc(work))}</p>${by && by !== '—' ? `<p>${esc(by)}</p>` : ''}${why ? `<p class="twhy"><b>السبب:</b> ${esc(why)}</p>` : ''}</div>
    <div class="tstate"><span class="badge ${tone}">${icon(tone === 'late' ? 'info' : tone)}${esc(s)}</span>${until ? `<span class="tuntil">${tone === 'late' ? 'مؤجل لحد' : 'معلق لحد'} <time dir="ltr">${fmtDate(until)}</time></span>` : ''}</div></li>`;
}

let shownDay = '';
function todayPage() {
  const t0 = shownDay = todayISO();
  main.innerHTML = head('أعمال اليوم', `${DAY_NAMES[dow(t0)]} ${dayMonth(t0)} ${t0.slice(0, 4)}`) + TODAY.map(t => {
    const tab = TAB[t.id], d = Store.data[t.id]; if (!d) return `<section class="tday">${failed(t.id)}</section>`;
    const rows = d.rows.filter(r => r['@' + D] === t0), odd = d.rows.filter(r => r[F] && !r['@' + D]).length;
    return `<section class="card tday"><header><h3>${icon(tab.icon)}${tab.title} <small>${rows.length}</small></h3><a href="#/${t.id}">كل السجلات</a></header>
      ${rows.length ? `<ul class="alist">${rows.map(r => todayItem(t, r, t0)).join('')}</ul>` : `<p class="tnone">مفيش أعمال مسجلة في ${tab.title} النهارده</p>`}
      ${odd ? `<p class="hint">تنبيه: ${odd === 1 ? 'صف واحد تاريخه' : `${odd} صفوف تاريخها`} فاضي أو مكتوب بصيغة مش مفهومة، فمش هيظهر هنا.</p>` : ''}</section>`;
  }).join('');
}
/* لو الصفحة مفتوحة وعدّى نص الليل، تتحول لليوم الجديد لوحدها */
setInterval(() => { if (shownDay && shownDay !== todayISO() && /^#\/today\b/.test(location.hash)) route(true); }, 15000);
