import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateBalance,planSimulation,assessSimulation} from './validation.mjs';
function cases({evaluateBalance,planSimulation,assessSimulation},a){
 const input={discoveryRevision:0,catalogRevision:"r1",profile:{damagePerAction:10},comparators:[{id:"A",catalogRevision:"r1",status:"implemented",metrics:{damagePerAction:8}},{id:"B",catalogRevision:"r1",status:"implemented",metrics:{damagePerAction:12}}],policy:{id:"test",version:"0.1",requiredMetrics:["damagePerAction"],ranges:{damagePerAction:{minRatio:.8,maxRatio:1.2}}}};
 const plan=()=>planSimulation({discoveryId:"D",discoveryRevision:0,catalogRevision:"r1",seeds:[1,2],requiredScenarios:["single-target","save-reload"]});
 const receipts=p=>p.runs.map(r=>({runId:r.runId,discoveryId:"D",discoveryRevision:0,catalogRevision:"r1",engineRevision:"engine1",status:"pass",liveMutation:false,rewardGranted:false}));
 return [
 ["reference median",()=>a.equal(evaluateBalance(input).findings[0].median,10)],
 ["within bounds",()=>a.equal(evaluateBalance(input).status,"within-configured-bounds")],
 ["overpowered candidate",()=>a.equal(evaluateBalance({...input,profile:{damagePerAction:100}}).status,"adjustment-needed")],
 ["no reference",()=>a.equal(evaluateBalance({...input,comparators:[]}).status,"missing-comparators")],
 ["missing metric",()=>a.equal(evaluateBalance({...input,profile:{}}).status,"incomplete")],
 ["prototype not a production reference",()=>a.throws(()=>evaluateBalance({...input,comparators:[{...input.comparators[0],status:"prototype"}]}))],
 ["stale reference rejected",()=>a.throws(()=>evaluateBalance({...input,comparators:[{...input.comparators[0],catalogRevision:"old"}]}))],
 ["duplicate reference rejected",()=>a.throws(()=>evaluateBalance({...input,comparators:[input.comparators[0],input.comparators[0]]}))],
 ["seeded plan",()=>a.equal(plan().runs.length,4)],
 ["repeatable plan",()=>a.equal(JSON.stringify(plan()),JSON.stringify(plan()))],
 ["missing simulation receipt",()=>a.equal(assessSimulation(plan(),[]).status,"incomplete")],
 ["all pass",()=>{const p=plan();a.equal(assessSimulation(p,receipts(p)).status,"passed")}],
 ["no live mutations",()=>{const p=plan(),r=receipts(p);r[0].liveMutation=true;a.equal(assessSimulation(p,r).status,"failed")}],
 ["no real rewards",()=>{const p=plan(),r=receipts(p);r[0].rewardGranted=true;a.equal(assessSimulation(p,r).status,"failed")}],
 ["unsupported not passed",()=>{const p=plan(),r=receipts(p);r[0].status="unsupported";a.equal(assessSimulation(p,r).status,"incomplete")}],
 ["stale simulation rejected",()=>{const p=plan(),r=receipts(p);r[0].catalogRevision="old";a.throws(()=>assessSimulation(p,r))}],
 ["duplicate receipt rejected",()=>{const p=plan(),r=receipts(p);a.throws(()=>assessSimulation(p,[...r,r[0]]))}],
 ["failed receipt overrides missing",()=>{const p=plan(),r=receipts(p).slice(0,1);r[0].status="fail";a.equal(assessSimulation(p,r).status,"failed")}]
 ];
}
for(const [name,fn] of cases({evaluateBalance,planSimulation,assessSimulation},assert)) test(name,fn);
