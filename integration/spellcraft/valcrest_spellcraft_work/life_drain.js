'use strict';
// Internal shared settlement helper. Only invoked inside the transaction that resolves a hit.
// A percentage of the confirmed original LP loss; no second scaling of the already-scaled damage.
const {ok,int}=require('./modular_transaction');
const units=require('./combatant');
const BLOOD='pair:G-026:blutpakt';
function validProfile(p){return !!(p&&p.kind==='life-drain'&&Object.keys(p).every(k=>['kind','percent'].includes(k))&&int(p.percent,1,100));}
function amount(hpLoss,percent){ok(int(hpLoss,0,1000000)&&int(percent,1,100),'INVALID_DRAIN_AMOUNT');return Math.floor(hpLoss*percent/100);}
function settle(s,result,ctx,percent,eligible,emit){
 ok(result?.ok===true&&!result.replayed&&typeof eligible==='boolean','INVALID_DRAIN_HIT');
 const loss=result.receipt.original?.hpLoss??0;
 const rows=result.events.filter(e=>e.type==='damage.applied'&&e.redirected===false&&e.recipientId===ctx.targetId&&e.sourceId===ctx.sourceId&&e.attackId===ctx.attackId);
 ok(int(loss,0,1000000)&&(!loss||rows.length===1&&rows[0].hpLoss===loss&&rows[0].committed===true),'INVALID_DRAIN_HIT');
 const source=units.get(s,ctx.sourceId),target=units.get(s,ctx.targetId),hitPos=rows[0]?.position;
 const z=require('./nullzone_engine'),t=require('./temporal_engine');
 if(!eligible||!loss||!source||source.hp<=0||t.isStased(s,ctx.sourceId)||z.contains(s,source.position)||z.contains(s,target?.position??hitPos))return {healing:0};
 const n=amount(loss,percent);if(!n||source.hp===source.maxHp)return {healing:0};
 return require('./treatment_engine').applyHeal(s,ctx.sourceId,n,emit,{...ctx,reason:'life-drain'});
}
module.exports={BLOOD,validProfile,amount,settle};
