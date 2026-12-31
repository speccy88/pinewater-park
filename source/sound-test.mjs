// SPDX-License-Identifier: GPL-3.0-only
// Audio state and track list tests. Run with Node 24 from the game directory.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {setImmediate as flush} from 'node:timers/promises';
const events=new EventTarget();
globalThis.document=events;
globalThis.localStorage={};
let last;
globalThis.window={AudioContext:class{
 state='running';currentTime=0;
 createGain(){return {gain:{value:0},connect(){}}}
 createBufferSource(){return last={start(){},stop(){},connect(){},disconnect(){}}}
 decodeAudioData(buffer){assert(buffer.byteLength>500);return {duration:99}}
}};
globalThis.fetch=async path=>({ok:true,arrayBuffer:async()=>fs.readFileSync(path)});
const {audio,tracks}=await import('../sound.js');
assert.equal(tracks.length,8);
audio.start();await flush();
for(let i=0;i<tracks.length;i++){
 assert.equal(audio.track,i);assert(!audio.loading&&!audio.paused);
 last.onended();await flush()
}
assert.equal(audio.track,0);audio.next(-1);await flush();assert.equal(audio.track,7);
audio.toggleRepeat();last.onended();await flush();assert.equal(audio.track,7);
audio.togglePlay();assert(audio.paused);audio.togglePlay();await flush();assert(!audio.paused);
audio.choose(2);audio.choose(5);audio.choose(3);await flush();assert.equal(audio.track,3);assert(!audio.loading);
audio.toggle();assert(!audio.enabled);audio.set(0,.52);assert(audio.enabled);
assert.equal(audio.levels[0],.52);await flush();
console.log('Playlist, playback state, repeat and volume passed');
