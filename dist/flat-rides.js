// SPDX-License-Identifier: GPL-3.0-only
// Original art for the park. Each attraction is projected in local screen pixels.
// The origin is the center of the foundation. All moving parts use simulation time.
const TAU = Math.PI * 2, { sin, cos, abs, max, min, PI } = Math;
const ink='#28374c', blue='#24638a', white='#fffae3', gold='#ffbd30', red='#f64239';
const colors=[
  ['#fa4a3c','#bd2733','#ff9c6d'],['#079dba','#16619a','#66f5ff'],
  ['#ffbc20','#cf6b18','#fff37e'],['#24c99d','#11726f','#a4ffbc'],
  ['#f06597','#ae305d','#ffb9c5'],['#507be4','#3645a0','#a1dfff']
];
const skin=['#ffc68a','#d8804b','#f4af7c','#ab5f40'];
const hair=['#493142','#70382b','#e77f25','#3c2a2a'];

function polygon(c, fill, xy, stroke, width=1) {
  c.beginPath(); c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1]);
  c.closePath(); c.fillStyle=fill; c.fill();
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
}
function line(c, color, width, ...p) {
  c.beginPath(); c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);
  c.strokeStyle=color; c.lineWidth=width; c.stroke();
}
function rect(c,color,x,y,w,h){ c.fillStyle=color;c.fillRect(x,y,w,h); }
function oval(c,color,x,y,w,h=w,stroke=null,width=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function ring(c,color,x,y,rx,ry,width=1,start=0,end=TAU) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,start,end);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function star(c,x,y,r,color,outline) {
  const xy=[];
  for(let i=0;i<10;i++){
    let a=TAU*i/10, q=i%2?r*.46:r;
    xy.push(x+sin(a)*q,y-cos(a)*q);
  }
  polygon(c,color,xy,outline,.8);
}
function flag(c,x,y,t,color){
  line(c,'#694238',2,x,y,x,y-15);line(c,'#ffe57c',1,x-.5,y,x-.5,y-15);
  const b=sin(t*4)*1.6;
  polygon(c,color,[x,y-14,x+7,y-15+b,x+15,y-12+b,x+11,y-9+b,x+14,y-6+b,x+7,y-8+b,x,y-7],'#932939',.8);
  line(c,'#ffb38b',1,x+1,y-13,x+7,y-14+b,x+11,y-13+b);
  oval(c,gold,x,y-16,1.6,1.6,'#a75a28',.6);
}
// A beveled cylindrical plinth, lit from the upper left.
function tier(c, x,y,rx,ry,h,top,light,side,dark,edge=ink) {
  oval(c,dark,x,y+h,rx,ry,edge,1.3);
  rect(c,dark,x-rx,y,2*rx,h+.1);
  if (h>0) {
    for(const [a,b,color] of [[.34,1.6,side],[1.6,2.65,light],[2.65,PI,side]]) {
      c.beginPath();
      c.ellipse(x,y+h,rx,ry,0,a,b);
      c.ellipse(x,y,rx,ry,0,b,a,true);c.closePath();c.fillStyle=color;c.fill();
    }
    line(c,edge,1,x-rx,y,x-rx,y+h);line(c,edge,1,x+rx,y,x+rx,y+h);
  }
  oval(c,top,x,y,rx,ry,edge,.9);
  ring(c,white,x,y,rx-.5,ry-.5,.9,1.4,3.32);
}
function roundBase(c,r) {
  tier(c,0,-3,r,r*.5,4,'#8ab5ba','#cce7e2','#7ba8b3','#486986');
  tier(c,0,-6,r-4,(r-4)*.5,3,'#ffe1a4','#f3ae53','#c97641','#884032');
  ring(c,'#e99a58',0,-6,r-9,(r-9)*.5,1.3);
  for(let i=0;i<28;i++) {
    let a=i*TAU/28;
    oval(c,i%2?white:'#fd7f3f',cos(a)*(r-6),-6+sin(a)*(r-6)*.5,1.25,.76);
  }
}
function rail(c,rx,y,a,b,n){
  const ry=rx*.5;
  for(let i=0;i<=n;i++) {
    const u=a+(b-a)*i/n,x=rx*cos(u),z=y+ry*sin(u);
    line(c,ink,2,x,z,x,z-8);line(c,'#ead096',.8,x-.4,z,x-.4,z-8);
    if (i%2===0) oval(c,gold,x,z-8,1.6,1.6,'#944125',.5);
  }
  ring(c,ink,1,y-6,rx,ry,1.75,a,b);
  ring(c,'#ffdb83',.5,y-7,rx,ry,1,a,b);
  ring(c,'#3d6670',.5,y-3,rx,ry,1,a,b);
}
function guest(c,x,y,i,shirt){
  c.save();c.translate(x,y);
  architecture(c,'visitor'+(i%4)+shirt,5,12,2,ctx=>{
    const face=skin[i%4],cap=hair[i%4];
    oval(ctx,shirt,0,-1.7,2.85,2.9,ink,.65);
    oval(ctx,face,0,-6.3,2.95,3.15,ink,.6);
    oval(ctx,cap,-.1,-8,3.25,2.55);
    oval(ctx,cap,-2.4,-6.2,.85,1.3);
    oval(ctx,face,.4,-6.1,2.15,1.95);
    for(let s of [-1,1]){
      oval(ctx,ink,.4+s*1.08,-6.2,.44,.68);
      oval(ctx,face,2.55*s,-1,1.1,1.12,ink,.46)
    }
    if(i%2===1){
      oval(ctx,shirt,.1,-9,3.45,1.98,ink,.45);line(ctx,white,.9,-2,-8.3,3.85,-8.3)
    }else line(ctx,'#ffeed270',.8,-2,-8.7,-.7,-9.3)
  });c.restore()
}

