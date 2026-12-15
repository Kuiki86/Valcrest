'use strict';
const m=require('./modular_transaction'),{ok,int,id}=m;
// Single confirmed target. Host decides form, line of sight, resistance and condition duration.
function cast(p,state,request){
 return m.transact(state,request,'classic',['actorId','spellId','rank','targetId','hostCheck'],(s,r,emit)=>{
  const h=r.hostCheck,t=s.actors[r.targetId];
  ok(id(r.targetId)&&t?.hp>0&&h?.authorized===true&&h.targetId===r.targetId&&h.inRange===true&&h.lineOfSight===true,'INVALID_TARGET');
  const {mana}=m.caster(s,r,{concentration:false});
  const amount=require('./structure_engine').roll(h,p);
  const x=require('./damage_engine').hit(s,{id:r.id,castId:r.id,expectedRevision:s.revision,
   sourceId:r.actorId,targetId:r.targetId,spellId:p.id,damage:amount,element:p.element,
   delivery:'direct',magical:true,canContinue:false,counterSucceeded:false,concentrationChecks:h.concentrationChecks});
  ok(x.ok&&!x.replayed,x.code||'DUPLICATE_HIT');
  Object.assign(s,x.state);
  if(p.condition&&s.actors[r.targetId].hp>0&&x.events.some(e=>e.type==='damage.applied'&&e.recipientId===r.targetId&&e.hpLoss)){
   ok(typeof h.applied==='boolean'&&int(h.duration,1,100),'CONDITION_CONFIRMATION_REQUIRED');
   const y=require('./status_source_engine').apply(s,{id:r.id,expectedRevision:s.revision,targetId:r.targetId,statusId:p.condition,
    source:{sourceKind:'spell',originId:r.id,sourceId:r.actorId,ownerId:r.actorId,castId:r.id,spellId:p.id},
    profile:{duration:h.duration,blocksMovement:p.condition==='stunned'},
    hostCheck:{authorized:true,originConfirmed:true,visible:true,applied:h.applied}});
   ok(y.ok&&!y.replayed,y.code||'DUPLICATE_STATUS');Object.assign(s,y.state);
  }
  emit('fusion.resolved',{targetId:r.targetId,amount});
  return {manaSpent:mana,amount};
 },{cast:true});
}
module.exports={cast};
