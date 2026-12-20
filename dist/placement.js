// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
import {land,index,pt,diamond,drawThing} from './art.js?v=2';
import {entry,eachTile} from './world.js?v=2';

const steps={nw:[-1,0],ne:[0,-1],sw:[0,1],se:[1,0]};
const clamp=n=>Math.max(0,Math.min(31,n));
export function shiftCell([x,y],direction){
 const [dx,dy]=steps[direction]||[0,0];
 return [clamp(x+dx),clamp(y+dy)];
}

// This query never mutates the park. Both the preview and purchase use it.
export function checkPlacement(sim,defs,tool,x,y,rot=0){
 const d=defs[tool],offset=Math.floor((d.size-1)/2);
 const b=entry(tool,x-offset,y-offset,defs,rot),wild=new Set(),blocked=[],free=[];
 let outside=false;
 eachTile(b,defs,(i,j)=>{
  if(!land(i,j)){outside=true;blocked.push([i,j]);return}
  const item=sim.cells.get(index(i,j));
  if(item&&!item.wild){blocked.push([i,j]);return}
  if(item)wild.add(item);
  free.push([i,j]);
 });
 const error=outside?'outside':blocked.length?'occupied':d.cost>sim.state.cash?'funds':'';
 return {b,fee:d.cost,wild,blocked,free,error};
}
export function anchor(b,defs){
 const off=(defs[b.id].size-1)/2;
 return pt(b.x+off,b.y+off)
}

// Project the entire unbuilt object onto a separate layer. A single composite
// makes overlapping ride parts, trim and foundations equally translucent.
let layer;
function ghostImage(c,b,defs,t,k,invalid){
 const [x,y]=anchor(b,defs);
 const [w,top,bottom]=b.id==='coaster'?[402,224,110]:defs[b.id].group==='rides'?[208,214,60]:[144,122,48];
 const res=Math.max(1,Math.min(3,Math.ceil(k)));
 if(!layer)layer=document.createElement('canvas');
 if(layer.width!==w*res||layer.height!==(top+bottom)*res){
  layer.width=w*res;layer.height=(top+bottom)*res
 }
 const g=layer.getContext('2d');
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,layer.width,layer.height);
 g.save();g.scale(res,res);g.translate(w/2,top);
 drawThing(g,b.id,t,Math.abs(index(b.x,b.y)),b.rot,defs);g.restore();
 if(invalid){
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#ef263944';g.fillRect(0,0,layer.width,layer.height);g.restore()
 }
 c.save();c.globalAlpha=invalid?.52:.64;c.drawImage(layer,x-w/2,y-top,w,top+bottom);c.restore()
}
export function drawPlacement(c,p,defs,t,k,zoom){
 const {b,blocked,free,error}=p;
 const [u,v]=anchor(b,defs),size=defs[b.id].size,invalid=!!error;
 const all=error==='funds',bad=all?free:blocked;
 const stroke=Math.min(2.1,1/zoom);
 c.save();c.lineJoin='round';c.lineCap='round';
 if(!all)for(const ij of free)diamond(c,...pt(...ij),invalid?'#ffe7b657':'#15d39897',1,'#ffffffe6',1.3*stroke);
 for(const ij of bad)diamond(c,...pt(...ij),'#ee293acc',1,'#fff3e9',1.1*stroke);
 diamond(c,u,v,'transparent',size,'#163d45b8',5.2*stroke);
 diamond(c,u,v,'transparent',size,'#ffffff',3.8*stroke);
 ghostImage(c,b,defs,t,k,invalid);
 diamond(c,u,v,'transparent',size,invalid?'#d92434':'#007c5a',2.1*stroke);
 for(const ij of bad){
  const [x,y]=pt(...ij);
  diamond(c,x,y,'#f523324a',1,'#b9182a',1.8*stroke);
  diamond(c,x,y,'transparent',.91,'#fff7dc',1.2*stroke);
  const d=Math.min(6,4.2/zoom);
  for(const [color,width] of [['#a81c2d',5.5],['#fff',2.6]]){
   c.strokeStyle=color;c.lineWidth=Math.min(1.5,stroke)*width;c.beginPath();
   c.moveTo(x-d,y-d);c.lineTo(x+d,y+d);c.moveTo(x-d,y+d);c.lineTo(x+d,y-d);c.stroke()
  }
 }
 c.restore()
}
