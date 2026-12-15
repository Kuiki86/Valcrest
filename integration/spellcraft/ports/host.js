'use strict';
// Server composition only. Every dependency below belongs to the authenticated host.
// read and commit must operate on the same player and include the authorization epoch.
const {isDeepStrictEqual:same}=require('node:util');
const {int,id,ok}=require('../valcrest_spellcraft_work/modular_transaction');
const catalog=require('./catalog'),runtime=require('./runtime');
const {revision,hash,freeze}=catalog;
const {researchEvidence}=require('./research-evidence');
const {official}=require('./progression');
function createHost({authenticate,read,commit,authorizeExperimentalUse,random,simulationPlanner,discovery}){
 async function transact(session,request){
  const q=structuredClone(request),actorId=await authenticate(session);
  ok(id(actorId)&&id(q?.requestId)&&id(q.discoveryId)&&int(q.expectedRevision)&&
   ['cast','migrate','revoke','release'].includes(q.kind)&&Object.keys(q).every(k=>['requestId','discoveryId','expectedRevision','kind'].includes(k)||(q.kind==='release'&&k==='expectedReserveRevision')),'INVALID_REQUEST');
  if(q.kind==='release')ok(int(q.expectedReserveRevision),'INVALID_RESERVE_REVISION');
  const key=hash([actorId,q.requestId]),digest=hash([actorId,q.kind,q.discoveryId,q.expectedRevision,...(q.kind==='release'?[q.expectedReserveRevision]:[])]);
  const ctx=await read(actorId,q.discoveryId,q.requestId);
  ok(ctx?.actorId===actorId&&int(ctx.epoch)&&int(ctx.revision),'UNAUTHENTICATED');
  const save=structuredClone(ctx.save),prior=save.spellcraft?.portReceipts?.[key];
  if(prior){ok(prior.digest===digest,'REQUEST_REUSED');return {replayed:true,receipt:structuredClone(prior)};}
  ok(ctx.revision===q.expectedRevision&&int(ctx.revision+1),'STALE_REVISION');
  if(q.kind!=='revoke')assertCanAdvance(save);
  const receipt={digest,revision:ctx.revision+1,kind:q.kind};
  if(q.kind==='revoke'){
   Object.assign(receipt,require('./revocation').apply(save,actorId,q,ctx,discovery,receipt));
  }else if(q.kind==='migrate'||q.kind==='release'){
   Object.assign(receipt,official(save,actorId,q,ctx,discovery));
  }else{
   const {binding:b,authorization:auth,action}=ctx;
   const e=save.spellcraft?.experimental?.[q.discoveryId];
   ok(e&&!e.revocation,'PERSONAL_ACCESS_REVOKED');
   ok(ctx.securityVerified===true&&auth?.registry?.complete===true&&auth.registry.sourceRevision===revision&&
    auth.revoked===false&&auth.state?.ownerId===actorId&&auth.state.id===q.discoveryId&&
    auth.state.catalogRevision===revision&&int(auth.state.revision)&&b?.actorId===actorId&&b.discoveryId===q.discoveryId&&
    b.discoveryRevision===auth.state.revision&&b.catalogRevision===revision&&b.policyVersion===auth.policy?.version&&
    b.profileId===auth.proof?.profileId&&b.profileId===e?.profileId&&e.ownerId===actorId&&
    e.discoveryRevision===b.discoveryRevision&&int(e.rank,b.rank,4)&&e.rank===b.mastery&&auth.proof?.safetyPassed===true&&
    auth.proof.hostExecutionValidated===true&&auth.state.draft?.primarySchoolId===b.primarySchoolId&&
    same(auth.state.draft?.profile,b.profile)&&ctx.bindingDigest===hash(b),'INVALID_AUTHORITY');
   const row=catalog.spellSnapshot().entries.find(x=>x.id===b.effectId);
   ok(row?.draft&&!row.specialist?.previewOnly&&same(row.coreRoles,auth.state.draft.coreRoles??[])&&
    auth.registry.checkCapabilities(b.profile.operations.map(o=>o.capabilityId)).ready,'MISSING_OPERATION');
   const school=catalog.resolveEffect(b.primarySchoolId,b.effectId);
   ok(school.assetId&&auth.registry.resolveSchool(b.primarySchoolId,auth.state.draft.schoolKind).assetId===school.assetId,'SCHOOL_MISMATCH');
   const evidence=researchEvidence(ctx.research,b);
   ok(evidence.completionId===b.completionId,'RESEARCH_CHANGED');
   // The trusted host supplies the approved seed list and authenticated receipts.
   // A previous summary flag cannot stand in for the current complete plan.
   ok(simulationPlanner&&ctx.simulation?.verified===true,'MISSING_SIMULATION');
   const report=simulationPlanner.assess(b,ctx.simulation.seeds,ctx.simulation.receipts);
   ok(report.status==='passed'&&report.planId===auth.proof.simulationPlanId,'INCOMPLETE_SIMULATION');
   const grant=authorizeExperimentalUse({...auth,actorId,mode:'combat'});
   ok(grant?.allowed===true&&grant.experimental===true&&grant.profileId===b.profileId,'DISCOVERY_DENIED');
   ok(action.requestId===q.requestId&&action.cooldown===0&&save.combat?.actors?.[actorId],'HOST_ACTION_REQUIRED');
   const result=runtime.run(save.combat,b,action,random);
   save.combat=result.state;
   Object.assign(receipt,{effectId:b.effectId,manaSpent:result.receipt.manaSpent});
  }
  (save.spellcraft.portReceipts??={})[key]=receipt;
  // Combat outbox and the request receipt live in the same versioned save.
  ok(await commit({actorId,epoch:ctx.epoch,nextEpoch:q.kind==='revoke'?ctx.epoch+1:ctx.epoch,expectedRevision:ctx.revision,revision:receipt.revision,save,key})===true,'CAS_CONFLICT');
  return {replayed:false,receipt:structuredClone(receipt)};
 }
 async function register(session,discoveryId){
  const actorId=await authenticate(session);
  ok(id(actorId)&&id(discoveryId),'UNAUTHENTICATED');
  const ctx=await read(actorId,discoveryId,null);
  ok(ctx?.actorId===actorId&&ctx.discovery?.ownerId===actorId&&ctx.discovery.id===discoveryId,'UNAUTHENTICATED');
  const reserve=ctx.save.spellcraft.masteryReserves?.[discoveryId];
  return discovery.buildInventorum({actorId,discoveries:[ctx.discovery],registry:ctx.registry,
   officialAssets:ctx.officialAssets,masteryReserves:reserve?[reserve]:[]})[0];
 }
 return Object.freeze({transact,register});
}
function assertCanAdvance(save){
 ok(!Object.values(save.spellcraft?.experimental??{}).some(e=>e.revocation?.paused),'REVOCATION_PENDING');
}
module.exports={researchEvidence,createHost,assertCanAdvance};
