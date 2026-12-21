// SPDX-License-Identifier: GPL-3.0-only
import {built,checkDesign,types,limit} from './rails.js?v=5';
import {surfaces} from './paths.js?v=5';
import {normalize,plan,scenarios} from './strategy.js?v=5';
import {expand} from './expansion.js?v=5';
import {land,index,rand} from './art.js?v=5';

import {map,side,onMap} from './grid.js?v=5';
import {layoutPark} from './layouts.js?v=5';
import {buildScenario} from './missions.js?v=5';
export const groups={rides:['Rides','Manèges'],shops:['Shops','Kiosques'],path:['Paths','Allées'],nature:['Nature','Nature'],decor:['Scenery','Décors'],remove:['Remove','Retirer']};
export function catalog(){
 const d=Object.create(null);
 function item(id,group,en,fr,cost,size=1,price=0,upkeep=0,cap=0,appeal=0){
  d[id]={id,group,en,fr,cost,size,price,upkeep,cap,appeal};
 }
 item('gate','park','Park entrance','Entrée du parc',0);
 item('wheel','rides','Ferris wheel','Grande roue',2200,3,7,36,18,24);
 item('coaster','rides','Steel coaster','Montagnes russes',4800,6,12,78,28,39);
 item('carousel','rides','Carousel','Carrousel',1100,3,5,21,12,16);
 item('swing','rides','Chair swing','Chaises volantes',1450,3,6,24,12,18);
 item('tower','rides','Drop tower','Tour de chute',1850,3,8,32,10,21);
 item('ice','shops','Ice cream','Crème glacée',470,2,4,9,6,9);
 item('burger','shops','Burgers','Hamburgers',650,2,6,12,6,11);
 item('drinks','shops','Lemonade','Limonade',390,2,3,7,6,8);
 item('path','path','Stone path','Allée pavée',12);
 item('oak','nature','Oak','Chêne',35);item('pine','nature','Fir','Sapin',30);item('maple','nature','Red maple','Érable rouge',50);item('flowers','nature','Flower bed','Platebande',25);item('hedge','nature','Hedge','Haie',15);
 item('fountain','decor','Fountain','Fontaine',280,2);item('lamp','decor','Street lamp','Lampadaire',55);item('bench','decor','Bench','Banc',40);
 const scenery=[
  ['tbr1','Oak barrel','Tonneau de chêne','wood'],
  ['tbr2','Wooden cask','Baril de bois','wood'],
  ['tbr3','Barrel on its side','Tonneau couché','wood'],
  ['tbr4','Tall barrel','Grand tonneau','wood'],
  ['tml','Stacked logs','Pile de billots','wood'],
  ['tmw','Wagon wheels','Roues de chariot','wood'],
  ['smskull','Giant skull','Crâne géant','spooky'],
  ['ssk1','Skeleton','Squelette','spooky'],
  ['tdt1','Twisted tree','Arbre tordu','spooky'],
  ['tdt2','Bare tree','Arbre dénudé','spooky'],
  ['tdt3','Broken tree','Arbre cassé','spooky'],
  ['tgs1','Stone marker','Stèle en pierre','stone'],
  ['tgs2','Rounded headstone','Pierre tombale arrondie','stone'],
  ['tgs3','Narrow headstone','Pierre tombale étroite','stone'],
  ['tgs4','Carved marker','Stèle sculptée','stone'],
  ['tmm1','Mausoleum','Mausolée','stone'],
  ['tmm2','Tall monument','Grand monument','stone'],
  ['tmm3','Stone monument','Monument en pierre','stone'],
  ['wallrk32','Stone wall','Mur de pierre','stone']
 ];
 for(const [id,en,fr,family] of scenery){item(id,'decor',en,fr,45);d[id].family=family;d[id].rotates=true}
 item('customrail','rides','Custom coaster','Circuit sur mesure',950,1,9,24,12,23);
 d.customrail.segment=2;
 expand(d,item);
 return d;
}
export function entry(id,x,y,defs,rot=0,wild=false){
 const d=defs[id];return {id,x,y,rot,wild,...(d.price?{price:d.price,riders:0,revenue:0,open:true,wear:0,level:0,refused:0}:{})};
}
export function eachTile(b,defs,cb){
 if(b.id==='customrail'){for(const hits of built(b).occ.values())cb(hits[0].x,hits[0].y);return}
 const n=defs[b.id].size;for(let i=b.x;i<b.x+n;i++)for(let j=b.y;j<b.y+n;j++)cb(i,j);
}
export function initial(defs,blank=false){return onMap(0,()=>legacyPark(defs,blank))}
function legacyPark(defs,blank){
 const objects=[],used=new Set();
 function put(id,x,y,rot=0,wild=false){
  let ok=true;const b=entry(id,x,y,defs,rot,wild);
  eachTile(b,defs,(i,j)=>{if(!land(i,j)||used.has(index(i,j)))ok=false});
  if(ok){objects.push(b);eachTile(b,defs,(i,j)=>used.add(index(i,j)))}
 }
 function row(x,y,a,b){for(let i=x;i<=a;i++)for(let j=y;j<=b;j++)put('path',i,j)}
 put('gate',15,23);row(15,16,15,22);
 if(!blank){
  row(10,9,10,20);row(15,9,15,15);row(22,9,22,20);
  for(const j of [9,16,20])row(10,j,22,j);
  row(7,15,9,15);row(7,13,7,14);row(18,21,18,22);row(15,23,18,23);
  put('wheel',12,17);put('coaster',16,10);put('carousel',12,12);put('swing',18,17);put('tower',7,16);
  put('ice',8,12);put('burger',16,20+1);put('drinks',23,15);put('fountain',16,17);
  put('fountain',11,10);
  for(const [x,y] of [[8,15],[11,15],[14,10],[16,19],[14,19],[21,19],[23,17],[14,22],[16,23],[21,10],[11,17],[20,8]])put('lamp',x,y);
  for(const [x,y] of [[14,15],[21,17],[11,12],[13,10],[21,15],[13,21],[19,21],[16,8],[9,19]])put('bench',x,y);
  for(const [x,y] of [[12,15],[13,15],[11,13],[11,14],[11,18],[11,19],[17,19],[16,22],[13,22],[17,23],[21,18],[21,20],[23,18],[14,21],[8,14],[9,14],[23,14],[14,11],[19,8],[18,8],[21,8]])put('flowers',x,y);
  for(const [id,x,y,k] of [['tbr1',19,22],['tbr3',20,22],['tmw',20,21],['tml',21,21],['tbr4',23,13],['tbr2',23,12],['tdt1',7,19],['smskull',8,19,2],['tgs1',9,20],['tmm1',8,20],['wallrk32',7,20],['tdt3',7,21]])put(id,x,y,k||0);
 }
 for(let i=1;i<31;i++)for(let j=1;j<31;j++){
  let n=index(i,j),r=rand(n+9000);
  if((i-15)**2+(j-15)**2<55&&blank)continue;
  const middle=i>=10&&i<=22&&j>=9&&j<=21;
  if(r<(middle?.08:i<10||j<9?.69:.26)){
   let f=rand(987+n);
   put(f<.38?'pine':f<.85?'oak':f<.905?'maple':'hedge',i,j,0,true);
  }
 }
 return {format:'pinewater-1',name:'Pinewater Park',cash:blank?24000:12500,ticks:0,admitted:0,profit:0,last:0,objects,visitors:blank?0:112,seed:71611,goals:0};
}
export function validate(raw,defs){
 const v=typeof raw==='string'?JSON.parse(raw):raw;
 return onMap(v?.map,()=>validateActive(v,defs))
}
function validateActive(v,defs){
 const num=(n,min=0,max=1e10)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 if(!v||v.format!=='pinewater-1'||!Array.isArray(v.objects)||v.objects.length>side*side||typeof v.name!=='string'||!v.name.trim()||v.name.length>34||!num(v.cash,-1e10)||!num(v.ticks)||!num(v.visitors,0,480)||!num(v.goals,0,4)||!num(v.admitted)||!num(v.profit,-1e10)||!num(v.last,-1e10)||!num(v.seed,-2147483648,2147483647))throw Error();
 // Legacy artwork is discarded without decoding. Preserve occupied cells and rotations.
 delete v.custom;
 if(v.draft){const d=v.draft;if(!num(d.x,0,side-1)||!num(d.y,0,side-1)||!num(d.rot,0,3)||!num(d.color,0,3)||!Array.isArray(d.rails)||d.rails.length>limit||d.rails.some(k=>!types.includes(k))||typeof d.station!=='boolean'||d.station&&d.rails.length)delete v.draft}
 for(const b of v.objects)if(b?.id==='custom')b.id='tbr1';
 const safe=defs;
 let gates=0,used=new Set();
 for(const b of v.objects){
  if(!b||typeof b.id!=='string'||!safe[b.id]||!num(b.x,0,side-1)||!num(b.y,0,side-1)||!num(b.rot,0,3)||typeof b.wild!=='boolean')throw Error();
  if(b.id==='path'&&b.surface!==undefined&&(typeof b.surface!=='string'||!Object.hasOwn(surfaces,b.surface)))throw Error('Unknown paving');
  if(b.id==='customrail'){checkDesign(b);if(b.title!==undefined&&(typeof b.title!=='string'||b.title.length>30))throw Error('Ride name')}
  if(b.id==='gate'){if(b.x!==map.gate[0]||b.y!==map.gate[1])throw Error();gates++}
  if(safe[b.id].price&&(!num(b.price,1,30)||!num(b.riders)||!num(b.revenue)||typeof b.open!=='boolean'))throw Error();
  eachTile(b,safe,(i,j)=>{if(!land(i,j)||used.has(index(i,j)))throw Error();used.add(index(i,j))});
 }
 if(gates!==1)throw Error();
 if(v.walk){
  if(!Array.isArray(v.walk)||v.walk.length!==v.visitors*8)throw Error();
  for(let i=0;i<v.walk.length;i+=8){
   const [p,q,f,t,r,s,h,w]=v.walk.slice(i,i+8);
   if(!num(p,0,side*side-1)||!num(q,0,side*side-1)||!num(f,0,1023)||!num(t,-1,side*side-1)||!num(r,0,6)||!num(s,0,2)||!num(h,0,200)||!num(w,0,4095))throw Error()
  }
 }
 const target=v.plan?.scenario;
 if(target&&(target<=3?map.id!==0:map.id!==target-3))throw Error('Scenario and map differ');
 return normalize(v,defs);
}

