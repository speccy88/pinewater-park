// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
import assert from 'node:assert/strict';
import {islands,landAt} from '../islands.js';
import {catalog} from '../world.js';
import {surfaces} from '../paths.js';
const defs=catalog(),sizes=new Map(),keys=new Set();
function oldLand(i,j){
 if(i<1||i>=31||j<1||j>=31)return false;
 const r=(i-15.4)**2/226+(j-14)**2/189;
 return r<1+.053*Math.sin(i*1.7+j*.5)+.09*Math.cos(j*1.4) && !(j>=24&&i>=13&&i<=20) && !((i-24.6)**2/10+(j-21.6)**2/9<1) && !((i-6)**2/6+(j-10)**2/5<1);
}
for(const [i,{id,n,gate:[gx,gy],grass,water,trees,surface,en,fr}] of islands.entries()){
 assert.equal(i,id);
 assert([20,32,48].includes(n));
 sizes.set(n,(sizes.get(n)||0)+1);
 assert(en&&fr&&en.length<=28&&fr.length<=28);
 assert(surfaces[surface]);
 assert(trees.length>0&&trees.every(t=>defs[t].size===1));
 assert(grass.length===3&&grass.every(t=>t>=0&&t<=255)&&/^#[a-f\d]{6}$/i.test(water));
 const all=new Set();
 for(let y=-1;y<=n;y++)for(let x=-1;x<=n;x++){
  const land=landAt(id,x,y);
  if(!id)assert.equal(land,oldLand(x,y));
  if(x<=0||y<=0||x>=n-1||y>=n-1)assert(!land);
  if(land)all.add(y*n+x)
 }
 assert(!keys.has([...all].join(',')));
 keys.add([...all].join(','));
 for(let y=3;y<=gy;y++)assert(landAt(id,gx,y));
 for(let y=gy+1;y<=gy+2;y++)assert(!landAt(id,gx,y));
 const reached=new Set([gy*n+gx]);
 for(const k of reached)for(const j of [k-1,k+1,k+n,k-n])if(all.has(j))reached.add(j);
 assert.deepEqual(all,reached);
 const count=all.size;
 if(n===20)assert(count>180&&count<300);
 else if(n===32)assert(count>475&&count<850);
 else assert(count>1200&&count<2000);
 console.log(id,fr,n,count)
}
for(const n of [20,32,48])assert(sizes.get(n)>=4);
console.log('Island footprints, themes, legacy coastline, gate access and connectivity passed');
