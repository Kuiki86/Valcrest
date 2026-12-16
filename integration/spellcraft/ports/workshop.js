'use strict';
// Discovery selects accessible tasks. Only the authenticated host resolves each task to a trial.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {isDeepStrictEqual:same}=require('node:util');
const {researchEvidence,structuredEvidence}=require('./research-evidence');
const structuredKind='arcane-structured-v1';
const {revision}=require('./catalog');
const trials=require('../Valcrest_Research_1.5/electrica/trials');
function createWorkshop({discovery,authenticate,load,resolveTrial,commitLaunch,structuredTrials}){
 ok(typeof discovery?.createResearchLaunchService==='function'&&[authenticate,load,resolveTrial,commitLaunch].every(f=>typeof f==='function'),'WORKSHOP_LAUNCH_PORTS');
 const launch=discovery.createResearchLaunchService({authenticate,load,launchExisting:async(session,binding)=>{
  const actor=await authenticate(session);
  ok(id(actor?.actorId)&&actor.actorId===binding.actorId&&binding.catalogRevision===revision,'WORKSHOP_AUTH');
  const current=await load(structuredClone(actor),{...structuredClone(binding),expectedRunId:binding.runId});
  const request=Object.fromEntries(['requestId','discoveryId','assignmentId','planId','expectedSaveRevision'].map(k=>[k,binding[k]]));
  request.expectedRunId=binding.runId;
  ok(same(discovery.prepareResearchLaunch({...current,actorId:actor.actorId,request}),binding),'WORKSHOP_STALE');
  const spec=await resolveTrial(structuredClone(binding));
  ok(spec?.verified===true&&spec.taskId===binding.taskId&&spec.researchCatalogRevision===binding.researchCatalogRevision&&
   int(spec.seed,0,4294967295)&&(spec.trial===structuredKind?typeof structuredTrials?.publicPrompt==='function'&&spec.structured?.seed===spec.seed:['weigh','mirror','nodeRead'].includes(spec.trial)&&int(spec.stage,0,2)),'TRIAL_UNAVAILABLE');
  // Invoke the existing workshop model. Return only the puzzle prompt, never its result.
  let prompt;
  if(spec.trial===structuredKind){prompt=structuredTrials.publicPrompt(spec.structured,binding);}
  else if(spec.trial==='weigh'){
   const {left,arm,right}=trials.weigh(spec.stage,1);prompt={left,arm,right};
  }else if(spec.trial==='nodeRead'){
   const {all,lamp}=trials.nodeRead(spec.stage);prompt={all,lamp};
  }else{
   const {target}=trials.mirror(spec.stage,1);prompt={target};
  }
  const attempt={...structuredClone(binding),trial:spec.trial,...(spec.trial===structuredKind?{structured:spec.structured}:{stage:spec.stage}),seed:spec.seed};
  // This port checks current access, resource costs and prior request under the same CAS.
  const committed=await commitLaunch(structuredClone(attempt));
  ok(committed?.committed===true&&same(committed.attempt,attempt)&&id(committed.attemptId),'LAUNCH_CONFLICT');
  return {attemptId:committed.attemptId,trial:attempt.trial,prompt};
 }});
 function evidence(input,attempts){
  ok(Array.isArray(attempts),'ATTEMPT_REQUIRED');
  // The trusted read-only Discovery registry is a callable service, not
  // serializable player data. Preserve it; isolate only the review payload.
  ok(input&&typeof input.registry?.resolveSchool==='function','RESEARCH_REGISTRY');
  const {registry,context,state,assignment,catalog,access,records}=input;
  input={...structuredClone({context,state,assignment,catalog,access,records}),registry};
  attempts=structuredClone(attempts);
  return discovery.composeResearchEvidence({...input,verifyCompletion:(record,b)=>{
   const matches=attempts.filter(x=>x.verified===true&&x.completionId===record.completionId);
   ok(matches.length===1,'ATTEMPT_REQUIRED');
   const a=matches[0];
   ok(a.runId===input.context.runId&&a.planId===input.assignment.planId&&
    a.researchCatalogRevision===input.catalog.revision&&
    input.records.some(r=>r.assignmentId===a.assignmentId&&r.taskId===a.taskId&&r.record.completionId===a.completionId)&&
    Object.keys(b).every(k=>b[k]===a[k])&&['trial','stage','seed'].every(k=>a[k]===record[k])&&
    (a.trial===structuredKind?typeof structuredTrials?.check==='function'&&same(a.structured,record.structured):['weigh','mirror','nodeRead'].includes(a.trial)),'TRIAL_CHANGED');
   return a.trial===structuredKind?structuredEvidence(record,b,structuredTrials):researchEvidence(record,b);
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
  const current=await loadAttempt(structuredClone(actor),structuredClone(q)),a=current?.attempt;
  // Only authenticated, current-run evidence may return a persisted receipt.
  // Replay is a read, not another attempt, charge or completion.
  if(current?.priorReceipt){
   const r=current.priorReceipt;
   ok(current.verified===true&&current.attemptId===q.attemptId&&a?.actorId===actor.actorId&&
    a.runId===current.runId&&a.epoch===current.epoch&&a.catalogRevision===revision&&
    a.discoveryRevision===current.discoveryRevision&&a.researchCatalogRevision===current.researchCatalogRevision&&
    r.verified===true&&r.committed===true&&r.actorId===actor.actorId&&r.runId===a.runId&&r.epoch===a.epoch&&
    r.catalogRevision===revision&&r.attemptId===q.attemptId&&r.requestId===q.requestId&&r.answer===q.answer&&
    int(r.expectedRevision)&&r.revision===r.expectedRevision+1&&int(current.saveRevision,r.revision)&&
    typeof r.success==='boolean'&&typeof r.retryAllowed==='boolean'&&(!r.success||r.retryAllowed===false),
    'WORKSHOP_REQUEST_REUSED');
   return {attemptId:q.attemptId,status:r.success?'completed':'incorrect',retryAllowed:r.retryAllowed};
  }
  ok(current?.verified===true&&current.accessVerified===true&&current.status==='active'&&current.attemptId===q.attemptId&&
   a?.actorId===actor.actorId&&a.runId===current.runId&&a.epoch===current.epoch&&a.catalogRevision===revision&&
   a.discoveryRevision===current.discoveryRevision&&a.researchCatalogRevision===current.researchCatalogRevision&&
   int(current.saveRevision)&&int(current.saveRevision+1)&&id(current.completionId)&&int(current.helpLevel,0,3)&&
   ['weigh','mirror','nodeRead'].includes(a.trial)&&int(a.stage,0,2)&&int(a.seed,0,4294967295),'WORKSHOP_ATTEMPT_STALE');
  ok(q.answer<=(a.trial==='weigh'?4:a.trial==='mirror'?5:100),'WORKSHOP_ANSWER');
  const record={...a,completionId:current.completionId,confirmed:true,success:true,revision:a.researchRevision,helpLevel:current.helpLevel,answer:q.answer};
  let success=true;
  try{researchEvidence(record,a);}catch(err){if(err.message!=='FAILED_TRIAL')throw err;success=false;}
  const command={requestId:q.requestId,attemptId:q.attemptId,actorId:actor.actorId,runId:a.runId,epoch:a.epoch,catalogRevision:revision,expectedRevision:current.saveRevision,success,answer:q.answer,record:success?record:null};
  const receipt=await commitSubmission(structuredClone(command));
  ok(receipt?.committed===true&&['requestId','attemptId','actorId','runId','epoch','catalogRevision','expectedRevision','success','answer'].every(k=>receipt[k]===command[k])&&
   receipt.revision===current.saveRevision+1&&typeof receipt.retryAllowed==='boolean'&&(!success||receipt.retryAllowed===false),'WORKSHOP_SUBMISSION_CONFLICT');
  return {attemptId:q.attemptId,status:success?'completed':'incorrect',retryAllowed:receipt.retryAllowed};
 };
}

// Design-bound facade: both launch and completion use the original Discovery
// services and the existing Spellcraft solver. No secondary submission/XP path.
function createDesignWorkshop({discovery,authenticate,load,readInstallation,allocateTrial,commitLaunch,loadAttempt,completeExisting,structuredTrials}){
 ok([authenticate,load,readInstallation,allocateTrial,commitLaunch,loadAttempt,completeExisting].every(f=>typeof f==='function')&&
  typeof discovery?.createResearchCompletionService==='function','DESIGN_WORKSHOP_PORTS');
 const source=require('./research-source').createResearchSource({readInstallation,allocateTrial,structuredTrials});
 async function withCatalogue(actor,current){
  ok(id(actor?.actorId)&&current?.context?.verified===true&&current.context.ownerId===actor.actorId&&id(current.context.runId)&&int(current.context.epoch),'DESIGN_WORKSHOP_CONTEXT');
  const catalogue=await source.catalog(current.context);
  ok(!current.catalog||current.catalog.revision===catalogue.revision,'DESIGN_WORKSHOP_CATALOGUE');
  return {...current,catalog:catalogue};
 }
 const existing=createWorkshop({discovery,authenticate,load:async(actor,q)=>withCatalogue(actor,await load(actor,q)),
  resolveTrial:source.resolveTrial,commitLaunch,structuredTrials});
 // Scope persisted receipts beyond the baseline Discovery transport contract.
 const scope=['epoch','discoveryId','discoveryRevision','catalogRevision','researchCatalogRevision','planId','assignmentId','taskId','learningGoal','effectId','researchRevision'];
 function checkReceipt(r,a){
  ok(r?.verified===true&&r.ownerId===a.actorId&&r.runId===a.runId&&r.attemptId===a.attemptId&&
   scope.every(k=>r[k]===a[k]),'DESIGN_COMPLETION_SCOPE');
 }
 const complete=discovery.createResearchCompletionService({authenticate,trials,structuredTrials,verifyCompletion:(record,b)=>record.trial===structuredKind?structuredEvidence(record,b,structuredTrials):researchEvidence(record,b),
  loadAttempt:async(actor,q)=>{
   const current=await withCatalogue(actor,await loadAttempt(actor,q)),a=current.attempt;
   const t=current.catalog.tasks.find(t=>t.id===a?.taskId);
   ok(a?.verified===true&&a.attemptId===q.attemptId&&a.actorId===actor.actorId&&a.runId===current.context.runId&&
    a.epoch===current.context.epoch&&a.catalogRevision===revision&&a.researchCatalogRevision===current.catalog.revision&&
    a.discoveryId===current.state?.id&&a.discoveryRevision===current.state?.revision&&current.state.ownerId===actor.actorId&&
    t?.status==='implemented'&&t.trial===a.trial&&t.learningGoals.includes(a.learningGoal)&&(t.researchKind==='foundation'?a.effectId===null&&t.effectIds.length===0:t.effectIds.includes(a.effectId)),'DESIGN_COMPLETION_ATTEMPT');
   if(current.priorReceipt)checkReceipt(current.priorReceipt,a);
   return current;
  },
  completeExisting:async(session,order,validate)=>{
   // The existing host owns the single CAS and must persist the exact scoped
   // receipt with its effect. The original service validates the result/record.
   const result=await completeExisting(session,structuredClone(order),validate);
   if(result?.committed===true)checkReceipt(result.receipt,order);
   return result;
  }});
 return Object.freeze({launch:existing.launch,evidence:existing.evidence,complete});
}
module.exports={createWorkshop,createSubmission,createDesignWorkshop};
