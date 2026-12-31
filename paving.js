// Pinewater Park. Original isometric paths. SPDX-License-Identifier: GPL-3.0-only
// Work on the square ground plane before projecting the final diamond.
const borders = {
 stone:  ['#f1d59b','#bc905e','#fff3cb'],
 brick:  ['#ba7250','#854531','#f6bc87'],
 deck:   ['#77442b','#6e452c','#e49b55'],
 cobble: ['#818089','#65606a','#e4dece'],
 gravel: ['#e8b972','#ae7a4d','#ffdc94'],
 slate:  ['#344753','#2c4146','#edc25b'],
 mosaic: ['#e1e0b3','#32647e','#fbdd89'],
 garden: ['#71903a','#516a29','#b7cf4a'],
 candy:  ['#ffedcc','#c76c68','#fff4da']
};
const outer=[true,true,true,true];
const stone=['#ecd29f','#f6dba5','#f8dfb0','#f5d99e','#edcb94'];
const brick=['#dc7959','#d86e50','#e48865','#d67253','#ec9066','#ce6147'];
const planks=['#d19354','#e2a861','#ce8348','#e5a458','#cc8146','#f1b66e'];
const cobble=['#b6bbc1','#bdb8b2','#a5a9b2','#c0c4c4','#aaadb6','#b7b4b4'];
const slate=['#566878','#526573','#5f7483','#536979','#586d80','#51616e'];
const pebbles=['#aa7447a0','#ffedacda','#b17a4775','#ffda8a','#c9944f','#ffeaa2'];
const icing=['#f4a0bb','#ffce8e','#9ce4cf','#91d5ee','#d3b3ec'];
const chips=['#f44d79','#fffdf0','#bc58a5','#2bb5ae','#f69042'];
const corners=[[0,-16],[32,0],[0,16],[-32,0]];
const shade=(key)=>{
 let n=Math.imul(key^0x91718,0x45d9f3b);
 n=Math.imul(n^n>>>16,0x45d9f3b);
 return ((n^n>>>16)>>>0)/4294967296
};
function stroke(c,color,width,...xy){
 c.beginPath();c.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function shape(c,color,...xy){
 c.beginPath();c.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
 c.closePath();c.fillStyle=color;c.fill()
}
function box(c,color,x,y,w,h){
 c.fillStyle=color;c.fillRect(x,y,w,h)
}
function dot(c,color,x,y,w,h=w){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function paver(c,color,x,y,w,h,gap=.45,cut=.55){
 const a=x+gap,b=y+gap,u=x+w-gap,v=y+h-gap;
 shape(c,color,a+cut,b,u-cut,b,u,b+cut,u,v-cut,u-cut,v,a+cut,v,a,v-cut,a,b+cut);
 stroke(c,'#fffad572',.65,a+.32,v-cut-.5,a+.32,b+cut,a+cut,b+.32,u-cut-.3,b+.32);
 stroke(c,'#4d313530',.6,a+cut+.4,v-.25,u-cut,v-.25,u-.25,v-cut,u-.25,b+cut+.4)
}
// Herringbone bonds are periodic across the boundaries of adjoining squares.
function herringbone(c){
 for(let i=-1;i<4;i++)for(let j=-1;j<4;j++){
  const phase=(i+j+8)%4;
  if(phase%2||phase===0&&j<0||phase===2&&i<0)continue;
  const color=brick[((i+4)%4*7+(j+4)%4*5)%6];
  const w=phase===0?16:8,h=24-w;
  paver(c,color,i*8,j*8,w,h,.42,.5);
  box(c,'#97393534',i*8+2,j*8+1.8,1.45,.6)
 }
}
function boards(c,r,edges){
 // On straight paths lay boards across the width, as on the pier.
 const cross=edges[0]+edges[2]>edges[1]+edges[3];
 c.save();
 if(cross){c.translate(32,0);c.rotate(Math.PI/2)}
 const h=32/6;
 for(let i=0;i<6;i++){
  const y=i*h;
  box(c,planks[Math.floor(r()*6)],.3,y+.23,31.4,h-.66);
  box(c,'#fff4ba94',.45,y+.24,31.1,.65);
  const start=4+r()*10;
  stroke(c,'#8c471b59',.62,start,y+2.4,start+6,y+2.15,start+12*r()+6,y+2.45);
  box(c,'#ffcf8172',4+r()*4,y+3.65,7+r()*9,.5);
  if(r()>.72)dot(c,'#8f481e6b',5+r()*22,y+3.2,1.1,.56);
  for(const x of [3,29]){
   dot(c,'#ffd592',x,y+2.55,.78);
   dot(c,'#68422f',x,y+2.25,.63)
  }
 }
 c.restore()
}
function pavingBlocks(c,r,dark){
 const count=dark?3:5,h=32/count,w=dark?16:32/3;
 for(let j=0;j<count;j++)for(let i=0;i<(dark?2:3)+(j%2);i++){
  const x=(i-(j%2)/2)*w,y=j*h;
  if(dark){
   paver(c,slate[Math.floor(r()*6)],x,y,w,h,.35,.5);
   stroke(c,'#b6d4ec24',.7,x+2,y+h-2,x+5,y+2)
  }else{
   paver(c,cobble[Math.floor(r()*6)],x,y,w,h,.32,.85+r()*.62);
   dot(c,'#fffce750',x+2.3,y+1.9,.9,.49);
   if(r()>.52)dot(c,'#514c572b',x+3+r()*4,y+3.7,.65,.55)
  }
 }
}
function medallion(c){
 // Glazed square tesserae around an eight-point compass rose.
 const shades=['#066f9e','#219cab','#1b86ad','#36b2bc'];
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const s=32/6,x=i*s,y=j*s;
  box(c,shades[(i*3+j+(i*j%3))%4],x+.26,y+.26,s-.52,s-.52);
  box(c,'#d7ffff70',x+.4,y+.4,s-.8,.5)
 }
 c.save();c.translate(16,16);
 for(let i=0;i<8;i++){
  const radius=i%2===0?14:15;
  shape(c,'#124f7c',0,-radius,4.4,-4,0,0,-4.4,-4);
  shape(c,'#fff6c9',0,1,-3.4,-4,0,1.75-radius,3.4,-4);
  shape(c,'#ffce60',0,-3,-1.65,-5.2,0,5-radius,1.65,-5.2);
  c.rotate(Math.PI/4)
 }
 dot(c,'#106c93',0,0,4.65);dot(c,'#ffca43',0,0,2.75);dot(c,'#fffcea',-.6,-.55,1.45);
 c.restore();
 for(const x of [0,32])for(const y of [0,32]){
  dot(c,'#ffefc1',x,y,5.3);dot(c,'#125c90',x,y,4);dot(c,'#ffa745',x,y,2.05)
 }
}
function stepping(c,r){
 for(let i=0;i<34;i++){
  const x=32*r(),y=32*r();
  dot(c,i%3?'#4e762c':'#9ebd42',x,y,1+r(),.95)
 }
 for(const [x,y,k] of [[0,0,2],[32,0,2],[0,32,2],[32,32,2],[0,16,1],[32,16,1],[16,0,1],[16,32,1],[16,16,0]]){
  const s=[9.7,5.4,7.95][k];
  c.save();c.translate(x,y);c.scale(s,s);
  shape(c,'#4e6627',-.95,-.51,-.35,-.85,.67,-.74,1,-.36,.96,.64,.43,1.03,-.45,1.04,-1,.64);
  shape(c,'#9c8766',-.92,-.58,-.35,-.96,.65,-.86,.97,-.44,.88,.54,.4,.93,-.43,.94,-.94,.6);
  shape(c,k===1?'#d9c692':'#efdda9',-.96,-.67,-.37,-1,.64,-.9,.93,-.51,.81,.44,.36,.79,-.45,.81,-.97,.45);
  stroke(c,'#fff4cd',.1,-.89,.17,-.9,-.63,-.33,-.94,.44,-.86);
  dot(c,'#b49b6959',.4,.28,.15,.1);dot(c,'#fff6dc',-.5,-.57,.19,.08);
  c.restore()
 }
 for(const [x,y] of [[7,9],[24,24]]){
  dot(c,'#315f2f',x,y,2.05,.87);dot(c,'#bfd93c',x-.4,y-.7,1.8,.76);
  dot(c,'#fff4cd',x+.9,y+.1,1.04);dot(c,'#ffad35',x+.8,y+.14,.48)
 }
}
function sweet(c,r){
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  if((i+j)%2===0)continue;
  const x=i*8,y=j*8;
  paver(c,icing[(i+3*j)%5],x,y,8,8,.18,1.25);
  dot(c,'#ffffff76',x+2,y+2,1.21,.68);
  dot(c,'#ffffff9b',x+3.9,y+1.86,.37)
 }
 for(let i=0;i<10;i++){
  const x=1+r()*29,y=2+r()*28;
  stroke(c,chips[i%5],1.07,x,y,x+1.39,y+(i%2?.83:-.83))
 }
}
// edges are exposed sides in clockwise order from the top-right.
export function drawPaving(c,style,x,y,tileIndex=0,edges=outer){
 if(!Object.hasOwn(borders,style))style='stone';
 const [base,side,lip]=borders[style];
 let z=tileIndex*70;
 const r=()=>shade(++z);
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 c.save();c.transform(1,.5,-1,.5,0,-16);
 // Slight underpaint covers antialiasing at joints between neighbouring tiles.
 box(c,base,-.52,-.52,33.04,33.04);
 c.beginPath();c.rect(0,0,32,32);c.clip();
 switch(style){
  case 'brick':herringbone(c);break;
  case 'deck':boards(c,r,edges);break;
  case 'cobble':pavingBlocks(c,r,false);break;
  case 'gravel':
   for(let i=0;i<80;i++){
    const u=32*r(),v=32*r(),s=.35+r()*.73;
    dot(c,pebbles[i%6],u,v,s,s*.73)
   }
   break;
  case 'slate':pavingBlocks(c,r,true);break;
  case 'mosaic':medallion(c);break;
  case 'garden':stepping(c,r);break;
  case 'candy':sweet(c,r);break;
  default:
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    box(c,stone[Math.floor(r()*5)],i*8,j*8,8,8);
    c.strokeStyle='#c5915e5c';c.lineWidth=.5;c.strokeRect(i*8,j*8,8,8)
   }
 }
 c.restore();
 for(let i=0;i<4;i++)if(edges[i]){
  const [u,v]=corners[i],[a,b]=corners[(i+1)%4];
  stroke(c,side,3.3,u,v,a,b);stroke(c,lip,2.25,u,v-1,a,b-1);
  if(style==='slate'||style==='deck'||style==='brick'){
   const n=style==='brick'?4:2;
   for(let k=0;k<n;k++){
    const t=(k+.5)/n,px=u+(a-u)*t,py=v+(b-v)*t;
    if(style==='brick')stroke(c,'#8d453c99',.71,px-.5,py-1.8,px+.5,py);
    else{dot(c,side,px,py-.89,.98,.74);dot(c,'#fff0ac',px,py-1.16,.55,.4)}
   }
  }
 }
 c.restore()
}
