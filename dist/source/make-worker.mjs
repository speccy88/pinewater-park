// SPDX-License-Identifier: GPL-3.0-only
import {readdirSync,writeFileSync,readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
const files=readdirSync('.',{recursive:true}).filter(f=>statSync(f).isFile()&&!['sw.js','source/pinewater.zip'].includes(f)&&!f.startsWith('.')&&!/\.mjs$/.test(f)).sort();
const hash=createHash('sha256');
for(const f of files)hash.update(f).update(readFileSync(f));
hash.update(readFileSync('source/make-worker.mjs'));
const name='pinewater-v4-'+hash.digest('hex').slice(0,12);
writeFileSync('sw.js',`// SPDX-License-Identifier: GPL-3.0-only
const key='${name}',files=${JSON.stringify(files)};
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
 if(u.search==='?v=4'||u.search==='?v=4.0.1')u.search='';
 if(urls.has(u.href))event.respondWith((async()=>await (await caches.open(key)).match(u.href)||fetch(r))())
});
`);
console.log(name,files.length);
