// SPDX-License-Identifier: GPL-3.0-only
// Pinewater Park. The structures are rasterized once, with a separate
// animation pass for the bulbs, steam, balloon strings and spinning joystick.
const palette={
 // Sunny, shaded, trim, roof, window
 pizza:   ['#df4a30','#a92d28','#207c52','#ffe8b9','#533029'],
 popcorn: ['#e73b45','#a72841','#ed9c1b','#fff2ad','#61283c'],
 cotton:  ['#fa74ab','#c5489a','#47cfd0','#fee6fb','#6a3c72'],
 coffee:  ['#269d85','#0e695c','#9c5736','#ffe3b7','#4b302d'],
 fries:   ['#ffac24','#dd6819','#ce282f','#ffe996','#59292d'],
 balloons:['#36acc5','#1a668f','#cf3864','#f9f4d4','#263e69'],
 gifts:   ['#d53773','#9e305a','#fda92b','#ffe4ce','#6b2a43'],
 toilets: ['#429cd8','#2263a2','#34bbb3','#d5f6f5','#234968'],
 firstaid:['#17ac9f','#0a746c','#469adc','#d5ffed','#174a58'],
 arcade:  ['#6a5cba','#3f386f','#ff6784','#9482dd','#251e46']
};
const tiles=new Map(),tau=2*Math.PI;
const ink='#493a40',white='#fffef3',cream='#fff1c2',gold='#ffbf2a',rose='#ef3955',mint='#1db5a7';
const {sin,cos}=Math;

