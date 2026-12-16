// HOLY-03a: verified ritual progression; no native effect or binding mutation.
export function createExorcismPlanner(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const stages=Object.freeze(["diagnosis","preparation","confrontation","expulsion","sealing","aftercare","complete"]);
 const requirements=["diagnosisConfirmed","protectionConfirmed","bindingAssessed","bindingReleased","sealConfirmed","aftercareConfirmed"];
 function project(state){
  if(!id(state?.ritualId)||!id(state.hostId)||!id(state.bindingId)||!Number.isInteger(state.stage)||state.stage<0||state.stage>=stages.length||typeof state.aborted!=="boolean")return null;
  return {stage:state.stage,name:stages[state.stage],aborted:state.aborted,complete:state.stage===6&&!state.aborted};
 }
 // Private host planner, not a ritual engine or effect applier.
 // Evidence represents verified native results, not player/DM assertions.
 function plan(s,e){
  const v=project(s),no=reason=>({ok:false,reason});
  if(!v||v.aborted||v.complete)return no("state");
  if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||e.ritualId!==s.ritualId||e.hostId!==s.hostId||e.bindingId!==s.bindingId||e.stage!==s.stage)return no("evidence");
  if(e.kind==="abort"){
   if(e.abortConfirmed!==true)return no("abort");
   return {ok:true,next:{...s,aborted:true},receipt:{eventId:e.eventId,ritualId:s.ritualId,bindingId:s.bindingId,from:s.stage,to:s.stage,kind:"abort"},nativeReview:"cleanup-and-aftercare"};
  }
  if(e.kind!=="advance")return no("kind");
  if(e[requirements[s.stage]]!==true)return no("stage-proof");
  const next={ritualId:s.ritualId,hostId:s.hostId,bindingId:s.bindingId,stage:s.stage+1,aborted:false};
  return {ok:true,next,receipt:{eventId:e.eventId,ritualId:s.ritualId,bindingId:s.bindingId,from:s.stage,to:next.stage,kind:"advance"}};
 }
 return Object.freeze({project,plan});
}
