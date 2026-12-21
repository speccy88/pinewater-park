// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// All coordinates below are local to a preview. Never switch the live island.
import {islands,landAt} from './islands.js?v=5';
import {drawThing} from './art.js?v=5';

const ink={stone:'#ffe1ac',brick:'#ea916c',deck:'#e8aa5e',cobble:'#dbd7c8',slate:'#838897',
 gravel:'#edce92',mosaic:'#bde8ea',garden:'#f5ecba',candy:'#f9a4af'};
const sizes={coaster:[168,196,69],wheel:[78,184,32],tower:[53,197,34],swing:[71,124,36],
 carousel:[67,118,36],gate:[59,96,29],fountain:[48,55,21]};
const sprites=new Map();
function miniature(o,def,defs){
 const rot=o.rot||0,key=o.id+'-'+rot;
 if(sprites.has(key))return sprites.get(key);
 const [w,h,d]=def.box||sizes[o.id]||(def.group==='shops'?[55,100,34]:[40,100,25]);
 const x=w+4,y=h+4,sw=x*2,sh=y+d+4;
 const image=document.createElement('canvas');
 image.width=sw;image.height=sh;
 const g=image.getContext('2d');
 g.translate(x,y);drawThing(g,o.id,1.37,7,rot,defs);
 const icon={image,x,y,sw,sh};
 sprites.set(key,icon);
 return icon
}
function tint(base,delta){return 'rgb('+base.map(v=>Math.min(255,Math.max(0,v+delta))).join(',')+')'}
export function postcard(canvas,id,objects,defs){
 const c=canvas.getContext('2d'),m=islands[id],{n,grass,water}=m;
 canvas.width=560;canvas.height=280;
 const W=canvas.width,H=canvas.height;
 let seed=312960+id*331;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const cells=[],banks=[];
 let l=Infinity,r=-l,t=Infinity,b=-t;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(landAt(id,i,j)){
  const u=i-j,v=(i+j)/2;
  cells.push([u,v]);
  l=Math.min(l,u-1);r=Math.max(r,u+1);t=Math.min(t,v-.5);b=Math.max(b,v+.5);
  if(!landAt(id,i,j-1))banks.push([u,v-.5,u+1,v]);
  if(!landAt(id,i+1,j))banks.push([u+1,v,u,v+.5]);
  if(!landAt(id,i,j+1))banks.push([u,v+.5,u-1,v]);
  if(!landAt(id,i-1,j))banks.push([u-1,v,u,v-.5])
 }
 const scene=[];
 for(const o of objects){
  const d=defs[o.id];
  if(!d||o.id==='path'||o.id==='customrail')continue;
  const {image,x,y,sw,sh}=miniature(o,d,defs);
  const z=d.group==='rides'?1.28:d.group==='shops'||o.id==='gate'?1.21:o.wild?.83+rnd()*.33:1.01;
  const u=o.x-o.y,v=(o.x+o.y+d.size-1)/2,k=z/32;
  t=Math.min(t,v-y*k);l=Math.min(l,u-x*k);r=Math.max(r,u+x*k);
  scene.push({image,x,y,sw,sh,u,v,k,shadow:d.size*.69})
 }
 const scale=Math.min((W-34)/(r-l),(H-34)/(b-t)),ox=(W-scale*(r+l))/2,oy=(H-scale*(b+t))/2-1;
 const sea=c.createLinearGradient(W*.2,0,W*.64,H);
 sea.addColorStop(0,'#3da2ba');sea.addColorStop(.62,water);sea.addColorStop(1,'#84e6d7');
 c.fillStyle=sea;c.fillRect(0,0,W,H);
 c.fillStyle='#ecfffe58';
 for(let i=0;i<325;i++){
  const x=rnd()*W,y=rnd()*H;
  c.fillRect(x,y,2+rnd()*11,1+rnd()*.9);
  if(i%6===0)c.fillRect(x+3,y-3,2+rnd()*4,1)
 }
 c.save();c.translate(ox,oy);c.scale(scale,scale);
 c.lineJoin=c.lineCap='round';
 const tile=(u,v,w=1)=>{
  c.moveTo(u,v-w/2);c.lineTo(u+w,v);c.lineTo(u,v+w/2);c.lineTo(u-w,v);c.closePath()
 };
 function rim(color,w,offset){
  c.beginPath();for(const [x,y,u,v] of banks){c.moveTo(x,y+offset);c.lineTo(u,v+offset)}
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 rim('#cbfff94d',1.64,.55);
 rim('#cffffbbc',.91,.56);
 rim('#277a7966',.61,.67);
 rim('#8e6739',.45,.46);
 rim('#ffdc8e',.48,.33);
 rim('#fff4ca',.33,.22);
 rim('#77943a',.25,.08);
 const field=c.createLinearGradient(0,t,0,b);
 field.addColorStop(0,tint(grass,-27));field.addColorStop(.54,tint(grass,9));field.addColorStop(1,tint(grass,-6));
 c.fillStyle=field;c.beginPath();for(const [x,y] of cells)tile(x,y,1.012);c.fill();
 const hues=['#3c712513','#fbffb621','#19401f0b','#ffef8d19'];
 for(const [x,y] of cells){
  c.fillStyle=hues[Math.floor(rnd()*4)];c.beginPath();tile(x,y);c.fill();
  if(rnd()>.56){c.fillStyle='#faffc982';c.fillRect(x-.34+rnd()*.5,y-.21+rnd()*.25,.19,.088)}
 }
 // Keep the same paving colour and one-tile width across turns and intersections.
 for(const o of objects)if(o.id==='path'||o.id==='gate'){
  c.fillStyle=ink[o.surface]||ink.stone;
  c.beginPath();tile(o.x-o.y,(o.x+o.y)/2,1.075);c.fill()
 }
 const [gx,gy]=m.gate;
 c.save();c.translate(gx-gy,(gx+gy)/2);c.transform(1,.5,-1,.5,0,0);
 c.fillStyle='#784d2d';c.fillRect(-.62,.43,1.24,2.28);
 for(let i=0;i<8;i++){c.fillStyle=i%2?'#eca861':'#ffd795';c.fillRect(-.55,.45+i*.27,1.1,.24)}
 c.restore();
 scene.sort((a,b)=>a.v-b.v);
 c.beginPath();for(const a of scene){
  c.moveTo(a.u+a.shadow*1.2,a.v);c.ellipse(a.u+a.shadow*.2,a.v,a.shadow,a.shadow*.39,0,0,Math.PI*2)
 }
 c.fillStyle='#24482150';c.fill();
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
 for(const a of scene)c.drawImage(a.image,a.u-a.x*a.k,a.v-a.y*a.k,a.sw*a.k,a.sh*a.k);
 c.restore()
}
