/* Skrip latar Cinephile Grup: web tetap terbuka walau internet putus. */
const V='cg-e90cf98c6b',INTI=['./','manifest.webmanifest','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(INTI.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const L=(await caches.keys()).filter(k=>k.startsWith('cg-')&&k!==V);await Promise.all(L.map(k=>caches.delete(k)));await self.clients.claim();if(L.length)for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({versi:'10.1'})})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const hal=r.mode==='navigate';if(!hal&&!/\.(png|webmanifest)$/.test(u.pathname))return;const kunci=hal?'./':r;
 e.respondWith((async()=>{const c=await caches.open(V),simpan=await c.match(kunci,{ignoreSearch:true});if(!hal&&simpan)return simpan;
  /* halaman selalu diambil yang terbaru. Kalau internet lambat atau putus, dipakai yang tersimpan */
  const jaring=fetch(r).then(x=>{if(x.ok&&(!hal||u.href.replace(/[?#].*/,'')===self.registration.scope||/index\.html$/.test(u.pathname)))e.waitUntil(c.put(kunci,x.clone()));return x});if(!simpan)return jaring;
  return Promise.race([jaring.catch(()=>simpan),new Promise(ok=>setTimeout(()=>ok(simpan),3500))])})())});
