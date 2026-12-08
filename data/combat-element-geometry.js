/* Bounded elemental geometry and hazard preview. No host side effects. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestElementGeometry=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const key=p=>p.x+","+p.y;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const live=o=>o.hp!==0&&!["ash","destroyed"].includes(o.state);
function traceLight({tiles,objects=[],origin,direction,power=1,range=12,maxSegments=64}){
if(!Array.isArray(tiles)||!origin||!Number.isInteger(origin.x)||!Number.isInteger(origin.y)||!Number.isInteger(direction)||direction<0||direction>3||!Number.isFinite(power)||power<=0||!Number.isInteger(range)||range<1||range>100||!Number.isInteger(maxSegments)||maxSegments<1||maxSegments>256)throw Error("Invalid light trace");
const map=new Map(tiles.map(t=>[key(t),t])), byCell=new Map();
for(const o of objects.filter(live)){const k=key(o);if(!byCell.has(k))byCell.set(k,[]);byCell.get(k).push(o);}
for(const arr of byCell.values())arr.sort((a,b)=>String(a.instanceId).localeCompare(String(b.instanceId)));
if(!map.has(key(origin)))throw Error("Origin outside arena");
const queue=[{x:origin.x,y:origin.y,direction,power,remaining:range}],segments=[],events=[];
let capped=false;
while(queue.length&&segments.length<maxSegments){const ray=queue.shift(),[dx,dy]=dirs[ray.direction],p={x:ray.x+dx,y:ray.y+dy},tile=map.get(key(p));if(!tile)continue;
const segment={from:{x:ray.x,y:ray.y},to:p,power:ray.power,direction:ray.direction};segments.push(segment);
const os=byCell.get(key(p))||[];if(tile.blocksSight||os.some(o=>E.objects[o.objectId]?.cover===4)){events.push({type:"blocked",...p});continue;}
if(os.some(o=>o.objectId==="shadowCrystal")){events.push({type:"absorbed",...p});continue;}
if(ray.remaining<=1)continue;
const remaining=ray.remaining-1,mirror=os.find(o=>o.objectId==="mirror"),crystal=os.find(o=>o.objectId==="lightCrystal");
if(mirror){const orientation=mirror.orientation==="backslash"?"backslash":"slash";const next=(orientation==="slash"?[3,2,1,0]:[1,0,3,2])[ray.direction];queue.push({...p,direction:next,power:ray.power,remaining});events.push({type:"reflected",...p,direction:next});}
else if(crystal){for(const turn of [1,3])queue.push({...p,direction:(ray.direction+turn)%4,power:ray.power/2,remaining});events.push({type:"refracted",...p});}
else queue.push({...p,direction:ray.direction,power:ray.power,remaining});
}
capped=queue.length>0;return {segments,events,capped};
}
const hazards=Object.freeze({fire:{damage:2,status:"burning"},electric:{damage:2,status:"shocked"},arcaneDischarge:{damage:3},ice:{movementCost:1,status:"slippery"},wet:{status:"wet"},oil:{movementCost:1,status:"slippery"},shards:{damage:1,movementCost:1},debris:{movementCost:1},smoke:{concealment:true},steam:{concealment:true}});
function previewHazards(state,actor){const effects=[];for(const z of state.zones||[]){if(z.duration>0&&key(z)===key(actor)&&Object.hasOwn(hazards,z.type))effects.push({type:z.type,...hazards[z.type]});}return effects.sort((a,b)=>a.type.localeCompare(b.type));}
return Object.freeze({version:"2.0.3-alpha",traceLight,previewHazards});
});
