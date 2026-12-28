// Keeps a copy of the app screen so it still opens with a weak signal.
// It never stores your money figures: those always come fresh from your database.
const CACHE = 'saku-3';
const FILES = ['app.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;  // database calls go straight through
  if (url.searchParams.has('check')) return;                                  // the new-version check is never saved
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {                                 // newest version first
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
// Shows a pop-up when the Saku helper sends one.
self.addEventListener('push', e => {
  let m = { title: 'Saku', body: '' };
  try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title, { body: m.body, icon: 'icon-192.png', badge: 'icon-192.png' }));
});
// Tapping the pop-up opens Saku.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(list => list.length ? list[0].focus() : clients.openWindow('app.html#bills')));
});
