// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run 'node source/grid-test.mjs' from the unpacked game directory.
// An optional second build, 'node source/grid-test.mjs legacy.wasm', also
// compares a complete day of 32 × 32 guest movements with an older engine.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
async function load(name){
 const {instance}=await WebAssembly.instantiate(await readFile(name));return instance.exports
}
const engine=await load('park.wasm');
const snapshot=E=>Array.from(new Int32Array(E.memory.buffer,E.walkers(),8*E.count()));
function setUp(E,n,gate){
 E.restore(0,90771);E.reset(8);
 const x=gate%n,y=Math.floor(gate/n);
 const tiles=new Set();
 for(let row=0;row<n;row++)tiles.add(x+n*row);
 for(let col=0;col<n;col++)tiles.add(col+n*y);
 for(const pos of tiles)E.path(pos);
 const anchors=[gate-1-n,gate+1+n,x-1+n*(n-2),x+1+n];
 for(const [i,p] of anchors.entries())E.add(p,1,6,6,4,24,58,1,i+1,i+1);
 E.connect();
 return {tiles,anchors}
}
// Move between different sizes on the same instance. Paths cannot wrap at row ends.
for(const n of [20,48,32,20]){
 const gate=(n-3)+(n-4)*n;
 assert.equal(engine.grid(n,gate),1);
 assert.equal(engine.count(),0);assert.equal(engine.accessible(gate),0);
 const {tiles,anchors}=setUp(engine,n,gate);
 for(let p=-1;p<=n*n;p++)assert.equal(engine.accessible(p),+tiles.has(p));
 for(const p of anchors)assert(tiles.has(engine.stat(p,0)));
 assert.equal(engine.stat(n*n,0),-1);
 engine.begin(0,18179);
 engine.step(6);assert.equal(engine.count(),1);
 assert.deepEqual(snapshot(engine).slice(0,2),[gate,gate]);
 engine.begin(481,18180);
 assert.equal(engine.count(),480);
 for(let t=0;t<1400;t++){
  engine.step(t);
  if(t%113===0){
   const people=snapshot(engine);
   for(let k=0;k<people.length;k+=8){
    assert(tiles.has(people[k]));assert(tiles.has(people[k+1]));
    assert(people[k+3]===-1||anchors.includes(people[k+3]))
   }
  }
 }
 for(const p of anchors)assert(engine.stat(p,2)>0,'No customers at '+p);
 const save=snapshot(engine),seed=engine.rng();
 for(let t=1400;t<1600;t++)engine.step(t);
 const expected=snapshot(engine),expectedSeed=engine.rng();
 engine.grid(n,gate);setUp(engine,n,gate);
 new Int32Array(engine.memory.buffer,engine.walkers(),save.length).set(save);
 engine.restore(save.length/8,seed);engine.connect();
 for(let t=1400;t<1600;t++)engine.step(t);
 assert.deepEqual(snapshot(engine),expected);assert.equal(engine.rng(),expectedSeed);
 engine.grid(n,n-1);engine.path(n);engine.connect();
 assert.equal(engine.accessible(n),0);assert.equal(engine.accessible(n-1),1);
 for(const bad of [[n,n*n],[n,-1],[n+1,gate],[0,0]])assert.equal(engine.grid(...bad),0);
 assert.equal(engine.accessible(n-1),1);
 console.log('Grid',n,'passed guest walks, save replay, bounds and admissions');
}
// Force distance-field eviction by placing 576 businesses at distinct doors.
engine.grid(48,0);
for(let i=0;i<48;i++)for(let j=0;j<48;j++){
 const p=i+j*48;
 if(i%2===0||j%2===0)engine.path(p);
 else engine.add(p,1,5,5,1,12,18,1,1,p)
}
engine.connect();engine.begin(480,8414);
for(let t=0;t<340;t++)engine.step(t);
assert.equal(engine.accessible(0),1);assert.equal(engine.accessible(2302),1);assert.equal(engine.accessible(2303),0);
console.log('Large grid with 576 businesses passed',engine.memory.buffer.byteLength,'bytes of WASM memory');
if(process.argv[2]){
 const reference=await load(process.argv[2]),primary=await load('park.wasm');
 for(const E of [reference,primary]){setUp(E,32,15+23*32);E.begin(480,5164)}
 for(let t=0;t<800;t++){
  assert.equal(primary.step(t),reference.step(t));assert.equal(primary.rng(),reference.rng());
  assert.deepEqual(snapshot(primary),snapshot(reference))
 }
 console.log('Original 32 × 32 engine replay matched for 800 ticks')
}
