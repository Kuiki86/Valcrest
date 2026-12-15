import {createExorcismPlanner} from './exorcism.mjs';
function runTests(create){
 const x=create();let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 const proof=["diagnosisConfirmed","protectionConfirmed","bindingAssessed","bindingReleased","sealConfirmed","aftercareConfirmed"];
 const initial={ritualId:"r",hostId:"h",bindingId:"b",stage:0,aborted:false};
 const evidence=s=>({verified:true,consumed:false,eventId:"event-"+s.stage,ritualId:s.ritualId,hostId:s.hostId,bindingId:s.bindingId,stage:s.stage,kind:"advance",[proof[s.stage]]:true});
 let s=initial;
 for(let i=0;i<6;i++){
  const e=evidence(s);t(x.project(s).complete,false);t(x.plan(s,{...e,[proof[i]]:false}).ok,false);
  const r=x.plan(s,e);t(r.ok,true);t(r.next.stage,i+1);t(r.receipt.bindingId,"b");t(s.stage,i);s=r.next;
 }
 t(x.project(s).complete,true);t(x.plan(s,evidence(s)).ok,false);
 t(x.plan(initial,{...evidence(initial),stage:3}).ok,false);
 for(const bad of [{verified:false},{consumed:true},{eventId:""},{ritualId:"other"},{hostId:"other"},{bindingId:"other"},{kind:"unknown"}])t(x.plan(initial,{...evidence(initial),...bad}).ok,false);
 for(const bad of [{...initial,stage:-1},{...initial,stage:7},{...initial,bindingId:""},{...initial,aborted:undefined},null])t(x.project(bad),null);
 const abort={...evidence(initial),kind:"abort",abortConfirmed:true};
 const a=x.plan(initial,abort);t(a.ok,true);t(a.next.aborted,true);t(a.next.stage,0);t(a.nativeReview,"cleanup-and-aftercare");t(x.plan(a.next,evidence(a.next)).ok,false);t(x.plan(initial,{...abort,abortConfirmed:false}).ok,false);
 t(x.plan({...initial,stage:3},{...evidence({...initial,stage:3}),bindingReleased:false,diagnosisConfirmed:true}).ok,false);
 return n;
}
console.log(`${runTests(createExorcismPlanner)} exorcism assertions passed`);
