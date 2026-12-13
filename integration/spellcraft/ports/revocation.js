'use strict';
const {hash}=require('./catalog');
const {ok,int,id,transact}=require('../valcrest_spellcraft_work/modular_transaction');
const life=require('../valcrest_spellcraft_work/effect_engine');
const vitality=require('../valcrest_spellcraft_work/vitality_engine');
const status=require('../valcrest_spellcraft_work/creature_ability');
const critical=new Set(['exploit','critical-bug','security']);

function terminate(s,key,requestId){
 return transact(s,{id:requestId,expectedRevision:s.revision,key},'revoke',['key'],(next,q,emit)=>{
  let ended=0,adjusted=0;
  const before=life.list(next);
  for(const instance of before){
   const actor=next.actors[instance.ownerId];
   if(instance.kind==='shield'&&actor?.elementShield?.originKey===key){
    life.end(next,instance,'revoked',emit);ended++;
   }
  }
  for(const [target,rows] of Object.entries(next.creatureStatuses??{})){
   for(const [name,e] of Object.entries(rows)){
    if(e.originKey!==key)continue;
    status.remove(next,target,name,'revoked',emit);ended++;
   }
  }
  for(const e of Object.values(next.vitality??{})){
   if(!e.contributions?.some(p=>p.key===key))continue;
   const others=e.contributions.filter(p=>p.key!==key&&p.remaining>0);
   if(!others.length){vitality.end(next,e,'revoked',emit);ended++;continue;}
   const best=others.reduce((a,b)=>a.rank>=b.rank?a:b);
   const target=next.actors[e.targetId];
   e.contributions=others;e.ownerId=best.ownerId;e.rank=best.rank;
   if(e.link)e.link=best.link;
   e.remaining=Math.max(...others.map(p=>p.remaining));
   e.bonus=vitality.rules(best.rank).bonus;
   e.clampLoss=Math.min(e.clampLoss,e.bonus);
   target.maxHp=e.baseMax+(e.suppressed?0:e.bonus);
   target.hp=Math.min(target.hp,target.maxHp);
   if(e.pool!=null)e.pool=Math.min(e.pool,Math.floor(vitality.bastionBudget(e.baseMax+e.bonus)));
   emit('vitality.refreshed',{effectId:e.id,recipientId:e.targetId,remaining:e.remaining,reason:'revoked'});
   adjusted++;
  }
  for(const [objectId,item] of Object.entries(next.equipment??{})){
   const c=item.corrosion;
   if(!c?.layers?.some(p=>p.key===key)&&!c?.timers?.some(t=>t.key===key))continue;
   const timers=c.timers.filter(t=>t.key!==key&&t.remaining>0);
   const keep=timers.length?c.layers.filter(p=>p.key!==key):[];
   if(!keep.length){delete item.corrosion;ended++;}
   else{
    c.layers=keep;c.level=keep.length;c.timers=timers;c.source=timers.at(-1).source;
    c.remaining=Math.max(...timers.map(t=>t.remaining));adjusted++;
   }
   emit(keep.length?'corrosion.reduced':'corrosion.ended',{objectId,targetId:item.ownerId,
    hidden:!item.visible,reason:'revoked',rank:keep.length});
  }
  if(ended||adjusted)life.visibilityChanges(before,next,emit);
  return {ended,adjusted};
 });
}
// Only the authenticated host can choose the reason. No client-supplied severity.
function apply(save,actorId,q,ctx){
 const order=ctx.revocation,e=save.spellcraft?.experimental?.[q.discoveryId];
 ok(order?.verified===true&&order.actorId===actorId&&order.discoveryId===q.discoveryId&&
  order.epoch===ctx.epoch&&order.requestId===q.requestId&&e?.ownerId===actorId&&
  order.profileId===e.profileId&&order.discoveryRevision===e.discoveryRevision&&
  id(order.reason)&&(critical.has(order.reason)||['routine','stale'].includes(order.reason)),'INVALID_REVOCATION');
 const urgent=critical.has(order.reason);
 ok(!e.revocation||(!e.revocation.critical&&urgent),'ALREADY_REVOKED');
 const result={critical:urgent,ended:0,adjusted:0};
 if(urgent&&save.combat){
  const x=terminate(save.combat,hash([actorId,q.discoveryId]),q.requestId);
  ok(x.ok&&!x.replayed,x.code||'REPEATED_REVOCATION');
  save.combat=x.state;
  result.ended=x.receipt.ended;result.adjusted=x.receipt.adjusted;
 }
 ok(int(save.spellcraft.revision)&&int(save.spellcraft.revision+1),'INVALID_REVISION');
 e.revocation={critical:urgent,epoch:ctx.epoch,reason:order.reason};
 save.spellcraft.revision++;
 return result;
}
module.exports={apply};
