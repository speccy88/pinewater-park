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
  rect(c,shirt,x-2,y-4,4,5);rect(c,skin[i%4],x-2,y-7,4,3.6);
  rect(c,hair[i%4],x-2.3,y-8,4.6,1.8);rect(c,hair[i%4],x-2.3,y-6.5,1.1,1.7);
}

function cabin(c,x,y,i) {
  const [color,shade,shine]=colors[i%6];
  line(c,ink,1.7,x,y-1,x,y+4);
  polygon(c,'#263049',[x-7,y+4,x+7,y+4,x+6,y+14,x+3,y+16,x-4,y+16,x-6,y+14]);
  rect(c,'#96d7e0',x-5.5,y+5,11,6);
  rect(c,'#448ba0',x+3,y+5,2.5,6);
  guest(c,x-2,y+13,i,'#405368');
  if(i%3!==0) guest(c,x+2,y+13,i+1,red);
  rect(c,white,x-6,y+4,1,7);rect(c,white,x+.25,y+4,1,7);
  rect(c,'#95bcbf',x+5,y+4,1,7);
  polygon(c,shade,[x-6,y+10,x+6,y+10,x+5,y+14,x+2,y+15.5,x-3,y+15.5,x-5,y+14]);
  polygon(c,color,[x-6,y+10,x+3,y+10,x+2,y+14,x-4,y+14]);
  rect(c,shine,x-6,y+10,8,1);rect(c,white,x-3,y+12,3,1);
  polygon(c,shade,[x-8,y+5,x-5,y+1.5,x+4,y+1.5,x+8,y+5,x+6,y+6,x-6,y+6],ink,.85);
  polygon(c,color,[x-7,y+4.5,x-4,y+1.5,x+3,y+1.5,x+4,y+4.5]);
  line(c,shine,1.1,x-6,y+4,x-4,y+2,x+1,y+2);
}
function wheel(c,t) {
  // The two rim planes have a small horizontal and vertical offset in projection.
  const count=16, angle=t*.23, step=TAU/count;
  const points=[];
  for(let i=0;i<count;i++){
    const a=i*step+angle;
    points.push([69*cos(a),-99+76*sin(a)+14*cos(a)]);
  }
  const links=(ofs,colour,width,k=1)=>{
    c.beginPath();
    for(let i=0;i<=count;i++) {
      let [x,y]=points[i%count];
      x=x*k+ofs; y=(y+99)*k-99-ofs*1.18;
      if(!i)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.closePath();c.strokeStyle=colour;c.lineWidth=width;c.stroke();
  };
  function trestle(x,y,front){
    for(const side of [-1,1]) {
      const fx=x+side*41, fy=-8+y+side*9;
      line(c,ink,9,fx,fy,x,y-99);
      line(c,front?'#2985a8':'#29587c',7,fx,fy,x,y-99);
      line(c,front?'#dafafa':'#77aebe',3.6,fx-1,fy,x-1,y-99);
      line(c,front?white:'#a4dae1',1.2,fx-2.7,fy,x-2.7,y-99);
      polygon(c,'#315b79',[fx-8,fy-1,fx-4,fy-7,fx+4,fy-6,fx+8,fy+2,fx,fy+5],ink);
      line(c,'#89dde0',2,fx-6,fy-2,fx-3,fy-6,fx+3,fy-5);
    }
  }
  roundBase(c,61);
  rail(c,57,-5,PI,TAU,18);
  oval(c,'#ae724c',0,-6,42,12);
  trestle(9,-10,false);
  links(4,'#813441',5);
  links(4,'#ec613c',2.5);
  links(4,'#863745',1.5,.82);
  for(let i=0;i<count;i++){
    let [x,y]=points[i], [nx,ny]=points[(i+1)%count];
    line(c,'#8a3743',2,x+4,y-4.7,x-4,y+4.7,nx+4,ny-4.7);
    line(c,'#416679',2.3,x+4,y-4.7,4,-103.7);
    line(c,'#d3f1ee',1,x+3.6,y-4.7,3.6,-103.7);
  }
  for(let i=0;i<count;i++){
    let [x,y]=points[i],[nx,ny]=points[(i+1)%count];
    let a=x-4,b=y+4.7,ox=-4+.82*(x+nx)/2,oy=-94.3+.82*((y+ny)/2+99);
    line(c,'#804254',2,a,b,ox,oy,nx-4,ny+4.7);
    line(c,'#ffe1ab',1,a-.45,b-.5,ox-.45,oy-.5,nx-4.45,ny+4.2);
    line(c,'#37637d',3.6,a,b,-4,-94.3);
    line(c,'#fffbe8',2.2,a-.4,b-.5,-4.4,-94.8);
  }
  links(-4,'#863344',3.2,.81);
  links(-4,'#ffb438',1.4,.81);
  links(-4,'#762738',5.6);
  links(-4,'#fb3f36',3.8);
  links(-4,'#ff9965',1,.982);
  links(-4,'#db4937',2.2,.36);
  for(let i=0;i<count;i++){
    const [x,y]=points[i];
    oval(c,i%2?'#fffbdf':'#ffb835',x*.81-4,-94.3+(y+99)*.81,1.8);
    oval(c,white,x-4,y+4.7,1.6);
    if(y<-75) cabin(c,x,y,i);
  }
  trestle(-9,10,true);
  oval(c,ink,-7,-92,17,17.7);oval(c,red,-9,-91,15.6,16.8);
  oval(c,gold,-9,-91,13,14);oval(c,'#d93f31',-9,-91,10.6,11.5);
  star(c,-9,-91,9.3,white,'#b3332d');
  for(let i=0;i<count;i++){
    const [x,y]=points[i];if(y>=-75)cabin(c,x,y,i);
  }
  rail(c,57,-5,0,1.18,6);rail(c,57,-5,1.97,PI,6);
}

function pony(c,x,y,flip,i) {
  c.save();c.translate(x,y);c.scale(flip,1);
  const coat=['#fff3cb','#eb8b47','#ffe5bd','#f9f6ed'][i%4];
  const mane=['#ec793a','#752d29','#9a504b','#4480ab'][i%4];
  line(c,'#905139',2,-3,1,-6,4,-8,4);line(c,'#905139',2,3,1,5,3,7,3);
  line(c,coat,2.1,-2.5,1,-3,5,-6,6);line(c,coat,2.1,2.5,1,6,0,7,2);
  polygon(c,mane,[-4,-2,-8,-2,-10,1,-8,4,-8,1,-5,0],'#70302d',.6);
  polygon(c,coat,[-6,-1,-4,-3,2,-3,3,-7,5,-9,6,-7,9,-5,8,-3,6,-4,5,0,3,2,-4,2], '#7b4136',.8);
  polygon(c,mane,[1,-3,2,-7,4,-8,3,-4,4,-2]);
  rect(c,ink,6,-6,1,1);
  rect(c,i%2?blue:red,-3.5,-3.4,5,3.3);
  rect(c,gold,-3.5,-.5,5,1);
  if(i%3!==0) {
    guest(c,-1,-3,i,i%2?red:blue);
    line(c,ink,1.7,-1,-3,1,-2,1,.5);
  }
  c.restore();
}
function canopy(c,y,r,height,theta,segments,swatches) {
  // Curved cloth segments, bright seam piping and scalloped edges.
  const depth=r*.4;
  oval(c,'#8e3030',0,y,r,depth,ink,1.5);
  const edge=a=>[r*cos(a),y+depth*sin(a)];
  const dt=TAU/segments;
  let panels=[];
  for(let i=0;i<segments;i++){
    const a=theta+i*dt;
    panels.push({a,i,depth:sin(a+dt/2)});
  }
  panels.sort((p,q)=>p.depth-q.depth);
  for(const panel of panels) {
    const {a,i,depth:d}=panel;
    const [x1,y1]=edge(a),[x2,y2]=edge(a+dt);
    const xm=(x1+x2)/2,ym=(y1+y2)/2;
    const [main,dark,light]=swatches[i%swatches.length];
    const base=xm/r>.52?dark:xm/r<-.25?light:main;
    c.beginPath();c.moveTo(0,y-height);
    c.quadraticCurveTo(x1*.35,y-height*.28+(y1-y)*.49,x1,y1);
    c.quadraticCurveTo(xm,ym+2,x2,y2);
    c.quadraticCurveTo(x2*.35,y-height*.28+(y2-y)*.49,0,y-height);
    c.closePath();c.fillStyle=base;c.fill();c.strokeStyle=base;c.lineWidth=1;c.stroke();
    if(d>-.08){
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x1,y1+5);
      c.quadraticCurveTo(xm,ym+13,x2,y2+5);c.lineTo(x2,y2);c.closePath();
      c.fillStyle=dark;c.fill();c.strokeStyle='#773a36';c.lineWidth=.8;c.stroke();
      line(c,gold,1.8,x1,y1,x2,y2);
      oval(c,white,xm,ym+3.5,1.25);
      line(c,'#ffe39c',.8,x1,y1+1,x1,y1+5);
    }
  }
  tier(c,0,y-height,r*.17,r*.081,3,'#ffdd64','#f5af21','#cc7328','#934229','#9b4923');
  oval(c,gold,0,y-height-3,3.5,4,'#a6472b',.8);oval(c,white,-1.3,y-height-4,1.3);
}
function carousel(c,t) {
  roundBase(c,63);
  tier(c,0,-11,55,26,6,'#ffbc53','#c63934','#e66234','#8f3d2c');
  ring(c,'#ffe473',0,-9,55,26,1.2,0,PI);
  for(let i=0;i<17;i++) {
    const a=PI*(i+.5)/17;
    oval(c,white,54*cos(a),-7+26*sin(a),1.2);
  }
  ring(c,'#d98334',0,-11,37,17,2);
  ring(c,'#ffde87',0,-11,40,19,2);
  const angle=t*.55;
  const horses=[];
  for(let i=0;i<10;i++){
    let a=angle+i*TAU/10;
    horses.push({i,a,x:42*cos(a),z:19.5*sin(a)});
  }
  horses.sort((a,b)=>a.z-b.z);
  for(let j=0;j<10;j++){
    if(j===5){
      tier(c,0,-50,15,7,39,'#ffbc3e','#f79530','#dc5032','#9b3332');
      for(let i=0;i<7;i++){
        let a=angle+i*TAU/7;
        if(sin(a)<0)continue;
        let x=cos(a)*14;
        oval(c,'#fff2c5',x,-32+sin(a)*7,4,12,'#a23c2c',1.3);
        oval(c,'#4db9c2',x,-32+sin(a)*7,2.8,9);
        oval(c,'#cafafa',x-1,-35+sin(a)*7,1,4);
      }
      tier(c,0,-16,18,8,5,'#ffb72a','#ffed65','#cd7521','#a33f2b');
    }
    const {i,a,x,z}=horses[j];
    line(c,'#874530',2.6,x,-11+z,x,-60+z);
    line(c,'#ffed6e',1.3,x-.5,-11+z,x-.5,-60+z);
    oval(c,'#95502666',x,-11+z,9,2.2);
    pony(c,x,-23+z+3.2*sin(t*3+i*2),sin(a)>0?-1:1,i);
  }
  canopy(c,-61,61,29,angle,20,[['#f23831','#b72c32','#ff5741'],['#fff6cd','#edc883','#fffce4']]);
  flag(c,0,-94,t,red);
}

