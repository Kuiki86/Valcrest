'use strict';
// UI transport for the existing native workshop. No solver, seed, cost or
// permission is accepted from the view. Scope comes from the current host.
function createWorkshopView({workshop,readScope,newId}){
 if(!workshop?.enabled||typeof readScope!=='function'||typeof newId!=='function')throw Error('RESEARCH_VIEW_HOST');
 let active=null,busy=false;
 const run=async fn=>{if(busy)throw Error('RESEARCH_VIEW_BUSY');busy=true;try{return await fn();}finally{busy=false;}};
 function request(){const s=readScope();if(typeof s?.runId!=='string'||!Number.isSafeInteger(s.saveRevision)||s.saveRevision<0)throw Error('RESEARCH_VIEW_SCOPE');return {requestId:newId(),expectedRunId:s.runId,expectedSaveRevision:s.saveRevision};}
 const check=()=>{if(!active||readScope().runId!==active.runId)throw Error('RESEARCH_VIEW_STALE');return active;};
 return Object.freeze({
  list:()=>workshop.listResearch(),
  open:row=>run(async()=>{if(active)throw Error('RESEARCH_VIEW_ACTIVE');const q=request();const r=await workshop.openResearch({...q,discoveryId:row.discoveryId,planId:row.planId,assignmentId:row.assignmentId});
   if(!r?.attemptId||!r.prompt||!Number.isInteger(r.helpLevel)||r.helpLevel<0||r.helpLevel>3)throw Error('RESEARCH_VIEW_RECEIPT');
   active={attemptId:r.attemptId,runId:q.expectedRunId,helpLevel:r.helpLevel};return structuredClone(r);}),
  help:level=>run(async()=>{const a=check();if(!Number.isInteger(level)||level<1||level>3||level>a.helpLevel+1)throw Error('RESEARCH_VIEW_HELP');
   const r=await workshop.helpResearch({...request(),attemptId:a.attemptId,level});if(r?.attemptId!==a.attemptId||!Number.isInteger(r.helpLevel)||r.helpLevel<Math.max(level,a.helpLevel)||r.helpLevel>3)throw Error('RESEARCH_VIEW_RECEIPT');a.helpLevel=r.helpLevel;return structuredClone(r);}),
  submit:answer=>run(async()=>{const a=check();const r=await workshop.completeResearch({...request(),attemptId:a.attemptId,answer:structuredClone(answer)});
   if(r?.attemptId!==a.attemptId||typeof r.success!=='boolean'||typeof r.retryAllowed!=='boolean'||r.success&&r.retryAllowed)throw Error('RESEARCH_VIEW_RECEIPT');
   if(r.success||!r.retryAllowed)active=null;return {...r,status:r.success?'completed':'incorrect'};}),
  abort:()=>run(async()=>{const a=check(),r=await workshop.abortResearch({...request(),attemptId:a.attemptId});if(r?.attemptId!==a.attemptId||r.status!=='aborted')throw Error('RESEARCH_VIEW_RECEIPT');active=null;return r;}),
  close:()=>{if(busy)throw Error('RESEARCH_VIEW_BUSY');active=null;}
 });
}
if(typeof module==='object')module.exports={createWorkshopView};else globalThis.ValcrestResearchWorkshopView=Object.freeze({createWorkshopView});
