/* Deterministic hazard exposure; host owns HP, resistance and status resolution. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-element-geometry.js"));else root.ValcrestCombatHazards=factory(root.ValcrestElementGeometry);})(typeof globalThis!=="undefined"?globalThis:this,function(G){
"use strict";
const elements={fire:"feuer",electric:"blitz",arcaneDischarge:"arkan",shards:"phys"};
function exposure(arena,cells){const seen=new Map();for(const p of cells||[]){for(const z of G.previewHazards(arena,p)){if(!seen.has(z.type))seen.set(z.type,{...z,element:elements[z.type]||null});}}return [...seen.values()].sort((a,b)=>a.type.localeCompare(b.type));}
function movement(arena,x,y){return exposure(arena,[{x,y}]).reduce((n,z)=>n+(z.movementCost||0),0);}
function sightObjects(arena){return (arena.zones||[]).filter(z=>z.duration>0&&["steam","smoke"].includes(z.type)).map(z=>({x:z.x,y:z.y,objectId:"smoke",instanceId:"zone:"+z.type+":"+z.x+","+z.y,height:3}));}
return Object.freeze({exposure,movement,sightObjects});
});
