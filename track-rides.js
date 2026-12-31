// SPDX-License-Identifier: GPL-3.0-only
// Original attractions. Coordinates are [east, depth, elevation] in local units.
// An arc-length table keeps linked cars together even on tight or steep bends.
const {sin,cos,PI,hypot,floor,ceil,max,min,abs,sqrt}=Math;
const tracks={
 timber:[[-62,87,11],[-102,47,11],[-132,17,22],[-148,-6,44],[-128,-32,82],[-98,-62,121],[-78,-80,127],[-57,-95,106],[-26,-114,58],[-6,-130,51],[14,-134,58],[46,-105,75],[68,-82,64],[103,-48,19],[130,-18,14],[146,5,26],[127,30,45],[98,51,55],[68,44,41],[40,16,16],[9,-16,12],[-22,-48,29],[-47,-55,40],[-69,-39,45],[-78,-11,33],[-58,17,18],[-6,55,44],[27,84,36],[19,120,14],[-4,138,11],[-30,118,11]],
 flume:[[-65,56,7],[-105,16,7],[-117,-3,10],[-94,-25,33],[-52,-65,74],[-20,-96,101],[3,-110,106],[26,-101,106],[46,-82,105],[46,-59,101],[34,-42,79],[-3,-5,14],[-15,9,6],[-11,29,6],[12,36,6],[46,3,7],[73,-22,7],[92,-23,7],[115,2,7],[107,16,7],[56,67,7],[11,112,7],[-12,109,7]],
 train:[[0,120,3],[-28,99,3],[-78,49,3],[-116,11,3],[-117,-8,3],[-85,-42,3],[-53,-48,3],[-30,-34,3],[-7,-40,3],[3,-83,3],[17,-102,3],[38,-91,3],[75,-54,3],[112,-17,3],[121,4,3],[98,29,3],[68,46,3],[39,47,3],[21,78,3],[15,108,3]],
 karts:[[-91,0,1],[-56,-43,1],[-14,-32,1],[4,-70,1],[21,-74,1],[88,-7,1],[87,13,1],[68,26,1],[31,17,1],[15,32,1],[9,77,1],[-12,80,1],[-77,20,1]]
};
const ink='#283744',white='#fffae6',amber='#ffbc32',red='#ea3332',teal='#009caa',wood='#713b28',sand='#ffcd79';
const add=([x,y,z],u,v=0,w=0)=>[x+u,y+v,z+w];
const up=(p,h)=>add(p,0,0,h);
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const screen=([x,y,z])=>y*.5-z;
function line(c,color,w,...pts){
 c.beginPath();for(const p of pts)c.lineTo(p[0],screen(p));c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function poly(c,color,...pts){
 c.beginPath();for(const p of pts)c.lineTo(p[0],screen(p));c.closePath();c.fillStyle=color;c.fill()
}
function oval(c,p,w,h,color){
 c.beginPath();c.ellipse(p[0],screen(p),w,h,0,0,PI*2);c.fillStyle=color;c.fill()
}
const mod=(v,k)=>v-k*floor(v/k);
function route(id){
 const pts=tracks[id],n=pts.length,k=20,steps=n*k,table=[];
 let len=0,duration=0,last=pts[0];
 for(let i=0;i<=steps;i++){
  const j=floor(i/k),t=i/k-j;
  const [a,b,d,e]=[-1,0,1,2].map(q=>pts[mod(j+q,n)]);
  const p=b.map((v,h)=>v+.5*t*(d[h]-a[h]+t*(2*a[h]-5*v+4*d[h]-e[h]+t*(-a[h]+3*v-3*d[h]+e[h]))));
  const dist=hypot(...p.map((v,h)=>v-last[h]));
  const speed=id==='timber'?(j>1&&j<6?32:j<2||j>=28?32:sqrt(max(780,130*(134-p[2])))):
   id==='flume'?(j>=9&&j<13?sqrt(440+105*(107-p[2])):25):id==='train'?43:67;
  len+=dist;duration+=dist/speed;table.push({p,len,duration});last=p;
 }
 function locate(v,key){
  let a=0,b=steps;
  while(b>a+1){const m=(a+b)>>1;if(table[m][key]<=v)a=m;else b=m}
  return [table[a],table[b],(v-table[a][key])/(table[b][key]-table[a][key])]
 }
 function point(s){
  const [a,b,f]=locate(mod(s,len),'len');return lerp(a.p,b.p,f)
 }
 function frame(s){
  const p=point(s),a=point(s-1.5),b=point(s+1.5),l=hypot(b[1]-a[1],b[0]-a[0]);
  const dx=(a[1]-b[1])/l,dy=(b[0]-a[0])/l;
  return (side=0,z=0)=>[p[0]+dx*side,p[1]+dy*side,p[2]+z]
 }
 function along(t){
  const [a,b,f]=locate(mod(t,duration),'duration');return a.len+(b.len-a.len)*f
 }
 return {frame,point,along,len,duration,sec:i=>table[i*k].duration};
}
function pennant(c,p,col){
 line(c,ink,2,p,up(p,17));line(c,amber,.85,add(p,-.6),add(p,-.6,0,17));
 poly(c,col,up(p,16),add(p,15,0,13),up(p,8));line(c,'#ffdd87',1,up(p,16),add(p,11,0,14));oval(c,up(p,17),1.6,1.6,amber)
}
function shrubs(c,p,w=9){
 oval(c,p,w+2,w*.5,'#16442753');
 for(let j=0;j<8;j++){
  let a=add(p,cos(j*2.4)*w*.7,sin(j*2.4)*w*.6,3+(j%2));
  oval(c,a,4,4,'#16664a');oval(c,add(a,-.5,0,1),3.6,3.3,'#5a9f39');
  oval(c,add(a,-1.3,0,2.6),2.6,1.6,'#bbdc57');if(j%2)oval(c,add(a,2,0,1),1.2,1.3,j%3?white:'#ff8023')
 }
}
function pine(c,p,h){
 oval(c,p,h*.34,h*.15,'#1b512e56');line(c,wood,h*.12,p,up(p,h*.42));
 for(let i=0;i<4;i++){
  const w=h*(.29-i*.045),q=up(p,h*(.17+i*.17));
  const left=add(q,-w),right=add(q,w),top=up(q,h*.33);
  poly(c,'#154c43',left,top,right,up(q,-w*.43));
  poly(c,i===3?'#71c54f':'#38874a',left,top,add(q,-w*.25,0,-w*.3),add(q,-w*.65,0,-w*.13));
  poly(c,'#a4d742',left,top,add(q,-w*.67,0,w*.25));
  line(c,'#286d44',w*.12,up(top,-w*.36),add(q,w*.62,0,w*.2));
 }
}
function stones(c,p,s=1){
 const q=(x,z)=>add(p,x*s,0,z*s);
 oval(c,p,11*s,4*s,'#364e4488');
 poly(c,'#66656a',q(-10,1),q(-7,8),q(2,10),q(10,4),q(9,-.5),q(3,-2),q(-6,-1));
 poly(c,'#ad9880',q(-10,1),q(-7,8),q(2,10),q(6,5),q(1,-.5),q(-7,0));
 poly(c,'#f4cf9d',q(-10,1),q(-7,8),q(2,10),q(6,6),q(-5,5));
}
function palm(c,p,h){
 const crown=add(p,-4,0,h);
 line(c,wood,4,p,up(p,h*.35),crown);line(c,'#dba053',2.4,add(p,-.7),add(p,-.7,0,h*.35),add(crown,-.7));
 for(let j=2;j<h;j+=3)line(c,wood,.8,add(p,-j/h*4-1,0,j),add(p,-j/h*4+1,0,j+.5));
 for(let i=0;i<8;i++){
  const a=i*2.4,r=17+sin(i*2)*3;
  const l=(m,d,z)=>add(crown,r*m*cos(a)-d*sin(a),r*m*sin(a)+d*cos(a),z);
  poly(c,i%2?'#1b7650':'#237535',crown,l(.45,-5,3),l(1,0,-7),l(.6,4,0));
  poly(c,i%2?'#6dbc39':'#9ad740',crown,l(.45,-5,3),l(1,0,-7),l(.5,0,3))
 }
 for(let i=-1;i<=1;i++)oval(c,add(crown,i*3,0,-1-abs(i)),2,2.5,i?'#ae522b':'#f4a932')
}
// The rear platform, its passengers and the nearer canopy occupy different depth slices.
function station(put,id){
 const [x,y,dir,h]=id==='timber'?[-64,85,1,10]:id==='flume'?[58,65,-1,6]:[-60,67,1,2];
 const q=(u,v,z)=>[x+(u-dir*v)*.707,y+(u*dir+v)*.707,z+h];
 const roof=id==='timber'?'#be3132':id==='flume'?'#0698a5':'#238363';
 const trim=id==='timber'?'#fc8054':id==='flume'?'#7bf3dc':'#8cdf87';
 put(y-48,c=>{
  poly(c,'#7e4d32',q(-34,-18,0),q(34,-18,0),q(34,17,0),q(-34,17,0));
  for(let i=-33;i<34;i+=3)line(c,sand,2.5,q(i,-17,0),q(i,16,0));
  for(let i=-30;i<=30;i+=15)line(c,wood,3,q(i,-13,0),q(i,-13,22))
 });
 put(y+38,c=>{
  poly(c,wood,q(-33,17,-h),q(33,17,-h),q(33,17,0),q(-33,17,0));
  const edge=dir*33;
  poly(c,'#a55730',q(edge,-17,-h),q(edge,17,-h),q(edge,17,0),q(edge,-17,0));
  for(let i=-33;i<34;i+=4)line(c,'#cc7d39',1.6,q(i,17,-h),q(i,17,8));
  for(const i of [-32,-16,0,16,32]){
   line(c,wood,3.4,q(i,14,0),q(i,14,22));line(c,sand,1.3,q(i-.5,14,.5),q(i-.5,14,22));
   line(c,sand,1.8,q(i-6,14,22),q(i,14,16),q(i+6,14,22))
  }
  for(let z of [1,8])line(c,sand,2,q(-33,17,z),q(33,17,z));
  poly(c,roof,q(-35,-19,21),q(35,-19,21),q(35,0,32),q(-35,0,32));
  poly(c,sand,q(edge,-19,21),q(edge,19,21),q(edge,0,32));
  poly(c,roof,q(-35,19,21),q(35,19,21),q(35,0,32),q(-35,0,32));
  for(let u=-34;u<35;u+=4)line(c,trim,1.3,q(u,19,21),q(u,0,32));
  line(c,white,2.5,q(-35,0,32),q(35,0,32));line(c,amber,2.6,q(edge,-19,21),q(edge,0,32),q(edge,19,21),q(-edge,19,21));
  for(let i=-34;i<33;i+=7)poly(c,(i+34)%2?white:amber,q(i,19,21),q(i+7,19,21),q(i+3.5,19,16));
  if(id==='train'){
   const p=q(edge,0,25);oval(c,p,6,6,ink);oval(c,p,5,5,white);line(c,ink,1,add(p,0,0,4),p,add(p,2,0,-1))
  }else pennant(c,q(-dir*25,0,32),id==='flume'?red:teal);
  shrubs(c,q(-24,22,-h));shrubs(c,q(24,22,-h))
 });
}

// Bridge carpentry. Trusses are placed in plan distance rather than slope distance.
function beams(c,a,b,w=2.65,shade=false){
 line(c,shade?'#522e29':'#623124',w+.85,a,b);
 line(c,shade?'#905034':'#c7793f',w-.2,a,b);
 line(c,shade?'#b8744c':'#ffcc79',w*.35,add(a,-.35,0,.5),add(b,-.35,0,.5))
}
function trestles(put,r,id){
 const timber=id==='timber',width=timber?6.5:8;
 const towers=[];
 for(let s=0;s<r.len;s+=1){
  const p=r.point(s),last=towers.at(-1)?.p;
  if(last&&hypot(p[0]-last[0],p[1]-last[1])<(timber?14:19))continue;
  const at=r.frame(s),h=p[2]-(timber?4:5),w=width+h*.076;
  const post=(side,z)=>at(side*(w-(w-width)*z/h),z-p[2]);
  towers.push({p,h,post});
  if(h<4)continue;
  put(-300,c=>{
   for(const side of [-1,1]){
    const base=post(side,0);oval(c,base,6,2.8,'#24403760');
    line(c,'#21443331',3.5,base,add(base,h*.31,h*.22))
   }
  });
  put(p[1]-.5,c=>{
   for(const side of [-1,1]){
    const base=post(side,0);
    oval(c,base,4,2.5,'#5e5144');oval(c,up(base,2),4,2,'#d6b48b');

    if(timber)beams(c,up(base,1),post(side,h),2.8,post(side,h)[1]<p[1]);
    else{
     line(c,'#2c495a',5,up(base,1),post(side,h));line(c,'#16848a',3.7,up(base,1),post(side,h));
     line(c,'#9ed3b4',1.35,add(base,-.85,0,1),add(post(side,h),-.85));
     line(c,'#c7985c',2,add(base,-2,0,4),add(base,2,0,4))
    }
   }
   beams(c,at(-width-2,-5),at(width+2,-5),3.3);
   for(let z=18;z<h-4;z+=19)beams(c,post(-1,z),post(1,z),1.9,true)
  });
 }
 for(let j=1;j<towers.length;j++){
  const a=towers[j-1],b=towers[j],h=min(a.h,b.h);
  if(h<9)continue;
  const side=a.post(1,0)[1]>a.p[1]?1:-1;
  put((a.p[1]+b.p[1])*.5+.1,c=>{
   for(let z=3;z<h-5;z+=19){
    const hi=min(h,z+19);
    beams(c,a.post(side,z),b.post(side,hi),1.7,true);
    if(timber||z%2)beams(c,a.post(side,hi),b.post(side,z),1.7);
    beams(c,a.post(side,hi),b.post(side,hi),2.05)
   }
  })
 }
 if(timber){
  for(let i of [6,11,17]){
   const p=r.frame(r.along(r.sec(i)))(-8);
   put(p[1],c=>pennant(c,p,i===11?teal:red),2)
  }
 }
}
function circuit(put,r,id){
 const isFlume=id==='flume',rail=id==='train',timber=id==='timber',karts=id==='karts';
 const count=ceil(r.len/3.1),step=r.len/count,width=isFlume?9:karts?12:rail?6:5;
 const paths=Array.from({length:count},(_,i)=>r.frame(i*step));
 const all=paths.map(f=>f());all.push(all[0]);
 put(-300,c=>{
  if(!karts)line(c,'#37523052',width*2+4,...all.map(([x,y,z])=>[x+z*.32,y+z*.21,0]));
  if(rail){
   line(c,'#775940',width*2+6,...all);
   line(c,'#caa072',width*2+4,...all)
  }
 });
 if(isFlume||timber)trestles(put,r,id);
 for(let i=0;i<count;){
  const p=paths[i](),d=p[1],near=paths[i](1)[1]>d?1:-1;
  let j=i+1;
  while(j<count&&bucket(paths[j]()[1])===bucket(d)&&j<i+9)j++;
  const f=paths.slice(i,j);f.push(paths[j%count]);
  const k=i;
  put(d,c=>{
   function strip(offset,z,col,w){line(c,col,w,...f.map(q=>q(offset,z)))}
   function ribbon(a,b,h1,h2,col){poly(c,col,...f.map(q=>q(a,h1)),...f.map(q=>q(b,h2)).reverse())}
   if(karts){
    ribbon(-14,14,-1,-1,'#433e38');ribbon(-13.5,13.5,0,0,'#f2d49c');ribbon(-width,width,0,0,'#4b535c');strip(-width,0,ink,1.3);strip(width,0,ink,1.3);
    for(let u=0;u<f.length-1;u++){
     const a=f[u],b=f[u+1];
     if((k+u)%4<2)line(c,'#ffee9566',.8,a(),b());
     for(const side of [-1,1]){
      poly(c,(k+u)%4<2?red:white,a(side*12),b(side*12),b(side*9.4),a(side*9.4));
      line(c,white,.45,a(side*9),b(side*9))
     }
    }
   }else if(isFlume){
    ribbon(-9,9,-4,-4,'#9f663e');ribbon(9*near,9*near,-5,2,'#78432f');
    strip(9*near,-2,'#bc7242',2.5);strip(-9*near,0,'#77402b',4.5);
    ribbon(-9,9,0,0,'#0394bf');ribbon(-6,6,0,0,'#28d7ee');
    for(let u=0;u<f.length-1;u++){
     const a=f[u],b=f[u+1];
     if((k+u)%3)line(c,'#c6faff',.9,a(-6),b(-6));
     if((k+u)%5===0)line(c,'#ebffff',1,a(3),b(2));
     if((k+u)%2===0)line(c,'#543529',1,a(9*near,-4),a(9*near,2));
    }
    for(let side of [-near,near]){
     strip(side*9,1,'#87502a',3);strip(side*9,2,'#f6ad58',2.4);strip(side*9,2.7,white,.7)
    }
   }else{
    if(timber){
     ribbon(-6,6,-4,-4,wood);ribbon(6*near,6*near,-5,0,'#8e4428');
     strip(6*near,-3.6,sand,1.5);
    }
    for(let u=0;u<f.length-1;u++){
     if(rail&&(k+u)%2)continue;
     line(c,'#542d27',rail?3:2.3,f[u](-width-2,-1),f[u](width+2,-1));
     line(c,rail?'#a46937':sand,rail?1.85:1.55,f[u](-width-2,-.5),f[u](width+2,-.5))
    }
    for(let side of [-near,near]){
     strip(side*width,-.35,timber?'#233442':'#3f3a3a',2.8);
     strip(side*width,.45,timber?'#169c87':'#969ba0',1.8);
     strip(side*width,1.15,white,.78)
    }
   }
  },1);
  i=j
 }
}
function tunnel(put){
 // The portal lines up with the 45-degree straight section of the track.
 const q=(u,v,z)=>[75+(u-v)*.7071,-54+(u+v)*.7071,z];
 put(-83,c=>{
  poly(c,'#645245',q(-48,-20,0),q(27,-20,0),q(27,-20,32),q(-48,-20,32));

  for(let i=-6;i<6;i++)stones(c,q(i*7,-15,2),1.6)
 });
 put(-29,c=>{
  poly(c,'#846e5a',q(-46,23,0),q(-32,13,34),q(1,17,42),q(29,22,26),q(35,29,0));
  for(let j=0;j<3;j++)for(let i=-4;i<=2;i++)stones(c,q(i*10+(j%2)*3,24-j*4+3*sin(i+2*j),3+j*9+2*sin(i)),1.23+.26*sin(i*j));
  for(let i=-3;i<=2;i++)stones(c,q(9*i,7,28),1.5);
  for(let i=-2;i<=1;i++)stones(c,q(11*i,5,37),1.35);
  for(let i=-3;i<=1;i++)pine(c,q(i*12,2,34+4*cos(i)),35+12*sin(i*2+2));
  for(let i=-3;i<=2;i++)shrubs(c,q(i*13,28,0));

  const mouth=[q(30,-12,0),q(30,12,0)];
  for(let i=0;i<=12;i++)mouth.push(q(30,12*cos(i*PI/12),15+12*sin(i*PI/12)));
  poly(c,'#272334',...mouth);
  for(let j of [-6,6]){
   line(c,'#6e6361',2,q(23,j,3),q(32,j,3));
   line(c,'#d3d4bd',1,q(28,j,3),q(32,j,3))
  }
  for(let i=0;i<4;i++)for(let v of [-1,1]){
   const lo=q(31,12*v,i*4.5),hi=q(31,19*v,i*4.5);
   line(c,'#50433c',5,lo,hi);line(c,'#d19357',3.6,lo,hi);line(c,'#f6c87a',1,up(lo,1.5),up(hi,1.5))
  }
  for(let i=0;i<12;i++){
   const arc=(j,r)=>q(31,r*cos(j*PI/12),15+r*sin(j*PI/12));
   poly(c,i%2?'#d9a573':'#f4c689',arc(i,12),arc(i,19),arc(i+1,19),arc(i+1,12));
   line(c,wood,.6,arc(i,12),arc(i,19))
  }
  poly(c,white,q(31,-3,35),q(31,3,35),q(31,2,25),q(31,-2,25));
 })
}
function raceway(put,r){
 // Finish checkerboard, truss, lamps and pennants.
 const s=r.along(r.sec(12)),q=(u,v,z)=>r.frame(s+u)(v,z);
 put(30,c=>{
  for(let u=-2;u<2;u++)for(let v=-5;v<5;v++)
   poly(c,(u+v)%2?ink:white,q(u*2,v*2,0),q(u*2+2,v*2,0),q(u*2+2,v*2+2,0),q(u*2,v*2+2,0))
 },2);
 put(49,c=>{
  for(let i of [-1,1]){
   line(c,ink,4,q(0,i*15,0),q(0,i*15,26));line(c,amber,2,q(0,i*15,0),q(0,i*15,26));
   const p=q(0,i*15,24);
   line(c,ink,1.5,p,up(p,16));
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    const f=(dx,dz)=>add(p,dx*2.7,0,16-dz*2.6+.8*sin(dx));
    poly(c,(j+k)%2?white:ink,f(j,k),f(j+1,k),f(j+1,k+1),f(j,k+1))
   }
  }
  line(c,ink,8,q(0,-16,22),q(0,16,22));
  for(let i=-2;i<=2;i++){const p=q(0,i*6,22);oval(c,p,2.4,2.4,'#07976a');oval(c,up(p,.5),1.7,1.7,'#86ff7d')}
 });
 for(let i of [1,3,4,6,7,10,11]){
  const q=r.frame(r.along(r.sec(i)));
  for(let j=-2;j<=2;j++){
   const p=r.frame(r.along(r.sec(i))+j*6)(-15);
   put(p[1],c=>{
    for(let z=1;z<5;z+=2){
     const a=up(p,z);oval(c,a,3.7,2.3,ink);oval(c,up(a,.7),3.3,1.6,j%2?red:white);oval(c,up(a,.7),1.6,.8,ink)
    }
   },2)
  }
  if(i===1||i===4||i===6){
   const p=q(-18);
   put(p[1],c=>{
    line(c,ink,2,p,up(p,33));line(c,'#93bfbb',1,add(p,-.5),add(p,-.5,0,33));
    line(c,ink,6,add(p,-6,0,32),add(p,6,0,32));
    for(let x=-6;x<=6;x+=4){oval(c,add(p,x,0,32),1.8,1.8,'#ffe273');oval(c,add(p,x,0,32.3),1.35,1.35,white)}
   },2)
  }
 }

 // Tiered gallery with canopy and spectators inside the north bend.
 const w=(u,v,z)=>[30+(u-v)*.707,-36+(u+v)*.707,z];
 put(-30,c=>{
  for(let j=0;j<3;j++){
   const d=(u,v,z)=>w(u,v-7+j*6,z+14-j*5);
   poly(c,wood,d(-21,0,-14+j*5),d(21,0,-14+j*5),d(21,0,0),d(-21,0,0));
   line(c,sand,4,d(-21,0,0),d(21,0,0));
   for(let i=-2;i<=2;i++){
    const p=d(i*8,0,3);rider(c,p,2+i+j,-1)
   }
  }
  for(let i of [-20,20]){
   line(c,ink,2,w(i,6,0),w(i,6,28));line(c,sand,1,w(i,6,0),w(i,6,28));
  }
  for(let i=-4;i<4;i++)poly(c,i%2?red:white,w(i*5.5,-11,32),w((i+1)*5.5,-11,32),w((i+1)*5.5,7,28),w(i*5.5,7,28));
  line(c,amber,1.5,w(-22,7,28),w(22,7,28));line(c,white,2,w(-22,-11,32),w(22,-11,32));
 });
 for(let x of [-37,37])put(-2,c=>{shrubs(c,[x,-2,0],11);pennant(c,[x,-2,4],x<0?red:teal)})
}
function decor(put,r,id){
 if(id==='karts'){raceway(put,r);return}
 station(put,id);
 if(id==='train'){
  tunnel(put);
  put(-200,c=>{
   const p=[-1,17,0];
   oval(c,p,35,16,'#af874c');oval(c,up(p,1),33,15,'#04949e');oval(c,up(p,1.5),30,13.5,'#24d2dd');
   for(let j=0;j<12;j++){
    const a=j*2.4,k=add(p,cos(a)*22,sin(a)*17,2);
    line(c,'#befff7',.8,k,add(k,5))
   }
   for(let j=0;j<10;j++)stones(c,add(p,cos(j*.625)*32,sin(j*.625)*30),.62+.3*sin(j+1));
  });
  for(const [x,y,h] of [[-72,-13,43],[-54,-15,33],[-38,-6,51],[-47,13,40],[-50,27,23],[-91,-9,28],[35,3,38],[60,15,41],[77,5,32],[18,51,28],[-5,80,26],[-22,69,35]])put(y,c=>{pine(c,[x,y,0],h);shrubs(c,[x,y+4,0])});
 }else if(id==='flume'){

  // Whitewater basin, guide rails and a red lantern tower above the log chute.
  put(-212,c=>{
   const p=[-11,15,2];
   oval(c,p,26,16,wood);oval(c,up(p,1),25,15,'#d79456');oval(c,up(p,2),23,14,'#0987aa');
   oval(c,up(p,3),21,13,'#25d9ea');
   for(let i=0;i<25;i++){
    const a=i*2.4,b=add(p,19*cos(a),22*sin(a),3);
    oval(c,b,2+cos(i)*1.6,.8,sin(i)>.15?'#d9ffff':'#65f4ff')
   }
  });
  put(-68,c=>{
   const p=[8,-60,0];
   const q=(x,z)=>add(p,x,0,z);
   for(let i=0;i<7;i++){
    const w=12-i,lo=i*12,col=i%2?'#ef4235':'#fff6d2';
    poly(c,i%2?'#a23032':'#bba795',q(-w,lo),q(w,lo),q(w-1,lo+12),q(-w+1,lo+12));
    poly(c,col,q(-w,lo),q(w*.33,lo),q((w-1)*.33,lo+12),q(-w+1,lo+12));
    if(!i||i===4||i===6){oval(c,q(-1,lo+5),1.6,2.5,ink);oval(c,q(-1.5,lo+5.6),.8,1.3,teal)}
   }
   line(c,ink,4,q(-9,84),q(9,84));line(c,amber,1.3,q(-9,85),q(9,85));
   poly(c,'#ffae18',q(-6,86),q(6,86),q(6,97),q(-6,97));oval(c,q(-1,91),3.3,5,white);
   for(let u of [-6,3,6])line(c,ink,1.6,q(u,84),q(u,97));
   poly(c,'#b62a2e',q(-9,96),q(9,96),q(0,104));poly(c,'#ff5841',q(-9,96),q(1,96),q(0,104));
   line(c,ink,1.4,q(-8,96),q(8,96));oval(c,q(0,104),1.5,1.5,amber);
   for(let i of [-1,0,1])stones(c,add(p,i*10,3,0),1.1);
  });
  for(let [x,y,h] of [[-68,-13,46],[-82,8,38],[-48,11,28],[7,-71,35],[77,16,38],[88,2,26],[1,80,25]]){
   put(y,c=>{stones(c,[x-3,y,0],1.3);palm(c,[x,y,0],h);shrubs(c,[x+1,y+3,0])})
  }
  for(let [x,y] of [[-39,15],[-33,40],[-17,52],[7,59],[31,37],[56,-23],[15,-3]])put(y,c=>{stones(c,[x,y,0],1.2);shrubs(c,[x+7,y+3,0])});
 }else{
  for(let [x,y] of [[0,-57],[26,-62],[41,-42],[29,-22],[-120,11],[-106,13],[-48,-12],[-29,-4],[-9,14],[103,-4],[83,22],[64,9],[41,63],[42,88],[-7,97]])put(y,c=>{pine(c,[x,y,0],(y<-20?41:21)+7*sin(y));shrubs(c,[x+3,y+4,0])});
 }
}

