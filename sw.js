/* استوديو عمار - service worker: يشتغل من غير نت، وبيتحدث مع النسخة، وبيعدي version.json على النت دايماً */
var CACHE = 'ammar-studio-v157';
var PRECACHE = ['/app.html', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(PRECACHE.map(function(u){
      return c.add(new Request(u, {cache:'reload'})).catch(function(){});
    }));
  }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){ if(k !== CACHE) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  if(url.origin !== location.origin) return;            /* ntfy بره الأصل -> نت مباشرة */
  if(url.pathname.indexOf('version.json') > -1){        /* التحديث لازم يقرا من النت مش من الكاش */
    e.respondWith(fetch(new Request(req, {cache:'no-store'})).catch(function(){
      return new Response('{}', {headers:{'Content-Type':'application/json'}});
    }));
    return;
  }
  e.respondWith(
    caches.match(req, {ignoreSearch:true}).then(function(hit){
      var net = fetch(req).then(function(res){
        if(res && res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
        return res;
      }).catch(function(){ return hit || caches.match('/app.html'); });
      return hit || net;
    })
  );
});
