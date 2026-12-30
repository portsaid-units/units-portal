/* إعدادات الموقع: مصدر البيانات الوحيد + تعريف كل تابة.
   anchors = أسماء أعمدة لازم تكون موجودة في صف العناوين الحقيقي (بنلاقيه بيها مهما كان رقمه). */
const SHEET_ID = '1m7RCQC3Khs8pkhUgy6ZKPSsCXDnzRa_c6b62ItbUrlo';
const REFRESH_MINUTES = 5;

const D = 'التاريخ', F = 'المنشأة', S = 'الحالة', W = 'الورشة';
const WHY = 'سبب التعليق'; // بيظهر بخط صغير تحت حالة «معلق» في كل الصفحات
const PAPER = 'نواقص الورقة', PAPER_AT = 'صفحة الملف'; // ختم أو توقيع ناقص، ومكان الورقة في ملف المستخلص: «صيانة نوفمبر ص 42»
const beforeDash = v => v.split(' - ')[0].trim();
const brand = v => (/^kohler/i.test(v) ? 'Kohler SDMO' : v.split(' ')[0]);

const TABS = [
  { id: 'corrective', gid: 690649983, title: 'الصيانة التصحيحية', icon: 'wrench', group: 'الصيانة',
    desc: 'بلاغات الأعطال وأوامر الشغل وحالة كل عطل', anchors: [D, F, 'وصف العطل'], filters: [F, W, S],
    charts: [{ t: 'months', by: S, title: 'الأعطال شهريًا حسب الحالة' }, { t: 'donut', col: S, title: 'حالة الأعطال' }, { t: 'bar', col: W, title: 'الأعطال حسب الورشة' }, { t: 'bar', col: F, title: 'الأعطال حسب المنشأة' }] },
  { id: 'preventive', gid: 270574294, title: 'الصيانة الوقائية', icon: 'shield', group: 'الصيانة',
    desc: 'زيارات المرور الدوري وملاحظاتها', anchors: [D, F, 'العمل المطلوب'], filters: [F, W, S],
    charts: [{ t: 'months', title: 'الزيارات الوقائية شهريًا' }, { t: 'bar', col: F, title: 'الزيارات حسب المنشأة' }, { t: 'donut', col: W, title: 'الزيارات حسب التخصص' }] },
  { id: 'suspended', gid: 532917442, title: 'الأعمال المتعلقة', icon: 'pause', group: 'الصيانة',
    desc: 'أعمال مفتوحة وسبب تعليقها', anchors: [D, F, 'وصف العمل'], filters: [F, W, 'سبب التعليق', S],
    charts: [{ t: 'donut', col: S, title: 'حالة الأعمال' }, { t: 'donut', col: 'سبب التعليق', title: 'سبب التعليق' }, { t: 'bar', col: W, title: 'الأعمال حسب الورشة' }, { t: 'bar', col: F, title: 'أكتر المنشآت أعمالًا متعلقة', top: 8 }] },
  { id: 'done', gid: 248971778, title: 'ما تم والمؤجل', icon: 'check', group: 'الصيانة',
    desc: 'المنفذ يوميًا وما تم تأجيله', anchors: [D, F, 'العمل'], filters: [F, S],
    charts: [{ t: 'days', by: S, title: 'الأعمال يوميًا' }, { t: 'donut', col: S, title: 'حالة الأعمال' }] },
  { id: 'emergency', gid: 1528846624, title: 'الطوارئ', icon: 'siren', group: 'الصيانة',
    desc: 'البلاغات الطارئة والإجراء المتخذ', anchors: [D, F, 'وصف البلاغ'], filters: [F, S],
    charts: [{ t: 'months', by: S, title: 'البلاغات شهريًا' }, { t: 'donut', col: S, title: 'حالة البلاغات' }, { t: 'bar', col: F, title: 'البلاغات حسب المنشأة' }] },
  { id: 'support', gid: 143893350, title: 'الدعم الفني', icon: 'headset', group: 'الصيانة',
    desc: 'زيارات الشركات المتخصصة وتقاريرها', anchors: [D, F, 'الشركة'], filters: [F, 'الشركة', 'النظام', S],
    charts: [{ t: 'donut', col: S, title: 'حالة الزيارات' }, { t: 'bar', col: 'الشركة', title: 'الزيارات حسب الشركة' }, { t: 'bar', col: 'النظام', title: 'الزيارات حسب النظام' }] },

  { id: 'claims', gid: 770077, title: 'مستخلصات', icon: 'box', group: 'الصيانة', parse: 'claims', top: true, // مكانها فوق في القايمة بعد خطة الأسبوع
    desc: 'مستخلصات الصيانة وقطع الغيار والدعم الفني ومرفقاتها', anchors: ['الشهر', 'البند', 'سعر الوحدة'], filters: [] },

  { id: 'generators', gid: 856922865, title: 'المولدات', icon: 'bolt', group: 'المعدات',
    desc: 'مولدات الطوارئ وساعات التشغيل والمستهلكات', anchors: [F, 'موديل المولد والقدرة', 'ساعات التشغيل'], filters: [F, 'حالة المولد'],
    status: ['حالة المولد'], blank: { 'حالة المولد': 'غير مسجلة' },
    charts: [{ t: 'bar', col: F, value: 'ساعات التشغيل', unit: 'ساعة', title: 'أعلى المولدات في ساعات التشغيل', top: 10 }, { t: 'donut', col: 'موديل المولد والقدرة', map: brand, title: 'المولدات حسب الماركة' }, { t: 'donut', col: 'حالة المولد', title: 'حالة المولدات' }] },
  { id: 'ups', gid: 602376986, title: 'UPS والبطاريات', icon: 'battery', group: 'المعدات',
    desc: 'أجهزة عدم انقطاع التيار وبطارياتها', anchors: [F, 'جهاز UPS والقدرة'], filters: [F, S],
    charts: [{ t: 'donut', col: S, title: 'حالة الأجهزة' }, { t: 'bar', col: 'جهاز UPS والقدرة', map: beforeDash, title: 'الأجهزة حسب الماركة' }] },
  { id: 'fire', gid: 202058569, title: 'الحريق', icon: 'flame', group: 'المعدات',
    desc: 'لوحات الإنذار والحساسات والطفايات والمضخات', anchors: [D, F, 'العدد'], filters: [F, 'العنصر', S],
    charts: [{ t: 'donut', col: S, title: 'حالة العناصر' }, { t: 'bar', col: 'العنصر', title: 'حسب العنصر' }] },
  { id: 'drills', gid: 144469020, title: 'المناورات', icon: 'gauge', group: 'المعدات',
    desc: 'تجارب تشغيل المولدات بحمل وبدون حمل', anchors: [D, F, 'المناورة'], filters: [F, 'المناورة', 'النتيجة'], status: ['النتيجة'],
    charts: [{ t: 'months', by: 'المناورة', title: 'المناورات شهريًا' }, { t: 'donut', col: 'النتيجة', title: 'نتيجة المناورات' }] },
  { id: 'outages', gid: 1183432506, title: 'سجل الانقطاعات', icon: 'plug', group: 'المعدات',
    desc: 'انقطاعات الكهرباء ومدتها وتشغيل المولد', anchors: [D, F, 'سبب الانقطاع'], filters: [F, 'سبب الانقطاع'],
    charts: [{ t: 'months', title: 'الانقطاعات شهريًا' }, { t: 'bar', col: F, value: 'المدة', unit: 'دقيقة', title: 'دقائق الانقطاع حسب المنشأة' }, { t: 'donut', col: 'سبب الانقطاع', title: 'أسباب الانقطاع' }] },

  { id: 'plans', gid: 943053081, title: 'الخطط وخط السير', icon: 'route', group: 'التشغيل',
    desc: 'الزيارات المخططة وتوزيع المجموعات', anchors: [D, F, 'العمل المطلوب'], filters: [F, 'المجموعة', S], sort: 'asc', blank: { [S]: 'مخطط' },
    charts: [{ t: 'days', by: S, title: 'الزيارات يوميًا' }, { t: 'bar', col: 'المجموعة', title: 'الزيارات حسب المجموعة' }, { t: 'donut', col: S, title: 'حالة الزيارات' }] },
  { id: 'vehicles', gid: 128973463, title: 'تحركات العربيات', icon: 'truck', group: 'التشغيل', parse: 'vehicles',
    desc: 'حضور العربيات والساعات الإضافية والتكلفة', anchors: [D, 'العربية'], filters: ['العربية'],
    charts: [{ t: 'bar', col: 'العربية', value: 'إجمالي اليوم', unit: 'ج.م', title: 'التكلفة حسب العربية' }, { t: 'bar', col: 'العربية', value: 'الإضافي – الساعات', unit: 'ساعة', title: 'الساعات الإضافية' }] },
  { id: 'orders', gid: 2057902375, title: 'تتبع الطلبات', icon: 'box', group: 'التشغيل',
    desc: 'عروض الأسعار من طلب الاحتياج حتى الفاتورة', anchors: ['وصف الطلب', F, 'الموافقة'], filters: [F, 'الموافقة', 'المرحلة الحالية'], status: ['الموافقة'],
    charts: [{ t: 'donut', col: 'المرحلة الحالية', title: 'مرحلة الطلبات' }, { t: 'bar', col: 'وصف الطلب', value: 'مبلغ عرض السعر', unit: 'ج.م', title: 'قيمة عروض الأسعار' }] },
  { id: 'notes', gid: 250332808, title: 'المطلوب والملاحظات', icon: 'list', group: 'التشغيل',
    desc: 'المهام المطلوبة من كل مسؤول', anchors: [D, 'المطلوب', S], filters: ['المسؤول', F, S],
    charts: [{ t: 'donut', col: S, title: 'حالة المهام' }, { t: 'bar', col: 'المسؤول', title: 'المهام حسب المسؤول' }] },
  { id: 'meetings', gid: 1507563841, title: 'الاجتماعات', icon: 'calendar', group: 'التشغيل',
    desc: 'ما تم الاتفاق عليه والمسؤول عن التنفيذ', anchors: [D, 'الموضوع', 'المسؤول'], filters: ['المسؤول', S],
    charts: [{ t: 'donut', col: S, title: 'حالة البنود' }, { t: 'bar', col: 'المسؤول', title: 'البنود حسب المسؤول' }] },

  { id: 'indicators', gid: 222757180, title: 'المؤشرات', icon: 'chart', group: 'المرجع', parse: 'indicators',
    desc: 'مقارنة أداء المنشآت', anchors: [F, 'أوامر تصحيحية'], filters: [F],
    charts: [{ t: 'bar', col: F, value: 'أعمال معلقة', title: 'أكتر المنشآت أعمالًا معلقة', top: 10 }, { t: 'bar', col: F, value: 'نسبة الإنجاز', unit: '%', title: 'نسبة إنجاز الأوامر التصحيحية', keepZero: true }] },
  { id: 'units', gid: 2086788915, title: 'ملفات الوحدات', icon: 'building', group: 'المرجع', parse: 'units', desc: 'ملف كامل لكل منشأة: المعدات والأعمال والزيارات' },
  { id: 'static', gid: 1085313077, title: 'البيانات الثابتة', icon: 'database', group: 'المرجع', parse: 'static', desc: 'المنشآت وفريق العمل والعربيات والمشاريع' },
];
const TAB = Object.fromEntries(TABS.map(t => [t.id, t]));

/* لون كل حالة: good / warn / bad / info / mute / sign */
const TONES = {
  good: ['تم', 'سليم', 'موافق', 'منفذ', 'تمت الموافقة'],
  bad: ['عطلان', 'مرفوض', 'تالف'],
  info: ['جاري', 'مخطط', 'طلب'],
  mute: ['غير محددة', 'غير مسجلة'],
  sign: ['غير ممضية'], // زيارة ناقصها إمضاء: لا تم ولا معلق
};
const toneOf = s => { for (const k in TONES) if (TONES[k].includes(s)) return k; return s ? 'warn' : 'mute'; };
const isClosed = s => toneOf(s) === 'good';