// Static geometry is grouped by local depth. Cache the measured bounding boxes
// once per attraction, sharing them across thumbnails, previews and built rides.
const bucket=d=>max(0,min(15,floor((d+150)/20)));
const cache=new Map();
function store(list){
 let left=1e6,right=-1e6,top=1e6,bottom=-1e6;
 function take(x,y,rx=0,ry=0){left=min(left,x-rx);right=max(right,x+rx);top=min(top,y-ry);bottom=max(bottom,y+ry)}
 const measure={lineTo:take,ellipse:take,beginPath(){},fill(){},closePath(){},stroke(){}};
 const sorted=list.sort((a,b)=>a.order-b.order||a.d-b.d);
 for(const f of sorted)f.draw(measure);
 if(!sorted.length)return null;
 const x=floor(left)-5,y=floor(top)-5,w=ceil(right)+5-x,h=ceil(bottom)+5-y,scale=2.5;
 const tex=typeof document==='undefined'?new OffscreenCanvas(ceil(w*scale),ceil(h*scale)):document.createElement('canvas');
 tex.width=ceil(w*scale);tex.height=ceil(h*scale);
 const c=tex.getContext('2d');c.setTransform(tex.width/w,0,0,tex.height/h,-x*tex.width/w,-y*tex.height/h);c.lineCap='round';c.lineJoin='round';
 for(const f of sorted)f.draw(c);
 return {tex,x,y,w,h}
}
function prepare(id){
 const r=route(id),bins=Array.from({length:16},()=>[]);
 function put(d,draw,order=0){bins[bucket(d)].push({d,draw,order})}
 circuit(put,r,id);decor(put,r,id);
 const fixed=bins.map(store);
 return {r,fixed}
}
const liveries=[
 ['#e33537','#962546','#ff9267'],['#0d9cce','#104e87','#55e5fd'],['#ffa413','#c15b15','#ffec77'],
 ['#18bc86','#036969','#a7ff9c'],['#f45887','#98264e','#ffb397'],['#8663eb','#493392','#ce8bff']
];
function rider(c,p,i,dir){
 const sk=['#ed9b60','#ffc281','#ad6b41'][i%3];
 oval(c,p,2.9,3,liveries[(i+1)%6][0]);oval(c,up(p,3),2.45,2.7,sk);oval(c,up(p,4.6),2.6,1.65,i%3?'#402833':'#925225');
 oval(c,add(p,dir*1.4,0,2.75),.41,.5,ink);
}
function vehicle(c,id,r,s,lane,index,col){
 // Front and rear axles locate body, wheels and seats independently.
 const [paint,dark,trim]=liveries[col],kart=id==='karts',train=id==='train',flume=id==='flume';
 const half=kart?6:train?10:flume?10:6,w=kart?3.7:flume?5.5:train?6:5;
 const rear=r.frame(s-half),front=r.frame(s+half),mid=r.frame(s);
 const dir=front()[0]>rear()[0]?1:-1,near=mid(1)[1]>mid()[1]?1:-1,end=front()[1]>rear()[1]?1:-1;
 function q(u,v,z){
  const a=rear(v+lane,z),b=front(v+lane,z);
  return lerp(a,b,.5+u/(half*2))
 }
 function box(a,b,d,h,z,edge,face,top){
  const e=end===1?b:a;
  poly(c,face,q(e,-d,h),q(e,d,h),q(e,d,z),q(e,-d,z));
  poly(c,edge,q(a,near*d,h),q(b,near*d,h),q(b,near*d,z),q(a,near*d,z));
  poly(c,top,q(a,-d,z),q(a,d,z),q(b,d,z),q(b,-d,z));
  line(c,white,.65,q(a,near*d,z),q(b,near*d,z))
 }
 if(kart){
  oval(c,q(0,0,0),7,4,'#1b2339a8');
  for(const i of [-4,4])for(const side of [-1,1]){
   const p=q(i,side*4,2.1);oval(c,p,2.15,2.15,'#181e2b');oval(c,up(p,.55),1.22,1,'#535363')
  }
  box(-5,6,3.3,1,3,dark,paint,paint);
  line(c,trim,1.7,q(-3,near*3.3,3),q(5.6,near*3.3,3));line(c,paint,2,q(-5,-4,5),q(-5,4,5));
  line(c,white,1.7,q(1,0,3.3),q(6,0,3.3));
  const p=q(-1,0,7);oval(c,p,3.75,3.75,ink);oval(c,up(p,.6),3.55,3.3,paint);
  oval(c,add(p,-1,0,2),1.9,1.1,trim);oval(c,add(p,dir,0,-.3),2.75,1.45,ink);
  line(c,'#b7eef8',.7,add(p,dir*.3,0,.5),add(p,dir*2.7,0,.2));
  return
 }
 if(flume){
  for(let v of [-6,6])line(c,'#d9ffff',1.3,q(-15,v*1.2,.6),q(-5,v,.6),q(7,v*.82,.7));
  box(-9,9,5,0,4,wood,'#955121','#492f2e');
  rider(c,q(-3,0,5),index,dir);rider(c,q(3,0,5),index+1,dir);
  line(c,'#793f21',5.2,q(-9,near*4,3.6),q(9,near*4,3.6));
  line(c,'#c37834',3.7,q(-9,near*4,4),q(9,near*4,4));
  line(c,sand,1.2,q(-9,near*4,5.4),q(9,near*4,5.4));
  for(let j of [-6,5])line(c,wood,1.5,q(j,near*5,1),q(j,near*5,5.5));
  const tip=q(end*9,0,3.7);oval(c,tip,4.3,3.6,wood);oval(c,up(tip,.4),3.5,2.85,sand);
  oval(c,tip,2.1,1.85,'#b87634');oval(c,tip,1.3,1.15,sand);
  return
 }
 for(const i of [-1,1]){
  const p=q(i*half*.67,near*w,2.7),rad=train?3:2.1;
  oval(c,p,rad,rad,ink);oval(c,p,rad*.62,rad*.62,train?red:'#66768a');oval(c,p,rad*.31,rad*.31,amber)
 }
 if(train&&!index){
  box(-11,10,6,3.5,5.6,'#b83529',red,'#fbb321');
  line(c,ink,10,q(-2,0,10),q(7,0,10));line(c,'#28686a',7,q(-1,near*2,10),q(7,near*2,10));
  for(let u of [2,7])line(c,amber,1.4,q(u,near*4,8),q(u,near*4,12),q(u,0,14));
  line(c,ink,4.4,q(6,0,12),q(6,0,20));oval(c,q(6,0,20),3.4,2.25,ink);oval(c,q(6,0,20.8),2.9,1.4,amber);
  if(end>0){oval(c,q(9,0,10),4.8,4.8,ink);oval(c,q(9,0,11),2.75,2.75,amber);oval(c,q(9,0,11.5),1.95,1.95,white)}
  box(-11,-2,5.7,5,12,'#ba252c',red,wood);rider(c,q(-6,0,12),1,dir);
  for(const u of [-10,-2])for(const side of [-1,1])line(c,amber,1.6,q(u,side*5,11),q(u,side*5,20));
  box(-12,-1,7,19,21,'#942537',red,'#ff6449');line(c,amber,1.4,q(-12,0,21.4),q(-1,0,21.4));
  return
 }
 const z=train?10:7;
 box(-half,half,w,3,z,dark,paint,ink);
 for(let j=0;j<(train?3:1);j++)for(let k of [-1,1])rider(c,q(train?j*6-6:0,k*2.55,z+.5),index+j+(k+1)/2,dir);
 if(!train&&index%2)line(c,'#ffbd87',1.4,q(0,near*3,9),q(-3,near*5,15));
 line(c,paint,3.9,q(-half,w*near,z-1.5),q(half,w*near,z-1.5));
 line(c,trim,1.7,q(-half,w*near,z),q(half,w*near,z));line(c,trim,1.6,q(half*end,-w,z),q(half*end,w,z));
 oval(c,q(0,near*w,z-2),1.35,1.35,amber);
 if(train){
  for(let i of [-9,9])for(let k of [-1,1])line(c,amber,1.4,q(i,k*5,z),q(i,k*5,18));
  box(-10,10,6,18,19.4,dark,paint,paint);line(c,trim,1.8,q(-9,0,19.7),q(9,0,19.7))
 }
}
function spray(c,p,t){
 for(let j=0;j<35;j++){
  const f=mod(t*1.9+j*.258,1),d=j%2?1:-1;
  const a=add(p,d*(2+f*(9+5*sin(j))),12*f*cos(j),f*(1-f)*(34+49*abs(sin(j*3.4))));
  oval(c,a,1.8-f,2.6-f,j%3?'#f6ffffd9':'#94efffc4')
 }
}
export function drawTrack(c,id,t,n=0){
 if(!cache.has(id))cache.set(id,prepare(id));
 const {r,fixed}=cache.get(id);
 const cars=[];
 const car=(s,lane,j,color)=>{
  const p=r.point(s);
  cars.push({s,lane,j,color,d:p[1]+4});
 };
 const time=t===0?0:t+mod(n,17)*.47;
 if(id==='timber'){
  for(let i of [0,1])for(let j=0;j<6;j++)car(r.along(time+r.sec(6)+r.duration*.5*i)-j*13.5,0,j,i?2:1)
 }else if(id==='flume'){
  for(let i=0;i<5;i++)car(r.along(time+r.sec(12)+r.duration*i/5),0,i,i)
 }else if(id==='train'){
  for(let j=0;j<5;j++)car(r.along(time+r.sec(17))-j*22.5,0,j,[0,2,1,0,3][j])
 }else{
  for(let i=0;i<6;i++)car(r.along(time*(i%2?.88:1)+r.duration*i/6),i%2?-4:4,i,i)
 }
 cars.sort((a,b)=>a.d-b.d);
 c.save();c.lineJoin='round';c.lineCap='round';c.imageSmoothingEnabled=true;
 let j=0;
 for(let k=0;k<fixed.length;k++){
  const tex=fixed[k];
  if(tex)c.drawImage(tex.tex,tex.x,tex.y,tex.w,tex.h);
  while(j<cars.length&&bucket(cars[j].d)===k){
   const {s,lane,j:idx,color}=cars[j++],p=r.point(s);
   if(id==='train'&&p[0]>40&&p[0]<93&&p[1]<-20)continue;
   if(id==='train'&&!idx){
    for(let h=0;h<9;h++){
     const a=mod(time*.69+h/9,1),puff=up(r.point(s+6-a*25),24+29*a);
     c.save();c.globalAlpha*=.68*(1-a);
     oval(c,add(puff,10*a),3+6*a,3+4*a,'#ecf7fd');c.restore()
    }
   }
   vehicle(c,id,r,s,lane,idx,color);
   if(id==='flume'&&hypot(p[0]+13,p[1]-9)<19&&p[2]<16)spray(c,p,time)
  }
 }
 c.restore()
}
