'use strict';
// Trusted host input only. Figures beyond the base roll are local balancing proposals.
const m=require('./modular_transaction'), bodies=require('./corpse_registry'), units=require('./combatant');
const statuses=require('./creature_ability'), zones=require('./nullzone_engine');
const {ok,id,int,dist}=m,SPELL='leichenexplosion';
const pending=new WeakMap();
function resolving(s,r){
 return pending.get(s)===r.id&&r.delivery==='area'&&r.spellId===SPELL;
}
function rules(rank){
 ok(int(rank,1,5),'INVALID_RANK');
 return {count:Math.ceil(rank/2),bonus:rank,radius:Math.ceil(rank/2),range:rank+3};
}
function targets(s,center,radius,owner){
 return units.entries(s).filter(([,a])=>a.hp>0&&dist(center,a.position)<=radius&&
   !zones.contains(s,a.position)&&!s.arena.protected.some(p=>dist(a.position,p)===0))
   .map(([key])=>key).sort((a,b)=>Number(a===owner)-Number(b===owner)||(a<b?-1:a>b?1:0));
}
function inflict(s,q,key,check,emit){
 const src={sourceKind:'spell',spellId:SPELL,sourceId:q.actorId,ownerId:q.actorId,originId:q.id,castId:q.id};
 for(const statusId of ['poisoned','diseased']){
  const decision=check[statusId];
  ok(['apply','resist','immune'].includes(decision),'STATUS_DECISION_REQUIRED');
  require('./status_source_engine').reserve(s,q.id,key,statusId);
  const immune=require('./companion_essence').immune(s,key,statusId)||
   (statusId==='diseased'&&require('./infection_engine').immune(s,key,check.kind));
  if(immune||decision!=='apply'){
   emit('status.hostResisted',{...src,targetId:key,status:statusId,reason:immune||decision==='immune'?'immune':'resisted'});
   continue;
  }
  // Existing effects keep their source, periodic profile and duration.
  if(s.creatureStatuses?.[key]?.[statusId])continue;
  const entry={...src,statusId,...(!check.visible?{hidden:true}:{}),remaining:2,blocksMovement:false};
  if(statusId==='poisoned')entry.periodic={amount:1,element:'natur'};
  statuses.store(s,key,entry,emit);
 }
}
function resolve(s,q,key,check,index,amount,emit){
 const target=units.get(s,key);
 if(!target?.hp)return 0; // Earlier hits may end a summon.
 const send=(type,detail)=>emit(type,check.visible?detail:{...detail,hidden:true});
 if(!check.exposed)return 0;
 const attack={id:q.id+'.'+index,expectedRevision:s.revision,sourceId:q.actorId,targetId:key,castId:q.id,
  spellId:SPELL,damage:amount,element:'schatten',delivery:'area',magical:true,canContinue:false,counterSucceeded:false,
  concentrationChecks:check.concentrationChecks,shieldConfirmation:check.shieldConfirmation};
 pending.set(s,attack.id);
 let result;
 try{result=require('./damage_engine').hit(s,attack);}finally{pending.delete(s);}
 ok(result.ok&&!result.replayed,result.code??'NESTED_DAMAGE_REPLAY');
 for(const [k,v] of Object.entries(result.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=v;
 send('attack.resolved',{attackId:attack.id,targetId:key,sourceId:q.actorId,damage:amount,delivery:'area',element:attack.element});
 for(const {id,type,committed,...detail} of result.events){
  if(type==='visual'&&!check.visible)continue;
  send(type,detail);
 }
 const loss=result.receipt.original?.hpLoss??0;
 if(loss>0&&units.get(s,key)?.hp>0)inflict(s,q,key,check,send);
 return loss;
}
function cast(state,r){
 return m.transact(state,r,'corpse-burst',['actorId','spellId','rank','corpseId','hostCheck'],(s,q,emit)=>{
  const h=q.hostCheck,rule=rules(q.rank);
  ok(q.spellId===SPELL&&id(q.actorId)&&Object.hasOwn(s.actors,q.actorId)&&
   h?.authorized===true&&h.bodyPresent===true&&h.visible===true&&h.lineOfSight===true&&
   h.eligible===true&&h.lootResolved===true,'BURST_HOST_REQUIRED');
  const center=bodies.burstBody(s,q.corpseId);
  ok(dist(s.actors[q.actorId].position,center)<=rule.range,'BURST_RANGE');
  ok(Array.isArray(h.dice)&&h.dice.length===rule.count&&Array.from(h.dice).every(n=>int(n,1,8)),'INVALID_BURST_ROLL');
  const keys=targets(s,center,rule.radius,q.actorId),checks=h.targets;
  ok(checks&&typeof checks==='object'&&!Array.isArray(checks)&&Object.keys(checks).length===keys.length&&
   keys.every(k=>Object.hasOwn(checks,k)&&checks[k]?.authorized===true&&typeof checks[k].exposed==='boolean'&&
    typeof checks[k].visible==='boolean'&&['living','undead','construct','hextech','other'].includes(checks[k].kind)),'BURST_TARGET_MISMATCH');
  const {a,mana}=m.caster(s,q,{core:true,concentration:false});
  const amount=h.dice.reduce((n,x)=>n+x,rule.bonus);
  m.visual(emit,SPELL,'cast',[a.position]);
  bodies.burstBody(s,q.corpseId,true);
  emit('corpse.consumed',{reason:SPELL});
  m.visual(emit,SPELL,'impact',[center]);
  let totalHpLoss=0;
  keys.forEach((key,i)=>{totalHpLoss+=resolve(s,q,key,checks[key],i,amount,emit);});
  return {manaSpent:mana,totalHpLoss};
 },{cast:true});
}
module.exports={SPELL,rules,targets,cast,resolving};
