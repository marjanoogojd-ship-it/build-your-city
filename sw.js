const FILES=['./','index.html','style.css?v=4','script.js?v=6','fps.js?v=6','manifest.json','icon.png','stadium.png','airport.png','online.js','badges.js','rail.js','multi.js','index-bn.html','script-bn.js','fps-bn.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open('city').then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open('city').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match(e.request,{ignoreSearch:true}))));
});
