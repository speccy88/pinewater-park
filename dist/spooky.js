// SPDX-License-Identifier: GPL-3.0-only
// Original fairground miniatures. Local coordinates are relative to the tile centre.
const {sin,cos,PI}=Math, tau=PI*2;
const ink='#30283d', bone='#ffecb4', milk='#fffce3', ochre='#db9652',
  purple='#654379', mint='#65ffd5', fire='#ff622d', gold='#ffcd37';

function poly(c,fill,p,edge=ink,w=1.15){
  c.beginPath(); c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath(); c.fillStyle=fill; c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function line(c,stroke,w,...p){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.strokeStyle=stroke;c.lineWidth=w;c.stroke();
}
function dot(c,color,x,y,r,h=r,edge=null,w=1){
  c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function twinkle(c,x,y,size,color){
  poly(c,color,[x,y-size,x+.24*size,y-.23*size,x+.84*size,y,x+.24*size,y+.23*size,
    x,y+size,x-.24*size,y+.23*size,x-.84*size,y,x-.24*size,y-.23*size],null);
}
// Screen-left highlights keep their position when the object turns.
function skull(c,t,side,rear){
  poly(c,'#a26a4d',[-15,-12,-19,-18,-20,-27,-17,-34,-11,-38,-2,-40,8,-39,
    16,-35,20,-29,20,-20,17,-14,11,-11,9,-4,4,-1,-8,-1,-13,-4,-13,-10],ink,2.2);
  poly(c,bone,[-15,-13,-18,-19,-19,-26,-16,-33,-10,-37,0,-39,9,-38,16,-34,
    18,-29,18,-20,14,-15,8,-12,7,-6,1,-4,-9,-4,-12,-6,-12,-12],null);
  c.save();c.scale(side,1);
  poly(c,'#d7a267',[8,-36,15,-32,19,-27,18,-19,13,-14,8,-13,12,-20,13,-30],null);
  poly(c,milk,[-18,-24,-15,-33,-9,-37,2,-38,7,-35,-7,-32,-14,-23],null);
  c.restore();
  if(rear){
    poly(c,'#d6a172',[-12,-17,-8,-13,1,-12,11,-16,9,-10,6,-5,-10,-4,-12,-8],null);
    line(c,'#bc8458',1.8,-4,-34,0,-28,-3,-23,3,-21,1,-16,5,-11);
    line(c,milk,1,-5,-34,-1,-28,-4,-23,2,-21);
    poly(c,ink,[-18,-24,-15,-23,-14,-18,-17,-16,-18,-19],null);
    line(c,ink,1.5,-13,-8,-8,-6,5,-6,9,-9);
    for(let i=-10;i<8;i+=4)line(c,ink,1,i,-6,i,-3);
    return;
  }
  for(const s of [-1,1]){
    let x=-2+s*8.3,y=-20-s*.65;
    dot(c,'#c88a53',x,y-.9,6.6,7.35);
    dot(c,ink,x,y,6.3,6.65);
    dot(c,'#483253',x-.4,y+1.3,4.7,4.8);
    const eye=2.4+.22*sin(t*1.6+s);
    dot(c,'#128e91',x-.55,y+.8,3.4,3.7);
    dot(c,mint,x-.7,y+.45,eye,eye+.3);
    dot(c,milk,x-1.3,y-.5,1.06);
  }
  poly(c,ink,[-2,-16,-5,-11,-3,-10,-2,-11,0,-10,1,-11],null);
  poly(c,ink,[-13,-10,-8,-8,3,-8,9,-11,7,-5,3,-3,-8,-3,-12,-5],null);
  for(let i=0;i<5;i++){
    let x=-11+i*3.8,y=-7.5-(i-2)**2*.32;
    poly(c,milk,[x,y,x+3.2,y+.3,x+3,y+4,x+.4,y+4],null);
  }
  line(c,'#c68951',1.2,3,-36,1,-32,4,-30,2,-27);
}
function lantern(c,x,y,t,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  dot(c,'#ffbf3244',0,-1,8,8);
  poly(c,'#8d482e',[-5,-5,0,-8,5,-5,4,3,2,5,-3,5,-5,3]);
  poly(c,fire,[-4,-4,4,-4,3,3,-3,3],null);
  poly(c,gold,[-3,-4,2,-4,1,2,-2,2],null);
  dot(c,milk,-.6,-.3,1.5,2.1+.55*sin(t*5));
  line(c,ink,1,-4,3,4,3);line(c,ink,1,3,-4,2,3);
  line(c,ochre,.9,-4,-5,0,-7,2,-6);
  c.restore();
}
function monument(c,t,d,back){
  // Two tiers of dressed stone support the carved skull.
  poly(c,'#51405c',[-26,-4,-7,-12,15,-10,26,-4,26,1,10,7,-10,7,-26,1]);
  poly(c,'#96838c',[-26,-4,-7,-12,15,-10,26,-4,9,2,-10,2]);
  poly(c,'#726078',[-25,-3,-10,2,9,2,9,6,-10,6,-25,1],null);
  line(c,'#d6b694',1.4,-24,-4,-10,1,8,1);
  for(const x of [-13,-4,5,15])line(c,'#382d49',1,x,2-Math.max(Math.abs(x)-9,0)*.3,x,6-Math.max(Math.abs(x)-9,0)*.3);
  dot(c,'#3c3548',0,-5,21,5);
  dot(c,'#ae855b',0,-8,18,5,ink,1.4);
  dot(c,'#77617a',0,-11,18,5,ink,1.25);
  c.save();c.scale(d,1);c.translate(0,-10);c.scale(1.06,1.17);
  skull(c,t,d,back);
  // Knotted striped headscarf with a brass clasp.
  poly(c,'#ce3540',[15,-35,23,-40,26,-38,25,-34,21,-33,26,-29,21,-26,16,-30],ink,1.5);
  poly(c,'#f34c3c',[-20,-25,-20,-31,-15,-38,-7,-42,4,-43,12,-40,17,-36,20,-30,20,-27,9,-30,-3,-30,-14,-28],ink,1.7);
  poly(c,'#a5243c',[9,-40,15,-35,19,-29,10,-31,5,-35],null);
  line(c,'#ff9871',2,-16,-33,-10,-38,-4,-40,4,-41);
  line(c,gold,1.7,-18,-28,-6,-31,7,-32,18,-30);
  dot(c,ochre,17,-32,4.1,4.1,ink,1.2);dot(c,gold,16.2,-32.6,2.7);
  dot(c,milk,15,-33.5,1);
  if(!back)twinkle(c,-6,-35,4.6,milk);
  dot(c,gold,16,-12,3.3,4.8,ink,1);dot(c,ink,16,-12,1.6,3);
  c.restore();
  lantern(c,-20*d,-10,t,.88);
  twinkle(c,23*d,-22,2.5+sin(t*2.8),gold);
}
function limb(c,x,y,u,v){
  line(c,ink,4.25,x,y,u,v);line(c,bone,2.35,x,y,u,v);
  line(c,milk,.85,x-.52,y-.62,u-.52,v-.62);
  dot(c,bone,u,v,2.15,2.15,ink,.7);
}
function dancer(c,t,d,back){
  dot(c,'#524457',0,0,20,6,ink);
  dot(c,'#d57039',0,-2,20,6,ink);
  dot(c,'#80365e',0,-3,18,4.5);
  for(const x of [-12,-6,0,6,12])dot(c,gold,x,3.7-x*x*.009,1);
  c.save();c.scale(d,1);
  const bob=1.4*sin(3*t),wave=sin(3*t+.3),sway=1.1*cos(3*t),hip=-18+bob;
  for(const s of [-1,1]){
    let x=7*s-1,y=-4+s*1.15, knee=6*s-2.4+wave*1.5;
    limb(c,4*s+sway,hip,knee,-11+bob*.5);limb(c,knee,-11+bob*.5,x,y-1);
    dot(c,bone,x-1.3,y,4.3,2.1,ink,1);
    line(c,'#c0844b',.9,x-3.4,y,x-3.4,y+1);
  }
  c.translate(sway,bob);
  line(c,ink,4.6,0,-39,0,-19);line(c,bone,2.8,0,-39,0,-19);
  for(let j=0;j<3;j++){
    let y=-34+j*4;
    line(c,ink,3.8,-8+j,y,-6+j,y+2,0,y+3,6-j,y+2,8-j,y);
    line(c,bone,2,-8+j,y,-6+j,y+2,0,y+3,6-j,y+2,8-j,y);
  }
  if(back) for(let i=0;i<5;i++)dot(c,milk,0,-35+i*3,2.3,1.4,'#9b784c',.65);
  poly(c,bone,[-7,-22,-2,-21,2,-21,7,-22,5,-17,0,-16,-5,-17]);
  dot(c,ink,-3,-19,1.4,1);dot(c,ink,3,-19,1.4,1);
  line(c,ink,4.4,-9,-35,9,-35);line(c,bone,2.7,-9,-35,9,-35);
  limb(c,9,-35,16,-29);limb(c,16,-29,8,-22);
  limb(c,-9,-35,-17,-40);
  let hx=-19+3.15*wave,hy=-49+wave*.75;
  limb(c,-17,-40,hx,hy);
  for(let j=-1;j<=1;j++){
    let dx=hx+j*2.6+wave;
    line(c,ink,2.6,hx,hy,dx,hy-4+Math.abs(j));
    line(c,bone,1.4,hx,hy,dx,hy-4+Math.abs(j));
  }
  if(!back){
    poly(c,'#e93342',[-6,-39,0,-37,5,-39,5,-33,0,-35,-6,-33]);
    dot(c,gold,0,-36,1.65,1.65,ink,.65);
  }
  c.save();c.translate(-1,-37.4);c.scale(.55,.51);skull(c,t,d,back);c.restore();
  // A broad brim and a tall, slightly flared silk crown.
  dot(c,'#28253c',0,-55.4,14,3.4,ink,1.35);
  poly(c,'#39304d',[-8,-55,-10,-67,9,-68,8,-55,1,-53]);
  poly(c,'#69547e',[-7*d,-66,-3*d,-66,-3*d,-57,-6*d,-57],null);
  dot(c,'#655172',-.5,-67.3,9.7,2.2,ink,1);
  line(c,'#a192b0',1,-8*d,-67,-3*d,-68,2*d,-68);
  poly(c,'#d82948',[-8,-60,0,-58,8,-60,8,-56,0,-54,-8,-56],null);
  line(c,'#ff8461',1,-7,-59,0,-57,7,-59);
  dot(c,gold,6,-57,2.05,2.05,ink,.8);
  poly(c,mint,[6,-58,9,-65,14,-68,13,-62,9,-59],ink,.9);
  line(c,'#228d8e',.9,7,-59,12,-65);
  c.restore();
}
// A tapering stroke with bark ridges and a sunlit edge. Paths are [x,y,width].
function branch(c,wood,d,p){
  for(let j=0;j<p.length-3;j+=3){
    let x=p[j],y=p[j+1],r=p[j+2]*.5,u=p[j+3],v=p[j+4],q=p[j+5]*.5;
    const L=Math.hypot(u-x,v-y)||1;
    let a=(v-y)/L,b=(x-u)/L;
    if(a*d+b>0){a=-a;b=-b}
    const path=[x+a*r,y+b*r,u+a*q,v+b*q,u-a*q,v-b*q,x-a*r,y-b*r];
    poly(c,wood[0],path,ink,1.6);
    poly(c,wood[1],[x+a*r,y+b*r,u+a*q,v+b*q,u-a*q*.27,v-b*q*.27,x-a*r*.27,y-b*r*.27],null);
    if(r>1.5)line(c,wood[2],Math.min(1.6,r*.36),x+a*r*.74,y+b*r*.74,u+a*q*.75,v+b*q*.75);
    if(j>0)dot(c,wood[1],x,y,r*.74,r*.74);
  }
}
function roots(c,p,d){
  for(let s of [-1,1]){
    branch(c,p,d,[0,-11,10,s*9,-3,6,s*22,-2+s*2,1]);
    branch(c,p,d,[0,-10,8,s*5,0,7,s*13,5,1]);
  }
  branch(c,p,d,[0,-7,8,0,1,6,-4,6,1]);
}
function mushrooms(c,x,y){
  for(let i=0;i<2;i++){
    const a=x+6*i,b=y+1.3*i,r=4-i;
    line(c,ink,3,a,b,a+1,b-r);line(c,bone,1.7,a,b,a+1,b-r);
    dot(c,fire,a+1,b-r,r,r*.68,ink,.95);
    dot(c,milk,a-.2,b-r-1,1);dot(c,milk,a+2.6,b-r,.6);
  }
}
function eyes(c,x,y,color,t){
  const h=cos(t*2.25)>.98?.4:1.65;
  for(let s of [-1,1]){
    dot(c,ink,x+2.8*s,y,2.7,2.35);
    dot(c,color,x+2.8*s,y,1.75,h);
    if(h>1)dot(c,milk,x+2.8*s-.5,y-.5,.66);
  }
}
function elm(c,t,d,back){
  const p=['#653441','#a14f2d','#ec9950'];
  const b=(...a)=>branch(c,p,d,a);
  b(-4,-23,9,-16,-30,5,-21,-41,3,-27,-45,1);
  b(-21,-40,3,-20,-51,2,-24,-56,.7);
  b(-15,-30,4,-26,-32,2,-28,-37,.8);
  b(3,-35,9,11,-42,6,21,-41,3,26,-46,2,25,-52,.7);
  b(16,-42,4,16,-52,2,21,-56,.8);
  b(1,-37,10,-6,-49,7,-5,-59,4,1,-65,2,9,-64,.7);
  b(-6,-49,5,-13,-56,3,-11,-66,2,-15,-70,1);
  b(-12,-60,2,-19,-62,1,-21,-65,.6);
  b(-5,-58,3,1,-55,1.8,7,-59,.6);
  b(0,0,17,-5,-13,15,-3,-24,13,3,-36,10,-4,-49,5);
  roots(c,p,d);
  line(c,'#593040',1.4,-6,-6,-8,-15,-6,-22);
  line(c,'#eb8a3e',1.85,-2,-3,-4,-12,-3,-18);
  if(!back){
    eyes(c,-2,-24,gold,t);
    line(c,ink,2,-7,-20,-4,-18,0,-18,2,-20);
    line(c,gold,.9,-6,-20,-4,-19,0,-19);
  }else{
    dot(c,p[0],-3,-23,4.7,7,ochre,.85);dot(c,ink,-3,-23,2.7,5);
    dot(c,'#f1a542',-4,-22,1.35);
  }
  let x=20+1.4*sin(t*1.7);
  line(c,ink,1,20,-41,x,-30);
  lantern(c,x,-23,t);
  mushrooms(c,-18,1);
}
function birch(c,t,d,back){
  const p=['#827283','#dbccc2','#fff6d7'];
  const b=(...a)=>branch(c,p,d,a);
  b(1,-20,6,12,-29,4,18,-42,3,26,-45,1.3,28,-49,.6);
  b(18,-41,3,16,-53,1.5,20,-61,.7);
  b(17,-50,2,24,-54,1);
  b(12,-29,3,23,-31,1,26,-37,.7);
  b(4,-39,7,-7,-44,5,-21,-46,3,-26,-53,.7);
  b(-17,-46,3,-18,-59,2,-24,-63,.8);
  b(-18,-56,2,-13,-63,1);
  b(-7,-44,3,-9,-55,2,-6,-61,.6);
  b(0,-1,12,-1,-14,11,3,-29,9,4,-44,7,0,-59,5,3,-69,2,8,-73,.6);
  b(1,-56,4,10,-63,3,10,-69,1);
  b(1,-64,2,-5,-69,1,-5,-72,.55);
  roots(c,p,d);
  for(let i=0;i<9;i++){
    let y=-7-i*6,x=(i<3?0:i<7?3:1)+(i%2?-2.5:2.5);
    line(c,ink,1.55,x,y,x+(i%2?2.6:-2.6),y+.5);
  }
  // A tiny owl turns with the tree and occasionally blinks.
  c.save();c.translate(-11,-46);
  dot(c,'#99572a',0,-1,4.5,1.2,ink);
  poly(c,purple,[-6,-13,-2,-11,2,-11,6,-13,5,-7,6,-3,3,0,-3,0,-6,-4,-5,-7]);
  dot(c,'#b980a5',0,-4,3.6,3.1);
  if(!back){
    dot(c,bone,-2.5,-7,3,3.3);dot(c,bone,2.5,-7,3,3.3);
    eyes(c,0,-7,gold,t+.5);poly(c,fire,[-1.5,-5,1.5,-5,0,-3],null);
  }else{
    line(c,'#e5abc9',1.2,-4,-8,0,-6,4,-8);
    line(c,'#634478',1.2,-3,-5,0,-3,3,-5);
  }
  c.restore();
  line(c,ink,1,-20,-45,-20,-32);twinkle(c,-20,-31,4+.5*sin(3*t),gold);
  line(c,ink,1,20,-42,20,-25);twinkle(c,20,-24,3+.45*cos(3*t),gold);
  mushrooms(c,8,3);
}
function willow(c,t,d,back){
  const p=['#34263f','#684075','#b573a1'];
  const b=(...a)=>branch(c,p,d,a);
  b(-3,-23,10,-13,-36,7,-23,-34,5,-27,-26,3,-24,-21,1);
  b(-20,-35,4,-26,-42,3,-25,-50,.75);
  b(-14,-36,5,-18,-46,3,-13,-54,2,-15,-61,.8);
  b(-18,-45,3,-21,-53,1);
  b(0,-19,12,12,-30,7,21,-28,5,26,-34,3,27,-42,.9);
  b(13,-30,6,15,-40,4,22,-48,2,21,-54,.7);
  b(15,-40,3,12,-49,1.3,16,-53,.7);
  b(0,-2,19,4,-16,16,-3,-31,14,-1,-43,11,-6,-55,7,-2,-62,3,4,-64,.7);
  b(-2,-41,6,6,-49,4,5,-58,2,10,-63,.7);
  roots(c,p,d);
  line(c,'#3d294e',2,2,-5,6,-16,3,-22);
  line(c,'#b676ab',1.6,-4,-4,-3,-16,-6,-23);
  dot(c,ink,-1,-29,5.4,8,'#cb82ab',.9);
  if(!back){
    eyes(c,-1,-30,mint,t);
    dot(c,mint,-1,-25,1.7,1);
  }else{
    twinkle(c,-1,-29,4+.6*sin(t*3),mint);
  }
  for(let i=0;i<3;i++){
    const x=-20+3*i;
    line(c,'#eeddf4',.8,x,-34,x+3,-38,x+1,-42-1.5*i);
  }
  const x=20+sin(2*t);
  line(c,'#e6d5f0',1,20,-27,x,-18);
  for(const s of [-1,1])for(let i=0;i<3;i++){
    let k=-17+i*2;
    line(c,ink,1.15,x+s*2,k,x+s*5,k-1,x+s*7,k+2);
  }
  dot(c,ink,x,-15,4.2,4.7);dot(c,purple,x,-17,3,2);
  dot(c,gold,x-1.7,-15,1.2);dot(c,gold,x+1.7,-15,1.2);
  mushrooms(c,-16,3);
}
const art={smskull:monument,ssk1:dancer,tdt1:elm,tdt2:birch,tdt3:willow};
export function drawSpooky(c,id,t=0,rot=0){
  if(!Object.prototype.hasOwnProperty.call(art,id))return;
  const r=rot&3, d=r===0||r===3?1:-1;
  c.save();
  c.lineJoin='round'; c.lineCap='round';
  dot(c,'#37244755',1,1,22,5.5);
  if(id.startsWith('tdt'))c.scale(d,1);
  art[id](c,Number.isFinite(t)?t:0,d,r>=2);
  c.restore();
}
