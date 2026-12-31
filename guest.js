// Pinewater Park • original guest illustrations • SPDX-License-Identifier: GPL-3.0-only
// Bake the parts once at 6 pixels per world unit. The atlas size is independent
// of visitor count. Each walker is just three blits, plus an occasional balloon.
const density=6, looks=48, poses=20, tau=Math.PI*2;
const shirts=[
 ['#9a282a','#f24835','#ff8d56'],['#93420c','#ffad0a','#ffe965'],
 ['#203575','#2771ed','#6acbff'],['#933058','#f5528a','#ffb4cc'],
 ['#08605d','#0bb9a1','#80f8cd'],['#ac421b','#f97217','#ffc459'],
 ['#532587','#9053da','#c4a2ff'],['#63869e','#f5f6eb','#fffef4'],
 ['#1b5d44','#53b62c','#b2e851'],['#822341','#cf144d','#ff696d'],
 ['#134884','#13b6ee','#96f4ff'],['#28234a','#464387','#8f92e0']
];
const skin=[
 ['#b96843','#ffb579','#ffdc9f'],['#934726','#dc874b','#ffbf73'],
 ['#ac6346','#ffc29b','#ffe0be'],['#642e25','#9a5136','#d98651'],
 ['#96492a','#ed9961','#ffce8c'],['#4a2326','#804033','#bb7350']
];
const hair=[
 ['#43201e','#76341d','#b45a2b'],['#23192f','#35283b','#614456'],
 ['#7c3914','#ea9323','#ffe060'],['#392025','#563530','#805140'],
 ['#711e19','#c83f15','#ff852a'],['#1d2031','#2c2b40','#49506d'],
 ['#665168','#c0bab9','#fff3d9'],['#4b2315','#9d511b','#d3852f']
];
const pants=[['#172846','#2c5594'],['#30243e','#574568'],['#592c21','#9b5634'],['#123f54','#16718e']];
const cream='#fff5d5',ink='#2b2134';
function dot(g,col,x,y,r,h=r,rot=0){
 g.beginPath();g.ellipse(x,y,r,h,rot,0,tau);g.fillStyle=col;g.fill()
}
function stroke(g,col,w,...a){
 g.beginPath();g.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)g.lineTo(a[k],a[k+1]);
 g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function panel(g,col,x,y,w,h,r){
 g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function atlas(w,h,cols,rows,draw){
 const sheet=document.createElement('canvas');
 sheet.width=w*cols*density;sheet.height=h*rows*density;
 const g=sheet.getContext('2d');g.lineCap=g.lineJoin='round';
 const made=new Uint8Array(cols*rows);
 return function(c,i,x,y){
  const u=i%cols*w*density,v=Math.floor(i/cols)*h*density;
  if(!made[i]){
   g.setTransform(density,0,0,density,u,v);
   g.save();draw(g,i);g.restore();made[i]=1
  }
  c.drawImage(sheet,u,v,w*density,h*density,x,y,w,h)
 }
}
function shoes(g,i){
 const frame=i%(poses+1),a=frame*tau/poses,depth=i>=(poses+1)*pants.length?-1:1;
 const [dark,light]=pants[Math.floor(i/(poses+1))%pants.length];
 g.translate(7,8);
 dot(g,'#754d3739',.65,.15,5.15,1.96);
 dot(g,'#68372d54',.17,.2,3.85,1.19);
 // Keep the planted foot down while the other describes a raised arc.
 for(const side of [-1,1]){
  const x=-side*depth,step=Math.sin(a)*side,lift=frame===poses?0:Math.max(0,Math.cos(a)*side);
  const tx=x+step*1.75,ty=-1.34+side*.48+step*.7*depth-lift*1.31;
  const knee=x+.68*step+.75*lift;
  stroke(g,dark,2.05,x,-5.96,knee,-3.3-lift*.6,tx,ty);
  if(side>0)stroke(g,light,1.18,x-.27,-5.7,knee-.25,-3.52-lift*.6,tx-.2,ty-.38);
  dot(g,ink,tx+.29,ty+.43,1.52,.87);
  dot(g,side>0?'#fff7da':'#c7c9c4',tx+.35,ty+.22,1.33,.53);
  dot(g,side>0?light:dark,tx+.04,ty-.17,1.14,.59);
  dot(g,cream,tx+.85,ty-.1,.42,.32)
 }
}
function portrait(g,i){
 const back=i>=looks,m=i%looks,r=(m*23+7)%47;
 const cloth=shirts[m%shirts.length],trim=shirts[(m*5+3+Math.floor(m/12))%12];
 const face=skin[(r+Math.floor(m/6))%6],lock=hair[(m*3+Math.floor(r/5))%8];
 const style=(m*7+Math.floor(m/8))%11,wear=m%8,pack=r%3===0;
 const near=back?1:-1;
 g.translate(7,21);
 // Far sleeve, hand and torso.
 stroke(g,face[0],1.65,-near*2.35,-9.7,-near*3.1,-6.85);
 dot(g,face[1],-near*3.16,-6.75,.86,1.07);
 stroke(g,cloth[0],2.29,-near*2,-9.76,-near*2.79,-8.51);
 panel(g,cloth[0],-2.98,-11.39,5.97,6.66,1.63);
 panel(g,cloth[1],-2.69,-11.32,5.08,5.86,1.53);
 stroke(g,cloth[2],.65,-2.1,-7.2,-2.1,-9.35,-1.25,-10.27);
 if(wear===1||wear===6){
  for(const y of [-8.29,-6.54])stroke(g,wear===1?cream:trim[1],.8,-2.26,y-.29,0,y,2.37,y-.26)
 }else if(wear===2){
  for(const x of [-1.5,1.5])stroke(g,'#284876',.88,x,-10.57,x,-7.55);
  panel(g,'#315fa8',-2.34,-8.15,4.76,3.1,.73);
  panel(g,'#608dcb',-.8,-7.82,2.29,1.38,.45);
  dot(g,cream,-1.45,-7.79,.31);dot(g,cream,1.47,-7.79,.31)
 }else if(wear===4){
  stroke(g,cream,.52,.68,-9.47,.68,-5.73);panel(g,cloth[2],1.11,-8.35,1.15,1.12,.31)
 }else if(wear===0||wear===7){
  dot(g,cream,.76,-7.64,1.28);dot(g,trim[1],.9,-7.81,.74)
 }
 if(pack){
  if(back){
   panel(g,trim[0],-3.11,-10.68,5.58,5.66,1.56);
   panel(g,trim[1],-2.89,-10.45,4.86,4.68,1.42);
   panel(g,trim[0],-2.49,-8.09,4.08,2.3,.82);
   panel(g,trim[2],-2.48,-8.12,3.88,.66,.32);
   dot(g,cream,-1.63,-7.44,.29)
  }else{
   stroke(g,trim[0],.8,-1.43,-10.45,-1.25,-6.19);
   stroke(g,trim[0],.8,2.04,-10.51,2.11,-6.66)
  }
 }
 dot(g,face[0],.02,-11.04,1.7,1.21);
 if(style===4||style===9){
  dot(g,lock[0],-3.27,-13.27,1.98,2.86,.44);
  dot(g,lock[1],-3.7,-13.73,1.48,2.04,.4);
  dot(g,trim[1],-2.93,-14.84,.93)
 }
 dot(g,lock[0],0,-14.52,3.69,3.95);
 dot(g,lock[1],-.18,-14.96,3.37,3.36);
 if(!back){
  dot(g,face[0],.58,-13.65,3.01,3.18);
  dot(g,face[1],.8,-13.78,2.98,2.94);
  dot(g,face[2],.11,-13.47,1.86,2.21);
  dot(g,face[1],-1.92,-13.02,1.05,1.26);
  dot(g,face[0],-1.9,-13.03,.42,.56);
  dot(g,'#ed565244',.49,-12.46,.79,.48);
  if(m%9===0){
   stroke(g,ink,.48,-1.87,-14,3.52,-14.17);
   for(const x of [.48,2.97]){
    panel(g,'#202340',x-.86,-14.33,1.89,1.53,.55);
    stroke(g,'#76c7fe',.29,x-.43,-13.42,x+.02,-14)
   }
  }else{
   dot(g,ink,.62,-13.65,.42,.67);dot(g,ink,3.01,-13.68,.37,.59);
   dot(g,'white',.5,-13.87,.15);dot(g,'white',2.96,-13.91,.13)
  }
  stroke(g,'#78392b',.27,1.28,-12.16,1.9,-11.92,2.44,-12.26);
  dot(g,lock[1],-.34,-16.16,3.2,1.99,-.21);
  dot(g,lock[1],-1.51,-15.49,1.11,1.68,.53);
  dot(g,lock[2],-1.02,-16.8,1.67,.47,-.24)
 }else{
  dot(g,face[1],3.08,-13.43,.84,1.1);
  dot(g,lock[2],-1.03,-16.5,1.98,.84,-.24)
 }
 switch(style){
  case 0:case 7:case 9: // Panelled baseball cap.
   dot(g,trim[0],.01,-16.29,3.99,2.91);
   dot(g,trim[1],-.26,-16.52,3.62,2.56);
   dot(g,trim[2],-1.03,-17.62,1.78,.84,-.18);
   dot(g,trim[0],.05,-19.02,.69,.38);
   dot(g,trim[0],3.08,-15.57,2.65,.85,.04);
   dot(g,trim[1],3.14,-15.83,2.5,.58);
   if(!back)dot(g,cream,1.65,-17.17,.79,.9);
   else panel(g,trim[0],-2.04,-15.79,2.76,1.06,.53);
   break;
  case 1:case 6: // Curls.
   for(let j=0;j<6;j++){
    const a=j*.55-2.88,x=3*Math.cos(a),y=-15.02+2.65*Math.sin(a);
    dot(g,lock[0],x,y,1.49);dot(g,lock[1],x-.14,y-.28,1.33);
    dot(g,lock[2],x-.46,y-.89,.66,.29,-.26)
   }
   break;
  case 2:case 5:
   if(style===2){
    stroke(g,trim[1],1.03,-3.08,-14.87,-3.17,-16.46,-1.8,-18.2,.5,-18.33);
    dot(g,trim[0],-2.74,-13.99,1.55,1.9);
    dot(g,trim[1],-2.91,-14.29,1.27,1.56);dot(g,trim[2],-3.15,-14.74,.71,.76)
   }else{
    dot(g,trim[1],-1.27,-17.4,1.91,1.07);
    dot(g,lock[0],-1.5,-18.61,2.12,1.7);dot(g,lock[1],-1.68,-18.86,1.78,1.37);
    dot(g,lock[2],-2.32,-19.22,.84,.44,-.4)
   }
   break;
  case 3: // Sun hat.
   dot(g,'#a64f19',.18,-15.64,5.02,1.87);
   dot(g,'#ffdf77',.13,-15.99,5.06,1.73);
   panel(g,'#e39a28',-3.13,-18.97,6.21,3.34,1);
   dot(g,'#fff3a3',-.1,-18.59,3.04,1.06);
   stroke(g,trim[1],.82,-2.88,-16.95,-.8,-16.44,1.22,-16.48,2.9,-16.98);
   break;
  case 8:
   dot(g,lock[1],.86,-17.41,2.91,1.38,-.45);
   dot(g,lock[2],.12,-17.92,2.23,.42,-.39);
   break
 }
}
function arm(g,i){
 const m=i%looks,r=(m*23+7)%47,face=skin[(r+Math.floor(m/6))%6],cloth=shirts[m%12];
 g.translate(4,2);
 stroke(g,face[0],1.78,0,0,-.04,2.24,.52,3.55);
 stroke(g,face[1],1.3,-.2,.1,-.19,2.12,.36,3.34);
 dot(g,face[1],.58,3.61,.96,1);
 dot(g,face[2],.33,3.28,.53,.49);
 stroke(g,cloth[0],2.54,0,.04,.02,1.41);
 stroke(g,cloth[1],2.05,-.09,-.11,-.12,1.09);
 dot(g,cloth[2],-.37,-.19,.63,.46);
 if(m%11===3){ // A waffle cone with two scoops.
  stroke(g,'#995027',.93,1.02,3.44,2.01,1.92);
  dot(g,'#ea9e3e',1.76,2.29,.92,.61,.5);
  dot(g,'#d62b5c',2.24,1.46,1.2,1.05);
  dot(g,'#ff96bc',2.21,1.14,1.11,.89);
  dot(g,cream,2.45,.27,.83,.83)
 }
}
function balloon(g,i){
 const col=shirts[[0,2,1,3,5,6][i]];
 g.translate(6,7);
 dot(g,col[0],0,0,4.37,5.43);
 dot(g,col[1],-.27,-.41,3.94,4.84);
 dot(g,col[2],-.65,-2.02,3.12,2.81);
 dot(g,'#ffffffdb',-1.92,-2.71,.87,1.3,.47);
 dot(g,'#ffffffe6',-.32,-3.73,.54,.4);
 dot(g,col[0],0,5.37,.92,.68)
}
let feet,heads,sleeves,floaters;
export function guest(c,n,t,dx,dy){
 if(!feet){
  feet=atlas(14,11,poses+1,8,shoes);
  heads=atlas(14,19,12,8,portrait);
  sleeves=atlas(10,8,12,4,arm);
  floaters=atlas(12,14,6,1,balloon)
 }
 const id=n>>>0,m=id%looks,back=dy<0,near=back?1:-1;
 const walk=dx!==0||dy!==0;
 const phase=walk?(t*(8.35+(id%44)*.055)+(id%101)*.77)%tau:0;
 const step=Math.sin(phase),rise=walk?.7*(1-step*step):.13*Math.sin(t*3+m);
 c.save();
 if(dx<0)c.scale(-1,1);
 c.imageSmoothingEnabled=true;
 const frame=walk?Math.round(phase*poses/tau)%poses:poses;
 feet(c,frame+(poses+1)*((id>>>5)%4+(back?4:0)),-7,-8);
 c.translate(.11*step,-rise);
 const hasBalloon=id%17===3;
 if(hasBalloon){
  const bx=6.04+1.41*Math.sin(t*2.8+m),by=-26.4+.78*Math.sin(t*3.36+m);
  stroke(c,'#523744ba',.41,3.19,-6.57,4.46,-13.38,bx,by+5.6);
  floaters(c,(id>>>2)%6,bx-6,by-7)
 }
 heads(c,m+(back?looks:0),-7,-21);
 c.translate(near*2.57,-9.69);
 c.rotate(hasBalloon&&back?-.18:step*.42);
 sleeves(c,m,-4,-2);
 c.restore()
}
