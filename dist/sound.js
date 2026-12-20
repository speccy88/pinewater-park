// SPDX-License-Identifier: GPL-3.0-only
export const tracks=[
 ['park','Day in the Park','SterlingRay'],
 ['midway','Loop Town','Fupi'],
 ['swing','Catchy Swing','Doge'],
 ['summer','Summers','symphony'],
 ['sunny','Sunny City','MintoDog'],
 ['bright','Bright Eyes','tomcat'],
 ['island','Happy Vibes','Ruskerdax'],
 ['horns','Happy Melody','Rami99']
];
let ctx,notes,fx,current,which=0,enabled=true,vol=[.24,.54],paused=false,repeat=false,serial=0,controller,offset=0,startedAt=0,pending=false;
const effects=new Map();
const level=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):.35;
try{
 const a=JSON.parse(localStorage.pineaudio);
 if(a){enabled=a[0]!==false;vol=[level(a[1]),level(a[2])];which=Number.isInteger(a[3])&&tracks[a[3]]?a[3]:0;repeat=!!a[4];paused=!!a[5]}
}catch{}
async function decode(name,signal){
 const res=await fetch('./audio/'+name+'.mp3',{signal});
 if(!res.ok)throw Error('audio');
 return ctx.decodeAudioData(await res.arrayBuffer());
}
function notify(){document.dispatchEvent(new Event('park-audio'))}
function stop(keep=false){
 serial++;controller?.abort();pending=false;
 if(current){
  if(keep)offset=(ctx.currentTime-startedAt+offset)%current.buffer.duration;
  current.onended=null;current.stop();current.disconnect();current=null
 }
 if(!keep)offset=0;
}
// Decode only the active recording. The service worker keeps compressed files offline.
async function play(){
 if(!ctx||paused||!enabled||vol[0]===0||current||pending||document.hidden)return;
 const ticket=++serial;pending=true;
 controller=new AbortController();
 try{
  const buffer=await decode(tracks[which][0],controller.signal);
  if(ticket!==serial)return;
  const s=ctx.createBufferSource();s.buffer=buffer;s.connect(notes);
  current=s;startedAt=ctx.currentTime;s.onended=()=>{
   if(current!==s)return;
   current=null;s.disconnect();offset=0;
   if(!repeat)which=(which+1)%tracks.length;
   audio.apply();notify()
  };
  s.start(0,offset%buffer.duration)
 }catch(e){
  if(ticket===serial){paused=true;document.dispatchEvent(new Event('park-audio-error'))}
 }finally{if(ticket===serial){pending=false;notify()}}
}
export const audio={
 get enabled(){return enabled},get levels(){return vol},get track(){return which},
 get paused(){return paused||!enabled||!vol[0]},get repeat(){return repeat},get loading(){return pending},
 start(){
  try{
   if(!ctx){
    ctx=new(window.AudioContext||window.webkitAudioContext)();notes=ctx.createGain();fx=ctx.createGain();
    notes.connect(ctx.destination);fx.connect(ctx.destination);this.apply()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   play()
  }catch{}
 },
 apply(){
  try{localStorage.pineaudio=JSON.stringify([enabled,...vol,which,repeat,paused])}catch{}
  if(notes){
   notes.gain.value=enabled?vol[0]:0;fx.gain.value=enabled?vol[1]:0;
   if(!enabled||!vol[0]||paused)stop(true);else play()
  }
 },
 choose(n){if(!tracks[n])return;stop();which=n;paused=false;enabled=true;if(!vol[0])vol[0]=.24;this.apply();notify()},
 next(inc=1){this.choose((which+tracks.length+inc)%tracks.length)},
 togglePlay(){
  if(this.paused){enabled=true;paused=false;if(!vol[0])vol[0]=.24}else paused=true;
  this.apply();notify()
 },
 toggleRepeat(){repeat=!repeat;this.apply();notify()},
 set(i,v){vol[i]=level(v);enabled=true;this.apply();notify()},
 toggle(){enabled=!enabled;this.apply();notify()},
 async effect(key){
  if(!enabled||!ctx||!vol[1])return;
  if(!effects.has(key))effects.set(key,decode(key).catch(()=>null));
  const b=await effects.get(key);if(!b||!enabled)return;
  const s=ctx.createBufferSource();s.buffer=b;s.connect(fx);s.start()
 },
 hide(){if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})},
 wake(){if(ctx)this.start()}
}
