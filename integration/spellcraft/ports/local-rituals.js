'use strict';
// Host-only lifecycle on the existing native slot. The original Treatment
// Engine owns duration, concentration, cooldown, resource quote and probe.
// The host supplies current canonical world/probe/authorization evidence.
// No new grant or treatment-world authority can be inferred from this port.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const treatment=require('../valcrest_spellcraft_work/treatment_engine');
const {stagePersonalLifecycle}=require('./specialist');
const {originKey}=require('./revocation');
const {createExistingSaveBoundary}=require('./existing-save');
const {createNativeWorkshopImpact}=require('./native-workshop-impact');
const {localEpoch}=require('../../../data/spellcraft-native-primitives');
const c=require('./catalog'),copy=structuredClone;
const scopes=['ownerId','discoveryId','profileId','discoveryRevision'];
const fields=['rituals','receipts','cooldowns','events','revision'];
const clock=s=>s.day*1440+(s.min??420);
function createLocalRituals({game,authenticate,resolve,authorizeBegin,openIsolated}){
 ok([authenticate,resolve,authorizeBegin,openIsolated].every(f=>typeof f==='function'),'NATIVE_RITUAL_PORTS');
 const boundary=createExistingSaveBoundary(game);
 async function transact(session,input){
  const q=copy(input),actorId=await authenticate(session);
  const beginning=q?.kind==='begin';
  ok(q&&['begin','finish','interrupt'].includes(q.kind)&&Object.keys(q).sort().join(',')===
   (beginning?'discoveryId,expectedRevision,expectedRunId,instanceId,kind,requestId':'discoveryId,expectedRevision,expectedRunId,kind,requestId,ritualId')&&
   [actorId,q.discoveryId,q.expectedRunId,q.requestId,beginning?q.instanceId:q.ritualId].every(id)&&int(q.expectedRevision),'NATIVE_RITUAL_REQUEST');
  const e=boundary.open(q.expectedRunId),base=e.base,section=base.spellcraft,entry=section?.experimental?.[q.discoveryId];
  ok(entry?.ownerId===actorId&&entry.discoveryId===q.discoveryId&&id(entry.profileId)&&int(entry.discoveryRevision)&&entry.catalogRevision===c.revision&&
   int(section.revision)&&int(section.revision+1)&&[1,2,3].includes(e.slot),'NATIVE_RITUAL_OWNER');
  const scope=Object.fromEntries(scopes.map(k=>[k,entry[k]])),epoch=localEpoch(base,actorId),key=c.hash([actorId,q.requestId]),digest=c.hash([q,scope,epoch]);
  const prior=section.portReceipts?.[key];
  if(prior){
   ok(prior.kind==='ritual-'+q.kind&&prior.digest===digest&&prior.runId===q.expectedRunId&&prior.revision===q.expectedRevision+1&&prior.revision<=base.persist.revision,'NATIVE_RITUAL_REPLAY');
   boundary.check(e);return {replayed:true,receipt:copy(prior),persistence:'existing-save'};
  }
  ok(base.persist.revision===q.expectedRevision,'STALE_NATIVE_SAVE');
  ok(q.kind==='interrupt'||!entry.revocation||(!beginning&&entry.revocation.critical===false&&!entry.revocation.paused),'PERSONAL_ACCESS_REVOKED');
  const stamp={...scope,runId:q.expectedRunId,epoch,saveRevision:q.expectedRevision,requestId:q.requestId};
  const context=await resolve(copy(base),copy(q),copy(stamp));boundary.check(e);
  ok(context?.verified===true&&same(context.stamp,stamp)&&context.world&&int(clock(base)),'NATIVE_RITUAL_CONTEXT');
  const world=context.world,stored=section.treatmentWorld;
  treatment.validateWorld(world);
  // Allow the host to reproject native time/resources/conditions as they
  // change, but never substitute ritual history or its originating instance.
  if(stored){
   treatment.validateWorld(stored);ok(fields.every(k=>same(stored[k],world[k]))&&world.minute>=stored.minute,'NATIVE_RITUAL_HISTORY');
  }else ok(beginning&&world.revision===0&&Object.keys(world.rituals).length===0&&Object.keys(world.receipts).length===0&&Object.keys(world.cooldowns).length===0&&!world.events.length,'NATIVE_RITUAL_HISTORY');
  const actor=world.actors[actorId],hero=base.hero;
  ok(world.minute===clock(base)&&actor?.living===true&&hero.hp>0&&actor.mana===hero.mana&&actor.herbs===(hero.mats.kraeuter??0),'NATIVE_RITUAL_RESOURCES');
  // First native target family: the active hero's actual disease case.
  // Injury completion/scarring and the old curses lack canonical instance
  // classification/impact here. Mixed-provenance health is also blocked.
  const instance=beginning?q.instanceId:world.rituals[q.ritualId]?.instanceId;
  const disease=world.conditions[instance];
  const nativeCase='disease-'+(hero.disCase||1);
  if(q.kind!=='interrupt')ok(instance===nativeCase&&disease?.kind==='disease'&&disease.targetId===actorId&&disease.remaining===hero.disease&&
   int(hero.disease,1,5)&&section.worldHealth===undefined,'NATIVE_RITUAL_TARGET_UNQUALIFIED');
  let result,ritualId=q.ritualId;
  if(beginning){
   const b=context.binding;
   ok(b?.actorId===actorId&&b.effectId===treatment.HEAL&&b.catalogRevision===c.revision&&b.discoveryId===scope.discoveryId&&b.profileId===scope.profileId&&b.discoveryRevision===scope.discoveryRevision&&
    b.mastery===entry.rank&&int(b.rank,1,entry.rank)&&entry.allowedModes?.includes('world'),'NATIVE_RITUAL_BINDING');
   const permission=await authorizeBegin(copy(base),copy(b),copy(stamp));boundary.check(e);
   ok(permission?.allowed===true&&permission.experimental===true&&permission.profileId===scope.profileId,'DISCOVERY_DENIED');
   result=stagePersonalLifecycle(world,b,{actorId,effectId:b.effectId,rank:b.rank,requestId:q.requestId,revision:world.revision,authorized:true,inputs:{instanceId:instance,hostCheck:copy(context.hostCheck)}});
   ritualId=q.requestId;
   ok(result.state.rituals[ritualId]?.originKey===originKey(scope),'NATIVE_RITUAL_ORIGIN');
  }else{
   const ritual=world.rituals[ritualId];
   ok(ritual?.actorId===actorId&&ritual.originKey===originKey(scope)&&ritual.state==='running','NATIVE_RITUAL_ORIGIN');
   if(q.kind==='finish'){
    ok(ritual.spellId===treatment.HEAL,'NATIVE_RITUAL_TARGET_UNQUALIFIED');
    result=treatment.finish(world,{id:q.requestId,expectedRevision:world.revision,ritualId,hostCheck:copy(context.hostCheck)});
   }else result=treatment.interrupt(world,{id:q.requestId,expectedRevision:world.revision,ritualId,hostCheck:{authorized:true}});
   ok(result?.ok===true&&!result.replayed,result?.code||'NATIVE_RITUAL_RESULT');
  }
  const draft=copy(base),next=result.state,newActor=next.actors[actorId];
  if(beginning){
   const mana=actor.mana-newActor.mana,herbs=actor.herbs-newActor.herbs;
   ok(int(mana,1)&&int(herbs)&&result.receipt.manaSpent===mana&&result.receipt.herbsSpent===herbs,'NATIVE_RITUAL_COST');
   // Reuse the native isolated resource writer, not a second balance or XP.
   const order={actorId,runId:q.expectedRunId,requestId:q.requestId,taskId:'ritual-begin',expectedSaveRevision:q.expectedRevision};
   const impact=createNativeWorkshopImpact({openIsolated,readRule:()=>({...order,verified:true,kind:'launch',mana,materials:herbs?{kraeuter:herbs}:{},xp:0})})(base,order,'launch');
   draft.hero=impact.hero;draft.inv=impact.inv;
  }else{
   ok(newActor.mana===actor.mana&&newActor.herbs===actor.herbs,'NATIVE_RITUAL_COST');
   if(q.kind==='finish'){
    const after=next.conditions[instance];
    ok(after?.targetId===actorId&&int(after.remaining,0,hero.disease),'NATIVE_RITUAL_RESULT');
    draft.hero.disease=after.remaining;
    // The existing disease case ID remains; only its severity changes.
    // Mark canonical completion consumed; no duplicate healing on reload.
    if(after.remaining===0)delete after.completionPending;
   }
  }
  draft.spellcraft.treatmentWorld=copy(next);draft.spellcraft.revision++;
  const receipt={kind:'ritual-'+q.kind,digest,runId:q.expectedRunId,revision:q.expectedRevision+1,ritualId,state:next.rituals[ritualId].state};
  (draft.spellcraft.portReceipts??={})[key]=receipt;
  boundary.commit(e,draft,['spellcraft','hero','inv'],{kind:'ritual-'+q.kind,actorId,requestId:q.requestId,digest});
  return {replayed:false,receipt:copy(receipt),persistence:'existing-save-scheduled'};
 }
 return Object.freeze({transact});
}
module.exports={createLocalRituals};
