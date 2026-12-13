'use strict';
// Server composition only. Every dependency below belongs to the authenticated host.
// read and commit must operate on the same player and include the authorization epoch.
const {isDeepStrictEqual:same}=require('node:util');
const {int,id,ok}=require('../valcrest_spellcraft_work/modular_transaction');
const catalog=require('./catalog'),runtime=require('./runtime');
const {revision,hash,freeze}=catalog;
const trials=require('../Valcrest_Research_1.5/electrica/trials');
const cEffect=k=>catalog.spellSnapshot().entries.some(e=>e.id===k);
function researchEvidence(record,b){
 ok(record?.confirmed===true&&record.success===true&&id(record.completionId)&&id(record.learningGoal)&&id(b.actorId)&&
  id(b.discoveryId)&&int(b.discoveryRevision)&&b.catalogRevision===revision&&
  cEffect(record.effectId)&&
  int(record.seed,0,4294967295)&&int(record.helpLevel,0,3)&&int(record.revision)&&record.revision===b.researchRevision&&
  record.catalogRevision===revision&&record.actorId===b.actorId&&record.effectId===b.effectId&&
  record.discoveryId===b.discoveryId&&record.discoveryRevision===b.discoveryRevision&&record.learningGoal===b.learningGoal,
  'RESEARCH_BINDING');
 const {trial,stage,answer}=record;
 if(trial){
  ok(int(stage,0,2)&&int(answer,1,100),'INVALID_TRIAL');
  const valid=trial==='weigh'?trials.weigh(stage,answer).win:trial==='mirror'?trials.mirror(stage,answer).win:
   trial==='nodeRead'&&trials.nodeRead(stage).other===answer;
  ok(valid,'FAILED_TRIAL');
 }
 const {completionId,actorId,learningGoal,effectId,seed,helpLevel,discoveryId,discoveryRevision}=record;
 return freeze({completionId,actorId,learningGoal,effectId,seed,helpLevel,discoveryId,discoveryRevision,
  catalogRevision:revision,researchRevision:record.revision,success:true});
}
function official(save,actorId,key,approval,deployment){
 const a=save.spellcraft,owned=a?.experimental;
 const e=Object.hasOwn(owned??{},key)?owned[key]:null;
 ok(!save.combat,'MIGRATION_OUTSIDE_COMBAT_REQUIRED');
 ok(e&&id(actorId)&&e.ownerId===actorId&&approval?.ownerId===actorId&&approval.discoveryId===key&&
  approval.confirmed===true&&approval.discoveryRevision===e.discoveryRevision&&approval.profileId===e.profileId&&
  approval.catalogRevision===revision&&approval.compatible===true&&approval.activeEffects===false,'MIGRATION_REVIEW_REQUIRED');
 const target=catalog.spellSnapshot().entries.find(p=>p.id===approval.effectId);
 ok(target?.kind==='fusion'&&deployment?.verified===true&&deployment.status==='implemented'&&
  deployment.kind===target.kind&&deployment.id===target.id&&deployment.maxRank===target.maxRank&&
  deployment.catalogRevision===revision&&deployment.digest===hash(target)&&approval.officialDigest===deployment.digest,
  'OFFICIAL_DEPLOYMENT_REQUIRED');
 ok(
  int(e.rank,1,target.maxRank)&&int(a.revision)&&Array.isArray(a.learnedFusions),'INCOMPATIBLE_MASTERY');
 const levels=a.progress.fusionMastery,k=target.id,old=levels[k]??0;
 ok(int(old,0,target.maxRank)&&a.learnedFusions.includes(k)===(old>0),'INVALID_OFFICIAL_PROGRESS');
 levels[k]=Math.max(old,e.rank);
 if(!old)a.learnedFusions.push(k);
 delete owned[key];a.revision++;
 // References only. Values and art come from the official catalog on the next lookup.
 return {effectId:k,rank:levels[k]};
}
function createHost({authenticate,read,commit,authorizeExperimentalUse,random,simulationPlanner}){
 async function transact(session,request){
  const q=structuredClone(request),actorId=await authenticate(session);
  ok(id(actorId)&&id(q?.requestId)&&id(q.discoveryId)&&int(q.expectedRevision)&&
   ['cast','migrate','revoke'].includes(q.kind)&&Object.keys(q).every(k=>['requestId','discoveryId','expectedRevision','kind'].includes(k)),'INVALID_REQUEST');
  const key=hash([actorId,q.requestId]),digest=hash([actorId,q.kind,q.discoveryId,q.expectedRevision]);
  const ctx=await read(actorId,q.discoveryId,q.requestId);
  ok(ctx?.actorId===actorId&&int(ctx.epoch)&&int(ctx.revision),'UNAUTHENTICATED');
  const save=structuredClone(ctx.save),prior=save.spellcraft?.portReceipts?.[key];
  if(prior){ok(prior.digest===digest,'REQUEST_REUSED');return {replayed:true,receipt:structuredClone(prior)};}
  ok(ctx.revision===q.expectedRevision&&int(ctx.revision+1),'STALE_REVISION');
  const receipt={digest,revision:ctx.revision+1,kind:q.kind};
  if(q.kind==='revoke'){
   Object.assign(receipt,require('./revocation').apply(save,actorId,q,ctx));
  }else if(q.kind==='migrate'){
   Object.assign(receipt,official(save,actorId,q.discoveryId,ctx.approval,ctx.deployment));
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
   ok(row?.draft&&same(row.coreRoles,auth.state.draft.coreRoles??[])&&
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
  ok(await commit({actorId,epoch:ctx.epoch,expectedRevision:ctx.revision,revision:receipt.revision,save,key})===true,'CAS_CONFLICT');
  return {replayed:false,receipt:structuredClone(receipt)};
 }
 return Object.freeze({transact});
}
module.exports={researchEvidence,createHost};
