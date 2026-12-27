/* خطة الأسبوع: صفحة بسيطة للمشاركة + تصديرها كصورة */
const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = iso => new Date(iso + 'T00:00:00Z').getUTCDay();
const weekStart = iso => addDays(iso, -((dow(iso) + 1) % 7)); // الأسبوع من السبت للجمعة
const dayMonth = iso => `${+iso.slice(8)} ${AR_MONTHS[+iso.slice(5, 7) - 1]}`;

function weekModel(rows, start, day) {
  const inWeek = rows.filter(r => r['@' + D] >= start && r['@' + D] <= addDays(start, 6));
  const all = [...new Set(inWeek.map(r => r['@' + D]))].sort();
  const days = all.filter(d => !day || d === day).map(d => {
    const list = inWeek.filter(r => r['@' + D] === d), jobs = new Map();
    for (const r of list) { const w = r['العمل المطلوب'].replace(/\s*\(مستهلكات\)/, '') || 'زيارة'; if (!jobs.has(w)) jobs.set(w, []); jobs.get(w).push({ row: r._row, unit: r[F], team: r['المجموعة'] === '—' ? '' : r['المجموعة'], done: isClosed(r[S]), late: isLate(r) }); }
    return { d, n: list.length, jobs: [...jobs].sort((a, b) => b[1].length - a[1].length) };
  });
  return { all, days, title: day ? `خطة ${DAY_NAMES[dow(day)]}` : 'خطة الأسبوع', range: day ? `${dayMonth(day)} ${day.slice(0, 4)}` : `${dayMonth(start)} – ${dayMonth(addDays(start, 6))} ${addDays(start, 6).slice(0, 4)}` };
}

function weekPage(d) {
  const rows = d.rows.filter(r => r['@' + D]), st = UI.week ||= { start: '', day: '' };
  if (!st.start) { // لو الأسبوع الحالي فاضي نفتح أقرب أسبوع جاي فيه شغل
    const s = weekStart(todayISO()), next = rows.map(r => weekStart(r['@' + D])).filter(x => x >= s).sort()[0]; st.start = next || s;
  }
  const m = weekModel(rows, st.start, st.day), t0 = todayISO();
  main.innerHTML = `<div class="wtools"><div class="wnav"><button class="btn ghost" data-week="-7">الأسبوع السابق</button><button class="btn ghost" data-week="7">الأسبوع التالي</button></div>
    <button class="btn" id="wimg" ${m.days.length ? '' : 'disabled'}>${icon('down')}صورة لواتساب</button>
    <div class="wdays" role="group" aria-label="اختيار اليوم"><button aria-pressed="${!st.day}" data-day="">الأسبوع كله</button>${m.all.map(x => `<button aria-pressed="${st.day === x}" data-day="${x}">${x === t0 ? 'النهارده' : DAY_NAMES[dow(x)]}</button>`).join('')}</div></div>
  <article class="week${st.day ? ' single' : ''}"><header><div><h1>${esc(m.title)}</h1><p>صيانة الوحدات الصحية – بورسعيد</p></div><strong>${esc(m.range)}</strong></header>
    ${m.days.length ? `<div class="wgrid">${m.days.map(x => `<section class="wday${x.d === t0 ? ' today' : ''}"><h2><span>${DAY_NAMES[dow(x.d)]}</span><time>${dayMonth(x.d)}</time></h2>${x.jobs.map(([w, us]) => `<div class="wjob"><h3>${esc(w)}</h3><ul>${us.map(u => `<li><b>${rowLink('plans', { _row: u.row }, esc(u.unit))}</b>${u.done ? badge('تم') : u.late ? '<span class="badge bad">متأخر</span>' : ''}${u.team ? `<span class="team">${esc(u.team)}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</section>`).join('')}</div>` : empty('مفيش زيارات في الأسبوع ده', 'اختار أسبوع تاني، أو ضيف الزيارات في تابة الخطط وخط السير.')}</article>`;
}

/* رسم الخطة على Canvas مباشرة: نفس النتيجة على كل الأجهزة ومن غير قص */
async function weekImage(m) {
  await Promise.all(['400', '600', '700'].map(w => document.fonts.load(`${w} 30px Plex`, 'خطة 123')));
  const WID = 1080, P = 48, cv = document.createElement('canvas'), x = cv.getContext('2d');
  const font = (w, s) => { x.font = `${w} ${s}px Plex, "Noto Sans Arabic", Tahoma, sans-serif`; };
  const text = (t, px, y, color, align = 'right') => { x.fillStyle = color; x.textAlign = align; x.fillText(t, px, y); };
  const wrap = (t, max) => { const out = []; let l = ''; for (const w of t.split(' ')) { if (l && x.measureText(l + ' ' + w).width > max) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } return [...out, l]; };
  const box = (X, Y, W, H, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(X, Y, W, H, r); x.fill(); };
  const R = WID - P;
  const paint = real => { // مرة للقياس ومرة للرسم
    x.direction = 'rtl'; x.textBaseline = 'alphabetic'; let y = 0;
    if (real) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, WID, cv.height); x.fillStyle = '#0d3b47'; x.fillRect(0, 0, WID, 190); }
    font(700, 62); text(m.title, R, 92, '#fff'); font(400, 30); text('صيانة الوحدات الصحية – بورسعيد', R, 146, '#cfe2e7');
    font(600, 34); text(m.range, P, 92, '#ffd27a', 'left'); y = 226;
    for (const day of m.days) {
      if (real) box(P, y, WID - 2 * P, 74, 14, '#e2f0f3');
      font(700, 40); text(DAY_NAMES[dow(day.d)], R - 24, y + 51, '#0b4e5e'); font(600, 32); text(dayMonth(day.d), P + 24, y + 49, '#0b4e5e', 'left'); y += 74;
      for (const [w, us] of day.jobs) {
        y += 46; font(600, 30); for (const l of wrap(w, WID - 2 * P - 48)) { text(l, R - 24, y, '#0f6a7f'); y += 42; } y -= 36;
        for (const u of us) {
          y += 56; font(600, 36); const status = u.done ? 'تم ✓' : u.late ? 'متأخر' : '', side = [u.team, status].filter(Boolean).join(' · ');
          font(400, 31); const sw = side ? x.measureText(side).width + 30 : 0; if (side) text(side, P + 24, y, u.late ? '#a31d1f' : u.done ? '#04600f' : '#3f5259', 'left');
          font(600, 36); wrap(u.unit, WID - 2 * P - 48 - sw).forEach((l, i) => { if (i) y += 46; text(l, R - 24, y, '#14262c'); });
          if (real) { x.fillStyle = '#e4ebed'; x.fillRect(P + 24, y + 16, WID - 2 * P - 48, 1.5); }
        }
        y += 14;
      }
      y += 34;
    }
    return y + 10;
  };
  cv.width = WID; cv.height = 10; const h = Math.ceil(paint(false)); cv.height = h; paint(true);
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('image')), 'image/png'));
}
async function shareWeek(d, btn) {
  const st = UI.week, m = weekModel(d.rows.filter(r => r['@' + D]), st.start, st.day); btn.disabled = true;
  try {
    const blob = await weekImage(m), file = new File([blob], `${m.title} ${st.day || st.start}.png`, { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  } finally { btn.disabled = false; }
}
main.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !main.querySelector('.week')) return; const d = Store.data.plans, st = UI.week;
  if (b.dataset.week) { st.start = addDays(st.start, +b.dataset.week); st.day = ''; weekPage(d); }
  else if (b.dataset.day != null) { st.day = b.dataset.day; weekPage(d); }
  else if (b.id === 'wimg') shareWeek(d, b);
});
