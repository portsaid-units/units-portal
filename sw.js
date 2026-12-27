/* بيخزن ملفات شكل الموقع بس (HTML/CSS/JS/خطوط/أيقونات) عشان يفتح بسرعة ومن غير نت.
   أي طلب لجوجل أو أي بيانات أو PDF مابيعديش من هنا ومابيتخزنش. */
const CACHE = 'units-portal-shell-v1', WAIT = 2500;
const SHELL = /\.(js|css|svg|png|woff2|webmanifest)$/, FIXED = /\.woff2$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('units-portal-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return;
  const page = e.request.mode === 'navigate' && (u.pathname === scope.pathname || u.pathname === scope.pathname + 'index.html');
  if (!page && !SHELL.test(u.pathname)) return;
  e.respondWith(serve(e, page ? scope.pathname : u.pathname));
});
/* من النت الأول بمراجعة سريعة (no-cache)، فأي تعديل يظهر من أول فتحة. النت بطيء أو مقطوع: آخر نسخة محفوظة */
async function serve(e, key) {
  const box = await caches.open(CACHE), old = await box.match(key);
  if (old && FIXED.test(key)) return old;
  const net = fetch(key, { cache: 'no-cache', credentials: 'omit' }).then(async r => { if (r.ok) await box.put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  if (!old) return net;
  return Promise.race([net.then(r => r.ok ? r : old), new Promise(r => setTimeout(r, WAIT, old))]).catch(() => old);
}
