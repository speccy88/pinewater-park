// Pinewater Park • SPDX-License-Identifier: GPL-3.0-only
import {islands,landAt} from './islands.js?v=5';
// A single live park is simulated. Previewing a different layout must never
// change the stride of that park, even if the preview/save is invalid.
export let map=islands[0],side=map.n;
export function useMap(id=0){
 if(!Number.isInteger(id)||!islands[id])throw Error('Unknown map');
 map=islands[id];side=map.n
}
export function onMap(id,fn){
 const old=map.id;useMap(id);
 try{return fn()}finally{useMap(old)}
}
export const index=(x,y)=>x+side*y;
export const land=(x,y)=>landAt(map.id,x,y);
export const pt=(i,j)=>[(i-j)*32,(i+j-side+1)*16];
export const tile=(x,y)=>[Math.round(x/64+y/32+(side-1)/2),Math.round(-x/64+y/32+(side-1)/2)];
