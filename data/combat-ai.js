/* Combat 2.0.5: deterministic candidate selection, no host mutations. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"),require("./combat-tactical.js"),require("./combat-element-geometry.js"),require("./combat-interactions.js"),require("./combat-elements.js"));else root.ValcrestCombatAI=factory(root.ValcrestEnvironment,root.ValcrestTactical,root.ValcrestElementGeometry,root.ValcrestInteractions,root.ValcrestElements);})(typeof globalThis!=="undefined"?globalThis:this,function(E,T,G,I,X){
"use strict";
const profiles=Object.freeze({animal:Object.freeze({cover:0.25,range:1,environment:false,risk:3}),soldier:Object.freeze({cover:1.5,range:1,environment:true,risk:3}),archer:Object.freeze({cover:2,range:5,environment:true,risk:2}),mage:Object.freeze({cover:1.25,range:4,environment:true,risk:2}),construct:Object.freeze({cover:0.5,range:1,environment:false,risk:1})});
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const key=p=>p.x+","+p.y;
const live=o=>o.hp!==0&&!["ash","destroyed"].includes(o.state);
const harmful=(s,a)=>G.previewHazards(s,a).reduce((sum,z)=>sum+(z.damage||0)+(z.movementCost||0)*0.5,0);
function tactical(s,a,b,mode){return T.preview({attacker:a,target:b,mode,tiles:s.tiles,objects:[...s.objects,...(s.zones||[]).filter(z=>z.duration>0&&["smoke","steam"].includes(z.type)).map(z=>({...z,objectId:"smoke",height:3}))]});}
function rank({state,actor,targets=[],allies=[],profile="soldier",abilities=[]}){
if(!state||!Array.isArray(state.tiles)||!Array.isArray(state.objects)||!actor||!Number.isInteger(actor.actions)||actor.actions<=0)return [];
const p=Object.hasOwn(profiles,profile)?profiles[profile]:profiles.soldier;
const foes=targets.filter(t=>t.hp>0&&dist(actor,t)>0),friends=[actor,...allies.filter(t=>t.hp>0)];
if(!foes.length)return [];
const candidates=[{type:"wait",score:0}];
const nearest=a=>Math.min(...foes.map(t=>dist(a,t)));
const safety=(s,a)=>foes.reduce((sum,t)=>{const v=tactical(s,t,a,"ranged");return sum+(v.blocked?8:v.attackPenalty||0);},0)/foes.length*p.cover-harmful(s,a)*p.risk;
const base=safety(state,actor);
for(const t of foes){const d=dist(actor,t);if(d<=p.range){const mode=p.range===1?"melee":"ranged",v=tactical(state,actor,t,mode);if(!v.blocked)candidates.push({type:"attack",targetId:t.id,score:8-(v.attackPenalty||0)*0.7+(t.hp<=3?2:0),cover:v.cover});}}
const occupied=new Set([...foes,...friends].map(key));
const walkable=new Map(state.tiles.filter(t=>!t.blocked&&!t.occupied&&!occupied.has(key(t))&&!state.objects.some(o=>live(o)&&key(o)===key(t)&&E.objects[o.objectId]?.blocksMove)).map(t=>[key(t),t]));
const steps=[[1,0],[0,1],[-1,0],[0,-1]];
function routeCost(start){const costs=new Map([[key(start),0]]),queue=[{...start,cost:0}];let visited=0;while(queue.length&&visited++<512){queue.sort((a,b)=>a.cost-b.cost||a.y-b.y||a.x-b.x);const n=queue.shift();if(n.cost!==costs.get(key(n)))continue;if(foes.some(t=>dist(n,t)<=p.range&&!tactical(state,n,t,p.range===1?"melee":"ranged").blocked))return n.cost;for(const [dx,dy] of steps){const tile=walkable.get((n.x+dx)+","+(n.y+dy));if(!tile)continue;const cost=n.cost+1+harmful(state,tile)*p.risk;if(cost<(costs.get(key(tile))??Infinity)){costs.set(key(tile),cost);queue.push({...tile,cost});}}}return Infinity;}
const baseRoute=routeCost(actor);
for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){const a={...actor,x:actor.x+dx,y:actor.y+dy};const tile=state.tiles.find(t=>key(t)===key(a));if(!tile||tile.blocked||tile.occupied||occupied.has(key(a))||state.objects.some(o=>live(o)&&key(o)===key(a)&&E.objects[o.objectId]?.blocksMove))continue;
const nextRoute=routeCost(a);const delta=Number.isFinite(baseRoute)&&Number.isFinite(nextRoute)?Math.max(-2,Math.min(2,baseRoute-nextRoute)):Math.abs(nearest(actor)-p.range)-Math.abs(nearest(a)-p.range);
candidates.push({type:"move",x:a.x,y:a.y,score:delta*2+safety(state,a)-base});}
function benefit(next,events){let value=0;const future=X.tick(next).state, baselineFuture=X.tick(state).state;for(const t of foes)value+=(harmful(future,t)-harmful(baselineFuture,t));for(const a of friends)value-=(harmful(future,a)-harmful(baselineFuture,a))*1.5;for(const t of foes)value+=(harmful(next,t)-harmful(state,t))*2;for(const a of friends)value-=(harmful(next,a)-harmful(state,a))*3;for(const e of events||[])if(e.type==="fallingObject"){for(const t of foes)if(key(t)===key(e))value+=e.damage*2;for(const a of friends)if(key(a)===key(e))value-=e.damage*3;}return value+safety(next,actor)-base;}
if(p.environment){for(const o of state.objects.filter(live)){if(dist(actor,o)!==1)continue;for(const type of ["overturn","push","operate","drop","spill","breakLantern","activateRune","sabotage","extinguish"]){const action={type,targetId:o.instanceId};const r=I.preview(state,actor,action);if(r.ok)candidates.push({type:"interact",action,score:benefit(r.state,r.events)-1});}}
for(const ability of abilities){if(!["fire","water","frost","lightning","arcane","earth"].includes(ability.element)||!Number.isInteger(ability.range)||ability.range<1||!Number.isInteger(ability.cost)||ability.cost<1||ability.cost>actor.actions||!Number.isFinite(ability.power)||ability.power<=0||ability.power>100)continue;
for(const o of state.objects.filter(live)){if(dist(actor,o)>ability.range||dist(actor,o)===0||tactical(state,actor,o,"spell").blocked)continue;try{const action={element:ability.element,x:o.x,y:o.y,power:ability.power};const r=X.apply(state,action);candidates.push({type:"element",abilityId:ability.id,action,score:benefit(r.state,r.events)-ability.cost});}catch{}}}}
return candidates.sort((a,b)=>b.score-a.score||JSON.stringify(a).localeCompare(JSON.stringify(b)));}
return Object.freeze({version:"2.0.5-alpha",profiles,rank,choose:args=>rank(args)[0]||null});
});
