// SPDX-License-Identifier: GPL-3.0-only
// Original steel coaster. World coordinates are horizontal, depth, elevation.
// The track is one continuous periodic spline. Geometry is projected at 2:1.
const route = [
  [-148,  0,17],[-135,-26,32],[-107,-54,77],[-76,-84,122],
  [-55,-103,136],[-36,-120,121],[-4,-147,48],[11,-148,33],
  [29,-132,44],[56,-106,83],[76,-86,98],[93,-69,88],
  [123,-39,33],[145,-16,24],[151, 4,28],[134,27,42],
  [107,49,56],[83,50,49],[51,24,28],[13,-10,26],
  [-18,-36,52],[-40,-43,60],[-62,-31,49],[-66,-3,34],
  [-46,22,26],[-3,43,36],[34,62,36],[51,87,23],
  [35,111,15],[10,132,14],[-13,131,14],[-31,114,14],
  [-55,90,14],[-81,64,14],[-108,37,14],[-134,20,14]
];
const N = route.length, K = 24;
const mix = (a,b,f) => a.map((v,i)=>v+(b[i]-v)*f);
const add = ([u,v,w],x=0,y=0,z=0) => [u+x,v+y,w+z];
function spline(s) {
  const n = Math.floor(s), t = s-n;
  const [a,b,c,d] = [-1,0,1,2].map(i=>route[(n+i+N)%N]);
  return b.map((q,i)=>q+t*.5*((c[i]-a[i])+t*((2*a[i]-5*q+4*c[i]-d[i])+t*(-a[i]+3*q-3*c[i]+d[i]))));
}
function point(s) {
  const a=spline(s-.006), b=spline(s+.006), p=spline(s);
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const dx=-Math.sin(angle), dy=Math.cos(angle);
  const back=spline(s-.35), front=spline(s+.35);
  const bank=Math.max(-.46,Math.min(.46,-.062*((front[0]+back[0]-2*p[0])*dx+(front[1]+back[1]-2*p[1])*dy)));
  return {p,s,at:(side,h=0)=>add(p,side*dx,side*dy,h+side*bank)};
}
const py = p=>p[1]*.5-p[2];
function line(c, pts, color, width=1) {
  c.beginPath();
  for (let i=0; i<pts.length; i++) {
    const p=pts[i]; if(!i)c.moveTo(p[0],py(p));else c.lineTo(p[0],py(p));
  }
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function poly(c,pts,color) {
  c.beginPath();
  for (const p of pts)c.lineTo(p[0],py(p));
  c.closePath();c.fillStyle=color;c.fill();
}
function oval(c,p,rx,ry,color) {
  c.fillStyle=color;c.beginPath();c.ellipse(p[0],py(p),rx,ry,0,0,2*Math.PI);c.fill();
}
function post(c,a,b,w=3) {
  line(c,[a,b],'#51616b',w+.8);
  line(c,[add(a,-.2,0,.12),add(b,-.2,0,.12)],'#c4c5aa',w-.3);
  line(c,[add(a,-w*.23,0,.38),add(b,-w*.23,0,.38)],'#fff5d0',w*.36);
}
function brace(c,a,b) {
  line(c,[a,b],'#737f85',1.7);
  line(c,[add(a,0,0,.58),add(b,0,0,.58)],'#f2e1be',1.15);
}
function foot(c,p) {
  const pts=[add(p,-5),add(p,0,-5),add(p,5),add(p,0,5)];
  poly(c,[pts[0],pts[3],pts[2],add(pts[2],0,0,3),add(pts[0],0,0,3)],'#686861');
  poly(c,pts.map(q=>add(q,0,0,3)),'#dac69d');
  oval(c,add(p,0,0,3),2.8,1.6,'#555456');
}
function bushes(c,p,seed) {
  oval(c,p,8,4,'#416f406e');
  for(let i=0;i<6;i++) {
    const q=add(p,Math.sin(seed+i*3.7)*5,Math.cos(seed*3+i*2.9)*4,2);
    const r=2.4+(Math.sin(seed*.2+i)+1);
    oval(c,q,r,r,'#276546');oval(c,add(q,-.35,0,1),r-.4,r-.7,'#4d913f');
    oval(c,add(q,-1.3,0,2.3),r*.62,r*.44,'#a7ce48');
    if(i%3===0)oval(c,add(q,.6,0,2),1,1,seed%2?'#ffc449':'#fff2ad');
  }
}
const depth=p=>p[1]+.25*p[2];
const bin=d=>Math.min(20,Math.max(0,Math.floor((d+156)/16)));
// Project each depth slice into a tight integer box without a GPU readback.
// The same paths and round caps are used for measurement and rasterization.
function bounds(commands) {
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,pad=0;
  function include(x,y) {
    left=Math.min(left,x);right=Math.max(right,x);
    top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  const measure={
    beginPath(){},closePath(){},fill(){},
    moveTo:include,lineTo:include,
    ellipse(x,y,rx,ry){include(x-rx,y-ry);include(x+rx,y+ry);},
    stroke(){pad=Math.max(pad,this.lineWidth*.5);}
  };
  for(const cmd of commands)cmd.f(measure);
  if(!Number.isFinite(left))return null;
  const x=Math.floor(left-pad)-1,y=Math.floor(top-pad)-1;
  return {x,y,w:Math.ceil(right+pad)+1-x,h:Math.ceil(bottom+pad)+1-y};
}

function cacheSlices(layers) {
  const boxes=layers.map(bounds);
  // All instances share these RGBA8 textures. Bound memory even after track edits.
  const bytesAt=scale=>boxes.reduce((n,b)=>n+(b?4*b.w*b.h*scale*scale:0),0);
  const scale=[3,2,1].find(s=>bytesAt(s)<=22000000);
  return boxes.map((box,i)=>{
    if(!box)return null;
    const commands=layers[i].sort((a,b)=>a.order-b.order||a.d-b.d);
    const {x,y,w,h}=box;
    if(!scale)return ctx=>{for(const cmd of commands)cmd.f(ctx);};
    const image=typeof document==='undefined'
      ?new OffscreenCanvas(w*scale,h*scale):document.createElement('canvas');
    image.width=w*scale;image.height=h*scale;
    const c=image.getContext('2d');
    c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
    c.lineCap='round';c.lineJoin='round';
    for(const cmd of commands)cmd.f(c);
    return {image,x,y,w,h};
  });
}
let scene;
function generate() {
  // Cache depth slices so trains can move behind both track and building.
  const layers=Array.from({length:21},()=>[]);
  function put(d,f,order=0){layers[bin(d)].push({d,f,order});}
  const samples=[{s:0,l:0,t:0}];
  let l=0,t=0,prev=spline(0);
  for(let i=1;i<=N*K;i++) {
    const s=i/K,p=spline(s);
    const dl=Math.hypot(...p.map((a,j)=>a-prev[j]));
    // Lift, gravity, and a brake run through the station.
    const v=s<4.1?29:s>=27?Math.max(22,Math.min(80,88-(s-27)*26)):Math.sqrt(740+100*(138-p[2]));
    l+=dl;t+=dl/v;samples.push({s,l,t});prev=p;
  }
  function lookup(k,u) {
    let a=0,b=samples.length-1;
    while(b-a>1){const i=(a+b)>>1; if(samples[i][k]<u)a=i;else b=i;}
    const f=(u-samples[a][k])/(samples[b][k]-samples[a][k]);
    return [samples[a].s+f/K,samples[a].l+(samples[b].l-samples[a].l)*f];
  }
  const atL=u=>point(lookup('l',(u%l+l)%l)[0]);
  const cycle=u=>lookup('t',(u%t+t)%t)[1];
  const piers=[];
  for(let i=0;i<N;i++) {
    if(i>=31&&i<=33)continue;
    const P=point(i), h=P.p[2]-5.5, center=add(P.p,0,0,-5.5);
    const half=Math.min(12,4+h*.052), cap=[P.at(-4,-5.5),P.at(4,-5.5)];
    const feet=[P.at(-half),P.at(half)].map(p=>[p[0],p[1],0]);
    piers.push({i,feet,cap,center,h});
    put(-200,c=>{
      for(const p of feet) {
        const end=add(p,.34*h,.19*h);
        line(c,[p,end],'#2b583b39',3);
        oval(c,p,6,3,'#31522e50');
      }
    });
    for(let j=0;j<2;j++) {
      const a=feet[j], b=cap[j];
      put(a[1]-.2,c=>foot(c,a));
      put(a[1]+.08*h,c=>post(c,add(a,0,0,3),b,3.1));
    }
    put(depth(center)-1,c=>{
      post(c,P.at(-6,-5.5),P.at(6,-5.5),3.8);
      if(h>=28) {
        const sections=Math.ceil(h/29);
        for(let j=1;j<sections;j++) {
          const pair=feet.map((p,k)=>mix(p,cap[k],j/sections));
          brace(c,pair[0],pair[1]);
        }
      }
    });
    if(i%3===0)put(feet[1][1]+3,c=>bushes(c,add(feet[1],-4,3),i+1));
  }
  for(let i=1;i<piers.length;i++) {
    const a=piers[i-1], b=piers[i], h=Math.min(a.h,b.h);
    if(h<30||b.i!==a.i+1)continue;
    // A single cross-braced span at each bay leaves the arch silhouette open.
    const face=a.cap[0][1]>a.cap[1][1]?0:1;
    const pt=(prop,z)=>mix(prop.feet[face],prop.cap[face],z/prop.h);
    const count=Math.floor((h-4)/28);
    put((a.center[1]+b.center[1])*.5-2,c=>{
      for(let j=0;j<count;j++) {
        const lo=4+j*28, hi=lo+28;
        line(c,[pt(a,lo),pt(b,hi)],'#70867f',1.35);
        brace(c,pt(a,hi),pt(b,lo));
        brace(c,pt(a,hi),pt(b,hi));
      }
    });
  }
  // Draw each continuous run as one set of ribbons. Painting all outlines
  // first avoids a dark stroke cap every five pixels along the running rails.
  const M=Math.round(l/5),step=l/M;
  for(let i=0;i<M;) {
    const first=atL(i*step),d=depth(first.p);
    const near=first.at(1)[1]>first.p[1]?5:-5;
    const lift=first.s<4.28;
    const ties=[first],path=[atL((i-.53)*step),first];
    while(++i<M) {
      const next=atL(i*step);
      if(bin(depth(next.p))!==bin(d)||(next.s<4.28)!==lift||
        (next.at(1)[1]>next.p[1])!==(near>0))break;
      ties.push(next);
      path.push(atL((i-.5)*step),next);
    }
    path.push(atL((i-.47)*step));
    put(d,c=>{
      const strip=(side,z,color,width)=>line(c,path.map(p=>p.at(side,z)),color,width);
      strip(0,-3.7,'#842d2d',4.7);
      strip(0,-3,'#e44d20',3.4);
      for(const B of ties) {
        const cross=[B.at(-5.9,-.7),B.at(0,-3.6),B.at(5.9,-.7)];
        line(c,cross,'#a62c22',2.4);
        line(c,cross.map(p=>add(p,0,0,.65)),'#ff9d3d',1.65);
      }
      for(const side of [-near,near]) {
        strip(side,-.5,'#8c332b',3.3);
        strip(side,.1,'#f64022',2.65);
        strip(side,.85,'#ff9147',1.16);
        strip(side,1.15,'#ffe09d',.42);
      }
      if(lift) {
        strip(0,-.5,'#4d5260',2.3);
        for(const B of ties)line(c,[B.at(-1,.2),B.at(1,.2)],'#f6db91',1);
      }
    },1); // Keep paired rails above their own support caps in this depth slice.
  }
  buildStation(put);
  const slices=cacheSlices(layers);
  return {atL,cycle,slices,t};
}

function buildStation(put) {
  const q=(u,v,h)=>[-55-(u+v)*.7071,90+(v-u)*.7071,h];
  const quad=(c,a,b,d,e,color)=>poly(c,[a,b,d,e],color);
  put(-189,c=>{
    quad(c,q(-40,-17,0),q(40,-17,0),q(40,20,0),q(-40,20,0),'#33593d52');
  });
  put(70,c=>{
    quad(c,q(-37,-16,11),q(37,-16,11),q(37,16,11),q(-37,16,11),'#d99951');
    for(let u=-36;u<38;u+=4)line(c,[q(u,-16,11),q(u,16,11)],'#b27444',.8);
    for(let u=-34;u<=34;u+=17) {
      post(c,q(u,-12,10),q(u,-12,36),3);
    }
    for(const u of [-34,-17,0,17,34]) {
      line(c,[q(u,-12,16),q(u,-12,27)],'#278691',2.8);
    }
  });
  // Low walls, separate queue and boarding decks.
  put(118,c=>{
    quad(c,q(-37,16,0),q(37,16,0),q(37,16,11),q(-37,16,11),'#976344');
    quad(c,q(-37,16,0),q(-37,-16,0),q(-37,-16,11),q(-37,16,11),'#704e47');
    for(let u=-35;u<=35;u+=5)line(c,[q(u,16,0),q(u,16,10)],'#744433',1);
    line(c,[q(-37,16,10),q(37,16,10)],'#ffcf79',2);
    line(c,[q(-37,-16,10),q(-37,16,10)],'#e49d54',2);
    for(let u=-34;u<=34;u+=17) {
      post(c,q(u,13,10),q(u,13,36),3.5);
      line(c,[q(u,13,11),q(u,13,17)],'#096175',3.3);
      line(c,[q(u,13,29),q(u+5,13,35)],'#f6cf87',1.5);
      line(c,[q(u,13,29),q(u-5,13,35)],'#f6cf87',1.5);
    }
    for(let u=-36;u<37;u+=4)line(c,[q(u,16,11),q(u,16,17)],'#fff6d0',1.35);
    line(c,[q(-37,16,18),q(37,16,18)],'#15586a',2.4);
    line(c,[q(-37,16,19),q(37,16,19)],'#64dcce',1);
    for(let i=0;i<6;i++) {
      line(c,[q(-10,16+i*1.55,10-i*1.7),q(10,16+i*1.55,10-i*1.7)],'#955838',2.9);
      line(c,[q(-10,16+i*1.55,11-i*1.7),q(10,16+i*1.55,11-i*1.7)],'#ffdc8e',1.55);
    }
    bushes(c,q(-22,19,1),1);bushes(c,q(22,19,1),4);
  });
  put(140,c=>{
    quad(c,q(-40,-18,35),q(40,-18,35),q(40,0,45),q(-40,0,45),'#236574');
    poly(c,[q(-39,-18,35),q(-39,18,35),q(-39,0,45)],'#f3a644');
    poly(c,[q(-39,-12,36),q(-39,12,36),q(-39,0,43)],'#fff0b6');
    quad(c,q(-40,18,35),q(40,18,35),q(40,0,45),q(-40,0,45),'#20949d');
    for(let u=-39;u<=39;u+=4) {
      line(c,[q(u,18,35),q(u,0,45)],'#126979',1.4);
      line(c,[q(u+1,18,35),q(u+1,0,45)],'#6ed6bd',1);
    }
    line(c,[q(-40,-18,35),q(-40,0,45),q(-40,18,35),q(40,18,35)],'#ffd572',2.45);
    line(c,[q(-40,0,45),q(40,0,45)],'#ffcc66',2.8);
    line(c,[q(-40,0,46),q(40,0,46)],'#fff4cf',1);
    // Scalloped bunting and lights follow the front eave.
    for(let u=-40;u<40;u+=8) {
      poly(c,[q(u,18,34),q(u+8,18,34),q(u+4,18,29)],
        (u/8)%2?'#ff5b3a':'#ffd155');
      const bulb=q(u+4,18,35);
      oval(c,bulb,1.08,1.08,'#e98c23');
      oval(c,add(bulb,-.12,0,.1),.76,.76,'#fffbd3');
    }
    for(const u of [-32,32]) {
      const p=q(u,0,45);
      line(c,[p,add(p,0,0,18)],'#514b45',1.8);
      line(c,[add(p,-.55),add(p,-.55,0,18)],'#ffecad',.85);
      poly(c,[add(p,0,0,17),add(p,13,0,14),add(p,0,0,10)],'#e03e29');
      line(c,[add(p,0,0,17),add(p,10,0,14.6)],'#ff8753',1.3);
      oval(c,add(p,0,0,18),1.65,1.65,'#ffbd29');
    }
  });
}

function drawCar(c,A,B,C,car,train) {
  // Two wheel bogies guide the body, so it tilts over each crest.
  const side=B.at(1)[1]>B.p[1]?1:-1;
  const bright=train?'#ffc434':'#28dfd7',mid=train?'#f5891b':'#078ca6',dark=train?'#962f19':'#123762';
  const lo=A.at(5*side,2), hi=C.at(5*side,2);
  const front=A.p[1]<C.p[1]?C:A;
  const p=front.at(0,5);
  line(c,[lo,hi],'#222f39',3.5);
  for(const j of [-1,1])oval(c,mix(lo,hi,.5+j*.28),1.6,1.65,'#18212d');
  poly(c,[A.at(-5,7),A.at(5,7),C.at(5,7),C.at(-5,7)],dark);
  for(const j of [-1,1]) {
    const h=B.at(j*2.5,10);
    const skin=car%2?'#ffca88':'#b96a40';
    oval(c,B.at(j*2.5,7),2.8,3.1,j===1?'#fc4271':'#ffe36f');
    oval(c,h,2.4,2.6,skin);
    oval(c,add(h,-.15,0,1.4),2.5,1.6,j===-1?'#443139':'#714427');
    const face=C.p[0]>A.p[0]?1:-1;
    oval(c,add(h,face*1.3,0,-.3),.36,.47,'#4b2922');
    oval(c,add(h,face*.36,0,-1),.58,.31,'#df7952');
    if(car===1&&j===side)line(c,[add(h,-1,0,-2),add(h,-4,0,4)],skin,1.5);
  }
  poly(c,[front.at(-5,2),front.at(-5,8),front.at(5,8),front.at(5,2)],mid);
  poly(c,[lo,A.at(5*side,8),C.at(5*side,8),hi],dark);
  line(c,[A.at(5*side,5.5),C.at(5*side,5.5)],mid,3);
  line(c,[A.at(5*side,8),C.at(5*side,8)],bright,2);
  line(c,[front.at(-5,8),front.at(5,8)],bright,2);
  line(c,[A.at(5*side,8.7),C.at(5*side,8.7)],'#fffcd99c',.45);
  if(car===0)oval(c,p,1.7,1.5,'#fff7ba');
  oval(c,B.at(5*side,5),1.25,1.3,'#fff5ad');
}

export function drawCoaster(ctx,t) {
  if(!scene)scene=generate();
  const {atL,cycle,slices,t:period}=scene;
  const cars=[];
  for(let train=0;train<2;train++) {
    const l=cycle(t+period*(train*.5+.233));
    for(let j=0;j<5;j++) {
      const d=l-12.5*j, B=atL(d);
      cars.push({A:atL(d-5.55),B,C:atL(d+5.55),car:j,train,z:depth(B.p)+2.7});
    }
  }
  cars.sort((a,b)=>a.z-b.z);
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  let i=0;
  for(let k=0;k<slices.length;k++) {
    const s=slices[k];
    if(s?.image)ctx.drawImage(s.image,s.x,s.y,s.w,s.h);
    else if(s)s(ctx);
    while(i<cars.length&&bin(cars[i].z)===k) {
      const {A,B,C,car,train}=cars[i++];
      drawCar(ctx,A,B,C,car,train);
    }
  }
  ctx.restore();
}
