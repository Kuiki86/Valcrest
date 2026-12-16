import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classifyRevocation,planRevocation,checkCleanup} from './revocation.mjs';
function cases({classifyRevocation,planRevocation,checkCleanup},a){
 const decision={confirmed:true,decisionId:"R1",discoveryId:"D1",ownerId:"P1",profileId:"exp1",discoveryRevision:2,reason:"exploit"};
 const e={instanceId:"E1",origin:"experimental",ownerId:"P1",discoveryId:"D1",profileId:"exp1",discoveryRevision:2,engineId:"shield",terminationOperationId:"end",active:true,bounded:true};
 const snapshot={saveRevision:7,epoch:3,complete:true,effects:[e]};
 const plan=(d=decision,s=snapshot)=>planRevocation(d,s);
 const receipt={decisionId:"R1",discoveryId:"D1",ownerId:"P1",profileId:"exp1",discoveryRevision:2,expectedRevision:7,epoch:3,committedRevision:8,committed:true,researchPreserved:true,masteryPreserved:true,rewardsGranted:false,results:[{instanceId:"E1",engineId:"shield",operationId:"end",status:"terminated"}]};
 return [
 ["balance expires",()=>a.equal(plan({...decision,reason:"balance"}).actions[0].action,"expire")],
 ["exploit terminates",()=>a.equal(plan().actions[0].action,"terminate")],
 ["critical bug terminates",()=>a.equal(plan({...decision,reason:"critical-error"}).mode,"terminate")],
 ["new use blocked for balance",()=>a.equal(classifyRevocation({...decision,reason:"balance"}).blockNewUses,true)],
 ["research preserved",()=>a.equal(plan().preserveResearch,true)],
 ["mastery preserved",()=>a.equal(plan().preserveMastery,true)],
 ["official effects excluded",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,origin:"official"}]}).actions.length,0)],
 ["other owner excluded",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,ownerId:"P2"}]}).actions.length,0)],
 ["other profile excluded",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,profileId:"other"}]}).actions.length,0)],
 ["other revision excluded",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,discoveryRevision:1}]}).actions.length,0)],
 ["other discovery excluded",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,discoveryId:"D2"}]}).actions.length,0)],
 ["already inactive excluded",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,active:false}]}).actions.length,0)],
 ["unbounded cannot expire silently",()=>a.equal(plan({...decision,reason:"balance"},{...snapshot,effects:[{...e,bounded:false}]}).status,"review-required")],
 ["missing inventory blocks",()=>a.equal(plan(decision,{...snapshot,complete:false}).status,"blocked-inventory")],
 ["critical pauses affected processing",()=>a.equal(plan().pauseAffectedProcessing,true)],
 ["ordinary finite effects continue",()=>a.equal(plan({...decision,reason:"balance"}).pauseAffectedProcessing,false)],
 ["unknown reason rejected",()=>a.throws(()=>plan({...decision,reason:"unknown"}))],
 ["unconfirmed rejected",()=>a.throws(()=>plan({...decision,confirmed:false}))],
 ["duplicate effect rejected",()=>a.throws(()=>plan(decision,{...snapshot,effects:[e,e]}))],
 ["missing provenance rejected",()=>a.throws(()=>plan(decision,{...snapshot,effects:[{...e,profileId:null}]}))],
 ["deterministic order",()=>a.equal(plan(decision,{...snapshot,effects:[{...e,instanceId:"E2"},e]}).actions[0].instanceId,"E1")],
 ["receipt confirmed",()=>a.equal(checkCleanup(plan(),receipt).status,"confirmed")],
 ["already ended safe",()=>a.equal(checkCleanup(plan(),{...receipt,results:[{...receipt.results[0],status:"already-ended"}]}).status,"confirmed")],
 ["missing cleanup incomplete",()=>a.equal(checkCleanup(plan(),{...receipt,results:[]}).status,"incomplete")],
 ["wrong operation blocked",()=>a.equal(checkCleanup(plan(),{...receipt,results:[{...receipt.results[0],operationId:"wrong"}]}).status,"unconfirmed")],
 ["foreign effect receipt blocked",()=>a.equal(checkCleanup(plan(),{...receipt,results:[{...receipt.results[0],instanceId:"other"}]}).status,"unconfirmed")],
 ["duplicate receipt blocked",()=>a.equal(checkCleanup(plan(),{...receipt,results:[...receipt.results,...receipt.results]}).status,"unconfirmed")],
 ["stale epoch blocked",()=>a.equal(checkCleanup(plan(),{...receipt,epoch:2}).status,"unconfirmed")],
 ["uncommitted blocked",()=>a.equal(checkCleanup(plan(),{...receipt,committed:false}).status,"unconfirmed")],
 ["lost mastery blocked",()=>a.equal(checkCleanup(plan(),{...receipt,masteryPreserved:false}).status,"unconfirmed")],
 ["no new rewards",()=>a.equal(checkCleanup(plan(),{...receipt,rewardsGranted:true}).status,"unconfirmed")],
 ["ordinary expiry no forced cleanup",()=>a.throws(()=>checkCleanup(plan({...decision,reason:"balance"}),receipt))],
 ["input untouched",()=>{const before=JSON.stringify(snapshot);plan();a.equal(JSON.stringify(snapshot),before)}]
 ];
}
for(const [name,fn] of cases({classifyRevocation,planRevocation,checkCleanup},assert)) test(name,fn);
