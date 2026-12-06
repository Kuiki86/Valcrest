/* Host environmental reaction adapter. No character damage or random rolls. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"),require("./combat-elements.js"));else root.ValcrestReactionBridge=factory(root.ValcrestEnvironment,root.ValcrestElements);})(typeof globalThis!=="undefined"?globalThis:this,function(E,X){
"use strict";
const map=Object.freeze({feuer:"fire",frost:"frost",blitz:"lightning",erde:"earth",wind:"wind",licht:"light",schatten:"shadow",arkan:"arcane",wasser:"water"});
function sync(arena){const terrain={};for(const o of arena.objects){if(o.hp===0||["destroyed","ash"].includes(o.state))continue;const d=E.objects[o.objectId];if(o.objectId==="water"&&o.state!=="frozen")terrain[o.x+","+o.y]="wasser";else if(o.objectId==="barrel"&&o.contents==="oil")terrain[o.x+","+o.y]="fass";else if(d?.blocksMove)terrain[o.x+","+o.y]="deckung";}return {...arena,terrain};}
function react(arena,{element,cells,origin,occupied=[]}){
const el=map[element];if(!arena||!el||!Array.isArray(cells))return {arena,events:[]};
let state={...arena,tiles:arena.tiles.map(t=>({...t,occupied:occupied.some(p=>p.x===t.x&&p.y===t.y)}))};const events=[],seen=new Set();
for(const p of cells){const k=p.x+","+p.y;if(seen.has(k)||!state.tiles.some(t=>t.x===p.x&&t.y===p.y&&!t.blocked))continue;seen.add(k);
const dx=p.x-(origin?.x??p.x),dy=p.y-(origin?.y??p.y);const direction=Math.abs(dx)>=Math.abs(dy)?{dx:Math.sign(dx),dy:0}:{dx:0,dy:Math.sign(dy)};if(el==="wind"&&!direction.dx&&!direction.dy)continue;
const r=X.apply(state,{element:el,x:p.x,y:p.y,...direction});state=r.state;events.push(...r.events);}
return {arena:sync({...state,tiles:arena.tiles}),events};
}
function tick(arena){if(!arena)return {arena,events:[]};const r=X.tick(arena);return {arena:sync(r.state),events:r.events};}
return Object.freeze({react,tick,sync});
});
