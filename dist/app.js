// Pinewater Park, 2026. SPDX-License-Identifier: GPL-3.0-only
import {pt,tile,index,land,boat,terrain,diamond,drawThing,guest,rand} from './art.js?v=5';
import {drawPaving} from './paving.js?v=5';
import {surfaceCost,surfaces} from './paths.js?v=5';
import {seedTrack,types,pieces,dirs,context,joinTrack,layout,rideStats,details,nextPart,built,checkDesign,stationPrice,maxRise} from './rails.js?v=5';
import {enqueueTrack,paintRailItem,drawEditing,hitRail,project,railPreview,railColors} from './rail-view.js?v=5';
import {projects,segments} from './expansion.js?v=5';
import {day,scenarios,weather,weatherNames,roster,budgets,repairCost,upgradeCost,capacity,stopped,upkeep,eligible,ready,weekly,operating,census,effects,scenarioGoals,chapterNames,challenges,chapter} from './strategy.js?v=5';
import {postcard} from './postcard.js?v=5';
import {missionMap} from './missions.js?v=5';
import {islands,landAt} from './islands.js?v=5';
import {map,side,onMap} from './grid.js?v=5';
import {newPark,initial,catalog,eachTile,groups,validate,scenario} from './world.js?v=5';

import {simulation,DAY} from './sim.js?v=5';
import {hasAccess,routeToGate,pathPlan,checkPlacement,shiftCell,drawPlacement,anchor} from './placement.js?v=5';
import {icon} from './icons.js?v=5';
import {audio,tracks} from './sound.js?v=5';
const $=s=>document.querySelector(s), el=id=>document.getElementById(id);
const canvas=$('#screen'),ctx=canvas.getContext('2d',{alpha:false}),modal=$('#modal'),drawer=$('#drawer');
const {min,max,abs,round,floor,hypot}=Math;
const clamp=(x,a,b)=>max(a,min(x,b)),esc=s=>String(s).replace(/[<>&"']/g,a=>'&#'+a.charCodeAt(0)+';');
const key='pinewater.autosave.1',slot='pinewater.save.1';
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
let lang=read('pine.lang')||(/^fr/i.test(navigator.language)?'fr':'en');
const tr=(en,fr)=>lang==='fr'?fr:en,number=n=>n.toLocaleString(tr('en-CA','fr-CA')),money=n=>tr((n<0?'−':'')+'$'+number(abs(n)),number(n)+' $');
const img=id=>'<img alt="" draggable="false" src="icons/'+id+'.png">';
const button=(id,html,title='',cls='',disabled=false)=>'<button data-act="'+id+'" class="'+cls+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
const sq=(id,i,label,cls='sq')=>button(id,icon(i),label,cls);
const row=(id,i,title)=>button(id,icon(i)+title+icon('chevron-right',17),'','rowbtn');
const split='<div class="split"></div>',rule='<div class="rule"></div>';
let sim,E,s,defs,ground,terrainBuffer,delay=0,age=0,prev=0,speed=1,mode='',tool='',turn=0,hover=null,confirmCell=null,hit=[],selected=null,undo=[],tim,initialized=false,saveBlocked=false;
let pathStart=null,autoRoute=null,surface='stone',reface=false,editor=null;
let W=0,H=0,D=1,cam={x:0,y:0,k:1},dirty=true,slug='',t0=0;
function note(msg,error=false){
 clearTimeout(tim);$('#toast').textContent=msg;tim=setTimeout(()=>$('#toast').textContent='',3100);
 if(error)audio.effect('error');
}
function load(v){
 leaveMap();
 sim.load(v);s=sim.state;surface=map.surface;reface=false;pathStart=autoRoute=null;undo=[];mode=tool='';hover=confirmCell=null;ground=null;age=s.ticks/8;delay=0;speed=1;dirty=true;
}
function save(k=key,explicit=false){
 if(saveBlocked&&!explicit)return false;
 try{const pack=JSON.stringify(sim.snapshot());localStorage.setItem(k,pack);if(k===key)saveBlocked=false;return true}
 catch{if(!saveBlocked||explicit)note(tr('Storage full. Export your park.','Stockage plein. Exportez votre parc.'),true);saveBlocked=true;return false}
}
function center(){
 leaveMap();
 const empty=!s.objects.some(o=>defs[o.id]?.price);
 const scale=32/side;
 cam.x=0;cam.y=innerWidth<620?-7:-26;
 cam.k=clamp(min(innerWidth/878,innerHeight/562),innerWidth<620?.78:.67,2.1)*Math.pow(scale,.72);
 if(map.id&&empty){
  cam.k=max(cam.k,W<640?.79:1);
  const lead=min(side*.21,W*.35/(32*cam.k),H*.21/(16*cam.k));
  [cam.x,cam.y]=pt(map.gate[0],map.gate[1]-lead)
 }
 dirty=true
}
function resize(){
 W=innerWidth;H=innerHeight;D=min(devicePixelRatio||1,2,Math.sqrt(4400000/W/H));canvas.width=round(W*D);canvas.height=round(H*D);
 if(!initialized)center();else if(overviewCam){leaveMap(true);mapView()}else if(editor)requestAnimationFrame(()=>frameTrack(true));else if(confirmCell)requestAnimationFrame(revealPreview);dirty=true
}
function local(x,y){return [(x-W/2)/cam.k+cam.x,(y-H/2)/cam.k+cam.y]}
function limit(){
 if(editor){cam.x=clamp(cam.x,-side*32-270,side*32+270);cam.y=clamp(cam.y,-side*16-470,side*16+420);dirty=true;return}
 const i=cam.x/64+cam.y/32+(side-1)/2,j=-cam.x/64+cam.y/32+(side-1)/2;
 [cam.x,cam.y]=pt(clamp(i,1,side-2),clamp(j,1,side-2));dirty=true;
}
function zoom(f,x=W/2,y=H/2){
 leaveMap();
 const [a,b]=local(x,y);cam.k=clamp(cam.k*f,min(.45,(W-30)/(side*64)),4.2);cam.x=a-(x-W/2)/cam.k;cam.y=b-(y-H/2)/cam.k;limit()
}
function update(){
 const set=(id,v)=>{const o=el(id);if(o&&o.textContent!==String(v))o.textContent=v};
 set('funds',money(s.cash));set('people',number(E.count()));set('stars',E.rating()+'%');set('day',tr('Day ','Jour ')+(1+floor(s.ticks/DAY)));
 const [n,t,l]=currentTask();
 const w=weather(s);if(el('climate').dataset.v!==String(w)){el('climate').innerHTML=wx(w,19);el('climate').dataset.v=w;el('climate').title=tr(...weatherNames[w])}
 el('tasks').classList.toggle('warning',s.objects.some(b=>b.wear>=100)||s.plan.clean<65);
set('goal',l);el('bar').style.width=clamp(n/t*100,0,100)+'%';el('tasks').title=l;if(confirmCell)syncPlacement();
}
function hud(){
 document.documentElement.lang=lang==='fr'?'fr-CA':'en-CA';document.title=s.name==='Pinewater Park'?s.name:s.name+' | Pinewater Park';
 canvas.setAttribute('aria-label',tr('Park map. Drag to move and pinch to zoom.','Plan du parc. Glissez pour déplacer et pincez pour zoomer.'));
 const stats=(id,p,label)=>button(id==='funds'?'report':'visitors',img(p)+'<span id="'+id+'"></span>',label,'stat');
 $('#hud').innerHTML='<div id="top">'+button('menu',img('rides')+'<span>'+esc(s.name)+'</span>'+icon('chevron-down',16),tr('Park menu','Menu du parc'),'panel brand')+
 '<div id="counters" class="panel">'+stats('funds','money',tr('Cash','Encaisse'))+split+stats('people','guests',tr('Guests','Visiteurs'))+split+stats('stars','star',tr('Park rating','Note du parc'))+'</div>'+
 '<div id="speed" class="panel">'+button('visitors','<span id="climate"></span><span id="day"></span>',tr('Forecast and visitors','Météo et visiteurs'),'date')+split+
 [0,1,2,4].map((n,i)=>sq('speed:'+n,['pause','play','fast-forward','skip-forward'][i],n?n+'×':tr('Pause','Pause'),'spd'+(speed===n?' on':''))).join('')+split+sq('settings','settings',tr('Settings','Réglages'))+'</div></div>'+
 '<div id="gear">'+sq('sound',audio.enabled?'volume-2':'volume-x',audio.enabled?tr('Mute','Couper le son'):tr('Enable sound','Activer le son'),'panel')+sq('files','save',tr('Saved parks','Parcs sauvegardés'),'panel')+'</div>'+
 '<div id="zoom" class="panel">'+sq('mapview','map',tr('Whole map','Carte complète'))+split+sq('in','plus',tr('Zoom in','Zoom avant'))+split+sq('out','minus',tr('Zoom out','Zoom arrière'))+split+sq('center','locate-fixed',tr('Center park','Recentrer le parc'))+'</div>'+
 button('goals',icon('trophy',25)+'<span><strong id="goal"></strong><i><b id="bar"></b></i></span>',tr('Park management and goals','Gestion et objectifs'),'panel tasks')+
 '<div id="dock" class="panel">'+Object.entries(groups).map(([id,labels])=>(id==='remove'?split:'')+button('mode:'+id,img(id)+tr(...labels),'',id==='remove'?'red':'')).join('')+'</div>';
 for(const name of ['brand','tasks','date'])$('.'+name).id=name;
 update();buildUI()
}
function preview(el,id){
 const c=el.getContext('2d');el.width=240;el.height=210;c.scale(1.5,1.5);
 if(id==='customrail'){c.translate(80,111);c.scale(1.55,1.55);railPreview(c,selected?.color||0);return}
 const box=defs[id].box;
 if(box){
  const [rx,h,bt]=box,scale=min(75/rx,129/(h+bt),3);
  c.translate(80,70+(h-bt)*scale/2);c.scale(scale,scale);
  drawThing(c,id,0,3,id===tool?turn:0,defs);return
 }
 let scale=({coaster:.42,gate:1,wheel:.61,carousel:.86,tower:.57,swing:.78,ice:1,burger:1,drinks:1,fountain:1.55})[id]||1.55;
 if(defs[id].rotates)scale=defs[id].family==='wood'?2.8:defs[id].family==='spooky'?1.49:id.startsWith('tgs')?2.24:1.85;
 const lift=({coaster:44,wheel:32,carousel:34,tower:29,swing:32,ice:33,burger:33,drinks:33,path:56,bench:58,flowers:55,hedge:51,fountain:44})[id]||20;
 c.translate(80,140-(defs[id].rotates?(defs[id].family==='wood'?30:26):lift));c.scale(scale,scale);drawThing(c,id,.6,3,id===tool?turn:id==='smskull'?2:0,defs)
}
let savedShelf=0;
const directions={
 nw:['Up left','Haut gauche'],ne:['Up right','Haut droite'],
 sw:['Down left','Bas gauche'],se:['Down right','Bas droite']
};
function placementPanel(){
 const d=defs[tool];
 const pad=Object.entries(directions).map(([dir,names])=>button('step:'+dir,icon('step',26),tr(...names)+tr(' · one tile',' · une case'),dir)).join('');
 const rotate=mode==='path'?sq('turn','rotate-cw',tr('Change bend','Inverser le coude'),'tool'):d.rotates?sq('turn','rotate-cw',tr('Rotate','Pivoter'),'tool'):'';
 return '<div class="placement panel" role="group" aria-label="'+tr('Position','Position')+'">'+
  '<div class="pad">'+pad+'</div><div class="place-body"><div class="place-title">'+esc(d[lang])+'</div>'+
  '<div class="place-status" role="status" aria-live="polite" aria-atomic="true"></div>'+
  '<button id="placeBtn" data-act="place" class="primary" disabled>'+tr('Place','Placer')+' · '+money(d.cost)+'</button></div>'+
  '<div class="placement-tools">'+sq('unpin','x',tr('Cancel preview','Annuler l’aperçu'),'tool')+rotate+'</div></div>';
}
function syncPlacement(){
 if(!confirmCell||!el('placeBtn'))return;
 const panel=drawer.querySelector('.placement'),p=check(...confirmCell),bad=Boolean(p.error),count=p.blocked.length;
 if(p.parts){
  el('placeBtn').textContent=(reface?tr('Repave','Rénover'):tr('Place','Placer'))+' · '+money(p.fee);
  panel.querySelector('.place-title').textContent=tr(...surfaces[surface])+' · '+p.parts.length+tr(p.parts.length===1?' tile':' tiles',p.parts.length===1?' case':' cases');
 }
 const isolated=!bad&&defs[tool].price&&!hasAccess(sim,p.b,defs);
 const label=p.parts&&reface&&p.error==='occupied'?tr('Paths only','Allées seulement'):p.parts&&reface&&p.error==='start'?tr('Same paving','Déjà posé'):isolated?tr('Needs a path','Allée requise'):p.error==='start'?tr('Choose end tile','Choisir la fin'):p.error==='outside'?tr('Outside park','Hors terrain'):p.error==='funds'?tr('Not enough cash','Fonds insuffisants'):p.error==='occupied'?
  (count===1?tr('1 blocked tile','1 case bloquée'):tr(count+' blocked tiles',count+' cases bloquées')):p.parts&&p.parts.length===1?tr('Tap to extend','Touchez pour prolonger'):tr('Ready to build','Terrain libre');
 const status=panel.querySelector('.place-status');
 if(status.textContent!==label){status.innerHTML=icon(bad?'x':isolated?'info':'check',16)+'<span>'+label+'</span>';dirty=true}
 panel.classList.toggle('blocked',bad);panel.classList.toggle('isolated',!!isolated);
 el('placeBtn').disabled=bad;
 for(const dir of Object.keys(directions)){
  const [i,j]=shiftCell(confirmCell,dir);panel.querySelector('.'+dir).disabled=(i===confirmCell[0]&&j===confirmCell[1])
 }
}
function revealPreview(){
 if(!confirmCell)return;
 const b=check(...confirmCell).b,[u,v]=anchor(b,defs);
 const viewBottom=drawer.getBoundingClientRect().top-12;
 const minY=el('top').getBoundingClientRect().bottom+12;
 const panel=drawer.getBoundingClientRect(),wide=H<=510&&W>=621;
 const x=(u-cam.x)*cam.k+W/2,y=(v-cam.y)*cam.k+H/2;
 const radius=defs[tool].size*32*cam.k;
 const minX=wide&&y+radius/2>viewBottom&&W-panel.right>radius*2+76?panel.right+10:12;
 const maxX=wide?W-68:W-12;
 const maxY=wide&&minX!==12?H-16:viewBottom;
 const marginX=min(radius+5,(maxX-minX)/2);
 const base=min(radius/2+6,(maxY-minY)*.42);
 const height=min((bounds[tool]?.[1]||76)*cam.k+4,maxY-minY-base);
 const cx=clamp(x,minX+marginX,maxX-marginX),cy=clamp(y,minY+height,maxY-base);
 cam.x+=(x-cx)/cam.k;cam.y+=(y-cy)/cam.k;limit()
}
function pin(cell){
 const first=!confirmCell;
 confirmCell=shiftCell(cell,'');hover=null;
 if(first)buildUI();else syncPlacement();
 revealPreview();dirty=true
}
function nudge(dir){autoRoute=null;if(confirmCell)pin(shiftCell(confirmCell,dir))}
function unpin(){autoRoute=pathStart=confirmCell=hover=null;buildUI()}

function buildUI(){
 if(editor){renderDesign();return}
 canvas.classList.toggle('build',!!mode);document.body.classList.toggle('building',!!mode);
 for(const b of document.querySelectorAll('#dock button')){let on=b.dataset.act==='mode:'+mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 const close=sq('clear','x',tr('Done','Terminer'),'tool'),back=sq('undo','undo-2',tr('Undo','Annuler la modification'),'tool');
 if(drawer.querySelector('.shelf'))savedShelf=drawer.querySelector('.shelf').scrollLeft;
 drawer.classList.toggle('adjusting',!!confirmCell);document.body.classList.toggle('placing',!!confirmCell);
 let html='';
 if(confirmCell)html=placementPanel();
 else if(mode){
  const d=defs[tool],line=mode==='remove'?tr('Tap an object to remove it.','Touchez un objet à retirer.'):mode==='path'?tr('Tap start, then end','Touchez le début, puis la fin')+' · '+money(d.cost):'';
  if(mode==='path')html=pavingPanel(back,close);
  else if(line)html='<div class="panel prompt"><span>'+line+'</span>'+back+close+'</div>';
  else{
   let list=Object.values(defs).filter(a=>a.group===mode&&a.id!=='customrail');
   const hint=esc(d[lang])+' · '+d.size+' × '+d.size;
   html='<div class="shelfhead">'+button('catalog',icon('grid',16)+tr('All','Tout voir')+' ('+list.length+')','','allitems')+(mode==='rides'?designButton():'<div class="hint">'+hint+'</div>')+'</div><div class="panel sub"><div class="shelf">'+list.map(a=>{
    const locked=!eligible(s,a.id);
    return button(locked?'study:'+a.segment:'pick:'+a.id,'<canvas data-pic="'+a.id+'"></canvas>'+esc(a[lang])+'<span>'+(locked?icon('lock',13)+tr('Research','Recherche'):money(a.cost))+'</span>','',locked?'locked':tool===a.id?'on':'')
   }).join('')+'</div><div class="tools">'+back+close+'</div></div>';
  }
 }
 drawer.innerHTML=html;if(mode==='path')paveThumbs();drawer.querySelectorAll('[data-pic]').forEach(e=>preview(e,e.dataset.pic));
 if(drawer.querySelector('.shelf'))drawer.querySelector('.shelf').scrollLeft=savedShelf;
 if(confirmCell)syncPlacement();
 const u=$('[data-act=undo]');if(u)u.disabled=!undo.length;
 dirty=true;
}
function choose(g,id){
 leaveMap(true);
 pathStart=autoRoute=null;if(!id)savedShelf=0;if(g!=='path')reface=false;
 if(!!mode!==!!g)ground=null;mode=g;tool=id||Object.values(defs).find(a=>a.group===g)?.id||'';turn=tool==='smskull'?2:0;confirmCell=hover=null;buildUI();
 if(drawer.querySelector('.shelf')&&!id)drawer.querySelector('.shelf').scrollLeft=0;
}
function check(x,y){
 if(mode==='remove'){
  const b=land(x,y)?sim.cells.get(index(x,y)):null;
  return {b,fee:b&&!b.wild?-floor((b.id==='path'?surfaceCost(b.surface||'stone'):details(b,defs[b.id]).cost)*.5):0,error:!b||b.id==='gate'?tr('Select a removable item.','Choisissez un objet à retirer.'):''}
 }
 if(mode==='path'&&pathStart)return pathPlan(sim,defs,pathStart,[x,y],turn,autoRoute,surface,reface);
 if(mode==='path')return pathPlan(sim,defs,[x,y],[x,y],turn,null,surface,reface);
 return checkPlacement(sim,defs,tool,x,y,turn)
}
function edit(x,y){
 const {b,fee,wild,error,parts}=check(x,y);
 if(error){
  if(mode==='remove')note(error,true);else pin([x,y]);
  return
 }
 sim.update();
 const remove=mode==='remove',removed=remove?[b]:[...wild];
 const added=remove?[]:parts||[b];undo.push({removed,added,fee});if(undo.length>40)undo.shift();
 s.cash-=fee;s.objects=s.objects.filter(o=>!removed.includes(o));s.objects.push(...added);pathStart=autoRoute=null;
 sim.rebuild();ground=null;confirmCell=hover=null;buildUI();update();save();audio.effect(remove?'remove':'build');
 if(b.linked===false&&!remove){choose('');note(tr('Tap the new building to plan a path.','Touchez la construction pour tracer une allée.'))}
 else if(remove&&fee<0)note('+'+money(-fee));
}
function undoBuild(){
 if(confirmCell){unpin();return}
 if(!undo.length)return;
 const u=undo.pop();sim.update();s.objects=s.objects.filter(o=>!u.added.includes(o));s.objects.push(...u.removed);s.cash+=u.fee;
 sim.rebuild();ground=null;confirmCell=hover=null;buildUI();update();save();audio.effect('remove')
}
const bounds={coaster:[168,196,69],wheel:[78,184,32],tower:[53,197,34],swing:[71,124,36],carousel:[67,118,36],ice:[51,94,27],burger:[51,95,26],drinks:[51,95,26],gate:[59,96,29],fountain:[42,50,18]};
function paint(){
 dirty=false;
 const c=ctx,k=cam.k*D,cx=round(D*W/2-cam.x*k),cy=round(D*H/2-cam.y*k);
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#42bacc';c.fillRect(0,0,canvas.width,canvas.height);
 c.setTransform(k,0,0,k,cx,cy);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="medium";
 if(!ground)ground=terrainBuffer=terrain(sim.anchors,defs,!!mode,terrainBuffer);
 c.drawImage(ground,-ground.worldW/2,-ground.worldH/2,ground.worldW,ground.worldH);
 const t=age,list=[];hit=[];
 const visible=(x,y,w=60,h=110)=>abs(x-cam.x)<W/(2*cam.k)+w&&y+90>cam.y-H/(2*cam.k)&&y-h<cam.y+H/(2*cam.k);
 for(let i=0;i<400;i++){
  const ix=rand(i+444)*side,iy=rand(i+5888)*side;if(land(round(ix),round(iy)))continue;
  let [x,y]=pt(ix,iy);if(!visible(x,y))continue;
  y+=19;c.fillStyle='rgba(255,255,236,'+(.39+.29*Math.sin(i+t*2))+')';c.fillRect(x+Math.sin(t+i)*4,y,9,1.5)
 }
 boat(c,t);
 for(const b of s.objects){
  if(b===editor?.old)continue;
  if(b.id==='customrail'){
   const q=built(b);enqueueTrack(list,q,t,!stopped(b)&&b.linked,b.linked&&b.open);continue
  }
  if(b.id==='path')continue;const extent=(defs[b.id].size-1)/2,[x,y]=pt(b.x+extent,b.y+extent);
  if(!visible(x,y,195,218))continue;
  list.push({x,y,z:y,b})
 }
 const g=sim.guests;
 for(let i=0;i<E.count()*8;i+=8){
  if(g[i+5]===1)continue;
  const p=g[i],q=g[i+1],v=g[i+7],f=min(1,(g[i+2]+delay*(89+v%44))/1024);
  const dx=q%side-p%side,dy=floor(q/side)-floor(p/side);
  const [x,y]=pt(p%side+dx*f+(rand(v+815)-.5)*.61,floor(p/side)+dy*f+(rand(v+249)-.5)*.61);
  if(visible(x,y))list.push({x,y,z:y,v,dx:dx-dy,dy:dx+dy});
 }
 list.sort((a,b)=>a.z-b.z);
 const h=confirmCell||hover,ghost=!editor&&mode&&h?check(...h):null;
 if(ghost?.b&&mode==='remove')eachTile(ghost.b,defs,(i,j)=>diamond(c,...pt(i,j),'#ff644d95',1,'white',1.5));
 for(const o of list){
  c.save();c.translate(o.x,o.y);
  if(o.rail){
   if(editor)c.globalAlpha=.5;
   if(ghost?.b===o.rail&&mode==='remove')c.globalAlpha=.56;
   paintRailItem(c,o,t);
   if(o.platform===2&&(stopped(o.rail)||!o.rail.linked)){
    c.fillStyle='#b43827';c.beginPath();c.arc(0,-73,11,0,Math.PI*2);c.fill();
    c.fillStyle='white';c.font='900 15px Nunito';c.textAlign='center';c.fillText(o.rail.wear>=100?'×':!o.rail.open?'Ⅱ':'!',0,-68)
   }
  }else if(o.b){
   const b=o.b;
   if(editor)c.globalAlpha=b.wild?.16:.58;
   if(ghost?.wild?.has(b))c.globalAlpha=.29;
   if(ghost?.b===b&&mode==='remove')c.globalAlpha=.56;
   const id=b.id,def=defs[id];
   if(b.wild&&[[-1,-1],[-2,-2],[-1,-2],[-2,-1]].some(([dx,dy])=>defs[sim.cells.get(index(b.x+dx,b.y+dy))?.id]?.rotates))c.scale(.58,.58);
   drawThing(c,id,b.wear>=100||b.open===false||b.linked===false?0:t,index(b.x,b.y),b.rot,defs);
   if(bounds[id])hit.push({...o,size:bounds[id]});
   else if(def.rotates)hit.push({...o,size:def.family==='spooky'?[25,60,6]:def.family==='wood'?[17,27,6]:[17,id.startsWith('tgs')?30:44,5]});
   if(def.price&&(!b.linked||stopped(b))){
    const y=-(bounds[id][1]+9);c.fillStyle='#b43827';c.beginPath();c.arc(0,y,11,0,Math.PI*2);c.fill();
    c.fillStyle='white';c.font='900 15px Nunito';c.textAlign='center';c.fillText(b.wear>=100?'×':!b.open?'Ⅱ':'!',0,y+5)
   }
  }else guest(c,o.v,t,o.dx,o.dy);
  c.restore()
 }
 if(editor)drawEditing(c,editor,editor.clock,cam.k);
 if(!mode)atmosphere(c);
 if(ghost&&mode!=='remove')drawPlacement(c,ghost,defs,t,k,cam.k);
}
function loop(now){
 const dt=min(.24,(now-prev)/1000);prev=now;
 if(editor&&!modal.open&&!document.hidden&&editor.testing){editor.clock+=dt;dirty=true}
 if(!editor&&!modal.open&&speed&&!document.hidden){
  delay+=dt*8*speed;
  while(delay>=1){
   delay--;sim.tick();
   if(s.ticks%4===0){
    update();
    if(sim.events.length){for(const event of sim.events.splice(0))newDayEvent(event);save()}
    if(modal.open||!speed)break
   }
  }
  age=(s.ticks+delay)/8;
 }
 if(dirty||(!editor&&!modal.open&&speed&&now-t0>=31)){paint();t0=now}
 requestAnimationFrame(loop)
}
const pointers=new Map();let pinched=false,drag=false;
function tap(x,y,touch){
 let [a,b]=local(x,y),[i,j]=tile(a,b);
 if(overviewCam){
  leaveMap(true);cam.x=a;cam.y=b;cam.k=max(cam.k,W<630?1.15:1.42);limit();return
 }
 if(editor){designTap(i,j);return}
 if(mode){
  if(mode==='remove')edit(i,j);
  else{autoRoute=null;if(mode==='path'&&!confirmCell)pathStart=shiftCell([i,j],'');pin([i,j])}
  return
 }
 let target=land(i,j)?sim.cells.get(index(i,j)):null;
 if(!target||!defs[target.id].price){
  const ride=sim.entities.find(v=>v.id==='customrail'&&hitRail(built(v),a,b,11/cam.k));
  if(ride){origin='';selected=ride;show('item');return}
  for(let q=hit.length-1;q>=0;q--){
   const {x:xx,y:yy,b:obj,size:[w,h,bt]}=hit[q];
   if(abs(a-xx)<w*.91&&b>yy-h&&b<yy+bt){target=obj;break}
  }
 }
 if(!target)return;
 if(target.id==='gate'){show('report');return}
 if(target.id==='path'||target.wild)return;
 origin='';selected=target;show('item');
}
function pinch(){
 const [p,q]=[...pointers.values()];return [(p.x+q.x)/2,(p.y+q.y)/2,hypot(p.x-q.x,p.y-q.y)]
}
canvas.onpointerdown=e=>{
 if(e.button===2){if(editor)endDesign();else choose('');return}
 if(pointers.size>=2)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
 if(pointers.size===1){drag=pinched=false}else{pinched=true;hover=null}
};
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
 if(!p){if(!editor&&mode&&e.pointerType==='mouse'){hover=tile(...local(x,y));dirty=true}return}
 const prev=pointers.size===2?pinch():null,dx=x-p.x,dy=y-p.y;p.x=x;p.y=y;
 if(prev){
  let [u,v,d]=pinch();zoom(d/max(prev[2],1),prev[0],prev[1]);cam.x-=(u-prev[0])/cam.k;cam.y-=(v-prev[1])/cam.k;limit()
 }else if(drag||hypot(x-p.x0,y-p.y0)>5){drag=true;cam.x-=dx/cam.k;cam.y-=dy/cam.k;hover=null;limit()}
};
canvas.onpointerup=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!drag&&!pinched)tap(e.clientX,e.clientY,e.pointerType!=='mouse')};
canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.onpointerleave=()=>{hover=null;dirty=true};canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.002),e.clientX,e.clientY)},{passive:false});
function chooseSpeed(v){speed=v;document.querySelectorAll('.spd').forEach(e=>{e.classList.toggle('on',e.dataset.act==='speed:'+v);e.setAttribute('aria-pressed',e.classList.contains('on'))});dirty=true}
function close(){sampleParks.clear();watchCards?.disconnect();modal.close();dirty=true}
function pane(title,body){
 watchCards?.disconnect();
 if(slug!=='new'&&slug!=='brief')sampleParks.clear();
 modal.classList.toggle('chooser',slug==='new');modal.classList.toggle('brief',slug==='brief');
 modal.classList.toggle('browse',slug==='catalog');modal.classList.toggle('manage',!!tabLabels[slug]);
 modal.innerHTML='<header><h2>'+esc(title)+'</h2>'+sq('close','x',tr('Close','Fermer'))+'</header><div class="content">'+body+'</div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 modal.querySelectorAll('[data-pic]').forEach(e=>preview(e,e.dataset.pic))
}
const table=rows=>'<div class="table">'+rows.map(([l,r])=>'<span>'+l+'</span><b>'+r+'</b>').join('')+'</div>';
function trackName(i){
 const [,name,author]=tracks[i];return '<span class="trackinfo"><strong>'+name+'</strong><small>'+author+'</small></span>'
}
function nowPlaying(){
 return button('music',icon('music-2',22)+trackName(audio.track),tr('Playlist','Liste de lecture'),'trackbutton')+sq('next','skip-forward',tr('Next track','Piste suivante'))
}
function songs(){
 return tracks.map((a,i)=>button('track:'+i,(i===audio.track?icon(audio.paused?'pause':'music-2'):icon('play',15))+trackName(i),'','song'+(i===audio.track?' active':''))).join('')
}
function volControl(){
 return '<label class="line">'+tr('Music volume','Volume de la musique')+'<input data-vol="0" type="range" min="0" max="100" value="'+round(audio.levels[0]*100)+'"></label>'
}
function player(){
 return sq('previous','skip-back',tr('Previous track','Piste précédente'))+sq('togglePlay',audio.paused?'play':'pause',audio.paused?tr('Play music','Lire la musique'):tr('Pause music','Suspendre la musique'),'main')+sq('next','skip-forward',tr('Next track','Piste suivante'))+sq('repeat','repeat',audio.repeat?tr('Turn off repeat','Désactiver la répétition'):tr('Repeat track','Répéter la piste'),audio.repeat?'sq on':'sq soft');
}
document.addEventListener('park-audio',()=>{
 if(!modal.open)return;
 if(el('nowplaying'))el('nowplaying').innerHTML=nowPlaying();
 if(el('songs')){el('player').innerHTML=player();el('songs').innerHTML=songs()}
 let range=$('[data-vol="0"]');if(range)range.value=round(audio.levels[0]*100);
 const b=$('[data-act=toggle]');if(b)b.innerHTML=icon(audio.enabled?'volume-2':'volume-x')+(audio.enabled?tr('On','Activé'):tr('Off','Désactivé'));
});
document.addEventListener('park-audio-error',()=>note(tr('The track could not be loaded.','Le chargement de la piste a échoué.')));
const tabLabels={
 goals:['Goals','Objectifs'],report:['Finances','Finances'],team:['Staff','Équipe'],visitors:['Guests','Public'],lab:['Research','Recherche']
};
const trophyNames=[['In progress','En cours'],['Bronze','Bronze'],['Silver','Argent'],['Gold','Or']];
const seasonTitle=i=>tr(...scenarios[i].slice(0,2));
const wx=(v,n=20)=>'<span class="wx w'+v+'">'+icon(['sun','hot','rain','cloud'][v],n)+'</span>';
const taskRow=([n,t,en,fr],done=false)=>'<div class="quest '+(done?'done':'')+'"><div>'+icon(done?'check':'trophy',17)+tr(en,fr)+'<b>'+ (done?'✓':number(n)+' / '+number(t))+'</b></div><i><b style="width:'+clamp(done?100:n*100/t,0,100)+'%"></b></i></div>';
function manager(id){
 const p=s.plan,c=census(s,defs),fx=effects(s,c,E.count()),cost=operating(s),ch=chapter(p);
 const tabs=Object.entries(tabLabels).map(([key,names])=>button(key,tr(...names),'',key===id?'on':'')).join('');
 const total=E.operating()*10+cost.total;
 const stepper=(label,key,n,lo,hi,fmt=number)=>'<div class="line stepper"><b>'+label+'</b><span>'+
  button(key+':-1',icon('minus'),tr('Decrease','Réduire')+' · '+label,'tool',n<=lo)+
  '<strong>'+fmt(n)+'</strong>'+button(key+':1',icon('plus'),tr('Increase','Augmenter')+' · '+label,'tool',n>=hi)+'</span></div>';
 const forecast='<div class="forecast">'+[0,1,2,3].map(i=>'<div>'+wx(weather(s,i),21)+'<b>'+tr(...weatherNames[weather(s,i)])+'</b><small>'+tr('Day ','Jour ')+(day(s)+i)+'</small></div>').join('')+'</div>';
 const facilities=(list)=>list.map(b=>{
  const d=details(b,defs[b.id]),q=E.stat(index(b.x,b.y),4),bad=b.wear>=100||!b.linked;
  const tag=b.wear>=100?tr('Broken','En panne'):!b.open?tr('Closed','Fermé'):!b.linked?tr('No path','Sans accès'):q>0?q+tr(' waiting',' en file'):d.group==='rides'?tr('Wear ','Usure ')+b.wear+'%':money(b.price);
  return button('inspect:'+index(b.x,b.y),'<span>'+esc(b.id==='customrail'&&b.title||d[lang])+'</span><b>'+tag+'</b>'+icon('chevron-right',14),'','rowbtn facility'+(bad?' red':''))
 }).join('');
 let html='';
 if(id==='goals'){
  if(!p.scenario)html+=button('new',icon('trophy')+tr('Explore scenarios','Voir les scénarios'),'','primary');
  if(p.scenario){
   const end=scenarios[p.scenario][2],early=floor(.75*end);
   html+='<div class="mission"><div class="line"><h3>'+seasonTitle(p.scenario)+'</h3><b>'+tr('Day ','Jour ')+day(s)+' / '+end+'</b></div>'+
    (p.medal?'<div class="prize">'+icon('trophy')+tr(...trophyNames[p.medal])+tr(' · Day ',' · Jour ')+p.won+' · +'+money(p.medal*2500)+'</div>':
    '<small>'+tr('Meet all targets together. Gold by day ','Atteignez ces objectifs en même temps. Or avant la fin du jour ')+early+tr(', silver by day ', ', argent avant la fin du jour ')+end+tr(', bronze after that.',', bronze ensuite.')+'</small>')+
    (p.medal?'':scenarioGoals(s,c,E).map(g=>taskRow(g,g[0]>=g[1])).join(''))+'</div>';
  }
  const count=challenges(s,c,E).filter((a,i)=>p.awards&(1<<i)).length;
  html+='<div class="line"><h3>'+tr('Park milestones','Progression du parc')+'</h3><strong>'+count+' / 20</strong></div>';
  for(let j=0;j<5;j++){
   const active=j===ch,done=j<ch;
   html+='<details class="stage" '+(active?'open':'')+'><summary>'+icon(active?'trophy':done?'check':'lock',17)+(j+1)+' · '+tr(...chapterNames[j])+'<b>'+(!done?'+'+money(250*(j+1)):'✓')+'</b></summary>'+
   challenges(s,c,E).slice(4*j,4*j+4).map((v,i)=>taskRow(v,!!(p.awards&(1<<(4*j+i))))).join('')+'</details>'
  }
  html+='<small>'+tr('Each target in the current chapter pays the indicated bonus. Only connected, open businesses count.','Chaque objectif du chapitre actif rapporte la prime indiquée. Seuls les établissements ouverts et reliés à l’entrée comptent.')+'</small>'+(p.scenario?row('new','plus',tr('Explore scenarios','Voir les scénarios')):'');
 }
 if(id==='report'){
  const net=s.profit-cost.total;
  html+='<div class="line"><h3>'+esc(s.name)+'</h3>'+sq('rename','pencil',tr('Rename','Renommer'),'tool')+'</div>'+
  '<div class="balancebox"><span>'+tr('Cash','Encaisse')+'<strong>'+money(s.cash)+'</strong></span><span>'+tr('Yesterday','Hier')+'<strong>'+(day(s)>1?money(s.last):'–')+'</strong></span></div>'+
  stepper(tr('Admission','Prix d’entrée'),'admission',p.admission,0,20,money)+
  '<small>'+tr('Suggested admission is ','Tarif suggéré de ')+money(E.fairGate())+tr('. Higher prices reduce demand. Estimated attendance is ','. Un tarif supérieur réduit la demande. Fréquentation estimée de ')+E.capacity()+tr(' guests.',' visiteurs.')+'</small>'+
  table([[tr('Net so far, after daily fees','Résultat actuel après frais fixes'),money(net)],[tr('Operating costs per day','Dépenses par jour'),money(total)],[tr('Attractions and shops','Manèges et kiosques'),money(E.operating()*10)],[tr('Payroll','Salaires'),money(cost.wages)],[tr('Research','Recherche'),money(cost.lab)],[tr('Interest','Intérêts'),money(cost.interest)]]);
  if(p.history.length){
   const mx=max(1,...p.history.map(h=>abs(h.net)));
   html+=rule+'<h3>'+tr('Daily net income','Résultat par jour')+'</h3><div class="history">'+p.history.map((h,i)=>'<span class="'+(h.net<0?'loss':'')+'" title="'+money(h.net)+'"><i style="height:'+max(2,round(54*abs(h.net)/mx))+'px"></i>'+ (day(s)-p.history.length+i)+'</span>').join('')+'</div>'+
    '<div class="line"><small>'+tr('Last ','Total sur ')+min(7,p.history.length)+tr(' completed days',' jours écoulés')+'</small><strong>'+money(weekly(s))+'</strong></div>'
  }
  html+=rule+'<div class="line"><h3>'+tr('Loan balance','Solde de l’emprunt')+'</h3><strong>'+money(p.loan)+'</strong></div><small>'+tr('Daily interest of 2%. Credit limit is $25,000.','Intérêts de 2 % par jour. Limite de crédit de 25 000 $.')+'</small><div class="btns">'+
   button('borrow',tr('Borrow','Emprunter')+' '+money(2500),'','soft',p.loan>=25000)+button('payback',tr('Repay','Rembourser')+' '+money(min(2500,p.loan)),'','soft',!p.loan||s.cash<min(2500,p.loan))+'</div>'+
   row('team','wrench',tr('Staff and maintenance','Personnel et entretien'));
 }
 if(id==='team'){
  html+='<div class="line"><h3>'+tr('Daily wages','Salaires par jour')+'</h3><strong>'+money(cost.wages)+'</strong></div>';
  for(let i=0;i<3;i++){
   const need=[fx.cleaningNeed,fx.mechanicNeed,0][i];
   html+=stepper(tr(...roster[i]),'hire'+i,p.staff[i],0,12)+'<small class="wage '+(need>p.staff[i]?'danger':'')+'">'+money(roster[i][2])+tr(' each per day. ',' par personne et par jour. ')+(i===2?tr('Attracts up to 12% more guests.','Jusqu’à 12 % de visiteurs en plus.'):tr('Recommended staff of ','Effectif recommandé de ')+need+'.')+'</small>'
  }
  html+=rule+table([[tr('Cleanliness','Propreté'),p.clean+'%'],[tr('Trash bins','Poubelles'),c.bins],[tr('Open attractions','Manèges ouverts'),c.rides.length]])+
   '<small>'+tr('Bins reduce cleaning needs. Each mechanic services one worn ride at day’s end. At 100% wear a ride stops. Tap a ride to fix it immediately.','Les poubelles réduisent le travail de nettoyage. Chaque mécanicien révise un manège usé en fin de journée. À 100 % d’usure, le manège s’arrête. Touchez-le pour le réparer immédiatement.')+'</small>'+
   facilities(sim.entities.filter(b=>defs[b.id].group==='rides').sort((a,b)=>b.wear-a.wear))
 }
 if(id==='visitors'){
  const groups=[0,0,0];let queued=0;
  for(let i=0;i<E.count()*8;i+=8){groups[sim.guests[i+7]%3]++;if(!sim.guests[i+5]&&sim.guests[i+6]>0)queued++}
  const advice=[];
  if(!c.total)advice.push(tr('Link an open ride to the entrance with a path.','Reliez un manège ouvert à l’entrée par une allée.'));
  if(sim.entities.some(b=>!b.linked))advice.push(tr('Some facilities have no access path.','Certaines installations n’ont pas d’allée d’accès.'));
  if(c.rides.length&&c.m[4]<2)advice.push(tr('Guests want a second food option.','Les visiteurs souhaitent plus de choix pour manger.'));
  if(p.admission>E.fairGate())advice.push(tr('Admission is expensive for this park.','Le tarif d’entrée est élevé pour ce parc.'));
  if(p.clean<75||fx.cleaningNeed>p.staff[0])advice.push(tr('Add bins or hire cleaners.','Ajoutez des poubelles ou embauchez du personnel d’entretien.'));
  if(c.total>=5&&!c.toilets)advice.push(tr('Visitors need restrooms.','Les visiteurs cherchent des toilettes.'));
  if(c.m[2]>=3&&!c.aid)advice.push(tr('Thrill seekers need first aid nearby.','Ajoutez un poste de premiers soins pour les amateurs de sensations.'));
  if(c.seats<3)advice.push(tr('Add benches or picnic tables for rest.','Prévoyez des bancs ou des tables de pique-nique.'));
  if(c.indoor<3)advice.push(tr('Indoor attractions help on rainy days.','Les attractions couvertes attirent le public les jours de pluie.'));
  html+='<h3>'+tr('Weather forecast','Prévisions météo')+'</h3>'+forecast+
    '<small>'+tr('Rain favours indoor attractions. Heat increases demand for ice cream, lemonade and the log flume.','La pluie favorise les attractions couvertes. La chaleur augmente la demande de crème glacée, de limonade et de bûche aquatique.')+'</small>'+
    table([[tr('In the park','Dans le parc'),E.count()+' / 480'],[tr('Currently queuing','Dans les files'),queued],[tr('Total admissions','Entrées cumulées'),number(s.admitted)]])+
    '<div class="crowd">'+groups.map((n,i)=>'<b>'+tr(...segments[i+1])+'<strong>'+n+'</strong></b>').join('')+'</div>'+
    (advice.length?'<div class="advice">'+advice.map(v=>'<p>'+v+'</p>').join('')+'</div>':'')+rule+
    '<h3>'+tr('Advertising','Publicité')+'</h3>'+
    (p.days?'<div class="box">'+tr(...segments[p.ad])+' · '+p.days+tr(' days left',' jours restants')+'</div>':
     '<small>'+tr('Choose a target audience. A three-day campaign costs $750 and increases demand by 24 percentage points.','Choisissez un public. Une campagne de trois jours coûte 750 $ et augmente la demande de 24 points de pourcentage.')+'</small><div class="btns">'+[1,2,3].map(i=>button('promo:'+i,tr(...segments[i]),'','soft',s.cash<750)).join('')+'</div>')+
    rule+'<h3>'+tr('Rides and shops','Manèges et kiosques')+'</h3>'+facilities(sim.entities);
 }
 if(id==='lab'){
  html+='<h3>'+tr('Ride research','Recherche sur les manèges')+'</h3>';
  if(ready(s))html+='<p>'+tr('All 17 preset rides and the custom coaster are available. Scenarios let you choose which rides to develop first.','Les 17 manèges prédéfinis et le circuit sur mesure sont disponibles. Dans les scénarios, choisissez les manèges à développer en premier.')+'</p>';
  else html+='<p>'+tr('Each new model takes four points. Changing projects keeps your progress.','Chaque nouveau modèle nécessite quatre points. Changer de projet conserve la progression.')+'</p>'+
   '<div class="btns budget">'+budgets.map((n,i)=>button('budget:'+i,(i===0?tr('Pause','Pause'):'+'+i+' pt'+(i===2?'s':''))+'<small>'+money(n)+tr('/day','/jour')+'</small>','',i===p.budget?'on':'soft')).join('')+'</div>';
  for(let i=0;i<3;i++){
   const ids=projects[i],cur=floor(p.work[i]/4),v=cur===3?4:p.work[i]%4;
   html+='<div class="project"><div class="line"><h3>'+tr(...segments[i+1])+'</h3><b>'+p.work[i]+' / 12</b></div>'+
   '<div class="blueprints">'+ids.map((key,j)=>'<span class="'+(j<cur?'unlocked':j===cur?'studying':'future')+'"><canvas data-pic="'+key+'"></canvas><b>'+defs[key][lang]+'</b>'+icon(j<cur?'check':j===cur?'flask':'lock',15)+'</span>').join('')+'</div>'+
   (cur<3?button('focus:'+i,(p.focus===i?(p.budget?tr('In progress','En cours'):tr('On hold','En pause')):tr('Prioritize','Prioriser'))+' · '+(4-v)+tr(v===3?' point left':' points left',v===3?' point restant':' points restants'),'',p.focus===i?'on':'soft'):'')+'</div>'
  }
  if(ready(s))html+=row('new','plus',tr('Explore scenarios','Voir les scénarios'))
 }
 pane(tr('Park management','Gestion du parc'),'<div class="tabs">'+tabs+'</div>'+html);
 const active=modal.querySelector('.tabs .on');
 if(active)active.parentNode.scrollLeft=active.offsetLeft-40
}
// All start cards share the same deterministic factories as the actual game.
let parkTab='scenario',parkSize=0,parkScroll=0,watchCards=null;
const startTypes=['scenario','built','empty'];
const sizeNames={0:['All','Toutes'],20:['Small','Petites'],32:['Medium','Moyennes'],48:['Large','Grandes']};
const difficulty=[[],['Easy','Facile'],['Intermediate','Intermédiaire'],['Hard','Difficile']];
const mapName=n=>tr(sizeNames[n][0],{20:'Petite',32:'Moyenne',48:'Grande'}[n])+' · '+n+' × '+n;
const tabName=t=>t==='scenario'?tr('Scenarios','Scénarios'):t==='built'?tr('Built parks','Parcs bâtis'):tr('Empty land','Terrains');
const starts=type=>type==='scenario'?[4,12,8,5,11,13,6,9,14,7,10,15,1,2,3]:[12,3,7,1,6,10,2,8,9,4,5,11,0];
const locationOf=(type,id)=>islands[type==='scenario'?missionMap(id):id];
const sampleParks=new Map();
function startData(value,fresh=false){
 const memo=lang+'-'+value;
 if(!fresh&&sampleParks.has(memo))return sampleParks.get(memo);
 const [type,num]=value.split('-'),id=+num;
 const m=locationOf(type,id),challenge=type==='scenario',row=challenge?scenarios[id]:null;
 const park=challenge?scenario(defs,id,lang):newPark(defs,id,type,lang);
 const count=group=>park.objects.filter(b=>defs[b.id].group===group).length;
 const rides=count('rides'),shops=count('shops');
 const free=area(m)-park.objects.reduce((a,b)=>a+(b.wild?0:defs[b.id].size**2),0);
 const record={type,id,m,park,row,challenge,rides,shops,free,title:challenge?seasonTitle(id):m[lang]};
 if(!fresh)sampleParks.set(memo,record);
 return record
}
const areas=new Map();
function area(m){
 if(!areas.has(m.id)){
  let n=0;
  for(let x=0;x<m.n;x++)for(let y=0;y<m.n;y++)if(landAt(m.id,x,y))n++;
  areas.set(m.id,n)
 }
 return areas.get(m.id)
}
function cardArt(key,m,mark=''){
 return '<span class="postcard"><canvas aria-hidden="true" width="560" height="280" data-start="'+key+'"></canvas><span class="carddims">'+m.n+' × '+m.n+'</span>'+mark+'</span>'
}
function renderStarts(){
 watchCards?.disconnect();
 const render=node=>{
  const {m,park}=startData(node.dataset.start);
  postcard(node,m.id,park.objects,defs)
 };
 if(typeof IntersectionObserver==='function'){
  watchCards=new IntersectionObserver(items=>{
   for(const item of items)if(item.isIntersecting&&item.target.isConnected){
    watchCards.unobserve(item.target);render(item.target)
   }
  },{root:el('parkList'),rootMargin:'200px 0px'})
 }
 for(const canvas of modal.querySelectorAll('[data-start]')){
  if(watchCards)watchCards.observe(canvas);else render(canvas)
 }
}
function makeCard(i){
 const key=parkTab+'-'+i,{m,challenge,row,rides,shops,free,park,title}=startData(key);
 const best=challenge?Number(read('pine.medal.'+i)):0;
 const medal=best>0&&trophyNames[best]?'<span class="bestmedal">'+icon('trophy',15)+tr(...trophyNames[best])+'</span>':'';
 const subtitle=challenge?m[lang]+' · '+tr(...difficulty[row[4]]):rides?
   rides+tr(' rides · ',' manèges · ')+shops+tr(' shops',' kiosques'):number(free)+tr(' free tiles',' cases libres');
 return button('scenario:'+key,cardArt(key,m,medal)+
   '<span class="cardtext"><b>'+esc(title)+'</b><span>'+esc(subtitle)+'</span>'+
   '<strong>'+(challenge?row[2]+tr(' days',' jours')+' · ':'')+money(park.cash)+icon('chevron-right',16)+'</strong></span>','','parkcard')
}
function newGame(back=false){
 slug='new';
 const list=starts(parkTab).filter(i=>!parkSize||locationOf(parkTab,i).n===parkSize);
 const nav=startTypes.map(t=>button('parkTab:'+t,tabName(t)+' <span>'+starts(t).length+'</span>','',parkTab===t?'on':'')).join('');
 const filters=[0,20,32,48].map(n=>button('parkSize:'+n,tr(...sizeNames[n]),'',parkSize===n?'on':'')).join('');
 pane(tr('New park','Nouveau parc'),
  '<div class="parkfilters"><div class="parkmodes">'+nav+'</div><div class="parksizes">'+filters+'</div></div>'+
  '<div id="parkList" tabindex="-1"><div class="parkgrid">'+list.map(makeCard).join('')+'</div></div>');
 modal.querySelector('header h2').insertAdjacentHTML('afterend',sq('files','folder-open',tr('Saved parks','Parcs sauvegardés'),'openparks'));
 for(const b of modal.querySelectorAll('.parkfilters button'))b.setAttribute('aria-pressed',b.classList.contains('on'));
 el('parkList').scrollTop=back?parkScroll:0;renderStarts()
}
function brief(value){
 if(el('parkList'))parkScroll=el('parkList').scrollTop;
 slug='brief';
 const {id,m,challenge,row,park,rides,shops,free,title}=startData(value);
 const expected=challenge?onMap(m.id,()=>scenarioGoals(park,census(park,defs),{rating:()=>0,count:()=>0,stat:()=>0,accessible:()=>false})):[];
 const summary=challenge?tr(row[6],row[7]):rides?
  tr('The park is open and staffed. Set prices and expand at your own pace.','Le parc est ouvert et le personnel est en place. Ajustez les prix et agrandissez à votre rythme.'):
  tr('Start with the entrance, a short path and natural vegetation. Trees clear automatically as you build.','Commencez avec une entrée, une courte allée et la végétation naturelle. Les arbres sauvages se retirent automatiquement à la construction.');
 const facts=[[tr('Budget','Budget'),money(park.cash)],[tr('Rides','Manèges'),rides],[tr('Shops','Kiosques'),shops],[tr('Free tiles','Cases libres'),number(free)]];
 pane(title,'<div class="parkbrief"><div class="parkview">'+cardArt(value,m)+
   '<h3>'+(challenge?esc(m[lang])+' · ':tr('Map · ','Carte · '))+mapName(m.n)+'</h3>'+
   '<div class="parkfacts">'+facts.map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')+'</div></div>'+
   '<div class="parkdesc"><strong>'+(challenge?tr(...difficulty[row[4]])+' · '+row[2]+tr(' days',' jours'):tr('Free play · All rides unlocked','Jeu libre · Tous les manèges débloqués'))+'</strong><p>'+summary+'</p>'+
   (challenge?table(expected.map(([,t,en,fr])=>[tr(en,fr),number(t)]))+'<small>'+tr('You can continue after the deadline.','Vous pourrez continuer après l’échéance.')+'</small>':
   button('scenario:'+(rides?'empty':'built')+'-'+m.id,icon('repeat',17)+tr(rides?'See empty land':'See built park',rides?'Voir le terrain vierge':'Voir le parc bâti'),'','soft'))+
   '<small>'+tr('Your current park will be copied to Saved parks as the previous park.','Le parc actuel sera conservé comme parc précédent dans Parcs sauvegardés.')+'</small></div></div>'+
   '<div class="parkconfirm">'+button('backPark',tr('Back','Retour'),'','soft')+button('begin:'+value,icon('play',17)+tr('Start this park','Commencer la partie'),'','primary')+'</div>');
 postcard(modal.querySelector('[data-start]'),m.id,park.objects,defs)
}
let overviewCam=null;
function mapView(){
 if(overviewCam){leaveMap(true);return}
 if(mode)choose('');
 overviewCam={...cam};
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(let x=0;x<side;x++)for(let y=0;y<side;y++)if(land(x,y)){
  const [u,v]=pt(x,y);
  l=min(l,u-52);r=max(r,u+52);t=min(t,v-98);b=max(b,v+44)
 }
 for(const o of s.objects)if(!o.wild){
  const [u,v]=pt(o.x,o.y);t=min(t,v-(bounds[o.id]?.[1]||85));
  if(o.id==='customrail')for(const seg of built(o).parts)for(const point of seg.points)t=min(t,project(point)[1]-28)
 }
 const top=el('speed').getBoundingClientRect().bottom+8,bottom=el('dock').getBoundingClientRect().top-8;
 cam.k=min((W-(W>600?126:32))/(r-l),max(90,bottom-top)/(b-t));
 cam.x=(l+r)/2;cam.y=(b+t)/2+(H-top-bottom)/2/cam.k;
 document.body.classList.add('mapview');
 note(map[lang]+' · '+side+' × '+side+' · '+tr('Tap to zoom in','Touchez pour agrandir'));dirty=true
}
function leaveMap(restore=false){
 if(!overviewCam)return;
 if(restore)cam=overviewCam;
 overviewCam=null;document.body.classList.remove('mapview');el('toast').textContent='';dirty=true
}
const prevSlot='pinewater.previous.1';
let filter='all',origin='';
function gallery(){
 const list=Object.values(defs).filter(a=>a.group===mode&&a.id!=='customrail');
 const labels=[['all',tr('All','Tous')]];
 if(mode==='rides'||mode==='shops'){
  for(const seg of new Set(list.map(a=>a.segment)))labels.push([String(seg),tr(...segments[seg])]);
 }else if(mode==='decor')labels.push(['fair',tr('Fairground','Fête foraine')],['garden',tr('Garden','Jardin')],['basic',tr('Basics','Classiques')],['wood',tr('Wood','Bois')],['spooky',tr('Spooky','Frissons')],['stone',tr('Stone','Pierre')]);
 const filtered=list.filter(d=>filter==='all'||filter===String(d.segment)||filter===(d.art||d.family||'basic'));
 pane(tr(...groups[mode])+' · '+filtered.length,(mode==='rides'?designButton():'')+(labels.length>1?'<div class="tabs">'+labels.map(([k,v])=>button('filter:'+k,v,'',filter===k?'on':'')).join('')+'</div>':'')+
 '<div class="catalogue">'+filtered.map(d=>{
  const locked=!eligible(s,d.id);
  return button(locked?'study:'+d.segment:'select:'+d.id,'<canvas data-pic="'+d.id+'"></canvas><strong>'+esc(d[lang])+'</strong><b>'+(locked?icon('lock',14)+tr('Research','Recherche'):money(d.cost))+'</b><small>'+d.size+' × '+d.size+(d.price?' · '+d.cap+tr(' seats',' places'):'')+'</small>','','card'+(locked?' locked':'')+(tool===d.id?' chosen':''))
 }).join('')+'</div>');
 const focus=modal.querySelector('.tabs .on');if(focus)focus.parentNode.scrollLeft=focus.offsetLeft-35
}
function managerAct(id,n){
 const p=s.plan;
 if(id==='admission')p.admission=clamp(p.admission+n,0,20);
 else if(/^hire[012]$/.test(id)){const i=+id.slice(-1);p.staff[i]=clamp(p.staff[i]+n,0,12)}
 else if(id==='borrow'){const amount=min(2500,25000-p.loan);s.cash+=amount;p.loan+=amount}
 else if(id==='payback'){const amount=min(2500,p.loan);if(amount>s.cash)return;p.loan-=amount;s.cash-=amount}
 else if(id==='promo'){if(p.days||s.cash<750)return;s.cash-=750;p.days=3;p.ad=n}
 else if(id==='focus'||id==='budget'){p[id]=n}
 else if(id==='upgrade'||id==='service'){
  const d=details(selected,defs[selected.id]),b=selected;
  if(id==='upgrade'&&b.level>=2||id==='service'&&!b.wear)return;
  const fee=id==='upgrade'?upgradeCost(d,b):repairCost(d,b);
  if(s.cash<fee)return;
  s.cash-=fee;
  if(id==='upgrade')b.level++;
  b.wear=0;
 }
 const top=modal.scrollTop;
 sim.update();sim.rebuild();update();save();dirty=true;show(slug);modal.scrollTop=top;
}
function newDayEvent(event){
 const [code,value]=event.split(':'),p=s.plan;
 if(code==='won'){
  const medalKey='pine.medal.'+p.scenario;
  try{localStorage.setItem(medalKey,String(max(Number(read(medalKey))||0,p.medal)))}catch{}
  audio.effect('cash');
  pane(tr('Scenario completed','Scénario réussi'),'<div class="mission"><div class="prize">'+icon('trophy',30)+seasonTitle(p.scenario)+'</div><h3>'+tr(...trophyNames[p.medal])+' · '+tr('Day ','Jour ')+p.won+' · +'+money(p.medal*2500)+'</h3></div>'+button('close',tr('Keep playing','Continuer la partie'),'','primary')+button('new',tr('Other scenarios','Autres scénarios'),'','soft'));return
 }
 if(code==='award'){audio.effect('cash');note(tr('Milestone bonus','Prime d’objectif')+' · +'+money(+value));return}
 if(code==='unlock'){audio.effect('cash');note(tr('New ride','Nouveau manège')+' · '+defs[value][lang]);if(mode==='rides'&&!confirmCell)buildUI();return}
 const msgs={promo:['Advertising campaign ended','Campagne publicitaire terminée'],failure:['Ride out of service. Check Staff.','Manège en panne. Ouvrez Équipe.'],litter:['More cleaners or bins needed','Ajoutez des poubelles ou du personnel d’entretien'],maintenance:['Hire a mechanic to prevent breakdowns','Embauchez un mécanicien pour prévenir les pannes'],deadline:['You can still earn bronze','La médaille de bronze reste accessible']};
 if(msgs[code])note(tr(...msgs[code]))
}
function currentTask(){
 const p=s.plan,c=census(s,defs);
 const pending=([n,t,en,fr])=>[n,t,tr(en,fr)+' · '+number(n)+'/'+number(t)];
 if(p.scenario&&!p.medal){
  const next=scenarioGoals(s,c,E).find(([n,t])=>n<t);if(next)return pending(next)
 }
 const i=chapter(p);
 if(i>=5)return [1,1,tr('Park management','Gestion du parc')];
 const goals=challenges(s,c,E);
 for(let j=4*i;j<4*i+4;j++)if(!(p.awards&(1<<j)))return pending(goals[j]);
 return [1,1,tr('Park management','Gestion du parc')]
}
function atmosphere(c){
 const w=weather(s);
 if(w===0)return;
 c.save();c.setTransform(D,0,0,D,0,0);
 c.fillStyle=['','#ffbd3414','#15466434','#49557414'][w];c.fillRect(0,0,W,H);
 if(w===2){
  c.strokeStyle='#f1ffff77';c.lineWidth=1.2;c.beginPath();
  for(let i=0;i<min(240,W*H/2600);i++){
   const x=(rand(i+200)*W-age*63%W+W)%W,y=(rand(i+930)*H+age*(280+60*rand(i)))%H;
   c.moveTo(x,y);c.lineTo(x-2.4,y+11)
  }c.stroke()
 }
 c.restore()
}

