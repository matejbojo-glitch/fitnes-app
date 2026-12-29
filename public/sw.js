// Aplikacija deluje tudi brez povezave. Klici na Supabase se ne shranjujejo.
const C='trening-v1'
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  const r=e.request
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return
  const net=()=>fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x})
  if(r.mode==='navigate')e.respondWith(net().catch(()=>caches.match(r,{ignoreSearch:true})))
  else e.respondWith(caches.match(r).then(x=>x||net()))
})