// Each scenario has a playable layout and different starting constraints.
export function scenario(defs,id,lang='en'){
 if(!Number.isInteger(id)||id<1||id>=scenarios.length)throw Error('Unknown scenario');
 if(id<=3)return onMap(0,()=>legacyScenario(defs,id,lang));
 return onMap(id-3,()=>validate(buildScenario(id,lang,defs,newPark,plan,scenarios),defs))
}
function legacyScenario(defs,id,lang){
 const s=initial(defs,id!==2);
 s.name=scenarios[id][lang==='fr'?1:0];s.cash=scenarios[id][3];
 if(id===2){
  for(const b of s.objects)if(defs[b.id].group==='rides')b.wear=b.id==='coaster'?100:66;
 }else{
  const occupied=new Set();
  for(const b of s.objects)if(!b.wild)eachTile(b,defs,(x,y)=>occupied.add(index(x,y)));
  function add(type,x,y){
   const b=entry(type,x,y,defs),tiles=new Set();
   eachTile(b,defs,(i,j)=>{
    if(!land(i,j)||occupied.has(index(i,j)))throw Error('overlap '+type+' '+i+' '+j);
    occupied.add(index(i,j));tiles.add(index(i,j))
   });
   s.objects=s.objects.filter(a=>!a.wild||!tiles.has(index(a.x,a.y)));s.objects.push(b)
  }
  if(id===1){
   for(let x=10;x<=20;x++)if(x!==15)add('path',x,17);
   add('cups',11,14);add('popcorn',17,15);add('picnic',14,18);add('blossom',10,18);add('blossom',12,18);
   add('sign',16,18);add('flag',20,16);add('roses',20,18);add('topiary',16,22)
  }else{
   for(let y=9;y<16;y++)add('path',15,y);
   for(let x=8;x<=23;x++)if(x!==15)add('path',x,15);
   for(let x=9;x<=21;x++)if(x!==15)add('path',x,10);
   add('ship',10,11);add('balloons',12,16);add('wheel',16,11);add('lighthouse',19,13);
   add('palm',17,16);add('palm',20,16);add('anchor',14,15-1);add('parasol',16,16);add('sign',14,16);
   add('fries',16,17);add('picnic',18,16)
  }
 }
 s.plan=plan(s,id);
 return validate(s,defs)
}

