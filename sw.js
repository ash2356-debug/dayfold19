const scope=self.registration.scope;
const prefix='dayfold:'+scope+':',cacheName=prefix+'v3';
const files=['./','./index.html','./app.js','./style.css','./art.js','./icon-192.png','./icon-512.png','./manifest.webmanifest'].map(f=>new URL(f,scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!files.includes(event.request.url))return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName)
 try{const res=await fetch(event.request);if(res.ok&&!res.redirected)await cache.put(event.request,res.clone());return res}
 catch{return (await cache.match(event.request))||Response.error()}
 })())
})
