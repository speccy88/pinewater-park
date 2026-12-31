// SPDX-License-Identifier: GPL-3.0-only
// Original Pinewater Park attractions. Origin at the centre of the ground plane.
const {sin,cos,PI,abs}=Math, tau=2*PI;
const ink='#2c2946', milk='#fff7cf', gold='#ffbc26', cherry='#ed3852', sea='#009ca5';
const colors=[cherry,sea,'#ff9821','#8440ac','#3989db','#3cbe75'];
const skins=['#ffd195','#cc8155','#fbad77','#ffe3a0','#995544'];
function paint(c,f,s,w=1){
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
}
function poly(c,f,p,s=ink,w=1){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();paint(c,f,s,w);
}
function line(c,s,w,...p){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 paint(c,null,s,w);
}
function oval(c,f,x,y,r,h=r,s=null,w=1){
 c.beginPath();c.ellipse(x,y,r,h,0,0,tau);paint(c,f,s,w)
}
function arc(c,s,w,x,y,rx,ry,a=0,b=PI){
 c.beginPath();c.ellipse(x,y,rx,ry,0,a,b);paint(c,null,s,w)
}
function box(c,f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)}
function star(c,x,y,r,a=0,f=gold,s=ink){
 let p=[];for(let i=0;i<10;i++){let q=r*(i%2?.46:1),b=a+PI*i/5;p.push(x+q*sin(b),y-q*cos(b))}
 poly(c,f,p,s,.85);
}
function arch(c,x,y,r,h,f,s=ink,w=1){
 c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r,y-h+r);
 c.arc(x,y-h+r,r,PI,tau);c.lineTo(x+r,y);c.closePath();paint(c,f,s,w)
}
function deck(c,r,col){
 oval(c,'#37403448',3,2,r+2,r*.5);
 oval(c,'#477888',0,1,r,r*.5,ink,1.4);
 box(c,'#75b7bf',-r,-5,2*r,6);
 arc(c,'#c5f5ec',3,0,-1,r-1,r*.5,1.55,PI);
 oval(c,col,0,-5,r,r*.5,ink,1.25);
 arc(c,milk,1.2,0,-5,r-1,r*.5-1,0,tau)
 arc(c,'#926049',1,0,-5,r-6,r*.5-3,0,tau);
}
function lamp(c,x,y,t,i){
 oval(c,cos(t*4+i*1.6)>.38?'#fffec6':'#ffb432',x,y,1.72,1.72,'#95492b',.48)
}
function ghost(c,x,y,s,t){
 c.save();c.translate(x,y);c.scale(s,abs(s));c.globalAlpha*=.94;
 oval(c,'#b7fffc4f',0,0,13,15);
 const u=sin(t*5)*2;
 c.beginPath();c.moveTo(-6,2);c.bezierCurveTo(-8,-11,6,-12,7,-1);
 c.quadraticCurveTo(8,4,12+u,6);c.quadraticCurveTo(9,9,5,7);
 c.quadraticCurveTo(3,12,0,8);c.quadraticCurveTo(-3,11,-6,7);
 c.quadraticCurveTo(-7,2,-10,3);c.quadraticCurveTo(-10,-2,-6,2);
 paint(c,'#bdffff','#372569',1);
 oval(c,'#fffef0',0,-1,5.8,6.8);
 oval(c,ink,-3,-2,1.15,2.1);oval(c,ink,1,-2,1.15,2.1);oval(c,'#46336c',-1,3,1.15,1.65);
 c.restore()
}
// Cache static masonry and cloth at 3x resolution. The same art is reused
// at any park scale, leaving only lights, flags and moving characters to draw.
const scenery=new Map();
function backdrop(c,paintStill,w,h,b){
 if(typeof document==='undefined'){paintStill(c,0);return}
 if(!scenery.has(paintStill)){
  const surface=document.createElement('canvas');
  surface.width=6*w;surface.height=(h+b)*3;
  const g=surface.getContext('2d');
  g.scale(3,3);g.translate(w,h);g.lineCap=g.lineJoin='round';
  paintStill(g,0);scenery.set(paintStill,surface)
 }
 c.drawImage(scenery.get(paintStill),-w,-h,2*w,h+b)
}
function manor(c,t){
 deck(c,65,'#736a87');
 oval(c,'#372745',0,-3,58,25);
 function window(x,y,i){
  arch(c,x,y,5,18,'#362141',ink,1.2);
  arch(c,x,y-2,3.6,14,cos(i+2*t)>.8?'#ffa020':'#ffed84',null);
  line(c,'#663a49',1.2,x-4,y-9,x+4,y-9);line(c,'#663a49',1.3,x,y-2,x,y-15);
  line(c,ink,3,x-6,y,x+6,y);line(c,'#ecc99e',1.4,x-5,y-1,x+5,y-1)
 }
 function turret(x,y,h,w,slant){
  c.save();c.translate(x,y);
  poly(c,'#8858ac',[-w,0,-w+1,-h,w,-h,w,0,0,6]);
  poly(c,'#ae87c2',[-w,0,-w+1,-h,-1,-h,-1,5],null);
  for(let j=0;j<Math.floor(h/12);j++){
   const q=j%2?6:1;
   line(c,'#d7b5da',1.5,-w+q,-j*12-5,-w+q+5,-j*12-4)
   line(c,'#694387',1.6,w-q-5,-j*12-3,w-q,-j*12-5)
  }
  for(let j=0;j<2;j++){
   const u=-h+11+26*j;
   window(-5,u+11,j+x);window(8,u+7,j*x);
  }
  for(let y of [0,-h])line(c,ink,3,-w,y,0,y+6,w,y);
  line(c,'#edaf71',1.8,-w,-h,0,-h+6,w,-h);
  c.translate(0,-h);const top=-2.75*w;
  poly(c,'#2a3361',[-w-5,0,-w+5,-14,slant,top,w-5,-15,w+5,0,0,5]);
  poly(c,'#435197',[-w-4,0,-w+5,-14,slant,top,0,4],null);
  line(c,'#8194cd',1.8,-w-1,-1,-w+7,-13,slant,top+1);
  for(let y of [-10,-17,-24]){
   const l=w*(1+y/-top)*.91,u=y/top*slant;
   line(c,'#738ac5',1,u-l,y,u,y+3,u+l,y)
  }
  line(c,ink,2,slant,top,slant,top-10);
  oval(c,gold,slant,top-3,2.5,2.5,ink);
  c.restore()
 }
 turret(-33,-8,75,16,-4);turret(29,-13,53,17,6);
 poly(c,'#674179',[-31,6,-30,-53,11,-80,41,-68,41,-6,6,16]);
 poly(c,'#ad73aa',[-31,6,-30,-53,-9,-72,7,-50,7,16]);
 for(let j=0;j<4;j++)window(-20+14*j,-29-abs(j-2)*3,j);
 poly(c,'#282546',[-37,-54,-16,-91,15,-98,44,-56,14,-49,-13,-76]);
 poly(c,'#41538d',[-16,-91,15,-98,44,-56,14,-49]);
 for(let j=1;j<5;j++)line(c,'#7889bd',1.3,-16+6*j,-91+8*j,14+6*j,-98+8*j);
 line(c,'#e69854',2.3,-36,-54,-16,-89,14,-49,44,-56);
 window(-13,-57,1);
 turret(39,1,45,13,4);
 // Arched entrance and carved bat crest.
 for(let j=0;j<4;j++){
  let w=25-j*2,y=25-3*j;
  poly(c,'#9a85a2',[-w,y-6,-w+3,y-9,w-3,y-9,w,y-6,w,y,-w,y],ink,.8);
  line(c,'#ffddbb',1,-w,y-6,w,y-6)
 }
 arch(c,0,13,20,48,'#753a82',ink,1.6);
 arch(c,0,13,15,41,'#382345',gold,2.6);
 arch(c,0,13,11,34,'#171731','#99506c',1);
 for(const s of [-1,1]){
  poly(c,'#a63160',[s*11,12,s*10,-12,s*2,-20,s*6,-6,s*8,3],null);
  line(c,gold,1.8,s*8,-2,s*11,-3);
  oval(c,'#ff8f224f',s*20,-4,7,8);
  arch(c,s*20,-1,2.9,9,'#ffdf60',ink)
 }
 poly(c,'#392044',[-7,-36,-20,-44,-34,-37,-28,-34,-24,-27,-18,-29,-12,-23,12,-23,18,-29,24,-27,28,-34,34,-37,20,-44,7,-36],ink);
 line(c,'#b273b5',1.3,-31,-37,-20,-42,-10,-35,10,-35,20,-42,31,-37);
 for(const d of [-1,0,1])oval(c,d?'#fa8125':'#ffad28',6*d,-31,7,10,'#953532');
 line(c,'#618b4f',3,0,-40,2,-45,4,-45);
 for(const d of [-1,1])poly(c,ink,[2*d,-31,8*d,-36,9*d,-30],null);
 line(c,ink,2,-7,-27,-4,-25,0,-27,3,-25,7,-27);
}
function haunt(c,t){
 backdrop(c,manor,74,142,38);
 ghost(c,-50+sin(1.7*t)*8,-34+sin(t*2.5)*8,-.9,t);
 ghost(c,13+cos(t*1.5)*11,-105+sin(t*2.2)*9,1.1,t+.9);
 ghost(c,54+cos(t*1.9)*4,-58+sin(t*2)*7,.76,t+.4)
}
function pennant(c,x,y,t){
 line(c,ink,2,x,y,x,y-19);line(c,gold,.85,x-.5,y,x-.5,y-19);
 const v=2*sin(5*t);
 poly(c,cherry,[x,y-18,x+8,y-17+v,x+19,y-13+v,x+8,y-10+v,x,y-8],'#952f3c',.95);
 star(c,x+5,y-13+v*.55,2.7,0,milk,null);
 oval(c,gold,x,y-19,2.5,2.5,ink,.8)
}
function pavilion(c){
 deck(c,88,'#ffd291');
 // Side peaks behind the main pavilion.
 for(let s of [-1,1]){
  let x=55*s;
  poly(c,'#a51f40',[x-27,-53,x,-102,x+27,-53]);
  poly(c,milk,[x-19,-53,x,-102,x+9,-53],null);
 }
 oval(c,'#472537',0,-6,77,37);
 const panel=(i,r,y)=>[cos(i*PI/16)*r,y+.48*r*sin(i*PI/16)];
 for(let i=0;i<16;i++){
  let a=panel(i,76,-7),b=panel(i+1,76,-7),d=panel(i+1,72,-61),e=panel(i,72,-61);
  poly(c,i%2?(i<5?'#dab79a':'#fff2bd'):(i<5?'#a72840':'#da2e3e'),[...a,...b,...d,...e],'#a5483c',.6);
  line(c,'#ffdc97',1.35,...a,...e);
  line(c,'#a6263d',3,...a,...b);line(c,'#ffd751',1.6,a[0],a[1]-2,b[0],b[1]-2)
 }
 // Sloped canvas panels and hanging scallops.
 oval(c,'#8b203e',0,-61,80,38,ink,1.7);
 for(let i of [31,16,30,17,29,18,28,19,27,20,26,21,25,22,24,23,0,15,1,14,2,13,3,12,4,11,5,10,6,9,7,8]){
  const [x,y]=panel(i,80,-61),[u,v]=panel(i+1,80,-61);
  const mx=(x+u)/2,my=(y+v)/2;
  const f=i%2?(mx>39?'#f3c893':milk):(mx>35?'#ca1a40':'#f23b43');
  c.beginPath();c.moveTo(0,-133);c.quadraticCurveTo(x*.34,y*.52-53,x,y);
  c.lineTo(u,v);c.quadraticCurveTo(u*.34,v*.52-53,0,-133);
  paint(c,f,f,1.2);
  if(i>=16)continue;
  c.beginPath();c.moveTo(x,y);c.lineTo(x,y+5);
  c.quadraticCurveTo(mx,my+18,u,v+5);c.lineTo(u,v);
  paint(c,i%2?'#125887':'#147c9e',ink,1);
  line(c,gold,2.8,x,y,u,v);
  star(c,mx,my+5,3.2,0,milk,null);
 }
 oval(c,'#ac2a38',0,-117,9,3);
 oval(c,gold,0,-119,10,3,ink,.8);
 for(const s of [-1,1]){
  let x=69*s;
  line(c,ink,2.5,x,-37,s*83,5);
  line(c,gold,1.3,x,-37,s*83,5);
  line(c,'#655154',3,s*83,5,s*83,0)
 }
 poly(c,'#ef583a',[-21,27,21,27,27,34,0,40,-27,34],ink);
 line(c,gold,1.7,-15,27,-21,35,0,38,21,35,15,27);
 arch(c,0,27,25,59,'#0878a4',ink,2);
 arch(c,0,27,20,54,'#a92644',gold,2.3);
 arch(c,0,27,16,48,'#39243c',ink);
 for(let s of [-1,1]){
  poly(c,cherry,[s*1,-19,s*16,-11,s*17,27,s*11,26,s*14,7,s*6,-2],ink);
  line(c,gold,2.2,14*s,6,18*s,4);
  oval(c,gold,32*s,-27,8,8,ink);
 }
 oval(c,'#a32639',0,-31,19,19,ink,1.25);
 oval(c,'#125889',0,-31,15,15,gold,2.2);
}
function circus(c,t){
 backdrop(c,pavilion,96,138,48);
 pennant(c,0,-131,t);
 for(const s of [-1,1]){
  pennant(c,55*s,-100,t+s);
  star(c,32*s,-27,6,s*t,milk,'#db6223');
  for(let j=0;j<7;j++)lamp(c,s*22.5,23-j*6,t,j)
 }
 for(let i=0;i<=16;i++)if(Math.abs(i-8)>1)lamp(c,80*cos(i*PI/16),-61+38.4*sin(i*PI/16),t,i)
 star(c,0,-31,13.5,t*.9,gold,'#b3452d');
 star(c,0,-31,9,t*.9,milk,null);
 for(let i=0;i<16;i++)lamp(c,17.3*cos(i*PI/8),-31+17.3*sin(i*PI/8),t,i)
}
function pilot(c,x,y,i){
 box(c,colors[(i+2)%6],x-2.3,y-4,4.6,5);
 oval(c,skins[i%5],x,y-6,2.35,2.8,ink,.56);
 arc(c,ink,2,x,y-6.5,2.15,2,PI,2*PI)
}
function biplane(c,i,a,t){
 const f=colors[i%6],dx=-sin(a),dy=.5*cos(a),lx=cos(a),ly=.5*sin(a)-.13;
 // Project the aircraft's longitudinal and lateral axes, including the bank.
 const pt=(x,y,h)=>[x*dx+y*lx,x*dy+y*ly-h];
 function wing(h){
  const p=[[-3,-14],[2,-15],[4,-13],[4,13],[2,15],[-3,14]];
  poly(c,f,p.flatMap(([u,v])=>pt(u,v,h)),ink,.9);
  for(const s of [-1,1]){
   line(c,milk,1.6,...pt(-2,s*10,h),...pt(3,s*10,h));
   line(c,gold,1,...pt(-2,s*8.4,h),...pt(3,s*8.4,h))
  }
  line(c,'#fff3d3',1,...pt(4,-12,h),...pt(4,12,h))
 }
 function propeller(){
  const p=pt(11,0,1),b=t*21+i,u=6*cos(b),v=6*sin(b),x=lx*u,y=ly*u+v;
  oval(c,'#fffadf36',...p,abs(lx)*6+.4,6.6);
  line(c,ink,1.6,p[0]-x,p[1]-y,p[0]+x,p[1]+y);
  oval(c,gold,...p,1.7,1.7,ink,.75)
 }

 for(const s of [-1,1])oval(c,ink,...pt(5,s*3,-5),1.7,1.9);
 wing(-1.6);
 if(dy<0)propeller();
 poly(c,f,[...pt(-12,-5,2),...pt(-9,-6,2),...pt(-9,6,2),...pt(-12,5,2)]);
 poly(c,f,[...pt(-13,0,0),...pt(-13,0,6.5),...pt(-11,0,7),...pt(-7,0,0)]);
 line(c,ink,5,...pt(-11,0,1),0,0);
 line(c,f,3.5,...pt(-11,0,1),0,0);
 oval(c,f,0,0,4+4.5*abs(dx),4.3,ink,.9);
 line(c,f,6.3,0,0,...pt(6,0,0));
 oval(c,'#32455b',...pt(-2,0,2),3.7,1.9);
 pilot(c,...pt(-2,0,2),i);
 oval(c,gold,...pt(7,0,0),3+abs(lx),4.4,ink,.86);
 oval(c,'#ffe97d',...pt(7,-1,2),1.4);
 for(let s of [-1,1])line(c,ink,1.15,...pt(0,11*s,-1),...pt(0,11*s,6));
 wing(6);
 if(dy>=0)propeller()
}
function planes(c,t){
 deck(c,64,'#69cde5');
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  oval(c,milk,52*cos(a),-5+26*sin(a),5.5,2.3);
  oval(c,milk,52*cos(a),-6+26*sin(a),3.2,3);
 }
 oval(c,'#267db9',0,-6,23,10,ink);
 const order=[];
 for(let i=0;i<6;i++){
  const a=i*PI/3+.95*t+.78;
  const h=42+12*sin(2*t+i*2.6+.8);
  const r=55+3*cos(2*t+i*2.6);
  order.push({i,a,x:r*cos(a),d:r*sin(a),y:-h+.5*r*sin(a)});
  oval(c,'#06466c48',r*cos(a),-6+.5*r*sin(a),10,3.6)
 }
 order.sort((p,q)=>p.d-q.d);
 for(let j=0;j<6;j++){
  const {i,a,x,d,y}=order[j];
  if(j===3){
   poly(c,'#f29928',[-13,-6,-6,-58,6,-58,13,-6,1,-1]);
   poly(c,'#fff2ac',[-11,-7,-6,-54,-2,-54,-5,-5],null);
   for(let q=0;q<4;q++){
    let w=11-q*1.25,h=-11-12*q;
    poly(c,cherry,[-w,h-6,w,h-6,w+.5,h,0,h+3,-w-.5,h],ink,.66)
   }
   oval(c,'#bb3052',0,-55,15,7,ink);oval(c,gold,0,-59,15,6,ink);
   // Sky-blue globe topped by a moving brass ring.
   oval(c,'#168bc0',0,-72,14,14,ink,1.3);
   oval(c,'#43cbe9',-3,-75,10.5,10.7);
   c.save();c.translate(0,-72);c.rotate(-.32);
   for(let i=0;i<4;i++){
    const a=i*PI/4+t;
    if(sin(a)<0)continue;
    c.beginPath();c.moveTo(0,-13.5);c.bezierCurveTo(17.6*cos(a),-10,17.6*cos(a),10,0,13.5);paint(c,null,milk,.76)
   }
   arc(c,'#b25b20',3.6,0,0,20,5,-.45,PI+.45);
   arc(c,gold,2.3,0,0,20,5,-.45,PI+.45);
   oval(c,milk,-6,-8,2.5);c.restore();
   star(c,0,-89,6,t*.64,gold,'#955123')
  }
  line(c,ink,4,0,-39,x,y+3);line(c,'#ecefca',2.5,0,-39,x,y+3);
  line(c,ink,2.2,0,-31,x*.74,-39+.74*(y+42));
  line(c,'#ffab3c',1.1,0,-31,x*.74,-39+.74*(y+42));
  oval(c,gold,x*.65,-39+.65*(y+42),2.45,2.45,ink,.75);
  c.save();c.translate(x,y);biplane(c,i,a,t);c.restore()
 }
}
function pendulum(c,t){
 deck(c,86,'#b7a2d6');
 for(let i=0;i<20;i++){
  const a=i*PI/10;
  oval(c,i%2?'#e5bdff':'#6d3ca0',75*cos(a),-5+37*sin(a),3.75,1.8,ink,.6)
 }
 oval(c,'#53397770',0,-5,60,15);
 function support(front){
  const x=front?-13:13,y=front?14:-14;
  for(let s of [-1,1]){
   const foot=x+s*43;
   const top=-119+y;
   const floor=-6+y+s*5;
   line(c,ink,10,x,top,foot,floor);
   line(c,front?'#247d9c':'#2f4e80',7.8,x,top,foot,floor);
   line(c,front?'#79ffef':'#3f95b3',3.9,x-1.3,top,foot-1.3,floor);
   for(let i=0;i<8;i++){
    const q=(i+1)/9;
    const u=x+43*s*q,v=top+q*(floor-top);
    line(c,ink,4.2,u-4,v+1.5*s,u+4,v-1.5*s);
    line(c,i%2?milk:gold,2.8,u-4,v+1.5*s,u+4,v-1.5*s)
   }
   poly(c,'#6e4795',[foot-10,floor,foot-6,floor-9,foot+5,floor-9,foot+10,floor,foot,floor+5]);
   line(c,'#cf94e4',2,foot-8,floor,foot-5,floor-8,foot+4,floor-8)
   oval(c,'#ffefaa',foot,floor-3,2)
  }
  oval(c,'#622e88',x,-119+y,13,13,ink,1.7);
  oval(c,'#ff7430',x,-119+y,10,10,gold,1.8);
  star(c,x,-119+y,8,t*.74,milk,'#af3638')
 }
 const angle=2.16*sin(1.22*t+.35);
 support(false);
 line(c,ink,14,13,-133,0,-119);
 line(c,'#8867bc',10,13,-133,0,-119);
 // The entire arm swings as one assembly. The passenger ring rotates about it.
 c.save();c.translate(0,-119);c.rotate(angle);
 const violet='#663593',pink='#d8398c',r=30;
 function seats(front){
  for(let i=0;i<14;i++){
   const a=i*PI/7+1.85*t;
   if((sin(a)>0)!==front)continue;
   const x=r*cos(a),y=80+sin(a)*12.5;
   line(c,ink,2,x-1.8,y,x-2,y+5,x-3,y+5);line(c,ink,2,x+1.8,y,x+2,y+5,x+3,y+5);
   box(c,ink,x-4,y-10,8,11);box(c,i%2?pink:'#d79aef',x-3,y-9,6,8);
   pilot(c,x,y-1,i);
   line(c,ink,1.4,x-3,y-7,x-2,y-3,x+2,y-3,x+3,y-7);
   line(c,gold,1.6,x-3,y-2,x+3,y-2)
  }
 }
 oval(c,violet,0,82,r,12,ink,2);
 oval(c,'#e6549b',0,77,r,12,ink,2);
 seats(false);
 poly(c,violet,[-7,-16,7,-16,5,68,12,76,0,81,-12,76,-5,68]);
 for(let j=0;j<5;j++){
  const y=10+j*11;
  line(c,'#ec9df0',2,-4,y,4,y+5,-4,y+10)
 }
 for(let s of [-1,1]){
  line(c,ink,3,6*s,2,5*s,66,11*s,75);
  line(c,'#ffb636',1.8,6*s,2,5*s,66,11*s,75)
 }
 poly(c,pink,[-12,-22,12,-22,9,-12,-9,-12],ink,1.4);
 line(c,gold,3,-11,-20,11,-20);
 oval(c,gold,0,74,12,5,ink);
 seats(true);
 c.restore();
 line(c,ink,13,-13,-105,0,-119);line(c,'#ad64c2',10,-13,-105,0,-119);
 support(true)
}
const artists={haunt,circus,planes,pendulum};
export function drawThrill(c,id,t,n=0){
 if(!Object.prototype.hasOwnProperty.call(artists,id))return;
 c.save();c.lineJoin='round';c.lineCap='round';
 artists[id](c,t+.083*(n%23));
 c.restore()
}