// Free play uses exactly the same coastline as its matching scenario. The
// park generator does not advance the active game or consume its random seed.
export function newPark(defs,id,kind,lang='fr'){
 if(!['built','empty'].includes(kind))throw Error('Unknown start');
 const empty=kind==='empty';
 return onMap(id,()=>{
  if(!id){
   const s=legacyPark(defs,empty);s.map=0;
   return validate(s,defs)
  }
  const [gx,gy]=map.gate;
  const objects=[],used=new Set(),open=new Set();
  const add=(type,x,y,rot=0,wild=false,surface)=>{
   const b=entry(type,x,y,defs,rot,wild);
   if(type==='path')b.surface=surface||map.surface;
   eachTile(b,defs,(i,j)=>{
    const k=index(i,j);
    if(used.has(k)||!land(i,j))throw Error('Invalid start '+id+' '+type+' '+i+' '+j);
    used.add(k)
   });
   objects.push(b)
  };
  if(empty){
   add('gate',gx,gy);
   for(let step=1;step<=3;step++)add('path',gx,gy-step)
  }else for(const b of layoutPark(id,defs))add(b.id,b.x,b.y,b.rot||0,false,b.surface);
  for(const b of objects)if(b.id==='path'){
   for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1]])open.add(index(b.x+a,b.y+d))
  }
  const salt=id*3907;
  for(let y=1;y<side-1;y++)for(let x=1;x<side-1;x++){
   const k=index(x,y);
   if(!land(x,y)||used.has(k)||open.has(k)||empty&&Math.hypot(x-gx,y-gy+4)<5)continue;
   const grove=Math.cos((x+id)*.61)+Math.sin(y*.63-id)+Math.cos((x+y)*.37);
   const fraction=(map.theme==='forest'?.26:map.theme==='desert'?.095:.165)+.11*grove;
   if(rand(k+salt)>fraction)continue;
   const tree=map.trees[Math.floor(rand(k+salt*3)*map.trees.length)];
   if(defs[tree].size===1)add(tree,x,y,0,true)
  }
  const rides=objects.filter(b=>defs[b.id].group==='rides').length;
  const cash=empty?({20:17000,32:26000,48:42000})[side]:({20:9500,32:15500,48:22500})[side];
  const s={format:'pinewater-1',map:id,name:map[lang],cash,ticks:0,admitted:0,profit:0,last:0,objects,visitors:rides*15,seed:71611+salt,goals:0};
  s.plan=plan(s);
  if(!empty)s.plan.staff=[Math.ceil(rides/4),Math.ceil(rides/5),rides>=6?1:0];
  return validate(s,defs)
 })
}
