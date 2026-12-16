'use strict';
// Server adapter. The caller supplies the real save loader, ledger sealer and atomic backend.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {createHost}=require('./host');
const {hash}=require('./catalog');

function createNativeProgression({authenticate,load,resolveEvidence,compareAndSwap,sealNativeSave,discovery}){
 async function transact(session,request){
  const {expectedRunId,...q}=structuredClone(request);
  ok(['migrate','release'].includes(q.kind)&&id(q.discoveryId)&&id(q.requestId)&&int(q.expectedRevision),'INVALID_REQUEST');
  const actorId=await authenticate(session);
  ok(id(actorId)&&typeof expectedRunId==='string','UNAUTHENTICATED');
  const env=await load(actorId,expectedRunId);
  ok(env?.ownerId===actorId&&env.runId===expectedRunId,'SAVE_RUN_CHANGED');
  const {runId,revision,epoch}=env;
  const projection=discovery.readDiscoveryProjection(env,{principalId:actorId,discoveryId:q.discoveryId,requestId:q.requestId});
  const state=projection.state;
  ok(state?.ownerId===actorId,'UNKNOWN_DISCOVERY');
  const key=hash([actorId,q.requestId]);
  const prior=env.save.spellcraft?.portReceipts?.[key];
  if(prior)ok(prior.runId===runId,'SAVE_RUN_CHANGED');
  const evidence=prior?{}:await resolveEvidence(structuredClone(env),structuredClone(q));
  const read=async()=>({...evidence,actorId,revision,epoch,save:env.save,discovery:state});
  async function commit(change){
   const receipt=change.save.spellcraft.portReceipts[key];
   receipt.runId=runId;
   const pending={...env};
   let save;
   if(q.kind==='migrate'){
    let binding=receipt.migrationBinding;
    if(!binding){
     const experimental={...env.save.spellcraft.experimental[q.discoveryId],discoveryId:q.discoveryId};
     const prepared=discovery.prepareMigration({discovery:state,experimental,official:evidence.deployment,
      approval:evidence.approval,context:{actorId,epoch,saveRevision:revision,requestId:q.requestId,
       catalogRevision:evidence.deployment.catalogRevision,inCombat:false}});
     ok(prepared.status==='ready'&&same(prepared.request,q),'DISCOVERY_APPROVAL_REQUIRED');
     binding=receipt.migrationBinding=prepared.binding;
    }
    // Project the existing Discovery workflow onto the staged save. Only the outer CAS writes.
    pending.save=structuredClone(change.save);
    const workflow=discovery.createDiscoveryService({
     authenticate:async()=>({actorId}),
     read:async()=>({...projection,principalId:actorId,actorId,runId,epoch,saveRevision:revision,
      migrationBinding:binding,hostMigrationResult:{receipt}}),
     commit:async intent=>{
      save=discovery.projectDiscoveryCommit(pending,intent,{sealNativeSave}).save;
      return true;
     }
    });
    const result=await workflow.execute(session,{type:'finalizeMigration',discoveryId:q.discoveryId,
     requestId:q.requestId,expectedSaveRevision:revision,expectedRunId:runId});
    ok(!result.replayed&&result.receipt.stage==='integrated','PROJECTION_CONFLICT');
   }else{
    ok(state.stage==='integrated'&&state.integrationReceipt?.effectId===receipt.effectId&&
     state.integrationApproval?.profileId===receipt.masteryReceipt.reserve.profileId&&
     state.integrationApproval.experimentalRevision===receipt.masteryReceipt.reserve.discoveryRevision,'UNBOUND_RELEASE');
    save=sealNativeSave(structuredClone(change.save),{runId,expectedRevision:revision,revision:change.revision,
     event:{kind:'mastery-release',requestId:q.requestId,discoveryId:q.discoveryId}});
    ok(same(save?.discovery,env.save.discovery),'DISCOVERY_CHANGED');
   }
   ok(save?.persist?.run_id===runId&&save.persist.revision===change.revision&&
    same(save.spellcraft,change.save.spellcraft),'NATIVE_LEDGER_RESULT');
   return compareAndSwap({principalId:actorId,ownerId:actorId,runId,epoch,expectedRevision:revision,
    revision:change.revision,save,uniqueKey:null});
  }
  return createHost({authenticate:async()=>actorId,read,commit,discovery}).transact(session,q);
 }
 return Object.freeze({transact});
}

