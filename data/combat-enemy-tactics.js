/* Conservative host pilot: only locally legal tactical interactions and ranged repositioning. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-ai.js"),require("./combat-interaction-bridge.js"),require("./combat-tactical.js"),require("./combat-lighting.js"));else root.ValcrestEnemyTactics=factory(root.ValcrestCombatAI,root.ValcrestInteractionBridge,root.ValcrestTactical,root.ValcrestCombatLighting);})(typeof globalThis!=="undefined"?globalThis:this,function(A,B,T,L){
"use strict";
function profile(e){if(["heiler","beschwoerer"].includes(e.role))return "mage";return e.ranged?"archer":"soldier";}
function lightPreference(e){return ["dark","light","neutral"].includes(e.lightPreference)?e.lightPreference:e.el==="schatten"?"dark":e.el==="licht"?"light":"neutral";}
function plan({arena,grid,enemies,enemy,heroHp,legalMove,dark=false,perception=null,heroVisible=true}){
if(!arena||!enemy||enemy.hp<=0||enemy.tier==="boss"||enemy.charging||enemy.summon||(enemy.sz||1)!==1||!Number.isInteger(enemy.x)||!Number.isInteger(enemy.y)||heroHp<=0)return null;
const ctx=B.context(arena,grid,enemies,0),actor={id:enemy.id,x:enemy.x,y:enemy.y,hp:enemy.hp,actions:1,waterCharges:0},target={id:"hero",x:grid.h[0],y:grid.h[1],hp:heroHp};
const allies=enemies.filter(e=>e!==enemy&&e.hp>0&&Number.isInteger(e.x)&&Number.isInteger(e.y));
const state={...ctx.state,objects:ctx.state.objects.filter(o=>!o.hidden&&o.discovered!==false)};
const ranked=A.rank({state,actor,targets:[target],allies,profile:profile(enemy)});
const attack=ranked.find(p=>p.type==="attack")?.score??0;
const pref=lightPreference(enemy), lighting=L||(typeof globalThis!=="undefined"?globalThis.ValcrestCombatLighting:null);
const lightActions=new Set(["breakLantern","sabotage"]);
const baseline=pref!=="neutral"&&lighting?lighting.calculate(arena,{dark}):null;
const cell=p=>p.x+","+p.y;
const level=(map,p)=>map[cell(p)]?.level??0;
const adjusted=ranked.map(p=>{
if(p.type!=="interact"||!lightActions.has(p.action.type)||!baseline)return p;
const r=B.execute({...ctx,actor},p.action);if(!r.ok)return p;
const after=lighting.calculate(r.state,{dark});
const sign=pref==="light"?1:-1;
const gain=sign*(level(after,actor)-level(baseline,actor));
const team=allies.reduce((sum,a)=>{const preference=lightPreference(a);return sum+(preference==="neutral"?0:(preference==="light"?1:-1)*(level(after,a)-level(baseline,a)));},0);
return {...p,score:p.score+Math.max(0,gain*8+team*2),lightGain:gain};
}).sort((a,b)=>b.score-a.score);
const best=adjusted.find(p=>p.type==="interact"&&p.score>Math.max(3,attack+1)&&p.action.type!=="drop");
if(best){const r=B.execute({...ctx,actor},best.action);if(r.ok)return {type:"interact",action:best.action,score:best.score,state:r.state,events:r.events};}
if(enemy.ranged&&typeof legalMove==="function"){
const objects=[...state.objects,...(state.zones||[]).filter(z=>z.duration>0&&["smoke","steam"].includes(z.type)).map(z=>({...z,objectId:"smoke",height:3}))];
const line=p=>T.preview({attacker:p,target,objects,tiles:state.tiles,mode:"ranged"});
const old=line(actor);if(old.blocked){const blocked=new Set(ctx.state.objects.filter(o=>o.hp!==0&&!["ash","destroyed"].includes(o.state)&&ctx.state.terrain?.[o.x+","+o.y]&&ctx.state.terrain[o.x+","+o.y]!=="wasser").map(o=>o.x+","+o.y));const walk=new Map(ctx.state.tiles.filter(t=>!t.blocked&&!t.occupied&&!blocked.has(t.x+","+t.y)).map(t=>[t.x+","+t.y,t]));const key=p=>p.x+","+p.y;const queue=[{x:actor.x,y:actor.y,first:null}],seen=new Set([key(actor)]);for(let i=0;i<queue.length;i++){const q=queue[i];if(q.first&&!line(q).blocked)return {type:"move",...q.first};for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const p={x:q.x+dx,y:q.y+dy};if(seen.has(key(p))||!walk.has(key(p))||(!q.first&&!legalMove(p.x,p.y)))continue;seen.add(key(p));queue.push({...p,first:q.first||p});}}}}
if(pref!=="neutral"&&lighting&&typeof legalMove==="function"){
const fields=lighting.calculate(arena,{dark}), key=p=>p.x+","+p.y, current=fields[key(actor)]?.level;
const dist=p=>Math.max(Math.abs(p.x-target.x),Math.abs(p.y-target.y));
const hazards=new Set((arena.zones||[]).filter(z=>z.duration>0&&["fire","electric","arcaneDischarge","shards","ice","oil"].includes(z.type)).map(key));
const objects=[...state.objects,...(state.zones||[]).filter(z=>z.duration>0&&["smoke","steam"].includes(z.type)).map(z=>({...z,objectId:"smoke",height:3}))];
const line=p=>T.preview({attacker:p,target,objects,tiles:state.tiles,mode:"ranged"});
const old=enemy.ranged?line(actor):null;let best=null;
for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
if(!dx&&!dy)continue;const p={x:actor.x+dx,y:actor.y+dy},k=key(p),level=fields[k]?.level;
if(!Number.isFinite(current)||!Number.isFinite(level)||!legalMove(p.x,p.y)||hazards.has(k)||dist(p)>dist(actor)||dist(p)===0)continue;
if(enemy.ranged&&(!old.blocked&&line(p).blocked))continue;
const gain=(level-current)*(pref==="light"?1:-1);
if(gain>=0.25&&(!best||gain>best.gain))best={type:"move",...p,gain,reason:"lighting"};
}
if(best)return best;
}
// Hearing is an optional observation, never a target order. Existing attacks,
// environmental actions and repositioning retain precedence. An unseen hero
// allows the AI to investigate only a legal, non-hazardous adjacent step.
if(!heroVisible&&!enemy.scHeld&&!enemy.scWeb&&!enemy.scRooted&&perception?.kind==='sound'&&enemy.hearing!==false&&perception.strength>0&&Number.isInteger(perception.x)&&Number.isInteger(perception.y)&&attack<=0&&typeof legalMove==='function'){
 const distance=p=>Math.max(Math.abs(p.x-perception.x),Math.abs(p.y-perception.y));
 const hazards=new Set((arena.zones||[]).filter(z=>z.duration>0&&['fire','electric','arcaneDischarge','shards','ice','oil'].includes(z.type)).map(cell));
 const options=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const p={x:actor.x+dx,y:actor.y+dy};if(distance(p)<distance(actor)&&legalMove(p.x,p.y)&&!hazards.has(cell(p)))options.push(p);}
 options.sort((a,b)=>distance(a)-distance(b)||a.y-b.y||a.x-b.x);if(options.length)return {type:'move',...options[0],reason:'sound'};
}
return null;
}
return Object.freeze({plan,profile,lightPreference});
});
