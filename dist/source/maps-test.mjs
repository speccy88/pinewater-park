// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run from the game directory with node source/maps-test.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {islands,landAt} from '../islands.js';
import {newPark,initial,scenario,validate,entry,catalog,eachTile} from '../world.js';
import {pt,tile,land,index} from '../art.js';
import {routeToGate,pathPlan,shiftCell,checkPlacement,hasAccess} from '../placement.js';
import {seedTrack,layout,context,checkDesign} from '../rails.js';
import {scenarios,scenarioGoals,census} from '../strategy.js';
import {simulation} from '../sim.js';

const defs=catalog(),E=(await WebAssembly.instantiate(await readFile('park.wasm'))).instance.exports;
const sim=simulation(E,defs);
const idOf=s=>s.map??0;
const save=()=>JSON.stringify(sim.snapshot());
const advance=n=>{for(let t=0;t<n;t++)sim.tick()};
const shapeIds=new Set(),pathIds=new Set(),ridesIds=new Set(),areas=new Map();
const distances=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const adj=([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]];
function grid(m){
 const {id,n}=m;
 assert.equal(index(1,1),1+n,'Wrong active stride, expected '+n);
 assert.deepEqual(shiftCell([n-1,n-1],'se'),[n-1,n-1]);
 assert.deepEqual(shiftCell([n-2,n-1],'se'),[n-1,n-1]);
 assert.deepEqual(shiftCell([n-1,n-1],'sw'),[n-1,n-1]);
 for(let x=0;x<n;x++)for(let y=0;y<n;y++){
  assert.equal(index(x,y),x+y*n);
  assert.deepEqual(tile(...pt(x,y)),[x,y]);
  assert.equal(!!land(x,y),!!landAt(id,x,y),'Wrong island '+id+' at '+x+','+y);
 }
}
function terrain(m){
 const {id,n,gate}=m;
 assert([20,32,48].includes(n));assert(landAt(id,...gate));
 let mask='',area=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const here=landAt(id,x,y);
  mask+=here?'1':'0';if(here)area++;
 }
 assert(!shapeIds.has(mask),'Repeated coastline for map '+id);shapeIds.add(mask);
 const pending=[gate],seen=new Set();
 for(const [x,y] of pending){
  const k=x+n*y;
  if(!landAt(id,x,y)||seen.has(k))continue;
  assert(x>=0&&y>=0&&x<n&&y<n);
  seen.add(k);pending.push(...adj([x,y]))
 }
 assert.equal(area,seen.size,'Unreachable land on map '+id);
 if(!areas.has(n))areas.set(n,[]);
 areas.get(n).push(area)
}
function guests(){
 const {n}=islands[idOf(sim.state)],g=sim.guests;
 assert(E.count()>=0&&E.count()<=480);
 for(let i=0;i<8*E.count();i+=8){
  const p=g[i],q=g[i+1],target=g[i+3];
  assert(p>=0&&q>=0&&p<n*n&&q<n*n&&E.accessible(p)&&E.accessible(q),'Guest off path');
  assert(distances([p%n,Math.floor(p/n)],[q%n,Math.floor(q/n)])<=1,'Non-adjacent guest step');
  assert(g[i+2]>=0&&g[i+2]<1024);
  if(target!==-1)assert(sim.anchors.get(target)?.price,'Unknown destination '+target)
 }
}
function audit(m,kind){
 const {id,n,gate}=m,s=sim.state;
 assert.equal(idOf(s),id);
 const gates=s.objects.filter(v=>v.id==='gate');
 assert.equal(gates.length,1);
 assert.deepEqual([gates[0].x,gates[0].y],gate);
 assert(E.accessible(index(...gate)),'Entrance missing from engine');
 const used=new Set(),paths=[],rides=[];
 for(const b of s.objects){
  eachTile(b,defs,(x,y)=>{
   const k=x+n*y;
   assert(landAt(id,x,y)&&!used.has(k),'Invalid footprint on '+id+' '+b.id+' at '+x+','+y);
   used.add(k);assert.equal(sim.cells.get(k),b)
  });
  if(b.id==='path'){
   if(kind!=='scenario')assert(E.accessible(index(b.x,b.y)),'Disconnected path on map '+id+' at '+b.x+','+b.y);
   paths.push(index(b.x,b.y))
  }
  if(defs[b.id].group==='rides')rides.push(b.id+'@'+index(b.x,b.y));
  if(defs[b.id].price&&kind==='built'){
   assert(b.linked&&hasAccess(sim,b,defs),'Disconnected '+b.id+' on map '+id);
   assert(E.accessible(E.stat(index(b.x,b.y),0)))
  }
 }
 assert(paths.length>0);
 assert.equal(sim.cells.size,used.size);
 if(kind==='empty')assert.equal(sim.entities.length,0);
 if(kind==='built'){
  assert(rides.length>=3);assert(sim.entities.some(b=>defs[b.id].group==='shops'));
  const roadKey=paths.sort((a,b)=>a-b).join(','),rideKey=rides.sort().join(',');
  assert(!pathIds.has(roadKey),'Repeated path layout');pathIds.add(roadKey);
  assert(!ridesIds.has(rideKey),'Repeated ride layout');ridesIds.add(rideKey)
 }
 guests()
}
function replay(m){
 const serialized=save(),state=validate(serialized,defs);
 assert.equal(idOf(state),m.id);
 advance(61);const expected=sim.snapshot();
 const other=m.n===48?1:9;
 sim.load(newPark(defs,other,'empty','fr'));
 assert.equal(index(1,1),1+islands[other].n);
 sim.load(state);assert.equal(index(1,1),1+m.n);
 advance(61);assert.deepEqual(sim.snapshot(),expected,'Save replay diverged on map '+m.id);
 guests()
}
assert.equal(islands.length,13);
for(const m of islands){
 assert.equal(islands[m.id],m);terrain(m);
 for(const kind of ['empty','built']){
  const park=newPark(defs,m.id,kind,'fr');
  sim.load(validate(JSON.stringify(park),defs));
  assert.equal(sim.state.plan.scenario,0);
  grid(m);audit(m,kind);
  advance(kind==='built'?463:17);guests();
  if(kind==='built'){
   const after=sim.snapshot();
   assert(after.objects.some(b=>b.riders>0),'No customers on map '+m.id)
  }
  replay(m)
 }
}
for(const [n,qty] of [[20,4],[32,5],[48,4]]){
 const sizes=areas.get(n);
 assert.equal(sizes.length,qty);
 console.log(n+' × '+n,qty,'maps, buildable tiles',Math.min(...sizes),'to',Math.max(...sizes))
}
for(const [a,b] of [[20,32],[32,48]])assert(Math.max(...areas.get(a))<Math.min(...areas.get(b)));
console.log('Distinct shapes, connected paths, attractions, guest movement and replay passed.');
assert.equal(scenarios.length,16);
for(let i=1;i<=15;i++){
 const s=scenario(defs,i,'fr');
 sim.load(validate(JSON.stringify(s),defs));
 const m=islands[idOf(s)];assert.equal(sim.state.plan.scenario,i);
 audit(m,'scenario');
 const goals=scenarioGoals(sim.state,census(sim.state,defs),E);
 assert(goals.length&&goals.every(([v,t,en,fr])=>Number.isFinite(v)&&t>0&&en&&fr));
 advance(808);guests();replay(m)
}
console.log('All 15 scenarios passed initial goals, daily rollover and reload checks.');
// An open catalog or rejected save must never change the map underneath a live park.
const legacy=initial(defs);delete legacy.map;
sim.load(newPark(defs,9,'built','fr'));advance(34);
const baseline=save(),active=islands[9];
for(const candidate of [legacy,newPark(defs,1,'built','en'),scenario(defs,3,'fr')]){
 validate(JSON.stringify(candidate),defs);grid(active);assert.equal(save(),baseline)
}
for(const id of [-1,13,3.5,'1']){
 const bad=JSON.parse(baseline);bad.map=id;
 assert.throws(()=>validate(bad,defs));grid(active)
}
const invalid=newPark(defs,1,'built','en');
invalid.objects.find(b=>b.id==='gate').x=0;
assert.throws(()=>validate(invalid,defs));grid(active);assert.equal(save(),baseline);
sim.load(validate(JSON.stringify(legacy),defs));audit(islands[0],'legacy');
console.log('Legacy parks, invalid imports and map preview isolation passed.');
// Exercise a real ride, auto-paving and a saved draft beyond the old 31×31 limit.
{
 const {n,gate}=islands[9],s=newPark(defs,9,'empty','en');
 s.objects=[entry('gate',...gate,defs)];sim.load(s);
 const [x,y]=gate;
 const ride=checkPlacement(sim,defs,'wheel',x,y-5);
 assert.equal(ride.error,'');s.objects.push(ride.b);sim.rebuild();
 assert.equal(ride.b.linked,false);
 const route=routeToGate(sim,defs,ride.b);
 assert(route.length>0&&route.every(([u,v])=>v>31&&land(u,v)));
 const proposal=pathPlan(sim,defs,route[0],route.at(-1),0,route,'brick');
 assert.equal(proposal.error,'');s.objects.push(...proposal.parts);sim.rebuild();
 assert(ride.b.linked&&E.accessible(index(...route.at(-1))));
 advance(260);guests();assert(sim.snapshot().objects.some(b=>b.riders>0));
 const rail=seedTrack(x-4,y-6,1);rail.rails=['right','right','flat','right','right'];
 assert(layout(rail,context(sim)).closed);const q=checkDesign(rail);
 assert([...q.occ.keys()].every(k=>k>=1024));
 s.objects.push(rail);sim.update();sim.rebuild();
 s.draft={x,y:y-2,color:2,rot:1,station:true,rails:[]};
 const roundTrip=validate(save(),defs);
 assert.deepEqual(roundTrip.draft,s.draft);
 assert(roundTrip.walk.some((p,i)=>i%8===0&&p>=1024));
 assert.equal(index(...gate),x+n*y);assert(E.accessible(index(...gate)));
 replay(islands[9]);
 const bad=sim.snapshot();bad.walk[0]=n*n;assert.throws(()=>validate(bad,defs))
}
console.log('High-index ride access, track building, visitors, saves and drafts passed.');
// A dense 48 × 48 map must survive a save with more than 1,024 distinct objects.
{
 const m=islands[12],s=newPark(defs,m.id,'empty','en');
 s.objects=[];
 for(let y=0;y<m.n;y++)for(let x=0;x<m.n;x++)if(landAt(m.id,x,y)){
  s.objects.push(entry(x===m.gate[0]&&y===m.gate[1]?'gate':'path',x,y,defs))
 }
 assert(s.objects.length>1024);
 sim.load(validate(JSON.stringify(s),defs));
 for(const b of sim.state.objects)assert(E.accessible(index(b.x,b.y)));
 const restored=validate(save(),defs);
 assert.equal(restored.objects.length,s.objects.length);
 assert.equal(restored.map,m.id);
 console.log('Dense park passed with',restored.objects.length,'reachable tiles.')
}
