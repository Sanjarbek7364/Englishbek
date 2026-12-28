/* Englishbek offline assets; never cache authentication or API responses. */
const VERSION=12;
const CORE='englishbek-v'+VERSION+'-core';
const RUNTIME='englishbek-v'+VERSION+'-runtime';
const ASSETS=['./','./index.html','./style.css','./app.js','./cloud.js','./course.js','./words.json','./dictionary.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CORE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('englishbek-')&&n!==CORE&&n!==RUNTIME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(response=>{if(response.ok){let copy=response.clone();event.waitUntil(caches.open(CORE).then(c=>c.put('./index.html',copy)))}return response}).catch(()=>caches.match('./index.html')));
  return;
 }
 if(!/\.(?:js|css|png|webmanifest)$/.test(url.pathname))return;
 if(/\/audio-[\w-]+\.js$/.test(url.pathname)){
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(RUNTIME).then(c=>c.put(req,copy)))}return response})));return;
 }
 event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CORE).then(c=>c.put(req,copy)))}return response}).catch(()=>caches.match(req)));
});
