// SPDX-License-Identifier: GPL-3.0-only
import {eachTile} from './world.js?v=2';
import {index} from './art.js?v=2';
export const DAY=800;
export function simulation(engine,defs){
 const guests=new Int32Array(engine.memory.buffer,engine.walkers(),280*8);
 let s,entities=[];
 const cells=new Map(),anchors=new Map();
 function rebuild(){
  cells.clear();anchors.clear();
  const d=s.objects.filter(b=>!b.wild&&['nature','decor'].includes(defs[b.id].group)).length;
  engine.reset(Math.min(35,d));
  for(const b of s.objects){
   const a=defs[b.id],p=index(b.x,b.y);
   eachTile(b,defs,(x,y)=>cells.set(index(x,y),b));
   anchors.set(p,b);
   if(b.id==='path'||b.id==='gate')engine.path(p);
   if(a.price)engine.add(p,a.size,b.price,a.price,a.upkeep,a.cap,a.appeal,+b.open);
  }
  engine.connect();
  entities=s.objects.filter(b=>defs[b.id].price>0);
  for(const b of entities)b.linked=engine.stat(index(b.x,b.y),0)>=0;
 }
 function update(){
  for(const b of entities){
   const p=index(b.x,b.y);b.riders+=engine.stat(p,2);b.revenue+=engine.stat(p,3);
  }
 }
 function load(state){
  s=state;engine.restore(0,s.seed);
  if(s.walk){guests.set(s.walk);engine.restore(s.visitors,s.seed)}
  rebuild();if(!s.walk)engine.begin(s.visitors,s.seed);
 }
 function snapshot(){
  const objects=s.objects.map(b=>{const v={...b};if(defs[b.id].price){
    v.riders+=engine.stat(index(b.x,b.y),2);v.revenue+=engine.stat(index(b.x,b.y),3);delete v.linked;
   }return v});
  return {...s,objects,seed:engine.rng(),visitors:engine.count(),walk:[...guests.slice(0,8*engine.count())]};
 }
 function tick(){
  let money=engine.step(++s.ticks);
  s.admitted+=engine.arrived();s.cash+=money;s.profit+=money;
  if(s.ticks%DAY===0){s.last=s.profit;s.profit=0}
 }
 return {get state(){return s},get entities(){return entities},load,snapshot,guests,cells,anchors,rebuild,update,tick,engine};
}
