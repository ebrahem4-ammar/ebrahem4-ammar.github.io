/* استديو عمار - كاش بسيط عشان البرنامج يفتح من غير نت */
const C='studio-ammar-v182';
self.addEventListener('install',function(e){ self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var u; try{ u=new URL(e.request.url); }catch(err){ return; }
  if(u.origin!==location.origin) return;
  e.respondWith(caches.open(C).then(function(c){
    return c.match(e.request).then(function(hit){
      var net=fetch(e.request).then(function(r){ if(r&&r.ok) c.put(e.request,r.clone()); return r; }).catch(function(){ return hit; });
      return hit||net;
    });
  }));
});
