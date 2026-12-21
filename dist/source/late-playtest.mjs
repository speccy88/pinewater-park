// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run node source/late-playtest.mjs from the game directory.
// Scripted real-time park management. Use only actions available in the UI.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {catalog,scenario,entry,eachTile,validate} from '../world.js';
import {simulation} from '../sim.js';
import {land,index} from '../art.js';
import {DAY,census,day,eligible,upgradeCost,scenarioGoals,scenarios} from '../strategy.js';
import {seedTrack,checkDesign,built,details} from '../rails.js';
const defs=catalog(),E=(await WebAssembly.instantiate(await readFile('park.wasm'))).instance.exports;
const sim=simulation(E,defs);
let s,p;
function change(fn){
 sim.update();fn();assert(s.cash>=0,'Unfunded action');sim.rebuild()
}
function buy(id,x,y,ride){
 assert(eligible(s,id),'Research pending for '+id);
 const b=ride||entry(id,x,y,defs),cells=new Set();
 if(ride)checkDesign(ride);
 eachTile(b,defs,(i,j)=>{
  assert(land(i,j),'Water at '+i+','+j);
  const k=index(i,j),old=sim.cells.get(k);
  assert(!old||old.wild,'Occupied '+i+','+j+' by '+old?.id+' building '+id);
  cells.add(k)
 });
 change(()=>{
  s.cash-=details(b,defs[id]).cost;
  s.objects=s.objects.filter(o=>!o.wild||!cells.has(index(o.x,o.y)));
  s.objects.push(b)
 });
 if(b.price)assert(b.linked,'Unreachable '+id)
}
function operate(fee,staff,budget=0,focus=p.focus){
 change(()=>{p.admission=fee;p.staff=staff;p.budget=budget;p.focus=focus})
}
function upgrade(...ids){
 for(const id of ids){
  const b=s.objects.find(o=>o.id===id);
  assert(b&&b.price&&b.level<2);
  change(()=>{s.cash-=upgradeCost(details(b,defs[b.id]),b);b.level++;b.wear=0})
 }
}
function repay(){
 while(p.loan&&s.cash>=3000)change(()=>{
  const fee=Math.min(2500,p.loan);s.cash-=fee;p.loan-=fee
 })
}
function advance(n=1){
 for(let i=0;i<n&&!p.medal;i++){
  for(let j=0;j<DAY&&!p.medal;j++){sim.tick();assert(s.cash>=0)}
  if(process.env.DEBUG_PARK)console.log(day(s),s.cash,s.last,E.count(),s.admitted,p.loan,E.capacity(),p.work)
 }
}
function run(id){
 sim.load(scenario(defs,id,'fr'));s=sim.state;p=s.plan;
 if(id===11){
  operate(8,[3,2,1]);
  buy('castle',17,28);
  for(const [x,y] of [[12,28],[19,28],[10,28],[18,26],[8,28]])buy('dragon',x,y);
  upgrade('coaster','pendulum','bumper','circus','haunt','carousel')
 }
 if(id===12){
  operate(9,[4,2,1]);
  const ride=seedTrack(20,39,2,1);
  ride.rails=['up','down','loop','loop','left','left',...Array(9).fill('flat'),'left','left'];
  ride.price=built(ride).attr.price;
  buy('customrail',ride.x,ride.y,ride)
 }
 if(id===13){
  operate(8,[3,2,1],2,2);
  for(let y=41;y>=24;y--)buy('path',23,y);
  for(let x=16;x<=31;x++)if(x!==23)buy('path',x,35);
  for(const b of [['coaster',17,29],['wheel',20,36],['ship',24,31],['swing',24,36],['tower',20,39],['carousel',24,39],['cups',20,26],['haunt',24,26],['toilets',24,42],['firstaid',21,42],['drinks',17,36],['gifts',28,36],['ice',30,36]])buy(...b);
  for(let x=24;x<=29;x++)buy('signal',x,21);
  advance(2);
  operate(9,[3,3,1],2,0);
  buy('karts',24,22);
  advance(6);
  buy('bumper',19,22);
  operate(9,[3,3,1])
 }
 if(id===14){
  operate(9,[4,2,2]);
  const decor=['pine','maple','oak','torch','sail','boulder','statue','parasol','cane','gumtree','cactus','palm'];
  for(let i=0;i<decor.length;i++)buy(decor[i],5+i,37)
 }
 if(id===15){
  operate(11,[4,3,0],1,0);
  for(let i=0;i<24;i++){repay();advance()}
  buy('bumper',37,38);buy('swing',18,44);buy('planes',33,43);buy('haunt',36,43);
  upgrade('ice','popcorn','coffee','cotton','burger','drinks','fries','balloons','gifts','pizza');
  operate(12,[4,4,0])
 }
 advance(scenarios[id][2]-day(s)+1);
 const goals=scenarioGoals(s,census(s,defs),E);
 console.log(id,s.name,'day',day(s),'/',scenarios[id][2],s.cash,goals.map(([n,t])=>n+'/'+t).join(' '));
 validate(JSON.stringify(sim.snapshot()),defs);
 assert(p.medal>=2&&p.won<=scenarios[id][2])
}
for(let id=11;id<=15;id++)if(!process.argv[2]||id===Number(process.argv[2]))run(id)
