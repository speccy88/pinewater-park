// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
import {pt,diamond} from './art.js?v=5';
import {drawRail,railColors} from './rail-art.js?v=5';
import {drawCar,drawStation} from './rail-cars.js?v=5';
import {dirs,built} from './rails.js?v=5';
const {min,max,ceil,floor,hypot,atan2,PI}=Math;
const atlas=new Map();
let bytes=0;
export function project(p){
 const [x,y]=pt(p.x,p.y);return [x,y-p.z*32]
}
export function midpoint(seg){return seg.points[seg.points.length>>1]}
function trackSprite(c,p,color){
 const key=p.kind+':'+p.dir+':'+p.start.h+':'+color;
 let a=atlas.get(key);
 const [x,y]=pt(p.start.x,p.start.y);
 if(!a){
  const xs=p.points.map(v=>project(v)[0]),ys=p.points.map(v=>project(v)[1]),bottom=max(...p.points.map(v=>pt(v.x,v.y)[1]));
  const l=floor(min(...xs)-24),top=floor(min(...ys)-21),w=ceil(max(...xs)-l+45),h=ceil(bottom-top+22);
  const image=document.createElement('canvas'),r=2;
  image.width=w*r;image.height=h*r;
  const g=image.getContext('2d');g.scale(r,r);g.translate(-l,-top);
  drawRail(g,p,color);
  a={image,w,h,dx:l-x,dy:top-y,area:w*h*r*r*4};
  while(bytes+a.area>22e6&&atlas.size){const first=atlas.keys().next().value;bytes-=atlas.get(first).area;atlas.delete(first)}
  atlas.set(key,a);bytes+=a.area
 }
 c.drawImage(a.image,x+a.dx,y+a.dy,a.w,a.h)
}
function location(path,f,key){
 let lo=0,hi=path.length-1;
 while(hi>lo+1){let k=(lo+hi)>>1;if(path[k][key]<f)lo=k;else hi=k}
 const a=path[lo],b=path[hi],u=(f-a[key])/max(.0001,b[key]-a[key]);
 return {x:a.x+u*(b.x-a.x),y:a.y+u*(b.y-a.y),z:a.z+u*(b.z-a.z),length:a.length+u*(b.length-a.length),dx:b.x-a.x,dy:b.y-a.y,dz:b.z-a.z,kind:b.kind,dir:b.dir}
}
export function enqueueTrack(list,q,t,moving=true,full=true,test=false){
 const b=q.b,col=b.color;
 for(const part of q.parts){
  const p=midpoint(part),[x,y]=pt(p.x,p.y);
  list.push({x:0,y:0,z:y+p.z*7,part,col,rail:b});
 }
 const [x,y]=pt(b.x,b.y);
 list.push({x,y,z:y-4,rail:b,platform:1,col});
 list.push({x,y,z:y+15,rail:b,platform:2,col});
 if(!q.closed||!q.stats)return;
 const {time,path}=q.stats,L=path.at(-1).length;
 const timeAt=moving?max(0,(t*(test?.72:.57))%(time+1.6)-1.6):0;
 const lead=location(path,timeAt,'time').length;
 for(let i=0;i<4;i++){
  const car=location(path,(lead+4.6-2.63*i+L)%L,'length');
  const [u,v]=project(car);
  list.push({x:u,y:v,z:pt(car.x,car.y)[1]+car.z*7+7,car,lead:i===0,full,col,rail:b})
 }
}
export function paintRailItem(c,o,t){
 const b=o.rail,color=railColors[o.col];
 if(o.part)trackSprite(c,o.part,o.col);
 else if(o.platform)drawStation(c,b.rot,color,o.platform===2,t);
 else{
  const {dx,dy,dz,kind,dir}=o.car;
  const axis=kind==='loop'?dirs[dir]:[dx,dy];
  const bank=kind==='left'?.21:kind==='right'?-.21:kind==='wideL'?.15:kind==='wideR'?-.15:0;
  drawCar(c,dx,dy,dz,color,o.lead,o.full,axis,bank)
 }
}
export function hitRail(q,x,y,radius=11){
 for(const seg of q.parts)for(const point of seg.points){
  const [u,v]=project(point);
  if(hypot(x-u,y-v)<radius)return true
 }
 return false
}
function ring(c,cell,color,scale=1){
 const [x,y]=pt(cell.x,cell.y);diamond(c,x,y,color+'4f',scale,'#ffffff',2.6);diamond(c,x,y,color+'18',scale,color,1.45)
}
function arrow(c,end,col,k){
 const [a,b]=dirs[end.dir],[x,y]=pt(end.x-.23*a,end.y-.23*b);
 c.save();c.translate(x,y-(end.h+.25)*32);c.rotate(atan2((a+b)*.5,a-b));
 const z=max(1,min(1.55,1.12/k));c.scale(z,z);c.lineJoin='round';
 c.beginPath();c.moveTo(13,0);c.lineTo(-3,-8);c.lineTo(-3,-3.3);c.lineTo(-16,-3.3);c.lineTo(-16,3.3);c.lineTo(-3,3.3);c.lineTo(-3,8);c.closePath();
 c.strokeStyle='#163e46';c.lineWidth=4;c.stroke();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();c.fillStyle=col;c.fill();c.restore()
}
export function drawEditing(c,e,t,k){
 const {plan:q,sample,b,problem}=e;
 if(!b)return;
 const col=problem?'#ca303a':'#00896e';
 c.save();
 if(e.station){
  ring(c,b,col);
  for(const side of [1,-1]){
   const [a,d]=dirs[b.rot];ring(c,{x:b.x+side*a,y:b.y+side*d},side===1?col:'#e3a333',.86)
  }
 }else if(!q.closed){
  const [a,d]=dirs[b.rot];
  ring(c,{x:b.x-a,y:b.y-d},'#ed9826',.94);
  if(sample)for(const seg of sample)for(const cell of seg.tiles)ring(c,cell,col)
 }
 const list=[];enqueueTrack(list,q,t,true,false,true);
 list.sort((a,b)=>a.z-b.z);
 if(e.station)c.globalAlpha=.84;
 for(const o of list){c.save();c.translate(o.x,o.y);paintRailItem(c,o,t);c.restore()}
 c.globalAlpha=1;
 if(!q.closed&&sample&&!e.station){
  c.save();c.globalAlpha=problem?.62:.81;
  for(const seg of sample)drawRail(c,seg,b.color,problem?'invalid':'preview');
  c.restore()
 }
 if(!q.closed){
  const end=sample?.length&&!e.station&&!problem?sample.at(-1).end:q.end;
  arrow(c,end,col,k)
 }
 c.restore()
}
export function railPreview(c,col=0){
 c.save();drawStation(c,0,railColors[col],false,0);
 drawCar(c,1,0,0,railColors[col],true,true,[1,0]);
 drawStation(c,0,railColors[col],true,0);c.restore()
}
export {railColors};