// Static architecture is cached separately from the moving mechanisms.
const baked = new Map();
function architecture(c,name,r,top,bottom,draw){
  if(typeof document==='undefined'){draw(c);return}
  let img=baked.get(name);
  if(!img){
    img=document.createElement('canvas');img.width=r*6;img.height=(top+bottom)*3;
    const a=img.getContext('2d');a.scale(3,3);a.translate(r,top);
    a.lineJoin=a.lineCap='round'; draw(a);baked.set(name,img)
  }
  c.drawImage(img,-r,-top,r*2,top+bottom);
}
function grad(c,x,y,X,Y,...stops){
  const g=c.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function beam(c,x,y,u,v,palette,width){
  line(c,ink,width+2,x,y,u,v);
  line(c,palette[1],width,x,y,u,v);
  line(c,palette[0],width*.67,x-width*.16,y,u-width*.16,v);
  line(c,palette[2],width*.2,x-width*.31,y,u-width*.31,v)
}
function q(c,color,w,x,y,u,v,j,k){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,j,k);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function shipFrame(c,front){
  const x=front?-7:7,y=front?13:-13;
  for(let s of [-1,1]){
    let u=x+s*45;
    beam(c,u,y-10,x,y-122,front?colors[1]:['#397a9d','#294361','#64adc2'],7);
    polygon(c,'#25546c',[u-8,y-9,u-4,y-17,u+5,y-17,u+9,y-9,u,y-6],ink,1);
    line(c,gold,2,u-6,y-13,u+6,y-13);
    for(let i=1;i<6;i++)oval(c,white,x+s*45*i/6,y-122+112*i/6,1.25)
  }
}
function shipBase(c){
  roundBase(c,86);rail(c,82,-5,PI,TAU,23);
  oval(c,grad(c,0,-45,0,27,'#096984','#18c4cb','#79ffdf'),0,-6,75,36,ink);
  for(let i=0;i<18;i++){
    const x=cos(i*2.4)*(67-i*2),y=sin(i*2.4)*(32-i)-7;
    line(c,'#ccffffac',1.5,x-5,y,x+5,y);
  }
  shipFrame(c,false);beam(c,7,-135,0,-122,colors[1],9)
}
function shipFront(c){
  beam(c,0,-122,-7,-109,colors[1],9);
  shipFrame(c,true);
  for(let i=-3;i<=3;i++){
    let x=17*i,y=24-.004*x*x;
    polygon(c,'#0093be',[x-11,y,x-7,y-8,x-3,y-11,x+6,y-10,x+2,y-7,x+3,y-4,x+10,y-2,x+10,y+4,x-10,y+4],ink,.9);
    line(c,'#90f8ff',2,x-9,y-1,x-5,y-8,x-2,y-10,x+5,y-10,x+1,y-8);
    line(c,'#b9ffef',1.7,x-4,y-1,x+6,y);
  }
  rail(c,83,-6,0,1.33,10);rail(c,83,-6,1.81,PI,10);
  oval(c,'#90341a',-7,-109,15,15,ink,1.5);
  oval(c,'#ffd04e',-8,-109,14);
  oval(c,'#0a455f',-8,-109,11.5);
  line(c,white,2,-8,-114,-8,-101,-14,-107);
  line(c,white,2,-8,-101,-2,-107);line(c,white,2,-13,-111,-3,-111);
  ring(c,white,-8,-116,2,2,1.7)
}
function hull(c){
  line(c,'#7b3528',4,0,-87,0,-14);
  for(let s of [-1,1]){
    line(c,'#5e352d',2,s*42,-5,0,-83);
    line(c,'#ffe5a0',.9,s*42-1,-5,-1,-83)
  }
  // A striped topsail and its two brass-tipped yards.
  polygon(c,'#fff0cb',[-19,-69,19,-69,17,-53,26,-32,0,-28,-26,-32,-17,-53],ink,1.4);
  for(let i=-2;i<=2;i++){
    let x=i*8;
    polygon(c,i%2?'#ffe5a6':'#f13d32',[x-2.7,-68,x+2.7,-68,x*.9+2.5,-53,x*1.28+3.4,-32,x*1.28-3.4,-32,x*.9-2.5,-53])
  }
  for(let [r,y] of [[22,-69],[28,-31]]){
    line(c,'#77422c',3,-r,y,r,y);line(c,gold,1.3,-r,y-1,r,y-1)
  }
  oval(c,'#1d405b',0,-49,11,11,white,1.3);
  line(c,white,2.3,-5,-47,5,-42);line(c,white,2.3,-5,-42,5,-47);
  oval(c,white,0,-52,6,5);rect(c,white,-3,-50,6,4);
  for(const s of [-1,1])oval(c,ink,s*2.4,-51,1.3);
  polygon(c,'#542936',[-53,-23,-36,-24,-31,-14,32,-14,53,-18,50,-6,-50,-5],ink);
  for(let i=-5;i<=5;i++){
    let x=i*8,y=-6-i*i*.39;
    rect(c,'#c02c28',x-4,y-8,8,10);
    guest(c,x,y-4,i+6,colors[(i+6)%6][0]);
    line(c,'#ffcf4a',1.4,x-3,y-5,x+4,y-5)
  }
  polygon(c,'#a03c20',[-56,-23,-37,-23,-31,-13,-16,-8,18,-8,43,-15,59,-24,53,-5,37,8,18,14,-32,14,-46,5,-52,-8],ink,1.6);
  polygon(c,'#dc6a25',[-51,-5,-29,0,13,3,47,-4,34,6,-29,12,-45,4]);
  line(c,'#69362f',2,-46,0,-24,6,20,6,43,1);
  line(c,'#094865',10,-49,-13,-31,-5,-16,-2,18,-2,44,-9,53,-14);
  line(c,gold,3,-55,-22,-37,-22,-32,-13,-15,-8,18,-8,43,-15,58,-24);
  line(c,'#ffe28d',1.5,-51,-8,-30,0,-18,3,20,3,43,-3,52,-8);
  for(let i=-4;i<=4;i++)oval(c,'#1c3347',i*10,-2-i*i*.39,2.8,2.8,gold,1.2);
  line(c,gold,2.2,-43,4,-31,12,18,12,35,7,46,0);
  polygon(c,gold,[50,-15,55,-24,51,-29,58,-28,63,-22,56,-12,51,-11],'#8c4928',1);
  oval(c,ink,58,-24,1.3);
  for(let i=0;i<3;i++)rect(c,'#ffe992',-52+i*5,-19,3,4)
}
function ship(c,t){
  const a=.975*sin(1.34*t+.41);
  architecture(c,'dock',91,142,47,shipBase);
  oval(c,'#153f5ba0',-35*sin(a),-6,33,6);
  c.save();c.translate(0,-122);c.rotate(a);c.translate(0,87);
  architecture(c,'vessel',66,92,18,hull);c.restore();
  architecture(c,'rig',91,130,48,shipFront);
  flag(c,-7,-123,t,'#fc493f')
}

// Tea party. Each porcelain cup spins about its own axle on a revolving platter.
function teaBase(c){
  roundBase(c,65);
  tier(c,0,-11,58,28,4,'#ffefd6','#ffb7b6','#f55f8c','#a2386a');
  ring(c,'#56c9be',0,-11,55,26,3);ring(c,'#df6594',0,-11,31,14,2);
  for(let i=0;i<18;i++)oval(c,white,58*cos(i*PI/17),-9+28*sin(i*PI/17),1.1);
}
function pot(c){
  tier(c,0,-25,18,9,14,'#f691ac','#75f6d9','#26bdaf','#186589');
  ring(c,gold,0,-18,18,9,2,0,PI);
  ring(c,ink,18,-43,10,12,7);ring(c,gold,18,-43,10,12,5);
  polygon(c,'#21bcaa',[-14,-37,-22,-40,-25,-51,-32,-55,-20,-55,-17,-47,-9,-46],ink);
  line(c,'#91f5db',2,-27,-52,-22,-52,-18,-45,-14,-44);
  oval(c,'#3a474f',-26,-55,6.7,2,gold,1);
  oval(c,grad(c,-17,-52,14,-26,'#e8ffdd','#7be7c1','#00b4ae','#047494'),0,-43,19,19,ink,1.4);
  ring(c,'#fff6ce',0,-47,18.3,8,3,0,PI);
  oval(c,'#ff879a',0,-41,7,7.5,gold,1.7);
  star(c,0,-41,5.5,white);
  oval(c,'#f7fff2',-12,-48,2,4);
  oval(c,'#f05c7b',0,-58,14,6,ink);ring(c,gold,0,-58,14,6,2,0,PI);
  oval(c,'#ffafaf',-2,-60,10,3.5);
  oval(c,gold,0,-65,4,4,'#964d43');oval(c,white,-1.5,-66,1.5);
}
function teacup(c,x,y,a,i){
  const [color,shade,light]=colors[i];
  c.save();c.translate(x,y);
  oval(c,'#77375854',1,0,16,6);oval(c,white,0,-2,15.6,6,shade,1.2);
  oval(c,color,0,-2,11.8,4.5);
  const handle=()=>{const x=12*cos(a),y=-11+4*sin(a);
    ring(c,shade,x,y,1+4*abs(cos(a)),4.4,3.4);
    ring(c,gold,x,y,1+4*abs(cos(a)),4.4,1.9)};
  if(sin(a)<0)handle();
  c.beginPath();c.moveTo(-13,-16);c.bezierCurveTo(-12,3,12,3,13,-16);c.closePath();
  c.fillStyle=grad(c,-13,-16,11,-10,color,light,color,shade);c.fill();c.strokeStyle=ink;c.lineWidth=1.2;c.stroke();
  oval(c,shade,0,-16,13,5,ink);
  oval(c,'#3d3446',0,-16,10.8,4);
  for(let j=0;j<2;j++){
    let p=a+PI*.5+PI*j; guest(c,6*cos(p),-16+sin(p)*2,i+j,colors[(i+j+3)%6][0])
  }
  ring(c,white,0,-16,12.4,5,2,0,PI);
  ring(c,gold,0,-14,12,4.7,1.3,0,PI);
  for(let j=0;j<6;j++){
    const p=a+j*1.047;
    if(sin(p)>.08)oval(c,white,9*cos(p),-11+4.5*sin(p),2*sin(p),1.7)
  }
  if(sin(a)>=0)handle();
  c.restore()
}
function cups(c,t){
  architecture(c,'plate',69,47,38,teaBase);
  const items=[];
  for(let i=0;i<6;i++){
    const a=t*.72+i*PI/3;items.push([i,40*cos(a),-12+19*sin(a)])
  }
  items.sort((a,b)=>a[2]-b[2]);
  for(let j=0;j<6;j++){
    if(j===3)architecture(c,'pot',35,71,0,pot);
    const [i,x,y]=items[j];teacup(c,x,y,i*.85+(i%2?1.7:-1.9)*t,i)
  }
  for(let i=0;i<3;i++){
    const u=(t*.7+i/3)%1;
    c.save();c.globalAlpha*=.8*(1-u);oval(c,white,-26+sin(9*u)*3,-59-u*18,2+u*3);c.restore()
  }
}

// Octopus. The radial arms breathe out of phase and the pods remain upright.
function lagoon(c){
  roundBase(c,87);
  tier(c,0,-11,80,39,5,'#41c9dc','#d6ffeb','#19afc3','#2a648d');
  oval(c,grad(c,-20,-48,0,28,'#1a80b0','#32bada','#8af6da'),0,-11,76,36);
  for(let i=0;i<20;i++){
    let a=i*PI/10,r=i%2?71:61;
    ring(c,'#e0fff6',r*cos(a),-11+r*.47*sin(a),i%2?3:5,i%2?1.4:2,1.1);
  }
  for(let i=0;i<15;i++){
    let a=i*PI/15,b=a+PI/15;
    q(c,'#f4fff7',2.5,79*cos(a),-10+38*sin(a),79*cos((a+b)/2),-1+38*sin((a+b)/2),79*cos(b),-10+38*sin(b));
  }
  tier(c,0,-26,24,12,15,'#1178a5','#ffcd44','#f7952e','#b54929');
  ring(c,white,0,-21,24,12,2,0,PI);
  tier(c,0,-57,16,8,31,'#a44770','#fa8295','#ef4c73','#a43165')
}
function captain(c){
  oval(c,grad(c,-17,-88,16,-50,'#ffb0a6','#fa5466','#e63765','#922965'),0,-74,24,25,ink,1.6);
  oval(c,'#ffb0a1',-14,-84,4,5);oval(c,'#ffe7ce',-15,-86,1.7);
  for(let s of [-1,1]){
    oval(c,'#fa9b8c',s*16,-68,3.6,2.3);
    oval(c,'#fff4d9',s*7.6,-73,6.5,8.2,'#8e2c53',1);
    oval(c,ink,s*7.6-1.2,-72,3.7,5.2);
    oval(c,white,s*7.6-2.5,-74.3,1.5);
  }
  q(c,'#702144',2,-5,-62,0,-56,5,-62);
  c.save();c.translate(2,-97);c.rotate(.18);
  polygon(c,'#d4e7e5',[-15,-9,-9,-15,7,-16,17,-8,12,4,-11,5],ink,1.3);
  polygon(c,white,[-13,-9,-9,-14,3,-15,10,-9,7,3,-11,4]);
  oval(c,ink,0,4,16,5);ring(c,gold,0,0,13,4,2,0,PI);
  oval(c,'#19577b',0,-1,6,6,ink);star(c,0,-1,5,gold);c.restore()
}
function tentacle(c,a){
  const {x,y,i}=a;
  const px=x*.48,py=y*.56-20;
  const tipX=x,tipY=y-8;
  const curve=(color,w,dy)=>{
    c.beginPath();c.moveTo(0,-56+dy);
    c.bezierCurveTo(px,-55+dy,px,py+16+dy,tipX,tipY+dy);
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  };
  curve('#582553',10,0);
  curve('#ffaf5b',8,.5);
  curve('#e73767',6.8,-1);
  curve('#ff968f',2,-3);
  for(const u of [.28,.46,.64,.82]){
    const v=1-u,k=u*u*u;
    oval(c,'#ffebaf',3*u*v*px+k*tipX,3*u*v*(-55*v+(py+16)*u)-56*v*v*v+k*tipY+2.7,1.6,1.25)
  }
  c.save();c.translate(x,y);
  architecture(c,'pod'+i,16,22,7,ctx=>pod(ctx,i));c.restore()
}
function pod(c,i){
  const [color,shade,light]=colors[[2,1,3,4,5,2,1,3][i]];
  oval(c,shade,0,-4,13.5,8.5,ink);
  oval(c,'#673154',0,-9,11,6,ink);
  guest(c,-4,-8,i,colors[(i+1)%6][0]);guest(c,4,-8,i+1,colors[(i+3)%6][0]);
  ring(c,white,0,-9,11,6,2,0,PI);
  oval(c,grad(c,-5,-4,4,4,light,color,shade),0,-1,12.5,5.6,ink);
  line(c,white,1.6,-8,-3,-4,-4,3,-4);
  for(let s of [-1,1])oval(c,'#143f5a',s*5,0,2.3,2.3,gold,.9);
  oval(c,shade,0,3,3,2)
}
function octopus(c,t){
  architecture(c,'lagoon',90,70,48,lagoon);
  const arms=[];
  for(let i=0;i<8;i++){
    const a=t*.86+i*PI/4+.31,h=.5+.5*sin(2.45*t+i*2.356+.74),r=70-7*h;
    const x=r*cos(a),z=r*.48*sin(a);
    oval(c,'#143e6e54',x+1,z-12,14,5);
    arms.push({x,y:z-20-39*h,z,i})
  }
  arms.sort((a,b)=>a.z-b.z);
  for(let j=0;j<8;j++){
    if(j===4){
      c.save();c.translate(0,-5+2*sin(t*2.45));c.rotate(sin(t)*.06);
      architecture(c,'captain',32,123,-45,captain);c.restore()
    }
    tentacle(c,arms[j])
  }
}

// Open-air dodgems. A cropped canopy leaves the driving arena visible.
function rally(c){
  const platform=(r,y,color,w=1.5)=>polygon(c,color,[-r,y,0,y-r/2,r,y,0,y+r/2],ink,w);
  platform(122,0,'#334873');
  polygon(c,'#48aec1',[-122,0,-122,-8,0,53,0,61],ink);
  polygon(c,'#246fa2',[0,53,122,-8,122,0,0,61],ink);
  platform(122,-8,'#ffb619');
  platform(112,-8,grad(c,-22,-58,12,41,'#465477','#6d90a6','#bcdde1'));
  for(let i=-4;i<=4;i++){
    let u=i*11;
    line(c,'#4d6c856b',1,u-55,-8+(u+55)/2,u+55,-8+(u-55)/2);
    line(c,'#4d6c856b',1,u-55,-8+(-u-55)/2,u+55,-8+(-u+55)/2)
  }
  ring(c,'#f3fff4aa',0,-8,40,20,2);ring(c,'#f3fff4aa',0,-8,35,17.5,1);
  for(let s of [-1,1]){
    polygon(c,'#114062',[0,-68,0,-99,s*107,-45.5,s*107,-14.5],ink,1.5);
    for(let i=0;i<14;i++){
      const x=s*i*7.5,y=-65+i*3.75;
      polygon(c,i%2?'#09b2c4':'#3b68a3',[x,y,x+7.5*s,y+3.75,x+7.5*s,y-26,x,y-29.75]);
    }
    beam(c,0,-67,s*108,-13,colors[0],5);
    for(let i=0;i<3;i++){
      let x=s*(i*51+7), y=-68+(i*51+7)/2;
      beam(c,x,y,x,y-48,colors[1],5);
      oval(c,'#ffd84a',x,y-48,4,4,ink)
    }
    line(c,ink,6,0,-105,s*109,-50.5);line(c,red,4,0,-105,s*109,-50.5);
    for(let i=0;i<12;i++){
      const x=s*9*i,y=-105+4.5*i;
      polygon(c,i%2?white:'#f13542',[x,y,x+9*s,y+4.5,x+20*s,y+20,x+11*s,y+15.5],ink,.6)
    }
    polygon(c,ink,[0,-91,s*110,-36,s*110,-24,0,-79]);
    for(let i=0;i<18;i++){
      let x=s*6*i,y=-90+i*3+(i%2?5.5:0);
      polygon(c,white,[x,y,x+6*s,y+3,x+6*s,y+8.5,x,y+5.5])
    }
    line(c,gold,2,0,-92,s*110,-37);
    line(c,'#61f9f4',1.4,0,-79,s*110,-24);
    line(c,white,1,s*11,-91,s*110,-42);
    for(let i=2;i<12;i++)oval(c,white,s*9*i,-94+4.5*i,1.6)
  }
  for(let side of [-1,1]){
    line(c,ink,3,side*12,-95,side*30,-121);
    polygon(c,red,[side*31,-122,side*48,-108,side*39,-108,side*42,-101,side*24,-113],ink,1.1)
  }
  oval(c,'#d2323b',0,-99,23,23,ink,2);ring(c,gold,0,-99,20,20,2.8);
  oval(c,'#253666',0,-99,16,16,ink);
  polygon(c,'#ffbe20',[0,-114,-12,-96,-3,-96,-8,-82,12,-103,2,-103,9,-114],white,1.3);
  line(c,white,1.4,0,-112,-8,-99,-2,-99)
}
function curb(c){
  for(let s of [-1,1]){
    line(c,ink,6,0,50,s*114,-7);
    line(c,red,4,0,50,s*114,-7);
    for(let i=0;i<8;i++){
      let x=i*14;
      line(c,white,3.6,x*s,50-x/2,(x+6)*s,47-x/2);
      oval(c,gold,(x+6)*s,53-x/2,1.5,1.35)
    }
    for(let [x,y] of [[115,-9],[15,41]]){
      beam(c,s*x,y,s*x,y-12,colors[1],4);
      oval(c,gold,s*x,y-13,3.6,3.6,ink);oval(c,white,s*x-1,y-14,1.5)
    }
  }
}
function buggy(c,{x,y,a,i}){
  c.save();c.translate(x,y);
  const [body,shade,shine]=colors[i%6],dx=cos(a),dy=sin(a),k=dx*5,h=dy*2.4;
  oval(c,'#30405b66',1,1,14,6.3);
  oval(c,ink,0,-2,13.5,7);
  oval(c,'#566b83',0,-3.8,13.5,6);
  oval(c,shade,0,-5,12.4,6.5,ink);
  oval(c,grad(c,-5,-10,5,-3,shine,body,shade),0,-6.5,12,6.2);
  line(c,ink,1.2,-2*k,-9-2*h,-2*k-dx*3,-25-2*h);
  oval(c,gold,-2*k-dx*3,-25-2*h,1.7,1.7,ink,.8);
  oval(c,ink,-k,-9-h,6.5,5,shade);
  guest(c,-k,-9-h,i,colors[(i+4)%6][0]);
  ring(c,white,-k,-9-h,7,4,1.1,0,PI);
  oval(c,body,k,-8+h,5.7,3,shade,.6);
  line(c,white,2,k-2,-9+h,k+1,-9+h);
  for(const side of [-1,1]){
    let u=a+side*.46;
    if(sin(u)>.03)oval(c,'#fffbaf',10*cos(u),-7+5*sin(u),1.8,1.65,ink,.6)
  }
  c.restore()
}
function bumper(c,t){
  architecture(c,'rally',126,127,64,rally);
  const cars=[];
  for(let i=0;i<7;i++){
    const a=i*TAU/7+t*.89+.036*sin(2*t+i),r=58+4*cos(t*2.1+i*3);
    cars.push({x:r*cos(a),y:-10+.5*r*sin(a),a:a+PI/2+.4*sin(3*t+i),i})
  }
  // Two players collide and rebound inside the outer ring.
  for(let i=0;i<2;i++){
    const a=.53*t+i*PI,r=13+14*abs(sin(1.45*t));
    cars.push({x:r*cos(a),y:-10+.5*r*sin(a),a:a+PI+.36*sin(t*3.5),i:i+7})
  }
  cars.sort((a,b)=>a.y-b.y);for(const car of cars)buggy(c,car);
  architecture(c,'curb',122,34,61,curb)
}
const attractions={ship,cups,bumper,octopus};
export function drawFlat(c,id,t,n=0){
  if(!Object.prototype.hasOwnProperty.call(attractions,id))return;
  c.save();c.lineCap='round';c.lineJoin='round';
  attractions[id](c,Number.isFinite(t)&&t!==0?t+(n%13)*.13:0);c.restore()
}
