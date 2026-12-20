// SPDX-License-Identifier: GPL-3.0-only
import {land,index,rand} from './art.js?v=2';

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
 return d;
}
export function entry(id,x,y,defs,rot=0,wild=false){
 const d=defs[id];return {id,x,y,rot,wild,...(d.price?{price:d.price,riders:0,revenue:0,open:true}:{})};
}
export function eachTile(b,defs,cb){
 const n=defs[b.id].size;for(let i=b.x;i<b.x+n;i++)for(let j=b.y;j<b.y+n;j++)cb(i,j);
}
export function initial(defs,blank=false){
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
 const num=(n,min=0,max=1e10)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 if(!v||v.format!=='pinewater-1'||!Array.isArray(v.objects)||v.objects.length>1024||typeof v.name!=='string'||!v.name.trim()||v.name.length>34||!num(v.cash,-1e10)||!num(v.ticks)||!num(v.visitors,0,280)||!num(v.goals,0,4)||!num(v.admitted)||!num(v.profit,-1e10)||!num(v.last,-1e10)||!num(v.seed,-2147483648,2147483647))throw Error();
 // Legacy artwork is discarded without decoding. Preserve occupied cells and rotations.
 delete v.custom;
 for(const b of v.objects)if(b?.id==='custom')b.id='tbr1';
 const safe=defs;
 let gates=0,used=new Set();
 for(const b of v.objects){
  if(!b||typeof b.id!=='string'||!safe[b.id]||!num(b.x,0,31)||!num(b.y,0,31)||!num(b.rot,0,3)||typeof b.wild!=='boolean')throw Error();
  if(b.id==='gate'){if(b.x!==15||b.y!==23)throw Error();gates++}
  if(safe[b.id].price&&(!num(b.price,1,30)||!num(b.riders)||!num(b.revenue)||typeof b.open!=='boolean'))throw Error();
  eachTile(b,safe,(i,j)=>{if(!land(i,j)||used.has(index(i,j)))throw Error();used.add(index(i,j))});
 }
 if(gates!==1)throw Error();
 if(v.walk){
  if(!Array.isArray(v.walk)||v.walk.length!==v.visitors*8)throw Error();
  for(let i=0;i<v.walk.length;i+=8){
   const [p,q,f,t,r,s,h,w]=v.walk.slice(i,i+8);
   if(!num(p,0,1023)||!num(q,0,1023)||!num(f,0,1023)||!num(t,-1,1023)||!num(r,0,6)||!num(s,0,2)||!num(h,0,200)||!num(w,0,4095))throw Error()
  }
 }
 return v;
}
