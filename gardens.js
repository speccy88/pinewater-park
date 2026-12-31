// SPDX-License-Identifier: GPL-3.0-only
// Pinewater Park. Original illustrated gardens, street furniture and landmarks.
// Cache complete static silhouettes. Moving details always follow park time.
const {sin,cos,PI}=Math,TAU=PI*2;
const navy='#283749',rust='#713e29',gold='#ffbb32',cream='#fff4cf',red='#ed4148',pine='#144d40';
const green=['#ddf681','#91d447','#288a49','#12524a'];
const copper=['#8af3d1','#269f96','#145663','#25394c'];
const wood=['#ffdf8b','#d0803d','#99512b','#5c3030'];
const stone=['#ffffe1','#e8c795','#b48366','#65525a'];
const metal=['#ffffc4','#ffc042','#da641a','#823733'];
const flowers=['#fffef4','#ff9eb5','#ef548a','#a33768'];
const large=new Set(['lighthouse','windmill','gazebo','dragon']);
const sprites=new Map();

function illustrate(c,id,r,layer,t,n){
 const yes=layer===0;
 c.save();c.lineCap=c.lineJoin='round';
 const flip=r&1?-1:1,alt=r>=2;
 if(flip<0)c.scale(-1,1);
 function grad(x,y,u,v,palette){
  const g=c.createLinearGradient(x,y,u,v);
  palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));return g
 }
 function paint(f,s,w=.8){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
 function points(xy){c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])}
 function poly(f,s,...xy){points(xy);c.closePath();paint(f,s)}
 function line(s,w,...xy){points(xy);paint(null,s,w)}
 function bead(x,y,a,b,f,s,w=.8,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);paint(f,s,w)
 }
 function ball(x,y,a,b,p,s=navy,angle=0){
  bead(x,y,a,b,grad(x-a*.58,y-b*.9,x+a*.42,y+b,p),s,.75,angle)
 }
 function post(x,y,h,w,p=wood){
  let f=grad(x-w,y,x+w,y,p);
  poly(f,p[3],x-w,y,x+w,y,x+w,y-h,x-w,y-h);
  bead(x,y-h,w,.44*w,p[0],p[3],.6)
 }
 function tier(x,y,w,h,p=stone){
  const f=grad(x-w,y,x+w,y,p),b=w*.42;
  bead(x,y,w,b,f,p[3]);c.fillStyle=f;c.fillRect(x-w,y-h,w*2,h);
  for(const v of [-w,w])line(p[3],.9,x+v,y-h,x+v,y);
  bead(x,y-h,w,b,grad(x-w,y-h-b,x+w,y-h+b,[p[0],p[1]]),p[3])
 }
 function shadow(w,b){
  bead(2,1,w,b,'#24392d38');bead(0,.6,w*.82,b*.79,'#23242d32')
 }
 function seam(s,f,w,...xy){line(s,w+1.8,...xy);line(f,w,...xy)}
 function star(x,y,R,fill=gold,stroke=rust){
  let p=[];for(let i=0;i<10;i++){let k=i%2?R*.45:R,a=i*PI/5;p.push(x+k*sin(a),y-k*cos(a))}
  poly(fill,stroke,...p)
 }
 function bloom(x,y,a,p=flowers){
  for(let i=0;i<5;i++){let u=i*TAU/5;bead(x+a*.53*cos(u),y+a*.51*sin(u),a*.53,a*.47,p[2],p[3],.45)}
  for(let i=0;i<5;i++){let u=i*TAU/5;bead(x+a*.52*cos(u)-.15,y+a*.49*sin(u)-.4,a*.44,a*.35,p[i%2?1:0])}
  bead(x,y,a*.4,a*.38,gold,rust,.4)
 }
 function leaves(x,y,a,b,p=green){
  ball(x,y,a,b,p,p[3]);
  const g=grad(x-a*.75,y-b,x+a*.6,y+b*.85,p);
  for(let j=0;j<15;j++){
   const u=j*2.4,d=Math.sqrt((j+.25)/15),X=x+cos(u)*a*d*.84,Y=y+sin(u)*b*d*.83;
   bead(X,Y,a*.23,b*.24,g);
   bead(X-.3,Y-b*.095,a*.14,b*.09,j%2?'#fff9af61':'#ffffff42',null,0,.42*cos(j))
  }
 }
 function flag(x,y,w,fill,u){
  let a=sin(u)*1.4;
  poly(fill,rust,x,y,x+w*.45,y-1+a,x+w,y+2+a,x+w*.72,y+5+a,x+w,y+9+a,x+w*.4,y+7+a,x,y+8);
  line('#ffe988',.8,x+1,y+1,x+w*.46,y+.15+a,x+w-2,y+2+a)
 }
 const wave=t*2.2+n*.39;
 if(yes)switch(id){
 case 'bin':
  shadow(12,5);tier(0,.4,8,2,copper);tier(0,-1.5,7.5,14,['#55dda0','#219e70','#196957','#154450']);
  for(let i=-2;i<=2;i++)line('#143b40a0',.8,i*2.6,-1-.17*i*i,i*2.6,-12-.17*i*i);
  tier(0,-15.5,8.8,2.3,copper);
  bead(0,-18,6.5,2.4,navy,cream,.65);
  ball(0,-7.5,4.1,4.1,[cream,'#fffcc7','#a2c976'],pine);
  line(pine,1,1,-9,-.7,-10,-2.3,-6.5,1,-5.8,1.8,-7);break;
 case 'sign':
  shadow(10,4);tier(0,0,6,4,stone);post(0,-3,39,2.3);ball(0,-43,3.3,3.3,metal,rust);
  for(let i=0;i<3;i++){
   c.save();c.translate(0,-37+i*10);c.scale(i===1?-1:1,1);c.transform(1,alt?.21:-.21,0,1,0,0);
   let f=[['#fff770','#f78c21'],['#5febdf','#127889'],['#ff8c6e','#d12a47']][i];
   poly('#883e25',rust,-10,-3,13,-3,20,1,13,6,-10,6);
   poly(grad(-6,-4,4,4,f),rust,-11,-4,13,-4,20,0,13,4,-11,4);
   line(cream,1.3,3,0,14,0,11,-2);line(cream,1.3,14,0,11,2);
   bead(-6,0,1,1,cream,rust,.5);c.restore()
  }break;
 case 'picnic':{
  shadow(24,10);
  const plank=(u,h,m,b,f)=>{
   const x=m+u,y=(m-u)/2-h;
   poly('#9d4c2b',rust,x,y,x-2*m,y-m,x-2*m,y-m+2,x,y+2,x+b,y-b/2+2,x+b,y-b/2,x,y);
   poly(f,rust,x,y,x-2*m,y-m,x-2*m+b,y-m-b/2,x+b,y-b/2);
   line('#ffeb9f',.8,x-.5,y-.5,x-2*m+1,y-m)
  };
  for(const s of [-11,11]){
   for(let j of [-1,1])seam(rust,'#ba683d',3,s+j*10,s/2-j*5,s-j*5,s/2+j*2.5-15);
   seam(rust,'#e59950',2.8,s-14,s/2,s+14,s/2-14)
  }
  for(let i of [-15,10])plank(i,8,14.3,5,'#f9bb60');
  for(let i=-3;i<3;i++)plank(i*2.5,16,15.5,2.5,alt?'#ffc365':i%2?'#ffcc6c':'#ee9a47');
  if(!alt){
   poly('#ff5d49',rust,-10,-13,3,-20,10,-17,-3,-10,-3,-6,-10,-9);
   for(let i=0;i<3;i++){let a=i*2;line('#fff0d9',.85,-9+a,-13+a*.5,4+a,-19+a*.5)}
   bead(-.5,-15,3.2,1.7,cream,rust,.55)
  }break;
 }
 case 'flag':
  shadow(8,4);tier(0,0,5,3);tier(0,-3,3.5,3,copper);post(0,-5,52,1.45,copper);
  ball(0,-58,2.75,2.75,metal,rust);break;
 case 'fence':
  bead(1,.5,21,3,'#33532750',null,0,.46);
  for(let y of [-6,-15])seam(rust,alt?'#ede4bc':'#c67c3b',3,-16,y-8,16,y+8);
  for(let i=-2;i<=2;i++){
   let x=i*8,y=x/2,h=i%2?20:22;
   poly(grad(x-3,y,x+3,y,alt?stone:wood),rust,x-3,y-1.5,x-3,y-h,x,y-h-4,x+3,y-h+2,x+3,y+1.5);
   line(cream,.75,x-2,y-3,x-2,y-h);
   for(let j of [-6,-15])bead(x,y+j,.85,.85,'#704025')
  }break;
 case 'statue':{
  shadow(17,7);tier(0,.5,14,4);tier(0,-3.5,10,10,copper);tier(0,-13,12,4);star(-2,-6,3.2);
  // Cast bronze heron on a stone column
  for(let i of [-3,3])seam(rust,gold,1.5,i,-16,i-1,-23,i+1,-30);
  poly('#be6318',rust,-8,-35,-16,-30,-6,-30);
  ball(-2,-32,11,6.5,metal,rust,-.12);
  poly(grad(4,-29,-13,-47,metal),rust,2,-28,-6,-31,-14,-39,-7,-37,-14,-45,-5,-41,-7,-47,1,-41);
  line('#fbf4ac',.85,-10,-42,-3,-36,0,-32);
  seam(rust,'#ffc746',4.4,5,-32,9,-37,5,-43,9,-48);
  line('#fff5a8',1,4,-33,7,-37,3.5,-43,7,-48);
  ball(10,-49,5,4,metal,rust);bead(11.7,-50,.95,.95,navy);
  poly('#e17821',rust,14,-51,25,-47,14,-47);if(alt)star(-2,-7,3.6,cream);break;
 }
 case 'anchor':
  shadow(17,8);tier(0,0,15,4);tier(0,-4,12,3,copper);c.save();c.translate(-1,-7);c.rotate(alt?.31:-.18);
  seam(navy,'#54808d',4,0,-1,0,-31);line('#c0e8db',1,-1,-2,-1,-30);
  for(let d of [-1,1]){
   seam(navy,'#335464',3.6,0,-1,d*9,-4,d*15,-12);
   poly('#568798',navy,d*19,-8,d*16,-19,d*8,-12);
   line('#c7fbdb',.8,d*15,-17,d*10,-13);
  }
  seam(navy,'#e79729',3,-12,-25,12,-25);
  for(let i=0;i<4;i++)line('#ffdf77',1.6,-2,-20+i*2,2,-22+i*2);
  bead(0,-34,5.5,5.5,null,navy,3.5);bead(0,-34,5.4,5.4,null,'#94bdba',1.3);c.restore();break;
 case 'cactus':
  shadow(15,7);bead(0,-1,14,6,'#ecad59','#ad6725');bead(-2,-2,11,4.5,'#ffce71');
  for(let i of [-1,1]){
   let y=i===1?-32:-24;
   seam(pine,'#52b64c',6.5,0,y+15,i*10,y+15,i*14,y+11,i*14,y);
   line('#c2e94f',1.8,0,y+14,i*10,y+14,i*13,y+11,i*13,y)
  }
  seam(pine,'#46aa53',11,0,-2,0,-44);
  for(let j=-1;j<=1;j++)line(j===1?'#25854c':'#a8e349',1.5,j*3,-1,j*3,-43,0,-47);
  for(let i=0;i<8;i++){let x=i%2?-2:2,y=-5-i*5;line('#f6f688',.95,x-1.5,y-1.7,x,y,x+1.2,y-1.7)}
  bloom(0,-49,4.5);bloom(14,-35,3.4);if(alt)bloom(-14,-27,3.4);
  for(let i=0;i<4;i++)ball(-10+6*i,3-i%2,2.3,1.7,stone,rust);
  break;
 case 'palm':{
  shadow(20,8);let x=0;
  for(let i=0;i<11;i++){
   let y=i*-4.1,w=4.5-i*.18,d=x+sin(i*.36)*1.5;
   poly(grad(x-w,y,x+w,y,wood),rust,x-w,y,x,y+1,x+w,y,d+w,y-5,d-w,y-5);
   line('#ffcb6c',.7,x-w+.65,y-1,x,y);x=d
  }
  c.save();c.translate(x,-44);
  for(let d of [-1,1]){
   c.save();c.scale(d,1);c.rotate(d===1?-.23:.1);
   poly(grad(1,-24,18,-4,green),pine,0,-1,0,-12,5,-19,11,-23,18,-23,25,-19,17,-18,15,-21,15,-17,9,-14,8,-17,8,-13,5,-4);
   line('#dcf96a',.9,1,-4,6,-16,12,-20,21,-20);c.restore()
  }
  for(let j=0;j<7;j++){
   c.save();c.rotate([-.88,.85,-.42,.36,0,.62,-.35][j]);c.scale(j%2===0?-1:1,1);
   let k=[23,21,28,24,26,15,19][j];c.scale(k/28,j===6?1.5:1);
   poly(grad(7,-8,18,9,j<4?green:['#b5ee52','#5cae38','#16714b']),pine,0,0,6,-7,13,-9,21,-6,26,0,28,8,21,2,20,-2,19,2,15,-1,14,-5,13,-1,9,-2,8,-5,7,-2);
   line('#eaf87e',.9,1,-1,10,-6,18,-5,25,2);c.restore()
  }
  for(let i=-1;i<=1;i++)ball(i*4.5,2+(i===0?3:0),3.45,4,alt?green:wood,rust);
  c.restore();break
 }
 case 'blossom':
  shadow(23,8);for(let j of [-1,1])seam('#663445','#944746',3.7,0,-12,j*12,-27,j*16,-39);
  poly(grad(-5,0,4,0,['#ce7658','#783845','#482c42']),'#46233a',-7,2,-3,-6,-4,-24,0,-40,5,-29,3,-15,4,-4,9,2,1,1,-2,4);
  for(let [x,y,w] of [[-11,-45,15],[12,-42,15],[0,-56,17],[-17,-34,11],[1,-38,14],[18,-37,11]]){
   leaves(x,y,w,w*.84,flowers);bloom(x-3,y-2,2.6);bloom(x+3,y+2,2.2)
  }break;
 case 'topiary':
  shadow(18,8);tier(0,0,14,5,wood);tier(0,-5,16,3,stone);bead(0,-8,14,5,pine);
  // A rabbit clipped from boxwood
  leaves(-11,-16,6,6);leaves(-3,-21,11,13);leaves(6,-16,6,8);
  ball(0,-47,4.3,12,green,pine,-.43);ball(8,-48,4.6,13,green,pine,.13);
  leaves(5,-34,11,10);leaves(13,-32,5,4);
  bead(8,-36,1.8,2.2,navy);bead(7.6,-37,.75,.75,cream);bead(17,-33,1.3,1.3,pine);
  bloom(-1,-42,3.8,alt?metal:flowers);break;
 case 'roses':
  shadow(23,9);
  for(let i=0;i<8;i++){
   let x=cos(i*2.4)*15,y=-10+sin(i*2.4)*6;
   leaves(x,y,8,7);bloom(x,y-4.6,4.4,['#ffe19a','#ff7261','#ef243f','#9a123e']);bloom(x-4,y-.5,2.4)
  }break;
 case 'pond':
  shadow(25,11);bead(0,-1,25,11,grad(-4,-12,5,9,['#1f546e','#10acb7','#85ecdd']),pine);
  for(let i=0;i<20;i++){let u=i*TAU/20;ball(cos(u)*23,-1+sin(u)*10,3.9+cos(3*u),2.8+sin(u*5)*.6,stone,'#716948',.35*cos(u))}
  for(let [x,y,k] of [[12,1,4],[-6,-4,5],[-12,2,5],[1,4,3]]){
   ball(x,y,k,k*.48,green,pine);line(pine,.65,x,y,x+k,y+.3)
  }
  bloom(-11,0,3.7);bloom(10,-1.7,3.5);
  for(let v=0;v<3;v++){let x=13+v*2.6,y=-15-4*sin(v*2);line(pine,1,x,-6,x-1,y);ball(x-1,y,1,3,wood,rust)}
  break;
 case 'lantern':
  shadow(10,4);tier(0,0,6,3);post(-4,-2,44,2.2);
  seam(rust,'#bf6c2d',2,-4,-34,7,-44);seam(rust,'#f8a33d',3,-11,-41,15,-46);
  line(navy,1.4,8,-44,8,-39);
  ball(8,-30,8.7,10.5,alt?copper:['#ffdb64','#ff8534','#f5322d','#952542'],rust);
  for(let i=-1;i<=1;i++)bead(8,-30,3.5+Math.abs(i)*3,10,null,'#ffce694f',.85);
  for(let y of [-41,-21])tier(8,y+1.5,4,2,copper);
  seam(rust,gold,1.2,8,-20,8,-17);poly(red,rust,8,-18,5.8,-12,10.2,-12);
  break;
 case 'parasol':{
  shadow(21,9);tier(0,0,6,3);post(0,-3,35,1.45);
  const colors=alt?['#20b9cc','#108698']:['#ef4046','#ae283b'];
  for(let i=0;i<12;i++){
   let a=(i+6)*PI/6,b=a+PI/6,m=(a+b)/2;
   let x=23*cos(a),y=-26+sin(a)*9,u=23*cos(b),v=-26+sin(b)*9;
   poly(i%2?'#e6b768':colors[1],rust,x,y,23*cos(m),-23+sin(m)*9,u,v);
   poly(i%2?cream:colors[0],rust,0,-42,x,y,23*cos(m),-26+sin(m)*9,u,v);
   line('#fff6b694',.65,0,-42,x,y)
  }
  ball(0,-42,2.55,2.65,metal,rust);break;
 }
 case 'gazebo':{
  shadow(44,19);tier(0,0,40,4);tier(0,-4,38,4,wood);tier(0,-8,35,2);
  for(let i=0;i<8;i++){
   let a=PI*(i+4)/4+PI/8,b=a+PI/4;
   let [x,y,u,v]=[32*cos(a),-11+15*sin(a),32*cos(b),-11+15*sin(b)];
   if(i!==5){
    for(let k=1;k<5;k++){
     let d=k/5,X=x+d*(u-x),Y=y+d*(v-y);
     seam('#974734',cream,1.5,X,Y,X,Y-11)
    }
    seam(rust,cream,2,x,y-11,u,v-11);
    seam('#7f3126','#ffc35d',1.5,x,y-12,u,v-12)
   }
   post(x,y,40,2.2,stone);tier(x,y,3.1,4);tier(x,y-33,3.6,4);
   line(rust,3,x,y-27,x+(u-x)/3,y+(v-y)/3-38);
   line(cream,1.7,x,y-27,x+(u-x)/3,y+(v-y)/3-38)
  }
  tier(0,-48,43,3,wood);
  for(let i=0;i<8;i++){
   let a=PI*(i+4)/4+PI/8,b=a+PI/4;
   function face(a,k){return [k*44*cos(a),-79+27*k+20*sin(a)*k]}
   const p=alt?['#ffca7a','#fb7753','#c83932','#861b38']:['#84edd9','#25b0af','#1a7387','#2c425e'];
   poly(grad(...face(a,.12),...face(b,1),p),navy,0,-80,...face(a,1),...face(b,1));
   for(let j=1;j<=4;j++)line('#15334977',.86,...face(a,j/5),...face(b,j/5));
   line('#fff7a9',1.1,0,-79,...face(a,1));line('#ffc85c',1.4,...face(a,1),...face(b,1));
   ball(...face(a,1),2.3,2.5,metal,rust)
  }
  tier(0,-76,8,3,wood);tier(0,-79,6.6,8,stone);
  for(let i=-1;i<=1;i++)ball(i*4,-81.5,1.15,2.85,copper,navy);
  poly(grad(-10,-86,8,-90,copper),navy,-10,-86,-1,-96,1,-96,10,-86,0,-83);
  ball(0,-96,2.8,3.5,metal,rust);break;
 }
 case 'lighthouse':{
  shadow(35,15);
  for(let i=0;i<18;i++){let a=i*TAU/18;ball(26*cos(a),11*sin(a)-2,7+2*sin(i),5+2*cos(i),stone,'#6a5753')}
  tier(0,-3,23,6,copper);
  for(let i=0;i<5;i++){
   let y=-9-13*i,w=20-1.6*i;
   poly(grad(-w,y,w,y,(i%2===1)!==alt?['#ffb58c','#f04436','#c02f2e','#9b1c34']:['#fffbe9','#fff9db','#dec5a6','#997e7c']),rust,-w,y,-w+1.6,y-13,-w/2,y-9,0,y-8,w/2,y-9,w-1.6,y-13,w,y,w/2,y+5,0,y+6,-w/2,y+5);
   if(i>0)ball(alt?4:-4,y-2,3.4,4.1,copper,cream)
  }
  ball(-6,-12,6,8,copper,navy);poly('#34485a',navy,-12,-12,0,-12,0,-3,-12,-5);bead(-3,-9,1.25,1.25,gold);
  tier(0,-73,16.5,4,copper);
  tier(0,-77,11.5,16,['#fffbe2','#ffe861','#ffb230','#c95525']);
  for(let i=-2;i<=2;i++)line(navy,1.9,i*5.6,-93,i*5.6,-77+(2-Math.abs(i))*2);
  for(let i=0;i<11;i++){let a=i*PI/10;line(navy,1.35,16*cos(a),-77+7*sin(a),16*cos(a),-84+7*sin(a))}
  bead(0,-84,16.3,7.5,null,navy,1.35);tier(0,-92,13.7,2,copper);
  poly(grad(-14,-93,14,-93,['#ffb666',red,'#8f263e']),navy,-14,-94,-6,-102,0,-106,6,-102,14,-94,7,-90,0,-89,-7,-90);
  line('#ffc477',1.5,-12,-94,-4,-102);ball(0,-107,2.8,3.4,metal,rust);break
 }
 case 'windmill':{
  shadow(36,15);tier(0,0,30,5,stone);
  poly(grad(-28,-16,27,-16,alt?wood:stone),rust,-27,-5,-17,-65,17,-65,27,-5,15,2,0,5,-15,2);
  for(let i=0;i<8;i++){
   let w=26-i*1.16,y=-10-6.8*i;
   line('#8b432655',1,-w,y,-w*.5,y+6,0,y+8,w*.5,y+6,w,y)
  }
  ball(-4,-12,6,9,wood,rust);poly('#79442a',rust,-10,-12,2,-12,2,2,-10,0);bead(-1,-8,1.25,1.25,gold);
  for(let j of [-1,1]){ball(j*15,-25,4,6,copper,navy);line(cream,.9,j*15,-30,j*15,-20);line(cream,.9,j*15-3,-25,j*15+3,-25)}
  tier(0,-54,22,4,wood);ball(0,-62,21,15,['#ffb767','#f85739','#b32736','#87253b'],rust);
  poly(grad(-14,-70,14,-70,['#ffca7e','#f74837','#a42334']),rust,-21,-62,-8,-77,0,-83,8,-77,21,-62,0,-67);
  ball(0,-83,3,4,metal,rust);
  for(let i=0;i<5;i++){let x=(i-2)*13;leaves(x,8-Math.abs(x)*.27,7,4.2);bloom(x,6-Math.abs(x)*.27,2.75)}
  break
 }
 case 'dragon':{
  shadow(41,18);tier(0,0,36,6,copper);tier(0,-6,33,4);
  const jade=alt?['#cfffd7','#37d79d','#0f9d8b','#146572']:green;
  seam(pine,'#55ac47',11,-15,-27,-31,-18,-43,-26,-43,-38);
  poly(gold,rust,-43,-36,-49,-40,-45,-47,-38,-41);
  for(let i=0;i<3;i++)poly(gold,rust,-22-i*4,-31+i*3,-30-i*4,-34+i*3,-28-i*4,-26+i*3);
  // Wing membrane, fingers and crest.
  for(let z=0;z<2;z++){
   c.save();c.translate(-6*z,-7*z);c.rotate(-.13*z);
   poly(grad(-38,-58,-12,-30,metal),rust,-7,-34,-15,-63,-40,-68,-34,-57,-39,-45,-27,-43,-21,-32);
   for(let [x,y] of [[-40,-68],[-39,-45],[-21,-32]])seam(pine,'#7dc549',1.8,-7,-34,-15,-63,x,y);
   c.restore()
  }
  ball(-3,-34,20,24,jade,pine,-.2);ball(4,-29,11,17,metal,rust,-.23);
  for(let i=0;i<4;i++)line('#b56a2c',1,-3,-20-i*5,5,-19-i*5,13,-21-i*5);
  for(let j of [-1,1]){
   let x=-2+j*15;ball(x,-22,9,10,jade,pine);ball(x+3,-13,10,6,jade,pine);
   for(let i=0;i<3;i++)ball(x+3+i*3.5,-10-i*.6,1.75,2.6,stone,rust,-.3)
  }
  for(let i=0;i<3;i++)poly(gold,rust,-12+i*5,-48-i*8,-23+i*5,-57-i*8,-9+i*5,-59-i*8);
  for(let d of [-1,1]){
   let x=9+d*12;
   poly(grad(x-5,-89,x+5,-90,metal),rust,x-5,-79,x-7,-88,x-5,-98,x+1,-88,x+5,-84,x+5,-78);
   poly(grad(x,-81,x+9*d,-73,jade),pine,x,-73,x+d*16,-83,x+d*10,-70,x,-67)
  }
  ball(9,-65,23,20,jade,pine);
  for(let x of [7,23]){
   ball(x,-67,6.1,8.5,[cream,'#fffefa','#bae5c5'],pine);
   bead(x+1.6,-66,3.8,5.8,navy);bead(x+2,-69,1.7,2,cream)
  }
  ball(19,-53,17,10,jade,pine);ball(25,-56,14,8,jade,pine);
  for(let x of [21,30])bead(x,-58,1.8,1,pine);
  line(pine,1.4,9,-54,14,-50,23,-48,32,-50);
  poly(cream,pine,15,-50,18,-46,20,-49);
  for(let [x,y] of [[-9,-42],[-12,-36],[1,-58]])bead(x,y,2.6,2.1,'#dffc6f');
  ball(-8,-33,6,10,jade,pine,-.6);ball(-2,-28,6,5,jade,pine);break
 }
 }
 if(!yes)switch(id){
 case 'flag':
  for(let i=0;i<3;i++)flag(1,-55+i*12,22-i*3,[red,'#13b7ba',gold][(i+(alt?1:0))%3],wave+i);
  break;
 case 'blossom':
  for(let i=0;i<5;i++){
   let v=(t*.17+n*.061+i*.2)%1;
   bead(Math.sin(i*2)*17+5*sin(9*v+i),-47+52*v,1.7,.98,'#ffccd5','#ef6e95',.35,v*8+i)
  }break;
 case 'pond':
  for(let i=0;i<3;i++){
   let x=-4+i*5+1.4*sin(i+wave),y=2-i*2;
   line('#d8ffff',.78,x,y,x+1.6+sin(wave+i)*1.3,y)
  }break;
 case 'lighthouse':{
  let k=cos(t*1.7+n);
  if(k>0){
   c.globalAlpha*=k;
   let x=9*sin(t*1.7+n);
   bead(x,-84,8,8,'#ffffbf69');star(x,-84,6.5,'#fffcd9','#ffeaa0')
  }break
 }
 case 'windmill':
  c.save();c.translate(0,-56);c.scale(.94,1);c.rotate(t*.51+.55);
  for(let i=0;i<4;i++){
   c.rotate(PI/2);
   poly(grad(-2,-43,10,-43,stone),rust,0,-15,0,-48,10,-48,9,-17);
   for(let j=0;j<6;j++)line(rust,.82,0,-18-j*5.7,9.7,-18-j*5.7);
   seam(rust,'#ec9c46',2.4,0,0,0,-50);line('#bc7340',1.2,5,-15,5,-48)
  }
  ball(0,0,6,6,wood,rust);ball(0,0,3.2,3.2,metal,rust);c.restore();break;
 }
 c.restore()
}
const moving=new Set(['flag','blossom','pond','lighthouse','windmill']);
export function drawGarden(c,id,t=0,n=0,rot=0){
 const r=rot&3,key=id+r;
 if(typeof document!=='undefined'){
  let sprite=sprites.get(key);
  if(!sprite){
   const big=large.has(id),s=big?2.5:3,w=big?128:72,h=big?148:116,top=big?116:100;
   const image=document.createElement('canvas');image.width=w*s;image.height=h*s;
   const g=image.getContext('2d');g.scale(s,s);g.translate(w/2,top);
   illustrate(g,id,r,0,0,0);
   sprite={image,w,h,top};sprites.set(key,sprite)
  }
  c.drawImage(sprite.image,-sprite.w/2,-sprite.top,sprite.w,sprite.h)
 }else illustrate(c,id,r,0,0,0);
 if(moving.has(id))illustrate(c,id,r,1,t,n)
}
