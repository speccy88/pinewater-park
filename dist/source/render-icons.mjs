import {createCanvas} from '@napi-rs/canvas';import fs from 'node:fs';
const {badge}=await import(process.cwd()+'/badges.js');
fs.mkdirSync('icons',{recursive:true});
for(const i of ['star','money','guests','sun','rides','shops','path','nature','decor','remove',192,512,180]){
const n=Number(i)||128;const a=createCanvas(n,n),c=a.getContext('2d');c.scale(n/64,n/64);
if(+i){c.fillStyle='#106963';c.fillRect(0,0,64,64);c.translate(8,8);c.scale(.75,.75)}
badge(c,+i?'rides':i);fs.writeFileSync('icons/'+i+'.png',a.toBuffer('image/png'))
}
