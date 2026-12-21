// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run from the game directory with node source/coaster-test.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkDesign,context,details,joinTrack,layout,limit,maxRise,nextPart,pieces,rideStats,seedTrack,stationPrice,types} from '../rails.js';
import {catalog,eachTile,initial,scenario,validate} from '../world.js';
import {simulation} from '../sim.js';
import {index} from '../art.js';
const defs=catalog(), E=(await WebAssembly.instantiate(await readFile('park.wasm'))).instance.exports;
const sim=simulation(E,defs);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const tangent=(a,b)=>['x','y','z'].map(k=>(b[k]-a[k])/distance(a,b));
function continuity(q){
 assert(q.closed&&!q.error);
 for(const [i,p] of q.parts.entries()){
  const pts=p.points, next=q.parts[(i+1)%q.parts.length].points;
  assert(distance(pts.at(-1),next[0])<1e-7,'Open seam after '+p.kind);
  const a=tangent(pts.at(-2),pts.at(-1)),b=tangent(next[0],next[1]);
  assert(a.reduce((n,v,j)=>n+v*b[j],0)>.9,'Discontinuous join after '+p.kind);
  for(const point of pts){
   const hit=p.tiles.some(t=>Math.max(Math.abs(point.x-t.x),Math.abs(point.y-t.y))<=.50001);
   assert(hit,'Track outside reserved cells in '+p.kind)
  }
 }
 const st=rideStats(q);
 assert(st.length>0&&st.time>0&&st.speed>0);
 assert(st.path.every((p,i)=>!i||p.time>st.path[i-1].time&&p.length>st.path[i-1].length));
 assert(distance(st.path.at(-1),st.path[0])<1e-7);
 assert.equal(q.parts.reduce((n,v)=>n+v.cost,0),q.cost)
}
const at=(rails,rot=0,x=15,y=14)=>({...seedTrack(x,y,rot),rails:rails?rails.split(' '):[]});
const close=(b,ctx)=>{
 const plan=layout(b,ctx);
 assert.equal(plan.error,'');
 const suffix=joinTrack(plan,ctx);
 assert(suffix&&suffix.length,'No return route for '+b.rails);
 assert.deepEqual(joinTrack(plan,ctx),suffix);
 const complete={...b,rails:b.rails.concat(suffix)};
 const result=layout(complete,ctx);
 continuity(result);
 assert.equal(checkDesign(complete).cost,result.cost);
 assert.equal(joinTrack(result,ctx),null);
 assert.equal(nextPart(result,'flat',ctx).error,'closed');
 return result
};
for(let dir=0;dir<4;dir++){
 for(const bend of ['left','right','wideL','wideR']){
  const b=at([bend,bend,'flat',bend,bend].join(' '),dir);
  const q=checkDesign(b);
  continuity(q);
  assert.equal(q.occ.size,bend.startsWith('wide')?14:6);
  assert.equal(q.cost,stationPrice+4*pieces[bend][2]+pieces.flat[2]);
  assert.equal(nextPart(layout({...b,rails:b.rails.slice(0,-1)}),bend).closes,true);
  assert.throws(()=>checkDesign({...b,rails:b.rails.concat('flat')}));
 }
 const p=close(at('up down boost loop brake',dir));
 const metrics=rideStats(p);
 assert.equal(metrics.loops,1);assert(metrics.height>10);
 const loop=p.parts.find(r=>r.kind==='loop');
 assert.equal(loop.tiles.length,3);
 const middle=Math.floor(loop.points.length/2);
 const f=tangent(loop.points[0],loop.points[1]),m=tangent(loop.points[middle],loop.points[middle+1]);
 assert(f.reduce((n,v,i)=>n+v*m[i],0)<-.95,'No inversion at loop crown');
 assert(metrics.speed>rideStats(checkDesign(at('left left flat left left',dir))).speed);
}
const noTrack=layout(seedTrack(14,14));
assert.equal(noTrack.cost,stationPrice);
assert.equal(nextPart(noTrack,'down').error,'low');
assert.equal(nextPart(layout({...seedTrack(11,13),rails:Array(maxRise).fill('up')}),'up').error,'high');
assert.equal(layout(seedTrack(0,0)).error,'edge');
assert.equal(layout(at('right right right flat')).error,'cross');
assert.equal(joinTrack(layout(at('right right right'))),null);
assert.equal(layout(seedTrack(12,13),new Map([[index(12,13),{id:'path'}]])).error,'occupied');
const blocked=new Map([[index(17,14),{id:'gate'}]]);
assert.equal(nextPart(noTrack,'loop',blocked).error,'occupied');
assert.equal(nextPart(noTrack,'loop',new Map([[index(17,14),{wild:true}]] )).error,'');
assert.throws(()=>checkDesign(at('flat right')));
for(const obj of [{rails:['unknown']},{color:4},{color:-1},{wild:true},{rails:Array(limit+1).fill('flat')}])assert.throws(()=>checkDesign({...at('left left flat left left'),...obj}));
// The upper track crosses the straight at 12,13. A single level does not give clearance.
const bridge=at('flat flat flat right up up right flat right flat flat flat',0,10,13);
assert.equal(layout({...bridge,rails:bridge.rails.with(5,'flat')}).error,'cross');
const crossing=close(bridge);
assert.equal(crossing.occ.get(index(12,13)).length,2);
let counted=0;
eachTile(crossing.b,defs,()=>counted++);
assert.equal(counted,crossing.occ.size);
assert(types.every(k=>pieces[k][2]>0));
console.log('Track shapes, height, clearance, prices, loops, return route and geometry passed');
// Connected entrances with no removal of built property on all five starting maps.
for(const [park,x,y,dir] of [[-1,14,16,1],[0,14,8,2],[1,21,17,3],[2,14,8,2],[3,10,16,2]]){
 const s=park<1?initial(defs,park<0):scenario(defs,park,'fr');
 sim.load(s);
 const original=JSON.stringify(sim.snapshot());
 const plan=close(at('up down loop',dir,x,y),context(sim));
 assert.equal(JSON.stringify(sim.snapshot()),original,'Preview changed simulation');
 const b=plan.b;
 b.title='Circuit n° 1';b.color=3;
 const d=details(b,defs[b.id]);
 assert.equal(d.cost,plan.cost);
 assert(s.cash>=d.cost);
 sim.update();s.cash-=d.cost;
 s.objects=s.objects.filter(o=>!o.wild||!plan.occ.has(index(o.x,o.y)));
 s.objects.push(b);
 sim.rebuild();assert(b.linked);
 for(const k of plan.occ.keys())assert.equal(sim.cells.get(k),b);
 assert.equal(layout(b,context(sim)).error,'occupied');
 assert.equal(layout(b,context(sim,b)).error,'');
 for(let i=0;i<925;i++)sim.tick();
 const save=JSON.stringify(sim.snapshot());
 const loaded=validate(save,defs);
 const saved=loaded.objects.find(o=>o.id==='customrail');
 assert(saved.riders>0&&saved.revenue>0);
 assert.deepEqual(saved.rails,b.rails);assert.equal(saved.title,b.title);assert.equal(saved.color,3);
 for(let i=0;i<250;i++)sim.tick();
 const expected=sim.snapshot();
 sim.load(loaded);
 assert.deepEqual(sim.snapshot(),JSON.parse(save));
 assert(saved.linked);
 for(let i=0;i<250;i++)sim.tick();
 assert.deepEqual(sim.snapshot(),expected,'Reload diverged');
 for(const corrupt of [{rails:['left']},{x:15,y:23},{rails:['bogus']},{rot:4},{color:9},{title:'X'.repeat(80)}]){
  const bad=JSON.parse(save);
  Object.assign(bad.objects.find(o=>o.id==='customrail'),corrupt);
  assert.throws(()=>validate(bad,defs))
 }
 console.log('Station',x,y,dir,s.name,'cost',d.cost,'riders',saved.riders);
}
// An in-progress coaster is a separate blueprint and does not occupy land.
{
 const s=initial(defs,true);
 const draft={x:14,y:16,rot:1,color:2,rails:['up','loop','down'],station:false};
 s.draft=draft;sim.load(s);
 const state=sim.snapshot();
 const copy=validate(JSON.stringify(state),defs);
 assert.deepEqual(copy.draft,draft);assert.equal(copy.cash,state.cash);
 assert(!copy.objects.some(b=>b.id==='customrail'));
 for(const invalid of [{x:-1},{rot:10},{color:-1},{rails:['bad']},{rails:Array(129).fill('flat')},{station:true}]){
  const v=validate(JSON.stringify({...state,draft:{...draft,...invalid}}),defs);
  assert(!v.draft);assert.equal(v.objects.length,copy.objects.length)
 }
 console.log('Valid and damaged draft recovery passed')
}
