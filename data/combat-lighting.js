/* Deterministic local illumination, independent of DM and combat damage. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatLighting=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const radii=Object.freeze({candle:1,lantern:3,chandelier:5,lightCrystal:4,generator:4,furnace:3});
const key=(x,y)=>x+","+y;
const live=o=>o.hp!==0&&!["ash","destroyed"].includes(o.state);
function calculate(arena,{dark=false}={}){
const tiles=arena.tiles||[], objects=(arena.objects||[]).filter(live), cells=new Map(tiles.map(t=>[key(t.x,t.y),t])),blocked=new Set(tiles.filter(t=>t.blocksSight).map(t=>key(t.x,t.y)));
for(const o of objects)if(E.objects[o.objectId]?.cover===4)blocked.add(key(o.x,o.y));
const sources=[];
for(const o of objects){
const radius=o.lit===false?0:(radii[o.objectId]||0);
if(radius)sources.push({x:o.x,y:o.y,radius,shadow:false});
if(o.objectId==="shadowCrystal")sources.push({x:o.x,y:o.y,radius:3,shadow:true});
if(o.state==="burning")sources.push({x:o.x,y:o.y,radius:o.objectId==="hay"?3:2,shadow:false});
}
for(const z of arena.zones||[])if(z.type==="fire"&&z.duration>0)sources.push({x:z.x,y:z.y,radius:2,shadow:false});
const light=new Map(),shadow=new Map();
for(const s of sources){
const target=s.shadow?shadow:light,seen=new Set(),queue=[[s.x,s.y,0]];
for(let i=0;i<queue.length;i++){
const [x,y,d]=queue[i],k=key(x,y);
if(seen.has(k)||!cells.has(k)||d>s.radius)continue;
seen.add(k);target.set(k,Math.max(target.get(k)||0,1-d/(s.radius+1)));
if(d===s.radius||(d>0&&blocked.has(k)))continue;
for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+dx,y+dy,d+1]);
}
}
return Object.fromEntries(tiles.map(t=>{const k=key(t.x,t.y),level=Math.max(0,Math.min(1,Math.max(dark?0:1,light.get(k)||0)-(shadow.get(k)||0)));return [k,{level,dark:level<0.25}];}));
}
return Object.freeze({calculate,radii});
});
