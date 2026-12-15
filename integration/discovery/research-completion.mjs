import {prepareResearchLaunch} from './research-launch.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>structuredClone(x);
const stable=['actorId','runId','epoch','discoveryId','discoveryRevision','catalogRevision','planId','researchCatalogRevision','assignmentId','taskId','learningGoal','effectId','researchRevision'];
// Structured answers are opt-in through the existing trusted host, not
// a second completion service. Keep the historical scalar request contract.
const structuredKind='arcane-structured-v1';
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const primitive=x=>x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)||typeof x==='string'&&x.length<=512;
const answerObject=x=>plain(x)&&Object.keys(x).length>0&&Object.keys(x).length<=64&&Reflect.ownKeys(x).length===Object.keys(x).length&&Object.entries(x).every(([k,v])=>id(k)&&!['__proto__','constructor','prototype'].includes(k)&&(primitive(v)||Array.isArray(v)&&v.length<=64&&Array.from(v).every(primitive)));
function sameData(a,b){
 if(a===b)return true;
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>sameData(x,b[i]));
 if(!plain(a)||!plain(b))return false;
 const ak=Object.keys(a).sort(),bk=Object.keys(b).sort();
 return ak.length===bk.length&&ak.every((k,i)=>k===bk[i]&&sameData(a[k],b[k]));
}
function validRequest(q,structured=false){
 check(q&&Object.keys(q).length===5&&Object.keys(q).every(k=>['requestId','attemptId','expectedRunId','expectedSaveRevision','answer'].includes(k))&&[q.requestId,q.attemptId,q.expectedRunId].every(id)&&rev(q.expectedSaveRevision)&&(Number.isInteger(q.answer)||structured&&answerObject(q.answer)),'RESEARCH_ANSWER_REQUEST');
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
export function prepareResearchCompletion({actorId,request,attempt,structuredTrials,...input}){
 const structured=attempt?.trial===structuredKind;
 validRequest(request,structured&&typeof structuredTrials?.check==='function');
 check(structured?answerObject(request.answer)&&typeof structuredTrials?.check==='function':Number.isInteger(request.answer),'RESEARCH_ANSWER_REQUEST');
 check(attempt?.verified===true&&attempt.status==='open'&&attempt.attemptId===request.attemptId&&attempt.actorId===actorId&&attempt.runId===request.expectedRunId&&rev(attempt.expectedSaveRevision)&&attempt.expectedSaveRevision<request.expectedSaveRevision&&rev(attempt.seed)&&attempt.seed<=4294967295&&Number.isInteger(attempt.helpLevel)&&attempt.helpLevel>=0&&attempt.helpLevel<=3,'ATTEMPT_BINDING');
 const binding=prepareResearchLaunch({...input,actorId,request:{requestId:request.requestId,discoveryId:attempt.discoveryId,assignmentId:attempt.assignmentId,planId:attempt.planId,expectedSaveRevision:request.expectedSaveRevision,expectedRunId:request.expectedRunId}});
 check(stable.every(k=>attempt[k]===binding[k]),'ATTEMPT_STALE');
 if(structured){
  check(attempt.structured?.kind===structuredKind&&attempt.structured.seed===attempt.seed&&attempt.structured.binding&&stable.every(k=>attempt.structured.binding[k]===binding[k]),'STRUCTURED_ATTEMPT_BINDING');
 }
 return {...binding,attemptId:attempt.attemptId,trial:attempt.trial,...(structured?{structured:copy(attempt.structured)}:{stage:attempt.stage}),seed:attempt.seed,helpLevel:attempt.helpLevel,answer:copy(request.answer)};
}
function receiptMatches(r,actor,q){
 return r?.verified===true&&r.ownerId===actor&&r.runId===q.expectedRunId&&r.attemptId===q.attemptId&&r.requestId===q.requestId&&sameData(r.answer,q.answer)&&r.expectedSaveRevision===q.expectedSaveRevision&&r.saveRevision===q.expectedSaveRevision+1&&typeof r.success==='boolean';
}
function publicResult(r,replayed){return {attemptId:r.attemptId,success:r.success,saveRevision:r.saveRevision,replayed};}
export function createResearchCompletionService({authenticate,loadAttempt,completeExisting,trials,verifyCompletion,structuredTrials}){
 check([authenticate,loadAttempt,completeExisting,verifyCompletion].every(f=>typeof f==='function'),'COMPLETION_PORTS');
 return async(session,input)=>{
  const q=copy(input??null);validRequest(q,typeof structuredTrials?.check==='function');
  const actor=await authenticate(session);check(id(actor?.actorId),'AUTH');
  const current=await loadAttempt(actor,q);
  check(current?.context?.verified===true&&current.context.ownerId===actor.actorId&&current.context.runId===q.expectedRunId,'ATTEMPT_CONTEXT');
  if(current?.priorReceipt){
   const r=current.priorReceipt;
   check(receiptMatches(r,actor.actorId,q)&&current.context.saveRevision>=r.saveRevision,'ATTEMPT_REQUEST_REUSED');
   if(answerObject(q.answer)){
    const a=current.attempt;
    check(typeof structuredTrials?.check==='function'&&a?.verified===true&&a.trial===structuredKind&&r.trial===structuredKind&&a.attemptId===q.attemptId&&
     a.actorId===actor.actorId&&a.runId===current.context.runId&&a.epoch===current.context.epoch&&a.catalogRevision===current.context.catalogRevision&&
     stable.every(k=>r[k]===a[k])&&sameData(r.structured,a.structured)&&r.seed===a.seed,'ATTEMPT_REQUEST_REUSED');
   }
   return publicResult(r,true);
  }
  const order=prepareResearchCompletion({...current,actorId:actor.actorId,request:q,structuredTrials});
  const structured=order.trial===structuredKind;
  let success;
  if(structured){
   const result=structuredTrials.check(copy(order.structured),copy(order),copy(order.answer));
   check(result?.valid===true&&typeof result.success==='boolean','STRUCTURED_ANSWER_INVALID');
   success=result.success;
  }else success=evaluateSharedTrial(trials,order,order.answer);
  const expected={...order,success};
  // Existing authenticated workshop owns cost/one-time XP and completion
  // receipt. It must recheck the complete order and commit via native CAS.
  // Validate record BEFORE commit inside that transaction, then check reload.
  const validateRecord=record=>{
   if(!success){check(record==null,'UNEXPECTED_COMPLETION_RECORD');return true;}
   check(record?.trial===order.trial&&record.seed===order.seed&&sameData(record.answer,order.answer)&&record.helpLevel===order.helpLevel&&
    (structured?sameData(record.structured,order.structured)&&stable.every(k=>record[k]===order[k]):record.stage===order.stage),'COMPLETION_TRIAL_BINDING');
   const b=Object.fromEntries((structured?stable:['actorId','discoveryId','discoveryRevision','catalogRevision','learningGoal','effectId','researchRevision']).map(k=>[k,order[k]]));
   const r=verifyCompletion(copy(record),b);
   check(r?.success===true&&r.completionId===record.completionId&&Object.keys(b).every(k=>r[k]===b[k]),'COMPLETION_EVIDENCE');
   return true;
  };
  let checked=false;
  const result=await completeExisting(session,copy(expected),record=>{validateRecord(record);checked=true;return true;});
  check(checked&&result?.committed===true&&receiptMatches(result.receipt,actor.actorId,q)&&result.receipt.success===success&&
   (!structured||result.receipt.trial===structuredKind&&result.receipt.seed===order.seed&&stable.every(k=>result.receipt[k]===order[k])&&sameData(result.receipt.structured,order.structured)),'COMPLETION_CONFLICT');
  validateRecord(result.record??null);
  return publicResult(result.receipt,false);
 };
}
