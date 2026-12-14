var V='focus-v92',FILES=['./','./index.html','./hong-audio.js?v=92','./challenge-games.js?v=92','./grades456.js?v=92','./think-puzzles.js?v=92','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
/* 설치할 때는 브라우저 HTTP 캐시를 건너뛰고(cache:'reload') 새 파일을 받는다. 스크립트는 ?v=판번호 로 새 판마다 새 주소.
   화면(html)은 인터넷이 되면 항상 새로 받고, 안 될 때만 저장본을 쓴다. 그림 등은 저장본 먼저 */
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=new URL(e.request.url);if(/\/parent(\/|$)/.test(u.pathname))return; /*v92 학부모 앱(/parent/)은 아이 앱 sw가 가로채지 않음*/
 var page=e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)||/\.webmanifest$/.test(u.pathname);
 if(page){
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(function(r){var cp=r.clone();caches.open(V).then(function(c){c.put(e.request,cp)}).catch(function(){});return r}).catch(function(err){if(e.request.mode==='navigate')setTimeout(function(){self.clients.matchAll().then(function(cs){cs.forEach(function(c){c.postMessage({t:'stale',v:V,err:String(err&&err.message||err)})})})},1500);return caches.match(e.request).then(function(h){return h||caches.match('./index.html')})}));
  return;
 }
 e.respondWith(caches.match(e.request).then(function(hit){
  return hit||fetch(e.request).then(function(r){var cp=r.clone();caches.open(V).then(function(c){c.put(e.request,cp)}).catch(function(){});return r}).catch(function(){return hit});
 }));
});
