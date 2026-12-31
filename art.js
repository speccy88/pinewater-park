// SPDX-License-Identifier: GPL-3.0-only
import {drawFair} from './fair-decor.js?v=5';
import {drawPaving} from './paving.js?v=5';
import {drawFlat} from './flat-rides.js?v=5';
import {drawTrack} from './track-rides.js?v=5';
import {drawThrill} from './thrill-rides.js?v=5';
import {drawMarket} from './markets.js?v=5';
import {drawGarden} from './gardens.js?v=5';
const artworks={fair:drawFair,flat:drawFlat,track:drawTrack,thrill:drawThrill,market:drawMarket,garden:drawGarden};
import {drawRide} from './rides.js?v=5';
import {drawWood} from './wood.js?v=5';
import {drawStone} from './stone.js?v=5';
import {drawSpooky} from './spooky.js?v=5';
export {guest} from './guest.js?v=5';
import {drawCoaster} from './coaster.js?v=5';
import {drawKiosk} from './kiosk.js?v=5';
const {sin,cos,PI,floor,round,abs}=Math;
import {map,side,pt,tile,land,index} from './grid.js?v=5';
export {pt,tile,land,index};
export function rand(n){let a=Math.imul(n^0x91718,0x45d9f3b);a=Math.imul(a^a>>>16,0x45d9f3b);return ((a^a>>>16)>>>0)/4294967296}
const poly=(c,col,...ps)=>{c.beginPath();for(let k=0;k<ps.length;k+=2)c.lineTo(ps[k],ps[k+1]);c.closePath();c.fillStyle=col;c.fill()};
function line(c,col,w,...ps){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let k=0;k<ps.length;k+=2)c.lineTo(ps[k],ps[k+1]);c.stroke()}
function oval(c,col,x,y,w,h=w){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
export function diamond(c,x,y,color,s=1,stroke='',width=1){
 c.beginPath();c.moveTo(x-32*s,y);c.lineTo(x,y-16*s);c.lineTo(x+32*s,y);c.lineTo(x,y+16*s);c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
const palettes=[
 ['#104f41','#196345','#238447','#45a546','#69bc43','#92ce4f','#c0e453'],
 ['#0b5048','#17654e','#28834a','#499944','#6aba35','#a1d43d','#cae85c'],
 ['#124b3f','#236243','#3b7938','#5d9b36','#8bbf34','#badb43','#ddec6e'],
 ['#155640','#196545','#2f934d','#49ae50','#6dc84a','#8bdb56','#c3ed6e'],
 ['#692941','#993634','#ba462e','#e66b32','#f69427','#fdbb30','#ffdd59']
];
function crown(c,x,y,s,k,n){
 let z=n*391;const r=()=>rand(++z);
 const blobs=[];
 for(let m=0;m<13;m++){
  const u=m*2*PI/13,dx=cos(u)*s*.77,dy=sin(u)*s*.62;
  const radius=s*(.27+r()*.18);blobs.push([x+dx,y+dy,radius]);
 }
 oval(c,k[0],x,y,s,s*.77);
 for(const [xx,yy,w] of blobs)oval(c,k[0],xx,yy,w+.35,w*.96+.3);
 const grad=c.createLinearGradient(x-s*.75,y-s*.85,x+s*.6,y+s);
 [6,5,4,3,2,1,0].forEach((n,i)=>grad.addColorStop(i/6,k[n]));
 for(const [xx,yy,w] of blobs)oval(c,grad,xx,yy-.75,w,w*.94);
 oval(c,grad,x,y-.4,s,s*.83);
 for(let m=0;m<17;m++){
  const u=m*2.4,rd=Math.sqrt((m+.2)/17),h=s*(.18+r()*.17);
  let xx=x+cos(u)*s*rd*.82,yy=y+sin(u)*s*rd*.72;
  let shade=clampShade(round(3-(xx+yy-x-y)/s*1.9+r()));
  oval(c,k[shade-1]+'85',xx,yy,h,h*.78);
  oval(c,k[shade],xx-.25,yy-h*.25,h,h*.83);
  if(shade>2){
   oval(c,k[shade+1],xx-h*.36,yy-h*.72,h*.58,h*.36);
   oval(c,k[shade+1],xx+h*.16,yy-h*.50,h*.46,h*.25)
  }
 }
}
function clampShade(x){return Math.min(5,Math.max(1,x))}
function tree(c,type,n){
 const k=palettes[type==='maple'?4:n%4];
 const v=type==='pine'?.79+rand(n+100)*.35:.8+rand(n+100)*.39;
 c.save();c.scale(v,v);oval(c,'#2958304d',6,-1,19,8);
 poly(c,'#5c3a26',-5,2,-2,-32,3,-34,4,3,1,4);
 poly(c,'#aa6a36',-4,2,-2,-31,0,-17,-1,3);
 if(type==='pine'){
  for(let m=0;m<4;m++){
   const y=-9-m*13,w=21-m*3,h=31-m;const a=k;
   poly(c,a[0],-w,y-5,0,y-h,w,y-5,6,y+1,0,y+3);
   for(let q=-3;q<=3;q++){
    const x=q*w/3.9;
    poly(c,a[q<0?3:1],0,y-h,x-w*.27,y-abs(q)*2-6,x,y-abs(q)*2+1,x+w*.28,y-abs(q)*2-5);
    poly(c,a[q<0?5:3],-1,y-h,x-w*.23,y-abs(q)*2-8,x,y-abs(q)*2-3,x+w*.14,y-abs(q)*2-10)
   }
  }
 }else{
  line(c,'#68482c',3,0,-12,12,-30,0,-17,-12,-27);
  crown(c,0,-31,16,k,n);crown(c,10,-33,11,k,n+8);crown(c,-11,-35,10.8,k,n+1);crown(c,0,-46,13,k,n+2);
 }
 c.restore();
}
function flowers(c,n){
 const f=['#fff8ed','#fc515c','#ffc234','#ff69aa','#b295fc'];
 diamond(c,0,1,'#4b722c',.83);
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const x=(i-j)*7.5,y=(i+j)*3.75,seed=101+n*19+i*34+j*76;
  oval(c,'#327644',x,y,9,4.8);oval(c,'#55a835',x-.5,y-1,8.5,4.1);
  for(let z=0;z<5;z++){
   const a=x+rand(seed+z)*13-6.5,b=y+rand(seed+z+50)*6-7.5;
   oval(c,'#184f3785',a+1,b+1,2.5,1.9);
   for(let u=0;u<5;u++){const phase=2*PI*u/5;oval(c,f[(n+(z%2))%5],a+cos(phase)*1.28,b+sin(phase),1.15,1.15)}
   oval(c,'#fff78b',a,b,.9)
  }
 }
}
function lamp(c){
 const dark='#263747',teal='#315660',light='#85b1a5';
 oval(c,dark,0,.5,4.5,2.1);oval(c,teal,0,-.4,4,1.7);
 poly(c,dark,-3,0,-1.6,-11,-1.6,-28,1.6,-28,1.6,-11,3,0);
 line(c,light,.8,-1.1,-2,-.8,-25);
 for(let y of [-2,-8,-23]){oval(c,dark,0,y,2.6,1.1);oval(c,'#ffb239',-.1,y-.55,2.45,.82)}
 poly(c,dark,-3.6,-24,-6,-34,6,-34,3.6,-24);
 poly(c,'#ec9e39',-2.8,-25,-4.6,-33,4.6,-33,2.8,-25);
 poly(c,'#fffabc',-2.8,-25,-4.6,-33,1,-33,.2,-25);line(c,teal,1,.6,-24,.9,-33);
 poly(c,dark,-7,-33,-7,-34,0,-41,7,-34,7,-33);
 poly(c,teal,-6,-34,0,-40,1,-34);
 line(c,light,.65,-5,-34,0,-39);oval(c,'#c07d23',0,-40,1.8);oval(c,'#ffde60',-.45,-40.7,1.2)
}
function bench(c){
 c.lineJoin='round';c.lineCap='round';
 oval(c,'#43331a45',0,1,19,5);
 for(let i of [-1,1]){
  const x=i*11,y=i*5.5;
  line(c,'#263c46',2.5,x-3,y+2,x-1,y-5,x+5,y-8,x+6,y-17);
  line(c,'#263c46',2.4,x+3,y-6,x+4,y-.5)
 }
 for(let i=0;i<3;i++){
  const dx=-3+i*3.2,y=-4.5-dx/2;
  line(c,'#663820',3.1,-13+dx,y-6.5,13+dx,y+6.5);line(c,'#ca722e',2,-13+dx,y-7,13+dx,y+6);
  line(c,'#ffd77d',.75,-13+dx,y-7.5,13+dx,y+5.5)
 }
 for(let i=0;i<2;i++){
  const v=-15+i*3.4;line(c,'#5c3928',3.9,-8,v-6.5,18,v+6.5);
  line(c,'#e89036',2.75,-8,v-6.7,18,v+6.3);line(c,'#ffdf92',.8,-8,v-7.5,18,v+5.5);
  for(let p of [-6,16])oval(c,'#6c461f',p,v+(p-5)/2,.6);
 }
}
function fountain(c,t){
 for(const [col,y,w] of [['#ba7950',1,45],['#f9daa2',-2,45],['#fff1cc',-4,43],['#66bada',-4,38],['#4de0dc',-3,36]])oval(c,col,0,y,w,w*.46);
 for(let i=0;i<9;i++){
  let a=2*PI*i/9,x=cos(a)*30,y=sin(a)*14-5;
  if(i===5){rect(c,'#b58c68',-5,-28,10,24);rect(c,'#ffedc3',-5,-28,5,24);oval(c,'#af856a',0,-25,15,6);oval(c,'#ffe6b1',0,-27,16,6);oval(c,'#54cddd',0,-28,13,5);}
  for(let z=0;z<11;z++){
   let u=(z+(t*6+i*.7)%1)/11;
   oval(c,z%3?'#dcffff':'#7eeaff',x*u,-28+(y+28)*u-Math.sin(Math.PI*u)*10,1.3,1.6);
  }
  oval(c,'#caffff',x,y,2+sin(t*5+i),1.4);
 }
 for(let i=0;i<14;i++)oval(c,'#edffff',sin(t*6+i)*2,-30-i*1.25+sin(t*5+i)*2,1.5,2);
}
const sprites=new Map();
export function drawThing(c,id,t,n,rot,defs){
 const def=defs[id];
 if(def.art){c.save();artworks[def.art](c,id,t,n,rot);c.restore();return}
 if(def.family==='wood'){drawWood(c,id,t,rot);return}
 if(def.family==='stone'){c.save();if(id==='tmm1')c.scale(.78,.78);drawStone(c,id,t,rot);c.restore();return}
 if(def.family==='spooky'){drawSpooky(c,id,t,id==='smskull'?rot^2:rot);return}
 if(id==='coaster'){drawCoaster(c,t);return}
 if(def.group==='rides'){drawRide(c,id,t,n%11);return}
 if(def.group==='shops'||id==='gate'){drawKiosk(c,id,t,rot);return}
 if(id==='fountain'){fountain(c,t);return}
 if(id==='path'){diamond(c,0,0,'#b08b6c');diamond(c,0,-3,'#fcdea2',1,'#fff3d3');return}
 const key=id+(id==='bench'||id==='lamp'?0:n%8);
 if(!sprites.has(key)){
  const a=document.createElement('canvas');a.width=216;a.height=360;const d=a.getContext('2d');d.scale(3,3);d.translate(36,100);
  switch(id){
   case 'oak':case 'maple':case 'pine':tree(d,id,24+n%12);break;
   case 'flowers':flowers(d,12+n%12);break;
   case 'hedge':for(let i=-1;i<=1;i++)crown(d,i*11,i*5-6,9,palettes[1],n+i);break;
   case 'lamp':lamp(d,n);break;
   case 'bench':bench(d);break;
  }
  sprites.set(key,a)
 }
 c.drawImage(sprites.get(key),-36,-100,72,120)
}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],sides=[[-32,0],[0,-16],[32,0],[0,16]];
export function terrain(anchors,defs,grid,a=document.createElement('canvas')){
 const w=side*64+72,h=side*32+128,scale=Math.min(1.55,3890/w);
 if(a.width!==Math.ceil(w*scale))a.width=Math.ceil(w*scale);if(a.height!==Math.ceil(h*scale))a.height=Math.ceil(h*scale);
 a.worldW=w;a.worldH=h;
 const c=a.getContext('2d',{alpha:false});c.setTransform(a.width/w,0,0,a.height/h,0,0);c.translate(w/2,h/2);
 const g=c.createRadialGradient(0,-40,side*6.5,0,-40,side*29);
 g.addColorStop(0,'#8eebd9');g.addColorStop(.51,map.water);g.addColorStop(.86,'#42bacc');g.addColorStop(1,'#42bacc');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);
 for(let k=0;k<side*side*6;k++){
  let x=(rand(k+34)-.5)*w,y=(rand(89280+k)-.5)*h;
  rect(c,['#e2ffff6b','#e2fff932','#189eaf38','#e1ffff3a'][k%4],x,y,1+rand(k)*12,1.4);if(k%7===0)rect(c,'#ddffff8e',x+7,y-2.5,8,1.2)
 }
 // Fade the edge of the cached sea into the water outside the map.
 for(const [x,y] of [[w,0],[0,h]]){
  const g=c.createLinearGradient(-x/2,-y/2,x/2,y/2);
  g.addColorStop(0,'#42bacc');g.addColorStop(.13,'#42bacc00');g.addColorStop(.87,'#42bacc00');g.addColorStop(1,'#42bacc');
  c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h)
 }
 for(let i=1;i<side-1;i++)for(let j=1;j<side-1;j++)if(land(i,j)){
  const [x,y]=pt(i,j);diamond(c,x,y+16,'#a0f3d7',1.45);diamond(c,x,y+14,'#e1f6d9',1.16)
 }
 for(let i=1;i<side-1;i++)for(let j=1;j<side-1;j++)if(land(i,j)){
  let [x,y]=pt(i,j),p=index(i,j),z=p*64;const r=()=>rand(++z);
  const edge=!land(i+1,j)||!land(i,j+1);
  if(edge){
   for(let h=15;h>0;h-=3){
    diamond(c,x,y+h,['#8bb83d','#8ea632','#c08545','#d59856','#f2c279','#f8dd91'][h/3],1.04)
   }
   for(let m=0;m<13;m++){
    let dx=r()*61-30;rect(c,m%2?'#82462664':'#fff5cd8c',x+dx,y+16-abs(dx)*.5+6+r()*7,1+r()*3,1+r()*3);
   }
  }
  let f=floor(4+sin(i*1.6+j)*1.5+sin(j*.87)*1.3+r()*1.7);
  const [red,green,blue]=map.grass;
  let grass='rgb('+(red+4*(f-4))+','+(green+3*(f-4))+','+(blue+3*(f-4))+')';
  diamond(c,x,y,grass,1.04);
  for(let n=0;n<18;n++){
   const dx=(r()-.5)*29,dy=(r()-.5)*29,u=x+dx-dy,v=y+(dx+dy)/2;
   oval(c,n%3?'#4e8d3522':'#fffe9a41',u,v,1.1+r()*1.9,.4+r()*.5);
   if(n%7===0){
    poly(c,'#4a902f66',u-2.5,v-1.9,u,v-.6,u+.7,v-3,u+1,v-.4,u+3,v-1.9,u+.8,v+.7,u-.8,v+.7);
    oval(c,'#fbf69b8c',u+1,v+.65,1.3,.42)
   }
  }
 }
 for(const b of anchors.values())if(b.id==='path'||b.id==='gate'){
  const {x:i,y:j}=b,[x,y]=pt(i,j);
  drawPaving(c,b.id==='path'&&b.surface||'stone',x,y,index(i,j),dirs.map(([di,dj])=>!['path','gate'].includes(anchors.get(index(i+di,j+dj))?.id)));
 }
 pier(c);
 if(grid)for(let i=1;i<side-1;i++)for(let j=1;j<side-1;j++)if(land(i,j))diamond(c,...pt(i,j),'#ffffff05',1,'#445d463d',1);
 for(const b of anchors.values()){
  if(b.id==='path')continue;const s=defs[b.id].size-1,[x,y]=pt(b.x+s/2,b.y+s/2);
  const w=b.id==='coaster'?110:s>0?32+s*10:b.id==='lamp'?5:16;
  if(defs[b.id].family)continue;
  oval(c,'#23481e3d',x+w*.24,y+1,w,w*.42);
  if(s>0)oval(c,'#27441f2b',x+w*.09,y,w*.97,w*.33);
 }
 return a;
}
// Riverside landing aligned with the entrance.
export function pier(c){
 c.save();c.translate(...pt(...map.gate));
 const deck=(x,y)=>[(x-y)*32,(x+y)*16];
 const plank=(x,y,a,b,k,h=0)=>{const p=[deck(x,y),deck(a,y),deck(a,b),deck(x,b)];poly(c,k,...p.flatMap(([i,j])=>[i,j+h]))};
 plank(-.54,.48,.54,2.75,'#358f8da6',12);
 plank(-.54,.5,.54,2.75,'#693e27',5);
 for(let i=0;i<14;i++){
  let v=i*.16+.5;
  plank(-.54,v,.54,v+.158,['#e6a962','#f4c67e','#cd8243','#e9ad6b'][i%4]);
  line(c,'#89502a',.75,...deck(-.54,v),...deck(.54,v))
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const [x,y]=deck(side*.51,.53+i*.73);
  if(i<3){const [u,v]=deck(side*.51,.53+(i+1)*.73);line(c,'#885531',1.8,x,y-7,(x+u)/2,(y+v)/2-4,u,v-7)}
  rect(c,'#724020',x-2,y-12,5,16);rect(c,'#d89756',x-2,y-12,2,15);oval(c,'#613b24',x,y-12,3.8,2);oval(c,'#ffe2ae',x,y-12.5,3,1.5);
 }
 c.restore()
}
export function boat(c,t){
 const [x,y]=pt(...map.gate);
 c.save();c.translate(x-115+Math.sin(t*.12)*31,y+105-Math.sin(t*.12)*12+Math.cos(t*2)*1.4);
 oval(c,'#387f896b',3,3,31,9);
 line(c,'#e9ffff',2,-37,-2,-23,6,1,9,25,2,37,-3);
 poly(c,'#34516a',-29,-8,26,-7,31,-1,14,5,-10,6,-25,2);
 poly(c,'#fffcdd',-30,-9,31,-8,28,-3,13,1,-14,2,-25,-2);
 poly(c,'#e05239',-30,-6,-11,0,15,-1,30,-6,27,-2,11,3,-13,4,-24,0);
 line(c,'#523b2c',2.2,0,-8,0,-60);poly(c,'#fffdf2',-2,-53,-2,-12,-28,-12);poly(c,'#f4c760',2,-49,25,-14,2,-15);
 poly(c,'#e94d36',1,-60,16,-56,1,-52);poly(c,'#f7974c',2,-35,10,-36,14,-29,2,-28);
 c.restore()
}
