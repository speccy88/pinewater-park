// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
import {projects} from './expansion.js?v=5';
import {built} from './rails.js?v=5';
import {index} from './grid.js?v=5';
// Rows contain title, deadline, cash, difficulty, starting layout and brief.
export const missions=[
 ['Free play','Jeu libre',0,0,0,'empty','',''],
 ['Family gardens','Jardins familiaux',18,14000,1,'built','Grow a family park around the teacups. Offer three food choices and keep the grounds clean.','Ajoutez des manèges familiaux autour des tasses et offrez trois choix de repas. Surveillez la propreté.'],
 ['Pier restoration','Rénovation du quai',30,4300,2,'built','Repair worn rides, upgrade facilities and repay $15,000 in debt.','Réparez les manèges, améliorez les installations et remboursez une dette de 15 000 $.'],
 ['Lake resort','Domaine du lac',48,16500,3,'built','Develop 14 different rides and reach 8,000 admissions.','Développez 14 manèges différents et cumulez 8 000 entrées.'],
 ['Maple picnic','Pique-nique à l’érablière',14,8000,1,'built','Expand a small midway with new rides, food and picnic tables.','Agrandissez le parc avec des manèges, des kiosques alimentaires et des tables de pique-nique.'],
 ['First loop','Premier looping',20,13500,2,'empty','Build a custom coaster with a loop. Connect its station, add first aid and welcome 300 visitors.','Construisez un circuit sur mesure avec un looping. Reliez sa gare, ajoutez un poste de premiers soins et accueillez 300 visiteurs.'],
 ['Cherry festival','Fête des cerisiers',16,7200,1,'built','Plant a flowering garden, add seating and attract families to the pond.','Aménagez un jardin fleuri et des aires de repos pour attirer les familles au bord de l’étang.'],
 ['Railway repairs','Train à remettre en service',22,5200,2,'built','Restore the railway, repair the other rides and pay off the $7,500 loan.','Remettez le train en service, réparez les autres manèges et remboursez un prêt de 7 500 $.'],
 ['Candy fair','Foire aux bonbons',24,12500,1,'built','Expand the market and decorate the fair with candy trees and candy canes.','Développez le marché et décorez la foire avec des arbres à bonbons et des cannes de Noël.'],
 ['Mill promenade','Promenade du moulin',28,9500,2,'built','Repave the riverside in brick. Keep the park profitable for five days in a row.','Rénovez les allées en brique et réalisez un bénéfice pendant cinq jours de suite.'],
 ['Seaside resort','Station balnéaire',34,22500,2,'empty','Research the log flume. Build a seaside park with refreshments and shelter from rain.','Recherchez la bûche aquatique. Ouvrez un parc avec des rafraîchissements et des abris contre la pluie.'],
 ['Castle grounds','Domaine du château',36,13500,2,'built','Complete the castle district with dragons, towers and upgraded attractions.','Complétez le quartier du château avec des dragons, des châteaux et des installations améliorées.'],
 ['Fjord coaster','Circuit du fjord',42,21000,3,'built','Design one custom coaster at least 200 m long with two loops. Sell 120 tickets for custom rides.','Créez un seul circuit de 200 m ou plus avec deux loopings. Vendez 120 billets de manèges sur mesure.'],
 ['Canyon raceway','Circuit du canyon',46,27000,3,'empty','Build a racing park from scratch. Research go-karts and bumper cars, then attract 300 guests at once.','Aménagez un parc de course. Débloquez le karting et les autos tamponneuses, puis attirez 300 visiteurs à la fois.'],
 ['Valley gardens','Jardins de la vallée',52,17500,2,'built','Develop themed gardens, provide guest services and improve a neglected park.','Aménagez des jardins thématiques, développez les services et améliorez la propreté du parc.'],
 ['Great Lakes expansion','Expansion des Grands Lacs',70,10500,3,'built','Pay off $25,000, operate 16 different rides and welcome 12,000 visitors.','Remboursez 25 000 $, exploitez 16 manèges différents et cumulez 12 000 entrées.']
];
export const missionMap=i=>i<=3?0:i-3;
export function buildScenario(id,lang,defs,newPark,plan,scenarios){
 const row=scenarios[id],s=newPark(defs,missionMap(id),row[5],lang);
 s.name=row[lang==='fr'?1:0];s.cash=row[3];
 const p=plan(s,id);p.staff=s.plan.staff;p.clean=s.plan.clean;s.plan=p;
 // Existing rides are always researched, including earlier tiers in that line.
 p.work=projects.map(ids=>4*(1+ids.findLastIndex(key=>s.objects.some(o=>o.id===key))));
 if(id===7){
  p.loan=7500;p.staff[1]=0;
  for(const b of s.objects)if(defs[b.id].group==='rides')b.wear=b.id==='train'?100:76;
 }
 if(id===9)for(const b of s.objects)if(b.id==='path'&&b.surface==='brick')b.surface='cobble';
 if(id===10||id===13)p.focus=2;
 if(id===11){p.staff[1]=1;for(const b of s.objects)if(defs[b.id].group==='rides')b.wear=62}
 if(id===14){p.clean=37;p.staff[0]=0}
 if(id===15){p.loan=25000;p.staff=[1,1,0];p.clean=71}
 if(p.work.every(n=>n===12))p.budget=0;
 else if(p.work[p.focus]===12)p.focus=p.work.findIndex(n=>n<12);
 return s
}
export function missionGoals(s,c,E){
 const p=s.plan,visits=s.admitted-p.baseAdmissions,id=p.scenario;
 const types=(...ids)=>c.live.filter(o=>ids.includes(o.id)).length;
 const decor=(...ids)=>c.decor.filter(o=>ids.includes(o.id)).length;
 const count=(n,t,en,fr)=>[n,t,en,fr];
 const rides=t=>count(c.total,t,'Different rides','Manèges différents');
 const guests=t=>count(E.count(),t,'Guests on site','Visiteurs sur place');
 const sales=t=>count(visits,t,'Admissions','Entrées');
 const debt=count(+!p.loan,1,'No debt','Aucune dette');
 const clean=t=>count(p.clean,t,'Cleanliness (%)','Propreté (%)');
 const seats=t=>count(c.seats,t,'Rest places','Places de repos');
 const shops=t=>count(c.mkt,t,'Different shops','Kiosques différents');
 const upgrades=t=>count(c.upgrades,t,'Upgraded sites','Installations améliorées');
 const rating=t=>count(E.rating(),t,'Rating (%)','Note (%)');
 const variety=t=>count(c.decorTypes,t,'Scenery types','Décors différents');
 const winstreak=t=>count(p.best,t,'Consecutive profitable days','Jours rentables de suite');
 const custom=c.rides.filter(o=>o.id==='customrail');
 switch(id){
 case 4:return [rides(4),count(c.m[4],3,'Food choices','Choix alimentaires'),count(decor('picnic'),3,'Picnic tables','Tables de pique-nique'),sales(460)];
 case 5:return [count(Math.max(0,...custom.map(o=>built(o).stats.loops)),1,'Loops on one custom ride','Loopings sur un même circuit sur mesure'),count(+c.aid,1,'First aid post','Poste de premiers soins'),sales(300)];
 case 6:return [count(decor('blossom','roses','flowers'),15,'Flowering trees and beds','Cerisiers et plates-bandes fleuries'),seats(10),count(c.m[1],4,'Family rides','Manèges familiaux'),clean(90),sales(600)];
 case 7:return [count(types('train'),1,'Working railway','Petit train en service'),count(c.rides.filter(b=>b.wear<45).length,3,'Rides under 45% wear','Manèges à moins de 45 % d’usure'),debt,sales(850)];
 case 8:return [shops(8),count(decor('gumtree','cane'),18,'Candy trees and canes','Arbres à bonbons et cannes de Noël'),count(c.m[1],6,'Family rides','Manèges familiaux'),sales(1650)];
 case 9:return [count(s.objects.filter(b=>b.id==='path'&&b.surface==='brick'&&E.accessible(index(b.x,b.y))).length,35,'Connected brick tiles','Cases de brique reliées'),winstreak(5),upgrades(3),sales(2100)];
 case 10:return [count(types('flume'),1,'Log flume','Bûche aquatique'),count(c.cool,3,'Cooling attractions and stalls','Bûches, boissons ou glaces'),count(c.indoor,3,'Indoor sites','Sites couverts'),rides(7),sales(2600)];
 case 11:return [count(decor('castle'),2,'Castles','Châteaux'),count(decor('dragon'),5,'Dragons','Dragons'),upgrades(6),rating(93),sales(3500)];
 case 12:return [count(Math.max(0,...custom.map(o=>built(o).stats.loops)),2,'Loops on one ride','Loopings sur un même circuit'),count(Math.max(0,...custom.map(o=>built(o).stats).filter(v=>v.loops>=2).map(v=>v.length)),200,'Length with 2+ loops (m)','Longueur avec au moins 2 loopings (m)'),count(custom.reduce((n,o)=>n+o.riders+Math.max(0,E.stat(index(o.x,o.y),2)),0),120,'Custom coaster tickets','Billets de circuits sur mesure'),sales(3200)];
 case 13:return [count(types('karts'),1,'Go-karts','Karting'),count(types('bumper'),1,'Bumper cars','Autos tamponneuses'),count(decor('signal','railarch'),6,'Race flags and arches','Drapeaux et arches de course'),rides(10),guests(300),sales(4500)];
 case 14:return [variety(25),count(c.m[6],2,'Different services','Services différents'),seats(24),clean(98),rating(96),winstreak(8),sales(6500)];
 case 15:return [debt,rides(16),shops(12),upgrades(10),guests(425),sales(12000),count(s.cash,35000,'Cash ($)','Encaisse ($)')];
 default:throw Error('Unknown challenge')
 }
}
