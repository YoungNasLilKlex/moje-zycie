'use strict';
const C='moje-zycie-4',F=['./','style.css','app.js','strony.js','fitatu.js','sync.js','start.js','polecenia.js','geist.woff2','geist-ext.woff2','ikona-180.png','ikona-192.png','ikona-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('moje-zycie-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Najpierw sieć (żeby poprawki wchodziły od razu), po 3 s albo offline kopia z urządzenia.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./'):undefined);
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!old)return net;net.catch(()=>{});
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))])})())});
