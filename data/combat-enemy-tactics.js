/* Conservative host pilot: only locally legal tactical interactions and ranged repositioning. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-ai.js"),require("./combat-interaction-bridge.js"),require("./combat-tactical.js"));else root.ValcrestEnemyTactics=factory(root.ValcrestCombatAI,root.ValcrestInteractionBridge,root.ValcrestTactical);})(typeof globalThis!=="undefined"?globalThis:this,function(A,B,T){
"use strict";
function profile(e){if(["heiler","beschwoerer"].includes(e.role))return "mage";return e.ranged?"archer":"soldier";}
function plan({arena,grid,enemies,enemy,heroHp,legalMove}){
if(!arena||!enemy||enemy.hp<=0||enemy.tier==="boss"||enemy.charging||enemy.summon||(enemy.sz||1)!==1||!Number.isInteger(enemy.x)||!Number.isInteger(enemy.y)||heroHp<=0)return null;
const ctx=B.context(arena,grid,enemies,0),actor={id:enemy.id,x:enemy.x,y:enemy.y,hp:enemy.hp,actions:1,waterCharges:0},target={id:"hero",x:grid.h[0],y:grid.h[1],hp:heroHp};
const allies=enemies.filter(e=>e!==enemy&&e.hp>0&&Number.isInteger(e.x)&&Number.isInteger(e.y));
const state={...ctx.state,objects:ctx.state.objects.filter(o=>!o.hidden&&o.discovered!==false)};
const ranked=A.rank({state,actor,targets:[target],allies,profile:profile(enemy)});
const attack=ranked.find(p=>p.type==="attack")?.score??0;
const best=ranked.find(p=>p.type==="interact"&&p.score>Math.max(3,attack+1)&&p.action.type!=="drop");
if(best){const r=B.execute({...ctx,actor},best.action);if(r.ok)return {type:"interact",action:best.action,score:best.score,state:r.state,events:r.events};}
if(enemy.ranged&&typeof legalMove==="function"){
const objects=[...state.objects,...(state.zones||[]).filter(z=>z.duration>0&&["smoke","steam"].includes(z.type)).map(z=>({...z,objectId:"smoke",height:3}))];
const line=p=>T.preview({attacker:p,target,objects,tiles:state.tiles,mode:"ranged"});
const old=line(actor);if(old.blocked){const move=ranked.find(p=>p.type==="move"&&legalMove(p.x,p.y)&&!line(p).blocked);if(move)return {type:"move",x:move.x,y:move.y};}}
return null;
}
return Object.freeze({plan,profile});
});
