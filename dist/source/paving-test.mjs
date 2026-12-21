// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run from dist with node source/paving-test.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalog,initial,validate} from '../world.js';
import {index} from '../art.js';
import {pathPlan,routeToGate,checkPlacement} from '../placement.js';
import {simulation} from '../sim.js';
import {surfaces,surfaceCost} from '../paths.js';

const defs=catalog();
const {instance}=await WebAssembly.instantiate(await readFile('park.wasm'));
const sim=simulation(instance.exports,defs);
const at=(x,y)=>sim.cells.get(index(x,y));
const coords=b=>[b.x,b.y];
const expected={stone:12,brick:16,deck:19,cobble:18,gravel:8,slate:24,mosaic:30,garden:15,candy:21};
assert.deepEqual(Object.keys(surfaces).sort(),Object.keys(expected).sort());
assert.equal(defs.path.cost,expected.stone);
function preview(start,end,style,reface=false,error='',turn=0,route=null){
 const before=structuredClone(sim.snapshot());
 const q=pathPlan(sim,defs,start,end,turn,route,style,reface);
 assert.equal(q.error,error,style+' from '+start+' to '+end);
 assert.equal(q.fee,expected[style]*q.parts.length);
 assert.equal(new Set(q.parts.map(b=>index(...coords(b)))).size,q.parts.length);
 assert(q.parts.every(b=>b.id==='path'&&b.surface===style&&!b.wild));
 assert.deepEqual(sim.snapshot(),before,'Preview must not mutate the park');
 return q;
}
function commit(q){
 assert.equal(q.error,'');
 const s=sim.state,money=s.cash;
 sim.update();
 s.cash-=q.fee;
 s.objects=s.objects.filter(b=>!q.wild.has(b)).concat(q.parts);
 sim.rebuild();
 assert.equal(s.cash,money-q.fee);
 for(const b of q.parts)assert.equal(at(...coords(b)),b);
 validate(JSON.stringify(sim.snapshot()),defs);
}
function reload(){
 const before=sim.snapshot();
 sim.load(validate(JSON.stringify(before),defs));
 assert.deepEqual(sim.snapshot(),before,'Paving and visitor state must survive a save/reload');
}

for(const [style,price] of Object.entries(expected)){
 assert.equal(surfaceCost(style),price);
 assert(surfaces[style].slice(0,2).every(v=>typeof v==='string'&&v.length>0));
 sim.load(initial(defs,true));
 const src=[15,17],dst=[12,15];
 const other=preview(src,dst,style,false,'',1);
 assert.equal(other.parts.length,4);
 assert.deepEqual(other.existing,[[15,17],[15,16]]);
 sim.state.cash=5*price-1;
 preview(src,dst,style,false,'funds');
 sim.state.cash++;
 const q=preview(src,dst,style);
 assert.deepEqual(q.parts.map(coords),[[14,17],[13,17],[12,17],[12,16],[12,15]]);
 assert.deepEqual(q.existing,[[15,17]]);
 commit(q);
 assert.equal(sim.state.cash,0);
 assert.equal(at(15,17).surface??'stone','stone');
 assert(sim.engine.accessible(index(...dst)));
 preview(src,dst,style,false,'start');
 preview([14,17],dst,style,true,'start');
 reload();
}
console.log('All nine surfaces, prices, bends, balance limits and saves passed.');

// A stretch combining legacy stone, new brick and wood. Reuse is free in
// construction mode. Renovation charges only the paving actually replaced.
sim.load(initial(defs,true));
assert.equal(at(15,17).surface,undefined);
preview([15,16],[15,22],'stone',true,'start');
commit(preview([15,17],[13,17],'brick'));
commit(preview([13,17],[11,17],'deck'));
const line=[11,12,13,14,15].map(x=>[x,17]);
const pattern=()=>line.map(p=>at(...p).surface??'stone');
assert.deepEqual(pattern(),['deck','deck','brick','brick','stone']);
const extension=preview([11,17],[16,17],'slate');
assert.deepEqual(extension.parts.map(coords),[[16,17]]);
assert.deepEqual(extension.existing,line);
const saved=sim.state.cash;
sim.state.cash=3*expected.brick-1;
preview([11,17],[15,17],'brick',true,'funds');
sim.state.cash=saved;
const mixed=preview([11,17],[15,17],'brick',true);
assert.deepEqual(mixed.parts.map(coords),[[11,17],[12,17],[15,17]]);
assert.deepEqual(mixed.existing,[[13,17],[14,17]]);
assert.deepEqual([...mixed.wild],[at(11,17),at(12,17),at(15,17)]);
assert.equal(mixed.fee,48);
commit(mixed);
assert.deepEqual(pattern(),line.map(()=>'brick'));
assert(line.every(p=>sim.engine.accessible(index(...p))));
commit(preview([15,17],[11,17],'stone',true));
assert.deepEqual(pattern(),line.map(()=>'stone'));
reload();
const bad=preview([11,17],[10,17],'garden',true,'occupied');
assert.deepEqual(bad.blocked,[[10,17]]);
assert.equal(at(10,17),undefined);
for(const reface of [false,true]){
 const gate=preview([15,22],[15,23],'mosaic',reface,'occupied');
 assert.deepEqual(gate.blocked,[[15,23]]);
 assert.equal(at(15,23).id,'gate');
}
preview([15,17],[0,0],'candy',false,'outside');
const wild=sim.state.objects.find(b=>b.wild);
preview(coords(wild),coords(wild),'deck',true,'occupied');
assert.equal(at(...coords(wild)),wild);
const fresh=preview(coords(wild),coords(wild),'deck');
assert(fresh.wild.has(wild));
for(const invalid of ['','water','toString','__proto__',42,null,['deck'],{}]){
 const v=sim.snapshot();
 v.objects.find(b=>b.id==='path').surface=invalid;
 assert.throws(()=>validate(JSON.stringify(v),defs),'Unknown paving accepted');
}
console.log('Mixed resurfacing, protected gate, scenery, old saves and invalid IDs passed.');

// Automated access uses the selected surface and continues serving guests after repaving.
sim.load(initial(defs,true));
const ride=checkPlacement(sim,defs,'wheel',11,16).b;
sim.update();sim.state.objects.push(ride);sim.rebuild();
assert.equal(ride.linked,false);
const route=routeToGate(sim,defs,ride);
assert.equal(route.length,2);
const connection=preview(route[0],route.at(-1),'mosaic',false,'',0,route);
assert.equal(connection.fee,60);
commit(connection);
assert(ride.linked);
for(let i=0;i<500;i++)sim.tick();
const active=sim.snapshot();
assert(active.visitors>0);
commit(preview(route[0],route.at(-1),'gravel',true,'',0,route));
assert(ride.linked);
assert.equal(sim.engine.count(),active.visitors);
assert.deepEqual(sim.snapshot().walk,active.walk);
reload();
assert(sim.entities[0].linked);
console.log('Automatic paths, live guest preservation and ride connectivity passed.');
