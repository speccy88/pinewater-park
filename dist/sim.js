// SPDX-License-Identifier: GPL-3.0-only
import {details} from './rails.js?v=5';
import {eachTile} from './world.js?v=5';
import {index} from './art.js?v=5';
import {DAY,weather,normalize,appeal,census,effects,daily,earn,stopped,capacity} from './strategy.js?v=5';
import {useMap,side,map} from './grid.js?v=5';
export {DAY};
export function simulation(engine,defs){
 const guests=new Int32Array(engine.memory.buffer,engine.walkers(),480*8);
 let s,entities=[];
 const cells=new Map(),anchors=new Map(),events=[];
 function rebuild(){
  cells.clear();anchors.clear();
  const d=s.objects.filter(b=>!b.wild&&['nature','decor'].includes(defs[b.id].group)).length;
  engine.reset(Math.min(35,d));
  const w=weather(s);
  for(const b of s.objects){
   const a=details(b,defs[b.id]),p=index(b.x,b.y);
   eachTile(b,defs,(x,y)=>cells.set(index(x,y),b));
   anchors.set(p,b);
   if(b.id==='path'||b.id==='gate')engine.path(p);
   if(a.price){
    b.level??=0;b.wear??=0;
    engine.add(p,a.size,b.price,a.price,a.upkeep+b.level*3,capacity(a,b),appeal(a,b,w),+!stopped(b),a.segment,a.kind)
   }
  }
  // Compute access before awarding any bonuses for staffed, connected facilities.
  engine.connect();
  entities=s.objects.filter(b=>defs[b.id].price>0);
  for(const b of entities)b.linked=engine.stat(index(b.x,b.y),0)>=0;
  const fx=effects(s,census(s,defs),engine.count());
  engine.configure(s.plan.admission,fx.demand,fx.rating,s.plan.ad);
  engine.connect();
 }
 function update(){
  for(const b of entities){
   const p=index(b.x,b.y);b.riders+=engine.stat(p,2);b.revenue+=engine.stat(p,3);
   b.refused=(b.refused||0)+engine.stat(p,5);
  }
 }
 function load(state){
  const next=normalize(state,defs);
  useMap(next.map);
  if(!engine.grid(side,index(...map.gate)))throw Error('Invalid park grid');
  s=next;events.length=0;engine.restore(0,s.seed);
  if(s.walk){guests.set(s.walk);engine.restore(s.visitors,s.seed)}
  rebuild();if(!s.walk)engine.begin(s.visitors,s.seed);
 }
 function snapshot(){
  const objects=s.objects.map(b=>{const v={...b};if(b.id==='customrail')v.rails=[...b.rails];if(defs[b.id].price){
    v.riders+=engine.stat(index(b.x,b.y),2);v.revenue+=engine.stat(index(b.x,b.y),3);
    v.refused=(b.refused||0)+engine.stat(index(b.x,b.y),5);delete v.linked;
   }return v});
  return {...s,plan:structuredClone(s.plan),objects,seed:engine.rng(),visitors:engine.count(),walk:[...guests.slice(0,8*engine.count())]};
 }
 function tick(){
  let money=engine.step(++s.ticks);
  s.admitted+=engine.arrived();s.cash+=money;s.profit+=money;
  if(s.ticks%DAY===0){
   update();events.push(...daily(s,defs,engine.count(),engine.rating(),s.plan.admission,engine.operating()*10));rebuild()
  }
  if(s.ticks%8===0){
   const prize=earn(s,defs,engine);
   if(prize)events.push(prize);
   if(events.length>20)events.splice(0,events.length-20);
  }
 }
 return {get state(){return s},get entities(){return entities},load,snapshot,guests,cells,anchors,rebuild,update,tick,engine,events};
}
