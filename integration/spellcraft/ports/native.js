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
module.exports={createNativeProgression};
