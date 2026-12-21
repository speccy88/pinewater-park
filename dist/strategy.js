// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
import {projects} from './expansion.js?v=4';
export const DAY=800;
export const scenarios=[
 ['Free play','Jeu libre',0,0],
 ['Family gardens','Jardins familiaux',18,14000],
 ['Pier restoration','Rénovation du quai',30,4300],
 ['Lake resort','Domaine du lac',48,16500]
];
export const weatherNames=[['Sunny','Soleil'],['Hot','Chaleur'],['Rain','Pluie'],['Cloudy','Nuages']];
export const weather=(s, offset=0)=>[0,0,3,1,1,2,0,3,0,2,2,1,0,0,3,1][(Math.floor(s.ticks/DAY)+offset)%16];
export const roster=[['Cleaners','Entretien',85],['Mechanics','Mécanique',140],['Entertainers','Animation',105]];
export const budgets=[0,130,350];
export const researchCost=4;
const {min,max,floor,ceil,round}=Math;
const clamp=(n,a,b)=>max(a,min(n,b));
export const day=s=>floor(s.ticks/DAY)+1;
export const repairCost=(d,b)=>ceil(d.cost*(.02+.001*b.wear));
export const upgradeCost=(d,b)=>round(d.cost*(b.level===1?.65:.42)/5)*5;
export const capacity=(d,b)=>ceil(d.cap*(1+.32*b.level));
export const stopped=b=>!b.open||b.wear>=100;
export const upkeep=(d,b)=>floor((d.upkeep+3*b.level)/(stopped(b)?5:1));
export const eligible=(s,id)=>!s.plan.scenario||projects.every((ids,i)=>!ids.includes(id)||s.plan.work[i]>=(ids.indexOf(id)+1)*researchCost);
export const ready=s=>s.plan.work.every(n=>n===12);
export const weekly=s=>s.plan.history.slice(-7).reduce((n,h)=>n+h.net,0);
export function plan(s,scenario=0){
 const starter=s.objects.some(b=>b.id==='wheel');
 return {scenario,admission:4,loan:scenario===2?15000:0,staff:starter?[1,1,0]:[0,0,0],clean:starter?91:100,focus:scenario===2?1:scenario===3?2:0,
  work:scenario?[0,0,0]:[12,12,12],budget:scenario?1:0,ad:0,days:0,history:[],medal:0,won:0,
  streak:0,best:0,awards:0,baseAdmissions:s.admitted};
}
export function normalize(s,defs){
 if(!s.plan)s.plan=plan(s);
 const p=s.plan;
 const num=(v,a,b)=>{if(!Number.isSafeInteger(v)||v<a||v>b)throw Error('Invalid park management data')};
 const arr=(a,n,m)=>{if(!Array.isArray(a)||a.length!==n)throw Error();for(const v of a)num(v,0,m)};
 num(p.scenario,0,3);num(p.admission,0,20);num(p.loan,0,25000);arr(p.staff,3,12);
 num(p.clean,0,100);num(p.focus,0,2);arr(p.work,3,12);num(p.budget,0,2);
 num(p.ad,0,3);num(p.days,0,3);num(p.medal,0,3);num(p.won,0,1e8);
 num(p.streak,0,1e8);num(p.best,0,1e8);num(p.awards,0,(1<<20)-1);num(p.baseAdmissions,0,s.admitted);
 if(!Array.isArray(p.history)||p.history.length>14)throw Error();
 for(const h of p.history)for(const k of ['net','count','rating','gate','cost'])num(h[k],-1e10,1e10);
 for(const b of s.objects){
  if(defs[b.id].price){
   b.wear??=0;b.level??=0;
   b.refused??=0;num(b.refused,0,1e10);
   num(b.wear,0,100);num(b.level,0,2);
  }
 }
 return s
}
export function operating(s){
 const p=s.plan;
 const wages=p.staff.reduce((n,v,i)=>n+v*roster[i][2],0);
 const lab=ready(s)?0:budgets[p.budget],interest=ceil(p.loan/50);
 return {wages,interest,lab,total:wages+lab+interest};
}
export function census(s,defs){
 const live=s.objects.filter(b=>!stopped(b)&&b.linked&&defs[b.id].price);
 const maps=Array.from({length:7},()=>new Set());
 for(const b of live)maps[defs[b.id].segment].add(b.id);
 const rides=live.filter(b=>defs[b.id].group==='rides');
 const decor=s.objects.filter(b=>!b.wild&&['nature','decor'].includes(defs[b.id].group));
 const amt=id=>decor.filter(b=>b.id===id).length;
 const m=maps.map(m=>m.size),total=m[1]+m[2]+m[3],mkt=m[4]+m[5]+m[6];
 const toilets=maps[6].has('toilets'),aid=maps[6].has('firstaid');
 const seats=amt('bench')+amt('picnic')*2+amt('gazebo')*3, bins=amt('bin');
 const decorTypes=new Set(decor.map(b=>b.id)).size;
 return {live,rides,decor,decorTypes,m,total,mkt,toilets,aid,seats,bins,indoor:live.filter(b=>defs[b.id].indoor).length,cool:live.filter(b=>defs[b.id].cool).length,upgrades:live.filter(b=>b.level>0).length}
}
// Model the facilities guests can reach and the weather at the start of each operating period.
export function effects(s,c,visitors){
 const p=s.plan,w=weather(s);
 const comfort=(c.toilets?3:c.total>=5?-5:0)+(c.aid?2:c.m[2]>=3?-4:0)+(c.seats>=3?2:0)
   +(c.m[4]>=2?2:c.total>=3?-4:0)+(c.m[5]?1:0)+min(3,floor(c.decorTypes/6));
 const rating=comfort+min(6,p.staff[2]*2)-floor((100-p.clean)*.32)-s.objects.filter(b=>b.wear>=100).length*3;
 const demand=(w===2?77+min(22,c.indoor*5):w===1?94+min(18,c.cool*5):w===0?103:100)
   +(p.days?24:0)+min(12,p.staff[2]*4);
 const cleaningNeed=max(0,ceil((visitors-40-min(12,c.bins)*12)/130));
 const mechanicNeed=ceil(c.rides.length/5);
 return {rating,demand,cleaningNeed,mechanicNeed}
}
export function appeal(d,b,w){
 return round(d.appeal*(1+b.level*.15)*(w===2&&d.indoor?1.3:w===1&&d.cool?1.28:1)*(b.wear>=80?.78:1))
}
export function daily(s,defs,guests,rating,gate,cost){
 const p=s.plan,c=census(s,defs);
 const fx=effects(s,c,guests);
 const extra=operating(s).total;
 s.cash-=extra;s.profit-=extra;s.last=s.profit;s.profit=0;
 p.history.push({net:s.last,count:guests,rating,gate,cost:cost+extra});
 if(p.history.length>14)p.history.shift();
 p.streak=s.last>0?p.streak+1:0;p.best=max(p.best,p.streak);
 const events=[];
 const clean=p.clean;
 p.clean=clamp(p.clean+(fx.cleaningNeed<=p.staff[0]?9:-7*(fx.cleaningNeed-p.staff[0])),0,100);
 if(p.clean<65&&clean>=65)events.push('litter');
 const repairs=s.objects.filter(b=>defs[b.id].group==='rides'&&b.wear>=100);
 for(const b of c.rides){
  const d=defs[b.id];b.wear=min(100,b.wear+max(1,(d.segment===2?9:7)+floor(guests/180)-b.level));
 }
 // Mechanics service the most worn machines first, including failed equipment.
 const pool=repairs.concat(c.rides).sort((a,b)=>b.wear-a.wear);
 for(let i=0;i<min(pool.length,p.staff[1]);i++)pool[i].wear=max(0,pool[i].wear-55);
 if(c.rides.some(b=>b.wear>=100))events.push('failure');
 else if(c.rides.some(b=>b.wear>=80)&&!p.staff[1]&&!repairs.length)events.push('maintenance');
 if(p.days&&!--p.days){p.ad=0;events.push('promo')}
 if(p.budget&&!ready(s)){
  if(p.work[p.focus]===12)p.focus=p.work.findIndex(n=>n<12);
  const i=p.focus,old=p.work[i];p.work[i]=min(12,old+p.budget);
  if(floor(p.work[i]/4)>floor(old/4))events.push('unlock:'+projects[i][floor(p.work[i]/4)-1]);
  if(ready(s))p.budget=0;
  else if(p.work[i]===12)p.focus=p.work.findIndex(n=>n<12)
 }
 if(p.scenario&&!p.medal&&day(s)===scenarios[p.scenario][2]+1)events.push('deadline');
 return events
}
export function scenarioGoals(s,c,E){
 const p=s.plan;
 const v=s.admitted-p.baseAdmissions;
 return [
 [],
 [[c.m[1],4,'Family rides','Manèges familiaux'],[c.m[4],3,'Food stalls','Kiosques alimentaires'],[p.clean,85,'Cleanliness (%)','Propreté (%)'],[v,700,'Admissions','Entrées']],
 [[c.m[2],4,'Thrill rides','Manèges à sensations'],[c.upgrades,3,'Upgraded sites','Installations améliorées'],[+!p.loan,1,'Loan fully repaid','Emprunt remboursé'],[s.cash,8000,'Cash ($)','Encaisse ($)'],[E.rating(),90,'Rating (%)','Note (%)']],
 [[c.total,14,'Different rides','Manèges différents'],[c.mkt,8,'Different shops','Kiosques différents'],[c.decorTypes,18,'Scenery types','Décors différents'],[E.count(),350,'Guests on site','Visiteurs sur place'],[v,8000,'Admissions','Entrées'],[+!p.loan,1,'No debt','Aucune dette']]
 ][p.scenario];
}
export const chapterNames=[['Opening','Ouverture'],['Guest services','Services aux visiteurs'],['Expansion','Agrandissement'],['Operations','Exploitation'],['Regional park','Parc régional']];
export function challenges(s,c,E){
 const p=s.plan;
 return [
 [c.total,2,'Different rides','Manèges différents'],[c.m[4],1,'Food stalls','Kiosques alimentaires'],[E.count(),45,'Guests on site','Visiteurs sur place'],[c.decorTypes,3,'Scenery types','Décors différents'],
 [c.seats,4,'Rest places','Places de repos'],[+c.toilets,1,'Restrooms','Toilettes'],[c.bins,2,'Trash bins','Poubelles'],[c.m[5],1,'Retail or arcade','Boutique ou arcade'],
 [c.total,7,'Different rides','Manèges différents'],[c.mkt,5,'Different shops','Kiosques différents'],[c.m.filter((n,i)=>i>=1&&i<=3&&n>=2).length,3,'Ride groups with 2 types','Catégories avec 2 manèges distincts'],[c.upgrades,2,'Upgraded sites','Installations améliorées'],
 [p.best,5,'Profitable days in a row','Jours rentables de suite'],[+c.aid,1,'First aid post','Poste de premiers soins'],[E.rating(),92,'Rating (%)','Note (%)'],[s.admitted-p.baseAdmissions,1200,'Admissions','Entrées'],
 [c.total,13,'Different rides','Manèges différents'],[c.mkt,9,'Different shops','Kiosques différents'],[E.count(),380,'Guests on site','Visiteurs sur place'],[s.admitted-p.baseAdmissions,4200,'Admissions','Entrées']
 ];
}
export function chapter(p){let i=0;while(i<5&&((p.awards>>(4*i))&15)===15)i++;return i}
export function earn(s,defs,E){
 const p=s.plan,c=census(s,defs),j=chapter(p),ch=challenges(s,c,E);
 let award=0;
 if(j<5)for(let k=4*j;k<4*j+4;k++)if(!(p.awards&(1<<k))&&ch[k][0]>=ch[k][1]){
  p.awards|=1<<k;award+=250*(j+1)
 }
 s.cash+=award;
 if(p.scenario&&!p.medal&&scenarioGoals(s,c,E).every(([n,t])=>n>=t)){
  const limit=scenarios[p.scenario][2];p.won=day(s);
  p.medal=p.won<=floor(.75*limit)?3:p.won<=limit?2:1;
  s.cash+=p.medal*2500;return 'won'
 }
 return award?'award:'+award:''
}
