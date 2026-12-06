/* Combat 2: generate typed arena objects after legacy spawn placement. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestArenaAdapter=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const key=(x,y)=>x+","+y;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function build({grid,enemies=[],size=5,district,locationId,seed,limit=4}){
if(!grid||!Array.isArray(grid.h)||!Number.isInteger(size)||size<3||size>30)throw Error("Invalid arena grid");
const spawn=new Set([key(...grid.h)]);if(Array.isArray(grid.cp))spawn.add(key(...grid.cp));
for(const e of enemies){if(e.hp<=0||!Number.isInteger(e.x)||!Number.isInteger(e.y))continue;for(let dx=0;dx<(e.sz||1);dx++)for(let dy=0;dy<(e.sz||1);dy++)spawn.add(key(e.x+dx,e.y+dy));}
const tiles=[];for(let y=0;y<size;y++)for(let x=0;x<size;x++)tiles.push({x,y,spawn:spawn.has(key(x,y)),exit:y===size-1&&(x===0||x===size-1)});
const chosenSeed=Number.isInteger(seed)?seed:hash(JSON.stringify([district,locationId,grid.h,grid.t,enemies.map(e=>[e.x,e.y,e.sz])]));
const objects=E.generate({tiles,context:{district,locationId},seed:chosenSeed,limit}).map(o=>({...o,...(o.objectId==="barrel"?{contents:hash(chosenSeed+":"+o.instanceId)%3===0?"oil":"goods"}:{}),...(o.objectId==="lantern"?{lit:true}:{}),...(o.objectId==="mirror"?{orientation:"slash"}:{}),...(o.objectId==="rune"?{resonanceReady:true}:{})}));
const terrain={};for(const o of objects){const spec=E.objects[o.objectId];if(o.objectId==="water")terrain[key(o.x,o.y)]="wasser";else if(o.objectId==="barrel"&&o.contents==="oil")terrain[key(o.x,o.y)]="fass";else if(spec.blocksMove)terrain[key(o.x,o.y)]="deckung";}
return {version:1,district,locationId:locationId||null,seed:chosenSeed,tiles,objects,zones:[],terrain};
}
return Object.freeze({build});
});
