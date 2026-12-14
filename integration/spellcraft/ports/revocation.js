'use strict';
const {hash}=require('./catalog');
const {ok,int,id,transact}=require('../valcrest_spellcraft_work/modular_transaction');
const life=require('../valcrest_spellcraft_work/effect_engine');
const vitality=require('../valcrest_spellcraft_work/vitality_engine');
const status=require('../valcrest_spellcraft_work/creature_ability');
const equipment=require('../valcrest_spellcraft_work/equipment_engine');
const modes=['combat','suspendedCombat'];
function originKey({ownerId,discoveryId,profileId,discoveryRevision}){
 return hash([ownerId,discoveryId,profileId,discoveryRevision]);
}
// Project the authoritative engine stores. No private metadata goes into public events.
function inventory(save,{ownerId,discoveryId,profileId,discoveryRevision}){
 const provenance={ownerId,discoveryId,profileId,discoveryRevision};
 const key=originKey(provenance),legacy=hash([ownerId,discoveryId]),rows=[];
 for(const slot of modes){
  const s=save[slot];if(!s)continue;
  function add(tag,engineId,instance,remaining){
   ok(tag!==legacy,'LEGACY_PROVENANCE_REVIEW');
   if(tag===key)rows.push({...provenance,origin:'experimental',active:true,bounded:int(remaining,1),
    instanceId:hash([slot,key,engineId,instance]),engineId,terminationOperationId:engineId+'.end'});
  }
  for(const [store,kind] of [[s.nullzones,'nullzone'],[s.effects,'barrier'],[s.impulseFields,'impulseField']]){
   for(const e of Object.values(store??{})){
    if(e.originKey===key)ok(e.ownerId===ownerId,'CONTROL_ORIGIN_OWNER_MISMATCH');
    add(e.originKey,kind,e.id,e.remaining);
   }
  }
  for(const e of Object.values(s.opticalFields??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'OPTICAL_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'opticalField',e.id,e.remaining);
  }
  for(const [actor,a] of Object.entries(s.actors)){
   if(a.elementShield)add(a.elementShield.originKey,'shield',[actor,a.elementShield.id],a.elementShield.remaining);
   if(a.animalSpeech){
    if(a.animalSpeech.originKey===key)ok(actor===ownerId,'SPEECH_ORIGIN_OWNER_MISMATCH');
    add(a.animalSpeech.originKey,'animalSpeech',[actor,a.animalSpeech.castId],a.animalSpeech.endsAt-a.animalSpeechMinute);
   }
   if(a.reaction){
    if(a.reaction.originKey===key)ok(actor===ownerId,'REACTION_ORIGIN_OWNER_MISMATCH');
    add(a.reaction.originKey,'reaction',[actor,a.reaction.id],1);
   }
  }
  for(const [store,kind] of [[s.temporal?.active,'stasis'],[s.gravityFields,'gravityField'],[s.magneticFields,'magneticField']]){
   for(const e of Object.values(store??{})){
    if(e.originKey===key)ok(e.ownerId===ownerId,'FIELD_ORIGIN_OWNER_MISMATCH');
    add(e.originKey,kind,e.id,e.remaining);
   }
  }
  for(const e of Object.values(s.fusionAuras??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'AURA_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'fusionAura',e.id,e.remaining);
  }
  for(const e of Object.values(s.illusions??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'ILLUSION_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'illusion',e.id,e.remaining);
  }
  for(const e of Object.values(s.signalFusions??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'SIGNAL_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'signalFusion',e.id,e.remaining);
  }
  for(const e of Object.values(s.perceptionEffects??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'PERCEPTION_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'perception',e.id,e.remaining);
  }
  for(const e of Object.values(s.silenceFields??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'ACOUSTIC_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'silenceField',e.id,e.remaining);
  }
  for(const [target,e] of Object.entries(s.acousticStatuses??{})){
   if(e.originKey===key)ok(e.sourceId===ownerId,'ACOUSTIC_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'acousticStatus',[target,e.castId],e.remaining);
  }
  for(const [store,kind] of [['wardRunes','ward'],['sealRunes','seal']]){
   for(const e of Object.values(s[store]??{})){
    if(e.originKey===key)ok(e.ownerId===ownerId,'RUNE_ORIGIN_OWNER_MISMATCH');
    add(e.originKey,kind,e.id,undefined);
   }
  }
  for(const [store,kind] of [['transformations','transformation'],['controlledConstructs','controlledConstruct'],['astral','astral'],['imperatives','imperative']]){
   for(const e of Object.values(s[store]??{})){
    if(['astral','imperative'].includes(kind)&&e.originKey===key)ok(e.ownerId===ownerId,'EFFECT_ORIGIN_OWNER_MISMATCH');
    add(e.originKey,kind,e.id,kind==='imperative'?1:e.remaining);
   }
  }
  for(const c of Object.values(s.corpses??{}))for(const [field,kind] of [['claim','corpseClaim'],['consecration','corpseConsecration']]){
   const e=c[field];if(!e)continue;
   if(e.originKey===key)ok(e.ownerId===ownerId,'CORPSE_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,kind,[c.id,e.id],undefined);
  }
  for(const o of Object.values(s.structures??{})){
   if(o.preservation)add(o.preservation.originKey,'preservation',o.id,o.preservation.remaining);
   if(o.decayRune)add(o.decayRune.originKey,'decayRune',o.id,1);
  }
  for(const e of Object.values(s.strengthening??{})){
   if(e.originKey===key)ok(e.ownerId===ownerId,'STRENGTHENING_ORIGIN_OWNER_MISMATCH');
   add(e.originKey,'strengthening',[e.targetId,e.id],e.remaining);
  }
  for(const g of Object.values(s.summons??{})){if(g.originKey===key)ok(g.ownerId===ownerId,'SUMMON_ORIGIN_OWNER_MISMATCH');add(g.originKey,'summon',g.id,g.remaining);}
  for(const [target,statuses] of Object.entries(s.creatureStatuses??{}))
   for(const e of Object.values(statuses)){if(e.originKey===key)ok(e.ownerId===ownerId,'STATUS_ORIGIN_OWNER_MISMATCH');add(e.originKey,'status',[target,e.statusId,e.castId],e.remaining);}
  for(const e of Object.values(s.vitality??{}))
   for(const part of e.contributions??[]){
    if(part.key===key)ok(part.ownerId===ownerId,'VITALITY_ORIGIN_OWNER_MISMATCH');
    add(part.key,'vitality',[e.id,e.targetId,part.ownerId],part.remaining||e.remaining);
   }
  for(const [item,a] of Object.entries(s.equipment??{})){
   const c=a.corrosion;if(!c)continue;
   const tags=new Set([...(c.layers??[]),...(c.timers??[])].map(v=>v.key));
   for(const tag of tags)add(tag,'corrosion',item,c.remaining);
  }
 }
 return rows;
}

function terminate(s,key,requestId){
 return transact(s,{id:requestId,expectedRevision:s.revision,key},'revoke',['key'],(next,q,emit)=>{
  let ended=0,adjusted=0;
  const before=life.list(next);
  for(const instance of before){
   const actor=next.actors[instance.ownerId];
   const source=instance.kind==='transformation'?next.transformations[instance.ownerId]:
    instance.kind==='controlledConstruct'?next.controlledConstructs[instance.instanceId]:
    instance.kind==='astral'?next.astral[instance.instanceId]:
    instance.kind==='nullzone'?next.nullzones[instance.instanceId]:
    instance.kind==='barrier'?next.effects[instance.instanceId]:
    instance.kind==='impulseField'?next.impulseFields[instance.instanceId]:
    instance.kind==='opticalField'?next.opticalFields[instance.instanceId]:
    instance.kind==='stasis'?next.temporal.active[instance.instanceId]:
    instance.kind==='gravityField'?next.gravityFields[instance.instanceId]:
    instance.kind==='magneticField'?next.magneticFields[instance.instanceId]:
    instance.kind==='imperative'?next.imperatives[instance.recipientId]:
    instance.kind==='animalSpeech'?actor?.animalSpeech:
    instance.kind==='signalFusion'?next.signalFusions[instance.instanceId]:
    instance.kind==='illusion'?next.illusions[instance.instanceId]:
    instance.kind==='reaction'?actor?.reaction:
    instance.kind==='perception'?next.perceptionEffects[instance.instanceId]:
    instance.kind==='silenceField'?next.silenceFields[instance.instanceId]:null;
   if(source?.originKey===key){
    life.end(next,instance,'revoked',emit);ended++;
   }else if(instance.kind==='strengthening'&&next.strengthening[instance.recipientId]?.originKey===key){
    life.end(next,instance,'revoked',emit);ended++;
   }else if(instance.kind==='summon'&&next.summons[instance.instanceId].originKey===key){
    life.end(next,instance,'revoked',emit);ended++;
   }else if(instance.kind==='shield'&&actor?.elementShield?.originKey===key){
    life.end(next,instance,'revoked',emit);ended++;
   }
  }
  for(const e of Object.values(next.fusionAuras??{})){
   if(e.originKey!==key)continue;
   if(require('../valcrest_spellcraft_work/fusion_effects').endAura(next,e.id,'revoked',emit))ended++;
  }
  for(const [target,e] of Object.entries(next.acousticStatuses??{})){
   if(e.originKey!==key)continue;
   require('../valcrest_spellcraft_work/acoustic_engine').clearStatus(next,target,'revoked',emit);ended++;
  }
  ended+=require('../valcrest_spellcraft_work/corpse_registry').withdrawExperimental(next,key,emit);
  ended+=require('../valcrest_spellcraft_work/fusion_structure').withdraw(next,key);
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
   if(equipment.withdrawCorrosion(item,objectId,key,emit))adjusted++;else ended++;
  }
  if(ended||adjusted)life.visibilityChanges(before,next,emit);
  return {ended,adjusted};
 });
}
function apply(save,actorId,q,ctx,discovery,receipt){
 const order=ctx.revocation,e=save.spellcraft?.experimental?.[q.discoveryId];
 ok(order?.verified===true&&order.actorId===actorId&&order.discoveryId===q.discoveryId&&
  order.epoch===ctx.epoch&&order.requestId===q.requestId&&e?.ownerId===actorId&&
  order.profileId===e.profileId&&order.discoveryRevision===e.discoveryRevision&&id(order.reason),'INVALID_REVOCATION');
 ok(discovery&&int(ctx.epoch+1),'DISCOVERY_REQUIRED');
 const aliases={routine:'balance',stale:'balance','critical-bug':'critical-error',security:'critical-error'};
 const decision={confirmed:true,decisionId:order.decisionId,ownerId:actorId,discoveryId:q.discoveryId,
  profileId:e.profileId,discoveryRevision:e.discoveryRevision,reason:aliases[order.reason]??order.reason};
 const policy=discovery.classifyRevocation(decision),urgent=policy.mode==='terminate';
 ok(!e.revocation||(!e.revocation.critical&&urgent)||(e.revocation.paused&&(!e.revocation.critical||urgent)),'ALREADY_REVOKED');
 const snapshot=order.inventory;
 let rows;
 try{rows=inventory(save,decision);}
 catch(err){if(err.message!=='LEGACY_PROVENANCE_REVIEW')throw err;}
 const valid=rows&&snapshot?.epoch===ctx.epoch&&snapshot.saveRevision===ctx.revision&&snapshot.complete===true&&
  Array.isArray(snapshot.effects)&&rows.every(row=>snapshot.effects.some(r=>require('node:util').isDeepStrictEqual(row,r)));
 const context={actorId,epoch:ctx.epoch,requestId:q.requestId,saveRevision:ctx.revision,
  provenanceVerified:order.provenanceVerified,adapterCoverageVerified:order.adapterCoverageVerified};
 const prepared=valid?discovery.prepareSpellcraftRevocation({decision,snapshot,context}):null;
 const plan=prepared?.plan;
 const paused=!plan||plan.status==='review-required'||plan.actions.some(a=>!rows.some(r=>r.instanceId===a.instanceId));
 const result={critical:urgent,ended:0,adjusted:0,paused,status:paused?'review-required':plan.status};
 if(!paused&&plan.status==='cleanup-required'){
  for(const slot of modes){
   if(!save[slot]||!inventory({[slot]:save[slot]},decision).length)continue;
   const sourceKey=originKey(decision);
   for(const rune of [...Object.values(save[slot].sealRunes??{}),...Object.values(save[slot].wardRunes??{})]){
    if(rune.originKey!==sourceKey)continue;
    ok(rune.mineId==null,'PERSONAL_MINE_REVIEW');
    const release=require('../valcrest_spellcraft_work/rune_permission').remove(save[slot],{
     id:hash([q.requestId,rune.id]).slice(0,48),expectedRevision:save[slot].revision,
     effectId:rune.id,actorId,reason:'released',hostCheck:{authorized:true}});
    ok(release.ok&&!release.replayed,release.code||'RUNE_RELEASE_FAILED');
    save[slot]=release.state;result.ended++;
   }
   if(!inventory({[slot]:save[slot]},decision).length)continue;
   const x=terminate(save[slot],sourceKey,q.requestId);
   ok(x.ok&&!x.replayed,x.code||'REPEATED_REVOCATION');
   save[slot]=x.state;
   result.ended+=x.receipt.ended;result.adjusted+=x.receipt.adjusted;
  }
  const effects=inventory(save,decision);
  ok(!effects.length,'INCOMPLETE_CLEANUP');
  const after={...decision,verified:true,complete:true,requestId:q.requestId,epoch:ctx.epoch,saveRevision:ctx.revision+1,
   revoked:true,researchPreserved:true,masteryPreserved:true,rewardsGranted:false,effects};
  const verified=discovery.verifySpellcraftRevocation(prepared,{receipt:{...receipt,...result}},after);
  ok(verified.status==='confirmed','UNCONFIRMED_CLEANUP');
  // Only confirm operations whose bound source was present before and absent after the engine transaction.
  const results=rows.filter(row=>!effects.some(e=>e.instanceId===row.instanceId))
   .map(row=>({instanceId:row.instanceId,engineId:row.engineId,operationId:row.terminationOperationId,status:'terminated'}));
  const cleanup={...after,expectedRevision:ctx.revision,committedRevision:receipt.revision,committed:true,
   inventoryDigest:hash(snapshot),results};
  ok(discovery.checkCleanup(plan,cleanup).status==='confirmed','INCOMPLETE_RECEIPT');
  result.cleanupReceipt=cleanup;
  result.status=verified.status;
 }
 ok(int(save.spellcraft.revision)&&int(save.spellcraft.revision+1),'INVALID_REVISION');
 e.revocation={critical:urgent,epoch:ctx.epoch+1,reason:order.reason,paused,decisionId:policy.decisionId};
 save.spellcraft.revision++;
 return result;
}
// World ritual projection: the authenticated native host must supply the
// existing treatment snapshot and commit its replacement with the same save.
// This helper owns no storage and must not be used as a second save path.
function ritualInventory(world,decision){
 const treatment=require('../valcrest_spellcraft_work/treatment_engine');
 treatment.validateWorld(world);
 const provenance={ownerId:decision.ownerId,discoveryId:decision.discoveryId,profileId:decision.profileId,discoveryRevision:decision.discoveryRevision};
 const key=originKey(provenance),legacy=hash([decision.ownerId,decision.discoveryId]),rows=[];
 for(const t of Object.values(world.rituals)){
  if(t.state!=='running')continue;
  ok(t.originKey!==legacy,'LEGACY_PROVENANCE_REVIEW');
  if(t.originKey===key){
   ok(t.actorId===decision.ownerId,'RITUAL_ORIGIN_OWNER_MISMATCH');
   rows.push({...provenance,origin:'experimental',active:true,bounded:true,
    instanceId:hash(['world-ritual',key,t.id]),engineId:'ritual',terminationOperationId:'ritual.end'});
  }
 }
 return rows;
}
function stageRitualTermination(world,plan,action,requestId,expectedWorldRevision){
 ok(plan?.mode==='terminate'&&plan.status==='cleanup-required'&&id(requestId)&&
  int(expectedWorldRevision)&&world.revision===expectedWorldRevision,'INVALID_RITUAL_CLEANUP');
 const same=require('node:util').isDeepStrictEqual;
 ok(plan.actions.some(a=>same(a,action))&&action.action==='terminate'&&action.engineId==='ritual'&&
  action.operationId==='ritual.end'&&ritualInventory(world,plan).some(e=>e.instanceId===action.instanceId),'RITUAL_CLEANUP_SCOPE');
 const key=originKey(plan),t=Object.values(world.rituals).find(t=>t.state==='running'&&t.originKey===key&&
  hash(['world-ritual',key,t.id])===action.instanceId);
 ok(t,'RITUAL_CLEANUP_SCOPE');
 const x=require('../valcrest_spellcraft_work/treatment_engine').interrupt(world,{
  id:requestId,expectedRevision:expectedWorldRevision,ritualId:t.id,hostCheck:{authorized:true}});
 ok(x.ok&&!x.replayed,x.code||'REPEATED_RITUAL_CLEANUP');
 ok(!ritualInventory(x.state,plan).some(e=>e.instanceId===action.instanceId),'INCOMPLETE_RITUAL_CLEANUP');
 return x;
}
module.exports={apply,inventory,originKey,ritualInventory,stageRitualTermination};
