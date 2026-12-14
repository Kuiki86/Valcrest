'use strict';
// Discovery selects accessible tasks. Only the authenticated host resolves each task to a trial.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {isDeepStrictEqual:same}=require('node:util');
const {researchEvidence}=require('./host');
const {revision}=require('./catalog');
const trials=require('../Valcrest_Research_1.5/electrica/trials');
function createWorkshop({discovery,authenticate,load,resolveTrial,commitLaunch}){
 const launch=discovery.createResearchLaunchService({authenticate,load,launchExisting:async(session,binding)=>{
  const actor=await authenticate(session);
  ok(actor?.actorId===binding.actorId&&binding.catalogRevision===revision,'WORKSHOP_AUTH');
  const current=await load(actor,{...binding,expectedRunId:binding.runId});
  const request=Object.fromEntries(['requestId','discoveryId','assignmentId','planId','expectedSaveRevision'].map(k=>[k,binding[k]]));
  request.expectedRunId=binding.runId;
  ok(same(discovery.prepareResearchLaunch({...current,actorId:actor.actorId,request}),binding),'WORKSHOP_STALE');
  const spec=await resolveTrial(binding);
  ok(spec?.verified===true&&spec.taskId===binding.taskId&&spec.researchCatalogRevision===binding.researchCatalogRevision&&
   ['weigh','mirror','nodeRead'].includes(spec.trial)&&int(spec.stage,0,2)&&int(spec.seed,0,4294967295),'TRIAL_UNAVAILABLE');
  // Invoke the existing workshop model. Return only the puzzle prompt, never its result.
  let prompt;
  if(spec.trial==='weigh'){
   const {left,arm,right}=trials.weigh(spec.stage,1);prompt={left,arm,right};
  }else if(spec.trial==='nodeRead'){
   const {all,lamp}=trials.nodeRead(spec.stage);prompt={all,lamp};
  }else{
   const {target}=trials.mirror(spec.stage,1);prompt={target};
  }
  const attempt={...binding,trial:spec.trial,stage:spec.stage,seed:spec.seed};
  // This port checks current access, resource costs and prior request under the same CAS.
  const committed=await commitLaunch(structuredClone(attempt));
  ok(committed?.committed===true&&same(committed.attempt,attempt)&&id(committed.attemptId),'LAUNCH_CONFLICT');
  return {attemptId:committed.attemptId,trial:attempt.trial,prompt};
 }});
 function evidence(input,attempts){
  return discovery.composeResearchEvidence({...input,verifyCompletion:(record,b)=>{
   const matches=attempts.filter(x=>x.verified===true&&x.completionId===record.completionId);
   ok(matches.length===1,'ATTEMPT_REQUIRED');
   const a=matches[0];
   ok(a.runId===input.context.runId&&a.planId===input.assignment.planId&&
    a.researchCatalogRevision===input.catalog.revision&&
    input.records.some(r=>r.assignmentId===a.assignmentId&&r.taskId===a.taskId&&r.record.completionId===a.completionId)&&
    Object.keys(b).every(k=>b[k]===a[k])&&['trial','stage','seed'].every(k=>a[k]===record[k])&&
    ['weigh','mirror','nodeRead'].includes(a.trial),'TRIAL_CHANGED');
   return researchEvidence(record,b);
  }});
 }
 return Object.freeze({launch,evidence});
}
// Existing host save transaction owns attempt counters, costs, completion IDs,
// persistence and replay receipts. Never accept a client supplied seed or result.
function createSubmission({authenticate,loadAttempt,commitSubmission}){
 ok([authenticate,loadAttempt,commitSubmission].every(f=>typeof f==='function'),'WORKSHOP_SUBMISSION_PORTS');
 return async(session,input)=>{
  const q=structuredClone(input);
  ok(q&&Object.keys(q).sort().join(',')==='answer,attemptId,requestId'&&id(q.requestId)&&id(q.attemptId)&&int(q.answer,1,100),'WORKSHOP_ANSWER');
  const actor=await authenticate(session);ok(id(actor?.actorId),'WORKSHOP_AUTH');
  const current=await loadAttempt(actor,q),a=current?.attempt;
  ok(current?.verified===true&&current.accessVerified===true&&current.status==='active'&&current.attemptId===q.attemptId&&
   a?.actorId===actor.actorId&&a.runId===current.runId&&a.epoch===current.epoch&&a.catalogRevision===revision&&
   a.discoveryRevision===current.discoveryRevision&&a.researchCatalogRevision===current.researchCatalogRevision&&
   int(current.saveRevision)&&int(current.saveRevision+1)&&id(current.completionId)&&int(current.helpLevel,0,3)&&
   ['weigh','mirror','nodeRead'].includes(a.trial)&&int(a.stage,0,2)&&int(a.seed,0,4294967295),'WORKSHOP_ATTEMPT_STALE');
  ok(q.answer<=(a.trial==='weigh'?4:a.trial==='mirror'?5:100),'WORKSHOP_ANSWER');
  const record={...a,completionId:current.completionId,confirmed:true,success:true,revision:a.researchRevision,helpLevel:current.helpLevel,answer:q.answer};
  let success=true;
  try{researchEvidence(record,a);}catch(err){if(err.message!=='FAILED_TRIAL')throw err;success=false;}
  const command={requestId:q.requestId,attemptId:q.attemptId,actorId:actor.actorId,runId:a.runId,epoch:a.epoch,expectedRevision:current.saveRevision,success,answer:q.answer,record:success?record:null};
  const receipt=await commitSubmission(structuredClone(command));
  ok(receipt?.committed===true&&['requestId','attemptId','actorId','runId','epoch','expectedRevision','success'].every(k=>receipt[k]===command[k])&&
   receipt.revision===current.saveRevision+1&&typeof receipt.retryAllowed==='boolean'&&(!success||receipt.retryAllowed===false),'WORKSHOP_SUBMISSION_CONFLICT');
  return {attemptId:q.attemptId,status:success?'completed':'incorrect',retryAllowed:receipt.retryAllowed};
 };
}
module.exports={createWorkshop,createSubmission};
