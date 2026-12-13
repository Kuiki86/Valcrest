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
module.exports={createWorkshop};