function shapes(c){
 function finish(f,b=ink,w=.9){
  c.closePath();c.fillStyle=f;c.fill();
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
 }
 function path(a){
  c.beginPath();c.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
 }
 function ln(f,w,...a){
  path(a);c.strokeStyle=f;c.lineWidth=w;c.stroke()
 }
 function poly(f,a,b,w){path(a);finish(f,b,w)}
 function box(f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(f,x,y,r,h=r,b,w,angle=0){c.beginPath();c.ellipse(x,y,r,h,angle,0,tau);finish(f,b,w)}
 function gradient(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 function shine(x,y,r,f,d){
  const g=c.createRadialGradient(x-.37*r,y-.4*r,.05*r,x-.22*r,y-.22*r,r*1.25);
  g.addColorStop(0,white);g.addColorStop(.49,f);g.addColorStop(1,d);return g
 }
 function star(x,y,r,f,b=ink){
  const a=[];
  for(let j=0;j<10;j++){const k=tau*j/10,h=j%2?r*.47:r;a.push(x+h*sin(k),y-h*cos(k))}
  poly(f,a,b,.7)
 }
 function slab(r,y,h,top,left,right,b=ink){
  const q=.5*r;
  poly(left,[-r,y,0,y+q,0,y+q+h,-r,y+h],b,.85);
  poly(right,[0,y+q,r,y,r,y+h,0,y+q+h],b,.85);
  poly(top,[-r,y,0,y-q,r,y,0,y+q],b,.85);
  ln('#fffbd5ce',1,-r+.7,y,0,y+q-.6);
 }
 return {finish,ln,poly,box,oval,gradient,shine,star,slab}
}
function building(c,id,g){
 const {poly,ln,box,oval,gradient,star,slab,finish}=g;
 const [base,shade,trim,top,dark]=palette[id];
 const wc=id==='toilets',clinic=id==='firstaid',arcade=id==='arcade',shop=id==='gifts';
 const food=!wc&&!clinic&&!arcade&&!shop;
 poly('#24233340',[-46,1,-2,-23,55,-1,8,25],null);
 slab(46,-4,4,'#eed8b5','#c48762','#816054');
 slab(39,-39,35,top,clinic?white:cream,wc||clinic?'#b1dae1':'#d4ad85');
 // Front and right faces, each in its own sheared coordinate frame.
 for(const s of [-1,1]){
  c.save();c.transform(-s,.5,0,1,s*39,0);
  const color=s<0?base:shade;
  box(color,0,-13,39,9);
  for(let j=2;j<=38;j+=5)box(dark+'66',j,-13,1.2,9);
  box(top,0,-7,39,1.3);
  box(trim,0,-37,39,5);
  box(color,0,-33,3,27);
  box(color,36,-33,3,27);
  if(wc||clinic){
   box(dark,5,-32,29,28);
   for(let i=0;i<2;i++){
    const x=6+i*14;
    box(s<0?base:shade,x,-31,13,27);box(s<0?'#80d3db':'#5db2c7',x+1,-30,11,24);
    box(dark,x+1,-30,11,14);box('#216183',x+2,-29,9,12);
    ln('#71d3e3',1.6,x+3,-23,x+8,-28);ln('#71d3e3',1,x+5,-21,x+9,-25);
    box(white,x+1,-19,11,1.4);box(cream,x+1+i*7,-14,4,1.4)
   }
   box(cream,4,-5,31,1.4);
  }else if(arcade){
   box(dark,3,-33,33,29);
   for(let i=0;i<3;i++){
    const x=5+10*i,col=[rose,'#4edddd',gold][i];
    box('#49417d',x,-30,9,25);box('#181734',x+1,-27,7,10);
    box(col,x+1,-30,7,2);box(col,x,-16,9,1.5);
    star(x+4.5,-22,3,col,null);
    box(cream,x+4,-12,2,2);box(dark,x+1,-8,7,1)
   }
  }else if(shop||s>0){
   box(dark,4,-32,14,28);box(trim,5,-31,12,27);
   box(shade,6,-30,10,14);box('#23526a',6,-29,10,12);box('#65aabd',7,-28,8,9);
   ln('#c6edea',1,7,-24,10,-27);box(gold,6,-14,2,2);
   box(dark,20,-32,15,19);box(shop?'#367087':top,21,-31,13,17);
   for(let j=0;j<3;j++){
    const col=[gold,rose,mint][j],y=-29+5*j;
    if(shop){
     box(cream,21,y+3.3,13,1);
     for(let h=0;h<2;h++){
      box(h?col:white,22+6*h,y-.5,5,4);box(h?white:col,24+6*h,y-.5,1.3,4)
     }
    }else{oval(col,24,y+1.3,1.4,1.4,dark,.4);box(dark,27,y+1,5,.85)}
   }
  }else{
   box(shade,3,-33,33,21);box(dark,4,-32,31,19);
   box('#bb845c',5,-22,28,1.5);
   for(let i=0;i<7;i++){
    const x=6+i*4;box([cream,base,trim,gold][i%4],x,-26,2.8,4);box(white,x+.6,-27,1.6,1.5)
   }
   c.save();c.transform(1,-.5,0,1,22,-17.6);
   box(white,-5,2,10,6);box(base,-3,2,6,6);
   oval('#ffc68a',0,-1.5,4.5,4.7,'#5b3c37',.65);
   oval('#573332',-2.1,-1.5,.7,1,null);oval('#573332',1,-1.5,.7,1,null);
   oval(white,0,-5,4.5,2.7,null);box(trim,-6,-5,10.5,1.7);box(white,-.8,-7,2,2);
   c.restore()
  }
  c.restore()
 }
 if(food){
  poly(shade,[-46,-10,-5,10,1,7,1,3,-39,-16,-46,-13]);
  poly(white,[-46,-13,-5,7,1,3,-39,-16],ink,.7);
  for(let j=0;j<2;j++){
   const x=-37+j*5,y=-12+j*2.5;
   box(j?trim:base,x,y-4,3.7,5);box(white,x-.5,y-5,4.7,1.5);box(rose,x+2,y-7,1,2)
  }
 }
 slab(44,-42,6,white,base,shade,dark);
 slab(45,-45,3,top,trim,trim,dark);
 if(food||shop){
  for(let j=0;j<8;j++){
   const x=-41+j*5.2,y=-39+2.6*j,odd=j%2;
   poly(odd?white:base,[x,y,x+5.2,y+2.6,x-4,y+7.6,x-9.2,y+5],odd?'#c5a575':shade,.48);
   c.beginPath();c.moveTo(x-9.2,y+5);c.lineTo(x-4,y+7.6);
   c.quadraticCurveTo(x-4,y+13.2,x-9.2,y+8.4);finish(odd?cream:shade,dark,.54)
  }
 }
 if(clinic||wc){
  for(const s of [-1,1]){
   c.save();c.transform(-s,.5,0,1,s*45,0);
   for(let j=0;j<7;j++)box(j%2?white:base,j*6.42,-41,6.5,4.2);
   c.restore()
  }
  slab(34,-48,3,white,base,shade);
 }else if(id==='balloons'||id==='cotton'){
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const x=s*44*j/4,z=11*s;
   poly(j%2?top:trim,[x,-23-5.5*j,x+z,-28.5-5.5*j,0,-60],shade,.56)
  }
 }else if(id==='pizza'||id==='coffee'){
  slab(37,-48,3,id==='coffee'?'#e4ab79':'#ffc77e',trim,shade);
  for(let i=-4;i<=4;i++){
   const x=i*4;
   ln('#91412780',.7,x-18,-39+x*.5,x+18,-57+x*.5)
  }
 }else if(arcade){
  slab(39,-48,3,base,'#54dfdf','#37acbe',dark);
  slab(30,-51,3,top,trim,'#be416b',dark)
 }
 if(shop)for(const s of [-1,1]){
  c.save();c.scale(s,1);
  poly('#ffb938',[-26,-54,-19,-57,25,-35,18,-32],null);
  poly('#fff4a6',[-26,-54,-24,-55,20,-33,18,-32],null);
  c.restore()
 }
 if(wc||clinic){
  // Box planters flank each entrance.
  for(const s of [-1,1]){
   c.save();c.translate(s*40,3);slab(6,-9,8,'#5e412f','#f98a50','#bf5439');
   for(let j=-1;j<=1;j++)oval(j===1?'#429544':'#85bc43',j*3,-12+Math.abs(j)*2,3.8,4.6,'#356d46',.7);
   for(let j=0;j<5;j++)oval(j%2?white:gold,4*cos(2.2*j),-12+2.4*sin(j*2.2),1.25,1.2,null);
   c.restore()
  }
 }
 oval('#41233d42',3,-44,18,6,null);
 oval(shade,0,-47,15,5,dark);oval(trim,0,-49,15,5,dark);
}
function emblem(c,id,g){
 const {ln,poly,box,oval,gradient,shine,star,slab,finish}=g;
 const cocoa='#763832';
 switch(id){
 case 'pizza':{
  c.save();c.translate(0,-70);c.rotate(.27);
  poly('#c56b2f',[-23,-9,20,-15,22,-11,1,23,-3,23,-23,-7],cocoa,1.4);
  c.beginPath();c.moveTo(-23,-10);c.quadraticCurveTo(0,-23,22,-15);c.lineTo(1,21);c.lineTo(-2,21);finish('#ec3b22',cocoa);
  c.beginPath();c.moveTo(-21,-9);c.quadraticCurveTo(0,-20,20,-14);
  c.lineTo(9,4);c.lineTo(9,10);c.quadraticCurveTo(7,14,6,9);c.lineTo(6,8);
  c.lineTo(0,19);c.lineTo(-20,-7);finish(gradient(-15,-15,8,14,'#ffffbf','#ffce3c','#ff9730'),'#d77224',.65);
  ln(cocoa,9,-23,-11,-15,-15,-3,-18,11,-19,22,-16);
  ln('#f39b43',6.9,-23,-11,-15,-15,-3,-18,11,-19,22,-16);
  ln('#ffe48d',2.2,-23,-13,-15,-16,-4,-20,10,-21,20,-18);
  for(const [x,y] of [[-11,-7],[10,-10],[-1,7],[0,-4]]){
   oval('#e62c20',x,y,4.3,4,'#a22621',.8);oval('#ff8b51',x-1,y-1.9,1.7,.92,null)
  }
  for(const [x,y] of [[-4,-12],[6,-1],[-6,1],[13,-6]])oval('#499731',x,y,2.2,1.3,'#1c662d',.55,-.65);
  c.restore();break
 }
 case 'popcorn':{
  const k=(x,y,r)=>{
   oval('#ffbd37',x,y,r,r,'#ad6025',.82);
   for(let i=0;i<4;i++)oval([cream,'#ffd352',cream,white][i],x+r*.52*cos(i*1.5),y+r*.52*sin(i*1.5),r*.57,r*.57,null);oval('#d28421',x,y,.8,1,null)
  };
  oval('#9f3a36',0,-76,19,6,cocoa);
  for(let j=0;j<3;j++)for(let i=-2+j*.5;i<=2-j*.5;i++)k(i*7.5+j%2,-80-j*6+sin(i*4)*2.5,4.5);
  c.beginPath();c.moveTo(-19,-76);c.quadraticCurveTo(0,-67,19,-76);c.lineTo(14,-51);
  c.quadraticCurveTo(0,-44,-14,-51);finish('#ffefc6',cocoa,1.1);
  for(let j=-2;j<=2;j++){
   const x=j*7.5,y=-72-j*j*.72,z=j*5.6;
   poly(j<2?'#ed3445':'#b72737',[x-2,y,x+2,y,z+1.64,-48.2-j*j*.62,z-1.64,-48.2-j*j*.62],null)
  }
  c.beginPath();c.moveTo(-19,-76);c.quadraticCurveTo(0,-67,19,-76);
  c.lineWidth=3;c.strokeStyle=white;c.stroke();
  oval('#c32b40',0,-60,10,7.5,cream,1.2);star(0,-60,6,gold,'#8c3a37');break
 }
 case 'cotton':{
  ln('#893c73',4.2,-4,-49,4,-79);ln(cream,2.8,-4,-49,4,-79);
  ln('#eb5472',1.5,-5,-52,-2,-50);ln('#eb5472',1.5,-4,-56,-1,-54);
  c.save();c.translate(3,-80);c.rotate(.27);
  const puffs=[[0,12,10],[-9,5,9],[9,5,9],[-8,-6,10],[8,-6,9],[0,-13,9]];
  for(const [x,y,r] of puffs)oval('#c44089',x,y,r+1,r+1,null);
  const pink=gradient(-10,-16,9,20,'#fffaf9','#ff9cd2','#fa66ad','#d44992');
  for(const [x,y,r] of puffs)oval(pink,x,y,r,r,null);
  for(const [x,y,r] of [[2,-13,7],[-7,-6,7],[6,-2,8],[-3,6,7]]){
   oval(gradient(x,y-r,x,y+r,'#fff2fa','#ff9bd2','#f679bc'),x,y,r,r*.86,null)
  }
  for(let j=0;j<12;j++)oval('#fffedf',sin(j*3.8)*13,cos(j*4.5)*15,1.16,1.2,null);
  star(14,-16,4,white,'#db82bf');star(-17,3,3.8,white,'#db82bf');
  c.restore();break
 }
 case 'coffee':{
  oval('#fff7e2',0,-51,24,7,cocoa);
  oval('#aa6945',0,-52,19,5,cocoa,.55);
  oval('#be8455',17,-67,11,9,cocoa,1.4);
  oval(white,17,-68,11,8,cocoa,.8);
  oval('#854631',18,-67,6.7,4.8,cocoa,.8);
  c.beginPath();c.moveTo(-20,-74);c.bezierCurveTo(-19,-42,16,-42,17,-74);
  finish(gradient(-20,-63,17,-63,'#f8cb89',white,'#f0d3a0','#c78462'),cocoa,1.2);
  oval(white,-1.5,-74,18.5,7.2,cocoa);
  oval('#81412c',-1.5,-73.5,16,5.4,'#e1a15d',1.2);
  oval('#be7040',-2,-73,13,4,null);oval('#f7ddae',-4,-74,4.3,1.9,null);
  oval('#f7ddae',2,-74,4.3,1.9,null);poly('#f7ddae',[-7,-74,5,-74,-1,-70],null);
  oval('#115e57',-3,-60,6.6,6.6,'#219981');oval(gold,-3,-60,2.5,4.3,null,0,.38);ln(cocoa,1,-4,-57,-4,-60,-2,-63);
  break
 }
 case 'fries':{
  for(let j=0;j<13;j++){
   c.save();c.translate(((j*5)%13-6)*2.38,-66);c.rotate(((j*5)%13-6)*.059+.075*cos(j*6));
   const h=22+sin(j*8)*8;
   poly(j%2?'#ffc52d':'#ffdf57',[-2,3,-2,-h,2.1,-h,2.1,3],'#c57421',.9);
   box('#fff8ac',-1.6,-h+.5,1,h);box('#eb8b15',1,-h+.8,1,h);c.restore()
  }
  c.beginPath();c.moveTo(-21,-76);c.quadraticCurveTo(0,-64,21,-76);c.lineTo(15,-51);
  c.quadraticCurveTo(0,-45,-15,-51);finish(gradient(-20,-59,16,-59,'#ea2e24','#ff6335','#d7232e','#ad142d'),cocoa,1.4);
  ln(gold,2.5,-20,-74,-12,-71,0,-69,12,-71,20,-74);
  ln('#ff9571',1.75,-17,-68,-13,-53);star(0,-59,8.7,gold,cream);break
 }
 case 'gifts':{
  slab(21,-72,22,'#ffea95','#ff635f','#bd275d');
  poly(gold,[-13,-68,-6,-65,-6,-53,-13,-56.5],'#ae4123',.6);
  poly('#e9a218',[6,-65,13,-68,13,-56.5,6,-53],'#ae4123',.6);
  slab(23,-78,7,'#ff98ac','#f8476b','#a91d48');
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   poly(gold,[6,-71,14,-75,14,-68,6,-64],'#b7562b',.75);
   poly('#ffeb79',[-15,-82,-7,-86,14,-74,6,-70],'#b7562b',.75);
   c.beginPath();c.moveTo(0,-79);c.bezierCurveTo(11,-100,26,-88,15,-81);c.quadraticCurveTo(8,-77,0,-79);
   finish('#ffbf21','#9b4c22',1);
   c.beginPath();c.moveTo(5,-80);c.quadraticCurveTo(18,-92,15,-84);finish('#d47419','#ffea79',1.1);
   c.restore()
  }
  oval(shine(0,-80,4,gold,'#ce5c22'),0,-80,4,3.8,cocoa);break
 }
 case 'toilets':
 case 'firstaid':{
  const aid=id==='firstaid';
  oval('#213d67',2,-69,24,22,ink,1.2);
  oval(white,-1,-70,24,22,ink,1.2);
  oval(gradient(-18,-82,10,-49,...(aid?['#32cfae','#077d83']:['#499fdf','#175194'])),-1,-70,21.4,19.5,null);
  if(aid){
   c.beginPath();c.moveTo(-1,-56);c.bezierCurveTo(-29,-73,-10,-90,-1,-78);
   c.bezierCurveTo(9,-90,27,-73,-1,-56);finish('#f44952',white,1.65);
   ln(white,2.2,-18,-70,-7,-70,-4,-75,0,-64,3,-72,5,-70,16,-70)
  }else{
   ln('#98dff7',1,-1,-82,-1,-58);
   for(const s of [-1,1]){
    const x=-1+s*9;
    oval(white,x,-79,2.85,2.85,null);
    ln(white,2.65,x-1.9,-60,x-1.9,-69,x+1.9,-69,x+1.9,-60);
    ln(white,2.1,x-5,-67,x-3,-74,x+3,-74,x+5,-67);
    if(s===1)poly(white,[x-1.8,-74,x+2,-74,x+5.4,-64,x-5.4,-64],null);
    else box(white,x-3,-74,6,9)
   }
  }
  break
 }
 case 'arcade':{
  slab(20,-57,6,'#463971','#6452b5','#302858');
  slab(21,-60,4,'#a987d1','#52e0dd','#3baeb6');
  oval('#362453',-3,-60,9,3);oval('#64427c',-3,-62,7,3);
  for(let j=0;j<3;j++)oval([gold,mint,rose][j],8+j*3,-56-j*2,2.8,1.8,ink,.6);
  star(17,-77,6,gold);star(-25,-67,4.3,'#83ffff');
  break
 }
 }
}
function moving(c,id,g,t){
 const {poly,oval,ln,shine,star}=g;
 for(const s of id==='arcade'?[-1,1]:[1]){
  for(let i=0;i<7;i++){
   const on=sin(t*5+i*1.4)>.12;
   oval(on?white:(id==='arcade'?rose:gold),s*(4+i*6),-18-i*3,on?1.4:1.16,1.25,null)
  }
 }
 if(id==='balloons'){
  const set=[[-20,-79,gold,'#c76729'],[18,-78,mint,'#12658a'],[2,-95,rose,'#af1c57'],[-9,-87,'#59cbff','#1a68bc'],[9,-85,'#ffb737','#db5510'],[0,-76,'#fa558d','#a8245b']];
  for(const [x,y] of set)ln(ink,.86,0,-49,x+sin(t*1.5+y)*2,y+6);
  for(const [x,y,f,d] of set){
   const u=x+sin(t*1.5+y)*2,v=y+sin(t*2+x)*1.3;
   poly(d,[u,v+9,u-2,v+14,u+2,v+14],ink,.62);
   oval(shine(u,v,12,f,d),u,v,9.8,12.7,ink,.8);
   oval('#ffffffc9',u-3.7,v-5,.95,2.2,null,0,.4)
  }
  ln('#ed3151',2.8,-4,-54,4,-52,0,-50)
 }
 if(id==='coffee'){
  c.save();c.lineCap='round';
  for(let i=0;i<3;i++){
   const y=-82+sin(t*2+i)*2,x=i*8-10,a=5*sin(t*2+i*1.6);
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+a,y-5,x-a,y-10,x+a*.64,y-15);
   c.strokeStyle='#fffae8e8';c.lineWidth=2.65;c.stroke()
  }
  c.restore()
 }
 if(id==='arcade'){
  const x=-5+8*sin(t*2),y=-81+1.8*sin(t*2)**2;
  ln(ink,7,-3,-62,x,y);ln('#a4cddb',5,-3,-62,x,y);ln(white,1.5,-4.5,-63,x-1,y);
  oval(shine(x,y,12,'#ff4151','#a41131'),x,y,11,11,ink,1.3);
  oval(white,x-4,y-5,2.5,1.7,null,0,-.67);
  star(8,-88,3.5+sin(t*2),white,'#582659')
 }
}
export function drawMarket(c,id,t=0,n=0){
 if(!Object.hasOwn(palette,id))return;
 c.save();c.lineCap=c.lineJoin='round';
 const g=shapes(c);
 let tile=tiles.get(id);
 if(!tile&&typeof document!=='undefined'){
  tile=document.createElement('canvas');tile.width=360;tile.height=414;
  const d=tile.getContext('2d');d.scale(3,3);d.translate(60,110);d.lineCap=d.lineJoin='round';
  const kit=shapes(d);building(d,id,kit);emblem(d,id,kit);
  tiles.set(id,tile)
 }
 if(tile)c.drawImage(tile,-60,-110,120,138);
 else{building(c,id,g);emblem(c,id,g)}
 moving(c,id,g,t+(n%17)*.43);c.restore()
}
