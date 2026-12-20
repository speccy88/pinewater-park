// SPDX-License-Identifier: GPL-3.0-only
const key='pinewater-v1-d089616aa72f',files=["LICENSE.txt","app.js","art.js","audio/build.mp3","audio/cash.mp3","audio/click.mp3","audio/credits.txt","audio/error.mp3","audio/midway.mp3","audio/park.mp3","audio/remove.mp3","badges.js","coaster.js","icons.js","icons/180.png","icons/192.png","icons/512.png","icons/decor.png","icons/guests.png","icons/money.png","icons/nature.png","icons/path.png","icons/remove.png","icons/rides.png","icons/shops.png","icons/star.png","icons/sun.png","index.html","kiosk.js","og.js","og/credits.txt","og/license.txt","og/smskull.dat","og/ssk1.dat","og/tbr1.dat","og/tbr2.dat","og/tbr3.dat","og/tbr4.dat","og/tdt1.dat","og/tdt2.dat","og/tdt3.dat","og/tgs1.dat","og/tgs2.dat","og/tgs3.dat","og/tgs4.dat","og/tml.dat","og/tmm1.dat","og/tmm2.dat","og/tmm3.dat","og/tmw.dat","og/wallrk32.dat","park.wasm","park.webmanifest","rides.js","sim.js","sound.js","source/README.txt","source/build.sh","source/lucide.txt","source/nunito-OFL.txt","source/park.cpp","style.css","ui.woff2","world.js"];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 try {
  for(let i=0;i<files.length;i+=6)await cache.addAll(files.slice(i,i+6).map(f=>new Request(f,{cache:'reload',credentials:'same-origin'})));
 }catch(error){await caches.delete(key);throw error}
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('pinewater-v1-')&&k!==key)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET'||r.headers.has('range'))return;
 const u=new URL(r.url);
 if(u.origin!==self.location.origin)return;
 const index=new URL('index.html',self.registration.scope);
 if(r.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===index.pathname)){
  event.respondWith(fetch(r).catch(async()=>await (await caches.open(key)).match(index.href)||Response.error()));return
 }
 if(urls.has(r.url))event.respondWith((async()=>await (await caches.open(key)).match(r)||fetch(r))())
});
