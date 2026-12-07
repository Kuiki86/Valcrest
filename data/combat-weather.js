/* Arena weather derives from the existing world weather; no independent rolls. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestCombatWeather=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const outdoors=new Set(["garden","forest","farm","market","street","cemetery","gallows"]);
const indoors=new Set(["stable","throne","chapel","tavern","cave","sewer","workshop","bath","library","laboratory","mirrorHall","warehouse","crematorium","morgue","crystalMine","machineHall"]);
const known=new Set(["klar","bewoelkt","regen","gewitter","nebel","schnee","hitze","sturm"]);
function select({district,locationId,weather}={}){const p=E.overrides[locationId];const exposed=district!=="tiefe"&&(outdoors.has(p)||(!p&&district==="hain"));return {exposed,weather:exposed&&known.has(weather)?weather:null};}
function apply(arena,weather){if(!arena||!weather?.exposed||!["regen","gewitter","schnee"].includes(weather.weather))return arena;
const s={...arena,objects:arena.objects.map(o=>({...o})),zones:(arena.zones||[]).map(z=>({...z}))};const snow=weather.weather==="schnee";const key=o=>o.x+","+o.y;for(const o of s.objects){if(o.hp===0||["destroyed","ash"].includes(o.state))continue;if(!snow&&o.state==="burning"){o.state="wet";s.zones=s.zones.filter(z=>key(z)!==key(o)||z.type!=="fire");}if(!snow&&o.state==="intact"&&E.materials[E.objects[o.objectId]?.material]?.includes("flammable"))o.state="wet";}
// Snow freezes existing water only; ordinary ground remains traversable.
if(snow){for(const o of s.objects){if(o.hp===0||["destroyed","ash"].includes(o.state))continue;if(E.objects[o.objectId]?.material!=="water")continue;o.state="frozen";const ice=s.zones.find(z=>key(z)===key(o)&&z.type==="ice");if(ice)ice.duration=Math.max(ice.duration,2);else s.zones.push({x:o.x,y:o.y,type:"ice",duration:2});}}
return s;}
return Object.freeze({select,apply});
});
