// SPDX-License-Identifier: GPL-3.0-only
// Original browser decoder and palette, 2026-12-20. See og/credits.txt for art credits.
const objects = [
  ['tbr1', 'Oak barrel', 'Tonneau de chêne'],
  ['tbr2', 'Wooden cask', 'Baril de bois'],
  ['tbr3', 'Barrel on its side', 'Tonneau couché'],
  ['tbr4', 'Tall barrel', 'Grand tonneau'],
  ['tml', 'Stacked logs', 'Pile de billots'],
  ['tmw', 'Wagon wheels', 'Roues de chariot'],
  ['smskull', 'Giant skull', 'Crâne géant'],
  ['ssk1', 'Skeleton', 'Squelette'],
  ['tdt1', 'Twisted tree', 'Arbre tordu'],
  ['tdt2', 'Bare tree', 'Arbre dénudé'],
  ['tdt3', 'Broken tree', 'Arbre cassé'],
  ['tgs1', 'Stone marker', 'Stèle en pierre'],
  ['tgs2', 'Rounded headstone', 'Pierre tombale arrondie'],
  ['tgs3', 'Narrow headstone', 'Pierre tombale étroite'],
  ['tgs4', 'Carved marker', 'Stèle sculptée'],
  ['tmm1', 'Mausoleum', 'Mausolée'],
  ['tmm2', 'Tall monument', 'Grand monument'],
  ['tmm3', 'Stone monument', 'Monument en pierre'],
  ['wallrk32', 'Stone wall', 'Mur de pierre']
];

// Each ramp has a shadow, a mid-tone and a highlight. These are independent
// colours for this app, including a custom amber gradient for wooden scenery.
const ramps = [
  [0x1d1b2c,0x837f89,0xfff2cd], [0x322035,0xb55b36,0xfada99],
  [0x302326,0xae7536,0xfbf3a7], [0x2c2535,0xab6e42,0xf4cdaa],
  [0x302235,0xa55b3d,0xffcb73], [0x223034,0x75a867,0xf9f38b],
  [0x271923,0x965432,0xf0c581], [0x132e40,0x308879,0xc7f196],
  [0x2e2028,0xae7562,0xf0d6b4], [0x2d2137,0x967281,0xffefdc],
  [0x213646,0x5d9eaf,0xc5f8f3], [0x25234b,0x6976be,0xe5e9f7],
  [0x3c2345,0x8e6eb0,0xf7e7fb], [0x4f1d32,0xc94f66,0xffd4b5],
  [0x331c2d,0xaf683c,0xffdc81], [0x50192e,0xcf4e39,0xffc796],
  [0x282535,0xa39782,0xfde9bd], [0x38202a,0xb56736,0xffdc8a],
  [0x311e30,0x936255,0xfdd5ab], [0x432731,0xaa8262,0xfce8c4],
  [0x342037,0xba7950,0xffebad]
];
function paletteFor(id) {
  const wood = id.startsWith('tb') || id === 'tml' || id === 'tmw';
  const stone = id.startsWith('tg') || id.startsWith('tm') && id !== 'tml' && id !== 'tmw' || id === 'wallrk32';
  const bone = id === 'ssk1' || id === 'smskull';
  return Array.from({length:256}, (_,index)=>{
    const n = index < 10 ? index : index - 10;
    let ramp = ramps[Math.floor(n/12)];
    if (n>=204 && n<216) {
      if (stone) ramp = [0x252036,0x9d8990,0xffdeb4];
      if (bone) ramp = [0x3b2431,0xd4aa70,0xfff5d1];
    }
    if(wood && n>=96 && n<108) ramp = [0x242032,0x71616a,0xeac8a1];
    if(stone && n>=96 && n<108) ramp = [0x272238,0x98828a,0xffdeb4];
    const shade = n%12/11*2, i = Math.floor(Math.min(shade,1));
    const rgb = [16,8,0].map(shift=>{
      const start = (ramp[i]>>>shift)&255, end = (ramp[i+1]>>>shift)&255;
      return Math.round(start + (shade-i)*(end-start));
    });
    return [...rgb, index===0 ? 0 : 255];
  });
}

function check(ok) {
  if(!ok) throw new RangeError('Invalid or unsupported OpenGraphics images.dat');
}

// OpenGraphics LGX sprite files are little-endian. Only transparent indexed
// sprites (raw or run-length encoded) are accepted. Limit both the input and
// total expanded pixels before any image or canvas allocation.
export function decodeOG(arrayBuffer, id='') {
  check(arrayBuffer instanceof ArrayBuffer && arrayBuffer.byteLength>=24 && arrayBuffer.byteLength<=2097152);
  const v = new DataView(arrayBuffer);
  const u16 = p => v.getUint16(p,true), u32 = p => v.getUint32(p,true);
  const count = u32(0), base = 8+count*16;
  check(count>0 && count<=64 && base+u32(4)===v.byteLength && u32(8)===0);
  let total = 0;
  const records = Array.from({length:count},(_,i)=>{
    const p=8+16*i, start=base+u32(p), end=i===count-1?v.byteLength:base+u32(p+16);
    const width=u16(p+4),height=u16(p+6),flags=u16(p+12);
    total += width*height;
    check(start<end && end<=v.byteLength && width>0 && height>0 && width<=512 && height<=512 && total<=1048576);
    check((flags===1 || flags===5) && (flags===1 ? width*height===end-start : height*2<end-start));
    return {width,height,flags,start,end};
  });
  const palette = paletteFor(typeof id === 'string' ? id : '');
  const pixels = records.map(({width,height,flags,start,end})=>{
    const a = new Uint8Array(width*height);
    if (flags===1) return new Uint8Array(arrayBuffer,start,width*height);
    check(u16(start)===height*2);
    for(let y=0;y<height;y++){
      let p=start+u16(start+y*2), lastX=0;
      const stop = y===height-1 ? end : start+u16(start+y*2+2);
      check(p<stop && stop<=end);
      for(;;) {
        check(p+2<=stop);
        const lengthByte=v.getUint8(p++), len=lengthByte&127, x=v.getUint8(p++);
        check((lengthByte===128 || (len > 0 && x>=lastX)) && x+len<=width && p+len<=stop);
        a.set(new Uint8Array(arrayBuffer,p,len),y*width+x);
        lastX=x+len;
        p+=len;
        if(lengthByte&128) break;
      }
      check(p===stop);
    }
    return a;
  });
  return records.map(({width,height},i)=>{
    const canvas=document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    const ctx=canvas.getContext('2d');
    if(!ctx) throw new Error('Canvas unavailable');
    const image=ctx.createImageData(width,height);
    const values=pixels[i];
    for(let j=0;j<values.length;j++) if(values[j]) image.data.set(palette[values[j]],j*4);
    ctx.putImageData(image,0,0);
    return canvas;
  });
}
export async function loadOG() {
  return Promise.all(objects.map(async ([id,en,fr])=>{
    const res=await fetch(new URL('./og/'+id+'.dat',import.meta.url));
    if(!res.ok) throw new Error('Unable to load OpenGraphics '+id);
    return {id,en,fr,frames:decodeOG(await res.arrayBuffer(),id)};
  }));
}
