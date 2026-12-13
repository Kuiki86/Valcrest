import {test} from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createDiscovery} from './discovery.mjs';
import {discoveryPrompt,prepareDiscoveryHint,prepareConfirmedDiscovery,createDiscoveryIntake} from './dm-intake.mjs';
import {planDiscoveryResearch,visibleResearchPlan,assessDiscoveryResearch} from './research-bridge.mjs';
import {playerQuestionOptions,answerPlayerQuestion} from './questions-bridge.mjs';
import {buildDiscoveryScreen,createDiscoveryReadService,makePlayerCommand} from './ui-bridge.mjs';
import {createDiscoveryService} from './workflow.mjs';

export function bridgeCases(api,A){
 const {createRegistry,createDiscovery,discoveryPrompt,prepareDiscoveryHint,prepareConfirmedDiscovery,createDiscoveryIntake,planDiscoveryResearch,visibleResearchPlan,assessDiscoveryResearch,playerQuestionOptions,answerPlayerQuestion,buildDiscoveryScreen,createDiscoveryReadService,makePlayerCommand,createDiscoveryService}=api;
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'arc',kind:'magic',assetId:'fx_arc',mentorIds:['M1','M2']},{id:'hex',kind:'magic',assetId:'fx_hex',mentorIds:['M3']},{id:'sword',kind:'combat',assetId:'fx_sword',mentorIds:[]}],capabilities:[{id:'force',status:'implemented'}]});
 const visibleSchools=[{id:'arc',kind:'magic',name:'Arkana'},{id:'sword',kind:'combat',name:'Schwertkampf'}];
 const turn={verified:true,ownerId:'P1',runId:'R1',turnId:'T1',catalogRevision:'r1',saveRevision:7,epoch:1,actionKind:'free',mode:'world',playerInitiated:true,committed:true};
 const response={type:'discovery-hint',kind:'core',title:'Kraftfeld',intent:'Eine neue Wirkung erforschen',primarySchoolId:'arc'};
 const hint=(over={})=>prepareDiscoveryHint({turn,visibleSchools,registry,response,...over});
 const h=hint(),confirmation={verified:true,source:'player-confirmation',confirmed:true,confirmationId:'C1',...h.binding,requestId:'req1',discoveryId:'D1',draft:h.draft};
 const current={verified:true,mode:'world',ownerId:'P1',runId:'R1',catalogRevision:'r1',saveRevision:7,epoch:1};
 const confirmed=(over={})=>prepareConfirmedDiscovery({hint:h,confirmation,current,registry,visibleSchools,...over});
 const draft=h.draft,state=createDiscovery({discoveryId:'D1',ownerId:'P1',draft,catalogRevision:'r1'});
 const stamp={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1'};
 const assignment={...stamp,verified:true,planId:'plan1',researchCatalogRevision:'research1',complete:true,tasks:[{assignmentId:'A1',taskId:'ARC-001',learningGoal:'wave',effectId:'001',mentorId:'M1',required:true,purpose:'principle',researchRevision:2},{assignmentId:'A2',taskId:'ARC-002',learningGoal:'force',effectId:'002',mentorId:'M2',required:true,purpose:'effect',researchRevision:2}]};
 const catalog={verified:true,revision:'research1',disciplines:['Arcana'],tasks:[{id:'ARC-001',disciplineId:'Arcana',status:'implemented',learningGoals:['wave'],effectIds:['001']},{id:'ARC-002',disciplineId:'Arcana',status:'implemented',learningGoals:['force'],effectIds:['002']}]};
 const access={...stamp,verified:true,researchCatalogRevision:'research1',visibleMentorIds:['M1','M2'],reachableMentorIds:['M1','M2'],visibleTaskIds:['ARC-001','ARC-002'],availableTaskIds:['ARC-001','ARC-002']};
 const plan=(over={})=>planDiscoveryResearch({state,registry,assignment,catalog,access,...over});
 const p=plan();
 const record=(n,helpLevel=0)=>({verified:true,planId:'plan1',assignmentId:'A'+n,taskId:'ARC-00'+n,record:{completionId:'completion'+n,actorId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1',learningGoal:n===1?'wave':'force',effectId:'00'+n,researchRevision:2,helpLevel,success:true}});
 // Fixture verifier matches the actual Spellcraft return contract, not its puzzle solver.
 const verifier=(r,b)=>({...r});
 const review=(over={})=>assessDiscoveryResearch({state,plan:p,records:[record(1),record(2)],verifyCompletion:verifier,...over});
 const qopts={...stamp,verified:true,rows:[{field:'trigger',choices:[{id:'cast',label:'Aktivierung',value:'cast'}]},{field:'operations',choices:[{id:'push',label:'Stoß',value:[{capabilityId:'force',operationId:'push'}]}]}]};
 const answer=(over={},opts=qopts)=>answerPlayerQuestion(state,{actorId:'P1',expectedRevision:0,field:'trigger',choiceId:'cast',...over},registry,opts);
 const context={...current,hostReady:true,canCreate:true};
 const wrapper={...stamp,verified:true,epoch:1,saveRevision:7};
 const screen=(over={})=>buildDiscoveryScreen({context,registry,discoveries:[state,{...state,id:'foreign',ownerId:'P2'}],visibleSchools,visibleMentors:[{id:'M1',name:'Lehrmeister I'}],researchPlans:[{...wrapper,plan:p}],actionGrants:[{...wrapper,actions:['classify','answer','grantExperiment','developerDecision']}],questionOptions:[{...qopts,epoch:1,saveRevision:7}],...over});
 const view=screen();
 return [
 ['DM prompt omits raw save and private fields',()=>{const v=discoveryPrompt({turn:{...turn,secret:'SECRET'},visibleSchools,playerText:'Idee'});A.equal(JSON.stringify(v).includes('SECRET'),false)}],
 ['DM hint is only draft',()=>{A.equal(h.requiresPlayerConfirmation,true);A.equal(h.draft.profile,undefined)}],
 ['ordinary no hint',()=>A.equal(hint({response:{type:'none'}}),null)],
 ['unconfirmed turn rejected',()=>A.throws(()=>hint({turn:{...turn,committed:false}}))],
 ['combat hint rejected',()=>A.throws(()=>hint({turn:{...turn,mode:'combat'}}))],
 ['DM proof rejected',()=>A.throws(()=>hint({response:{...response,proof:{passed:true}}}))],
 ['DM numeric costs rejected',()=>A.throws(()=>hint({response:{...response,profile:{resourceCosts:{mana:0}}}}))],
 ['hidden school rejected',()=>A.throws(()=>hint({response:{...response,primarySchoolId:'hex'}}))],
 ['wrong secondary discipline rejected',()=>A.throws(()=>hint({response:{...response,secondarySchoolIds:['sword']}}))],
 ['unassigned school allowed as idea',()=>A.equal(hint({response:{type:'discovery-hint',kind:'core',title:'Offen',intent:'Idee'}}).draft.primarySchoolId,undefined)],
 ['explicit confirm creates normal command',()=>{const q=confirmed();A.equal(q.type,'create');A.equal(q.expectedSaveRevision,7);A.equal(q.expectedRunId,'R1');A.equal(q.draft.title,'Kraftfeld')}],
 ['no implied player consent',()=>A.throws(()=>confirmed({confirmation:{...confirmation,confirmed:false}}))],
 ['DM cannot confirm',()=>A.throws(()=>confirmed({confirmation:{...confirmation,source:'dm'}}))],
 ['stale save confirmation rejected',()=>A.throws(()=>confirmed({current:{...current,saveRevision:8}}))],
 ['different run confirmation rejected',()=>A.throws(()=>confirmed({current:{...current,runId:'R2'}}))],
 ['changed hint draft rejected',()=>A.throws(()=>confirmed({confirmation:{...confirmation,draft:{...h.draft,title:'Other'}}}))],
 ['school visibility rechecked',()=>A.throws(()=>confirmed({visibleSchools:[]}))],
 ['intake uses authenticated service',async()=>{let q;const intake=createDiscoveryIntake({authenticate:async()=>({actorId:'P1'}),loadConfirmation:async()=>({hint:h,confirmation,current,registry,visibleSchools}),service:{execute:async(s,command)=>{q=command;return {ok:true}}}});await intake('session','C1');A.equal(q.discoveryId,'D1')}],
 ['DM intake uses stable turn receipt across alternate confirmation IDs',async()=>{
   let turnId='T1',runId='R1',discoveryId='D1',requestId='req1',saveRevision=7,commits=0;
   const receipts=new Map(),states=new Map();
   const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async(actor,id,key)=>({actorId:'P1',principalId:'P1',saveRevision,epoch:1,runId,requireRunBinding:true,registry,state:states.get(id),priorReceipt:receipts.get(key)}),commit:async x=>{if(x.expectedRevision!==saveRevision||receipts.has(x.receipt.requestId))return false;commits++;saveRevision=x.revision;receipts.set(x.receipt.requestId,x.receipt);states.set(x.state.id,x.state);return true;}});
   const intake=createDiscoveryIntake({authenticate:async()=>({actorId:'P1'}),loadConfirmation:async(actor,confirmationId)=>{const hh=hint({turn:{...turn,turnId,runId,saveRevision}});return {hint:hh,confirmation:{...confirmation,...hh.binding,confirmationId,requestId,discoveryId},current:{...current,runId,saveRevision},registry,visibleSchools}},service});
   await intake('s','C1');A.equal(commits,1);
   requestId='req2';discoveryId='D2';await A.rejects(intake('s','C2'),/REQUEST_REUSED/);A.equal(commits,1);
   turnId='T2';await intake('s','C3');A.equal(commits,2);
   runId='R2';discoveryId='D3';await intake('s','C4');A.equal(commits,3);
  }],
 ['foreign intake blocked',async()=>{const intake=createDiscoveryIntake({authenticate:async()=>({actorId:'P2'}),loadConfirmation:async()=>({hint:h,confirmation,current,registry,visibleSchools}),service:{execute:async()=>{throw Error('must not execute')}}});await A.rejects(intake('session','C1'))}],
 ['research uses registered task',()=>A.equal(p.tasks[0].taskId,'ARC-001')],
 ['research uses actual school mentor',()=>A.equal(p.tasks[0].mentorId,'M1')],
 ['unregistered mentor rejected',()=>A.throws(()=>plan({assignment:{...assignment,tasks:[{...assignment.tasks[0],mentorId:'M3'}]}}))],
 ['unknown task rejected',()=>A.throws(()=>plan({assignment:{...assignment,tasks:[{...assignment.tasks[0],taskId:'fake'}]}}))],
 ['wrong learning goal rejected',()=>A.throws(()=>plan({assignment:{...assignment,tasks:[{...assignment.tasks[0],learningGoal:'fake'}]}}))],
 ['stale assignment rejected',()=>A.throws(()=>plan({assignment:{...assignment,discoveryRevision:1}}))],
 ['stale access rejected',()=>A.throws(()=>plan({access:{...access,discoveryRevision:1}}))],
 ['hidden mentor filtered',()=>{const v=visibleResearchPlan(plan({access:{...access,visibleMentorIds:['M1']}}));A.equal(v.tasks[1].mentorId,undefined);A.equal(v.tasks[1].taskId,undefined)}],
 ['hidden task filtered',()=>{const v=visibleResearchPlan(plan({access:{...access,visibleTaskIds:['ARC-001']}}));A.equal(v.tasks[1].taskId,undefined)}],
 ['prototype task not executable',()=>A.equal(plan({catalog:{...catalog,tasks:[catalog.tasks[0],{...catalog.tasks[1],status:'prototype'}]}}).tasks[1].executable,false)],
 ['both required tasks verified',()=>A.equal(review().researchComplete,true)],
 ['help does not affect completion',()=>A.equal(review({records:[record(1,3),record(2,2)]}).researchComplete,true)],
 ['no extra XP returned',()=>A.equal(Object.hasOwn(review(),'xp'),false)],
 ['one task missing blocks completion',()=>A.equal(review({records:[record(1)]}).researchComplete,false)],
 ['duplicate completion blocked',()=>A.equal(review({records:[record(1),record(2),record(1)]}).researchComplete,false)],
 ['foreign completion blocked',()=>{const r=record(2);r.record.actorId='P2';A.equal(review({records:[record(1),r]}).researchComplete,false)}],
 ['failed puzzle verifier blocks',()=>A.equal(review({verifyCompletion:()=>{throw Error('failed')}}).researchComplete,false)],
 ['incomplete plan blocks completion',()=>A.equal(review({plan:{...p,complete:false}}).researchComplete,false)],
 ['travel does not erase verified completion',()=>A.equal(review({plan:plan({access:{...access,reachableMentorIds:[]}})}).researchComplete,true)],
 ['question choice projection hides values',()=>A.equal(playerQuestionOptions(state,registry,qopts)[0].choices[0].value,undefined)],
 ['answer updates revision and clears proof',()=>{const n=answer();A.equal(n.revision,1);A.equal(n.stage,'candidate');A.equal(n.draft.profile.trigger,'cast');A.equal(n.assessment,null)}],
 ['answer operations from registered option',()=>A.equal(answer({field:'operations',choiceId:'push'}).draft.profile.operations[0].operationId,'push')],
 ['unknown choice rejected',()=>A.throws(()=>answer({choiceId:'unknown'}))],
 ['engine-only field rejected',()=>A.throws(()=>answer({field:'resourceCosts'}))],
 ['stale option set rejected',()=>A.throws(()=>answer({}, {...qopts,discoveryRevision:1}))],
 ['foreign question answer rejected',()=>A.throws(()=>answer({actorId:'P2'}))],
 ['player view only own discovery',()=>A.equal(view.records.length,1)],
 ['hidden mentor name not projected',()=>A.equal(view.records[0].mentorNames.length,1)],
 ['no admin action in player view',()=>A.equal(view.records[0].actions.includes('developerDecision'),false)],
 ['no stage-inappropriate grant',()=>A.equal(view.records[0].actions.includes('grantExperiment'),false)],
 ['host disabled gives read-only view',()=>{const v=screen({context:{...context,hostReady:false}});A.equal(v.canCreate,false);A.equal(v.records[0].actions.length,0)}],
 ['choice command uses expected revision',()=>{const q=makePlayerCommand(view,{type:'answer',requestId:'R2',discoveryId:'D1',answer:{field:'trigger',choiceId:'cast'}});A.equal(q.expectedSaveRevision,7);A.equal(q.expectedRunId,'R1');A.equal(q.answer.choiceId,'cast')}],
 ['unknown UI choice blocked',()=>A.throws(()=>makePlayerCommand(view,{type:'answer',requestId:'R2',discoveryId:'D1',answer:{field:'trigger',choiceId:'bad'}}))],
 ['unavailable UI action blocked',()=>A.throws(()=>makePlayerCommand(view,{type:'grantExperiment',requestId:'R2',discoveryId:'D1'}))],
 ['stale grants not rendered',()=>A.equal(screen({actionGrants:[{...wrapper,saveRevision:6,actions:['classify']}]}).records[0].actions.length,0)],
 ['authenticated read service',async()=>{const read=createDiscoveryReadService({authenticate:async()=>({actorId:'P2'}),loadScreen:async()=>({context})});await A.rejects(read('session'))}],
 ['actual workflow accepts scoped answer',async()=>{let stored;const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>({actorId:'P1',principalId:'P1',saveRevision:7,epoch:1,runId:'R1',state,registry,questionOptions:{...qopts,saveRevision:7,epoch:1}}),commit:async x=>{stored=x.state;return true}});await service.execute('s',makePlayerCommand(view,{type:'answer',requestId:'R2',discoveryId:'D1',answer:{field:'trigger',choiceId:'cast'}}));A.equal(stored.draft.profile.trigger,'cast')}],
 ['stale question epoch cannot update draft',async()=>{const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>({actorId:'P1',principalId:'P1',saveRevision:7,epoch:2,runId:'R1',state,registry,questionOptions:{...qopts,saveRevision:7,epoch:1}}),commit:async()=>{throw Error('must not commit')}});await A.rejects(service.execute('s',makePlayerCommand(view,{type:'answer',requestId:'R2',discoveryId:'D1',answer:{field:'trigger',choiceId:'cast'}})))}],
 ['different current run cannot accept native command',async()=>{const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>({actorId:'P1',principalId:'P1',saveRevision:7,epoch:1,runId:'R2',requireRunBinding:true,state,registry}),commit:async()=>{throw Error('must not commit')}});await A.rejects(service.execute('s',makePlayerCommand(view,{type:'classify',requestId:'R3',discoveryId:'D1'})))}],
 ['missing native run binding rejected',async()=>{const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>({actorId:'P1',principalId:'P1',saveRevision:7,epoch:1,runId:'R1',requireRunBinding:true,state,registry}),commit:async()=>{throw Error('must not commit')}});await A.rejects(service.execute('s',{type:'classify',requestId:'R2',discoveryId:'D1',expectedSaveRevision:7}))}],
 ['answer command cannot carry arbitrary value',async()=>{const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>{throw Error('must not read')},commit:async()=>false});await A.rejects(service.execute('s',{type:'answer',requestId:'R2',discoveryId:'D1',expectedSaveRevision:7,answer:{field:'trigger',choiceId:'cast',value:'hack'}}))}]
 ];
}
const api={createRegistry,createDiscovery,discoveryPrompt,prepareDiscoveryHint,prepareConfirmedDiscovery,createDiscoveryIntake,planDiscoveryResearch,visibleResearchPlan,assessDiscoveryResearch,playerQuestionOptions,answerPlayerQuestion,buildDiscoveryScreen,createDiscoveryReadService,makePlayerCommand,createDiscoveryService};
for(const [name,fn] of bridgeCases(api,A))test(name,fn);
