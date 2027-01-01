/* Englishbek offline assets; never cache authentication or API responses. */
const VERSION=15;
const CORE='englishbek-v'+VERSION+'-core';
const RUNTIME='englishbek-v'+VERSION+'-runtime';
const COURSE_AUDIO='englishbek-course-audio-v1';
const MURPHY_AUDIO='englishbek-murphy-audio-v1';
const ASSETS=['./','./index.html','./style.css','./app.js','./cloud.js','./course.js','./words.json','./dictionary.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./murphy/data.js','./murphy/section.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CORE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=await caches.keys(),audio=await caches.open(COURSE_AUDIO);
 for(const name of names.filter(n=>/^englishbek-v\d+-runtime$/.test(n)&&n!==RUNTIME)){
  // Preserve previously downloaded course pronunciation when the core cache changes.
  try{
   const old=await caches.open(name);
   for(const request of await old.keys())if(/\/audio-[\w-]+\.js$/.test(new URL(request.url).pathname)&&!await audio.match(request)){const response=await old.match(request);if(response)await audio.put(request,response)}
   await caches.delete(name);
  }catch{/* Keep old audio cache if its migration fails. */}
 }
 await Promise.all(names.filter(n=>n.startsWith('englishbek-')&&n.endsWith('-core')&&n!==CORE).map(n=>caches.delete(n)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(scope.pathname))return;
 if(req.mode==='navigate'){
  const home=url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html';
  event.respondWith(fetch(req).then(response=>{if(response.ok&&home){let copy=response.clone();event.waitUntil(caches.open(CORE).then(c=>c.put('./index.html',copy)))}return response}).catch(()=>home?caches.match('./index.html'):caches.match(req).then(hit=>hit||Response.error())));
  return;
 }
 if(/^murphy\/audio-\d{2,3}\.js$/.test(url.pathname.slice(scope.pathname.length))){
  event.respondWith(caches.open(MURPHY_AUDIO).then(c=>c.match(req)).then(hit=>hit||fetch(req)));
  return;
 }
 if(!/\.(?:js|css|png|webmanifest|json)$/.test(url.pathname))return;
 if(/\/audio-[\w-]+\.js$/.test(url.pathname)){
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(COURSE_AUDIO).then(c=>c.put(req,copy)))}return response})));return;
 }
 event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CORE).then(c=>c.put(req,copy)))}return response}).catch(()=>caches.match(req).then(hit=>hit||Response.error())));
});