function show(id){
 slug=id;
 if(tabLabels[id]){manager(id);return}
 if(id==='catalog'){gallery();return}
 if(id==='new'){parkSize=0;parkTab='scenario';newGame();return}
 const title=tr('Saved parks','Parcs sauvegardés'),label=tr('Settings','Réglages'),report=tr('Park report','Rapport du parc'),goals=tr('Park goals','Objectifs du parc'),help=tr('How to play','Comment jouer'),credits=tr('Credits and source code','Crédits et code source');

 if(id==='menu')pane(s.name,
  button('new',icon('plus')+tr('New park and scenarios','Nouveau parc et scénarios'),'','primary')+
  designButton()+row('goals','trophy',tr('Management and objectives','Gestion et objectifs'))+row('team','wrench',tr('Staff and maintenance','Équipe et entretien'))+row('report','chart-no-axes-combined',tr('Finances','Finances'))+row('lab','flask',tr('Research','Recherche'))+row('visitors','sun',tr('Forecast and visitors','Météo et visiteurs'))+row('music','music-2',tr('Music','Musique'))+row('files','save',title)+row('settings','settings',label)+row('help','circle-help',help)+row('about','info',credits)
 );
 if(id==='rename')pane(tr('Park name','Nom du parc'),'<input id="parkname" type="text" value="'+esc(s.name)+'" maxlength="34">'+button('renameOK',tr('Save','Enregistrer'),'','primary'));
 if(id==='item'){
  const b=selected,d=details(b,defs[b.id]),p=index(b.x,b.y);
  const access=d.price&&!b.linked?routeToGate(sim,defs,b):[];
  const state=b.wear>=100?tr('Broken down','En panne'):!b.open?tr('Closed','Fermé'):!b.linked?tr('Needs a path to the entrance','Il faut une allée vers l’entrée'):tr('Open','Ouvert');
  pane(b.id==='customrail'&&b.title||d[lang],'<div class="line box"><canvas class="thumb" data-pic="'+d.id+'"></canvas><b>'+(d.price?state:d.rotates?tr('Scenery','Décor'):tr('Landscaping','Aménagement'))+'</b></div>'+
   (b.id==='customrail'?rideInfo(b):'')+
   (d.price&&!b.linked?(access.length?button('connect',img('path')+tr('Preview access path','Tracer une allée d’accès'),'','primary connect'):'<small class="danger">'+tr('Clear a route to the park entrance first.','Dégagez un passage vers l’entrée du parc.')+'</small>'):'')+
   (d.price?'<div class="line"><b>'+tr('Price','Prix')+'</b><span>'+sq('lower','minus',tr('Lower price','Réduire le prix'),'tool')+'<strong>'+money(b.price)+'</strong>'+sq('raise','plus',tr('Raise price','Augmenter le prix'),'tool')+'</span></div>'+
    table([[tr('Current guests','Visiteurs actuels'),E.stat(p,1)+' / '+capacity(d,b)],[tr('Queue','File d’attente'),E.stat(p,4)],[tr('Price or queue refusals','Refus liés au prix ou à l’attente'),number((b.refused||0)+E.stat(p,5))],[tr('Total visits','Visites totales'),number(b.riders+E.stat(p,2))],[tr('Sales','Ventes'),money(b.revenue+E.stat(p,3))],[tr('Daily cost','Coût par jour'),money(upkeep(d,b)*10)]])+
    '<small>'+tr(...segments[d.segment])+tr(' · Suggested price ',' · Tarif suggéré de ')+money(d.price)+(d.indoor?tr(' · Indoor',' · À l’abri'):d.cool?tr(' · Popular in heat',' · Populaire par temps chaud'):'')+'</small>'+
    (d.group==='rides'?'<div class="line"><b>'+tr('Wear','Usure')+' · '+b.wear+'%</b>'+button('service',tr('Service','Réviser')+' · '+money(repairCost(d,b)),'','soft',!b.wear||s.cash<repairCost(d,b))+'</div>':'')+
    (b.level<2?button('upgrade',tr('Upgrade to level ','Améliorer au niveau ')+(b.level+2)+' · '+money(upgradeCost(d,b)),'','primary',s.cash<upgradeCost(d,b))+'<small>'+tr('More appeal and ','Plus d’attrait et ')+capacity(d,{level:b.level+1})+tr(' places. Upkeep increases by $30 per day.',' places. Le coût quotidien augmente de 30 $.')+'</small>':'<b>'+tr('Maximum level','Niveau maximal')+'</b>')+
    button('switch',b.open?tr('Close for now','Fermer temporairement'):tr('Open','Ouvrir'),'','soft'):'')+
   (d.rotates?button('spin',icon('rotate-cw')+tr('Rotate','Pivoter'),'','soft'):'')+(origin?button('returnPage',tr('Back to management','Retour à la gestion'),'','soft'):'')+button('sell',icon('trash-2')+tr('Remove','Retirer')+' · +'+money(floor(d.cost/2)),'','red soft'));
 }
 if(id==='settings'){
  const language=tr('Language','Langue');
  const vol=(i,l)=>'<label class="line">'+l+'<input data-vol="'+i+'" type="range" min="0" max="100" value="'+round(audio.levels[i]*100)+'"></label>';
  pane(label,'<div class="line"><strong>'+language+'</strong><div class="btns">'+button('lang:en','English','',lang==='en'?'on':'soft')+button('lang:fr','Français','',lang==='fr'?'on':'soft')+'</div></div>'+rule+
   '<div class="line"><b>'+tr('Sound','Son')+'</b>'+button('toggle',icon(audio.enabled?'volume-2':'volume-x')+(audio.enabled?tr('On','Activé'):tr('Off','Désactivé')),'','soft')+'</div>'+
   vol(0,tr('Music','Musique'))+vol(1,tr('Sound effects','Effets sonores'))+
   '<div class="musicbox" id="nowplaying">'+nowPlaying()+'</div>'+rule+
   row('help','circle-help',help)+row('about','info',credits))
 }
 if(id==='music'){
  pane(tr('Music','Musique'),'<div id="player">'+player()+'</div><div class="songlist" id="songs">'+songs()+'</div>'+rule+volControl()+button('settings',icon('settings')+label,'','soft'));
 }
 if(id==='files'){
  let last=null;try{last=JSON.parse(read(slot))}catch{}
  pane(title,'<p>'+tr('This park autosaves on this device. Export a copy before clearing browser data or switching devices.','Ce parc est sauvegardé automatiquement sur cet appareil. Exportez une copie avant d’effacer les données ou de changer d’appareil.')+'</p>'+
   (read(prevSlot)?row('previousPark','folder-open',tr('Load previous park','Charger le parc précédent')):'')+
   button('checkpoint',icon('save')+(last?tr('Replace checkpoint','Remplacer le point de sauvegarde'):tr('Save checkpoint','Créer un point de sauvegarde')),'','primary')+
   (last?button('restore',icon('folder-open')+tr('Load ','Charger ')+esc(last.name)+' · '+tr('Day ','Jour ')+(floor(last.ticks/DAY)+1),'','soft'):'')+rule+
   row('export','download',tr('Export park (.json)','Exporter le parc (.json)'))+row('import','upload',tr('Import park (.json)','Importer un parc (.json)'))+
   '<small>'+tr('Only Pinewater Park files are supported.','Seuls les fichiers de Pinewater Park sont compatibles.')+'</small>')
 }
 if(id==='help')pane(help,
  '<h3>'+tr('Park maps','Cartes du parc')+'</h3><p>'+tr('Choose New park and scenarios for 15 challenges or 13 locations in free play. Use the map button above zoom to see the entire park, then tap a spot to zoom in.', 'Dans Nouveau parc et scénarios, choisissez parmi 15 défis et 13 terrains de jeu libre. Touchez la carte au-dessus du zoom pour voir le parc entier, puis touchez la zone à agrandir.')+'</p>'+
  '<h3>'+tr('Navigation','Navigation')+'</h3><p>'+tr('Drag to pan. Pinch, scroll or use + and − to zoom. Tap a ride or shop to change its price, check visits or close it.','Glissez pour déplacer la carte. Pincez, utilisez la molette ou les boutons + et − pour zoomer. Touchez un manège ou un kiosque pour voir les visites, modifier le prix ou le fermer.')+'</p>'+
  '<h3>'+tr('Construction','Construction')+'</h3><p>'+tr('Choose an item and tap the map. Use the four arrows to move the preview one tile at a time. Red crosses show blocked tiles. Tap Place to pay and build, or × to cancel. Wild trees clear automatically. Removal takes one tap.','Choisissez un objet et touchez le terrain. Les flèches déplacent l’aperçu d’une case. Les cases rouges marquées d’une croix sont bloquées. Touchez Placer pour payer et construire ou × pour annuler. Les arbres sauvages disparaissent à la construction. Le retrait se fait en un toucher.')+'</p>'+
  '<h3>'+tr('Custom coaster','Circuit sur mesure')+'</h3><p>'+tr('In Rides, choose Custom coaster. Set the station, choose a piece and tap Add. For a first ride, try Lift, Drop and Loop on the suggested site. Tap Auto-link to preview the return, Add all, then Test and Build. Tap the track to edit it later.', 'Dans Manèges, choisissez Sur mesure. Posez la gare, choisissez un morceau et touchez Ajouter. Pour commencer, essayez Montée, Descente et Looping à la position proposée. Touchez Relier la gare pour voir le retour, puis Tout ajouter, Essai et Construire. Touchez les rails pour les modifier plus tard.')+'</p>'+
  '<h3>'+tr('Paths','Allées')+'</h3><p>'+tr('Swipe through nine surfaces. Turn on Repave to change an existing path. Only changed tiles are charged.', 'Faites défiler les neuf revêtements. Activez Rénover pour changer une allée existante. Seules les cases modifiées sont facturées.')+'</p>'+
  '<p>'+tr('Link each ride or shop to the main gate with a path touching any side. A red exclamation mark means there is no access. High prices reduce demand.','Reliez un côté de chaque manège ou kiosque à l’entrée par une allée. Un point d’exclamation rouge indique un accès manquant. Un prix élevé réduit la demande.')+'</p>'+
  '<p>'+tr('For a long path, tap both ends and change the bend with the rotate button. Tap a disconnected ride to preview a path back to the entrance.','Pour tracer une allée, touchez les deux extrémités. Le bouton de rotation inverse le coude. Touchez un manège isolé pour prévisualiser une allée vers l’entrée.')+'</p>'+
  '<h3>'+tr('Park management','Gestion du parc')+'</h3><p>'+tr('Tap the trophy for your objectives, income, staff, guests and research. The park pauses when a window opens. A day lasts 100 seconds at normal speed.','Touchez le trophée pour voir les objectifs, les finances, le personnel, le public et la recherche. Le jeu se met en pause quand une fenêtre est ouverte. Une journée dure 100 secondes à vitesse normale.')+'</p>'+
  '<p>'+tr('Prefer a longer challenge? From the park menu, choose New park and scenarios. In scenarios, research unlocks nine attractions. You can keep building after the deadline.','Pour jouer une partie plus longue, ouvrez le menu du parc et choisissez Nouveau parc et scénarios. La recherche y débloque neuf attractions. Vous pouvez poursuivre après l’échéance.')+'</p>'+
  '<h3>'+tr('Play offline','Jouer hors ligne')+'</h3><p>'+tr('Open in Safari and choose Share, then Add to Home Screen. Launch once online from the icon. Export before switching between browser and installed app.','Dans Safari, choisissez Partager, puis Sur l’écran d’accueil. Lancez le jeu une première fois en ligne depuis l’icône. Exportez votre parc avant de passer du navigateur à l’app installée.')+'</p><small id="offline">'+tr('Checking offline files…','Vérification des fichiers hors ligne…')+'</small>'+row('files','save',title));
 if(id==='help')cachesReady();
 if(id==='about')pane(credits,
  '<h3>Pinewater Park · 5.0</h3><small>'+tr('Original artwork and C++ simulation. Distributed under GPLv3, without warranty.','Illustrations et simulation C++ originales. Distribution sous GPLv3, sans garantie.')+'</small>'+
  '<div class="about"><a href="source/pinewater.zip" download>'+tr('Game source and build scripts','Code source et scripts de compilation')+'</a><br><a href="LICENSE.txt" target="_blank">GNU GPL v3</a> · <a href="source/README.txt" target="_blank">'+tr('Build notes','Compilation')+'</a></div>'+rule+
  '<h3>'+tr('Music and sound','Musique et son')+'</h3><p>'+tracks.map(a=>a[1]+' · '+a[2]).join('<br>')+'<br>Interface Sounds · Kenney</p><a href="audio/credits.txt" target="_blank">'+tr('Audio credits and CC0 sources','Crédits et sources audio CC0')+'</a>'+rule+'<div><a href="source/nunito-OFL.txt" target="_blank">Nunito Sans</a></div>');
}
async function cachesReady(){
 let ok=false;try{let r=await navigator.serviceWorker.getRegistration();ok=!!r?.active&&!!(await caches.match('./park.wasm'))&&!!(await caches.match('./index.html'))&&!!(await caches.match('./placement.js'))&&!!(await caches.match('./wood.js'))&&!!(await caches.match('./rail-view.js'))&&!!(await caches.match('./paving.js'))&&!!(await caches.match('./layouts.js'))&&!!(await caches.match('./postcard.js'))&&!!(await caches.match('./audio/horns.mp3'))}catch{}
 if(el('offline'))el('offline').textContent=ok?tr('Game files are cached on this device.','Les fichiers du jeu sont en cache sur cet appareil.'):tr('Offline files are not ready. Keep this device online.','Les fichiers hors ligne ne sont pas prêts. Gardez cet appareil connecté.')
}
function replace(v){load(v);center();close();hud();save(key,true)}
let pending=null;
function confirmLoad(state){
 pending=state;
 pane(tr('Replace current park?','Remplacer le parc actuel?'),'<p>'+esc(state.name)+' · '+tr('Day ','Jour ')+(1+floor(state.ticks/DAY))+' · '+money(state.cash)+'</p><small>'+tr('Your current autosave will be replaced.','Votre sauvegarde automatique sera remplacée.')+'</small>'+button('accept',tr('Load park','Charger le parc'),'','primary')+button('close',tr('Cancel','Annuler'),'','soft'))
}
function act(action){
 const [id,value]=action.split(':');audio.start();if(!['sound','toggle','place'].includes(id))audio.effect('click');
 if(id==='rail'){designAction(value);return}
 if(['team','lab','visitors','goals','report','menu','settings','files','help','about','new','rename','music'].includes(id)){show(id);return}
 switch(id){
 case 'close':close();break;
 case 'connect':{
  const r=routeToGate(sim,defs,selected);if(!r.length)break;
  close();surface='stone';reface=false;choose('path');pathStart=r[0];autoRoute=r;
  const points=r.map(p=>pt(...p)),xs=points.map(([x])=>x),ys=points.map(([,y])=>y);
  const h=max(96,H-(W<620?340:305));
  cam.k=clamp(min(cam.k,(W-48)/(max(...xs)-min(...xs)+64),h/(max(...ys)-min(...ys)+32)),.45,4.2);
  cam.x=(max(...xs)+min(...xs))/2;cam.y=(max(...ys)+min(...ys))/2+45/cam.k;limit();
  pin(r.at(-1));break
 }
 case 'returnPage':show(origin);break;
 case 'parkSize':parkSize=+value;newGame();break;
 case 'parkTab':parkTab=value;newGame();break;
 case 'backPark':newGame(true);break;
 case 'scenario':brief(value);break;
 case 'mapview':mapView();break;
 case 'begin':{
  if(!save(prevSlot,true)){slug='files';pane(tr('Save failed','Échec de sauvegarde'),row('files','save',tr('Export this park first','Exportez d’abord ce parc')));break}
  const {park,challenge}=startData(value,true);
  replace(park);
  if(challenge)show('goals');break
 }
 case 'previousPark':try{confirmLoad(validate(read(prevSlot),defs))}catch{note(tr('Cannot load park','Chargement impossible'),true)}break;
 case 'borrow':case 'payback':case 'admission':case 'hire0':case 'hire1':case 'hire2':case 'budget':case 'focus':case 'promo':case 'upgrade':case 'service':managerAct(id,+value);break;
 case 'surface':surface=value;buildUI();break;
 case 'reface':reface=!reface;buildUI();break;
 case 'catalog':filter='all';show('catalog');break;
 case 'study':show('lab');break;
 case 'filter':filter=value;show('catalog');break;
 case 'select':{
  if(!eligible(s,value))break;
  close();choose(mode,value);const shelf=drawer.querySelector('.shelf'),btn=shelf?.querySelector('.on');
  if(btn)shelf.scrollLeft+=btn.getBoundingClientRect().left-shelf.getBoundingClientRect().left-(shelf.clientWidth-btn.clientWidth)/2;
  break
 }
 case 'speed':chooseSpeed(+value);break;
 case 'mode':choose(mode===value?'':value);break;
 case 'pick':choose(mode,value);break;
 case 'clear':choose('');break;
 case 'undo':undoBuild();break;
 case 'step':nudge(value);break;
 case 'unpin':unpin();break;
 case 'turn':autoRoute=null;turn=(turn+1)%4;syncPlacement();dirty=true;break;
 case 'place':if(confirmCell)edit(...confirmCell);break;
 case 'center':center();break;
 case 'in':zoom(1.25);break;
 case 'out':zoom(.8);break;
 case 'sound':case 'toggle':audio.toggle();hud();if(modal.open)show('settings');break;
 case 'next':case 'previous':audio.next(id==='next'?1:-1);hud();break;
 case 'track':audio.choose(+value);hud();break;
 case 'repeat':audio.toggleRepeat();break;
 case 'togglePlay':audio.togglePlay();hud();break;
 case 'lang':lang=value;try{localStorage.setItem('pine.lang',lang)}catch{}hud();show('settings');break;
 case 'renameOK':if(!el('parkname').value.trim())return;s.name=el('parkname').value.trim();save();hud();close();break;
 case 'inspect':origin=slug;selected=sim.anchors.get(+value);show('item');break;
 case 'switch':case 'lower':case 'raise':
  sim.update();if(id==='switch')selected.open=!selected.open;else selected.price=clamp(selected.price+(id==='lower'?-1:1),1,30);
  sim.rebuild();save();update();dirty=true;show('item');break;
 case 'spin':selected.rot=(selected.rot+1)%4;save();dirty=true;close();break;
 case 'sell':close();choose('remove');edit(selected.x,selected.y);break;

 case 'checkpoint':if(read(slot))pane(tr('Replace checkpoint?','Remplacer le point de sauvegarde?'),'<p>'+tr('This replaces the previous manual save.','Cette action remplace la sauvegarde manuelle précédente.')+'</p>'+button('store',tr('Replace','Remplacer'),'','primary')+button('files',tr('Cancel','Annuler'),'','soft'));else act('store');break;
 case 'store':close();if(save(slot,true)){save(key,true);note(tr('Checkpoint saved','Point de sauvegarde créé'))}break;
 case 'restore':try{confirmLoad(validate(read(slot),defs))}catch{close();note(tr('Cannot read this save.','Sauvegarde illisible.'),true)}break;
 case 'accept':replace(pending);pending=null;break;
 case 'export':{
  const url=URL.createObjectURL(new Blob([JSON.stringify(sim.snapshot())],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Pinewater-'+s.ticks+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);break
 }
 case 'import':el('importSave').click();break;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b)act(b.dataset.act)});
document.addEventListener('pointerdown',()=>audio.start(),{passive:true});
modal.addEventListener('input',e=>{if(e.target.hasAttribute('data-vol')){audio.set(+e.target.dataset.vol,+e.target.value/100);hud();const b=$('[data-act=toggle]');if(b)b.innerHTML=icon('volume-2')+tr('On','Activé')}});
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close()};
el('importSave').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{if(f.size>1500000)throw Error();confirmLoad(validate(await f.text(),defs))}catch{close();note(tr('Invalid park file. No changes made.','Parc invalide. Aucune modification.'),true)}
};
document.addEventListener('keydown',e=>{
 if(!initialized)return;
 if(modal.open){if(e.key==='Enter'&&e.target.id==='ridename')act('rail:nameOK');if(e.key==='Enter'&&e.target.id==='parkname')act('renameOK');return}
 if(e.target.tagName==='BUTTON'&&e.key==='Enter')return;
 if(editor){
  const op={Escape:'exit',Enter:'add',Backspace:'undo',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];
  if(op){e.preventDefault();designAction(op)}return
 }
 if(e.key==='Escape'){confirmCell?unpin():choose('');return}
 if(confirmCell){
  const dir={ArrowUp:'ne',ArrowLeft:'nw',ArrowDown:'sw',ArrowRight:'se'}[e.key];
  if(dir){e.preventDefault();nudge(dir);return}
  if(e.key==='Enter'){e.preventDefault();edit(...confirmCell);return}
 }
 if(e.key===' '){e.preventDefault();chooseSpeed(speed?0:1)}
 if(e.key==='+'||e.key==='=')zoom(1.25);if(e.key==='-')zoom(.8);
 if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undoBuild()}
 if(e.key.startsWith('Arrow')){e.preventDefault();let z=42/cam.k;cam.x+=z*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));cam.y+=z*((e.key==='ArrowDown')-(e.key==='ArrowUp'));limit()}
});
// Path palette. Tile previews use the same renderer as the park.
function pavingPanel(back,close){
 return '<div class="shelfhead paverhead"><div class="hint">'+tr('Tap start, then end','Touchez le début puis la fin')+'</div>'+
 button('reface',icon(reface?'check':'pencil',16)+tr('Repave','Rénover'),tr('Replace existing paths only','Changer les allées existantes seulement'),'allitems'+(reface?' renew':''))+'</div>'+
 '<div class="panel sub"><div class="shelf">'+Object.entries(surfaces).map(([key,v])=>button('surface:'+key,
 '<canvas data-surface="'+key+'"></canvas>'+tr(...v)+'<span>'+money(v[2])+tr(' / tile',' / case')+'</span>','',surface===key?'on':'')).join('')+
 '</div><div class="tools">'+back+close+'</div></div>';
}
function paveThumbs(){
 for(const canvas of drawer.querySelectorAll('[data-surface]')){
  canvas.width=210;canvas.height=144;
  const c=canvas.getContext('2d');c.translate(105,75);c.scale(3,3);
  drawPaving(c,canvas.dataset.surface,0,0)
 }
 const r=drawer.querySelector('[data-act=reface]');if(r)r.setAttribute('aria-pressed',reface)
}
const shapes={
 flat:'M2 14H31m-6-6 6 6-6 6',left:'M27 24V17Q27 8 18 8H5m6-6L5 8l6 6',
 right:'M7 24V17Q7 8 16 8H29m-6-6 6 6-6 6',up:'M2 22H7C15 22 17 5 27 5H32m-6 6 6-6-7-2',
 down:'M2 5H7C15 5 17 22 27 22H32m-6-6 6 6-7 2',loop:'M2 23C16 23 26 21 26 12A9 9 0 1 0 8 12C8 21 18 23 32 23',
 wideL:'M29 24Q29 4 5 7m6-5L5 7l6 6M23 24Q22 16 14 15',
 wideR:'M5 24Q5 4 29 7m-6-5 6 5-6 6M11 24Q12 16 20 15',
 boost:'M3 6l8 8-8 8M13 6l8 8-8 8M23 6l8 8-8 8',brake:'M3 14H16m-6-6 7 6-7 6M23 5V23M30 5V23'
};
function trackGlyph(k){
 return '<svg width="34" height="26" aria-hidden="true" viewBox="0 0 34 27"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" d="'+shapes[k]+'"/></svg>'
}
const railBtn=(op,label,cls='',disabled=false,tip='')=>button('rail:'+op,label,tip,cls,disabled);
function designButton(){
 return railBtn('start',trackGlyph('loop')+tr('Custom coaster','Sur mesure'),'designbtn')
}
const pieceCount=n=>number(n)+' '+(n===1?tr('piece','morceau'):tr('pieces',n?'morceaux':'morceau'));
function railStats(q){
 const v=q.stats;
 return '<div class="railStats">'+[[tr('Length','Longueur'),number(v.length)+' m'],[tr('Height','Hauteur'),v.height+' m'],[tr('Top speed','Vitesse max.'),v.speed+' km/h'],[tr('Loops','Loopings'),v.loops]].map(([name,n])=>'<div>'+name+'<b>'+n+'</b></div>').join('')+'</div>'
}
function rideInfo(b){
 return railStats(built(b))+railBtn('name',icon('pencil',17)+tr('Name this ride','Nommer le manège'),'soft')+railBtn('modify',icon('pencil')+tr('Edit track','Modifier le circuit'),'soft')
}
function stationSpot(){
 const [x,y,rot]=map.id?[map.gate[0]-1,map.gate[1]-3,2]:[[14,8,2],[21,17,3],[14,8,2],[10,16,2]][s.plan.scenario];
 const suggested=!map.id&&!s.plan.scenario&&!s.objects.some(o=>o.id==='coaster')?seedTrack(14,16,1):seedTrack(x,y,rot);
 const ctx=context(sim),suitable=b=>{
  if(!hasAccess(sim,b,defs))return false;
  const q=layout({...b,rails:['up','down','loop']},ctx);
  return !q.error&&joinTrack(q,ctx)
 };
 if(suitable(suggested))return suggested;
 const spots=[];
 for(const p of s.objects)if(p.id==='path'&&sim.engine.accessible(index(p.x,p.y))){
  for(let d=0;d<4;d++){
   const [a,b]=dirs[d];
   const v=seedTrack(p.x+a,p.y+b,(d+1)%4);
   if(land(v.x,v.y)&&!layout(v,ctx).error){
    const [u,w]=pt(v.x,v.y);spots.push({v,dist:hypot(u-cam.x,w-cam.y)})
   }
  }
 }
 spots.sort((a,b)=>a.dist-b.dist);
 for(const {v} of spots)for(let i=0;i<2;i++){
  if(suitable(v))return v;v.rot=(v.rot+2)%4
 }
 return spots[0]?.v||suggested
}
function beginDesign(old=null,resume=false){
 if(modal.open)close();
 choose('');mode='design';ground=null;
 const src=old||(resume?s.draft:null);
 const b=src?{...seedTrack(src.x,src.y,src.rot,src.color),rails:[...src.rails]}:stationSpot();
 editor={old,b,station:!src||resume&&s.draft.station,kind:'flat',clock:0,testing:false,redo:[],auto:null,view:{...cam}};
 document.body.classList.add('designing','building');canvas.classList.add('build');
 refreshDesign(true)
}
function stashDesign(){
 if(editor.old)return;
 const {b:{x,y,color,rot,rails},station}=editor;
 s.draft={x,y,color,rot,rails:[...rails],station:!!station};
 save()
}
function endDesign(done=false){
 const e=editor;
 if(!e)return;
 if(done){
  const rect=drawer.getBoundingClientRect();
  if(rect.left>W*.49)cam.x-=(W-rect.left)/2/cam.k;
  else cam.y-=(H-rect.top)/2/cam.k;
 }
 if(!done){
  if(!e.old)stashDesign();
  cam=e.view
 }else if(!e.old)delete s.draft;
 editor=null;document.body.classList.remove('designing');choose('');ground=null;
 if(!done&&!e.old&&!saveBlocked)note(tr('Draft kept in this park.','Brouillon conservé dans ce parc.'));
 dirty=true
}
function designTap(i,j){
 const e=editor;
 if(!e.station)return;
 const [x,y]=shiftCell([i,j],'');
 Object.assign(e.b,{x,y});e.redo=[];refreshDesign(false,true)
}
function frameTrack(fit=true,follow=false){
 const e=editor;if(!e)return;
 const rect=drawer.getBoundingClientRect(),side=rect.left>W*.49;
 const availW=side?rect.left:W,availH=side?H:rect.top;
 const points=[...e.plan.parts,...(e.sample||[])].flatMap(seg=>seg.points.map(project));
 const [x,y]=pt(e.b.x,e.b.y);points.push([x,y-65],[x,y+16]);
 const last=e.sample?.at(-1)?.end||e.plan.end;
 const [fx,fy]=e.station?[x,y-20]:project({...last,z:last.h+.25});
 points.push([fx,fy]);
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(const [a,h] of points){l=min(a,l);r=max(a,r);t=min(t,h);b=max(b,h)}
 if(fit)cam.k=clamp(min((availW-72)/(r-l+72),(availH-68)/(b-t+54)),.42,e.station?1.6:1.65);
 // Keep the full next piece in view, including a loop crown above the endpoint.
 const focus=[[fx,fy]];
 if(follow&&!fit){
  if(e.station)focus.push([x-36,y-67],[x+36,y+22]);
  else for(const seg of [...e.plan.parts.slice(-1),...(e.sample||[])]){
   for(const p of seg.points)focus.push(project(p))
  }
  const xs=focus.map(p=>p[0]),ys=focus.map(p=>p[1]);
  cam.k=max(.42,min(cam.k,(availW-72)/(max(...xs)-min(...xs)+1),(availH-72)/(max(...ys)-min(...ys)+1)));
 }
 const k=cam.k;
 let cx=(r+l)/2,cy=(t+b)/2;
 if(!fit&&follow){
  cx=cam.x+(availW-W)/2/k;cy=cam.y+(availH-H)/2/k;
  const dx=max(10,availW*.5-34)/k,dy=max(10,availH*.5-34)/k;
  for(const [u,v] of focus){cx=clamp(cx,u-dx,u+dx);cy=clamp(cy,v-dy,v+dy)}
 }
 cam.x=cx+(W-availW)/2/k;cam.y=cy+(H-availH)/2/k;dirty=true
}
function railIssue(err){
 const errors={
  low:['Already at ground level','Déjà au sol'],high:['Maximum lift height is 36 m','Montée limitée à 36 m'],
  edge:['Water or park boundary','Eau ou limite du parc'],occupied:['Blocked tile','Case bloquée'],cross:['Rails too close','Rails trop proches'],
  closed:['Already connected','Gare déjà reliée'],long:['128 pieces maximum','Maximum de 128 morceaux'],
  station:['Clear both ends or rotate','Libérez les deux bouts ou pivotez'],
  short:['At least 5 pieces required','Minimum de 5 morceaux'],access:['Leave a side free for a path','Gardez un côté libre pour l’allée']
 };
 return err?tr(...(errors[err]||errors.occupied)):''
}
function stationAccess(e,q){
 const d=dirs[(e.b.rot+1)%4];
 return [-1,1].some(sign=>{
  const x=e.b.x+d[0]*sign,y=e.b.y+d[1]*sign,k=index(x,y),o=sim.cells.get(k);
  return land(x,y)&&!q.occ.has(k)&&(!o||o.wild||o===e.old||o.id==='path')
 })
}
function refreshDesign(fit=false,follow=true){
 const e=editor,b=e.b,ctx=context(sim,e.old),q=e.plan=layout(b,ctx);
 let error=q.error;
 e.sample=null;
 if(!error&&e.station){
  const [a,d]=dirs[b.rot];
  for(const side of [-1,1]){
   const x=b.x+side*a,y=b.y+side*d,o=ctx.get(index(x,y));
   if(!land(x,y)||o&&!o.wild&&o!==e.old)error='station'
  }
  if(!stationAccess(e,q))error='access'
 }else if(!error&&q.closed){
  q.stats=rideStats(q);
  if(b.rails.length<5)error='short';
  if(!stationAccess(e,q))error='access'
 }else if(!error&&e.auto){
  const full=layout({...b,rails:[...b.rails,...e.auto]},ctx);
  e.sample=full.parts.slice(q.parts.length);error=full.error
 }else if(!error){
  const proposal=nextPart(q,e.kind,ctx);e.sample=[proposal.seg];error=proposal.error
 }
 e.problem=railIssue(error);
 e.cost=max(0,q.cost-(e.old?built(e.old).cost:0));
 e.extra=e.sample?.reduce((a,v)=>a+v.cost,0)||0;
 renderDesign();frameTrack(fit,follow);stashDesign();dirty=true
}
function renderDesign(){
 const e=editor,{b,plan:q}=e,closed=q.closed;
 const tools=railBtn('color','<i style="background:'+railColors[b.color]+'"></i>','railcolor',false,tr('Change rail colour','Changer la couleur des rails'))+
  railBtn('fit',icon('locate-fixed'),'tool',false,tr('Fit track','Cadrer le circuit'))+
  railBtn('help',icon('circle-help'),'tool',false,tr('Building help','Aide à la construction'))+
  railBtn('exit',icon('x'),'tool',false,e.old?tr('Cancel changes','Annuler les modifications'):tr('Keep draft and exit','Garder le brouillon et sortir'));
 const header='<div class="railrow railhead"><div><b class="'+(e.cost>s.cash?'over':'')+'">'+money(e.cost)+' <span>/ '+money(s.cash)+'</span></b><small>'+
 (e.station?tr('Station','Gare'):pieceCount(b.rails.length)+(closed?'':' · '+tr('End at ','Fin à ')+q.end.h*6+' m'))+'</small></div>'+tools+'</div>';
 const undoBtn=railBtn('undo',icon('undo-2'),'tool',false,tr('Remove last piece','Retirer le dernier morceau'));
 const redoBtn=railBtn('redo',icon('undo-2'),'tool redo',!e.redo.length,tr('Redo','Rétablir'));
 const status=(txt,bad=false)=>'<div class="railmsg'+(bad?' over':'')+'" role="status">'+icon(bad?'x':'check',16)+esc(txt)+'</div>';
 const access=hasAccess(sim,b,defs);
 let body='';
 if(e.station){
  const pad=Object.entries(directions).map(([dir,names])=>railBtn(dir,icon('step',26),dir,false,tr(...names))).join('');
  body='<div class="railrow station"><div class="pad">'+pad+'</div><div class="stationbtn">'+
  railBtn('rotate',icon('rotate-cw')+tr('Rotate','Pivoter'),'soft')+railBtn('add',icon('check')+tr('Set station','Poser la gare'),'primary',!!e.problem)+'</div></div>'+
  status(e.problem||(access?tr('Tap the map to move the station','Touchez la carte pour déplacer la gare'):tr('Add a path later beside the station','Prévoyez une allée à côté de la gare')),!!e.problem)
 }else if(closed&&!q.error){
  const problem=e.problem||(e.cost>s.cash?tr('Not enough cash','Fonds insuffisants'):'');
  body=railStats(q)+status(problem||(access?tr('Connected to the entrance','Reliée à l’entrée du parc'):tr('Station needs a path','Allée à relier à la gare')),!!problem)+
  '<div class="railrow">'+undoBtn+railBtn('test',icon(e.testing?'pause':'play',16)+tr('Test','Essai'),'soft test'+(e.testing?' running':''))+
  railBtn('build',tr(e.old?'Apply':'Build',e.old?'Appliquer':'Construire')+' · '+money(e.cost),'primary',!!problem)+'</div>'
 }else{
  const picker=['left','flat','right','up','down','wideL','loop','wideR','boost','brake'].map(k=>
   railBtn(k,trackGlyph(k)+'<span>'+tr(...pieces[k])+'</span>',!e.auto&&e.kind===k?'chosen':'',!!q.error)).join('');
  body='<div class="railparts">'+picker+'</div>'+
   status(e.problem||(e.auto?tr('Return preview','Retour proposé')+' · '+pieceCount(e.auto.length):tr(...pieces[e.kind]))+' · +'+money(e.extra),!!e.problem)+
   '<div class="railrow railfoot">'+undoBtn+redoBtn+
   railBtn('join',e.auto?tr('Cancel','Annuler'):tr('Auto-link','Relier la gare'),'soft join',!!q.error)+
   railBtn('add',e.auto?tr('Add all','Tout ajouter'):icon('plus',16)+tr('Add','Ajouter'),'primary',!!e.problem)+'</div>'
 }
 drawer.innerHTML='<div class="panel studio">'+header+body+'</div>';
 for(const el of drawer.querySelectorAll('.railparts button'))el.setAttribute('aria-pressed',el.classList.contains('chosen'));
}
function finishTrack(){
 const e=editor,{b,old}=e;
 if(!e.plan.closed||e.problem||e.cost>s.cash)return;
 checkDesign(b);
 const q=layout(b,context(sim,old));
 if(q.error||!q.closed||!stationAccess(e,q))return;
 sim.update();
 const ride={...b,...old,x:b.x,y:b.y,rot:b.rot,color:b.color,rails:[...b.rails],price:old?old.price:built(b).attr.price};
 const removed=s.objects.filter(v=>v===old||v.wild&&q.occ.has(index(v.x,v.y)));
 s.objects=s.objects.filter(v=>!removed.includes(v));s.objects.push(ride);s.cash-=e.cost;
 undo.push({removed,added:[ride],fee:e.cost});if(undo.length>40)undo.shift();
 sim.rebuild();endDesign(true);update();save();audio.effect('build');
 if(!ride.linked){selected=ride;origin='';show('item')}
 else note(old?tr('Track updated','Circuit modifié'):tr('Coaster open','Circuit ouvert')+' · '+money(ride.price))
}
function designAction(op){
 if(op==='start'){
  if(!s.draft){beginDesign();return}
  slug='blueprint';pane(tr('Custom coaster','Circuit sur mesure'),
  railBtn('resume',icon('pencil')+tr('Resume','Reprendre')+' · '+pieceCount(s.draft.rails.length),'primary')+
  railBtn('new',icon('plus')+tr('Replace draft','Remplacer le brouillon'),'soft'));return
 }
 if(op==='new'||op==='resume'){beginDesign(null,op==='resume');return}
 if(op==='name'&&selected?.id==='customrail'){
  slug='rideName';
  pane(tr('Coaster name','Nom du circuit'),'<input type="text" maxlength="30" id="ridename" autocomplete="off" aria-label="'+tr('Coaster name','Nom du circuit')+'" value="'+esc(selected.title||'')+'" placeholder="'+esc(defs.customrail[lang])+'">'+railBtn('nameOK',tr('Save','Enregistrer'),'primary'));
  return
 }
 if(op==='nameOK'&&el('ridename')){
  selected.title=el('ridename').value.trim().slice(0,30);
  save();show('item');return
 }
 if(op==='modify'){beginDesign(selected);return}
 const e=editor;if(!e)return;
 const {b,plan:q}=e;
 if(op==='help'){
  slug='guide';pane(tr('Build a coaster','Construire un circuit'),
  '<p>'+tr('Tap beside a path to position the station. The white arrow points forward. Orange marks the return tile. Drag to pan and pinch to zoom.',
  'Touchez une case près d’une allée pour placer la gare. La flèche indique le départ et la case orange marque le retour. Glissez pour déplacer la vue et pincez pour zoomer.')+
  '</p><p>'+tr('Choose a piece and tap Add. Each lift or drop changes height by 6 m. Cross your track with at least 12 m of clearance. Loops receive a boost when needed.',
  'Choisissez un morceau et touchez Ajouter. Une pente change la hauteur de 6 m. Pour passer au-dessus des rails, laissez au moins 12 m. Les loopings reçoivent une propulsion au besoin.')+
  '</p><p>'+tr('Return to the station at ground level in the starting direction. Auto-link previews a possible route. If the next tile is blocked, undo a piece and try a turn.',
  'Revenez au sol dans le sens de la gare. Relier la gare propose un retour. Si le passage est bloqué, annulez un morceau et essayez un virage.')+
  '</p><p>'+tr('The park pauses while you edit. New drafts are saved in this park. Existing rides stay unchanged until you apply the edits. You only pay for extra track value.',
  'Le parc est en pause. Le brouillon d’un nouveau circuit reste dans ce parc. Pour un manège existant, seule la hausse de valeur est facturée. Quitter sans appliquer annule les modifications.')+'</p>');return
 }
 if(op==='exit'){endDesign();return}
 if(op==='fit'){frameTrack();return}
 if(op==='test'&&q.closed){e.testing=!e.testing;renderDesign();dirty=true;return}
 if(op==='build'){finishTrack();return}
 if(op==='color'){b.color=(b.color+1)%railColors.length;renderDesign();stashDesign();dirty=true;return}
 if(e.station){
  if(op==='rotate'){b.rot=(b.rot+1)%4;e.redo=[]}
  else if(Object.hasOwn(directions,op)){designTap(...shiftCell([b.x,b.y],op));return}
  else if(op==='add'&&!e.problem)e.station=false;
  else return;
  refreshDesign(false);return
 }
 if(op==='undo'){
  if(e.auto)e.auto=null;
  else if(b.rails.length)e.redo.push(b.rails.pop());
  else e.station=true;
  e.testing=false;e.clock=0;refreshDesign(false);return
 }
 if(op==='redo'&&e.redo.length&&!q.closed){b.rails.push(e.redo.pop());e.auto=null;refreshDesign(true);return}
 if(q.closed||q.error)return;
 if(op==='join'){
  if(e.auto)e.auto=null;
  else{
   const ctx=context(sim,e.old);
   e.auto=joinTrack(q,ctx);
   if(e.auto&&!stationAccess(e,layout({...b,rails:[...b.rails,...e.auto]},ctx))){
    // A return must leave a station side free for a guest path.
    e.auto=null;
    const [a,d]=dirs[(b.rot+1)%4];
    for(const side of [1,-1]){
     const x=b.x+side*a,y=b.y+side*d,k=index(x,y),o=ctx.get(k);
     if(!land(x,y)||q.occ.has(k)||o&&!o.wild&&o!==e.old&&o.id!=='path')continue;
     const reserve={get:i=>i===k?{id:'path'}:ctx.get(i),ignore:e.old};
     e.auto=joinTrack(q,reserve);
     if(e.auto)break
    }
   }
   if(!e.auto){note(tr('No return found. Undo a piece and turn.','Retour introuvable. Annulez un morceau et tournez.'),true);return}
  }
  refreshDesign(true);return
 }
 if(types.includes(op)){e.kind=op;e.auto=null;refreshDesign(false);return}
 if(op==='add'&&!e.problem){
  b.rails.push(...(e.auto||[e.kind]));e.redo=[];e.auto=null;
  e.clock=0;e.kind='flat';
  refreshDesign(layout(b).closed);audio.effect('build')
 }
}
async function start(){
 const {instance}=await WebAssembly.instantiate(await (await fetch('./park.wasm?v=5')).arrayBuffer());
 E=instance.exports;defs=catalog();for(const d of Object.values(defs))if(d.box)bounds[d.id]=d.box;sim=simulation(E,defs);
 const auto=read(key);try{load(auto?validate(auto,defs):initial(defs))}catch{load(initial(defs));saveBlocked=true;note(tr('Autosave unreadable. Manual save required.','Sauvegarde illisible. Enregistrez manuellement.'),true)}
 resize();hud();paint();initialized=true;el('loading').remove();
 addEventListener('resize',resize);addEventListener('pagehide',()=>save());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){save();audio.hide()}else{audio.wake();prev=performance.now();dirty=true}});
 setInterval(()=>{if(!document.hidden&&speed&&!modal.open)save()},10000);
 requestAnimationFrame(loop);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
start().catch(e=>{console.error(e);el('loading').textContent=tr('Could not start the park. Reload while online.','Impossible de lancer le parc. Rechargez la page en ligne.')+' ('+e.message+')'});
