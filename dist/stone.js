// SPDX-License-Identifier: GPL-3.0-only
// Stone garden ornaments. Coordinates are in the park's logical pixels.
export function drawStone(c,id,t=0,rot=0){
  const flip=rot&1, back=rot&2, tau=2*Math.PI;
  const ink='#344059', dark='#24304a', seam='#45536e', frost='#eaf4eb';
  const sunny='#a3b8c4', blue='#687f9e', bright='#d2e1df';
  const face=flip?blue:sunny, side=flip?sunny:blue;
  const glow='#ffdf79', copper='#b26c39';
  const pulse=Math.sin(t*4.2+rot)*.4+Math.sin(t*7.51)*.3;
  c.save();
  if(flip)c.scale(-1,1);
  c.lineJoin='round'; c.lineCap='round';
  const path=(a)=>{
    c.beginPath(); c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  };
  const finish=(color,edge,w)=>{
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  };
  const shape=(a,color,edge=ink,w=.9)=>{
    path(a);c.closePath();finish(color,edge,w)
  };
  const stroke=(a,color=seam,w=1)=>{path(a);finish(null,color,w)};
  const disc=(x,y,r,h,color,edge,w=.8,ang=0)=>{
    c.beginPath();c.ellipse(x,y,r,h,ang,0,tau);finish(color,edge,w)
  };
  const planar=(x,y,slant,paint)=>{
    c.save();c.transform(1,slant,0,1,x,y);paint();c.restore()
  };
  const gradient=(x,y,u,v,...colors)=>{
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
  };
  const shadow=(w,h)=>{
    disc(flip?-2:2,1,w,h,'rgba(30,44,54,.24)');
    disc(0,0,w*.78,h*.85,'rgba(26,36,54,.24)')
  };
  // w and d are projected half spans along the two horizontal axes.
  function block(w,d,z,h,top=bright,a=face,b=side,x=0,y=0){
    const l=-w-d+x, r=w+d+x, m=w-d+x;
    const low=(w+d)/2+y-z, left=(d-w)/2+y-z, right=(w-d)/2+y-z;
    shape([l,left,m,low,m,low-h,l,left-h],a,ink,.75);
    shape([m,low,r,right,r,right-h,m,low-h],b,ink,.75);
    shape([l,left-h,m,low-h,r,right-h,d-w+x,y-z-h-(w+d)/2],top,ink,.75);
    stroke([l+.3,left-h,m,low-h,r-.3,right-h],frost,.8);
  }
  function bevel(w,d,z,h){
    block(w,d,z,h,'#c5d4da',flip?'#4d6687':'#828fa1',flip?'#828fa1':'#4d6687')
  }
  // A relief cut in a vertical stone slab. Shifted edges give it depth.
  function relief(points,depth,paint=face){
    for(let i=depth;i>=1;i--){
      const edge=points.map((n,k)=>n+(k%2?-i:i));
      shape(edge,i===depth?bright:side,i===depth?ink:side,i===depth?1.2:1)
    }
    shape(points,paint,ink,1);
  }
  function star(x,y,r,col=glow,n=4){
    const a=[];
    for(let j=0;j<2*n;j++){
      const s=(j%2?.44:1)*r;
      a.push(x+s*Math.sin(Math.PI*j/n),y-s*Math.cos(Math.PI*j/n))
    }
    shape(a,col,copper,.65)
  }
  function ivy(x,y,n,dir=1){
    let bx=x,by=y;
    for(let i=0;i<n;i++){
      const q=i%2?1:-1;
      const nx=bx+(i<2?dir*1.1:.1)+q*.75, ny=by+2.65;
      stroke([bx,by,nx,ny],'#254d47',1.4);
      const u=nx+q*1.65;
      shape([nx,ny-1.2,u+q,ny-2.4,u+q*.64,ny+.4,u,ny+1.8,nx,ny],
        ['#489768','#74b449','#a3c853'][(i+rot)%3],'#295848',.55);
      stroke([nx,ny-.5,u,ny-.3],'#bcd962',.65);
      by=ny;bx=nx;
    }
  }
  function candle(x,y,h=5){
    disc(x+.6,y+.1,2.7,1,'#424657');
    shape([x-1.6,y,x-1.6,y-h,x+1.5,y-h,x+1.5,y],'#efae54','#674734',.65);
    stroke([x-.7,y-.7,x-.7,y-h],frost,1.1);
    disc(x,y-h,1.6,.67,glow);
    const v=y-h-2;
    disc(x,v,4+pulse,5.5,'rgba(255,173,39,.22)');
    shape([x-1.35,v+.5,x+pulse,v-3.2,x+1.45,v+.3,x,v+1.5],'#ff9b32','#d15a28',.5);
    disc(x,v+.16,.8,1.5,'#fffccc')
  }
  function cracks(x,y,dir=1){
    stroke([x,y,x-dir*2.4,y+2,x-dir*.7,y+3.8,x-dir*3.2,y+7],seam,.84);
    stroke([x-dir*.7,y+3.8,x+dir*2.3,y+4.4],seam,.72)
  }
  function rose(x,y){
    for(let s=0;s<5;s++){
      const a=tau*s/5;
      disc(x+Math.cos(a)*1.8,y+Math.sin(a)*1.7,1.55,1.6,s<3?'#e74d54':'#ff8981','#954547',.45)
    }
    disc(x,y,1.1,1.1,glow)
  }
  function marker(type){
    shadow(18,8.5);
    bevel(12,6,0,3);
    block(10.5,4.5,3,2);
    planar(-2.5,1.25,.5,()=>{
      const arch=[-9,-5,-9,-21,-8,-25,-5,-28,-2,-29,2,-29,5,-28,8,-25,9,-21,9,-5];
      const bell=[-9,-5,-8,-16,-10,-21,-7,-22,-7,-26,0,-34,7,-26,7,-22,10,-21,8,-16,9,-5];
      const cat=[-9,-5,-8,-15,-11,-20,-10,-30,-4,-25,4,-25,10,-30,11,-20,8,-15,9,-5];
      const scroll=[-9,-5,-6,-12,-7,-18,-13,-21,-14,-27,-7,-25,-5,-29,0,-31,5,-29,7,-25,14,-27,13,-21,7,-18,6,-12,9,-5];
      const p=[arch,bell,cat,scroll][type];
      relief(p,5,gradient(-7,-24,8,-6,flip?'#9eafc2':'#d1dada',face,flip?'#536583':'#7e8fa7'));
      stroke(p.slice(2,Math.floor(p.length/4)*2+2),frost,1.15);
      stroke([-8,-6,8,-6],seam,1.5);
      if(back){
        if(type===2){
          disc(0,-16,3.7,3,seam,bright);
          for(let u=-1;u<=1;u++)disc(u*4,-21+Math.abs(u),1.5,1.8,seam,bright);
        }else{
          disc(0,-19,6,6.5,seam,bright);
          star(0,-19,5,type===1?glow:'#bfd1ce',type+4);
          cracks(6,-14)
        }
      } else if(type===0){
        disc(0,-20,6.7,7,ink,bright);
        disc(-.8,-20.5,4.8,5.1,glow);
        disc(1,-22,4.4,4.3,ink);
        star(2.6,-21,2.3);
        stroke([-5,-10.5,5,-10.5],seam,1.5);
        stroke([-3,-8.5,3,-8.5],bright);
      } else if(type===1){
        stroke([-7,-21,-5,-22,-5,-25,0,-30,5,-25,5,-22,7,-21],seam,1.5);
        disc(0,-18,6.5,7,ink,glow,1.3);
        for(let k=0;k<8;k++)disc(5*Math.sin(k*tau/8),-18+5.3*Math.cos(k*tau/8),.65,.75,glow);
        stroke([-2.5,-20.5,0,-18,2,-22.5],frost,1.1);
        disc(0,-18,1.3,1.3,glow);
        star(0,-26.5,2.3);
      } else if(type===2){
        for(const s of [-1,1]){
          shape([s*8.8,-26,s*8.8,-22,s*6,-23.5],seam,seam,.5);
          disc(s*4,-19,3.5,2.4,'#202d40',bright,.8,-s*.26);
          disc(s*4,-19,2,1.7,glow,undefined,0,-s*.3);
          disc(s*4,-19,.67,1.7,dark);
          stroke([s,-15,s*2.5,-14,s*4,-15],ink,.8)
        }
        shape([-1.5,-16.5,1.5,-16.5,0,-15],ink);
        stroke([-6,-11,6,-11],'#b95635',2);
        disc(0,-10,2.5,2.5,glow,copper)
      } else {
        for(const s of [-1,1]){
          stroke([s*12,-25,s*7,-22],seam,1.6);
          stroke([s*11,-22.2,s*6,-21],seam,.85)
        }
        disc(0,-22.8,7,7.6,'#59637e',bright);
        disc(0,-23.5,5.6,4.8,'#f7e6c7',ink);
        shape([-3.8,-22,4,-22,3,-17,-3,-17],'#f7e6c7',ink,.7);
        for(let s of [-1,1]){
          disc(2.6*s,-23,1.75,2,ink);
          stroke([s,-17,s,-19],ink,.8);
        }
        shape([0,-21.5,-1,-20,1,-20],ink,ink,.45);
        star(0,-11,3.6)
      }
    });
    if(type===1)ivy(-10,-23,5,-1);
    else ivy(-11,-19,5,1);
    if(type===0||type===3)rose(-12,-15);
    if(type!==2)candle(5,2,4+type);
    else rose(5,1);
  }
  function chapel(){
    shadow(25,11);
    bevel(13,12,0,3);block(12,11,3,2);
    block(11,10,5,25,bright,flip?'#59708e':'#8999ac',flip?'#8999ac':'#59708e');
    // The end wall and the side wall share a continuous band of stone.
    planar(-10,5,.5,()=>{
      for(let i=9;i<29;i+=5)stroke([-11,-i,11,-i],seam,.63);
      shape([-6.5,-5,-6.5,-20,-4,-24,0,-26,4,-24,6.5,-20,6.5,-5],dark,bright,2);
      if(!back){
        for(let x=-4;x<=4;x+=2)stroke([x,-6,x,-21+(Math.abs(x)-4)*.6],'#6c929e',.9);
        stroke([-5,-10,5,-10,-5,-17,5,-17],'#749bad',1);
        stroke([5,-10,-5,-17],'#749bad',1);
        disc(0,-14,1.5,2,glow,copper)
      }else{
        disc(0,-18,4.8,5,'#60aab2',glow,1.4);
        star(0,-18,4.7)
      }
      for(let s of [-1,1]){
        let x=s*8.4;
        stroke([x,-6,x,-28],ink,4.9);
        stroke([x,-6,x,-28],face,3.65);
        stroke([x-1,-7,x-1,-28],bright,1);
        stroke([x-2,-8,x+2,-8],bright,2);
        stroke([x-2,-27,x+2,-27],bright,2)
      }
    });
    planar(11,5.5,-.5,()=>{
      for(let y=9;y<29;y+=5)stroke([-10,-y,10,-y],seam,.78);
      for(let s of [-1,1]){
        const u=s*4;
        shape([u-2.6,-12,u-2.6,-22,u,-25,u+2.6,-22,u+2.6,-12],dark,bright,.85);
        stroke([u,-13,u,-22],back?'#80d5c9':glow,2);
        stroke([u-2.5,-17,u+2.5,-17],ink,1.25)
      }
    });
    block(13,12,29,4);
    // Ridged copper roof and sculpted triangular pediment.
    shape([-26,-34,-12,-41,12,-53,26,-34,2,-22],flip?'#479d9e':'#245873',ink);
    shape([-26,-34,-12,-41,12,-53,0,-47],'#7bc5bb',ink);
    for(let n=0;n<=4;n++){
      const x=-12+n*6,y=-41-3*n;
      stroke([x,y,x+14,y+19],'#639baf',1.05)
    }
    stroke([-12,-41,12,-53],bright,2);
    shape([-26,-34,-12,-41,2,-22],face,ink,1.25);
    stroke([-25,-34,-12,-41,2,-22],frost,1.5);
    stroke([-24,-33,1,-22],copper,1.2);
    planar(-12,-34,.5,()=>{
      disc(0,0,4.1,4.1,dark,bright);
      star(0,0,3.7)
    });
    disc(0,-48,2.3,2.6,glow,copper);
    ivy(18,-30,6,1);ivy(-21,-31,4,-1);
    candle(-3,7);candle(-6,5,3)
  }
  function spire(){
    shadow(18,8);
    bevel(9,9,0,4);block(8,8,4,3);
    block(6,6,7,9);bevel(7,7,16,3);
    shape([-10,-19,0,-14,0,-46,-6,-49],face);
    shape([0,-14,10,-19,6,-49,0,-46],side);
    stroke([-9,-19,-5.5,-48],frost,1.1);
    stroke([0,-15,0,-45],bright,1);
    stroke([-4.5,-20,-3,-42],seam,2.6);
    stroke([-4.5,-20,-3,-42],back?glow:'#8de2df',1.1);
    stroke([5,-20,3.2,-42],seam,1.5);
    block(4,4,46,3,'#fae5a6','#ffbd51','#ac6837');
    shape([-8,-49,0,-45,0,-59],flip?'#329ab0':'#92ece0');
    shape([0,-45,8,-49,0,-59],flip?'#92ece0':'#237f9b');
    stroke([0,-46,0,-59],frost,1.2);
    star(0,-57,3.6);
    planar(-6,3,.5,()=>{
      disc(0,-11.5,4.5,4.5,ink,bright);
      star(0,-11.5,4,glow,back?5:4);
    });
    ivy(9,-17,5,1);rose(10,-13);
    candle(-5,3);candle(3,4,4)
  }
  function owl(){
    shadow(21,9);
    bevel(10,10,0,4);block(8.7,8.7,4,3);
    block(6,6,7,10);
    planar(-6,3,.5,()=>{
      shape([-4,-9,-4,-15,4,-15,4,-9],'#b07646',ink,.8);
      stroke([-2,-13,2,-13],glow,.85);
      stroke([-2,-11,1,-11],glow,.85);
    });
    block(8,8,17,3);
    disc(0,-19,10,3.5,seam);
    disc(0,-31,11.5,13.5,gradient(-10,-36,10,-22,bright,face,side),ink);
    for(const s of [-1,1]){
      disc(s*8,-30,5,11,s===1?side:face,ink,.8,s*.2);
      for(let n=0;n<3;n++)
        stroke([s*(8+n*1.6),-34+n,s*(7+n*1.4),-24-n],seam,.8);
      disc(s*4,-19,4,1.9,'#daa350',ink);
      for(let n=0;n<2;n++)stroke([s*(4+n*2),-20,s*(4+n*2),-18],seam,.8)
    }
    for(let row=0;row<3;row++)
      for(let x=-3;x<=3;x+=3)
        stroke([x-1.5,-31+row*3,x,-29+row*3,x+1.5,-31+row*3],seam,.9);
    shape([-12,-39,-13,-52,-5,-48,5,-48,13,-52,12,-39,7,-34,0,-33,-7,-34],
      gradient(-10,-49,9,-35,bright,face,side),ink,1.2);
    stroke([-12,-50,-5,-47,5,-47,12,-50],frost,1.1);
    if(!back){
      for(const s of [-1,1]){
        const u=s*5.5;
        disc(u,-41,5.4,5.6,seam,bright,1.1);
        disc(u,-41,3.9,4.1,'#ffb53e',dark);
        disc(u-.5,-41,2.35,2.8,dark);
        disc(u-1.6,-42,1,1,frost);
        stroke([s,-44,s*10,-47],ink,1.7)
      }
      shape([-2,-38,0,-34,2,-38,0,-40],glow,copper);
    }else{
      for(let n=0;n<3;n++){
        stroke([-8,-46+n*4,0,-42+n*4,8,-46+n*4],seam,1.35);
        stroke([-8,-45+n*4,0,-41+n*4,8,-45+n*4],bright,.7)
      }
    }
    ivy(-11,-15,6,1);rose(-9,-11);rose(-6,-4);candle(7,2,4)
  }
  function wall(){
    shadow(22,7);
    bevel(22,5,0,3);
    block(21,4,3,17,seam,seam,flip?'#8f9caa':'#506583');
    const stones=flip?['#647b98','#849bb0','#536882','#92a3b4']:['#9babb5','#b2bebe','#8294a7','#c1cccd'];
    planar(-4,2,.5,()=>{
      for(let row=0;row<3;row++){
        const y=-3-row*5.6;
        const cut=(row+(back?1:0))%2?[-21,-16,-7,3,14,21]:[-21,-12,-1,9,21];
        for(let k=1;k<cut.length;k++){
          const a=cut[k-1]+.25,b=cut[k]-.25;
          shape([a,y-.35,b-.7,y-.35,b,y-1.5,b-.25,y-5.2,a+.8,y-5.2,a,y-4.4],
            stones[(k+row*3+rot)%4],seam,.63);
          stroke([a+.7,y-4.65,b-.8,y-4.65],bright,.62)
        }
      }
      cracks(-10,-16);cracks(11,-10,-1)
    });
    for(let k=-1;k<=1;k++)block(7.15,5,19,3,bright,face,side,k*14,k*7);
    for(let k=-1;k<=1;k+=2){
      const x=16*k;
      block(5.5,5.5,21,5,bright,face,side,x,x*.5);
      block(6,6,26,2,bright,face,side,x,x*.5)
    }
    ivy(-17,-27,6,1);ivy(11,-16,4,-1);
    if(back)rose(11,-11);
    else {candle(-2,-21,5);candle(2,-19,3)}
  }
  switch(id){
    case 'tgs1':marker(0);break;
    case 'tgs2':marker(1);break;
    case 'tgs3':marker(2);break;
    case 'tgs4':marker(3);break;
    case 'tmm1':chapel();break;
    case 'tmm2':spire();break;
    case 'tmm3':owl();break;
    case 'wallrk32':wall();break;
  }
  c.restore();
}
