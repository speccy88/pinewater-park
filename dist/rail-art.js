// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// Running rails and steelwork for hand-built coasters. Horizontal coordinates
// are measured before the 2:1 projection so gauge is independent of heading.
export const railColors=['#ed452e','#078ece','#9151d7','#f39a16'];
const colors=[
  ['#712931','#b43022',railColors[0],'#ff9263','#ffe6a7'],
  ['#20374e','#075886',railColors[1],'#5edafb','#e2ffff'],
  ['#392963','#63309b',railColors[2],'#d699ff','#fff3ff'],
  ['#804123','#ba5e0a',railColors[3],'#ffdc4c','#ffffcd'],
  ['#0e5a4e','#0f8265','#35dc9c','#8ffbbc','#ecfff3'],
  ['#821c32','#c51f3d','#f52747','#ff8793','#ffe6d6']
];
const {min,max,round,ceil,hypot,PI,sin}=Math;
const V=(a,x=0,y=0,z=0)=>[a[0]+x,a[1]+y,a[2]+z];
const mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
const ground=p=>[p[0],p[1],0];
const py=p=>.5*p[1]-p[2];

function stroke(c,color,width,list,dy=0){
 c.beginPath();
 const p=list[0];c.moveTo(p[0],py(p)+dy);
 for(let i=1;i<list.length;i++){const q=list[i];c.lineTo(q[0],py(q)+dy)}
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function strokes(c,color,width,batch,dy=0){
 c.beginPath();
 for(const list of batch){
  const p=list[0];c.moveTo(p[0],py(p)+dy);
  for(let i=1;i<list.length;i++){const q=list[i];c.lineTo(q[0],py(q)+dy)}
 }
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function poly(c,color,list){
 c.beginPath();
 for(const p of list)c.lineTo(p[0],py(p));
 c.closePath();c.fillStyle=color;c.fill()
}
function oval(c,color,p,w,h=w){
 c.beginPath();c.ellipse(p[0],py(p),w,h,0,0,PI*2);c.fillStyle=color;c.fill()
}

// The lateral axis of a vertical loop follows its plane through both vertical
// tangents, including the inverted part. A naïve horizontal heading flips
// 180° there, twisting the sleepers into the train.
function frames(points,kind){
 const loop=kind==='loop',n=points.length-1;
 const ps=points.map(({x,y,z})=>[(x-y)*32,(x+y-31)*32,z*32]);
 const pivot=ps[n][0]-ps[0][0],cross=ps[n][1]-ps[0][1];
 const roll=kind==='left'?.33:kind==='right'?-.33:kind==='wideL'?.26:kind==='wideR'?-.26:0;
 let len=0;
 const path=ps.map((p,i)=>{
  const a=ps[max(0,i-1)],b=ps[min(i+1,n)];
  if(i)len+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  let x=loop?pivot:dx,d=loop?cross:dy,h=hypot(x,d)||1;x/=h;d/=h;
  const dot=dx*x+dy*d,axis=hypot(dot,dz)||1;
  const rise=dz/axis,run=dot/axis;
  const bank=roll*sin(i*PI/n);
  const at=(s=0,u=0)=>[p[0]-d*s-x*rise*u,p[1]+x*s-d*rise*u,p[2]+run*u+bank*s];
  return {p,at,len,x,d,run}
 });
 function sample(f){
  const k=f*len;let lo=0,hi=n;
  while(hi>lo+1){const m=(lo+hi)>>1;if(path[m].len>k)hi=m;else lo=m}
  const a=path[lo],b=path[hi],t=(k-a.len)/(b.len-a.len||1);
  return {p:mix(a.p,b.p,t),at:(s,u)=>mix(a.at(s,u),b.at(s,u),t)}
 }
 const tieCount=max(2,round(len/5.9));
 const ties=Array.from({length:tieCount},(_,i)=>sample((i+.5)/tieCount));
 return {path,sample,len,ties}
}

function foot(c,p,w){
 const a=V(p,-w),b=V(p,0,-w),d=V(p,w),e=V(p,0,w);
 oval(c,'#3555314a',V(p,1,.6),w+2,w*.57);
 poly(c,'#665c54',[a,e,d,V(d,0,0,2.7),V(a,0,0,2.7)]);
 poly(c,'#9b846b',[a,e,V(e,0,0,2.7),V(a,0,0,2.7)]);
 poly(c,'#e7d2a6',[V(a,0,0,2.7),V(b,0,0,2.7),V(d,0,0,2.7),V(e,0,0,2.7)]);
 oval(c,'#354e59',V(p,0,0,2.8),w*.6,w*.28);
 oval(c,'#a4afb1',V(p,0,0,3.6),w*.48,w*.24)
}
function tubes(c,lines,width){
 strokes(c,'#304358',width+.85,lines);
 strokes(c,'#6b8691',width,lines);
 const lit=lines.map(([p,q])=>{
  const shift=width*.2;
  return [V(p,-shift,0,shift),V(q,-shift,0,shift)]
 });
 strokes(c,'#d3e0cf',width*.52,lit);
 strokes(c,'#fff6d1',width*.18,lit,-.28)
}

function support(c,fr,pal,loop=false){
 const P=fr.at(0,-3.2),h=P[2];
 if(h<=2.6)return;
 const top=loop?6:4.5,wide=h>36;
 const spread=wide?min(13,top+h*.061):0;
 const A=fr.at(-top,-3.4),B=fr.at(top,-3.4);
 const base=ground(P);
 const feet=wide?[ground(fr.at(-spread,-3.4)),ground(fr.at(spread,-3.4))]:[base];
 const caps=wide?[A,B]:[P];
 for(const p of feet){
  stroke(c,'#35513445',3.2,[p,V(p,min(24,h*.23),min(10,h*.13))]);
  foot(c,p,wide?4.25:5.25)
 }
 if(wide){
  const count=ceil(h/32),lines=[];
  for(let j=0;j<count;j++){
   const f=(.04+.94*j/count),g=.04+.94*(j+1)/count;
   const p=mix(feet[0],A,f),q=mix(feet[1],B,f),r=mix(feet[0],A,g),s=mix(feet[1],B,g);
   if(j>0)lines.push([p,q]);
   lines.push(j%2?[q,r]:[p,s])
  }
  strokes(c,'#45596c',1.95,lines);strokes(c,'#c7d3ce',1.05,lines,-.25)
 }
 const uprights=feet.map((p,j)=>[V(p,0,0,3.6),caps[j]]);
 if(h>6)tubes(c,uprights,wide?3.25:4.5);
 if(h>=16&&!wide)tubes(c,[[V(P,0,0,-8),A],[V(P,0,0,-8),B]],2.1);
 tubes(c,[[A,B]],3.5);
 if(h>10){
  const band=uprights.map(([p,q])=>[mix(p,q,3/h),mix(p,q,6/h)]);
  strokes(c,pal[0],wide?4:5,band);strokes(c,pal[2],wide?3:4,band)
 }
}

function steelwork(c,route,kind,pal){
 const {path,len,sample}=route;
 if(kind==='station')return;
 const shadow=path.map(q=>V(ground(q.p),min(24,q.p[2]*.23),min(10,q.p[2]*.13)));
 stroke(c,'#30593721',10.8,shadow);
 stroke(c,'#25493733',3.7,shadow);
 if(kind==='loop'){
  const a=path[0],b=path[path.length-1];
  const mid=mix(a.p,b.p,.5);
  let left,right,low=Infinity,high=-Infinity;
  // Piers meet the outside of the loop at its two shoulders.
  for(const q of path){
   if(q.p[2]<a.p[2]+18)continue;
   const t=(q.p[0]-mid[0])*a.x+(q.p[1]-mid[1])*a.d;
   if(t<low){low=t;left=q}if(t>high){high=t;right=q}
  }
  const piers=[sample(.04),left,right,sample(.96)].filter(Boolean);
  piers.sort((a,b)=>a.p[1]-b.p[1]);
  for(const q of piers)support(c,q,pal,true);
  return
 }
 const count=max(1,round(len/48));
 const piers=Array.from({length:count},(_,j)=>sample((j+.5)/count));
 for(const q of piers.sort((a,b)=>a.p[1]-b.p[1]))support(c,q,pal)
}

function runningRail(c,fr,pal){
 const [ink,dark,base]=pal;
 const track=fr.map(b=>b.at(0,-3.1));
 stroke(c,ink,4.35,track,.45);
 stroke(c,dark,3.4,track);
 stroke(c,base,1.8,track,-.65);
}
function rails(c,fr,pal,join=false){
 const [ink,,base,light,shine]=pal;
 const near=fr[fr.length>>1].x>=0?5.4:-5.4;
 for(const side of [-near,near]){
  const path=fr.map(q=>q.at(side));
  if(!join)stroke(c,ink,3.6,path,.32);
  stroke(c,base,2.85,path,-.07);
  stroke(c,light,1.26,path,-.68);stroke(c,shine,.57,path,-1.04)
 }
}
function finish(c,fr,ties,pal,kind){
 const [ink,,,light]=pal;
 const ties3=ties.map(q=>[q.at(-6,-.6),q.at(0,-3.2),q.at(6,-.6)]);
 strokes(c,ink,2.05,ties3,.33);strokes(c,light,1.4,ties3,-.22);
 rails(c,fr,pal);
 if(kind==='up'){
  const center=fr.map(q=>q.at(0,-.3));
  stroke(c,'#203241',3.7,center);
  stroke(c,'#698288',2.8,center,-.2);
  strokes(c,'#fff2bb',1.65,ties.map(q=>[q.at(-1.25,.2),q.at(1.25,.2)]))
 }else if(kind==='boost'||kind==='brake'){
  const boost=kind==='boost';
  const strip=fr.map(q=>q.at(0,-.2));stroke(c,'#253746',6.5,strip);
  stroke(c,boost?'#135873':'#76292c',4.8,strip);
  const marks=ties.filter((_,i)=>i%2===1).map((q,i)=>{
   const a=q.at(-2.65,.45),b=q.at(2.65,.45),v=q.p;
   if(!boost)return [a,b];
   const prev=ties[2*i].p;
   return [a,mix(prev,V(v,0,0,.4),1.45),b];
  });
  strokes(c,boost?'#71ffff':'#ffc549',1.65,marks)
 }
}

export function drawRail(c,piece,palette=0,state='normal'){
 if(!piece?.points||piece.points.length<2)return;
 const kind=piece.kind;
 const pal=colors[state==='preview'?4:state==='invalid'?5:palette]||colors[0];
 const route=frames(piece.points,kind);
 c.save();c.lineCap='round';c.lineJoin='round';
 steelwork(c,route,kind,pal);
 const {path,ties}=route;
 if(kind==='loop'){
  // At the crossing the leading half and trailing half overlap. Paint the
  // farther half first to hide both its running rails under the nearer one.
  const mid=path.length>>1,k=ties.length>>1;
  const spans=[[path.slice(0,mid+1),ties.slice(0,k)],[path.slice(mid),ties.slice(k)]];
  if(path[0].d>0)spans.reverse();
  for(const [fr,t] of spans){runningRail(c,fr,pal);finish(c,fr,t,pal,kind)}
  rails(c,path.slice(mid-2,mid+3),pal,true);
 }else{
  runningRail(c,path,pal);
  finish(c,path,ties,pal,kind)
 }
 c.restore()
}
