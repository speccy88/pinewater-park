// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
export const segments=[['All','Tous'],['Family','Famille'],['Thrills','Sensations'],['Discovery','Découverte'],['Food','Restauration'],['Retail','Boutiques'],['Services','Services']];
export const projects=[['planes','circus','bumper'],['octopus','pendulum','timber'],['karts','train','flume']];
export function expand(d,item){
 const rides=[
 ['ship','Pirate ship','Bateau pirate',2600,4,8,33,24,25,2,'flat'],
 ['cups','Teacups','Tasses tournantes',1250,3,5,18,16,16,1,'flat'],
 ['haunt','Ghost house','Maison hantée',2450,3,8,28,15,23,3,'thrill'],
 ['bumper','Bumper cars','Autos tamponneuses',2750,4,7,30,16,24,1,'flat'],
 ['flume','Log flume','Bûche aquatique',5450,5,11,62,20,39,3,'track'],
 ['planes','Little planes','Petits avions',1700,3,6,23,14,20,1,'thrill'],
 ['karts','Go-karts','Karting',3900,4,10,43,12,30,3,'track'],
 ['octopus','Octopus','Pieuvre',3350,4,9,42,20,28,2,'flat'],
 ['train','Miniature railway','Petit train',4550,5,9,48,32,33,3,'track'],
 ['circus','Circus','Cirque',3150,4,7,36,36,25,1,'thrill'],
 ['pendulum','Giant pendulum','Pendule géant',4300,4,11,54,22,34,2,'thrill'],
 ['timber','Wooden coaster','Montagnes russes en bois',6800,6,14,81,32,47,2,'track']
 ];
 for(const [id,en,fr,cost,size,price,upkeep,cap,appeal,segment,art] of rides){
  item(id,'rides',en,fr,cost,size,price,upkeep,cap,appeal);
  Object.assign(d[id],{segment,art})
 }
 const shops=[
 ['pizza','Pizza','Pizza',720,6,11,10,12,4],
 ['popcorn','Popcorn','Maïs soufflé',380,3,6,8,8,4],
 ['cotton','Cotton candy','Barbe à papa',430,4,7,6,9,4],
 ['coffee','Coffee','Café',520,4,8,8,10,4],
 ['fries','Fries','Frites',560,5,9,8,10,4],
 ['balloons','Balloons','Ballons',440,4,6,8,8,5],
 ['gifts','Souvenirs','Souvenirs',940,8,12,8,13,5],
 ['arcade','Arcade','Salle de jeux',1180,6,15,12,15,5],
 ['toilets','Restrooms','Toilettes',360,1,5,10,6,6],
 ['firstaid','First aid','Premiers soins',620,1,7,8,8,6]
 ];
 for(const [id,en,fr,cost,price,upkeep,cap,appeal,segment] of shops){
  item(id,'shops',en,fr,cost,2,price,upkeep,cap,appeal);
  Object.assign(d[id],{segment,art:'market'})
 }
 const garden=[
 ['bin','Trash bin','Poubelle',30],['picnic','Picnic table','Table de pique-nique',85],
 ['sign','Signpost','Panneau',55],['flag','Pennants','Fanions',60],['fence','Fence','Clôture',35],
 ['statue','Statue','Statue',160],['anchor','Anchor','Ancre',95],['lantern','Lantern','Lanterne',60],
 ['parasol','Parasol','Parasol',90],['gazebo','Gazebo','Pavillon',320,2],
 ['lighthouse','Lighthouse','Phare',420,2],['windmill','Windmill','Moulin à vent',380,2],['dragon','Dragon','Dragon',490,2],
 ['cactus','Cactus','Cactus',35],['palm','Palm tree','Palmier',55],['blossom','Cherry tree','Cerisier',85],
 ['topiary','Topiary','Topiaire',90],['roses','Rose bush','Rosier',35],['pond','Lily pond','Nénuphars',120]
 ];
 for(const [id,en,fr,cost,size=1] of garden){
  item(id,['cactus','palm','blossom','topiary','roses','pond'].includes(id)?'nature':'decor',en,fr,cost,size);
  Object.assign(d[id],{art:'garden',rotates:!['bin','blossom','roses','pond'].includes(id)})
 }
 const fair=[
  ['signal','Race flags','Drapeaux de course',65,30,53,7],
  ['railarch','Race arch','Arche de course',185,30,61,10],
  ['cane','Candy cane','Canne de Noël',55,27,67,6],
  ['gumtree','Candy tree','Arbre à bonbons',90,30,78,8],
  ['booty','Treasure chest','Coffre au trésor',120,26,43,10],
  ['totem','Parrot perch','Perchoir à perroquet',95,34,74,7],
  ['torch','Island torch','Torche des îles',70,20,88,5],
  ['sail','Model ship','Voilier miniature',135,33,65,10],
  ['boulder','Rock waterfall','Cascade',210,32,46,12],
  ['castle','Castle','Château',510,56,119,24],
  ['meteor','Rocket','Fusée',480,47,114,19],
  ['teapot','Giant teapot','Théière géante',360,62,110,20]
 ];
 for(const [id,en,fr,cost,w,h,bt] of fair){
  item(id,'decor',en,fr,cost,w>40?2:1);
  Object.assign(d[id],{art:'fair',rotates:true,box:[w+1,h+2,bt+1]});
 }
 let kind=0;
 for(const a of Object.values(d)){
  a.kind=++kind;
  if(!a.segment)a.segment=({wheel:3,carousel:1,swing:1,tower:2,coaster:2})[a.id]||(a.group==='shops'?4:0);
  a.indoor=['arcade','circus','bumper','haunt','coffee','gifts'].includes(a.id);
  a.cool=['flume','drinks','ice'].includes(a.id);
  if(a.art&&!a.box){
   const n=a.size;
   const sizes={
    ship:[103,141,44],bumper:[123,123,61],octopus:[88,121,44],cups:[66,82,33],
    haunt:[72,139,35],circus:[94,155,46],planes:[76,97,35],pendulum:[101,198,45],
    timber:[166,194,80],flume:[139,176,69],train:[143,121,72],karts:[116,86,54],
    bin:[14,22,6],sign:[20,47,5],picnic:[30,28,13],flag:[23,62,5],fence:[20,34,11],statue:[25,54,8],anchor:[22,48,9],
    cactus:[19,54,8],palm:[29,72,9],blossom:[30,71,9],topiary:[20,62,9],roses:[25,26,10],pond:[29,22,13],lantern:[18,49,5],
    parasol:[24,45,10],gazebo:[46,100,20],lighthouse:[37,111,16],windmill:[47,106,16],dragon:[57,98,19]
   };
   if(sizes[a.id]){a.box=sizes[a.id];continue}
   a.box=a.art==='market'?[59,112,30]:a.art==='garden'?(n===2?[63,116,32]:[32,88,15]):[n*32,200,n*16];
  }
 }
}
