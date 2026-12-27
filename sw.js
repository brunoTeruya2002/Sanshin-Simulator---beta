const CACHE='sanshin-v12';
const FILES=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url), page=req.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('/');
  // a página vem primeiro da rede (pega a versão nova na hora); sem internet, usa a cópia guardada
  if(page){ e.respondWith(fetch(req).then(r=>{const cp=r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); return r;}).catch(()=>caches.match(req).then(h=>h||caches.match('index.html')))); return; }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{
    if(r.ok&&(url.origin===location.origin||/fonts\.(googleapis|gstatic)\.com/.test(req.url))){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}
    return r;})));
});
