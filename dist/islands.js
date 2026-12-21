// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
// The map id and each shoreline are part of the save format.
// The entrance at the southern shore always faces two or more water tiles.
function site(id,n,en,fr,theme,grass,water,trees,surface){
 return {id,n,gate:id?[n/2-1,n-3]:[15,23],en,fr,theme,grass,water,trees,surface};
}
export const islands=[
 site(0,32,'Pinewater','Pinewater','classic',[143,196,64],'#55d4d5',['pine','oak','maple','hedge'],'stone'),
 site(1,20,'Maple Grove','Érablière','maple',[178,197,83],'#5bb9cc',['maple','maple','oak','pine'],'brick'),
 site(2,20,'Starfish Cove','Anse aux étoiles','tropical',[175,209,91],'#4fd9c4',['palm','palm','flowers','oak'],'deck'),
 site(3,20,'Cherry Pond','Étang des cerisiers','blossom',[151,208,96],'#69cfe4',['blossom','blossom','roses','oak'],'garden'),
 site(4,20,'Fir Point','Pointe des sapins','forest',[123,183,94],'#51accc',['pine','pine','oak','hedge'],'gravel'),
 site(5,32,'Candy Isles','Îles aux bonbons','candy',[162,211,86],'#53d1e4',['blossom','flowers','topiary','roses'],'candy'),
 site(6,32,'Mill River','Rivière du moulin','mill',[155,193,73],'#5ec1cb',['oak','maple','pine','oak'],'cobble'),
 site(7,32,'Coral Beach','Plage de corail','beach',[205,206,117],'#3dd7c0',['palm','palm','cactus','flowers'],'deck'),
 site(8,32,'Castle Lake','Lac du château','castle',[117,186,86],'#59bde4',['pine','topiary','hedge','oak'],'slate'),
 site(9,48,'Northern Fjords','Fjords du Nord','fjord',[109,183,102],'#449fc8',['pine','pine','pine','maple'],'slate'),
 site(10,48,'Red Canyon','Canyon rouge','desert',[219,184,104],'#55c6c2',['cactus','cactus','palm','cactus'],'gravel'),
 site(11,48,'Flower Valley','Vallée fleurie','garden',[150,208,91],'#64cde5',['roses','blossom','flowers','topiary','oak'],'mosaic'),
 site(12,48,'Great Lakes','Grands Lacs','lake',[129,193,75],'#49b6da',['pine','oak','oak','maple'],'stone')
];
const {sin,cos,abs}=Math;
function legacy(i,j){
 if(i<1||i>=31||j<1||j>=31)return false;
 const r=(i-15.4)**2/226+(j-14)**2/189;
 return r<1+.053*sin(i*1.7+j*.5)+.09*cos(j*1.4) && !(j>=24&&i>=13&&i<=20) && !((i-24.6)**2/10+(j-21.6)**2/9<1) && !((i-6)**2/6+(j-10)**2/5<1);
}
function shore(id,x,y){
 const {n,gate:[gx,gy]}=islands[id];
 if(x<1||x>=n-1||y<1||y>=n-1||y>gy&&abs(gx-x)<=2)return false;
 if(x===gx&&y>=3&&y<=gy)return true;
 const oval=(a,b,w,h)=>((x-a)/w)**2+((y-b)/h)**2<=1;
 const flat=(a,b,w,h)=>((x-a)/w)**4+((y-b)/h)**4<=1;
 const bay=(a,b,w,h)=>abs(x-a)/w+abs(y-b)/h<=1;
 switch(id){
  // A broad centre with three groves on the north shore.
  case 1:return flat(9.5,10,8.7,6.7)||oval(9,5,4,4.7)||oval(4,5,3.2,3.5)||oval(15,5,3.2,3.5)||oval(9,15,4.4,2.7);
  // Five arms and a low sandy cove.
  case 2:return oval(9.3,9.8,6.5,5.8)||bay(9,5,4,4.8)||bay(5,7,5,3.4)||bay(14,7,5.7,3.2)||oval(5,14,3.3,4.7)||oval(14,14,3.6,4.4)||oval(9,15,2.2,2.5);
  case 3:return flat(9.5,9.4,8.7,8.4)&&!oval(4,4.5,1.85,1.7)&&!oval(15.6,12.7,1.9,2.3);
  // A northward point and a sheltered harbour in the east.
  case 4:return (flat(9,12,8.7,5.3)||bay(9,8,8,7.7)||oval(4,6,2.5,4))&&!oval(18,13,4.9,1.6);
  // Rounded islands linked by causeways.
  case 5:return oval(15,17,6,12.7)||oval(7,7,6.1,6.3)||oval(24,7,6.2,6.3)||oval(15,7,4.5,5.6)||oval(6,23,5.6,5.7)||oval(25,23,5.7,5.7)||flat(15,22,12,1.7);
  case 6:return flat(15.6,15.4,14.7,14.7)&&!(abs(x-7-1.7*sin(.38*y))<1.35&&abs(y-14)>2)&&!oval(30,18,5.5,4.2);
  // Crescent coast around the inlet.
  case 7:return (oval(15,15.5,14.9,14.4)||oval(25,7,5.4,5.6)||oval(25,23,5.6,5.3))&&!oval(29,15,8.7,5.4)&&!oval(6.5,19,2.3,2.2);
  case 8:return flat(15.5,15,14.5,14.3)&&!((abs(x-15.5)>6&&abs(x-15.5)<=8.5&&y>=7&&y<=22&&abs(y-15)>1)||(abs(x-15.5)>1.5&&abs(x-15.5)<=8.5&&y>=6&&y<=8))&&!oval(1,25,5,3);
  case 9:return flat(23.6,23.8,22.8,22.6)&&!(y<22&&abs(x-11-2*sin(y*.26))<2.3+.1*(22-y))&&!(y<17&&abs(x-35-2*cos(y*.26))<2+.14*(17-y))&&!(y>32&&abs(x-31-1.8*sin(y*.31))<2.1+.09*(y-32))&&!oval(5,39,4,5);
  case 10:return (flat(22,23.4,20.8,21.7)||oval(37,14,9.9,12.5)||oval(36,33,9.5,10.3))&&!(x<18&&abs(y-16-2.3*sin(x*.45))<2.8)&&!(x>29&&abs(y-27+3*sin(x*.34))<2.4)&&!oval(11,34,4.3,4.4);
  // Petal-shaped lawns, with paths around a pair of ponds.
  case 11:return (oval(23,23,8.6,22.8)||oval(23,23,22.7,8.6)||oval(12,12,9.5,9.5)||oval(35,12,9.3,9.5)||oval(12,35,9.6,9.3)||oval(35,35,9.5,9.5))&&!oval(11,23,3.5,3.8)&&!oval(35,23,3.5,3.8);
  case 12:return flat(23.5,23.5,22.8,22.6)&&!oval(11,12,6.3,8.2)&&!oval(33.5,8.3,8.7,4.2)&&!oval(36.5,26.5,6.8,9.4)&&!oval(13,35.5,7.5,5.3);
 }
 return false;
}
// Cache only the buildable, four-way connected landmass at the entrance.
const masks=islands.map(({id,n,gate:[x,y]})=>{
 if(!id)return null;
 const mask=new Uint8Array(n*n),todo=[x+n*y];
 for(let i=0;i<todo.length;i++){
  const k=todo[i];
  if(mask[k]||!shore(id,k%n,Math.floor(k/n)))continue;
  mask[k]=1;todo.push(k-1,k+1,k-n,k+n)
 }
 return mask
});
export function landAt(id,x,y){
 if(id===0)return legacy(x,y);
 const n=islands[id].n;
 return x>=1&&x<n-1&&y>=1&&y<n-1&&masks[id][x+n*y]===1
}
