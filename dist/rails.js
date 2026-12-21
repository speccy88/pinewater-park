// Original Pinewater Park track geometry and ride simulation. GPL-3.0-only
import {index,land} from './art.js?v=5';
export const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
export const pieces={
 flat:['Straight','Droit',75],left:['Left','Gauche',110],right:['Right','Droite',110],
 up:['Lift','Montée',175],down:['Drop','Descente',130],loop:['Loop','Looping',690],
 wideL:['Wide left','G. large',275],wideR:['Wide right','D. large',275],
 boost:['Launch','Propulsion',310],brake:['Brakes','Freins',125]
};
export const stationPrice=950,limit=128,maxRise=6;
const {min,max,round,hypot,sqrt,sin,cos,PI,floor}=Math;
export const types=Object.keys(pieces);
export function seedTrack(x,y,rot=0,color=0){
 return {id:'customrail',x,y,rot,color,rails:[],wild:false,open:true,wear:0,level:0,price:9,revenue:0,riders:0,refused:0}
}
const charge=(kind,h)=>kind==='station'?stationPrice:pieces[kind][2]+h*12;
function geom(start,kind,draw){
 const {x,y,h,dir}=start,[a,b]=dirs[dir];
 const side=['right','wideR'].includes(kind)?1:['left','wideL'].includes(kind)?-1:0;
 const turn=(dir+side+4)%4,[u,v]=dirs[turn],wide=kind==='wideL'||kind==='wideR';
 const rise=kind==='up'?1:kind==='down'?-1:0;
 const advance=kind==='loop'?3:wide?2:1;
 const end={x:x+(advance-1)*a+u*(wide?2:1),y:y+(advance-1)*b+v*(wide?2:1),h:h+rise,dir:turn};
 const points=[],tiles=[],lo=min(h,end.h),hi=kind==='loop'?h+3:max(h,end.h);
 const add=(i,j)=>tiles.push({x:i,y:j,lo,hi,k:index(i,j)});
 add(x,y);
 if(wide){add(x+a,y+b);add(x+a+u,y+b+v)}
 if(kind==='loop'){add(x+a,y+b);add(x+2*a,y+2*b)}
 if(draw){
  const n=kind==='loop'?96:wide?38:16;
  for(let i=0;i<=n;i++){
   const t=i/n;
   let forward=t,across=0,lateral=0,z=.25+h;
   if(side){
    const r=wide?1.5:.5;
    forward=r*sin(t*PI/2);across=r*(1-cos(t*PI/2))
   }else if(kind==='loop'){
    // The lead-in/out tangents are level and the train inverts at the crown.
    const q=t*PI*2;
    forward=3*t+1.42*sin(q);lateral=.36*sin(q)*Math.abs(sin(q));z+=1.42*(1-cos(q))
   }else if(rise)z+=rise*t*t*(3-2*t);
   points.push({x:x+a*(forward-.5)+u*across-b*lateral,y:y+b*(forward-.5)+v*across+a*lateral,z})
  }
 }
 return {kind,start,end,tiles,points,cost:charge(kind,h),dir}
}
const atStation=(end,b)=>end.x===b.x&&end.y===b.y&&end.h===0&&end.dir===b.rot;
function issue(seg,occ,ctx,b,prior=null){
 if(seg.end.h<0)return 'low';
 if(seg.end.h>maxRise)return 'high';
 for(const t of seg.tiles){
  if(!land(t.x,t.y))return 'edge';
  const obj=ctx?.get(t.k);
  if(obj&&!obj.wild&&obj!==ctx.ignore)return 'occupied';
  const touching=o=>o.k===t.k&&!(t.lo>=o.hi+2||t.hi+2<=o.lo);
  if(occ.get(t.k)?.some(touching)||t.x===b.x&&t.y===b.y&&seg.kind!=='station')return 'cross';
  for(let a=prior;a?.seg;a=a.prev)if(a.seg.tiles.some(touching))return 'cross'
 }
 return ''
}
function add(map,seg){
 for(const tile of seg.tiles){
  if(!map.has(tile.k))map.set(tile.k,[]);
  map.get(tile.k).push(tile)
 }
}
export function context(sim,old){
 return {get:k=>sim.cells.get(k),ignore:old}
}
export function layout(b,ctx=null){
 let start={x:b.x,y:b.y,h:0,dir:b.rot},cost=0,closed=false,error='';
 const occ=new Map(),parts=[];
 for(const kind of ['station',...b.rails]){
  if(closed){error='closed';break}
  const piece=geom(start,kind,true);
  error=issue(piece,occ,ctx,b);
  if(error)break;
  add(occ,piece);parts.push(piece);cost+=piece.cost;
  start=piece.end;closed=atStation(start,b)
 }
 return {b,parts,occ,cost,end:start,closed,error}
}
export function nextPart(plan,kind,ctx){
 const seg=geom(plan.end,kind,true);
 let error=plan.closed?'closed':plan.parts.length>limit?'long':issue(seg,plan.occ,ctx,plan.b);
 return {seg,error,closes:atStation(seg.end,plan.b)}
}
// Bounded A* on grid position, travel direction and height. Check the entire
// candidate route before offering it, including vertical clearance at crossings.
export function joinTrack(plan,ctx){
 const {b,occ}=plan;
 if(plan.closed||plan.error)return null;
 const key=e=>(index(e.x,e.y)*7+e.h)*4+e.dir;
 const open=[],best=new Map();
 const heuristic=e=>Math.max(Math.abs(b.x-e.x)+Math.abs(b.y-e.y),e.h);
 function push(node){
  let i=open.length;open.push(node);
  while(i){const p=(i-1)>>1;if(open[p].weight<=node.weight)break;open[i]=open[p];i=p}
  open[i]=node
 }
 function pop(){
  const n=open[0],last=open.pop();
  if(open.length){let i=0;while(2*i+1<open.length){let l=i*2+1;if(l+1<open.length&&open[l+1].weight<open[l].weight)l++;if(open[l].weight>=last.weight)break;open[i]=open[l];i=l}open[i]=last}
  return n
 }
 const budget=limit-b.rails.length;
 const [a,d]=dirs[b.rot];
 const back=ctx?.get(index(b.x-a,b.y-d));
 if(!land(b.x-a,b.y-d)||back&&!back.wild&&back!==ctx.ignore)return null;
 push({e:plan.end,n:0,cost:0,weight:0});
 for(let it=0;open.length&&it<9000;it++){
  const node=pop(),e=node.e;
  if(atStation(e,b)){
   const out=[];for(let i=node;i?.seg;i=i.prev)out.unshift(i.seg.kind);
   return out
  }
  if(node.n>=budget||!land(e.x,e.y)||best.get(key(e))<node.cost)continue;
  for(const k of ['flat','right','left','down','up']){
   if(k==='up'&&e.h>=maxRise||k==='down'&&!e.h)continue;
   const seg=geom(e,k,false),end=seg.end;
   if(!land(end.x,end.y)||end.x===b.x&&end.y===b.y&&!atStation(end,b))continue;
   const cost=node.cost+seg.cost;
   if(cost>=(best.get(key(end))??Infinity)||issue(seg,occ,ctx,b,node))continue;
   best.set(key(end),cost);
   push({seg,e:end,prev:node,n:node.n+1,cost,weight:cost+heuristic(end)*77})
  }
 }
 return null
}
export function checkDesign(b){
 if(!Array.isArray(b.rails)||b.rails.length>limit||!Number.isInteger(b.color)||b.color<0||b.color>3||b.wild||b.rails.some(k=>!types.includes(k)))throw Error('Track format');
 const q=layout(b);
 if(q.error||!q.closed||b.rails.length<5)throw Error('Open or invalid track');
 return q
}
export function rideStats(plan){
 let length=0,time=0,speed=8,top=0,loops=0,assists=0,height=0;
 const path=[];
 for(const p of plan.parts){
  const pts=p.points;
  if(p.kind==='loop'){
   loops++;
   // The entry stator supplies only the missing energy to clear the crown.
   if(speed<21){assists++;speed=21}
  }
  for(let i=0;i<pts.length;i++){
   const v=pts[i],prev=pts[i-1]||v;
   const dl=hypot(v.x-prev.x,v.y-prev.y,v.z-prev.z)*6,dz=(v.z-prev.z)*6;
   const before=speed;
   speed=sqrt(max(36,speed*speed-19.62*dz-.65*dl));
   if(p.kind==='up')speed=max(8,speed);
   if(p.kind==='boost')speed=min(32,sqrt(speed*speed+90*dl));
   if(p.kind==='brake'||p.kind==='station')speed=max(7,speed*Math.exp(-dl*.33));
   time+=2*dl/(before+speed);length+=dl;
   top=max(speed,top);height=max(height,v.z-.25);
   if(i||!path.length)path.push({...v,time,length,dir:p.dir,kind:p.kind})
  }
 }
 return {path,time,length:round(length),speed:round(top*3.6),height:round(height*6),loops,assists};
}
const tracks=new WeakMap();
export function built(b){
 let c=tracks.get(b);
 if(!c){
  const q=layout(b),stats=rideStats(q);
  const cap=min(32,8+2*floor(stats.length/28)),appeal=min(61,12+floor(stats.length/10)+stats.loops*5+floor(stats.height/3)+floor(stats.speed/20));
  c={...q,stats,attr:{cost:q.cost,cap,appeal,price:min(18,5+floor(appeal/5)),upkeep:12+floor(q.cost/115)+stats.assists*4}};
  tracks.set(b,c)
 }
 return c
}
export function details(b,d){return b.id==='customrail'?{...d,...built(b).attr}:d}
