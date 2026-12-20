// SPDX-License-Identifier: GPL-3.0-only
import {drawRide} from './rides.js';
import {drawCoaster} from './coaster.js';
import {drawKiosk} from './kiosk.js';
const {sin,cos,PI,floor,round,abs}=Math;
export const pt=(i,j)=>[(i-j)*32,(i+j-31)*16];
export const tile=(x,y)=>[Math.round(x/64+y/32+15.5),Math.round(-x/64+y/32+15.5)];
export function rand(n){let a=Math.imul(n^0x91718,0x45d9f3b);a=Math.imul(a^a>>>16,0x45d9f3b);return ((a^a>>>16)>>>0)/4294967296}
export function land(i,j){
 if(i<1||i>=31||j<1||j>=31)return false;
 const r=(i-15.4)**2/226+(j-14)**2/189;
 return r<1+.053*sin(i*1.7+j*.5)+.09*cos(j*1.4) && !(j>=24&&i>=13&&i<=20) && !((i-24.6)**2/10+(j-21.6)**2/9<1) && !((i-6)**2/6+(j-10)**2/5<1);
}
export const index=(i,j)=>i+32*j;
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
 let z=n*999;const r=()=>rand(++z);
 for(let a=0;a<5;a++){
  const w=s*(1-a*.135),xx=x-a*s*.085,yy=y-a*s*.16;
  oval(c,k[a+1],xx,yy,w,w*.77);
  for(let j=0;j<13;j++){
   const u=2*PI*j/13,h=w*(.16+r()*.21),dx=xx+cos(u)*w*.85,dy=yy+sin(u)*w*.63;
   oval(c,k[a+(j%3?1:0)],dx,dy,h,h*.84);
   oval(c,k[a+1],dx-1,dy-1,h*.85,h*.72);
  }
 }
 for(let h=0;h<s*1.7;h++){
  const a=r()*2*PI,rad=r()*.9,dx=cos(a)*rad,dy=sin(a)*rad;
  rect(c,k[Math.max(1,Math.min(6,5-round((dx+dy)*2+r())))],round(x+(dx-.15)*s),round(y+(dy-.26)*s),1.5+r()*2,1.4+r()*1.7)
 }
}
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
 const f=['#fff7d9','#fd5762','#ffbe15','#ff79ab','#eba1ff'];
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const x=(i-j)*8,y=(i+j)*4;oval(c,'#317936',x,y,8,4);oval(c,'#579f2b',x-1,y-3,7,4);
  for(let z=0;z<7;z++){
   let a=x+rand(n+z)*12-6,b=y+rand(n+z+40)*6-8;
   oval(c,'#aa412f',a,b+1,1.8);oval(c,f[(n+z%2)%5],a,b,1.8);rect(c,'#fff88a',a,b-1,1,1)
  }
 }
}
function lamp(c,n){
 line(c,'#3d4846',4,0,1,0,-27);line(c,'#d9c397',1,-1,0,-1,-27);
 oval(c,'#455053',0,0,4,1.8);poly(c,'#2a4a48',-3,-22,-6,-34,6,-34,3,-22);
 poly(c,'#ffea9a',-2,-24,-4,-32,4,-32,2,-24);rect(c,'#ffffd4',-3,-32,2,6);
 poly(c,'#3e5761',-7,-34,0,-40,7,-34);oval(c,'#f8c543',0,-40,1.7)
}
function bench(c){
 for(let i of [-1,1])line(c,'#403a38',2,i*10,i*5+2,i*10,i*5-6,i*10+4,i*5-8,i*10+4,i*5-15);
 for(let i=0;i<2;i++){const k=i*4;line(c,'#883b21',4,-10+k,-9-k/2,11+k,1.5-k/2);line(c,'#e29544',2,-10+k,-10-k/2,11+k,.5-k/2)}
 for(let i=0;i<2;i++){line(c,'#743422',4,-7,-18+i*4,17,-6+i*4);line(c,'#fbae54',2,-7,-19+i*4,17,-7+i*4)}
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
 if(def.frames){const a=def.frames;let s=a[id==='ssk1'?(rot*3+floor(t*4)%3)%a.length:rot%a.length];
  const k=Math.min(1.35,66/s.width,92/s.height);c.drawImage(s,round(-s.width*k/2),round(-s.height*k+4),round(s.width*k),round(s.height*k));return;}
 if(id==='coaster'){drawCoaster(c,t);return}
 if(def.group==='rides'){drawRide(c,id,t,n%11);return}
 if(def.group==='shops'||id==='gate'){drawKiosk(c,id,t,rot);return}
 if(id==='fountain'){fountain(c,t);return}
 if(id==='path'){diamond(c,0,0,'#b08b6c');diamond(c,0,-3,'#fcdea2',1,'#fff3d3');return}
 const key=id+(n%12);
 if(!sprites.has(key)){
  const a=document.createElement('canvas');a.width=100;a.height=128;const d=a.getContext('2d');d.translate(50,106);
  switch(id){
   case 'oak':case 'maple':case 'pine':tree(d,id,24+n%12);break;
   case 'flowers':flowers(d,12+n%12);break;
   case 'hedge':for(let i=-1;i<=1;i++)crown(d,i*11,i*5-6,9,palettes[1],n+i);break;
   case 'lamp':lamp(d,n);break;
   case 'bench':bench(d);break;
  }
  sprites.set(key,a)
 }
 c.drawImage(sprites.get(key),-50,-106)
}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],sides=[[-32,0],[0,-16],[32,0],[0,16]];
export function terrain(map,defs,grid){
 let a=document.createElement('canvas');a.width=2120;a.height=1152;let c=a.getContext('2d',{alpha:false});c.translate(1060,576);
 c.fillStyle='#42bacc';c.fillRect(-1060,-576,2120,1152);
 const g=c.createRadialGradient(0,-40,220,0,-40,906);g.addColorStop(0,'#80ead5');g.addColorStop(.52,'#55d4d5');g.addColorStop(.80,'#42bacc');g.addColorStop(1,'#42bacc');c.fillStyle=g;c.fillRect(-1060,-576,2120,1152);
 for(let k=0;k<7000;k++){
  let x=rand(k+34)*2120-1060,y=rand(89280+k)*1152-576;
  rect(c,['#e2ffff6b','#e2fff932','#189eaf38','#e1ffff3a'][k%4],x,y,1+rand(k)*12,1.4);if(k%7===0)rect(c,'#ddffff8e',x+7,y-2.5,8,1.2)
 }
 for(let i=1;i<31;i++)for(let j=1;j<31;j++)if(land(i,j)){
  const [x,y]=pt(i,j);diamond(c,x,y+16,'#a0f3d7',1.45);diamond(c,x,y+14,'#e1f6d9',1.16)
 }
 for(let i=1;i<31;i++)for(let j=1;j<31;j++)if(land(i,j)){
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
  let grass='rgb('+(127+4*f)+','+(184+3*f)+','+(52+3*f)+')';
  diamond(c,x,y,grass,1.04);
  for(let n=0;n<43;n++){
   let dx=(r()-.5)*31,dy=(r()-.5)*31;
   rect(c,n%3?'#43883134':'#fffa834c',round(x+dx-dy),round(y+(dx+dy)/2),1+r()*2,1+r()*.8);
   if(n%19===0)rect(c,'#f5ff9b95',x+dx-dy+2,y+(dx+dy)/2-1,1.6,1.5);
  }
 }
 for(const b of map.values())if(b.id==='path'||b.id==='gate'){
  let {x:i,y:j}=b,[x,y]=pt(i,j),z=index(i,j)*70;const r=()=>rand(++z);
  diamond(c,x,y,'#f1d59b',1.04);
  for(let a=0;a<4;a++)for(let m=0;m<4;m++){
   const u=x+(a-m)*8,v=y+(a+m-3)*4;
   diamond(c,u,v,['#ecd29f','#f6dba5','#f8dfb0','#f5d99e','#edcb94'][floor(r()*5)],.247,'#c5915e5c',.55)
  }
  for(let h=0;h<4;h++){
   const [di,dj]=dirs[h],nb=map.get(index(i+di,j+dj));if(nb&&(nb.id==='path'||nb.id==='gate'))continue;
   const [u,v]=sides[(h+1)%4],[s,t]=sides[(h+2)%4];
   line(c,'#bc905e',3.3,x+u,y+v,x+s,y+t);
   line(c,'#fff3cb',2.4,x+u,y+v-1,x+s,y+t-1);
  }
 }
 pier(c);
 if(grid)for(let i=1;i<31;i++)for(let j=1;j<31;j++)if(land(i,j))diamond(c,...pt(i,j),'#ffffff05',1,'#445d463d',1);
 for(const b of map.values()){
  if(b.id==='path')continue;const s=defs[b.id].size-1,[x,y]=pt(b.x+s/2,b.y+s/2);
  const w=b.id==='coaster'?110:s>0?32+s*10:b.id==='lamp'?5:16;
  oval(c,'#23481e3d',x+w*.24,y+1,w,w*.42);
  if(s>0)oval(c,'#27441f2b',x+w*.09,y,w*.97,w*.33);
 }
 return a;
}
const shirts=['#ff4041','#ffeb47','#2983f4','#fa6f9f','#30cabe','#ff7a1a','#7c46ba','#fff9eb','#3aab5f','#ed4c30','#29b4ee','#552f87'];
export function guest(c,n,t,dx,dy){
 const face=dx<0?-1:1,k=sin(t*10+n)*2,h=dy>=0;
 const shirt=shirts[n%12],hair=['#552a22','#271f2a','#e39528','#703022','#e3a339'][n%5],skin=['#f3ac6e','#c67d45','#ffd098','#ae663c','#ffc381'][n%5];
 oval(c,'#72543170',1,0,4,1.8);
 for(let m of [-1,1]){line(c,'#2e4667',2,m,-6,m+k*m,-1);rect(c,'#432c2a',m+k*m-1,-1,2.5,1.6)}
 c.translate(0,-round(abs(k)*.5));
 rect(c,'#463748',-3,-10,6,6);rect(c,shirt,-3,-11,6,6);rect(c,'#ffffff60',-3,-11,2,5);
 line(c,skin,1.8,-3*face,-9,(-3+k)*face,-6);
 oval(c,hair,0,-14,3.6,3.8);if(h){rect(c,skin,face>0?-2:-3,-15,5,4.5);rect(c,'#423539',face*2,-14,1,1)}
 if(n%4===1){rect(c,shirts[(n+3)%12],-3,-18,6,3);rect(c,shirts[(n+3)%12],face>0?-3:-5,-16,9,1.7)}
 if(n%17===3){line(c,'#595041',.65,3,-7,6,-23);oval(c,'#77303d',6,-26,4.2,5.3);oval(c,shirt,6,-27,4,5);oval(c,'#ffffffad',5,-29,1.4)}
}

// Riverside landing aligned with the entrance.
export function pier(c){
 c.save();c.translate(...pt(15,23));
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
 c.save();c.translate(-371+Math.sin(t*.12)*35,217-Math.sin(t*.12)*12+Math.cos(t*2)*1.4);
 oval(c,'#387f896b',3,3,31,9);
 line(c,'#e9ffff',2,-37,-2,-23,6,1,9,25,2,37,-3);
 poly(c,'#34516a',-29,-8,26,-7,31,-1,14,5,-10,6,-25,2);
 poly(c,'#fffcdd',-30,-9,31,-8,28,-3,13,1,-14,2,-25,-2);
 poly(c,'#e05239',-30,-6,-11,0,15,-1,30,-6,27,-2,11,3,-13,4,-24,0);
 line(c,'#523b2c',2.2,0,-8,0,-60);poly(c,'#fffdf2',-2,-53,-2,-12,-28,-12);poly(c,'#f4c760',2,-49,25,-14,2,-15);
 poly(c,'#e94d36',1,-60,16,-56,1,-52);poly(c,'#f7974c',2,-35,10,-36,14,-29,2,-28);
 c.restore()
}
