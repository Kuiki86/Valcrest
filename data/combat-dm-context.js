/* Combat 2: compact, arena-local DM context. Engine remains authoritative. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"),require("./combat-interactions.js"),require("./combat-element-geometry.js"));else root.ValcrestCombatContext=factory(root.ValcrestEnvironment,root.ValcrestInteractions,root.ValcrestElementGeometry);})(typeof globalThis!=="undefined"?globalThis:this,function(E,I,G){
"use strict";
const actions=["overturn","push","rotate","operate","drop","spill","breakLantern","activateRune","sabotage","extinguish"];
const live=o=>o.hp!==0&&!["ash","destroyed"].includes(o.state);
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function build(state,actor,{maxObjects=32,maxZones=32}={}){
if(!state||!Array.isArray(state.objects)||!Array.isArray(state.tiles)||!actor||!Number.isInteger(actor.x)||!Number.isInteger(actor.y))throw Error("Invalid combat context");
if(!Number.isInteger(maxObjects)||maxObjects<0||maxObjects>100||!Number.isInteger(maxZones)||maxZones<0||maxZones>100)throw Error("Invalid context limit");
const visible=o=>o.hidden!==true&&o.discovered!==false;
const ordered=state.objects.filter(o=>visible(o)&&E.objects[o.objectId]).sort((a,b)=>dist(actor,a)-dist(actor,b)||String(a.instanceId).localeCompare(String(b.instanceId)));
const zones=(state.zones||[]).filter(z=>z.duration>0&&visible(z)).sort((a,b)=>dist(actor,a)-dist(actor,b)||a.y-b.y||a.x-b.x||a.type.localeCompare(b.type));
return {v:1,r:state.round||0,p:[actor.x,actor.y],ap:actor.actions||0,
o:ordered.slice(0,maxObjects).map(o=>{const d=E.objects[o.objectId],valid=live(o)?actions.filter(type=>I.preview(state,actor,{type,targetId:o.instanceId}).ok):[];return {i:o.instanceId,t:o.objectId,p:[o.x,o.y],s:o.state||"intact",h:o.hp??null,c:live(o)?o.coverOverride??d.cover:0,a:valid};}),
z:zones.slice(0,maxZones).map(z=>({t:z.type,p:[z.x,z.y],r:z.duration})),
h:G.previewHazards({...state,zones},actor),more:[Math.max(0,ordered.length-maxObjects),Math.max(0,zones.length-maxZones)]};
}
function prompt(state,actor,options){return "COMBAT_ENV_V1: "+JSON.stringify(build(state,actor,options))+"\nRead-only arena context. o=objects (i instance, t type, p position, s state, h HP, c cover, a currently valid actions), z=zones (r remaining rounds), h=current hazard preview, more=omitted counts. Narrate or request an offered action by instance ID; engine validates and resolves. Never invent mechanics, damage, hidden objects or successful actions.";}
return Object.freeze({version:"2.0.5-alpha",build,prompt});
});