function tower(c,t) {
  roundBase(c,54);
  const u=(t%11)/11;
  let f;
  if(u<.53) f=.5-.5*cos(PI*u/.53);
  else if(u<.64) f=1;
  else if(u<.75) f=1-((u-.64)/.11)**2;
  else f=.24*abs(sin((u-.75)*PI*2/.25))*((1-u)/.25)**2;
  const y=-22-111*f;
  rail(c,49,-6,PI,TAU,18);
  tier(c,0,-10,33,15,4,'#f1a23f','#b26334','#8f4635','#613443');
  const seats=front=>{
    for(let i=0;i<12;i++){
      const a=(i+.5)*TAU/12;
      if((sin(a)>0)!==front)continue;
      const x=cos(a)*26,sy=y+sin(a)*11;
      rect(c,ink,x-5,sy-11,10,14);rect(c,red,x-4,sy-10,8,11);
      rect(c,'#ff9658',x-3,sy-10,6,1.5);
      guest(c,x,sy-1,i,colors[(i+1)%6][0]);
      line(c,ink,1.8,x-2,sy,x-2.7,sy+4,x-3.5,sy+4);
      line(c,ink,1.8,x+2,sy,x+2.7,sy+4,x+3.5,sy+4);
      line(c,ink,2,x-3,sy-7,x-3,sy-3,x+3,sy-3,x+3,sy-7);
      line(c,gold,1.5,x-4,sy-3.5,x+4,sy-3.5);
    }
  };
  tier(c,0,y-3,22,10,6,'#ae343b','#f89324','#ec4a31','#872b35');
  seats(false);
  polygon(c,'#006f8f',[-12,-162,0,-168,12,-162,12,-10,0,-4,-12,-10],ink,1.6);
  polygon(c,'#179fbc',[-12,-162,0,-156,0,-4,-12,-10]);
  for(let i=0;i<10;i++) {
    let b=-11-i*15;
    for(const s of [-1,1]){
      line(c,blue,2.7,s*11,b+2,s*1,b-8.5,s*11,b-13);
      line(c,s<0?'#87f7f4':'#58bdd5',1.6,s*11,b+1,s*1,b-9.5,s*11,b-14);
    }
  }
  for(const k of [-12,0,12]){
    const dy=k===0?6:0;
    line(c,ink,3.8,k,-162+dy,k,-10+dy);
    line(c,k>0?'#68c7d4':white,2.2,k-.4,-162+dy,k-.4,-10+dy);
  }
  tier(c,0,y-9,18,8,6,'#ffc33b','#fff187','#ff9127','#ac3c2a');
  tier(c,0,y-4,23,10,5,'#fd9027','#ffcf36','#eb4a2d','#b52931');
  seats(true);
  tier(c,0,-162,19,9,9,red,'#f1653a','#cc2b32','#922537');
  ring(c,'#fff491',0,-157,19,9,2.2,0,PI);
  for(let i=0;i<11;i++){
    const a=i*PI/10;
    oval(c,(Math.floor(t*4)+i)%3===0?'#ff9228':white,18*cos(a),-154+9*sin(a),1.25);
  }
  polygon(c,'#eb3d3d',[-19,-162,0,-180,19,-162,12,-156,0,-153,-12,-156],ink,1);
  polygon(c,'#ff8a43',[-19,-162,0,-180,-10,-156]);
  polygon(c,'#ffe27e',[-10,-156,0,-180,0,-153]);
  polygon(c,'#bd3036',[10,-156,0,-180,19,-162]);
  oval(c,'#d23134',0,-157,9,9,'#ffcd43',2);star(c,0,-157,7,white);
  line(c,ink,2,0,-179,0,-191);
  oval(c,gold,0,-181,3.4);oval(c,cos(t*5)>0?white:red,0,-190,2.5,2.5,'#a43232');
  rail(c,49,-6,0,1.08,5);rail(c,49,-6,2.06,PI,5);
}
function swing(c,t) {
  roundBase(c,61);
  tier(c,0,-10,23,11,4,'#f2aa47','#ffcd5b','#cb562e','#82362e');
  const chains=[],theta=t*1.03,head=-77+4*sin(t*.8);
  for(let i=0;i<12;i++){
    const a=theta+i*TAU/12;
    // The suspended seats trail the spinning hub.
    const r=63+2.5*cos(a*2+t*.9);
    chains.push({i,a,x:r*cos(a-.18),z:r*.5*sin(a-.18),b:head+39+1.5*sin(3*a)});
  }
  chains.sort((a,b)=>a.z-b.z);
  for(let j=0;j<12;j++){
    if(j===6){
      tier(c,0,-81,11,5,71,'#c74633','#fff097','#ff9933','#b33934');
      for(let i=0;i<6;i++){
        const b=-18-i*11;
        polygon(c,i%2?'#08a8bd':'#ed4b3e',[-11,b-7,0,b-2,11,b-7,11,b-1,0,b+5,-11,b-1], '#a35531',.6);
      }
      line(c,'#fffdd3',1.8,-7,-75,-7,-15);
      tier(c,0,-21,14,7,10,'#ffe274','#02bcbc','#008d9c','#266887');
      ring(c,gold,0,-16,14,7,2,0,PI);
    }
    const {i,a,x,z,b}=chains[j],y=b+z;
    for(let s of [-1,1]) {
      line(c,ink,1.6,39*cos(a)+4*s,head+16*sin(a),x+4*s,y);
      line(c,'#dce7d9',.8,39*cos(a)+4*s-.45,head+16*sin(a),x+4*s-.45,y);
    }
    const [color,shade,shine]=colors[(i+2)%6];
    line(c,ink,1.7,x-1,y+2,x-3,y+6,x-5,y+5);line(c,ink,1.7,x+2,y+2,x+1,y+7,x-1,y+6);
    polygon(c,shade,[x-6,y-5,x+5,y-5,x+5,y+2,x+2,y+3,x-5,y+2],ink,1);
    guest(c,x,y,i,i%2?blue:gold);
    rect(c,color,x-5,y-2,10,4);rect(c,shine,x-5,y-2,10,1.2);
    rect(c,white,x-1,y,2,1.2);
  }
  canopy(c,head,45,21,theta,18,[['#18bfc1','#06788d','#53e1d4'],['#ffe05e','#f18a21','#fff698'],['#fa5c39','#c52941','#ff9778']]);
  flag(c,0,head-24,t,red);
}
const attractions={wheel,carousel,tower,swing};
export function drawRide(ctx,kind,t,variant=0){
  if(!Object.prototype.hasOwnProperty.call(attractions,kind)) return;
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  attractions[kind](ctx,(Number.isFinite(t)?t:0)+(Number.isFinite(variant)?variant*.85:0));
  ctx.restore();
}
