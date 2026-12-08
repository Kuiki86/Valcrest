/* Combat 2.0.4: transactional environmental actions, isolated from host. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestInteractions=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const rules=Object.freeze({overturn:{cost:1,ids:["table"]},push:{cost:1,ids:["crate","barrel","cart","bench"]},rotate:{cost:1,ids:["mirror"]},operate:{cost:1,ids:["valve","sluice"]},strike:{cost:1},extinguish:{cost:1},drop:{cost:1,ids:["chandelier"]},spill:{cost:1,ids:["barrel"]},breakLantern:{cost:1,ids:["lantern"]},activateRune:{cost:1,ids:["rune"]},sabotage:{cost:1,ids:["generator"]}});
const key=p=>p.x+","+p.y, distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const live=o=>o.hp!==0&&!["ash","destroyed"].includes(o.state);
function execute(state,actor,action){
const fail=reason=>({ok:false,reason,state,actor,events:[]});
if(!state||!Array.isArray(state.objects)||!Array.isArray(state.tiles)||!actor||!Number.isInteger(actor.x)||!Number.isInteger(actor.y)||!action||!Object.hasOwn(rules,action.type))return fail("invalid");
const rule=rules[action.type],target=state.objects.find(o=>o.instanceId===action.targetId&&live(o));
if(!target)return fail("missingTarget");
if(distance(actor,target)!==1)return fail("outOfReach");
if(!Number.isInteger(actor.actions)||actor.actions<rule.cost)return fail("insufficientActions");
if(rule.ids&&!rule.ids.includes(target.objectId))return fail("unsupported");
const next={...state,objects:state.objects.map(o=>({...o})),zones:(state.zones||[]).map(z=>({...z}))};
const o=next.objects.find(o=>o.instanceId===target.instanceId),events=[];
const emit=(type,extra={})=>events.push({type,instanceId:o.instanceId,x:o.x,y:o.y,...extra});
function zone(type,duration){const z=next.zones.find(z=>key(z)===key(o)&&z.type===type);if(z)z.duration=Math.max(z.duration,duration);else next.zones.push({x:o.x,y:o.y,type,duration});}
switch(action.type){
case "overturn":if(o.state!=="intact"||o.overturned)return fail("alreadyChanged");o.overturned=true;o.coverOverride=2;o.height=1.1;emit("overturned");break;
case "push":{
const dx=o.x-actor.x,dy=o.y-actor.y,p={x:o.x+dx,y:o.y+dy};const tile=state.tiles.find(t=>key(t)===key(p));
if(!tile||!E.canPlace(o.objectId,tile)||next.objects.some(n=>n!==o&&live(n)&&key(n)===key(p))||(state.actors||[]).some(a=>key(a)===key(p)))return fail("blockedDestination");
const before=E.connectivity(state.tiles,state.objects.filter(live));o.x=p.x;o.y=p.y;
if(!E.preservesConnectivity(before,E.connectivity(state.tiles,next.objects.filter(live))))return fail("blockedRoute");
emit("pushed",{from:{x:target.x,y:target.y}});break;}
case "rotate":o.orientation=o.orientation==="backslash"?"slash":"backslash";emit("rotated",{orientation:o.orientation});break;
case "operate":if(o.operated)return fail("alreadyOperated");o.operated=true;zone(o.objectId==="valve"?"steam":"wet",3);emit("operated");break;
case "strike":if(!Number.isFinite(o.hp)||!Number.isInteger(action.damage)||action.damage<1||action.damage>100)return fail("invalidDamage");o.hp=Math.max(0,o.hp-action.damage);if(o.hp===0){o.state="destroyed";zone(E.objects[o.objectId]?.material==="glass"?"shards":"debris",3);}emit("struck",{hp:o.hp,state:o.state});break;
case "drop":o.hp=0;o.state="destroyed";zone("debris",3);emit("fallingObject",{damage:4});break;
case "spill":if(o.contents!=="oil"||o.spilled)return fail("noOil");o.spilled=true;zone("oil",4);emit("oilSpilled");break;
case "breakLantern":if(o.lit!==true)return fail("notLit");o.hp=0;o.state="destroyed";zone("fire",2);emit("lanternBroken");break;
case "activateRune":if(o.activated||!o.resonanceReady)return fail("runeUnavailable");o.activated=true;zone("arcaneDischarge",1);emit("runeActivated");break;
case "sabotage":if(o.disabled)return fail("alreadyChanged");o.disabled=true;o.charge=0;emit("machineDisabled");break;
case "extinguish":if(o.state!=="burning")return fail("notBurning");if(!actor.waterCharges||!Number.isInteger(actor.waterCharges)||actor.waterCharges<1)return fail("requiresWater");o.state="wet";next.zones=next.zones.filter(z=>key(z)!==key(o)||z.type!=="fire");zone("wet",2);emit("extinguished");break;
}
return {ok:true,state:next,actor:{...actor,actions:actor.actions-rule.cost,...(action.type==="extinguish"?{waterCharges:actor.waterCharges-1}:{})},events};
}
return Object.freeze({version:"2.0.4-alpha",execute,preview:execute});
});
