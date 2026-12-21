// Original small control glyphs drawn for Pinewater Park. GPL-3.0-only.
const map=new Map();
function paint(name){
 const a=document.createElement('canvas');a.width=a.height=96;
 const c=a.getContext('2d');c.scale(4,4);c.lineWidth=2.45;c.lineJoin=c.lineCap='round';
 const l=(...ps)=>{c.beginPath();for(let i=0;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.stroke()};
 const p=(...ps)=>{c.beginPath();for(let i=0;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.closePath();c.fill()};
 const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()};
 const arc=(x,y,r,s=0,e=Math.PI*2)=>{c.beginPath();c.arc(x,y,r,s,e);c.stroke()};
 const box=(x,y,w,h,r=1,solid=false)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(solid)c.fill();else c.stroke()};
 const flip=()=>{c.translate(24,0);c.scale(-1,1)};
 switch(name){
  case 'map':l(2,6,8,3,16,6,22,3,22,18,16,21,8,18,2,21,2,6);l(8,3,8,18);l(16,6,16,21);break;
  case 'grid':for(const x of [3,13.5])for(const y of [3,13.5])box(x,y,7.5,7.5,1.7);break;
  case 'sun':arc(12,12,5);c.translate(12,12);for(let j=0;j<8;j++){l(0,-8,0,-11);c.rotate(Math.PI/4)}break;
  case 'rain':case 'cloud':l(6,15,4,15,2,13,2,10,5,8,7,8,8,5,11,3,14,3,17,5,18,8,20,8,22,10,22,13,20,15,6,15);if(name==='rain'){l(8,18,7,21);l(13,18,12,21);l(18,18,17,21)}break;
  case 'hot':l(9,14,9,5,10,3,14,3,15,5,15,14);arc(12,17,4.6,-.8,Math.PI+.8);dot(12,17,2.4);l(12,11,12,16);break;
  case 'wrench':l(14,10,14,5,17,2,17,7,22,7,19,11,15,12,6,21,3,21,2,18,12,9);break;
  case 'flask':l(8,3,16,3);l(10,3,10,9,3,20,4,21,20,21,21,20,14,9,14,3);l(7,15,17,15);break;
  case 'step':l(3,12,21,12);l(12,4,21,12,12,20);break;
  case 'chevron-down':l(6,9,12,15,18,9);break;
  case 'chevron-right':l(9,5,15.5,12,9,19);break;
  case 'check':l(3,12,9,18,21,5);break;
  case 'pause':box(4,3,6,18,2,true);box(14,3,6,18,2,true);break;
  case 'skip-back':flip();
  case 'skip-forward':box(17,3,4.5,18,2,true);p(3,3,17,12,3,21);break;
  case 'fast-forward':p(1,3,12,12,1,21);p(11,3,23,12,11,21);break;
  case 'play':p(5,2,21,12,5,22);l(6,4,19,12,6,20,6,4);break;
  case 'settings':
   c.translate(12,12);arc(0,0,7.45);arc(0,0,3);
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);box(-1.75,-11,3.5,4,1,true)}break;
  case 'volume-2':case 'volume-x':
   p(1,8,5,8,12,2,12,22,5,16,1,16);
   if(name==='volume-x'){l(16,9,22,15);l(16,15,22,9)}
   else{arc(10,12,6,-.69,.69);arc(10,12,11,-.68,.68)}break;
  case 'save':l(3,3,16,3,21,8,21,21,3,21,3,3);box(7,12,10,9);l(8,4,8,8,14,8,14,4);break;
  case 'trophy':l(6,3,18,3,18,8,17,12,15,15,12,16,9,15,7,12,6,8,6,3);l(12,16,12,20);l(8,21,16,21);l(5,5,2,5,3,10,7,12);l(19,5,22,5,21,10,17,12);break;
  case 'music-2':l(7,17,7,6,20,3,20,15);l(7,9,20,6);dot(4.9,17.5,3.7);dot(17.7,15,3.7);break;
  case 'repeat':l(3,13,3,8,5,6,19,6,16,3);l(21,11,21,16,19,18,5,18,8,21);break;
  case 'chart-no-axes-combined':box(2,13,5,8,1,true);box(10,8,5,13,1,true);box(18,3,4,18,1,true);break;
  case 'lock':box(4,10,16,11,2);arc(12,8,5,Math.PI,Math.PI*2);l(7,8,7,10);l(17,8,17,10);dot(12,15,1.8);break;
  case 'plus':l(12,4,12,20);
  case 'minus':l(4,12,20,12);break;
  case 'x':l(5,5,19,19);l(5,19,19,5);break;
  case 'rotate-cw':arc(12,12,8.3,-.4,5.21);l(16,2,17,8,11,7);break;
  case 'undo-2':l(8,3,2,9,8,15);l(3,9,15,9);arc(15,14.5,5.5,-Math.PI/2,Math.PI/2);l(15,20,11,20);break;
  case 'locate-fixed':arc(12,12,7.6);dot(12,12,2.8);for(let i=0;i<4;i++){l(12,1.5,12,5);c.translate(24,0);c.rotate(Math.PI/2)}break;
  case 'trash-2':l(3,6,21,6);l(6,6,7,21,17,21,18,6);l(10,3,14,3);l(12,10,12,17);break;
  case 'download':case 'upload':
   l(3,16,3,21,21,21,21,16);
   if(name==='upload'){c.translate(0,18);c.scale(1,-1)}
   l(12,2,12,15);l(7,10,12,15,17,10);break;
  case 'folder-open':l(3,19,3,4,9,4,12,7,20,7,20,10);l(3,20,6,11,22,11,19,20,3,20);break;
  case 'info':arc(12,12,9.6);dot(12,7,1.5);l(11,11,12,11,12,17);break;
  case 'circle-help':arc(12,12,9.6);arc(12,9,3.1,3.42,7.85);l(12,12,12,13);dot(12,17,1.4);break;
  case 'pencil':l(3,21,4,15,16,3,21,8,9,20,3,21);l(14,6,18,10);break;
  default:throw Error('Unknown icon '+name)
 }
 return a.toDataURL();
}
export function icon(name,w=20){
 if(!map.has(name))map.set(name,paint(name));
 return '<i aria-hidden="true" class="glyph" style="--size:'+w+'px;--image:url('+map.get(name)+')"></i>';
}
