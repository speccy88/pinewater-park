// SPDX-License-Identifier: GPL-3.0-only
// Pinewater Park. Custom layout station and passenger cars.
const ink='#283748',deep='#18334c',gold='#f7af29',shine='#ffef95',white='#fff7d9';
const palettes=new Map();
function palette(color){
 if(!color)color='#ec4848';
 if(!palettes.has(color)){
  const n=parseInt(color.substring(1),16);
  const tint=(a,b,d,t)=>'rgb('+[a,b,d].map((v,i)=>Math.round(((n>>((2-i)*8))&255)*(1-t)+v*t)).join(',')+')';
  palettes.set(color,{base:color,light:tint(255,241,207,.43),rich:tint(68,19,67,.33),dark:tint(28,29,57,.56)});
 }
 return palettes.get(color)
}
function path(c,points){
 c.beginPath();c.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
}
function stroke(c,color,width){
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function line(c,color,w,...points){
 path(c,points);stroke(c,color,w)
}
function poly(c,color,points,border=ink,w=.65){
 path(c,points);c.closePath();c.fillStyle=color;c.fill();
 if(border)stroke(c,border,w)
}
function dot(c,p,r,color,border,w=.55,ratio=1){
 c.beginPath();c.ellipse(p[0],p[1],r,r*ratio,0,0,Math.PI*2);c.fillStyle=color;c.fill();
 if(border)stroke(c,border,w)
}
function star(c,pos,r){
 const points=[];
 for(let i=0;i<10;i++){
  const k=i%2?r*.48:r,a=Math.PI*i/5;
  points.push([pos[0]+k*Math.sin(a),pos[1]-k*Math.cos(a)])
 }
 poly(c,shine,points,'#943f13',.42)
}

// The car passes between the two layers. The local u axis always points
// toward the near end of the station and v toward the visible platform.
export function drawStation(c,dir,color,front,t=0){
 const {base,light,rich,dark}=palette(color);
 const sign=dir%2?-1:1,forward=dir<2?1:-1;
 const p=(u,v,h)=>[sign*(u-v),(u+v)*.5-h];
 c.save();c.lineCap='round';c.lineJoin='round';
 const post=(u,v)=>{
  const shaft=(z1,z2,w,col,dx=0)=>line(c,col,w,p(u+dx,v,z1),p(u+dx,v,z2));
  shaft(8,33,3.2,ink);shaft(8,33,2.1,'#427e8c');shaft(9,32,.75,'#b4f4e7',-.68);
  for(const h of [10,29.5]){
   shaft(h,h+1.6,4.4,deep);shaft(h,h+1.6,3.2,gold);shaft(h+.7,h+1.6,1.2,shine,-.8)
  }
  for(const dh of [-1,1]){
   const q=p(u-Math.sign(u)*5.8,v,32);
   line(c,dh<0?deep:gold,dh<0?2.3:1,p(u,v,25),q)
  }
 };
 const slab=(u1,u2,v1,v2,low,high,top,face,side)=>{
  poly(c,face,[p(u1,v2,low),p(u2,v2,low),p(u2,v2,high),p(u1,v2,high)]);
  poly(c,side,[p(u2,v1,low),p(u2,v2,low),p(u2,v2,high),p(u2,v1,high)]);
  poly(c,top,[p(u1,v1,high),p(u2,v1,high),p(u2,v2,high),p(u1,v2,high)]);
 };
 if(!front){
  dot(c,[0,2],31,'#263e4463',null,0,.47);
  slab(-15.5,15.5,-15.5,15.5,0,3,'#9c8d7b','#9e7562','#785447');
  slab(-15.5,15.5,-15.6,-5.7,3,8,'#dedcc5','#827077','#b37e54');
  slab(-15.5,15.5,5.7,15.6,3,8,'#fff0c5','#d19262','#b57850');
  for(const s of [-1,1]){
   for(let j=-12;j<15;j+=4)line(c,'#b69066',.48,p(j,s*6,8),p(j,s*15,8));
   line(c,gold,1.5,p(-15,s*6.6,8),p(15,s*6.6,8));
   for(let j=-13;j<16;j+=5)line(c,'#774b38',1,p(j,s*6.2,8),p(j+1.3,s*7,8));
  }
  for(let j=-13;j<=13;j+=6.5)line(c,ink,1,p(j,-14,8),p(j,-14,14));
  line(c,deep,1.65,p(-13,-14,14),p(13,-14,14));
  line(c,shine,.75,p(-13,-14,14.5),p(13,-14,14.5));
  post(-12.7,-13);post(12.7,-13);
  // Dispatch light at the leading edge.
  const end=forward*9.5;
  line(c,deep,1.1,p(end,-10,8),p(end,-10,18));
  line(c,ink,3.8,p(end,-10,16),p(end,-10,20));
  dot(c,p(end,-10,16.4),1.18,'#5bffc1');dot(c,p(end,-10,19.6),1.03,'#ed6554');
  c.restore();return
 }
 // Stairs, brass railings and direction indicators.
 for(let i=3;i>=0;i--)slab(-4.2,4.2,10+i*1.9,12+i*1.9,0,8-i*2,white,'#d6a472','#b78359');
 for(const side of [-1,1]){
  for(let u=5;u<=13;u+=4)line(c,deep,1.1,p(side*u,14,8),p(side*u,14,14));
  line(c,ink,1.8,p(side*5,14,14),p(side*13,14,14));
  line(c,gold,.95,p(side*5,14,14.5),p(side*13,14,14.5));
  line(c,deep,1.05,p(side*5,14,13.8),p(side*5,18,8),p(side*5,18,2));
  line(c,shine,.45,p(side*5,14,14.4),p(side*5,18,8.6));
  post(side*12.7,13);
 }
 // Pitched enamel roof, deep eaves and gilded ribs.
 const b=16.5,v=16.5,ridge=44,eave=33;
 poly(c,dark,[p(-b,v,eave-3.2),p(b,v,eave-3.2),p(b,v,eave),p(-b,v,eave)]);
 poly(c,rich,[p(b,-v,eave-3.2),p(b,v,eave-3.2),p(b,v,eave),p(b,0,ridge),p(b,-v,eave)]);
 line(c,shine,.85,p(-b,v,eave-3),p(b,v,eave-3),p(b,-v,eave-3));
 for(let i=0;i<8;i++){
  dot(c,p(-14+i*4,v,eave-1.45),.81,i%2?gold:white);
  dot(c,p(b,-14+i*4,eave-1.45),.81,i%2?white:gold)
 }
 for(const side of [-1,1]){
  const r=(u,x)=>p(u,side*x*v,ridge-(ridge-eave)*x);
  poly(c,side>0?base:rich,[r(-b,0),r(b,0),r(b,1),r(-b,1)],ink,1);
  for(let j=0;j<6;j++){
   const x=-b+5.5*j;
   if(j%2===0)poly(c,side>0?light:base,[r(x,0),r(x+5.5,0),r(x+5.5,1),r(x,1)],null);
   line(c,side>0?rich:dark,.6,r(x,0),r(x,1));
   line(c,'#fff5c89c',.65,r(x+.8,.06),r(x+.8,.95))
  }
  line(c,ink,2.1,r(-b,1),r(b,1),r(b,0));
  line(c,gold,1.15,r(-b,1),r(b,1),r(b,0));
  line(c,shine,.55,r(-b,.95),r(b,.95),r(b,.02))
 }
 line(c,ink,2.5,p(-b,0,ridge),p(b,0,ridge));
 line(c,gold,1.45,p(-b,0,ridge),p(b,0,ridge));
 line(c,shine,.7,p(-b,0,ridge+.5),p(b,0,ridge+.5));
 // Star and brass arrow show the station end and travel direction.
 const hub=p(b,0,35.7);
 dot(c,hub,5.5,gold,ink,.85);dot(c,hub,4.2,deep,white,.5);
 star(c,hub,3.5);
 const arrow=(u,h)=>p(u*forward,v,h+31.4);
 poly(c,deep,[arrow(-6,2),arrow(6,2),arrow(6,-2),arrow(-6,-2)],gold,.75);
 for(const u of [-2,1])line(c,white,1,arrow(u-1,1.2),arrow(u+1,0),arrow(u-1,-1.2));
 const [x,y]=p(-7,0,ridge);
 line(c,ink,1.9,[x,y],[x,y-14]);line(c,shine,.85,[x-.25,y],[x-.25,y-14]);
 const wave=Math.sin(t*4)*.8,f=forward*sign;
 poly(c,base,[[x,y-13],[x+5*f,y-13+wave],[x+12*f,y-11+wave],[x+9*f,y-8.5],[x+11*f,y-6+wave],[x+4*f,y-7+wave],[x,y-6]],ink,.7);
 line(c,shine,.85,[x+.6*f,y-12],[x+5*f,y-12+wave],[x+10*f,y-10.8+wave]);
 dot(c,[x,y-14],1.45,gold,ink,.6);
 c.restore()
}

// Tangent, right and up in world space. On a vertical loop the axis is
// the horizontal launch direction, even while the car is upside down.
export function drawCar(c,dx,dy,dz,color,lead,full,axis,bank=0){
 const {base,light,rich,dark}=palette(color);
 const norm=Math.hypot(dx,dy,dz)||1;
 dx/=norm;dy/=norm;dz/=norm;
 let ax=axis?.[0]??dx,ay=axis?.[1]??dy;
 const run=Math.hypot(ax,ay);
 if(run){ax/=run;ay/=run}else{ax=1;ay=0}
 const rise=ax*dx+ay*dy;
 const F=[dx,dy,dz],B=[-ay,ax,0],H=[-dz*ax,-dz*ay,rise];
 if(bank){
  const sin=Math.sin(bank),cos=Math.cos(bank);
  for(let i=0;i<3;i++){
   const b=B[i],h=H[i]; B[i]=b*cos+h*sin;H[i]=h*cos-b*sin
  }
 }
 const proj=([x,y,z])=>[x-y,(x+y)*.5-z,x+y+z];
 const [fx,fy,fd]=proj(F),[bx,by,bd]=proj(B),[hx,hy,hd]=proj(H);
 const p=(s,v,h)=>[fx*s+bx*v+hx*h,fy*s+by*v+hy*h];
 const near=bd>0?1:-1,end=fd>0?1:-1;
 const rear=-5.8,nose=lead?6.3:5.7,cap=lead?3:4.5;
 c.save();c.lineJoin='round';c.lineCap='round';
 function wheels(side){
  for(const s of [-3.8,3.8]){
   const q=p(s,side*4.3,.66);
   dot(c,q,1.38,deep,ink,.33);
   dot(c,q,.62,'#e7c66e');
  }
 }
 function seats(){
  // Paired moulded buckets, lap bar and harnesses.
  for(const i of [-near,near]){
   const v=i*2.42;
   const back=(h,col,size)=>line(c,col,size,p(-3.6,v,5),p(-3.6,v,h));
   back(8.55,ink,4.8);
   back(8.4,'#2f516c',3.85);
   if(!full)continue;
   const head=p(-.65,v,10.5),skin=i>0?'#f7bc85':'#cd845a';
   line(c,ink,3.86,p(-.7,v,5),p(-.7,v,8.5));
   line(c,i>0?'#34cdcc':'#ffb435',3.1,p(-.7,v,5),p(-.7,v,8.45));
   dot(c,head,2.09,skin,ink,.46);
   const hair=i>0?'#743c25':'#302e43';
   line(c,hair,2.4,p(-1.65,v,10.9),p(-.63,v,11.67));
   dot(c,p(-.44,v,11.6),1.23,hair);
   if(fd>-.5){
    dot(c,p(.84,v+near*.45,10.45),.32,ink);
    line(c,skin,1.1,p(.22,v+near,8.2),p(2.4,v+near,6.2))
   }
  }
  line(c,ink,1.3,p(2.45,-4.35,5.7),p(2.45,-3.9,7),p(2.45,3.9,7),p(2.45,4.35,5.7));
  line(c,gold,.68,p(2.45,-3.9,7.15),p(2.45,3.9,7.15));
 }
 function body(){
  // Project each visible side panel independently so the car stays solid on
  // vertical climbs, inversions and shallow turns viewed along the tangent.
  const outline=[[rear,-4.6],[nose-1.7,-5],[nose,-cap],[nose,cap],[nose-1.7,5],[rear,4.6]];
  const low=outline.map(([s,v])=>p(s*.89,v*.85,1.55));
  const top=outline.map(([s,v])=>p(s,v,5.8));
  if(hd>=0){
   poly(c,light,top,ink,.7);
   poly(c,deep,[p(-4.9,-4.2,5.9),p(2.5,-4.2,5.9),p(2.5,4.2,5.9),p(-4.9,4.2,5.9)],null);
   line(c,white,.75,p(3.35,-4.45,6),p(3.35,4.45,6));
  }
  for(let j=0;j<6;j++){
   const k=(j+1)%6;
   const tx=outline[k][0]-outline[j][0],ty=outline[k][1]-outline[j][1];
   if(ty*fd-tx*bd<-.001)continue;
   const face=j===0||j===4?(j===0?rich:base):j===5?dark:j===2?base:rich;
   poly(c,face,[low[j],low[k],top[k],top[j]],ink,.57);
   line(c,light,.6,top[j],top[k]);
  }
  if(Math.abs(bd)>.12){
   line(c,shine,.95,p(-4.85,near*4.4,3.3),p(1.5,near*4.72,3.3),p(3.65,near*4.86,4.9));
   dot(c,p(-2.8,near*4.54,3.3),1.25,gold,ink,.42);
   dot(c,p(-2.8,near*4.54,3.3),.66,white);
  }
  if(lead&&end>0){
   for(const v of [-1.7,1.7])dot(c,p(nose*.97,v,3.96),.9,white,deep,.4);
   line(c,deep,1.2,p(nose*.92,-2.4,2.35),p(nose*.92,2.4,2.35));
  }
  if(hd<0){
   poly(c,deep,low,ink,.56);
   line(c,'#8796a0',1,p(-3.7,0,1.4),p(3.7,0,1.4))
  }
 }
 if(hd<0)seats();
 wheels(-near);body();wheels(near);
 if(hd>=0)seats();
 c.restore()
}
