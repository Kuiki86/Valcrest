/* Deterministic local illumination, independent of DM and combat damage. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatLighting=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const radii=Object.freeze({candle:1,lantern:3,chandelier:5,lightCrystal:4,generator:4,furnace:3});
const colors=Object.freeze({candle:"#ffc477",lantern:"#ffb35c",chandelier:"#ffe0a0",lightCrystal:"#80dfff",generator:"#318cff",furnace:"#ff632a",fire:"#ff4820"});
function rgb(value,fallback){const hex=typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value)?value:fallback;return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function mix(samples){const sum=[0,0,0];let total=0;for(const {color,weight} of samples){if(weight<=0)continue;total+=weight;for(let i=0;i<3;i++)sum[i]+=color[i]*weight;}return total?sum.map(v=>Math.round(v/total)): [0,0,0];}
const key=(x,y)=>x+","+y;
const live=o=>o.hp!==0&&!["ash","destroyed"].includes(o.state);
const cache=new WeakMap();
function signature(arena,dark){return JSON.stringify([dark, (arena.tiles||[]).map(t=>[t.x,t.y,!!t.blocksSight]),(arena.objects||[]).map(o=>[o.objectId,o.x,o.y,o.hp,o.state,o.lit,o.disabled,o.lightColor,o.fireColor]),(arena.zones||[]).map(z=>[z.type,z.x,z.y,z.duration,z.lightColor])]);}
function calculate(arena,{dark=false}={}){
const stamp=signature(arena,dark),old=cache.get(arena);if(old?.stamp===stamp)return old.field;
const field=compute(arena,{dark});for(const v of Object.values(field)){Object.freeze(v.color);Object.freeze(v);}Object.freeze(field);cache.set(arena,{stamp,field});return field;
}
function compute(arena,{dark=false}={}){
const tiles=arena.tiles||[], objects=(arena.objects||[]).filter(live), cells=new Map(tiles.map(t=>[key(t.x,t.y),t])),blocked=new Set(tiles.filter(t=>t.blocksSight).map(t=>key(t.x,t.y)));
for(const o of objects)if(E.objects[o.objectId]?.cover===4)blocked.add(key(o.x,o.y));
const sources=[];
for(const o of objects){
const radius=o.lit===false||o.disabled===true?0:(radii[o.objectId]||0);
if(radius)sources.push({x:o.x,y:o.y,radius,shadow:false,color:rgb(o.lightColor,colors[o.objectId]||"#ffffff")});
if(o.objectId==="shadowCrystal")sources.push({x:o.x,y:o.y,radius:3,shadow:true});
if(o.state==="burning")sources.push({x:o.x,y:o.y,radius:o.objectId==="hay"?3:2,shadow:false,color:rgb(o.fireColor,colors.fire)});
}
for(const z of arena.zones||[])if(z.type==="fire"&&z.duration>0)sources.push({x:z.x,y:z.y,radius:2,shadow:false,color:rgb(z.lightColor,colors.fire)});
const light=new Map(),shadow=new Map(),samples=new Map();
for(const s of sources){
const target=s.shadow?shadow:light,seen=new Set(),queue=[[s.x,s.y,0]];
for(let i=0;i<queue.length;i++){
const [x,y,d]=queue[i],k=key(x,y);
if(seen.has(k)||!cells.has(k)||d>s.radius)continue;
seen.add(k);const weight=1-d/(s.radius+1);target.set(k,Math.max(target.get(k)||0,weight));if(!s.shadow){if(!samples.has(k))samples.set(k,[]);samples.get(k).push({color:s.color,weight});}
if(d===s.radius||(d>0&&blocked.has(k)))continue;
for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+dx,y+dy,d+1]);
}
}
return Object.fromEntries(tiles.map(t=>{const k=key(t.x,t.y),level=Math.max(0,Math.min(1,Math.max(dark?0:1,light.get(k)||0)-(shadow.get(k)||0)));const color=mix(samples.get(k)||[]),lightAlpha=Math.max(0,(light.get(k)||0)-(shadow.get(k)||0));return [k,{level,dark:level<0.25,color,lightAlpha}];}));
}
return Object.freeze({calculate,radii,colors,mix});
});
