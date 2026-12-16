import {createFallenTransitions} from './fallen-transitions.mjs';
function runTests(create){
 const requirements=[{kind:"quest",id:"quest-fixture"},{kind:"exam",id:"exam-fixture"},{kind:"ritual",id:"ritual-fixture"}];
 const policy=[{from:"shadow",to:"penitent",requirements},{from:"penitent",to:"oathless",requirements:[{kind:"quest",id:"other-quest"}]}];
 const x=create(policy);let n=0;
 const t=(actual,expected)=>{if(actual!==expected)throw Error(`case ${n+1}: ${actual} != ${expected}`);n++};
 const s={phase:5,selectedRouteId:"shadow",eligibleRouteIds:["penitent","oathless"],knowledge:{wisdom:4},abilities:["old-ability"]};
 const proofs=requirements.map((r,i)=>({...r,receiptId:"proof-"+i,verified:true,consumed:false,from:"shadow",to:"penitent"}));
 const e={verified:true,consumed:false,playerConfirmed:true,eventId:"choice-1",from:"shadow",to:"penitent",proofs};
 const p=x.plan(s,e);t(p.ok,true);t(p.routeId,"penitent");t(p.previousRouteId,"shadow");t(p.receipt.proofReceiptIds.length,3);t(p.recomputeRouteEntitlements,true);t(s.selectedRouteId,"shadow");t(s.knowledge.wisdom,4);t(s.abilities[0],"old-ability");t("knowledge" in p,false);t("abilities" in p,false);
 for(const a of [{...s,phase:4},{...s,selectedRouteId:null},{...s,eligibleRouteIds:["penitent","penitent"]},{...s,selectedRouteId:"unknown"},null])t(x.plan(a,e).ok,false);
 for(const a of [{...e,verified:false},{...e,consumed:true},{...e,playerConfirmed:false},{...e,eventId:""},{...e,from:"blood"},{...e,to:"shadow"},{...e,to:"void"},{...e,to:"oathless"},{...e,proofs:undefined},{...e,proofs:[]}])t(x.plan(s,a).ok,false);
 t(x.plan({...s,eligibleRouteIds:[]},e).reason,"route-unavailable");
 for(const bad of [{verified:false},{consumed:true},{from:"blood"},{to:"void"},{receiptId:""},{id:"bad"},{kind:"other"},{receiptId:proofs[1].receiptId},{kind:proofs[1].kind,id:proofs[1].id}]){
  t(x.plan(s,{...e,proofs:[{...proofs[0],...bad},...proofs.slice(1)]}).ok,false);
 }
 t(x.plan(s,{...e,proofs:proofs.slice(1)}).ok,false);
 t(x.plan(s,{...e,proofs:[...proofs,{...proofs[0],id:"extra",receiptId:"extra"}]}).ok,false);
 t(x.plan(s,{...e,proofs:[...proofs].reverse()}).ok,true);
 const s2={phase:5,selectedRouteId:"penitent",eligibleRouteIds:["oathless"]};
 const e2={...e,from:"penitent",to:"oathless",proofs:[{kind:"quest",id:"other-quest",receiptId:"next-proof",verified:true,consumed:false,from:"penitent",to:"oathless"}]};
 t(x.plan(s2,e2).ok,true);t(x.plan(s2,{...e2,to:"shadow"}).ok,false);
 for(const bad of [null,[{from:"shadow",to:"shadow",requirements}],[{from:"bad",to:"penitent",requirements}],[{from:"shadow",to:"penitent",requirements:[]}],[{from:"shadow",to:"penitent",requirements:[{kind:"ritual",id:"r"}]}],[{from:"shadow",to:"penitent",requirements:[requirements[0],requirements[0]]}],[policy[0],policy[0]]]){
  let rejected=false;try{create(bad)}catch{rejected=true}t(rejected,true);
 }
 requirements[0].id="changed";t(x.plan(s,e).ok,true);
 t(create([]).plan(s,e).reason,"transition-not-configured");
 return n;
}
console.log(`${runTests(createFallenTransitions)} transition assertions passed`);
