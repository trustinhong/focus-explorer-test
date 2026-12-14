/* 이사 판: 옛 주소의 저장본을 모두 지우고, 화면은 늘 인터넷에서 새로 받는다 */
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:'no-store'}).catch(function(){return new Response('<meta charset=utf-8><p style="font:18px sans-serif;padding:20px">인터넷에 연결한 뒤 다시 열어 주세요. 새 주소: kids.surigak.com</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}})}))});
