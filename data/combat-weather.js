/* Arena weather derives from the existing world weather; no independent rolls. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatWeather=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const outdoors=new Set(["garden","forest","farm","market","street","cemetery","gallows"]);
const indoors=new Set(["stable","throne","chapel","tavern","cave","sewer","workshop","bath","library","laboratory","mirrorHall","warehouse","crematorium","morgue","crystalMine","machineHall"]);
const known=new Set(["klar","bewoelkt","regen","gewitter","nebel","schnee","hitze","sturm"]);
function select({district,locationId,weather}={}){const p=E.overrides[locationId];const exposed=district!=="tiefe"&&(outdoors.has(p)||(!p&&district==="hain"));return {exposed,weather:exposed&&known.has(weather)?weather:null};}
function apply(arena,weather){if(!arena||!weather?.exposed||!["regen","gewitter","schnee"].includes(weather.weather))return arena;
const s={...arena,objects:arena.objects.map(o=>({...o})),zones:(arena.zones||[]).map(z=>({...z}))};const snow=weather.weather==="schnee";const key=o=>o.x+","+o.y;for(const o of s.objects){if(o.hp===0||["destroyed","ash"].includes(o.state))continue;if(!snow&&o.state==="burning"){o.state="wet";s.zones=s.zones.filter(z=>key(z)!==key(o)||z.type!=="fire");}if(!snow&&o.state==="intact"&&E.materials[E.objects[o.objectId]?.material]?.includes("flammable"))o.state="wet";}
// Thunderstorm runoff wets open cells adjacent to existing water, not the entire arena.
if(weather.weather==="gewitter"&&Array.isArray(s.tiles)){
 const barriers=new Set(s.objects.filter(o=>o.hp!==0&&!["destroyed","ash"].includes(o.state)&&E.objects[o.objectId]?.cover===4).map(key));
 const ice=new Set(s.zones.filter(z=>z.type==="ice"&&z.duration>0).map(key));
 const water=s.objects.filter(o=>o.hp!==0&&!["destroyed","ash","frozen"].includes(o.state)&&E.objects[o.objectId]?.material==="water");
 for(const t of s.tiles){if(t.blocked||t.blocksSight||barriers.has(key(t))||ice.has(key(t))||!water.some(o=>Math.abs(o.x-t.x)+Math.abs(o.y-t.y)<=1))continue;
 const z=s.zones.find(z=>z.type==="wet"&&key(z)===key(t));if(z)z.duration=Math.max(z.duration,2);else s.zones.push({x:t.x,y:t.y,type:"wet",duration:2});
 }
}
// Snow freezes existing water only; ordinary ground remains traversable.
if(snow){for(const o of s.objects){if(o.hp===0||["destroyed","ash"].includes(o.state))continue;if(E.objects[o.objectId]?.material!=="water")continue;o.state="frozen";const ice=s.zones.find(z=>key(z)===key(o)&&z.type==="ice");if(ice)ice.duration=Math.max(ice.duration,2);else s.zones.push({x:o.x,y:o.y,type:"ice",duration:2});}}
return s;}
// Wind is applied once per round, separately from idempotent weather preparation.
function windDirection(arena){const dirs=[[1,0],[0,1],[-1,0],[0,-1]];const seed=Number.isInteger(arena?.seed)?arena.seed:0;const [dx,dy]=dirs[((seed%4)+4)%4];return {dx,dy};}
function drift(arena,weather){
if(!arena||!weather?.exposed||weather.weather!=="sturm"||!Array.isArray(arena.tiles)||!Array.isArray(arena.zones))return arena;
const round=arena.round||0;if(arena.weatherDriftRound===round)return arena;
const {dx,dy}=windDirection(arena),key=p=>p.x+","+p.y;
const tiles=new Map(arena.tiles.map(t=>[key(t),t]));
const barriers=new Set((arena.objects||[]).filter(o=>o.hp!==0&&!["ash","destroyed"].includes(o.state)&&E.objects[o.objectId]?.cover===4).map(key));
const merged=new Map();
for(const z of arena.zones){
let next={...z};
if(z.duration>0&&["smoke","steam"].includes(z.type)){
const p={x:z.x+dx,y:z.y+dy},tile=tiles.get(key(p));
if(tile&&!tile.blocked&&!tile.blocksSight&&!barriers.has(key(p)))next={...next,...p};
}
const k=next.type+":"+key(next),prior=merged.get(k);
if(!prior||prior.duration<next.duration)merged.set(k,next);
}
return {...arena,zones:[...merged.values()],weatherDriftRound:round};
}
return Object.freeze({select,apply,windDirection,drift});
});
