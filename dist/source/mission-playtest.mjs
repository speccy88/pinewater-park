// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Run from dist with node source/mission-playtest.mjs [scenario numbers 4..10].
// Tick real visitor, payroll and research simulation. All changes are ordinary
// in-game choices: a valid placement, a staff setting or a paid transaction.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalog,scenario,validate,eachTile} from '../world.js';
import {simulation} from '../sim.js';
import {scenarios,DAY,census,scenarioGoals,eligible,upgradeCost,repairCost,operating} from '../strategy.js';
import {checkPlacement,pathPlan,routeToGate,hasAccess} from '../placement.js';
import {index} from '../art.js';
import {islands} from '../islands.js';
import {checkDesign,context,layout,joinTrack,seedTrack,built} from '../rails.js';
const defs=catalog(),E=(await WebAssembly.instantiate(await readFile('park.wasm'))).instance.exports;
const sim=simulation(E,defs);
const goals=()=>scenarioGoals(sim.state,census(sim.state,defs),E);
const count=(...ids)=>census(sim.state,defs).decor.filter(o=>ids.includes(o.id)).length;
let s,m,days,spent;
function buy(cost,mutate){
 assert(Number.isInteger(cost)&&cost>=0&&s.cash>=cost,s.name+' needs '+cost+' but has '+s.cash);
 sim.update();s.cash-=cost;spent+=cost;mutate();sim.rebuild()
}
function commit(objects,wild,fee){
 buy(fee,()=>{
  s.objects=s.objects.filter(b=>!wild.has(b));
  s.objects.push(...objects)
 })
}
function pave(cells,repave=false){
 for(const p of cells){
  const a=pathPlan(sim,defs,p,p,0,null,repave?'brick':'stone',repave);
  if(a.error==='start')continue;
  assert.equal(a.error,'');commit(a.parts,a.wild,a.fee)
 }
}
// Prefer a free spot with a working path. If all path facades are occupied,
// reserve the footprint while routing a new path and pay per new tile.
function place(id){
 assert(eligible(s,id),'Research unfinished: '+id);
 const sites=[];
 for(let y=1;y<m.n-1;y++)for(let x=1;x<m.n-1;x++){
  const a=checkPlacement(sim,defs,id,x,y);
  if(!a.error)sites.push({a,connected:hasAccess(sim,a.b,defs),d:Math.hypot(x-m.n/2,y-m.n/2)})
 }
 sites.sort((u,v)=>v.connected-u.connected||u.d-v.d);
 for(const {a,connected} of sites){
  if(a.b.price&&!connected){
   const cells=new Map(sim.cells);
   for(const p of a.free)cells.set(index(...p),a.b);
   const route=routeToGate({cells,engine:E},defs,a.b);
   if(!route.length)continue;
   pave(route)
  }
  commit([a.b],a.wild,a.fee);
  if(a.b.price)assert(a.b.linked,'Disconnected '+id);
  return
 }
 throw Error(s.name+' has no affordable site for '+id+' at '+s.cash)
}
function ensure(target,measure,choices){
 for(const id of choices){
  if(measure()>=target)return;
  if(eligible(s,id)&&!sim.entities.some(b=>b.id===id))place(id)
 }
 assert(measure()>=target,s.name+' lacks choices among '+choices)
}
function coaster(){
 const ctx=context(sim);
 for(const path of s.objects.filter(o=>o.id==='path')){
  for(const dir of [0,1,2,3]){
   const [a,b]=[[0,1],[-1,0],[0,-1],[1,0]][dir];
   const ride=seedTrack(path.x+a,path.y+b,dir);
   ride.rails=['up','down','loop'];
   const q=layout(ride,ctx);if(q.error)continue;
   const back=joinTrack(q,ctx);if(!back)continue;
   ride.rails.push(...back);
   const final=checkDesign(ride);
   assert(!layout(ride,ctx).error&&hasAccess(sim,ride,defs));
   const wild=new Set();
   eachTile(ride,defs,(x,y)=>{const o=sim.cells.get(index(x,y));if(o){assert(o.wild);wild.add(o)}});
   ride.price=built(ride).attr.price;
   commit([ride],wild,final.cost);assert(ride.linked);return
  }
 }
 throw Error('No connected loop could be built')
}
function staff(cleaners,mechanics,entertainers,budget=0){
 buy(0,()=>{s.plan.staff=[cleaners,mechanics,entertainers];s.plan.budget=budget;s.plan.admission=E.fairGate()})
}
function advance(){
 assert.equal(s.ticks%DAY,0);
 const cost=operating(s).total+E.operating()*10;
 for(let tick=0;tick<DAY&&!s.plan.medal;tick++)sim.tick();
 if(s.ticks%DAY===0)assert.equal(s.plan.history.at(-1).cost,cost);
 assert(s.cash>=0,s.name+' went into overdraft')
}
const family=()=>census(s,defs).m[1],food=()=>census(s,defs).m[4],shops=()=>census(s,defs).mkt,rides=()=>census(s,defs).total;
const gentle=['carousel','cups','swing','planes','circus','bumper'];
const meals=['popcorn','drinks','cotton','ice','coffee','fries','burger','pizza'];
function setup(i){
 const target=goals().map(row=>row[1]);
 switch(i){
  case 4:
   ensure(target[0],rides,[...gentle,'tower','wheel']);
   ensure(target[1],food,meals);
   while(count('picnic')<target[2])place('picnic');
   staff(1,1,1);break;
  case 5:
   coaster();for(const id of ['firstaid','cups','carousel','drinks','ice'])place(id);
   staff(1,1,1);break;
  case 6:
   ensure(target[2],family,gentle);
   ensure(2,food,meals);
   while(count('blossom','roses','flowers')<target[0])place('flowers');
   while(census(s,defs).seats<target[1])place('picnic');
   staff(2,1,1);break;
  case 7:
   for(const b of sim.entities.filter(o=>o.wear>0))buy(repairCost(defs[b.id],b),()=>{b.wear=0});
   ensure(4,rides,[...gentle,'tower','wheel']);
   ensure(3,food,meals);
   staff(1,2,1);break;
  case 8:
   staff(2,2,1,2);
   while(family()<target[2]&&!eligible(s,'planes')&&s.ticks<days*DAY)advance();
   ensure(target[2],family,gentle);
   ensure(target[0],shops,['toilets','firstaid','balloons',...meals]);
   while(count('gumtree','cane')<target[1])place('gumtree');
   staff(2,2,1);break;
  case 9:{
   const paths=s.objects.filter(b=>b.id==='path'&&E.accessible(index(b.x,b.y)));
   assert(paths.length>=target[0]);pave(paths.slice(0,target[0]).map(b=>[b.x,b.y]),true);
   const cheapest=sim.entities.filter(o=>o.linked&&!o.level).sort((a,b)=>defs[a.id].cost-defs[b.id].cost).slice(0,target[2]);
   for(const b of cheapest)buy(upgradeCost(defs[b.id],b),()=>{b.level++;b.wear=0});
   staff(2,2,1);break;
  }
  case 10:
   for(const id of ['ship','haunt','wheel','tower','carousel','swing','ice','drinks','coffee','gifts','toilets','firstaid'])place(id);
   staff(2,2,1,2);
   for(let d=0;d<6;d++)advance();
   assert(eligible(s,'flume'));place('flume');staff(2,2,1);break;
 }
}
for(const i of process.argv.length>2?process.argv.slice(2).map(Number):[4,5,6,7,8,9,10]){
 assert(Number.isInteger(i)&&i>=4&&i<=10);
 s=scenario(defs,i,'fr');sim.load(s);m=islands[s.map];days=scenarios[i][2];spent=0;
 assert.equal(s.cash,scenarios[i][3]);
 setup(i);
 validate(JSON.stringify(sim.snapshot()),defs);
 while(!s.plan.medal&&s.ticks<days*DAY){
  while(s.plan.loan&&s.cash>=Math.min(2500,s.plan.loan)+1000){
   const payment=Math.min(2500,s.plan.loan);
   buy(payment,()=>{s.plan.loan-=payment})
  }
  advance()
 }
 const results=goals();
 console.log('Scenario',i,s.name,'won day',s.plan.won,'of',days,'spent',spent,'cash',s.cash,'targets',results.map(([n,t])=>n+'/'+t).join(' '));
 assert(s.plan.medal>=2&&s.plan.won<=days,s.name+' missed deadline');
 assert(results.every(([n,t])=>n>=t));
 validate(JSON.stringify(sim.snapshot()),defs)
}
