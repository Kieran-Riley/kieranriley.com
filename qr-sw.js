// Offline support for kieranriley.com/qr only (registered with scope /qr).
// Serves the page from the network when there is signal, and from the cache
// when there isn't. Bump VERSION when the QR page changes.
var VERSION = 'qr-v1';
var FILES = [
  '/qr',
  '/assets/css/qr.css',
  '/assets/js/qr.js',
  '/assets/fonts/inter-var.woff2',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/assets/img/icon-192.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('qr-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  var key = url.pathname === '/qr.html' || url.pathname === '/qr/' ? '/qr' : url.pathname;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res.ok && FILES.indexOf(key) > -1) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(key, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(key).then(function (hit) { return hit || Response.error(); });
    })
  );
});
