/* Skrip latar Cinephile Grup: web tetap terbuka walau internet putus. */
const V='cg-e1ad173d41',INTI=['./','manifest.webmanifest','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(INTI.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const L=(await caches.keys()).filter(k=>k.startsWith('cg-')&&k!==V);await Promise.all(L.map(k=>caches.delete(k)));await self.clients.claim();if(L.length)for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({versi:'18.1'})})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 /* mesin pendengar: pustakanya disimpan sekali, supaya perintah suara tetap jalan tanpa internet */
 if(r.method==='GET'&&u.href.startsWith('https://cdn.jsdelivr.net/npm/@huggingface/transformers@')){e.respondWith((async()=>{const c=await caches.open('aset-dengar'),s=await c.match(r.url);if(s)return s;const x=await fetch(r);if(x.ok&&x.type!=='opaque'){const y=x.clone();e.waitUntil(c.put(r.url,y).catch(()=>{}))}return x})());return}
 if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 /* editor video: sekali diunduh, tetap tersimpan. Versi lama dibuang begitu yang baru masuk */
 if(/\/(sunting|kantor)\//.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open('aset-sunting'),s=await c.match(r);if(s)return s;let x;try{x=await fetch(r)}catch(g){const l=await c.match(r,{ignoreSearch:true});if(l)return l;throw g}if(x.ok&&x.status===200){const y=x.clone();e.waitUntil((async()=>{for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(r,y)})().catch(()=>{}))}return x})());return}
 const hal=r.mode==='navigate';if(!hal&&!/\.(png|webmanifest)$/.test(u.pathname))return;const kunci=hal?'./':r;
 e.respondWith((async()=>{const c=await caches.open(V),simpan=await c.match(kunci,{ignoreSearch:true});if(!hal&&simpan)return simpan;
  /* halaman selalu diambil yang terbaru. Kalau internet lambat atau putus, dipakai yang tersimpan */
  const jaring=fetch(r).then(x=>{if(x.ok&&(!hal||u.href.replace(/[?#].*/,'')===self.registration.scope||/index\.html$/.test(u.pathname)))e.waitUntil(c.put(kunci,x.clone()));return x});if(!simpan)return jaring;
  return Promise.race([jaring.catch(()=>simpan),new Promise(ok=>setTimeout(()=>ok(simpan),3500))])})())});
