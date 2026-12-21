// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run from dist with node source/strategy-test.mjs.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {catalog,initial,validate,scenario,entry,eachTile} from '../world.js';
import {simulation} from '../sim.js';
import {DAY,day,census,chapter,operating,scenarioGoals,eligible,upgradeCost,stopped,ready} from '../strategy.js';
import {land,index} from '../art.js';
const defs=catalog(),E=(await WebAssembly.instantiate(await readFile('park.wasm'))).instance.exports;
const sim=simulation(E,defs);
function load(s){sim.load(s);return sim.state}
function advance(n=DAY){for(let i=0;i<n;i++)sim.tick()}
function check(){return validate(JSON.stringify(sim.snapshot()),defs)}
function change(action){
 sim.update();action(sim.state,sim.state.plan);sim.rebuild()
}
// Each command uses a top-left footprint. Only wild vegetation can be cleared.
function place(id,x,y){
 const s=sim.state,b=entry(id,x,y,defs),cells=new Set();
 assert(eligible(s,id),'Research missing: '+id);
 eachTile(b,defs,(i,j)=>{
  assert(land(i,j),'Off land: '+id+' '+i+','+j);
  const old=sim.cells.get(index(i,j));
  assert(!old||old.wild,'Overlap: '+id+' with '+old?.id+' '+i+','+j);
  cells.add(index(i,j))
 });
 assert(s.cash>=defs[id].cost,'Not enough cash: '+id+' '+s.cash);
 change(()=>{
  s.cash-=defs[id].cost;
  s.objects=s.objects.filter(a=>!a.wild||!cells.has(index(a.x,a.y)));s.objects.push(b)
 });
 if(b.price)assert(b.linked,'Disconnected: '+id);
}
function build(...items){for(const a of items)place(...a)}
function path(x1,x2,y){for(let x=x1;x<=x2;x++)place('path',x,y)}
function improve(...ids){
 for(const id of ids){
  const s=sim.state,b=s.objects.find(o=>o.id===id),fee=upgradeCost(defs[id],b);
  assert(b&&b.level<2&&s.cash>=fee);
  change(()=>{s.cash-=fee;b.level++})
 }
}
const old=initial(defs);old.ticks=5*DAY;old.goals=4;old.admitted=200;
for(const b of old.objects){delete b.wear;delete b.level;delete b.refused}
const legacy=load(validate(JSON.stringify(old),defs));
assert.equal(legacy.goals,4);assert.equal(legacy.plan.baseAdmissions,200);assert(ready(legacy));
assert(sim.entities.every(b=>b.level===0&&b.wear===0&&b.refused===0));
assert.throws(()=>validate({...sim.snapshot(),plan:{...legacy.plan,admission:-1}},defs));
for(let i=0;i<=3;i++){
 const s=load(i?scenario(defs,i,'fr'):initial(defs));
 assert.equal(s.plan.scenario,i);
 assert(sim.entities.every(b=>b.linked));
 if(i===2)assert(stopped(sim.entities.find(b=>b.id==='coaster')));
 const cash=s.cash,guestCount=E.count(),cost=E.operating()*10+operating(s).total;
 advance();
 const first=s.plan.history.at(-1);
 assert.equal(first.cost,cost);assert.equal(first.net,s.last);
 assert.equal(first.count,E.count());assert.equal(s.profit,0);
 if(i===3)assert(s.last>0);
 if(i===2)assert(!stopped(sim.entities.find(b=>b.id==='coaster')));
 // All non-ticket inflows during this day are chapter prizes.
 const prizes=sim.events.filter(e=>e.startsWith('award:')).reduce((a,e)=>a+Number(e.slice(6)),0);
 assert.equal(s.cash,cash+first.net+prizes);
 assert.equal(s.cash,cash+prizes+(s.admitted-s.plan.baseAdmissions)*4+sim.entities.reduce((a,b)=>a+b.revenue,0)-cost);
 advance(9*DAY+689);const snap=check();
 advance(DAY+333);const future=check();
 load(structuredClone(snap));assert.deepEqual(sim.snapshot(),snap);
 advance(DAY+333);assert.deepEqual(sim.snapshot(),future);
 advance(38*DAY);
 assert.equal(sim.state.plan.history.length,14);assert(ready(sim.state));
 if(i===1)assert(sim.entities.some(b=>b.wear===100));
 console.log('50-day replay',s.name,'initial guests',guestCount,'ending cash',sim.state.cash,'admissions',sim.state.admitted);
 check()
}
for(const seg of [1,2,3]){
 const s=initial(defs);load(s);
 const demand=E.capacity();
 change((s,p)=>p.admission=20);assert(E.capacity()<demand);
 change((s,p)=>{p.admission=4;p.ad=seg;p.days=3});
 assert(E.capacity()>demand);advance(2*DAY);
 let targeted=0;
 for(let i=0;i<E.count();i++)targeted+=+(sim.guests[8*i+7]%3===seg-1);
 assert(targeted>E.count()/2);
 advance(DAY);assert.equal(s.plan.days,0);assert.equal(s.plan.ad,0);
}
function result(){
 const s=sim.state;
 const targets=scenarioGoals(s,census(s,defs),E).map(([n,t])=>n+'/'+t);
 console.log(s.name,'day',day(s),'cash',s.cash,'admissions',s.admitted,'goals',targets,'medal',s.plan.medal,'won day',s.plan.won,'chapter',chapter(s.plan));
 check();assert(s.plan.medal>0)
}
// Scenario 1. Families, clean facilities and a funded research project.
{
 const s=load(scenario(defs,1));
 change((s,p)=>p.staff=[1,1,0]);
 build(['carousel',16,19],['swing',12,19],['ice',14,14],['path',21,17],['drinks',21,18]);
 advance(4*DAY);assert(eligible(s,'planes'));place('planes',8,14);
 advance(8*DAY);result();
}
// Scenario 2. Service the old rides, diversify and pay down the debt.
{
 const s=load(scenario(defs,2));
 advance(4*DAY);
 build(['ship',10,5],['octopus',22,5],['toilets',23,10],['firstaid',14,7]);
 change((s,p)=>p.staff=[2,2,1]);
 advance(4*DAY);improve('carousel','swing','tower');
 for(let i=0;i<21&&!s.plan.medal;i++){
  if(s.cash>=s.plan.loan){s.cash-=s.plan.loan;s.plan.loan=0}
  advance()
 }
 result()
}
// Scenario 3. Full expansion using only buildable land, ticket income and prizes.
{
 const s=load(scenario(defs,3));
 build(['coaster',9,4],['path',14,21],['path',13,21],['path',12,21],['path',11,21],['path',10,21],['path',9,21],['haunt',10,22],['cups',9,16],['tower',12,18],['carousel',16,19],['drinks',19,11]);
 path(3,7,15);
 build(['burger',3,13],['toilets',5,13],['firstaid',3,16],['bin',14,11],['bin',14,12],['bench',14,13],['bench',14,17],['statue',11,19],['roses',10,19],['flag',9,19],['gazebo',19,20]);
 change((s,p)=>{p.staff=[2,2,1];p.admission=6;p.budget=2});
 advance(5*DAY);
 build(['train',16,5],['karts',24,13],['swing',6,20]);
 path(22,26,10);build(['gifts',24,11],['coffee',26,11],['ice',26,8]);
 advance(4*DAY);
 build(['planes',21,12],['lantern',18,18],['fence',8,23],['topiary',7,23],['blossom',6,23],['oak',5,23],['flowers',4,19]);
 change((s,p)=>{p.staff=[3,3,1];p.admission=8;p.focus=1});
 advance(5*DAY);build(['octopus',5,16],['pendulum',21,6]);
 improve('ship','haunt');
 advance(2*DAY);for(let y=8;y>=4;y--)place('path',15,y);place('circus',16,1);advance(17*DAY);result();assert.equal(chapter(s.plan),5)
}
