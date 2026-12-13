import {test} from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createDiscovery} from './discovery.mjs';
import {weights,gates} from './quality.mjs';
import {advanceDiscovery,inspectDiscovery,createDiscoveryService} from './workflow.mjs';

export function workflowCases({createRegistry,createDiscovery,weights,gates,advanceDiscovery,inspectDiscovery,createDiscoveryService},A){
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'water',kind:'magic',assetId:'fx_water',mentorIds:['mentor1']}],capabilities:[{id:'force',status:'implemented'}]});
 const draft={kind:'fusion',title:'Hydroklinge',intent:'Test',schoolKind:'magic',primarySchoolId:'water',coreRoles:['001','002'],profile:{trigger:'cast',target:'enemy',operations:[{capabilityId:'force',operationId:'push'}],contexts:['combat'],counterIds:['block'],limits:{range:4},resourceCosts:{mana:3},scalingId:'rank'}};
 const original=createDiscovery({discoveryId:'D1',ownerId:'P1',draft,catalogRevision:'r1'});
 const stamp={discoveryId:'D1',ownerId:'P1',discoveryRevision:0,catalogRevision:'r1'};
 const evidence={...stamp,evidenceId:'E1',source:'rule',reason:'Fixture only'};
 const proof={...stamp,researchComplete:true,duplicateReviewPassed:true,hostExecutionValidated:true,simulationPassed:true,safetyPassed:true};
 const ctx={actorId:'P1',registry,proof,researchEvidence:[{...stamp,completionId:'R1',success:true}],balance:{...stamp,status:'within-configured-bounds'},simulation:{...stamp,status:'passed'},evidence:Object.fromEntries(Object.keys(weights).map(k=>[k,{...evidence,rating:4}])),gateEvidence:Object.fromEntries(gates.map(k=>[k,{...evidence,status:'pass'}]))};
 const step=(s,type,c=ctx)=>advanceDiscovery(s,{type,expectedRevision:s.revision},c);
 const stages=()=>{const classified=step(original,'classify'),researching=step(classified,'startResearch'),balancing=step(researching,'researchComplete'),balanced=step(balancing,'balanceComplete'),simulated=step(balanced,'simulationComplete'),review=step(simulated,'review');return {classified,researching,balancing,balanced,simulated,review}};
 const host=(state=original)=>{
  let record=state,revision=7,epoch=1,prior=null,commits=0;
  let extra={};let fail=false;
  const service=createDiscoveryService({authenticate:async session=>session==='valid'?{actorId:'P1',roles:[]}:session==='admin'?{actorId:'ADMIN',roles:['discovery-admin']}:null,read:async(actor)=>({...ctx,principalId:actor.actorId,actorId:'P1',adminAuthorized:actor.actorId==='ADMIN',saveRevision:revision,epoch,state:record,priorReceipt:prior,...extra}),commit:async x=>{if(fail||x.expectedRevision!==revision||x.epoch!==epoch)return false;record=x.state;revision=x.revision;prior=x.receipt;commits++;return true;}});
  return {service,record:()=>record,commits:()=>commits,extra:x=>extra=x,fail:()=>fail=true};
 };
 const cmd=(type,extra={})=>({type,requestId:'req1',discoveryId:'D1',expectedSaveRevision:7,...extra});
 return [
 ['end-to-end implementation workflow',()=>A.equal(stages().review.stage,'review_ready')],
 ['content revision remains stable',()=>A.equal(stages().review.revision,0)],
 ['source untouched',()=>A.equal(original.stage,'candidate')],
 ['research evidence persisted as references',()=>A.equal(stages().balancing.researchEvidence[0].completionId,'R1')],
 ['cannot skip research',()=>A.throws(()=>step(original,'simulationComplete'))],
 ['unconfirmed research blocked',()=>A.throws(()=>step(stages().researching,'researchComplete',{...ctx,proof:{...proof,researchComplete:false}}))],
 ['duplicate research blocked',()=>A.throws(()=>step(stages().researching,'researchComplete',{...ctx,researchEvidence:[...ctx.researchEvidence,...ctx.researchEvidence]}))],
 ['foreign evidence blocked',()=>A.throws(()=>step(stages().researching,'researchComplete',{...ctx,researchEvidence:[{...ctx.researchEvidence[0],ownerId:'P2'}]}))],
 ['bad balance blocked',()=>A.throws(()=>step(stages().balancing,'simulationComplete',{...ctx,balance:{...ctx.balance,status:'adjustment-needed'}}))],
 ['unsupported simulation blocked',()=>A.throws(()=>step(stages().balancing,'simulationComplete',{...ctx,simulation:{...ctx.simulation,status:'incomplete'}}))],
 ['missing safety blocked',()=>A.throws(()=>step(stages().simulated,'review',{...ctx,proof:{...proof,safetyPassed:false}}))],
 ['missing quality gate blocked',()=>A.throws(()=>step(stages().simulated,'review',{...ctx,gateEvidence:{}}))],
 ['stale registry blocked',()=>A.throws(()=>step(original,'classify',{...ctx,registry:{...registry,sourceRevision:'r2'}}))],
 ['owner mismatch blocked',()=>A.throws(()=>step(original,'classify',{...ctx,actorId:'P2'}))],
 ['unassigned school blocked',()=>A.throws(()=>step({...original,draft:{...draft,primarySchoolId:'missing'}},'classify'))],
 ['inspect no fabricated novelty',()=>A.equal(inspectDiscovery(original,ctx).novelty.status,'unknown')],
 ['host create',async()=>{const h=host(null);await h.service.execute('valid',cmd('create',{draft}));A.equal(h.record().stage,'candidate')}],
 ['host classify',async()=>{const h=host();await h.service.execute('valid',cmd('classify'));A.equal(h.record().stage,'classified')}],
 ['same request replay no commit',async()=>{const h=host(),q=cmd('classify');await h.service.execute('valid',q);A.equal((await h.service.execute('valid',q)).replayed,true);A.equal(h.commits(),1)}],
 ['reused request rejected',async()=>{const h=host();await h.service.execute('valid',cmd('classify'));await A.rejects(h.service.execute('valid',cmd('startResearch')))}],
 ['untrusted proof field rejected',async()=>{const h=host();await A.rejects(h.service.execute('valid',cmd('classify',{proof})))}],
 ['unauthenticated rejected',async()=>{const h=host();await A.rejects(h.service.execute('bad',cmd('classify')))}],
 ['stale save rejected',async()=>{const h=host();await A.rejects(h.service.execute('valid',cmd('classify',{expectedSaveRevision:6})));A.equal(h.commits(),0)}],
 ['CAS failure no mutation',async()=>{const h=host();h.fail();await A.rejects(h.service.execute('valid',cmd('classify')));A.equal(h.record().stage,'candidate')}],
 ['edit invalidates balance',async()=>{const h=host(stages().balanced);await h.service.execute('valid',cmd('revise',{draft:{...draft,title:'Other'}}));A.equal(h.record().balance,undefined);A.equal(h.record().revision,1)}],
 ['ordinary player cannot approve',async()=>{const h=host({...original,stage:'submitted'});await A.rejects(h.service.execute('valid',cmd('developerDecision')))}],
 ['admin acts on owner via trusted context',async()=>{const h=host({...original,stage:'submitted'});h.extra({developerDecision:{...stamp,confirmed:true,decisionId:'A1',action:'reject'}});await h.service.execute('admin',cmd('developerDecision'));A.equal(h.record().stage,'rejected')}],
 ['proposal duplicate pending blocked',async()=>{const h=host(stages().review);h.extra({pendingProposal:true});await A.rejects(h.service.execute('valid',cmd('queueProposal')))}],
 ['unverified migration cannot finalize',async()=>{const h=host({...original,stage:'approved'});await A.rejects(h.service.execute('valid',cmd('finalizeMigration')))}],
 ['unknown command rejected',async()=>{const h=host();await A.rejects(h.service.execute('valid',cmd('constructor')));A.equal(h.commits(),0)}],
 ['irrelevant draft payload rejected',async()=>{const h=host();await A.rejects(h.service.execute('valid',cmd('classify',{draft})));A.equal(h.commits(),0)}],
 ['command mutation during auth does not change action',async()=>{const h=host(),q=cmd('classify');const promise=h.service.execute('valid',q);q.type='developerDecision';await promise;A.equal(h.record().stage,'classified')}],
 ['foreign principal replay denied',async()=>{const h=host();h.extra({priorReceipt:{signature:JSON.stringify(['classify','D1',7,null]),principalId:'P2',ownerId:'P1',runId:null,requestId:'req1',discoveryId:'D1'}});await A.rejects(h.service.execute('valid',cmd('classify')))}],
 ['other save run replay denied',async()=>{const h=host();h.extra({runId:'new-run',priorReceipt:{signature:JSON.stringify(['classify','D1',7,null]),principalId:'P1',ownerId:'P1',runId:'old-run',requestId:'req1',discoveryId:'D1'}});await A.rejects(h.service.execute('valid',cmd('classify')))}],
 ['pending proposal protects draft revision',async()=>{const h=host(stages().review);h.extra({pendingProposal:true});await A.rejects(h.service.execute('valid',cmd('revise',{draft})));A.equal(h.commits(),0)}],
 ['existing entitlement prevents silent revision replacement',async()=>{const h=host(stages().review);h.extra({entitlementExists:true});await A.rejects(h.service.execute('valid',cmd('revise',{draft})));A.equal(h.commits(),0)}]
 ];
}
for(const [name,fn] of workflowCases({createRegistry,createDiscovery,weights,gates,advanceDiscovery,inspectDiscovery,createDiscoveryService},A)) test(name,fn);
