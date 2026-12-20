// Pinewater Park, 2026. SPDX-License-Identifier: GPL-3.0-only
import {pt,tile,index,land,boat,terrain,diamond,drawThing,guest,rand} from './art.js?v=2';
import {initial,catalog,eachTile,groups,validate} from './world.js?v=2';

import {simulation,DAY} from './sim.js?v=2';
import {checkPlacement,shiftCell,drawPlacement,anchor} from './placement.js?v=21';
import {icon} from './icons.js?v=21';
import {audio,tracks} from './sound.js?v=2';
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
let sim,E,s,defs,ground,delay=0,age=0,prev=0,speed=1,mode='',tool='',turn=0,hover=null,confirmCell=null,hit=[],selected=null,undo=[],tim,initialized=false,saveBlocked=false;
let W=0,H=0,D=1,cam={x:0,y:0,k:1},dirty=true,slug='',t0=0;
function note(msg,error=false){
 clearTimeout(tim);$('#toast').textContent=msg;tim=setTimeout(()=>$('#toast').textContent='',3100);
 if(error)audio.effect('error');
}
function load(v){
 sim.load(v);s=sim.state;undo=[];mode=tool='';hover=confirmCell=null;ground=null;age=s.ticks/8;delay=0;speed=1;dirty=true;
}
function save(k=key,explicit=false){
 if(saveBlocked&&!explicit)return false;
 try{const pack=JSON.stringify(sim.snapshot());localStorage.setItem(k,pack);if(k===key)saveBlocked=false;return true}
 catch{if(!saveBlocked||explicit)note(tr('Storage full. Export your park.','Stockage plein. Exportez votre parc.'),true);saveBlocked=true;return false}
}
function center(){
 cam.x=0;cam.y=innerWidth<620?-7:-26;cam.k=clamp(min(innerWidth/878,innerHeight/562),innerWidth<620?.78:.67,2.1);dirty=true
}
function resize(){
 W=innerWidth;H=innerHeight;D=min(devicePixelRatio||1,2,Math.sqrt(4400000/W/H));canvas.width=round(W*D);canvas.height=round(H*D);
 if(!initialized)center();else if(confirmCell)requestAnimationFrame(revealPreview);dirty=true
}
function local(x,y){return [(x-W/2)/cam.k+cam.x,(y-H/2)/cam.k+cam.y]}
function limit(){
 const i=cam.x/64+cam.y/32+15.5,j=-cam.x/64+cam.y/32+15.5;
 [cam.x,cam.y]=pt(clamp(i,2,29),clamp(j,2,29));dirty=true;
}
function zoom(f,x=W/2,y=H/2){
 const [a,b]=local(x,y);cam.k=clamp(cam.k*f,.45,4.2);cam.x=a-(x-W/2)/cam.k;cam.y=b-(y-H/2)/cam.k;limit()
}
function status(){
 const open=sim.entities.filter(b=>b.open&&b.linked&&defs[b.id].group==='rides').length;
 return [[open,6,tr('Open 6 rides','Ouvrir 6 manèges')],[E.rating(),90,tr('Reach a 90% rating','Obtenir une note de 90 %')],[E.count(),160,tr('Host 160 guests','Accueillir 160 visiteurs')],[s.cash,25000,tr('Save $25,000','Épargner 25 000 $')]][s.goals]||[1,1,tr('Goals completed','Objectifs atteints')];
}
function update(){
 const set=(id,v)=>{const o=el(id);if(o&&o.textContent!==String(v))o.textContent=v};
 set('funds',money(s.cash));set('people',number(E.count()));set('stars',E.rating()+'%');set('day',tr('Day ','Jour ')+(1+floor(s.ticks/DAY)));
 const [n,t,l]=status();set('goal',l);el('bar').style.width=clamp(n/t*100,0,100)+'%';el('tasks').title=l;if(confirmCell)syncPlacement();
}
function hud(){
 document.documentElement.lang=lang==='fr'?'fr-CA':'en-CA';document.title=s.name==='Pinewater Park'?s.name:s.name+' | Pinewater Park';
 canvas.setAttribute('aria-label',tr('Park map. Drag to move and pinch to zoom.','Plan du parc. Glissez pour déplacer et pincez pour zoomer.'));
 const stats=(id,p,label)=>button('report',img(p)+'<span id="'+id+'"></span>',label,'stat');
 $('#hud').innerHTML='<div id="top">'+button('menu',img('rides')+'<span>'+esc(s.name)+'</span>'+icon('chevron-down',16),tr('Park menu','Menu du parc'),'panel brand')+
 '<div id="counters" class="panel">'+stats('funds','money',tr('Cash','Encaisse'))+split+stats('people','guests',tr('Guests','Visiteurs'))+split+stats('stars','star',tr('Park rating','Note du parc'))+'</div>'+
 '<div id="speed" class="panel">'+button('report',img('sun')+'<span id="day"></span>',tr('Park report','Rapport du parc'),'date')+split+
 [0,1,2,4].map((n,i)=>sq('speed:'+n,['pause','play','fast-forward','skip-forward'][i],n?n+'×':tr('Pause','Pause'),'spd'+(speed===n?' on':''))).join('')+split+sq('settings','settings',tr('Settings','Réglages'))+'</div></div>'+
 '<div id="gear">'+sq('sound',audio.enabled?'volume-2':'volume-x',audio.enabled?tr('Mute','Couper le son'):tr('Enable sound','Activer le son'),'panel')+sq('files','save',tr('Saved parks','Parcs sauvegardés'),'panel')+'</div>'+
 '<div id="zoom" class="panel">'+sq('in','plus',tr('Zoom in','Zoom avant'))+split+sq('out','minus',tr('Zoom out','Zoom arrière'))+split+sq('center','locate-fixed',tr('Center park','Recentrer le parc'))+'</div>'+
 button('goals',icon('trophy',25)+'<span><strong id="goal"></strong><i><b id="bar"></b></i></span>',tr('Goals','Objectifs'),'panel tasks')+
 '<div id="dock" class="panel">'+Object.entries(groups).map(([id,labels])=>(id==='remove'?split:'')+button('mode:'+id,img(id)+tr(...labels),'',id==='remove'?'red':'')).join('')+'</div>';
 for(const name of ['brand','tasks','date'])$('.'+name).id=name;
 update();buildUI()
}
function preview(el,id){
 const c=el.getContext('2d');el.width=240;el.height=210;c.scale(1.5,1.5);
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
 const rotate=d.rotates?sq('turn','rotate-cw',tr('Rotate','Pivoter'),'tool'):'';
 return '<div class="placement panel" role="group" aria-label="'+tr('Position','Position')+'">'+
  '<div class="pad">'+pad+'</div><div class="place-body"><div class="place-title">'+esc(d[lang])+'</div>'+
  '<div class="place-status" role="status" aria-live="polite" aria-atomic="true"></div>'+
  '<button id="placeBtn" data-act="place" class="primary" disabled>'+tr('Place','Placer')+' · '+money(d.cost)+'</button></div>'+
  '<div class="placement-tools">'+sq('unpin','x',tr('Cancel preview','Annuler l’aperçu'),'tool')+rotate+'</div></div>';
}
function syncPlacement(){
 if(!confirmCell||!el('placeBtn'))return;
 const panel=drawer.querySelector('.placement'),p=check(...confirmCell),bad=Boolean(p.error),count=p.blocked.length;
 const label=p.error==='outside'?tr('Outside park','Hors terrain'):p.error==='funds'?tr('Not enough cash','Fonds insuffisants'):p.error==='occupied'?
  (count===1?tr('1 blocked tile','1 case bloquée'):tr(count+' blocked tiles',count+' cases bloquées')):tr('Ready to build','Terrain libre');
 const status=panel.querySelector('.place-status');
 if(status.textContent!==label){status.innerHTML=icon(bad?'x':'check',16)+'<span>'+label+'</span>';dirty=true}
 panel.classList.toggle('blocked',bad);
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
function nudge(dir){if(confirmCell)pin(shiftCell(confirmCell,dir))}
function unpin(){confirmCell=hover=null;buildUI()}

function buildUI(){
 canvas.classList.toggle('build',!!mode);document.body.classList.toggle('building',!!mode);
 for(const b of document.querySelectorAll('#dock button')){let on=b.dataset.act==='mode:'+mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 const close=sq('clear','x',tr('Done','Terminer'),'tool'),back=sq('undo','undo-2',tr('Undo','Annuler la modification'),'tool');
 if(drawer.querySelector('.shelf'))savedShelf=drawer.querySelector('.shelf').scrollLeft;
 drawer.classList.toggle('adjusting',!!confirmCell);document.body.classList.toggle('placing',!!confirmCell);
 let html='';
 if(confirmCell)html=placementPanel();
 else if(mode){
  const d=defs[tool],line=mode==='remove'?tr('Tap an object to remove it.','Touchez un objet à retirer.'):mode==='path'?tr('Tap to preview a path','Touchez le sol pour prévisualiser l’allée')+' · '+money(d.cost):'';
  if(line)html='<div class="panel prompt"><span>'+line+'</span>'+back+close+'</div>';
  else{
   let list=Object.values(defs).filter(a=>a.group===mode);
   const hint=tr('Tap a tile to preview','Touchez une case pour voir l’aperçu')+' · '+d.size+' × '+d.size;
   html='<div class="hint">'+hint+'</div><div class="panel sub"><div class="shelf">'+list.map(a=>button('pick:'+a.id,'<canvas data-pic="'+a.id+'"></canvas>'+a[lang]+'<span>'+money(a.cost)+'</span>','',tool===a.id?'on':'')).join('')+'</div><div class="tools">'+back+close+'</div></div>';
  }
 }
 drawer.innerHTML=html;drawer.querySelectorAll('[data-pic]').forEach(e=>preview(e,e.dataset.pic));
 if(drawer.querySelector('.shelf'))drawer.querySelector('.shelf').scrollLeft=savedShelf;
 if(confirmCell)syncPlacement();
 const u=$('[data-act=undo]');if(u)u.disabled=!undo.length;
 dirty=true;
}
function choose(g,id){
 if(!id)savedShelf=0;
 if(!!mode!==!!g)ground=null;mode=g;tool=id||Object.values(defs).find(a=>a.group===g)?.id||'';turn=tool==='smskull'?2:0;confirmCell=hover=null;buildUI();
 if(drawer.querySelector('.shelf')&&!id)drawer.querySelector('.shelf').scrollLeft=0;
}
function check(x,y){
 if(mode==='remove'){
  const b=land(x,y)?sim.cells.get(index(x,y)):null;
  return {b,fee:b&&!b.wild?-floor(defs[b.id].cost*.5):0,error:!b||b.id==='gate'?tr('Select a removable item.','Choisissez un objet à retirer.'):''}
 }
 return checkPlacement(sim,defs,tool,x,y,turn)
}
function edit(x,y){
 const {b,fee,wild,error}=check(x,y);
 if(error){
  if(mode==='remove')note(error,true);else pin([x,y]);
  return
 }
 sim.update();
 const remove=mode==='remove',removed=remove?[b]:[...wild];
 undo.push({removed,added:remove?null:b,fee});if(undo.length>40)undo.shift();
 s.cash-=fee;s.objects=s.objects.filter(o=>!removed.includes(o));if(!remove)s.objects.push(b);
 sim.rebuild();ground=null;confirmCell=hover=null;buildUI();update();save();audio.effect(remove?'remove':'build');
 if(b.linked===false&&!remove)note(tr('Connect a path to the entrance.','Reliez une allée à l’entrée.'));
 else if(remove&&fee<0)note('+'+money(-fee));
}
function undoBuild(){
 if(confirmCell){unpin();return}
 if(!undo.length)return;
 const u=undo.pop();sim.update();s.objects=s.objects.filter(o=>o!==u.added);s.objects.push(...u.removed);s.cash+=u.fee;
 sim.rebuild();ground=null;confirmCell=hover=null;buildUI();update();save();audio.effect('remove')
}
const bounds={coaster:[168,196,69],wheel:[78,184,32],tower:[53,197,34],swing:[71,124,36],carousel:[67,118,36],ice:[51,94,27],burger:[51,95,26],drinks:[51,95,26],gate:[59,96,29],fountain:[42,50,18]};
function paint(){
 dirty=false;
 const c=ctx,k=cam.k*D,cx=round(D*W/2-cam.x*k),cy=round(D*H/2-cam.y*k);
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#42bacc';c.fillRect(0,0,canvas.width,canvas.height);
 c.setTransform(k,0,0,k,cx,cy);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="medium";
 if(!ground)ground=terrain(sim.anchors,defs,!!mode);c.drawImage(ground,-1060,-576,2120,1152);
 const t=age,list=[];hit=[];
 const visible=(x,y,w=60,h=110)=>abs(x-cam.x)<W/(2*cam.k)+w&&y+90>cam.y-H/(2*cam.k)&&y-h<cam.y+H/(2*cam.k);
 for(let i=0;i<400;i++){
  const ix=rand(i+444)*32,iy=rand(i+5888)*32;if(land(round(ix),round(iy)))continue;
  let [x,y]=pt(ix,iy);if(!visible(x,y))continue;
  y+=19;c.fillStyle='rgba(255,255,236,'+(.39+.29*Math.sin(i+t*2))+')';c.fillRect(x+Math.sin(t+i)*4,y,9,1.5)
 }
 if(visible(-371,217))boat(c,t);
 for(const b of s.objects){
  if(b.id==='path')continue;const extent=(defs[b.id].size-1)/2,[x,y]=pt(b.x+extent,b.y+extent);
  if(!visible(x,y,195,218))continue;
  list.push({x,y,z:y,b})
 }
 const g=sim.guests;
 for(let i=0;i<E.count()*8;i+=8){
  if(g[i+5]===1)continue;
  const p=g[i],q=g[i+1],v=g[i+7],f=min(1,(g[i+2]+delay*(89+v%44))/1024);
  const dx=q%32-p%32,dy=(q>>5)-(p>>5);
  const [x,y]=pt(p%32+dx*f+(rand(v+815)-.5)*.61,(p>>5)+dy*f+(rand(v+249)-.5)*.61);
  if(visible(x,y))list.push({x,y,z:y,v,dx:dx-dy,dy:dx+dy});
 }
 list.sort((a,b)=>a.z-b.z);
 const h=confirmCell||hover,ghost=mode&&h?check(...h):null;
 if(ghost?.b&&mode==='remove')eachTile(ghost.b,defs,(i,j)=>diamond(c,...pt(i,j),'#ff644d95',1,'white',1.5));
 for(const o of list){
  c.save();c.translate(o.x,o.y);
  if(o.b){
   const b=o.b;
   if(ghost?.wild?.has(b))c.globalAlpha=.29;
   if(ghost?.b===b&&mode==='remove')c.globalAlpha=.56;
   const id=b.id,def=defs[id];
   if(b.wild&&[[-1,-1],[-2,-2],[-1,-2],[-2,-1]].some(([dx,dy])=>defs[sim.cells.get(index(b.x+dx,b.y+dy))?.id]?.rotates))c.scale(.58,.58);
   drawThing(c,id,b.open===false||b.linked===false?0:t,index(b.x,b.y),b.rot,defs);
   if(bounds[id])hit.push({...o,size:bounds[id]});
   else if(def.rotates)hit.push({...o,size:def.family==='spooky'?[25,60,6]:def.family==='wood'?[17,27,6]:[17,id.startsWith('tgs')?30:44,5]});
   if(def.price&&(!b.linked||!b.open)){
    const y=-(bounds[id][1]+9);c.fillStyle='#b43827';c.beginPath();c.arc(0,y,11,0,Math.PI*2);c.fill();
    c.fillStyle='white';c.font='900 15px Nunito';c.textAlign='center';c.fillText(!b.open?'Ⅱ':'!',0,y+5)
   }
  }else guest(c,o.v,t,o.dx,o.dy);
  c.restore()
 }
 if(ghost&&mode!=='remove')drawPlacement(c,ghost,defs,t,k,cam.k);
}
function loop(now){
 const dt=min(.24,(now-prev)/1000);prev=now;
 if(!modal.open&&speed&&!document.hidden){
  delay+=dt*8*speed;
  while(delay>=1){
   delay--;sim.tick();
   if(s.ticks%4===0){update();const [count,target]=status();if(count>=target&&s.goals<4){
     s.goals++;s.cash+=500;audio.effect('cash');note(tr('Goal completed! +$500','Objectif atteint! +500 $'));update();save()
   }}
  }
  age=(s.ticks+delay)/8;
 }
 if(dirty||(!modal.open&&speed&&now-t0>=31)){paint();t0=now}
 requestAnimationFrame(loop)
}
const pointers=new Map();let pinched=false,drag=false;
function tap(x,y,touch){
 let [a,b]=local(x,y),[i,j]=tile(a,b);
 if(mode){
  if(mode==='remove')edit(i,j);
  else pin([i,j]);
  return
 }
 let target=land(i,j)?sim.cells.get(index(i,j)):null;
 if(!target||!defs[target.id].price){
  for(let q=hit.length-1;q>=0;q--){
   const {x:xx,y:yy,b:obj,size:[w,h,bt]}=hit[q];
   if(abs(a-xx)<w*.91&&b>yy-h&&b<yy+bt){target=obj;break}
  }
 }
 if(!target)return;
 if(target.id==='gate'){show('report');return}
 if(target.id==='path'||target.wild)return;
 selected=target;show('item');
}
function pinch(){
 const [p,q]=[...pointers.values()];return [(p.x+q.x)/2,(p.y+q.y)/2,hypot(p.x-q.x,p.y-q.y)]
}
canvas.onpointerdown=e=>{
 if(e.button===2){choose('');return}
 if(pointers.size>=2)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
 if(pointers.size===1){drag=pinched=false}else{pinched=true;hover=null}
};
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
 if(!p){if(mode&&e.pointerType==='mouse'){hover=tile(...local(x,y));dirty=true}return}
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
function close(){modal.close();dirty=true}
function pane(title,body){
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
function show(id){
 slug=id;
 const title=tr('Saved parks','Parcs sauvegardés'),label=tr('Settings','Réglages'),report=tr('Park report','Rapport du parc'),goals=tr('Park goals','Objectifs du parc'),help=tr('How to play','Comment jouer'),credits=tr('Credits and source code','Crédits et code source');
 const newPark=tr('New park','Nouveau parc');
 if(id==='menu')pane(s.name,
  row('report','chart-no-axes-combined',report)+row('goals','trophy',goals)+row('music','music-2',tr('Music','Musique'))+row('files','save',title)+row('settings','settings',label)+row('help','circle-help',help)+row('new','plus',newPark)+row('about','info',credits)
 );
 if(id==='report'){
  const count=sim.entities.filter(b=>b.linked&&b.open).length;
  pane(report,'<div class="line"><h3>'+esc(s.name)+'</h3>'+sq('rename','pencil',tr('Rename','Renommer'),'tool')+'</div>'+table([
   [tr('Cash','Encaisse'),money(s.cash)],[tr('Guests in park','Visiteurs sur place'),E.count()],[tr('Park rating','Note du parc'),E.rating()+'%'],[tr('Open attractions and shops','Manèges et kiosques ouverts'),count+' / '+sim.entities.length],
   [tr('Operating costs per day','Coûts par jour'),money(E.operating()*10)],[tr('Operating profit today','Bénéfice du jour'),money(s.profit)],[tr('Previous day','Jour précédent'),s.ticks>=DAY?money(s.last):'–']])+
   rule+'<small>'+tr('Gate admission is $4. Prices, paths, open rides and scenery affect demand.','L’entrée coûte 4 $. Les prix, les allées, les manèges ouverts et les décors influencent la demande.')+'</small>'+
   sim.entities.map(b=>button('inspect:'+index(b.x,b.y),defs[b.id][lang]+' · '+(b.open?b.linked?money(b.price):tr('No path','Sans accès'):tr('Closed','Fermé'))+icon('chevron-right',16),'','rowbtn')).join(''))
 }
 if(id==='rename')pane(tr('Park name','Nom du parc'),'<input id="parkname" type="text" value="'+esc(s.name)+'" maxlength="34">'+button('renameOK',tr('Save','Enregistrer'),'','primary'));
 if(id==='goals'){
  const [n,t]=status();
  pane(goals,[tr('Open 6 rides','Ouvrir 6 manèges'),tr('Reach a 90% park rating','Obtenir une note de 90 %'),tr('Host 160 guests at once','Accueillir 160 visiteurs en même temps'),tr('Save $25,000','Épargner 25 000 $')].map((label,i)=>'<div class="line box"><span>'+icon(i<s.goals?'check':i===s.goals?'trophy':'lock')+label+'</span><b>'+(i===s.goals?number(n)+'/'+number(t):'')+'</b></div>').join('')+'<p>'+tr('Each completed goal earns $500. Complete them in order, then keep expanding your park.','Chaque objectif atteint rapporte 500 $. Réalisez-les dans l’ordre, puis continuez à agrandir le parc.')+'</p>')
 }
 if(id==='item'){
  const b=selected,d=defs[b.id],p=index(b.x,b.y);
  const state=!b.open?tr('Closed','Fermé'):!b.linked?tr('Needs a path to the entrance','Il faut une allée vers l’entrée'):tr('Open','Ouvert');
  pane(d[lang],'<div class="line box"><canvas class="thumb" data-pic="'+d.id+'"></canvas><b>'+(d.price?state:d.rotates?tr('Scenery','Décor'):tr('Landscaping','Aménagement'))+'</b></div>'+
   (d.price?'<div class="line"><b>'+tr('Price','Prix')+'</b><span>'+sq('lower','minus',tr('Lower price','Réduire le prix'),'tool')+'<strong>'+money(b.price)+'</strong>'+sq('raise','plus',tr('Raise price','Augmenter le prix'),'tool')+'</span></div>'+
    table([[tr('Current guests','Visiteurs actuels'),E.stat(p,1)+' / '+d.cap],[tr('Total visits','Visites totales'),number(b.riders+E.stat(p,2))],[tr('Sales','Ventes'),money(b.revenue+E.stat(p,3))],[tr('Daily cost','Coût par jour'),money((b.open?d.upkeep:floor(d.upkeep/5))*10)]])+
    button('switch',b.open?tr('Close for now','Fermer temporairement'):tr('Open','Ouvrir'),'','soft'):'')+
   (d.rotates?button('spin',icon('rotate-cw')+tr('Rotate','Pivoter'),'','soft'):'')+button('sell',icon('trash-2')+tr('Remove','Retirer')+' · +'+money(floor(d.cost/2)),'','red soft'));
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
   button('checkpoint',icon('save')+(last?tr('Replace checkpoint','Remplacer le point de sauvegarde'):tr('Save checkpoint','Créer un point de sauvegarde')),'','primary')+
   (last?button('restore',icon('folder-open')+tr('Load ','Charger ')+esc(last.name)+' · '+tr('Day ','Jour ')+(floor(last.ticks/DAY)+1),'','soft'):'')+rule+
   row('export','download',tr('Export park (.json)','Exporter le parc (.json)'))+row('import','upload',tr('Import park (.json)','Importer un parc (.json)'))+
   '<small>'+tr('Only Pinewater Park files are supported.','Seuls les fichiers de Pinewater Park sont compatibles.')+'</small>')
 }
 if(id==='new')pane(newPark,'<p>'+tr('This replaces your current park. Save a checkpoint or export it first to keep a copy.','Cette action remplacera votre parc actuel. Créez un point de sauvegarde ou exportez le parc pour en garder une copie.')+'</p>'+button('blank',tr('Empty park · $24,000','Terrain libre · 24 000 $'),'','primary')+button('preset',tr('Starter park · $12,500','Parc de départ · 12 500 $'),'','soft')+row('files','save',title));
 if(id==='help')pane(help,
  '<h3>'+tr('Navigation','Navigation')+'</h3><p>'+tr('Drag to pan. Pinch, scroll or use + and − to zoom. Tap a ride or shop to change its price, check visits or close it.','Glissez pour déplacer la carte. Pincez, utilisez la molette ou les boutons + et − pour zoomer. Touchez un manège ou un kiosque pour voir les visites, modifier le prix ou le fermer.')+'</p>'+
  '<h3>'+tr('Construction','Construction')+'</h3><p>'+tr('Choose an item and tap the map. Use the four arrows to move the preview one tile at a time. Red crosses show blocked tiles. Tap Place to pay and build, or × to cancel. Wild trees clear automatically. Removal takes one tap.','Choisissez un objet et touchez le terrain. Les flèches déplacent l’aperçu d’une case. Les cases rouges marquées d’une croix sont bloquées. Touchez Placer pour payer et construire ou × pour annuler. Les arbres sauvages disparaissent à la construction. Le retrait se fait en un toucher.')+'</p>'+
  '<p>'+tr('Link each ride or shop to the main gate with a path touching any side. A red exclamation mark means there is no access. High prices reduce demand.','Reliez un côté de chaque manège ou kiosque à l’entrée par une allée. Un point d’exclamation rouge indique un accès manquant. Un prix élevé réduit la demande.')+'</p>'+
  '<h3>'+tr('Play offline','Jouer hors ligne')+'</h3><p>'+tr('Open in Safari and choose Share, then Add to Home Screen. Launch once online from the icon. Export before switching between browser and installed app.','Dans Safari, choisissez Partager, puis Sur l’écran d’accueil. Lancez le jeu une première fois en ligne depuis l’icône. Exportez votre parc avant de passer du navigateur à l’app installée.')+'</p><small id="offline">'+tr('Checking offline files…','Vérification des fichiers hors ligne…')+'</small>'+row('files','save',title));
 if(id==='help')cachesReady();
 if(id==='about')pane(credits,
  '<h3>Pinewater Park · 2.1</h3><small>'+tr('Original artwork and C++ simulation. Distributed under GPLv3, without warranty.','Illustrations et simulation C++ originales. Distribution sous GPLv3, sans garantie.')+'</small>'+
  '<div class="about"><a href="source/pinewater.zip" download>'+tr('Game source and build scripts','Code source et scripts de compilation')+'</a><br><a href="LICENSE.txt" target="_blank">GNU GPL v3</a> · <a href="source/README.txt" target="_blank">'+tr('Build notes','Compilation')+'</a></div>'+rule+
  '<h3>'+tr('Music and sound','Musique et son')+'</h3><p>'+tracks.map(a=>a[1]+' · '+a[2]).join('<br>')+'<br>Interface Sounds · Kenney</p><a href="audio/credits.txt" target="_blank">'+tr('Audio credits and CC0 sources','Crédits et sources audio CC0')+'</a>'+rule+'<div><a href="source/nunito-OFL.txt" target="_blank">Nunito Sans</a></div>');
}
async function cachesReady(){
 let ok=false;try{let r=await navigator.serviceWorker.getRegistration();ok=!!r?.active&&!!(await caches.match('./park.wasm'))&&!!(await caches.match('./index.html'))&&!!(await caches.match('./placement.js'))&&!!(await caches.match('./wood.js'))&&!!(await caches.match('./audio/horns.mp3'))}catch{}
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
 if(['goals','report','menu','settings','files','help','about','new','rename','music'].includes(id)){show(id);return}
 switch(id){
 case 'close':close();break;
 case 'speed':chooseSpeed(+value);break;
 case 'mode':choose(mode===value?'':value);break;
 case 'pick':choose(mode,value);break;
 case 'clear':choose('');break;
 case 'undo':undoBuild();break;
 case 'step':nudge(value);break;
 case 'unpin':unpin();break;
 case 'turn':turn=(turn+1)%4;dirty=true;break;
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
 case 'inspect':selected=sim.anchors.get(+value);show('item');break;
 case 'switch':case 'lower':case 'raise':
  sim.update();if(id==='switch')selected.open=!selected.open;else selected.price=clamp(selected.price+(id==='lower'?-1:1),1,30);
  sim.rebuild();save();update();dirty=true;show('item');break;
 case 'spin':selected.rot=(selected.rot+1)%4;save();dirty=true;close();break;
 case 'sell':close();choose('remove');edit(selected.x,selected.y);break;
 case 'blank':case 'preset':replace(initial(defs,id==='blank'));break;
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
 if(modal.open){if(e.key==='Enter'&&e.target.id==='parkname')act('renameOK');return}
 if(e.target.tagName==='BUTTON'&&e.key==='Enter')return;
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
async function start(){
 const {instance}=await WebAssembly.instantiate(await (await fetch('./park.wasm')).arrayBuffer());
 E=instance.exports;defs=catalog();sim=simulation(E,defs);
 const auto=read(key);try{load(auto?validate(auto,defs):initial(defs))}catch{load(initial(defs));saveBlocked=true;note(tr('Autosave unreadable. Manual save required.','Sauvegarde illisible. Enregistrez manuellement.'),true)}
 resize();hud();paint();initialized=true;el('loading').remove();
 addEventListener('resize',resize);addEventListener('pagehide',()=>save());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){save();audio.hide()}else{audio.wake();prev=performance.now();dirty=true}});
 setInterval(()=>{if(!document.hidden&&speed&&!modal.open)save()},10000);
 requestAnimationFrame(loop);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
start().catch(e=>{console.error(e);el('loading').textContent=tr('Could not start the park. Reload while online.','Impossible de lancer le parc. Rechargez la page en ligne.')+' ('+e.message+')'});
