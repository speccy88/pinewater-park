// SPDX-License-Identifier: GPL-3.0-only
// Run from dist with: node source/test-placement.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkPlacement,shiftCell,pathPlan,routeToGate,hasAccess} from '../placement.js';
import {initial,catalog} from '../world.js';
import {simulation} from '../sim.js';

const defs=catalog();
const {instance}=await WebAssembly.instantiate(await readFile('park.wasm'));
const sim=simulation(instance.exports,defs);
sim.load(initial(defs,true));

function preview(tool,x,y,error='',rot=0){
 const before=structuredClone(sim.snapshot());
 const cells=new Map(sim.cells),anchors=new Map(sim.anchors);
 const result=checkPlacement(sim,defs,tool,x,y,rot);
 const label=tool+' at '+x+','+y;
 assert.equal(result.error,error,label);
 assert.ok(Array.isArray(result.blocked),label);
 assert.ok(result.wild instanceof Set,label);
 assert.equal(sim.state.cash,before.cash,label+' charged for a preview');
 assert.deepEqual(sim.snapshot(),before,label+' changed the park or simulation');
 assert.deepEqual(sim.cells,cells,label+' changed the occupancy map');
 assert.deepEqual(sim.anchors,anchors,label+' changed object anchors');
 return result;
}

// The final tile of the entrance path is the protected gate.
for(let y=16;y<=23;y++){
 assert.equal(sim.cells.get(15+32*y)?.id,y===23?'gate':'path');
 assert.deepEqual(preview('bench',15,y,'occupied').blocked,[[15,y]]);
}
const overlap=preview('wheel',15,19,'occupied');
assert.deepEqual(overlap.blocked.slice().sort((a,b)=>a[1]-b[1]),[[15,18],[15,19],[15,20]]);
// Only one corner of each footprint clips the start of the path.
for(const x of [14,16]){
 assert.deepEqual(preview('wheel',x,15,'occupied').blocked,[[15,16]]);
}
const free=preview('wheel',13,19);
assert.deepEqual([free.b.id,free.b.x,free.b.y],['wheel',12,18]);
assert.equal(free.fee,defs.wheel.cost);
assert.deepEqual(free.blocked,[]);
assert.equal(free.wild.size,0);
assert.equal(preview('tbr1',13,19,'',3).b.rot,3);
preview('bench',0,0,'outside');

// Previewing a build on wild scenery flags it without removing it.
const tree=sim.state.objects.find(b=>b.wild);
assert.ok(tree);
const replace=preview('path',tree.x,tree.y);
assert.deepEqual([...replace.wild],[tree]);
assert.strictEqual(sim.cells.get(tree.x+32*tree.y),tree);

sim.state.cash=defs.wheel.cost-1;
preview('wheel',13,19,'funds');
sim.state.cash=defs.wheel.cost;
preview('wheel',13,19);

// A non-anchor tile of an existing ride must also block construction.
sim.load(initial(defs));
sim.tick();
const wheel=sim.state.objects.find(b=>b.id==='wheel');
const edgeX=wheel.x+defs.wheel.size-1,edgeY=wheel.y+defs.wheel.size-1;
assert.deepEqual(preview('path',edgeX,edgeY,'occupied').blocked,[[edgeX,edgeY]]);

for(const [dir,expected,edge] of [
 ['nw',[12,19],[0,19]],['se',[14,19],[31,19]],
 ['ne',[13,18],[13,0]],['sw',[13,20],[13,31]]
]){
 assert.deepEqual(shiftCell([13,19],dir),expected,dir+' direction');
 assert.deepEqual(shiftCell([...edge],dir),edge,dir+' boundary');
}
console.log('Placement, entrance protection, preview side effects, and directional controls passed.');
sim.load(initial(defs,true));
const snap=sim.snapshot();
const route=pathPlan(sim,defs,[15,17],[12,15],0);
assert.equal(route.fee,5*defs.path.cost);
assert.equal(route.existing.length,1);
assert.deepEqual(route.parts.map(b=>[b.x,b.y]),[[14,17],[13,17],[12,17],[12,16],[12,15]]);
assert.equal(pathPlan(sim,defs,[15,17],[12,15],1).parts.length,4);
assert.equal(pathPlan(sim,defs,[15,18],[15,19]).error,'start');
assert.equal(pathPlan(sim,defs,[15,17],[15,23]).error,'occupied');
assert.equal(pathPlan(sim,defs,[15,17],[0,0]).error,'outside');
assert.deepEqual(sim.snapshot(),snap);
console.log('Multi-tile paths and bends passed');
const isolated=preview('wheel',11,16).b;
assert.equal(hasAccess(sim,isolated,defs),false);
assert(hasAccess(sim,preview('wheel',13,19).b,defs));
sim.update();sim.state.objects.push(isolated);sim.rebuild();
const link=routeToGate(sim,defs,isolated);
assert.equal(link.length,2);
const plan=pathPlan(sim,defs,link[0],link.at(-1),0,link);
assert.equal(plan.error,'');
assert.equal(plan.fee,24);
sim.update();sim.state.objects.push(...plan.parts);sim.rebuild();
assert(isolated.linked);
assert(hasAccess(sim,isolated,defs));
console.log('Automatic access route passed');
