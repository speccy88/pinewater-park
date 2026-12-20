// Original Pinewater Park scenery. Object coordinates are relative to the tile centre.
export function drawWood(c, id, t, rot=0) {
  const pi=Math.PI, tau=2*pi, co=Math.cos, si=Math.sin;
  const r=(rot|0)&3, mirror=r%2?-1:1;
  const ink='#502d28', bark='#783612', amber='#e99231', gold='#ffdb75';
  const light='#ffed9c', iron='#273841', dark='#352329';
  function paint(f,s,w=.65) {
    if(f){ c.fillStyle=f; c.fill() }
    if(s){ c.strokeStyle=s; c.lineWidth=w; c.stroke() }
  }
  function path(points,fill,stroke,width) {
    c.beginPath(); c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) c.lineTo(...points[i]);
    if(fill) c.closePath();
    paint(fill,stroke,width);
  }
  const line=(points,s,w)=>path(points,null,s,w);
  function oval(x,y,a,b,f,s,w,angle=0) {
    c.beginPath(); c.ellipse(x,y,a,b,angle,0,tau); paint(f,s,w);
  }
  function grad(x,y,x1,y1,...stops) {
    const g=c.createLinearGradient(x,y,x1,y1);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  const arc=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n));
  
  function shadow(x,rx,ry) {
    oval(x,.8,rx,ry,'rgba(49,43,24,.14)');
    oval(x-1,.35,rx*.81,ry*.74,'rgba(41,32,28,.19)');
  }
  function stud(x,y,a=.53){
    oval(x,y,a,a,'#d39438','#56341f',.32);
    oval(x-.12,y-.16,a*.65,a*.49,light);
  }
  function upright() {
    const big=id==='tbr2', tall=id==='tbr4';
    const R=big?15.1:tall?12.8:14.3, H=big?17.2:tall?29:22;
    const radius=u=>R*(.855+.145*si(pi*u));
    const P=(a,u,extra=0)=>[(radius(u)+extra)*co(a),H*(u-1)+(radius(u)+extra)*si(a)*.445];
    const sweep=(u,e=0)=>arc(0,pi,24,a=>P(a,u,e));
    const staves=tall?['#ffd179','#f19937','#c96126','#933821','#642623']:
      big?['#ffe08b','#ffb641','#e4801c','#aa4520','#693125']:
      ['#ffe18d','#ffc04c','#d67c27','#a34a1b','#692e1f'];
    shadow(1,R+3.3,R*.42);
    const sides=[...sweep(0),...arc(0,1,9,u=>P(pi,u)),...sweep(1).reverse(),...arc(1,0,9,u=>P(0,u))];
    path(sides,grad(-R,0,R,0,...staves),ink,1);
    c.save(); c.clip();
    // Individual coopered boards, staggered splits and knots
    const step=pi/10;
    for(let j=-1;j<11;j++){
      const a=(j+.08+r*.18)*step;
      const j0=Math.max(0,a), j1=Math.min(pi,a+step);
      if(j0>=j1) continue;
      const row=(ang,u,v)=>arc(u,v,8,f=>P(ang,f));
      const seed=(47+j+5*r)%7;
      path([...row(j0,0,1),...row(j1,1,0)],['#6b200d31','#ffdc741e','#7c301a1e','#ffe3823d','#73321421','#fdcd6826','#7127101d'][seed]);
      line(row(j0,0,1),'#6f301bd9',.58);
      line(row(j0+.033,.006,.976),'#ffd681af',.38);
      const grain=j0+step*(.27+.055*seed);
      const start=.22+(seed%4)*.081;
      line(arc(start,start+.22,6,u=>P(grain+.013*si(u*18),u)),'#8b3c1f93',.41);
      if(seed===4 || seed===1){
        const [x,y]=P(grain,.44+seed*.035);
        oval(x,y,.52*si(grain),1.25,'#8e39163d','#7b391ba1',.36,.08);
        line([P(grain+.044,.35),[x+.72,y-.36],[x+.5,y+.86]],'#ffe57599',.3);
      }
    }
    c.restore();
    const strap=(u,h)=>{
      const d=h/H;
      const edge=(v)=>sweep(v,.56);
      const metal=big?['#91401e','#ffb849','#d88024','#ac4e15','#642718']:
         ['#3d4a4b','#b9d0c0','#6f8482','#41535a','#27323a'];
      path([...sweep(u+d,.5),...sweep(u+d+.035,.45).reverse()],'#5c241580');
      path([...edge(u),...edge(u+d).reverse()],grad(-R,0,R,0,...metal),dark,.62);
      line(edge(u+.012),big?'#ffe77a':'#e7edd1',.53);
      line(edge(u+d-.015),'#23121e85',.41);
      for(let k=0;k<5;k++) {
        const angle=(k+.38+.11*r)*pi/5;
        stud(...P(angle,u+d/2,.65),.52);
      }
    };
    strap(.08,big?2:2.2); strap(tall?.84:.784,big?2.05:2.4);
    if(tall) strap(.48,1.9);
    // Recessed plank lid and raised rim
    const top=radius(0);
    oval(0,-H,top+.14,top*.45,grad(-top,-H-4,top,-H+4,light,'#f5ae3e','#b45d1f'),ink,.86);
    oval(0,-H+.06,top-1.16,(top-1.16)*.45,'#8a411d','#fff3ae',.54);
    c.save();
    c.clip();
    c.translate(0,-H+.68); c.scale(1,.45);
    const inner=top-.94;
    oval(0,.12,inner,inner,grad(-inner,-inner,inner,inner,'#ffeb94','#ffd057','#dc8624'));
    c.rotate([.53,-.96,.34,-.68][r]+(tall?.44:big?.93:0));
    for(let i=-2;i<=2;i++){
      const y=(i+.22)*4.2;
      line([[-top,y],[top,y]],'#a3571e',.72);
      line([[-top,y+.65],[top,y+.65]],'#fff1a0',.64);
      const x=si(3*i+r)*4-4;
      line([[x,y+2.3],[x+3,y+2],[x+7,y+2.2]],'#ce782198',.55);
    }
    c.restore();
    const k=pi/2*r+.63, tx=co(k)*top*.58, ty=-H+si(k)*top*.255+.2;
    oval(tx,ty,1.73,.91,'#6c321e','#fff5b2',.4);
    oval(tx,ty-.36,1.18,.57,'#ba6320');
    if(big) {
      // Brass spigot on the nearer side of the cask.
      if(r===0||r===3){
        const [x,y]=P(r===0?1.04:2.23,.525);
        oval(x,y,2.45,2.75,'#9b551d',ink,.72);
        oval(x,y,1.69,1.89,'#eaa53b','#ffe18e',.68);
        const tip=x+(r===0?2.4:-2.4);
        line([[x,y],[tip,y+1.55],[tip,y+3.24]],ink,2.72);
        line([[x,y],[tip,y+1.55],[tip,y+3.24]],'#e89b2d',1.69);
        line([[x,y-.35],[tip,y+1.15]],'#fff3a4',.65);
        line([[x,y],[x,y-2.14]],ink,.93);
        line([[x-1.4,y-2.35],[x+1.4,y-2.35]],'#87401b',1.13);
      }
    }
  }
  // Local cross-section in an oblique projection. The long axis points
  // toward the viewer, so the near cap draws over all the other surfaces.
  function cylinder(x,y,L,R,barrel,seed) {
    const ax=.7071, ay=.35355, vz=.866;
    const angle=.685, low=angle-pi/2, high=angle+pi/2;
    function P(a,u,e=0) {
      const rr=R*(barrel?.86+.14*si(u*pi):1)+e;
      return [x+ax*(L*(u-.5)-rr*co(a)),y+ay*(L*(u-.5)+rr*co(a))-rr*vz*si(a)];
    }
    const trace=(u,e=0)=>arc(low,high,16,a=>P(a,u,e));
    const cut=(u,v,e=0)=>[...trace(u,e),...arc(u,v,7,w=>P(high,w,e)),...trace(v,e).reverse(),...arc(v,u,7,w=>P(low,w,e))];
    path(arc(0,tau,32,a=>P(a,0)),bark,ink,.76);
    const panels=barrel?10:6;
    const sun=['#79311e','#a34a1d','#ba5e1e','#ce7125','#dd8228','#f5a63a','#ffc961','#ffda76','#f6ad39','#cc7422'];
    const shade=['#63271c','#8a421f','#a75422','#bc6629','#df862e','#f5a645','#f3a336','#d37921','#b25119','#99401b'];
    for(let j=0;j<panels;j++){
      const a=low+pi*j/panels, b=a+pi/panels;
      const g=Math.floor(j*10/panels);
      const head=(u,v,q)=>arc(u,v,8,k=>P(q,k));
      const colors=barrel?sun:(seed%2===0 ? shade:sun);
      const hue=colors[mirror===1?g:Math.min(9,Math.floor((panels-1-j)*10/panels))];
      path([...head(0,1,a),...head(1,0,b)],hue,hue,.21);
      line(head(0,1,a),barrel?'#642819cc':'#62261999',barrel?.65:.44);
      line(head(.03,.96,a+.039),'#ffe99f96',.32);
      const from=.04+.1*((seed+3*j)%5);
      line(arc(from,from+.29,6,k=>P((a+b)/2+.038*si(17*k),k)),'#722b1975',.34);
    }
    line(cut(0,1).concat([P(low,0)]),ink,.79);
    if(barrel) for(const u of [.11,.73]){
      path(cut(u,u+.11,.54),grad(x-4,y+7,x+4,y-7,iron,'#667778','#c7d6bd','#516268'),dark,.63);
      line(trace(u,.58),'#ffefac',.51);
      for(let i=0;i<4;i++) stud(...P(low+(i+.5)*pi/4,u+.055,.61),.48);
    }
    function cap(s,fill,stroke,w) {
      path(arc(0,tau,32,a=>P(a,1,(s-1)*R*(barrel?.86:1))),fill,stroke,w);
    }
    cap(1,barrel?'#e39428':'#9a451d',ink,.79);
    cap(.81,grad(x+L*ax*.5-R*.7,y+L*ay*.5-R*.5,x+L*ax*.5+R*.5,y+L*ay*.5+R*.8,light,'#ffc85f','#d98530'),barrel?bark:gold,.53);
    if(barrel) {
      c.save(); c.clip();
      for(let j=-2;j<=2;j++) {
        const ends=[-1,1].map(q=>P(Math.atan2(q,j*.31),1,R*(Math.hypot(q,j*.31)-.86)));
        line(ends,'#9e471c',.55);
      }
      c.restore();
      const [cx,cy]=P(r<2?2.7:.6,1,-R*.49);
      oval(cx,cy,1,1.5,bark,light,.42,.32);
    } else {
      cap(.54,null,'#c46b25',.5);
      cap(.26,null,'#ce7828',.43);
      line([P(seed,1,-R*.24),P(seed+.15,1,-R*.56)],'#a35020',.49);
    }
  }
  function pile() {
    const shift=(r>=2?-1:1);
    shadow(1,23,6.4);
    c.scale(mirror,1);
    if(id==='tbr3'){
      c.scale(.9,.95);
      for(const j of [-1,1]) {
        const x=5*j,y=2+2.5*j;
        path([[x-9,y],[x-9,y-3.3],[x+4,y-9],[x+8,y-7.7],[x+8,y-4.9],[x-5,y+1.7]],'#743419',ink,.69);
        path([[x-9,y-3.3],[x+4,y-9],[x+8,y-7.7],[x-5,y-1.5]],'#eb9737',bark,.55);
      }
      cylinder(0,-10.5,28,11.5,true,r);
      return;
    }
    for(let j=0;j<3;j++) for(let k=0;k<3-j;k++) {
      const off=(k-(2-j)/2)*8.94;
      const delta=(k===j?1.23:-.67)*shift;
      cylinder(-off*.7071+delta,-5.8-j*6.8+off*.35355+delta*.5,29+((3*k+j+r)%4),4.39,false,k+j+r);
    }
    for(const x of [-6.1,5.3]){
      const y=x*.5;
      const points=[[x-9.42,y-1.45],[x-9.21,y-4.2],[x-3.1,y-21.35],[x-1.7,y-22.38],[x+.45,y-22.97],[x+2.38,y-22.97]];
      line(points,'#663a1c',1.9);
      line(points,'#ffcf65',1.17);
      line(points.slice(2,5),'#fff2ad',.53);
    }
  }
  function wheel(x,y,radius,angle,spin) {
    c.save();
    c.translate(x,y);
    c.transform(.768,angle,0,.93,0,0);
    const R=radius;
    const spoke=(a,l)=>[co(a)*l,si(a)*l];
    for(let i=0;i<9;i++){
      const a=spin+tau*i/9;
      const points=[spoke(a-.2,2),spoke(a-.075,R-1.8),spoke(a+.075,R-1.8),spoke(a+.2,2)];
      path(points,i%2?'#e3902d':'#ffc051',ink,.58);
      line([spoke(a-.13,2.6),spoke(a-.05,R-1.9)],light,.42);
    }
    const circle=(x,y,l,color,width)=>oval(x,y,l,l,null,color,width);
    circle(1.38,.9,R-1.2,ink,3.52);
    circle(.97,.74,R-1.1,'#855025',2.06);
    circle(0,0,R-1.3,dark,3.98);
    circle(0,0,R-1.15,grad(-R,-R,R,R,'#f1ce82','#aa6021','#ed9630','#904515'),2.81);
    circle(0,0,R-.07,'#37454a',1.11);
    circle(0,0,R-2.45,'#fdd887',.55);
    for(let i=0;i<9;i++) {
      const a=spin+tau*i/9;
      const cuts=a+pi/9;
      line([spoke(cuts,R-2.25),spoke(cuts,R-.62)],'#73381f',.58);
      stud(...spoke(a,R-1.45),.45);
    }
    line(arc(3.1,5.6,22,a=>spoke(a,R+.13)),'#c2d8bf',.54);
    oval(0,0,3.7,3.7,amber,ink,.78);
    oval(-.89,-.42,3,3,iron,dark,.68);
    oval(-1.5,-.9,2.3,2.3,gold,ink,.65);
    oval(-1.66,-1,1.14,1.14,'#773711',light,.52);
    c.restore();
  }
  c.save();
  c.lineCap='round'; c.lineJoin='round';
  if(id==='tmw'){
    shadow(.4,22,6.7);
    c.scale(mirror,1);
    wheel(7.8,-11.86,15.95,-.31,.12+.18*r);
    wheel(-8.66,-7.7,13.8,r>=2?.28:-.32,.33-.23*r);
  } else if(id==='tml'||id==='tbr3') pile();
  else if(id==='tbr1'||id==='tbr2'||id==='tbr4') upright();
  c.restore();
}
