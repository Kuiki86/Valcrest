import {prepareResearchLaunch} from './research-launch.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>structuredClone(x);
const stable=['actorId','runId','epoch','discoveryId','discoveryRevision','catalogRevision','planId','researchCatalogRevision','assignmentId','taskId','learningGoal','effectId','researchRevision'];
function validRequest(q){
 check(q&&Object.keys(q).length===5&&Object.keys(q).every(k=>['requestId','attemptId','expectedRunId','expectedSaveRevision','answer'].includes(k))&&[q.requestId,q.attemptId,q.expectedRunId].every(id)&&rev(q.expectedSaveRevision)&&Number.isInteger(q.answer),'RESEARCH_ANSWER_REQUEST');
}
// Only the existing Spellcraft trial implementation calculates an answer.
// There is no independent physics model, XP formula or skill unlock here.
export function evaluateSharedTrial(trials,attempt,answer){
 check(trials&&['weigh','mirror','nodeRead'].every(k=>typeof trials[k]==='function')&&Number.isInteger(attempt.stage)&&attempt.stage>=0&&attempt.stage<=2,'TRIAL_ENGINE');
 if(attempt.trial==='weigh'){check(answer>=1&&answer<=4,'ANSWER_RANGE');return trials.weigh(attempt.stage,answer).win===true;}
 if(attempt.trial==='mirror'){check(answer>=1&&answer<=5,'ANSWER_RANGE');return trials.mirror(attempt.stage,answer).win===true;}
 check(attempt.trial==='nodeRead'&&answer>=1&&answer<=100,'ANSWER_RANGE');
 return trials.nodeRead(attempt.stage).other===answer;
}
export function prepareResearchCompletion({actorId,request,attempt,...input}){
 validRequest(request);
 check(attempt?.verified===true&&attempt.status==='open'&&attempt.attemptId===request.attemptId&&attempt.actorId===actorId&&attempt.runId===request.expectedRunId&&rev(attempt.expectedSaveRevision)&&attempt.expectedSaveRevision<request.expectedSaveRevision&&rev(attempt.seed)&&attempt.seed<=4294967295&&Number.isInteger(attempt.helpLevel)&&attempt.helpLevel>=0&&attempt.helpLevel<=3,'ATTEMPT_BINDING');
 const binding=prepareResearchLaunch({...input,actorId,request:{requestId:request.requestId,discoveryId:attempt.discoveryId,assignmentId:attempt.assignmentId,planId:attempt.planId,expectedSaveRevision:request.expectedSaveRevision,expectedRunId:request.expectedRunId}});
 check(stable.every(k=>attempt[k]===binding[k]),'ATTEMPT_STALE');
 return {...binding,attemptId:attempt.attemptId,trial:attempt.trial,stage:attempt.stage,seed:attempt.seed,helpLevel:attempt.helpLevel,answer:request.answer};
}
function receiptMatches(r,actor,q){
 return r?.verified===true&&r.ownerId===actor&&r.runId===q.expectedRunId&&r.attemptId===q.attemptId&&r.requestId===q.requestId&&r.answer===q.answer&&r.expectedSaveRevision===q.expectedSaveRevision&&r.saveRevision===q.expectedSaveRevision+1&&typeof r.success==='boolean';
}
function publicResult(r,replayed){return {attemptId:r.attemptId,success:r.success,saveRevision:r.saveRevision,replayed};}
export function createResearchCompletionService({authenticate,loadAttempt,completeExisting,trials,verifyCompletion}){
 check([authenticate,loadAttempt,completeExisting,verifyCompletion].every(f=>typeof f==='function'),'COMPLETION_PORTS');
 return async(session,input)=>{
  const q=copy(input??null);validRequest(q);
  const actor=await authenticate(session);check(id(actor?.actorId),'AUTH');
  const current=await loadAttempt(actor,q);
  check(current?.context?.verified===true&&current.context.ownerId===actor.actorId&&current.context.runId===q.expectedRunId,'ATTEMPT_CONTEXT');
  if(current?.priorReceipt){check(receiptMatches(current.priorReceipt,actor.actorId,q)&&current.context.saveRevision>=current.priorReceipt.saveRevision,'ATTEMPT_REQUEST_REUSED');return publicResult(current.priorReceipt,true);}
  const order=prepareResearchCompletion({...current,actorId:actor.actorId,request:q});
  const success=evaluateSharedTrial(trials,order,order.answer);
  const expected={...order,success};
  // Existing authenticated workshop owns cost/one-time XP and completion
  // receipt. It must recheck the complete order and commit via native CAS.
  // Validate record BEFORE commit inside that transaction, then check reload.
  const validateRecord=record=>{
   if(!success){check(record==null,'UNEXPECTED_COMPLETION_RECORD');return true;}
   check(record?.trial===order.trial&&record.stage===order.stage&&record.seed===order.seed&&record.answer===order.answer&&record.helpLevel===order.helpLevel,'COMPLETION_TRIAL_BINDING');
   const b=Object.fromEntries(['actorId','discoveryId','discoveryRevision','catalogRevision','learningGoal','effectId','researchRevision'].map(k=>[k,order[k]]));
   const r=verifyCompletion(copy(record),b);
   check(r?.success===true&&r.completionId===record.completionId&&Object.keys(b).every(k=>r[k]===b[k]),'COMPLETION_EVIDENCE');
   return true;
  };
  let checked=false;
  const result=await completeExisting(session,copy(expected),record=>{validateRecord(record);checked=true;return true;});
  check(checked&&result?.committed===true&&receiptMatches(result.receipt,actor.actorId,q)&&result.receipt.success===success,'COMPLETION_CONFLICT');
  validateRecord(result.record??null);
  return publicResult(result.receipt,false);
 };
}
