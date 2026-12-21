// SPDX-License-Identifier: GPL-3.0-only
const key='pinewater-v5-34b9a0388d18',files=["LICENSE.txt","app.js","art.js","audio/bright.mp3","audio/build.mp3","audio/cash.mp3","audio/click.mp3","audio/credits.txt","audio/error.mp3","audio/horns.mp3","audio/island.mp3","audio/midway.mp3","audio/park.mp3","audio/remove.mp3","audio/summer.mp3","audio/sunny.mp3","audio/swing.mp3","badges.js","coaster.js","expansion.js","fair-decor.js","flat-rides.js","gardens.js","grid.js","guest.js","icons.js","icons/180.png","icons/192.png","icons/512.png","icons/decor.png","icons/guests.png","icons/money.png","icons/nature.png","icons/path.png","icons/remove.png","icons/rides.png","icons/shops.png","icons/star.png","icons/sun.png","index.html","islands.js","kiosk.js","layouts.js","markets.js","missions.js","park.wasm","park.webmanifest","paths.js","paving.js","placement.js","postcard.js","rail-art.js","rail-cars.js","rail-view.js","rails.js","rides.js","sim.js","sound.js","source/README.txt","source/build.sh","source/nunito-OFL.txt","source/park.cpp","spooky.js","stone.js","strategy.js","style.css","thrill-rides.js","track-rides.js","ui.woff2","wood.js","world.js"];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 try {
  for(let i=0;i<files.length;i+=6)await cache.addAll(files.slice(i,i+6).map(f=>new Request(f,{cache:'reload',credentials:'same-origin'})));
 }catch(error){await caches.delete(key);throw error}
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('pinewater-v')&&k!==key)await caches.delete(k);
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
 if(u.search==='?v=5')u.search='';
 if(urls.has(u.href))event.respondWith((async()=>await (await caches.open(key)).match(u.href)||fetch(r))())
});
