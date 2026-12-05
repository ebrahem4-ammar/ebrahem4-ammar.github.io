/* استديو عمار - service worker
   app.html و version.json من الشبكة الأول (عشان التحديث يوصل)، ولو مفيش نت يرجع من الكاش.
   الأيقونة والمانيفست من الكاش. */
var CACHE = 'ammar-studio-v181b';
var PRECACHE = ['/app.html', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  var isApp = url.pathname === '/app.html' || url.pathname === '/';
  var isVer = url.pathname.indexOf('version.json') > -1;

  if (isApp || isVer) {
    e.respondWith(
      fetch(new Request(req, { cache: 'no-store' })).then(function (res) {
        if (isApp && res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put('/app.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(isApp ? '/app.html' : req).then(function (hit) {
          return hit || (isVer
            ? new Response('{}', { headers: { 'Content-Type': 'application/json' } })
            : caches.match('/app.html'));
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok && url.pathname === '/icon.svg') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put('/icon.svg', copy); });
        }
        return res;
      });
    })
  );
});
