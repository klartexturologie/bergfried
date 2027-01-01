// Beim Start immer zuerst die neueste Fassung holen; ohne oder mit sehr langsamem Netz die gespeicherte nehmen
const C='bergfried-2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png','apple.png','musik-sieg.mp3','titel.mp4'])))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('bergfried')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=u.origin+u.pathname.replace(/index\.html$/,'');
  const netz=(async()=>{const r=await fetch(key,{cache:'no-cache'});if(r.ok)await(await caches.open(C)).put(key,r.clone());return r})();
  e.waitUntil(netz.catch(()=>{}));
  e.respondWith((async()=>{const alt=await(await caches.open(C)).match(key);if(!alt)return netz;
    return Promise.race([netz.then(r=>r.ok?r:alt).catch(()=>alt),new Promise(f=>setTimeout(()=>f(alt),6000))])})())});
