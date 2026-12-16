import {createPaladinCrisis} from './paladin-crisis.mjs';
function runTests(create){
 const x=create({minDistinctIncidents:[1,2,3,4]});let n=0;
 const t=(a,b)=>{if(a!==b)throw Error("case "+(n+1)+": "+a+" != "+b);n++;};
 const adverse=(count,extra={})=>({kind:"adverse",verified:true,consumed:false,eventId:"event-"+count,incidentId:"i-"+count,incidentConsumed:false,distinctIncidentIds:Array.from({length:count},(_,i)=>"i-"+(i+1)),stageEligible:true,...extra});
 const event=(kind,extra={})=>({kind,verified:true,consumed:false,eventId:"event-"+kind,...extra});
 t(x.project(0).id,"stable");t(x.project(5).id,"fallen");t(x.project(-1),null);t(x.project("3"),null);t(x.project(6),null);
 for(let phase=0;phase<4;phase++){
  const r=x.plan(phase,adverse(phase+1));t(r.ok,true);t(r.next.phase,phase+1);t(r.receipt.incidentId,"i-"+(phase+1));
  if(phase>0)t(x.plan(phase,adverse(1)).ok,false);
 }
 t(x.plan(0,adverse(4)).next.phase,1);
 t(x.plan(0,adverse(1,{incidentConsumed:true})).ok,false);
 t(x.plan(0,adverse(1,{consumed:true})).ok,false);
 t(x.plan(0,adverse(1,{verified:false})).ok,false);
 t(x.plan(0,adverse(1,{distinctIncidentIds:["i-1","i-1"]})).ok,false);
 t(x.plan(0,adverse(1,{distinctIncidentIds:["other"]})).ok,false);
 t(x.plan(0,adverse(1,{stageEligible:false})).ok,false);
 t(x.plan(4,adverse(10)).ok,false);t(x.plan(5,adverse(10)).ok,false);
 t(x.project(2).weakeningReview,false);t(x.project(3).weakeningReview,true);t(x.project(3).restrictedAbilityReview,false);t(x.project(4).restrictedAbilityReview,true);
 t(x.project(4).fallChoiceAvailable,true);t(x.project(5).fallChoiceAvailable,false);
 t(x.plan(3,event("fall-choice",{playerConfirmed:true,stageEligible:true})).ok,false);
 t(x.plan(4,event("fall-choice",{playerConfirmed:false,stageEligible:true})).ok,false);
 t(x.plan(4,event("fall-choice",{playerConfirmed:true,stageEligible:false})).ok,false);
 t(x.plan(4,event("fall-choice",{playerConfirmed:true,stageEligible:true})).next.phase,5);
 for(let phase=1;phase<5;phase++)t(x.plan(phase,event("recovery",{restorationConfirmed:true})).next.phase,phase-1);
 t(x.plan(0,event("recovery",{restorationConfirmed:true})).ok,false);t(x.plan(5,event("recovery",{restorationConfirmed:true})).ok,false);
 t(x.plan(4,event("recovery",{restorationConfirmed:false})).ok,false);
 t(x.plan(5,event("reconsecration",{restorationConfirmed:true,playerConfirmed:false})).ok,false);
 t(x.plan(5,event("reconsecration",{restorationConfirmed:false,playerConfirmed:true})).ok,false);
 t(x.plan(5,event("reconsecration",{restorationConfirmed:true,playerConfirmed:true})).next.phase,4);
 t(x.plan(4,event("reconsecration",{restorationConfirmed:true,playerConfirmed:true})).ok,false);
 t(x.plan(2,event("unknown")).ok,false);
 for(const minDistinctIncidents of [[1,1,1,1],[0,2,3,4],[1,2,3],[1,2,3,3],[1,2,3,Infinity]]){
  let bad=false;try{create({minDistinctIncidents})}catch{bad=true}t(bad,true);
 }
 return n;
}
console.log(`${runTests(createPaladinCrisis)} crisis assertions passed`);
