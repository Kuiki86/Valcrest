/* Combat 2.0.3: deterministic environmental effects; pure state transitions. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestElements=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const elements=["fire","water","frost","lightning","wind","earth","light","shadow","arcane"];
const key=o=>o.x+","+o.y;
const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
const alive=o=>!["ash","destroyed"].includes(o.state)&&o.hp!==0;
const material=o=>E.objects[o.objectId]?.material;
const has=(o,tag)=>E.materials[material(o)]?.includes(tag);
function copy(s){return {...s,objects:s.objects.map(o=>({...o})),zones:(s.zones||[]).map(z=>({...z})),round:s.round||0};}
function zone(s,p,type,duration=2){const z=s.zones.find(z=>key(z)===key(p)&&z.type===type);if(z)z.duration=Math.max(z.duration,duration);else s.zones.push({x:p.x,y:p.y,type,duration});}
function damage(o,n){if(o.hp===null||o.hp===undefined)return;o.hp=Math.max(0,o.hp-n);if(o.hp===0)o.state=o.state==="burning"?"ash":"destroyed";}
function apply(input,{element,x,y,power=1,dx=0,dy=0}={},trace){
if(!elements.includes(element)||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||!Number.isFinite(power)||power<=0||power>100)throw Error("Invalid elemental action");
const s=copy(input),events=[],p={x,y};const inArena=t=>t.x>=0&&t.y>=0&&(!Array.isArray(s.tiles)||s.tiles.some(a=>key(a)===key(t)&&!a.blocked));if(!inArena(p))throw Error("Target outside arena");const emit=(type,o,extra={})=>events.push({type,x:o.x,y:o.y,objectId:o.objectId||null,...extra});
// Optional write evidence; the ordinary state and event contract is unchanged.
const loc=(p,type)=>({kind:"zone",type,x:p.x,y:p.y});
const note=w=>{if(typeof trace==="function")trace(w);};
const set=(p,type,duration=2,parents=[])=>{zone(s,p,type,duration);note({kind:"max",location:loc(p,type),duration,parents});};
const clear=(p,types)=>{const removed=s.zones.filter(z=>key(z)===key(p)&&types.includes(z.type));s.zones=s.zones.filter(z=>!removed.includes(z));for(const z of removed)note({kind:"clear",location:loc(z,z.type)});};
const targets=s.objects.filter(o=>key(o)===key(p)&&alive(o)).sort((a,b)=>String(a.instanceId).localeCompare(String(b.instanceId)));
if(element==="water"){const hot=s.zones.some(z=>key(z)===key(p)&&z.type==="fire");clear(p,["fire","electric"]);set(p,"wet");if(hot)set(p,"steam",2,[loc(p,"fire")]);}
if(element==="fire"){const wet=s.zones.some(z=>key(z)===key(p)&&z.type==="wet");const ice=s.zones.some(z=>key(z)===key(p)&&z.type==="ice");if(wet||ice){clear(p,["wet","ice"]);set(p,ice?"wet":"steam",2,[...(wet?[loc(p,"wet")]:[]),...(ice?[loc(p,"ice")]:[])]);emit("thermalReaction",p);return {state:s,events};}if(s.zones.some(z=>key(z)===key(p)&&z.type==="oil")){clear(p,["oil"]);set(p,"fire",4,[loc(p,"oil")]);emit("flare",p,{power:power*2});}}
if(element==="frost"){const wet=s.zones.some(z=>key(z)===key(p)&&z.type==="wet");if(wet){clear(p,["wet"]);set(p,"ice",3,[loc(p,"wet")]);}}
for(const o of targets){const m=material(o),spec=E.objects[o.objectId];
if(element==="fire"){if(m==="water"){set(o,"steam");emit("steam",o);}else if(m==="ice"){o.state="destroyed";set(o,"wet");emit("melt",o);}else if(o.state==="wet"||o.state==="frozen"){o.state="intact";set(o,"steam");emit("thermalReaction",o);}else if(has(o,"flammable")){o.state="burning";set(o,"fire",3);emit("ignite",o);if(m==="oil"){o.state="destroyed";set(o,"fire",4);emit("flare",o,{power:power*2});}}else if(m==="metal"){o.state="heated";emit("heat",o);}}
if(element==="water"){if(o.state==="burning"){o.state="wet";set(o,"steam");emit("extinguish",o);}else if(o.state!=="frozen")o.state="wet";}
if(element==="frost"&&(m==="water"||o.state==="wet")){o.state="frozen";if(m==="water")set(o,"ice",3);emit("freeze",o);}
if(element==="light"&&spec?.resonance==="light"){emit(o.objectId==="mirror"?"reflect":"refract",o,{power:power,branches:o.objectId==="mirror"?1:2});}
if((element==="light"||element==="shadow")&&spec?.resonance==="shadow"){emit(element==="light"?"absorb":"amplify",o,{power:element==="light"?0:power*1.25});}
if(element==="arcane"&&has(o,"chargeable")&&!o.disabled){o.charge=(o.charge||0)+power;if(o.charge>=3){o.charge=0;o.state="overloaded";set(o,"arcaneDischarge",1);emit("overload",o);}else emit("charge",o,{charge:o.charge});}
}
if(element==="lightning"){
const conductive=new Map(), barriers=new Set(s.objects.filter(o=>alive(o)&&E.objects[o.objectId]?.cover===4).map(key));
const ice=new Set(s.zones.filter(z=>z.type==="ice"&&z.duration>0).map(key));
const pass=t=>inArena(t)&&!barriers.has(key(t))&&!ice.has(key(t))&&(!Array.isArray(s.tiles)||!s.tiles.some(a=>key(a)===key(t)&&a.blocksSight));
for(const o of s.objects.filter(alive))if(o.state!=="frozen"&&pass(o)&&(has(o,"conductive")||o.state==="wet"))conductive.set(key(o),o);
for(const z of s.zones)if(z.type==="wet"&&z.duration>0&&pass(z))conductive.set(key(z),z);
const thunder=s.weather?.exposed&&s.weather.weather==="gewitter";
if(conductive.has(key(p))){const q=[p],seen=new Set([key(p)]);for(let i=0;i<q.length;i++){const t=q[i];zone(s,t,"electric",thunder?2:1);emit("conduct",t,{power:power*(thunder?1.25:1)});for(const [k,n] of conductive)if(!seen.has(k)&&near(t,n)){seen.add(k);q.push(n);}}if(typeof trace==="function"){const parents=q.filter(t=>s.zones.some(z=>z.type==="wet"&&z.duration>0&&key(z)===key(t))).map(t=>loc(t,"wet"));for(const t of q)note({kind:"max",location:loc(t,"electric"),duration:thunder?2:1,parents});}}
}
if(element==="wind"){if(!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)throw Error("Wind direction required");const moving=s.zones.filter(z=>key(z)===key(p)&&["steam","smoke"].includes(z.type));for(const z of moving){const to={x:z.x+dx,y:z.y+dy};if(!inArena(to))continue;s.zones=s.zones.filter(a=>a!==z);zone(s,to,z.type,z.duration);note({kind:"move",from:loc(z,z.type),location:loc(to,z.type)});emit("disperse",to);}const to={x:x+dx,y:y+dy};if(inArena(to)&&s.zones.some(z=>key(z)===key(p)&&z.type==="fire")&&!s.zones.some(z=>key(z)===key(to)&&["wet","ice"].includes(z.type))){for(const o of s.objects.filter(o=>key(o)===key(to)&&alive(o)&&o.state==="intact"&&has(o,"flammable"))){o.state="burning";set(o,"fire",3,[loc(p,"fire")]);emit("windIgnite",o);}}}
if(element==="earth"&&Array.isArray(s.tiles)){const tile=s.tiles.find(t=>key(t)===key(p));if(tile&&!tile.spawn&&!tile.exit&&!tile.road&&!tile.occupied&&!targets.length){const wall=E.instantiate("rock",x,y,"earth:"+key(p));wall.hp=6;wall.temporary=true;wall.duration=3;if(E.preservesConnectivity(E.connectivity(s.tiles,s.objects.filter(alive)),E.connectivity(s.tiles,[...s.objects.filter(alive),wall]))){s.objects.push(wall);note({kind:"create",location:{kind:"object",id:wall.instanceId},duration:wall.duration});emit("earthWall",wall);}}}
return {state:s,events};
}
function tick(input){const s=copy(input),events=[];
const heat=s.weather?.exposed&&s.weather.weather==="hitze";
if(heat){
 const thawed=new Set();
 for(const o of s.objects.filter(alive)){
  if(o.state==="frozen"){o.state=material(o)==="water"?"intact":"wet";thawed.add(key(o));events.push({type:"melt",objectId:o.objectId,x:o.x,y:o.y});}
  else if(material(o)==="ice"){o.state="destroyed";thawed.add(key(o));events.push({type:"melt",objectId:o.objectId,x:o.x,y:o.y});}
  else if(o.state==="wet"){o.state="intact";events.push({type:"dry",objectId:o.objectId,x:o.x,y:o.y});}
 }
 for(const z of s.zones)if(z.type==="ice"&&z.duration>0)thawed.add(key(z));
 s.zones=s.zones.filter(z=>z.type!=="ice").map(z=>z.type==="wet"||z.type==="steam"?{...z,duration:z.duration-1}:z);
 for(const k of thawed){const [x,y]=k.split(",").map(Number);zone(s,{x,y},"wet",3);}
}
const burning=s.objects.filter(o=>alive(o)&&o.state==="burning");s.zones=s.zones.map(z=>({...z,duration:z.duration-1})).filter(z=>z.duration>0);const ignite=new Set();
const tiles=Array.isArray(s.tiles)?new Map(s.tiles.map(t=>[key(t),t])):null;
const barriers=new Set(s.objects.filter(o=>alive(o)&&E.objects[o.objectId]?.cover===4).map(key));
const wet=new Set((heat?s.zones:(input.zones||[])).filter(z=>z.duration>0&&["wet","ice"].includes(z.type)).map(key));
const canSpread=p=>!wet.has(key(p))&&!barriers.has(key(p))&&(!tiles||(tiles.has(key(p))&&!tiles.get(key(p)).blocked&&!tiles.get(key(p)).blocksSight));
const storm=s.weather?.exposed&&s.weather.weather==="sturm";
if(storm){
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]],seed=Number.isInteger(s.seed)?s.seed:0;
 const [dx,dy]=dirs[((seed%4)+4)%4];
 const sources=[...burning,...(input.zones||[]).filter(z=>z.type==="fire"&&z.duration>0)];
 for(const p of sources){const mid={x:p.x+dx,y:p.y+dy},end={x:p.x+2*dx,y:p.y+2*dy};
 if(!canSpread(mid))continue;
 for(const n of s.objects)if(alive(n)&&n.state==="intact"&&has(n,"flammable")&&canSpread(n)&&(key(n)===key(mid)||key(n)===key(end)))ignite.add(n);
 }
}
for(const o of burning){damage(o,(has(o,"fastBurn")?2:1)+(heat?1:0));events.push({type:"burnTick",objectId:o.objectId,x:o.x,y:o.y,state:o.state});zone(s,o,"smoke",2);if(alive(o))zone(s,o,"fire",2);for(const n of s.objects)if(alive(n)&&n.state==="intact"&&has(n,"flammable")&&near(o,n)&&canSpread(n))ignite.add(n);}
for(const n of ignite){n.state="burning";zone(s,n,"fire",3);events.push({type:"spread",objectId:n.objectId,x:n.x,y:n.y});}s.objects=s.objects.map(o=>o.temporary?{...o,duration:o.duration-1}:o).filter(o=>!o.temporary||o.duration>0);s.round++;return {state:s,events};}
return Object.freeze({version:"2.0.3-alpha",elements,apply,tick});
});
