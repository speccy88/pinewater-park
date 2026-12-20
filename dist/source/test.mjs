// SPDX-License-Identifier: GPL-3.0-only. Run from dist with Node 24.
import fs from 'node:fs';import assert from 'node:assert/strict';
import {initial,catalog,validate,entry} from '../world.js';
import {simulation} from '../sim.js';
const defs=catalog(fs.readdirSync('og').filter(x=>x.endsWith('.dat')).map(x=>({id:x.slice(0,-4)})));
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
