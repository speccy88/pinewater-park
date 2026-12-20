// SPDX-License-Identifier: GPL-3.0-only
export function badge(c,id){
 const ink='#503e37', tau=2*Math.PI;
 c.save();c.lineJoin=c.lineCap='round';
 function circle(x,y,r,color,border=ink,w=2.6){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke()}}
 function line(color,w,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function shape(col,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke()}
 if(id==='star'){
  let a=[];for(let j=0;j<10;j++){const r=j%2?13.5:27.5;a.push(32+Math.sin(j*tau/10)*r,33-Math.cos(j*tau/10)*r)}
  shape('#ffbc29',...a);line('#fff191',4,17,28,27,26,32,16);line('#ee8b15',3,37,46,46,50,44,39)
 }else if(id==='sun'){
  for(let i=0;i<8;i++){let x=Math.sin(tau*i/8),y=Math.cos(tau*i/8);line('#e7861b',4.5,32+x*22,32+y*22,32+x*28,32+y*28)}
  circle(32,32,16,'#ffc839','#ee8517');circle(28,28,8,'#ffdf4b',null);circle(25,26,3,'#fff9b4',null)
 }else if(id==='money'){
  circle(32,34,26,'#d78212');circle(32,30,25,'#ffc629');circle(32,30,19,'#ffbb16','#fff396',3);line('#bb6e07',4.5,39,21,28,21,25,24,25,28,29,30,36,30,39,33,39,37,35,40,24,40);line('#bb6e07',3.7,32,16,32,20);line('#bb6e07',3.7,32,40,32,44);
 }else if(id==='guests'){
  for(const [x,y,h] of [[42,26,'#fe9141'],[22,32,'#4c9fe7']]){
   c.beginPath();c.roundRect(x-16,y+2,32,22,[12,12,5,5]);c.fillStyle=h;c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();
   circle(x,y-6,11,'#ffc990');shape('#774428',x-11,y-7,x-11,y-12,x-6,y-18,x+4,y-19,x+10,y-14,x+12,y-8,x+4,y-12,x,y-9,x-6,y-10)
  }
 }else if(id==='rides'){
  circle(32,28,23,'#fff4d7',ink,4);circle(32,28,22,'#e5f9f9','#ea4e30',3);
  for(let k=0;k<8;k++){
   let x=32+Math.sin(k*tau/8)*22,y=28+Math.cos(k*tau/8)*22;
   line('#316186',2,32,28,x,y);circle(x,y,5.1,['#ef4941','#ffbe27','#3cb5df','#ef7163'][k%4],ink,2);
  }
  for(const i of [-1,1]){line(ink,6,32,28,32+i*12,57);line('#fff6d6',2.7,32,28,32+i*12,57)}
  circle(32,28,6,'#ffcc2d');line(ink,5,15,58,49,58);line('#4d8b9f',2,15,57,49,57)
 }else if(id==='path'){
  shape('#d58446',4,41,27,28,20,21,37,7,56,13,44,20,55,28,31,43,44,51,28,59);
  shape('#ffde98',4,38,27,25,20,18,37,4,56,10,44,17,55,25,31,40,44,48,28,56);
  for(let a of [[11,34,23,37,30,30,21,29],[35,12,42,14],[30,42,20,49],[44,22,36,27]])line('#d29958',2,...a)
 }else if(id==='shops'){
  shape('#edaa4d',11,25,53,25,53,55,11,55);shape('#634732',16,26,48,26,48,43,16,43);
  shape('#ffdf88',8,41,56,41,56,47,8,47);shape('#4b8f9f',8,56,56,56,56,60,8,60);
  shape('#ef4433',5,24,13,7,51,7,59,24);
  for(let k=0;k<5;k++){let x=10.8*k+10.4;circle(x,25,5.6,k%2?'#fff9da':'#f94f32',ink,2);line(k%2?'#fff9da':'#f94f32',8,x,24,32+(k-2)*7.6,12)}
  line(ink,2,4,23,13,7,51,7,60,23)
 }else if(id==='nature'){
  line(ink,8,34,32,34,57);line('#b37239',3,34,32,34,57);
  shape('#27895a',4,47,14,32,8,32,19,17,16,17,23,4,35,23,30,23,42,42,31,48);
  circle(39,31,16,'#70ba34');circle(48,35,12,'#64ad3c');circle(31,37,11,'#8ac839');
  circle(39,28,14,'#7ac639',null);circle(36,24,8,'#b6e44e',null);line(ink,4,16,58,49,58)
 }else if(id==='decor'){
  line('#384955',5,31,20,31,57);line('#78816f',4,30,49,15,35);line('#78816f',4,31,42,47,31);
  for(const [x,y,r,ch] of [[15,31,8,'#fff6cd'],[48,27,8,'#fab723'],[30,15,11,'#fc6053']]){
   for(let i=0;i<5;i++)circle(x+Math.sin(i*tau/5)*r*.74,y+Math.cos(i*tau/5)*r*.74,r*.61,ch,ink,1.8);
   circle(x,y,r*.54,'#ffe555',ink,1.6)
  }
  shape('#76ba3a',30,56,17,57,8,45,21,46);shape('#57a444',32,56,47,55,55,40,42,44)
 }else if(id==='remove'){
  shape('#d0833b',7,51,36,23,42,29,15,59,9,59);line('#ffcf65',2,12,52,35,29);
  shape('#7b9caf',14,18,25,8,34,5,46,13,56,23,60,31,49,42,38,32,39,28,28,17,22,16);
  line('#d0edf2',4,25,11,32,9,41,16);line('#cadbe4',3,44,32,52,25);
 }
 c.restore();
}
