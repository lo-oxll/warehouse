// يحفظ ملفات التطبيق حتى يفتح دون اتصال. طلبات البيانات (POST) لا تمر من هنا
const CACHE = 'stores-v1';
const XLSX = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
// مكتبة Excel اختيارية: إذا تعذر تحميلها يبقى التطبيق يعمل دون اتصال
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(['./', './index.html']).then(() => c.add(XLSX).catch(() => {})))
  .then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && u.hostname !== 'cdnjs.cloudflare.com')) return;
  // الإنترنت أولاً حتى تصل التحديثات، والمحفوظ عند الانقطاع
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
