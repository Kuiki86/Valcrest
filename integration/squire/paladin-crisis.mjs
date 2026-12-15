// VIRTUE-02a: isolated crisis stage planner; no game defaults, class mutation or spell grants.
export function createPaladinCrisis(policy){
 const phases=Object.freeze(["stable","doubt","conflict","fading-light","broken-vow","fallen"]);
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const validPhase=x=>Number.isSafeInteger(x)&&x>=0&&x<=5;
 const minima=policy?.minDistinctIncidents;
 if(!Array.isArray(minima)||minima.length!==4||minima.some((n,i)=>!Number.isSafeInteger(n)||n<1||(i>0&&n<=minima[i-1])))throw TypeError("crisis policy");
 const limits=[...minima];
 function project(phase){
  if(!validPhase(phase))return null;
  return {phase,id:phases[phase],narrativeDoubt:phase>=1,npcReactionEligible:phase>=2,weakeningReview:phase>=3,restrictedAbilityReview:phase>=4,fallChoiceAvailable:phase===4,fallen:phase===5,recoveryAvailable:phase>0};
 }
 // Private transaction planner. The host resolves canonical incident groups,
 // meaningful world outcomes, policy eligibility and consumed receipts from
 // the existing save. Never accept these assertions from DM/player input.
 // No class rewrite, spell mutation, knowledge change or persistence here.
 function plan(phase,event){
  if(!validPhase(phase))return {ok:false,reason:"phase"};
  if(event?.verified!==true||event.consumed!==false||!id(event.eventId))return {ok:false,reason:"evidence"};
  let next=phase;
  if(event.kind==="adverse"){
   if(phase>=4)return {ok:false,reason:"choice-or-recovery"};
   const history=event.distinctIncidentIds;
   if(event.incidentConsumed!==false||!id(event.incidentId)||!Array.isArray(history)||!history.every(id)||new Set(history).size!==history.length||!history.includes(event.incidentId))return {ok:false,reason:"incidents"};
   if(event.stageEligible!==true||history.length<limits[phase])return {ok:false,reason:"threshold"};
   next=phase+1;
  }else if(event.kind==="fall-choice"){
   if(phase!==4||event.playerConfirmed!==true||event.stageEligible!==true)return {ok:false,reason:"choice"};
   next=5;
  }else if(event.kind==="recovery"){
   if(phase===0||phase===5||event.restorationConfirmed!==true)return {ok:false,reason:"recovery"};
   next=phase-1;
  }else if(event.kind==="reconsecration"){
   if(phase!==5||event.playerConfirmed!==true||event.restorationConfirmed!==true)return {ok:false,reason:"recovery"};
   next=4;
  }else return {ok:false,reason:"kind"};
  return {ok:true,next:project(next),receipt:{eventId:event.eventId,kind:event.kind,from:phase,to:next,...(event.kind==="adverse"?{incidentId:event.incidentId}:{})}};
 }
 return Object.freeze({project,plan});
}
