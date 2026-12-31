// SPDX-License-Identifier: GPL-3.0-only
// Coordinates are logical park pixels. Positive i goes down-right, j down-left.
const styles = {
  ice:    ['#ff7398','#c3396e','#8a365e','#ffd4d7','#43c9c2','#268488'],
  burger: ['#f04932','#ad2923','#772f30','#ffbc60','#2ca89b','#206a70'],
  drinks: ['#30ceaa','#068e84','#155759','#b6efcd','#ffc441','#db7822']
};
const tau = Math.PI * 2;
const ink = '#493f46', cream = '#fff4cc', gold = '#ffbd28', white = '#fffdf0';

export function drawKiosk(ctx,kind,t=0,variant=0) {
  if (kind !== 'gate' && !Object.hasOwn(styles,kind)) return;
  const c=ctx;
  c.save();
  c.lineJoin='round';
  c.lineCap='round';
  const line=(color,w,...xy)=>{
    c.beginPath(); c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1]);
    c.lineWidth=w; c.strokeStyle=color; c.stroke();
  };
  const fill=(color,outline,w=1)=>{
    c.closePath(); c.fillStyle=color; c.fill();
    if(outline) { c.lineWidth=w; c.strokeStyle=outline; c.stroke(); }
  };
  const poly=(color,xy,outline,w)=>{
    c.beginPath(); c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    fill(color,outline,w);
  };
  const oval=(color,x,y,rx,ry,outline,w=1,a=0)=>{
    c.beginPath(); c.ellipse(x,y,rx,ry,a,0,tau); fill(color,outline,w);
  };
  const box=(color,x,y,w,h)=>{ c.fillStyle=color; c.fillRect(x,y,w,h); };
  const grad=(x,y,x1,y1,...stops)=>{
    const g=c.createLinearGradient(x,y,x1,y1);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g;
  };
  const sphere=(x,y,r,a,b,d)=>{
    const g=c.createRadialGradient(x-r*.36,y-r*.48,r*.06,x-r*.12,y-r*.18,r*1.2);
    g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,d);return g;
  };
  // Slabs have a sunny left fascia and an occluded right fascia.
  const slab=(r,z,h,top,left,right,edge=ink)=>{
    let q=r/2, y=-z;
    poly(left,[-r,y,0,y+q,0,y+q+h,-r,y+h],edge,.8);
    poly(right,[0,y+q,r,y,r,y+h,0,y+q+h],edge,.8);
    poly(top,[-r,y,0,y-q,r,y,0,y+q],edge,.8);
    line(white,.85,-r+1,y,0,y+q-.5);
  };
  const star=(x,y,r,col,edge)=>{
    const pts=[];
    for (let i=0;i<10;i++){
      const a=tau*i/10, s=(i%2?.48:1)*r;
      pts.push(x+Math.sin(a)*s,y-Math.cos(a)*s);
    }
    poly(col,pts,edge,.75);
  };
  const flag=(x,y,sign,col)=>{
    line('#685050',1.5,x,y+1,x,y-14);
    line('#fff0ac',.6,x-.45,y,x-.45,y-14);
    const a=Math.sin(t*3.1+x*.04),dx=sign*(11+a);
    poly(col,[x,y-13,x+dx,y-11+a,x+dx*.7,y-9+a,x+dx,y-7+a,x,y-6],'#833d3c',.6);
    line('#ffd352',1,x,y-12,x+dx*.8,y-10.5+a);
    oval(gold,x,y-14,1.55,1.55,'#7c5229',.6);
  };
  const tower=(x,sign)=>{
    c.save(); c.translate(x,x/2);
    slab(14,5,5,'#eadcc7','#e9b682','#a36c51');
    slab(11,40,36,'#ffd384','#ffeabd','#b9885d');
    for(let i=6;i<=34;i+=6){
      line('#dfb580',.75,-10.5,-i,0,-i+5,10.5,-i);
      const u=i%12?3:8;
      line('#dfb580',.8,-u,-i+u*.5,-u,-i+u*.5+5);
    }
    for (const n of [-1,1]) {
      c.save(); c.transform(1,-n*.5,0,1,n*5.5,2.75);
      box('#914832',-3.8,-33,7.6,19);
      box('#185366',-2.9,-32,5.8,16);
      box('#30818c',-2.3,-31,1.7,13);
      box('#f8c855',-3.5,-23,7,1);
      box(cream,-4,-16,8,1.8);
      c.restore();
    }
    slab(12,11,3,'#ffde94','#f5954b','#af4933');
    slab(14,43,5,'#ffd478','#f45536','#a33137');
    slab(15,46,3,'#ffe998',gold,'#be5a24');
    for (let i=-12;i<=12;i+=5){
      oval('#fffbd2',i,-42+7-Math.abs(i)*.5,1.2,1.25);
    }
    // A faceted, flared roof and a gilded finial.
    poly('#17445c',[-16,-47,0,-54,16,-47,16,-45,0,-37,-16,-45],ink);
    poly('#27b5b8',[-16,-47,-7,-54,0,-66,0,-39],'#214a5c');
    poly('#11718c',[0,-39,0,-66,7,-54,16,-47],'#214a5c');
    poly('#7ce1c1',[-16,-47,-7,-54,0,-66,-4,-52,-9,-44]);
    poly('#0b526d',[0,-66,5,-49,12,-45,16,-47,7,-54]);
    line('#ffcc43',1.1,-16,-47,0,-39,16,-47);
    line(cream,1,0,-66,0,-40);
    oval('#ffcc3d',0,-65,2.8,2.8,'#805937');
    flag(0,-65,sign,sign===1?'#ff6535':'#eb3534');
    c.restore();
  };
  function gate() {
    poly('rgba(46,42,51,.19)',[-54,-15,-36,-24,61,19,43,30]);
    tower(-39,1);
    // The green and red arch is drawn front to back in an oblique plane.
    c.save(); c.transform(1,.5,0,1,-3,1.5);
    const arch=(x,y,color,rim)=>{
      c.save(); c.translate(x,y);
      c.beginPath(); c.moveTo(-38,-31); c.quadraticCurveTo(0,-93,38,-31);
      c.lineTo(38,-18); c.quadraticCurveTo(0,-73,-38,-18);
      fill(color,rim,1.2); c.restore();
    };
    arch(6,-6,'#97552c',ink);
    arch(4,-4,'#ffd56b','#844029');
    arch(2,-2,'#ffdf92','#884627');
    arch(0,0,grad(0,-62,0,-27,'#f96439','#cb2f30','#991b34'),'#6f3635');
    for(const d of [1.8,14]){
      c.beginPath();c.moveTo(-36,-34+d); c.quadraticCurveTo(0,-90+d,36,-34+d);
      c.strokeStyle=d===1.8?'#fff5ae':'#ffa52d';c.lineWidth=1.75;c.stroke();
    }
    for(let i=-7;i<=7;i++){
      const x=i*4.6,y=-54+x*x*.021;
      oval('#8a302c',x,y,.95+1,2.6);
      oval(Math.sin(t*4.7+i*1.4)>.22?white:'#ffcf51',x-.25,y-.45,1.45,1.9);
    }
    // Twin strings of bunting across the opening.
    for(const s of [-1,1]){
      let px=0,py=-45;
      for(let k=1;k<=6;k++){
        const x=s*k*5.8,y=-45+k*3.4+Math.sin(k*Math.PI/6)*6;
        line('#563f36',1,px,py,x,y);
        poly([gold,'#2ebfc3','#ff6136',white][k%4],[px,py,x,y,(px+x)/2,(py+y)/2+6],'#8f5535',.47);
        px=x;py=y;
      }
    }
    c.restore();
    oval('#9c3c2c',-4,-51,11.5,12.5,ink);
    oval('#ffd255',-5,-52,11,12,'#7d3825');
    oval('#15778b',-5,-52,9,10,'#fff2a4',1.3);
    star(-5,-52,8.1,'#ffcf32','#9e4d27');
    line(cream,1.1,-8,-54,-6.5,-54,-5,-58);
    tower(39,1);
  }
  function scoop(x,y,r,light,mid,dark) {
    const paint=sphere(x,y,r,light,mid,dark);
    oval(paint,x,y,r,r*.95,'#9e4a50',.7);
    for(let i=-2;i<=2;i++){
      const q=x+i*r*.37, k=y+r*(.68-i*i*.065);
      oval(paint,q,k,r*.28,r*.23);
    }
    oval(light,x-r*.42,y-r*.44,r*.28,r*.12,undefined,1,-.65);
    for(let i=0;i<6;i++){
      const a=i*2.34,b=r*(.3+(i%3)*.18),u=x+Math.sin(a)*b,v=y+Math.cos(a)*b;
      line(['#fff8ae','#f54265','#5b3672','#26bdab'][i%4],1.3,u,v,u+(i%2?-1.5:1),v-1);
    }
  }
  function ice() {
    c.beginPath();c.moveTo(-11,-65);c.lineTo(11,-65);c.lineTo(1,-42);c.lineTo(-1,-42);
    fill(grad(-10,-55,10,-55,'#ffdf80','#f2ac50','#b76532'),'#8c4b32',1);
    c.save(); c.clip();
    for(let j=-17;j<23;j+=5) {
      for(const s of [-1,1]) line('#a56131',.85,j,-65,j+18*s,-42);
    }
    c.restore();
    oval('#ffc158',0,-64,11.4,3,'#864631');
    scoop(0,-69,12,'#fff1d5','#ff89ad','#bf3069');
    scoop(-1,-80,9.8,'#fffde5','#98ebd3','#309eaa');
    line('#4b712f',1.3,0,-89,1,-93,4,-95);
    oval('#e6234b',0,-89,3.6,3.6,'#982336',.8);
    oval(white,-1.4,-90,1.15,.9);
  }
  function burger() {
    const bun=grad(-20,-50,18,-45,'#ffe190','#e4962c','#ad4820');
    oval(bun,0,-50,18.5,7.8,'#864227');
    oval('#fcb441',0,-53,19,6.7,'#97401e');
    oval('#91301e',0,-56,20,7,'#622f23');
    oval('#513324',0,-59,20.5,7.6,'#5c251c');
    oval('#754125',-1,-60,20,6.8);
    for(let i=0;i<13;i++)box(i%2?'#be7341':'#4a241b',i*2.65-17,-55+i%3,1.5,1);
    poly('#ffbb21',[-20,-63,1,-69,20,-62,11,-54,4,-57,-7,-53,-12,-57],'#9a4722',.75);
    oval('#dd3922',0,-63,20,7,'#912626');
    for(let i=0;i<9;i++){
      const a=tau*i/17,x=Math.cos(a)*18,y=-66+Math.sin(a)*6;
      oval(i%2?'#61a433':'#95d645',x,y,4,2.8,'#537132',.65);
    }
    c.beginPath();c.moveTo(-19.5,-66);
    c.bezierCurveTo(-20,-86,18,-88,19.5,-66); c.bezierCurveTo(15,-58,-16,-58,-19.5,-66);
    fill(sphere(-2,-65,19,'#ffe6a2','#f8ac3c','#be541e'),'#994128');
    for(let i=0;i<14;i++){
      const x=Math.sin(2.2*i)*14,y=-71+Math.cos(i*1.1)*5+x*x*.012;
      oval('#fff4b6',x,y,1.5,.63,undefined,1,i*1.7);
    }
  }
  function lemonade(){
    c.save(); c.translate(0,-62);c.rotate(-.53);
    poly('#137151',[11,-8,15,-17,25,-17,21,-10,14,-7],'#28513a');
    poly('#8ad442',[11,-8,15,-17,25,-17]);
    line('#2d7140',1,9,-7,23,-16);
    poly('#40ac48',[11,-8,10,-17,5,-21,3,-14,7,-8],'#276332');
    c.beginPath();c.moveTo(-21,1); c.lineTo(-18,-3);
    c.bezierCurveTo(-13,-18,12,-19,17,-5); c.lineTo(21,-2); c.lineTo(20,2); c.lineTo(17,4);
    c.bezierCurveTo(9,18,-14,16,-18,5); c.lineTo(-21,4);
    fill(sphere(-2,-1,18,'#fffec0','#ffdf14','#ec901b'),'#a45c27',1.1);
    oval('#fffbd6',-5,-10,4.5,1.6);
    for(let i=0;i<10;i++)oval('#e99c19',-9+i*2,6+Math.sin(i*2)*2,.65,.67);
    c.restore();
    oval('#ffa41b',11,-53,10,10,'#a36c19');
    oval(cream,11,-53,8.8,8.8);
    for(let i=0;i<8;i++){
      c.beginPath();c.moveTo(11,-53);c.arc(11,-53,7.6,tau*i/8+.08,tau*(i+1)/8-.08);
      fill(i%2?'#ffcf22':'#ffdf51',cream,.55);
    }
  }
  function kiosk(){
    const [base,shade,deep,pale,accent,trim]=styles[kind];
    poly('rgba(32,48,43,.25)',[-43,4,-2,-20,49,1,8,24]);
    slab(42,4,4,'#d1b685','#b37e5c','#785743');
    slab(37,39,35,'#f6df9d',cream,'#e4bc8b');
    // Painted cladding and service window.
    c.save();c.transform(1,.5,0,1,-37,0);
    box(base,0,-14,37,10);
    for(let i=1;i<37;i+=5)box(shade,i,-13,1,9);
    box(pale,0,-6,37,1.5);
    box(deep,3,-36,31,23);
    box('#1e3240',4,-34,29,20);
    box('#405466',5,-27,16,1.5);
    for(let i=0;i<5;i++){
      box([accent,gold,'#f55a46',white][i%4],6+i*3,-31,2,3);
    }
    // Attendant with peaked cap, striped apron and softly lit face.
    box(white,17,-19,9,6);box(base,19,-19,5,6);
    oval('#f6b676',21,-22.4,4,4.7,'#5a3633',.6);
    box('#804332',23,-25,2.4,4);box(ink,18.7,-22.6,1.3,1.5);box(ink,21.7,-22.6,1.3,1.5);
    oval(white,21,-25.5,4.4,2.8);
    box(base,15,-25.5,10.5,1.5);
    c.restore();
    c.save();c.transform(1,-.5,0,1,0,18.5);
    box(shade,0,-13,37,9);
    for(let i=1;i<37;i+=5)box(deep,i,-13,1,9);
    box(deep,0,-39,37,6);
    box(trim,20,-29,13,24);box(accent,21,-28,10,23);
    box('#265264',22,-26,8,10);box('#527b86',23,-25,6,6);
    line('#96c1bf',1,23,-22,26,-25);box(gold,22,-14,2,2);
    box(deep,3,-31,15,19);box(cream,4,-30,13,17);
    box(trim,5,-29,11,15);
    for(let i=0;i<3;i++){
      oval([gold,'#ff9788','#fbf3c8'][i],7.5,-26+i*4.5,1.5,1.5);
      box(cream,10,-26.5+i*4.5,4.5-i%2,.9);
    }
    c.restore();
    // Serving ledge, take-out cups and awning.
    poly(trim,[-44,-9,-5,10,1,7,1,4,-38,-15,-44,-12],ink,.8);
    poly(white,[-44,-12,-5,7,1,4,-38,-15],ink,.75);
    for(let i=0;i<2;i++){
      const x=-35+i*4,y=-10+i*2;
      box(i?base:accent,x,y-4,3,5);box(white,x-.5,y-4,4,1.5);box('#ff5945',x+1,y-6,1,2);
    }
    slab(43,42,5,pale,base,shade,deep);
    slab(44,45,3,white,cream,'#d5ac81',deep);
    for(let i=0;i<8;i++){
      const x=-39+5*i,y=-38+i*2.5;
      poly(i%2?white:base,[x,y,x+5.1,y+2.55,x-6,y+11.5,x-11,y+9],i%2?'#e8cd9c':shade,.55);
      c.beginPath(); c.moveTo(x-11,y+9); c.lineTo(x-6,y+11.5);
      c.quadraticCurveTo(x-6,y+17.5,x-11,y+12.5);
      fill(i%2?'#ffe6b1':shade,deep,.55);
    }
    for(let i=0;i<7;i++)oval(white,3+6*i,-19.5-3*i,1.25,1.25);
    oval('rgba(119,67,47,.32)',3,-44,16,6);
    oval(trim,0,-45,14,5,deep,.9);
    oval(accent,0,-47,14,5,deep,.75);
    if(kind==='ice')ice();
    else if(kind==='burger')burger();
    else lemonade();
  }
  if(kind==='gate')gate();else kiosk();
  c.restore();
}
