/* Combat 2.0.2 tactical geometry. Pure preview, no host mutations. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestTactical=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
if(!E)throw Error("Environment registry required");
const penalties=[0,2,4,6,0];
const heights={wall:3,pillar:3,tree:3,bookshelf:2.4,statue:2.4,generator:1.8,barricade:1.6,crate:1.1,barrel:1.1,hay:1.1,curtain:2.5,grate:2.5,rock:1.6};
const obscuring=new Set(["curtain","smoke","fog"]);
function valid(p){return p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&(p.elevation===undefined||Number.isFinite(p.elevation));}
function key(p){return p.x+","+p.y;}
// Exact slab intersection of the centre-to-centre ray with each grid square.
// Corner-only contact does not give cover; no diagonal corner-touch phantom walls.
function interval(a,b,x,y){let lo=0,hi=1;for(const axis of ["x","y"]){const d=b[axis]-a[axis],v=axis==="x"?x:y,min=v-.5,max=v+.5;if(!d){if(a[axis]<min||a[axis]>max)return null;continue;}const t1=(min-a[axis])/d,t2=(max-a[axis])/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(hi-lo<=1e-9)return null;}return [lo,hi];}
function preview({attacker,target,objects=[],tiles=[],mode="ranged",visibility=null}={}){
if(!valid(attacker)||!valid(target)||key(attacker)===key(target)||!["ranged","spell","melee","area"].includes(mode))throw Error("Invalid tactical query");
const tileMap=new Map(tiles.map(t=>[key(t),t]));
const ground=p=>p.elevation??tileMap.get(key(p))?.elevation??0;
const start=ground(attacker)+1.5,end=ground(target)+1.5;
let cover=0,concealment=false;const sources=[];
for(const o of objects){if(!valid(o)||key(o)===key(attacker)||key(o)===key(target)||["destroyed","ash"].includes(o.state)||o.hp===0)continue;
const spec=E.objects[o.objectId];if(!spec&&!obscuring.has(o.objectId))continue;
const hit=interval(attacker,target,o.x,o.y);if(!hit)continue;
const h=o.height??heights[o.objectId]??(spec?.cover?0.65:0);
const rayLow=Math.min(start+(end-start)*hit[0],start+(end-start)*hit[1]);
if(ground(o)+h<rayLow-.45)continue;
let level=o.coverOverride??spec?.cover??0;if(o.state==="charred")level=Math.max(0,level-1);
if(level===4&&ground(o)+h<rayLow)level=3;
if(obscuring.has(o.objectId)){concealment=true;sources.push({id:o.instanceId,kind:"concealment"});}
if(level){cover=Math.max(cover,level);sources.push({id:o.instanceId,kind:"cover",level});}
}
for(const t of tiles){if(!t.blocksSight||key(t)===key(attacker)||key(t)===key(target))continue;const hit=interval(attacker,target,t.x,t.y);if(!hit)continue;const low=Math.min(start+(end-start)*hit[0],start+(end-start)*hit[1]);if(ground(t)+(t.height??3)>=low){cover=4;sources.push({id:key(t),kind:"terrain",level:4});}}
const blocked=cover===4;const direct=mode!=="area";
let visibilityPenalty=0;
if(visibility&&["ranged","spell"].includes(mode)){
const distance=Math.max(Math.abs(attacker.x-target.x),Math.abs(attacker.y-target.y));
if(distance>1&&visibility.lighting?.[key(target)]?.dark===true&&visibility.darkvision!==true){visibilityPenalty=2;sources.push({kind:"darkness",id:key(target)});}
if(visibility.weather?.exposed===true&&visibility.weather.weather==="nebel"&&distance>=3){visibilityPenalty=Math.max(visibilityPenalty,distance>=5?4:2);sources.push({kind:"fog",id:"weather"});}
if((visibility.zones||[]).some(z=>z.duration>0&&["smoke","steam"].includes(z.type)&&(key(z)===key(target)||key(z)===key(attacker)||interval(attacker,target,z.x,z.y)))){visibilityPenalty=Math.max(visibilityPenalty,2);sources.push({kind:"concealment",id:"zone"});}
if(visibilityPenalty>0)concealment=true;
}
const penalty=blocked?null:Math.max(penalties[cover],concealment?2:0,visibilityPenalty);
return {mode,cover,concealment,blocked:direct&&blocked,requiresAreaPropagation:!direct,visibilityPenalty,attackPenalty:direct?penalty:null,sources};
}
return Object.freeze({version:"2.0.2-alpha",interval,preview});
});
