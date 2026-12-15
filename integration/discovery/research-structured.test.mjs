import test from 'node:test';
import A from 'node:assert/strict';
import {fixture} from './research-completion.fixture.mjs';
import {prepareResearchLaunch} from './research-launch.mjs';
import {planDiscoveryResearch} from './research-bridge.mjs';
import {createResearchCompletionService} from './research-completion.mjs';
const kind='arcane-structured-v1';
const keys=['actorId','runId','epoch','discoveryId','discoveryRevision','catalogRevision','researchCatalogRevision','planId','assignmentId','taskId','learningGoal','effectId','researchRevision'];
function setup(){
 const f=fixture(),x=f.current;
 x.catalog.tasks[0]={...x.catalog.tasks[0],effectIds:[],researchKind:'foundation'};
 x.assignment.tasks[0].effectId=null;
 x.attempt={...x.attempt,effectId:null,trial:kind};delete x.attempt.stage;
 x.attempt.structured={kind,seed:x.attempt.seed,binding:Object.fromEntries(keys.map(k=>[k,x.attempt[k]])),sourceCommit:'a'.repeat(40),modelRevision:'m1'};
 f.q.answer={frequency:2,angle:90};let checks=0,commits=0;
 const structuredTrials={check:(d,b,a)=>{checks++;A.deepEqual(d,x.attempt.structured);A(keys.every(k=>b[k]===d.binding[k]));return {valid:Object.keys(a).sort().join(',')==='angle,frequency'&&[1,2].includes(a.frequency)&&a.angle===90,success:a.frequency===2&&a.angle===90};}};
 const ports={...f.ports,structuredTrials,verifyCompletion:(r,b)=>({...r,researchRevision:r.revision}),
  completeExisting:async(_session,o,validate)=>{
   const record=o.success?{...o,confirmed:true,completionId:'C1',revision:o.researchRevision}:null;
   validate(record);commits++;
   const receipt={...o,verified:true,ownerId:o.actorId,saveRevision:o.expectedSaveRevision+1};
   x.priorReceipt=receipt;x.context.saveRevision=receipt.saveRevision;
   return {committed:true,receipt,record};
  }};
 return {...f,ports,checks:()=>checks,commits:()=>commits,api:createResearchCompletionService(ports)};
}
test('explicit foundation gate; no fake effects or ordinary blank effect IDs',()=>{
 const f=setup(),x=f.current;
 A.equal(planDiscoveryResearch(x).tasks[0].effectId,null);
 for(const patch of [{effectId:'invented'},{purpose:'effect'},{effectId:''}]){
  A.throws(()=>planDiscoveryResearch({...x,assignment:{...x.assignment,tasks:[{...x.assignment.tasks[0],...patch}]}}),/TASK_/);
 }
 const t=x.catalog.tasks[0];
 for(const p of [{researchKind:undefined},{effectIds:['001']}])A.throws(()=>planDiscoveryResearch({...x,catalog:{...x.catalog,tasks:[{...t,...p}]}}),/TASK_GOAL/);
});
test('existing completion commits structured answer and replays value-equivalent object without checking or awarding again',async()=>{
 const f=setup();A.equal((await f.api('P1',f.q)).success,true);A.equal(f.commits(),1);A.equal(f.checks(),1);
 A.equal((await f.api('P1',{...f.q,answer:{angle:90,frequency:2}})).replayed,true);A.equal(f.commits(),1);A.equal(f.checks(),1);
 await A.rejects(f.api('P1',{...f.q,answer:{frequency:1,angle:90}}),/ATTEMPT_REQUEST_REUSED/);
 f.current.context.epoch++;await A.rejects(f.api('P1',f.q),/ATTEMPT_REQUEST_REUSED/);
});
test('wrong valid answer commits once without evidence; invalid answer, wrong scope and absent trusted port fail closed',async()=>{
 const wrong=setup();A.equal((await wrong.api('P1',{...wrong.q,answer:{frequency:1,angle:90}})).success,false);A.equal(wrong.commits(),1);
 for(const answer of [4,[],{frequency:2,angle:90,success:true},{frequency:9,angle:90}]){
  const f=setup();await A.rejects(f.api('P1',{...f.q,answer}));A.equal(f.commits(),0);
 }
 const f=setup();await A.rejects(createResearchCompletionService({...f.ports,structuredTrials:undefined})('P1',f.q));A.equal(f.commits(),0);
 f.current.attempt.structured.binding.epoch=5;await A.rejects(f.api('P1',f.q),/STRUCTURED_ATTEMPT_BINDING/);A.equal(f.commits(),0);
});
test('historical scalar route remains scalar even if structured port is installed',async()=>{
 const f=fixture(),api=createResearchCompletionService({...f.ports,structuredTrials:{check(){throw Error('wrong route');}},trials:{weigh:(_s,a)=>({win:a===4}),mirror:()=>({win:false}),nodeRead:()=>({other:5})},verifyCompletion:r=>({...r,researchRevision:r.revision})});
 await A.rejects(api('P1',{...f.q,answer:{frequency:2}}),/RESEARCH_ANSWER_REQUEST/);
 A.equal((await api('P1',f.q)).success,true);
});
