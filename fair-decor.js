// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Illustrated fairground and adventure props. Each layer has its own local origin.
const {cos,sin,abs,PI}=Math, T=2*PI;
const dark='#26334a', wood='#773f2b', crimson='#9f2845', white='#fff8dd', butter='#ffdb5d';
const gold=['#fffcb0','#ffbe27','#db6922','#91383a'],
 teal=['#c1fff2','#21c5c0','#167c94','#263762'],
 blue=['#a5edff','#3289dd','#38429f','#252760'],
 pink=['#ffe6eb','#ff9bb5','#e73379','#852757'],
 coral=['#ffe78d','#ff703d','#e52739','#731a42'],
 ivory=['#fffdec','#ffeece','#e3ac82','#89575a'],
 oak=['#ffdd86','#cf7335','#964b2d','#4c2c31'],
 leaf=['#ddec78','#81c844','#248750','#204641'],
 rock=['#fce6b6','#bea380','#967764','#594557'];
const big=new Set(['castle','meteor','teapot']),cache=new Map();
function layer(c,id,r,moving,t,n){
 const alt=!!(r&2),phase=t*2.4+n*.83;
 c.save(); c.lineCap=c.lineJoin='round';
 if(r&1)c.scale(-1,1);
 function grad(x,y,u,v,a){
  const f=c.createLinearGradient(x,y,u,v);
  a.forEach((s,i)=>f.addColorStop(i/(a.length-1),s));return f
 }
 function paint(f,s,w=.85){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 function path(a){
  c.beginPath();c.moveTo(a[0],a[1]);
  for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1])
 }
 function line(s,w,...a){path(a);paint(null,s,w)}
 function poly(f,s,...a){path(a);c.closePath();paint(f,s)}
 function dot(x,y,w,h,f,s,sw=.8,d=0){
  c.beginPath();c.ellipse(x,y,w,h,d,0,T);paint(f,s,sw)
 }
 function ball(x,y,w,h,p,d=0,s=p[3]){
  dot(x,y,w,h,grad(x-w*.43,y-h*.86,x+w*.42,y+h,p),s,.82,d)
 }
 function shaft(x,y,w,h,p=gold){
  const g=grad(x-w,y,x+w,y,p);
  dot(x,y,w,w*.39,g,p[3]);c.fillStyle=g;c.fillRect(x-w,y-h,w*2,h);
  for(let d of [-w,w])line(p[3],.85,x+d,y,x+d,y-h);
  dot(x,y-h,w,w*.39,grad(x-w,y-h,x+w,y-h,[p[0],p[1]]),p[3])
 }
 function bar(x,y,u,v,w,p=oak){
  line(p[3],w+1.65,x,y,u,v);line(p[1],w,x,y,u,v);
  if(w>=2)line(p[0],w*.26,x-w*.19,y-w*.19,u-w*.19,v-w*.19)
 }
 function base(w,h=w*.42){
  dot(2,1,w,h,'#273e343b');dot(0,0,w*.88,h*.83,'#2834343a')
 }
 function star(x,y,size,color=butter,stroke=wood){
  let corners=[];
  for(let j=0;j<10;j++){const a=PI*j/5,d=size*(j%2?.48:1);corners.push(x+d*sin(a),y-d*cos(a))}
  poly(color,stroke,...corners)
 }
 function rays(x,y,a){
  poly('#fffdea',null,x,y-a,x+a*.18,y-a*.2,x+a*.9,y,x+a*.18,y+a*.2,x,y+a,x-a*.18,y+a*.2,x-a*.9,y,x-a*.18,y-a*.2)
 }
 function pennant(x,y,w,h,p){
  poly(grad(x,y,x+w,y+h,p),p[3],x,y,x+w*.53,y-1,x+w,y+2,x+w*.55,y+h*.53,x+w*.92,y+h+1,x+w*.46,y+h-1,x,y+h);
  line(white,.82,x+1,y+1,x+w*.46,y+.2,x+w*.78,y+1.5)
 }
 function frond(x,y,d,u,v){
  c.save();c.translate(x,y);c.rotate(d);
  ball(0,-v*.5,u,v*.5,leaf);line('#d6f775',.69,0,0,0,-v*.81);c.restore()
 }
 function flash(x,y,o,k=3){
  const a=.5+.5*sin(phase*1.7+o);
  if(a>.36){c.save();c.globalAlpha*=a;rays(x,y,k*a);c.restore()}
 }
 function chimney(x,y,w,h){
  for(let i=0;i<3;i++){
   const f=(t*.48+i/3+.17*n)%1;
   c.save();c.globalAlpha*=.79*(1-f);
   dot(x+w*(sin(f*5+phase*.22+i)-.55*f),y-h*f,1.35+3.3*f,2.4+4*f,'#fffee9c4');
   c.restore()
  }
 }
 if(!moving)switch(id){
 case 'signal':{
  base(16);shaft(0,0,11,3,teal);shaft(0,-3,7,3,coral);
  for(const d of [-1,1]){
   c.save();c.translate(-d*3,d===1?-9:-5);c.scale(d,1);c.rotate(.32);
   bar(0,0,0,-42,2.35,teal);
   const a=(i,j)=>[1+3.9*i,-40+3.1*j+sin(i*1.19)*1.15];
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const f=(i+j)%2?(alt?crimson:dark):white;
    poly(f,f,...a(i,j),...a(i+1,j),...a(i+1,j+1),...a(i,j+1))
   }
   for(let j of [0,4])for(let i=0;i<5;i++)line(dark,1,...a(i,j),...a(i+1,j));
   line(dark,.95,...a(5,0),...a(5,4));
   ball(0,-43,2.25,2.3,gold);c.restore()
  }
  ball(0,-10,7.4,7.5,alt?teal:coral);star(0,-10,5.8);break
 }
 case 'railarch':{
  base(28,7);
  c.save();c.transform(1,.33,0,1,0,0);
  for(let x of [-22,22]){
   shaft(x,0,5.6,4,ivory);shaft(x,-4,4.35,4,teal);shaft(x,-8,2.95,32,alt?pink:coral);
   for(let y of [-11,-30,-37])shaft(x,y,3.8,2,gold);
   ball(x,-43,4.2,4.2,gold)
  }
  c.beginPath();c.moveTo(-25,-33);c.quadraticCurveTo(0,-71,25,-33);c.lineTo(22,-26);c.quadraticCurveTo(0,-53,-22,-26);c.closePath();
  paint(grad(0,-55,2,-25,alt?teal:coral),dark,1.2);
  c.beginPath();c.moveTo(-23,-30);c.quadraticCurveTo(0,-62,23,-30);paint(null,'#ffe391',1.1);
  for(let i=-3;i<=3;i++)poly(i%2?coral[1]:teal[1],dark,i*5-2.7,-39+i*i*.7,i*5+2.7,-39+i*i*.7,i*5,-33+i*i*.7);
  dot(0,-49,10.8,10.8,grad(-9,-59,8,-39,gold),dark);
  ball(0,-49,8.4,8.4,alt?coral:blue);star(0,-49,6.8);c.restore();break
 }
 case 'cane':{
  base(14);shaft(0,0,11,4,alt?pink:teal);shaft(0,-4,8,3,gold);
  let track=[-3,-6,-3,-49];
  for(let i=1;i<=24;i++){const a=PI*i/24;track.push(9-12*cos(a),-49-12*sin(a))}
  track.push(21,-44);
  line(crimson,11,...track);line(white,9.4,...track);
  const f=alt?pink[2]:coral[2];
  for(let j=0;j<5;j++)line(f,3,-6.4,-8-j*8.7,.4,-13-j*8.7);
  for(let j=0;j<=5;j++){
   c.save();c.translate(9,-49);c.rotate(PI*j/5);
   line(f,3,-15,-1,-8.8,1.6);c.restore()
  }
  line('#ffffff9e',1.6,-5.6,-10,-5.6,-49,-5,-53,-2,-57);
  c.save();c.translate(-3,-27);
  for(let d of [-1,1]){
   poly(teal[2],dark,0,0,d*6,14,d*8,10,d*13,10,d*5,-1);
   ball(d*6.4,-.3,7,5.6,alt?gold:teal,d*-.25)
  }
  ball(0,0,4.4,4.3,gold);c.restore();break
 }
 case 'gumtree':{
  base(19);shaft(0,-1,13,6,alt?pink:teal);shaft(0,-6,15,3,ivory);dot(0,-9,13,4.7,oak[3]);
  for(let i=-2;i<=2;i++){
   const x=i*5;
   ball(x,-7-abs(i)*.56,3.5,3.5,[coral,gold,teal,pink,leaf][i+2])
  }
  const pop=(x,y,w,p)=>{
   bar(x*.27,-9,x,y,3.4,ivory);
   ball(x,y,w,w,p);dot(x,y,w-1,w-1,null,white,.85);
   const points=[];
   for(let i=0;i<76;i++){let k=i*w*.0109;points.push(x+cos(i*.176)*k,y+sin(i*.176)*k)}
   line(white,w*.16,...points);dot(x-w*.42,y-w*.6,w*.25,w*.12,'#ffffffb0',null,1,-.64)
  };
  pop(-17,-37,10.8,alt?coral:teal);pop(17,-42,12,alt?leaf:gold);pop(0,-61,16,alt?teal:pink);
  for(let d of [-1,1])frond(0,-9,d*1.12,4.2,18);break
 }
 case 'booty':{
  base(23,10);dot(0,-.7,23,10,'#efc075','#b87a41');c.save();
  c.transform(1,.31,0,1,-5,0);
  const p=alt?teal:oak;
  poly(p[2],wood,15,3,26,-5,26,-22,15,-14);
  poly(grad(-15,-13,4,4,p),wood,-15,-15,15,-15,15,3,-15,3);
  for(let j=0;j<4;j++)line(p[3],.67,-14,-11+3.7*j,15,-11+3.7*j);
  for(let x of [-13,10]){poly(gold[1],wood,x,3,x,-15,x+3,-15,x+3,3);dot(x+1.5,0,.75,.75,wood)}
  poly(gold[2],wood,-15,-15,-4,-23,26,-23,15,-15);
  const lid=grad(-9,-41,-3,-22,p);
  poly(lid,wood,-4,-22,-7,-36,-3,-41,22,-41,27,-36,26,-22);
  poly(p[3],gold[1],-2,-24,-4,-36,-1,-39,21,-39,24,-36,24,-24);
  for(let k=0;k<34;k++){
   let x=-11+(k*13%34),y=-18-.32*(x+11)-(k%5)*.9;
   ball(x,y,3,1.8,gold,.2,wood)
  }
  for(let [x,y,f] of [[2,-23,teal],[17,-28,coral],[12,-21,pink]])ball(x,y,2.9,3.7,f,.5);
  line(wood,4,-15,-15,15,-15,26,-23);line(gold[1],2.5,-15,-15,15,-15,26,-23);
  shaft(0,-9,4.2,6,gold);dot(0,-11,1.05,1.85,dark);
  c.restore();
  for(let i=0;i<8;i++)ball(i*3.1,6+2*sin(i*4),3,1.65,gold,.15*sin(i));break
 }
 case 'totem':{
  base(16);shaft(0,0,10,3,rock);shaft(0,-3,6,28,oak);
  for(let j of [3,6,20,23])shaft(0,-j,6.7,2,gold);
  bar(-12,-31,11,-32,5,oak);
  for(let d of [-1,1])frond(0,0,d*1.14,3.8,17);
  const pl=alt?teal:coral;
  for(let j=0;j<3;j++){
   const x=-16-j*4;
   ball(x,-31+j*2,3.4,18-j*.9,[coral,gold,blue][j],-.57)
  }
  for(let x of [-5,4])ball(x,-32,3.5,2.5,gold);
  ball(-2,-45,12.5,14.6,pl,.42);
  for(let i=0;i<3;i++)ball(-11,-39-i*3,6.5-i*.75,13-i*1.35,[blue,teal,gold][i],.74);
  for(const j of [-1,0,1])ball(1+j*4,-65+j*1.2,2.7,8,pl,-.7);
  ball(5,-58,12,11.7,pl);
  ball(10,-57,7.9,7.7,ivory);
  poly(grad(12,-61,24,-48,gold),dark,15,-60,23,-58,25,-51,22,-46,21,-51,14,-53);
  poly(dark,dark,14,-53,21,-51,15,-49);
  dot(10,-58,3.1,3.5,dark);dot(9,-59,1.2,1.4,white);break
 }
 case 'torch':{
  base(12);shaft(0,0,8,3,rock);shaft(0,-3,3.8,36,oak);
  for(let j of [-5,-8,-11,-27,-30])shaft(0,j,4.7,2,gold);
  poly(grad(-9,-41,10,-42,alt?teal:oak),wood,-6,-33,-10,-48,10,-48,6,-33,0,-30);
  for(let j=-2;j<=2;j++)bar(j*2.8,-33-.44*j*j,j*4,-46-j*j*.43,2.4,oak);
  shaft(0,-34,7.8,2.4,alt?coral:teal);shaft(0,-45,10.8,3.2,alt?coral:teal);dot(0,-48,9.5,3.3,'#a53821');break
 }
 case 'sail':{
  base(26,10);shaft(0,0,23,4,teal);shaft(0,-4,20,2,ivory);
  for(let x of [-9,9])shaft(x,-4,3,12,oak);
  poly(grad(0,-23,0,-7,oak),dark,-26,-25,-10,-21,11,-19,31,-25,18,-11,6,-8,-12,-10,-21,-15);
  line(butter,1.45,-21,-18,-12,-14,8,-12,20,-15);
  line(wood,3.4,-25,-24,-8,-20,10,-19,31,-26);line(coral[1],1.9,-25,-24,-8,-20,10,-19,31,-26);
  for(let i=-2;i<=2;i++)dot(i*7,-15.5-i*i*.5,1.9,1.9,dark,butter,.65);
  for(let [x,y,w] of [[-15,-48,14],[0,-63,20],[17,-48,14]]){
   bar(x,-20,x,y,1.75,oak);
   for(let j=0;j<2;j++){
    const u=w*(j?.6:.48),v=y+7+j*(w*.72);
    c.beginPath();c.moveTo(x-u,v);c.lineTo(x+u,v);c.bezierCurveTo(x+u*.6,v+5,x+u*.85,v+8,x+u,v+w*.69);c.quadraticCurveTo(x,v+w*.53,x-u,v+w*.69);c.quadraticCurveTo(x-u*1.54,v+6,x-u,v);
    paint(grad(x-u,v,x+u,v,ivory),wood);bar(x-u,v,x+u,v,1.15,oak);
    if(j===0&&x===0)star(0,v+6,4.7,(alt?teal:coral)[1],crimson);
    if(j===1)line((alt?teal:coral)[2],1.7,x-u,v+w*.51,x,v+w*.45,x+u,v+w*.51)
   }
  }
  pennant(0,-63,14,5,alt?teal:coral);break
 }
 case 'boulder':{
  base(27,11);dot(0,-2,26,12,grad(-3,-13,4,11,teal),teal[3]);
  function stone(x,y,w,h){
   poly(grad(x-w/2,y-h,x+w/2,y+h,alt?["#d5eeed","#8397a5","#646987","#46455b"]:rock),rock[3],x-w,y+h*.4,x-w*.75,y-h*.66,x,y-h,x+w*.7,y-h*.75,x+w,y+h*.25,x+w*.67,y+h*.85,x-w*.45,y+h);
   poly('#fff3c179',null,x-w*.75,y-h*.66,x,y-h,x+w*.69,y-h*.75,x-w*.1,y-h*.4);
   line('#7b493a79',.75,x+w*.23,y-h*.24,x+w*.62,y+h*.47,x+w*.63,y+h*.83)
  }
  for(let j=0;j<3;j++)stone(-15+j*13,-14-j*6,11,14);
  stone(-7,-29,12,10);stone(6,-35,13,10);
  for(const d of [-1,1]){
   stone(d*17,-9,8,9);stone(d*15,-17,8,10);
   for(let j=0;j<4;j++)frond(15*d,-22,d*(.14+j*.44),2.2,11+j)
  }
  const waterfall=grad(0,-34,0,4,['#f3fadc','#5edcf6','#158aca','#8df2e5']);
  poly(waterfall,teal[3],-8,-34,6,-35,7,-19,4,-15,8,-3,-8,-2,-5,-15,-9,-19);
  for(let i=0;i<9;i++){
   const u=i*PI/8;stone(25*cos(u),-2+sin(u)*12,5+cos(i*2),3+sin(i))
  }
  for(let j=-3;j<=3;j++)ball(j*3.1,-2+sin(j*2),3.4,2.2,['#fff','#d5fffc','#84efe9','#31afd1']);
  break
 }
 case 'castle':{
  base(54,23);shaft(0,0,48,5,rock);shaft(0,-5,46,3,leaf);
  const roof=alt?pink:blue;
  function turret(x,y,w,h,rise,flag){
   shaft(x,y,w+1,5,rock);shaft(x,y-4,w,h-4,ivory);
   for(let j=0;j<3;j++)line('#aa85517d',.8,x-w,y-h+5+j*9,x-w*.4,y-h+7+j*9,x+w*.45,y-h+7+j*9,x+w,y-h+5+j*9);
   for(let i of [-1,1]){
    const u=x+w*i*.48,v=y-h+13;
    ball(u,v,1.9,4.7,blue);line(butter,.8,u,v-1,u,v+2)
   }
   shaft(x,y-h+2,w+1,4,gold);shaft(x,y-h-2,w+2,5,ivory);
   const top=y-h-7;
   poly(grad(x-w,top,x+w,top,roof),dark,x-w-3,top,x,top-rise,x+w+3,top,x+w*.6,top+3,x,top+4,x-w*.6,top+3);
   line(roof[0],1.3,x-w*.8,top,x,top-rise+1);
   for(let i=1;i<=3;i++){
    let a=i/4,z=top-rise+rise*a;
    line(roof[3],.85,x-(w+3)*a,z,x,z+3*a,x+(w+3)*a,z)
   }
   ball(x,top-rise,2.75,2.8,gold);
   if(flag){bar(x,top-rise,x,top-rise-12,1.7,gold);pennant(x,top-rise-12,14,6,coral)}
  }
  turret(-3,-13,14,48,37,true);
  turret(-29,-9,10,37,25,false);turret(29,-7,10,31,26,true);
  shaft(0,-2,34,34,ivory);
  for(let x of [-17,0,17]){ball(x,-27,4,8,blue);line(white,.8,x,-33,x,-21);line(white,.8,x-3,-27,x+3,-27)}
  for(let i=-3;i<=3;i++)shaft(i*9,-29-i*i*.6,4,7,ivory);
  for(const x of [-28,28])turret(x,5,10,30,19,false);
  shaft(0,10,20,26,ivory);
  poly(grad(-20,-25,20,-25,roof),dark,-22,-14,0,-31,22,-14,0,-9);star(0,-20,5.5);
  c.beginPath();c.arc(0,2,10,PI,T);c.lineTo(10,16);c.lineTo(-10,16);c.closePath();paint(oak[3],gold[1],2);
  for(let i=-2;i<=2;i++)line(oak[1],2,i*3.5,-6+i*i,i*3.5,15);
  poly(oak[0],wood,-11,14,11,14,17,24,-17,24);
  for(let i=0;i<3;i++){let w=12+i;line(oak[1],1,-w,16+i*3,w,16+i*3)}
  for(let x of [-42,-35,-25,25,35,42])ball(x,14-abs(x)*.23,7,6,leaf);
  break
 }
 case 'meteor':{
  const p=alt?teal:coral;
  base(45);shaft(0,0,39,5,teal);shaft(0,-5,37,3,ivory);
  for(let j=0;j<14;j++){
   const a=T*j/14;ball(cos(a)*34,-8+sin(a)*13,2.1,1.9,gold)
  }
  shaft(0,-9,13,9,oak);shaft(0,-18,9,10,gold);
  c.save();c.translate(0,-56);c.rotate(.25);
  for(let d of [-1,1]){
   poly(grad(d*13,16,d*37,18,p),dark,d*11,-6,d*26,3,d*32,13,d*34,34,d*26,24,d*10,20);
   line(p[0],1.9,d*23,4,d*29,13,d*32,27)
  }
  shaft(0,37,13,9,teal);shaft(0,30,11,9,gold);
  c.beginPath();c.moveTo(-11,27);c.bezierCurveTo(-32,-6,-17,-42,0,-55);c.bezierCurveTo(17,-42,32,-6,11,27);c.closePath();paint(grad(-20,0,21,0,ivory),dark,1.2);
  c.beginPath();c.moveTo(-15,-34);c.quadraticCurveTo(-11,-46,0,-55);c.quadraticCurveTo(11,-46,15,-34);c.quadraticCurveTo(0,-24,-15,-34);paint(grad(-15,-38,15,-38,p),dark);
  ball(0,-56,3,3,gold);
  line(p[2],4,-17,13,-7,16,5,16,17,13);
  line(p[1],1.7,-16,18,-7,21,7,21,16,18);
  ball(1,-10,11.7,12.3,gold);ball(1,-10,9.1,9.5,blue);
  dot(-2,-14,3.9,2.1,'#f3ffff',null,1,-.7);
  for(let j=0;j<10;j++)dot(1+10.4*cos(T*j/10),-10+11*sin(T*j/10),.65,.77,wood);
  poly(grad(-5,25,5,25,p),dark,0,7,6,28,0,44,-4,25);c.restore();
  for(let j=-3;j<=3;j++)ball(j*7.6,-9+cos(2*j)*4,8.2,7,ivory);
  break
 }
 case 'teapot':{
  base(50,20);shaft(0,0,45,6,alt?pink:teal);shaft(0,-6,47,3,ivory);
  for(let j=0;j<16;j++){
   const a=j*T/16;ball(41*cos(a),-11+16*sin(a),5.7,4,[pink,gold,teal][j%3])
  }
  const p=alt?teal:pink;
  dot(-36,-47,17,20,null,crimson,9,-.31);
  dot(-36,-47,17,20,null,p[1],6.7,-.31);
  dot(-36,-47,17,20,null,ivory[0],1.3,-.31);
  c.beginPath();c.moveTo(16,-31);c.bezierCurveTo(53,-28,47,-61,60,-66);c.lineTo(41,-72);c.quadraticCurveTo(43,-53,21,-54);c.closePath();paint(grad(34,-64,42,-32,p),crimson,1.15);
  dot(51,-69,10,4.4,gold[1],wood,.8,.27);dot(51,-69,7,2.2,wood,null,.7,.27);
  shaft(0,-14,22,6,gold);ball(0,-43,35,30,p);
  for(let y of [-56,-34]){
   c.beginPath();c.moveTo(-31,y);c.quadraticCurveTo(0,y+16,31,y);paint(null,crimson,5);paint(null,gold[1],3)
  }
  for(let j=-2;j<=2;j++){
   const x=j*13,y=-36-j*j*1.5;
   for(let i=0;i<5;i++)dot(x+3.6*sin(T*i/5),y-3.6*cos(T*i/5),2.6,2.5,white,crimson,.6);
   ball(x,y,2.5,2.5,gold)
  }
  shaft(0,-64,28,4,gold);ball(0,-70,24,9,p);
  shaft(0,-77,6,4,gold);ball(0,-84,8.5,6.5,coral);dot(-2.5,-87,2.5,1.2,white);
  break
 }
 }
 if(moving)switch(id){
 case 'signal':flash(-3,-12,0,4);break;
 case 'railarch':
  c.transform(1,.33,0,1,0,0);
  for(let i=-4;i<=4;i++)if(abs(i)>1){
   const x=i*5,y=-46+x*x*.032;
   dot(x,y,1.7,1.7,sin(phase*2-i*1.1)>.1?'#fffdc8':'#f99522',wood,.5)
  }break;
 case 'gumtree':flash(11,-67,0);flash(-11,-40,2);break;
 case 'booty':flash(-9,-20,1,5);flash(9,-19,4,4);flash(14,4,2.8,3);break;
 case 'totem':
  if((phase%7)<.25)line(wood,1.65,7,-58,10,-57,13,-58);
  break;
 case 'torch':{
  let v=sin(phase*3)*3,w=3*cos(phase*2.6);
  const g=c.createRadialGradient(0,-57,2,0,-57,20);
  g.addColorStop(0,'#ffe53fba');g.addColorStop(1,'#ffb31a00');dot(0,-57,20,20,g);
  c.beginPath();c.moveTo(-7,-48);c.bezierCurveTo(-14,-57,-4+v,-64,-7+v,-70+w);c.lineTo(-2,-65+w);c.quadraticCurveTo(4,-72,3+v,-81-w);c.bezierCurveTo(8+v,-74,4,-66,7,-60);c.lineTo(10,-66+w);c.quadraticCurveTo(13,-41,-7,-48);
  paint(grad(0,-44,0,-79,['#ffc32f','#ff7421','#f13420']),'#d8541a');
  poly('#fff374',null,-5,-49,-3+v,-61,-1,-57,1-v*.4,-69+w,5,-54,7,-57,5,-49,0,-47);
  for(let i=0;i<4;i++){
   const f=(phase*.5+i*.25)%1;
   dot(9*sin(i*2+f),-64-f*24,.9,1.4, butter)
  }break
 }
 case 'boulder':
  for(let i=0;i<8;i++){
   const h=(i*.44+1.3*t+n*.48)%1;
   line('#dcffff',1.23,-6+i*1.6,-33+h*26,-6+i*1.6+sin(phase+i)*.83,-29+h*26);
   dot((i-3.5)*3,1+sin(i*17)*3,1+sin(phase*2+i)*.5,1.25,white)
  }break;
 case 'meteor':
  for(let j=0;j<7;j++){
   const a=PI*j/7+.2;
   dot(cos(a)*34,-8+sin(a)*13,1.6,1.4,sin(phase*2-j)>0?white:coral[1]);
  }
  chimney(-25,-11,7,13);chimney(23,-9,6,14);break;
 case 'castle':flash(1,-22,0,4);flash(-3,-104,1,5);break;
 case 'teapot':chimney(52,-73,4,31);flash(-16,-50,0,6);break
 }
 c.restore()
}
export function drawFair(c,id,t=0,n=0,rot=0){
 const r=rot&3,k=id+r;
 if(typeof document!=='undefined'){
  let item=cache.get(k);
  if(!item){
   const large=big.has(id),w=large?128:72,h=large?160:116,top=large?128:100,z=large?2.5:3;
   const a=document.createElement('canvas');a.width=w*z;a.height=h*z;
   const g=a.getContext('2d');g.scale(z,z);g.translate(w/2,top);
   layer(g,id,r,false,0,0);
   item={a,w,h,top};cache.set(k,item)
  }
  c.drawImage(item.a,-item.w/2,-item.top,item.w,item.h)
 }else layer(c,id,r,false,0,0);
 if(id!=='cane'&&id!=='sail')layer(c,id,r,true,t,n)
}
