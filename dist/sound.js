// SPDX-License-Identifier: GPL-3.0-only
const names=['park','midway','click','build','remove','error','cash'];
let ctx,notes,fx,current,which=0,enabled=true,vol=[.24,.54],load;
try{const a=JSON.parse(localStorage.pineaudio);if(a){enabled=a[0];vol=[a[1],a[2]];which=a[3]===1?1:0}}catch{}
export const audio={
 get enabled(){return enabled},get levels(){return vol},get track(){return which},
 start(){
  try{
   if(!ctx){
    ctx=new(window.AudioContext||window.webkitAudioContext)();notes=ctx.createGain();fx=ctx.createGain();notes.connect(ctx.destination);fx.connect(ctx.destination);this.apply();
    load=Promise.all(names.map(async id=>{try{const r=await fetch('audio/'+id+'.mp3');return await ctx.decodeAudioData(await r.arrayBuffer())}catch{return null}}));
    load.then(()=>this.music())
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{}
 },
 async music(){
  const data=(await load)?.[which];if(!ctx||!data)return;
  if(current){current.onended=null;current.stop();}
  const s=ctx.createBufferSource();s.buffer=data;s.connect(notes);current=s;
  s.onended=()=>this.next();s.start()
 },
 apply(){
  try{localStorage.pineaudio=JSON.stringify([enabled,...vol,which])}catch{}
  if(notes){notes.gain.value=enabled?vol[0]:0;fx.gain.value=enabled?vol[1]:0}
 },
 next(){which=1-which;this.music();this.apply()},
 set(i,v){vol[i]=v;enabled=true;this.apply()},
 toggle(){enabled=!enabled;this.apply()},
 async effect(key){
  if(!enabled||!ctx||!load)return;let b=(await load)[names.indexOf(key)];if(!b)return;
  const s=ctx.createBufferSource();s.buffer=b;s.connect(fx);s.start()
 },
 hide(){if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})},
 wake(){if(ctx)this.start()}
}