// T1 verified wrapper around the existing progression path. The same backend
// commit boundary will serve cast/revoke/workshop, never another progression store.
function createVerifiedNativeProgression(ports){
 const boundary=require('./native-commit').createCommitBoundary(ports);
 ok(typeof ports.resolveEvidence==='function'&&typeof ports.sealNativeSave==='function'&&ports.discovery,'NATIVE_PROGRESSION_PORTS');
 return Object.freeze({transact:async(session,request)=>{
  const q=structuredClone(request);
  const {actor,envelope}=await boundary.open(session,q.expectedRunId);
  return createNativeProgression({discovery:ports.discovery,authenticate:async()=>actor.ownerId,
   load:async()=>structuredClone(envelope),resolveEvidence:ports.resolveEvidence,sealNativeSave:ports.sealNativeSave,
   compareAndSwap:change=>boundary.commit(actor,envelope,{...change,nextEpoch:envelope.epoch})}).transact(session,q);
 }});
}
// Native D04 with no live effects: existing revoke port + one native tx + CAS.
// Active combat, suspended combat and world effects need their genuine native
// projection adapters. Fail closed instead of treating absent stores as empty.
function createVerifiedWorldRevocation(ports){
 const boundary=require('./native-commit').createCommitBoundary(ports),d=ports.discovery;
 ok(d&&typeof d.prepareSpellcraftRevocation==='function'&&typeof d.verifyCommittedSpellcraftRevocation==='function'&&
  [ports.resolveEvidence,ports.readWorldInventory,ports.sealNativeSave].every(f=>typeof f==='function'),'NATIVE_REVOCATION_PORTS');
 async function inventory(e,p){
  const v=await ports.readWorldInventory(structuredClone(e),structuredClone(p));
  ok(!e.save.combat&&!e.save.suspendedCombat&&v?.verified===true&&v.complete===true&&v.runId===e.runId&&
   v.ownerId===p.ownerId&&v.discoveryId===p.discoveryId&&v.profileId===p.profileId&&v.discoveryRevision===p.discoveryRevision&&
   v.epoch===e.epoch&&v.saveRevision===e.revision&&Array.isArray(v.effects)&&v.effects.length===0,'NATIVE_EFFECT_PROJECTION_REQUIRED');
  return v;
 }
 return Object.freeze({transact:async(session,request)=>{
  const q0=structuredClone(request),{expectedRunId,expectedEpoch,...q}=q0;
  ok(q.kind==='revoke'&&Object.keys(q).sort().join(',')==='discoveryId,expectedRevision,kind,requestId'&&
   id(q.discoveryId)&&id(q.requestId)&&int(q.expectedRevision)&&int(expectedEpoch),'INVALID_REQUEST');
  const {actor,envelope:e}=await boundary.open(session,expectedRunId),actorId=actor.ownerId;
  const key=hash([actorId,q.requestId]),prior=e.save.spellcraft?.portReceipts?.[key];
  if(prior){
   ok(prior.kind==='revoke'&&prior.runId===e.runId&&prior.requestEpoch===expectedEpoch&&
    prior.revision===q.expectedRevision+1&&prior.revision<=e.revision&&e.epoch>=expectedEpoch+1&&
    prior.revocationBinding?.ownerId===actorId&&prior.revocationBinding.discoveryId===q.discoveryId&&prior.paused===false&&
    prior.ended===0&&prior.adjusted===0,'REQUEST_REUSED');
   // Immediately after the uncertain commit, verify the actual marker and
   // exact no-effect scope again. A later receipt is historical, not a new
   // statement about currently active effects or authorization.
   if(e.revision===prior.revision){
    const b=prior.revocationBinding,entry=e.save.spellcraft.experimental?.[q.discoveryId];
    const marker=entry?.revocation;
    ok(entry?.ownerId===actorId&&entry.profileId===b.profileId&&entry.discoveryRevision===b.discoveryRevision&&
     marker?.epoch===expectedEpoch+1&&marker.decisionId===b.decisionId&&marker.reason===b.reason&&marker.critical===prior.critical&&marker.paused===false,
     'NATIVE_REVOCATION_UNCONFIRMED');
    await inventory(e,b);
   }
   return createHost({authenticate:async()=>actorId,read:async()=>({actorId,revision:e.revision,epoch:e.epoch,save:e.save}),
    commit:async()=>{throw Error('REPLAY_WRITE');},discovery:d}).transact(session,q);
  }
  ok(e.revision===q.expectedRevision&&e.epoch===expectedEpoch,'STALE_NATIVE_SAVE');
  const p=d.readDiscoveryProjection(e,{principalId:actor.principalId,discoveryId:q.discoveryId,requestId:q.requestId});
  const entry=e.save.spellcraft?.experimental?.[q.discoveryId];
  ok(p.state?.ownerId===actorId&&entry?.ownerId===actorId&&p.state.revision===entry.discoveryRevision,'UNKNOWN_DISCOVERY');
  const scope={ownerId:actorId,discoveryId:q.discoveryId,profileId:entry.profileId,discoveryRevision:entry.discoveryRevision};
  const snapshot=await inventory(e,scope),evidence=await ports.resolveEvidence(structuredClone(e),structuredClone(q));
  const order=evidence?.revocation;
  ok(order?.verified===true&&order.actorId===actorId&&order.discoveryId===q.discoveryId&&order.profileId===entry.profileId&&
   order.discoveryRevision===entry.discoveryRevision&&order.epoch===e.epoch&&order.requestId===q.requestId&&
   order.provenanceVerified===true&&order.adapterCoverageVerified===true,'INVALID_REVOCATION');
  const reasons={routine:'balance',exploit:'exploit','critical-bug':'critical-error'};
  ok(Object.hasOwn(reasons,order.reason),'INVALID_REVOCATION');
  const prepared=d.prepareSpellcraftRevocation({decision:{...scope,confirmed:true,decisionId:order.decisionId,reason:reasons[order.reason]},
   snapshot,context:{actorId,epoch:e.epoch,saveRevision:e.revision,requestId:q.requestId,provenanceVerified:true,adapterCoverageVerified:true}});
  ok(prepared.status==='ready'&&prepared.plan.status==='no-cleanup-required','NATIVE_EFFECT_PROJECTION_REQUIRED');
  let committedReceipt;
  const result=await createHost({authenticate:async()=>actorId,discovery:d,
   read:async()=>({actorId,revision:e.revision,epoch:e.epoch,save:e.save,discovery:p.state,revocation:{...order,inventory:snapshot}}),
   commit:async change=>{
    const receipt=change.save.spellcraft.portReceipts[key];ok(receipt.paused===false&&receipt.ended===0&&receipt.adjusted===0,'NATIVE_EFFECT_PROJECTION_REQUIRED');
    receipt.runId=e.runId;receipt.requestEpoch=e.epoch;
    receipt.revocationBinding={...scope,decisionId:order.decisionId,reason:order.reason};
    const save=ports.sealNativeSave(structuredClone(change.save),{runId:e.runId,expectedRevision:e.revision,revision:change.revision,
     event:{kind:'spellcraft-revoke',requestId:q.requestId,discoveryId:q.discoveryId}});
    ok(same({...save,persist:change.save.persist},change.save),'NATIVE_STAGED_SAVE_CHANGED');
    const written=await boundary.commit(actor,e,{principalId:actor.principalId,ownerId:actorId,runId:e.runId,epoch:e.epoch,nextEpoch:change.nextEpoch,
     expectedRevision:e.revision,revision:change.revision,save,uniqueKey:null});
    if(written)committedReceipt=structuredClone(receipt);
    return written;
   }}).transact(session,q);
  const after=await boundary.read(actor,e.runId),marker=after.save.spellcraft?.experimental?.[q.discoveryId]?.revocation;
  const post=await inventory(after,scope);
  ok(same(after.save.spellcraft?.portReceipts?.[key],committedReceipt)&&same(result.receipt,committedReceipt),'NATIVE_COMMIT_UNCONFIRMED');
  const confirmation=d.verifyCommittedSpellcraftRevocation(prepared,result,{...post,committed:true,decisionId:order.decisionId,revocation:marker,
   requestId:q.requestId,revoked:true,researchPreserved:same(after.save.discovery,e.save.discovery),
   masteryPreserved:same(after.save.spellcraft.progress,e.save.spellcraft.progress),rewardsGranted:false});
  ok(confirmation.status==='confirmed','NATIVE_REVOCATION_UNCONFIRMED');
  return result;
 }});
}
module.exports={createNativeProgression,createVerifiedNativeProgression,createVerifiedWorldRevocation};
