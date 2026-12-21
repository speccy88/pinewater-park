// SPDX-License-Identifier: GPL-3.0-only. Run from dist with Node 24.
import fs from 'node:fs';import assert from 'node:assert/strict';
import {initial,catalog,validate,entry} from '../world.js';
import {simulation} from '../sim.js';
const defs=catalog();
const bytes=fs.readFileSync('park.wasm');
const sim=simulation((await WebAssembly.instantiate(bytes)).instance.exports,defs);
const s=initial(defs);sim.load(s);
function test(n){
 for(let i=0;i<n;i++){
  sim.tick();if(i%100===0)validate(JSON.stringify(sim.snapshot()),defs)
 }
 console.log('tick, guests, demand, cash, last day net, rating',s.ticks,sim.engine.count(),sim.engine.capacity(),s.cash,s.last,sim.engine.rating());
}
console.log(sim.entities.map(b=>[b.id,b.linked]));
assert(sim.entities.length===8&&sim.entities.every(b=>b.linked));test(800);test(800);
const snapshot=sim.snapshot();let bad=structuredClone(snapshot);bad.walk[0]=10999;
assert.throws(()=>validate(bad,defs));bad=structuredClone(snapshot);bad.objects.push(bad.objects[0]);assert.throws(()=>validate(bad,defs));
const pack=JSON.stringify(snapshot);sim.load(validate(pack,defs));assert.deepEqual(sim.snapshot(),snapshot);
for(let i=0;i<150;i++)sim.tick();const roll=sim.snapshot();
sim.load(validate(pack,defs));for(let i=0;i<150;i++)sim.tick();assert.deepEqual(sim.snapshot(),roll);
sim.update();sim.state.objects=sim.state.objects.filter(b=>b.id!=='path');sim.rebuild();assert(sim.entities.every(b=>!b.linked));test(1000);assert.equal(sim.engine.count(),0);
sim.load(initial(defs,true));test(100);console.log('OK')

const oldPark=initial(defs);oldPark.custom='unused';const plant=oldPark.objects.find(b=>b.wild);
plant.id='custom';plant.rot=3;plant.wild=false;
const restored=validate(JSON.stringify(oldPark),defs);
assert(!('custom' in restored));assert(restored.objects.some(b=>b.x===plant.x&&b.y===plant.y&&b.rot===3&&b.id==='tbr1'));
assert.equal(Object.values(defs).filter(v=>v.rotates&&!v.art).length,19);
console.log('Scenery migration passed');
