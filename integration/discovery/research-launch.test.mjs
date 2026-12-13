import {test} from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createDiscovery} from './discovery.mjs';
import {prepareResearchLaunch,createResearchLaunchService,composeResearchEvidence} from './research-launch.mjs';
export function launchCases(api,A){
 const {createRegistry,createDiscovery,prepareResearchLaunch,createResearchLaunchService,composeResearchEvidence}=api;
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'arc',kind:'magic',assetId:'fx_arc',mentorIds:['M1']}],capabilities:[]});
 const state={...createDiscovery({discoveryId:'D1',ownerId:'P1',draft:{kind:'core',title:'Kraftfeld',intent:'Idee',primarySchoolId:'arc',schoolKind:'magic'},catalogRevision:'r1'}),stage:'researching'};
 const stamp={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1'};
 const assignment={...stamp,verified:true,planId:'plan1',researchCatalogRevision:'research1',complete:true,tasks:[{assignmentId:'A1',taskId:'ARC-001',learningGoal:'wave',effectId:'001',mentorId:'M1',required:true,purpose:'principle',researchRevision:2}]};
 const catalog={verified:true,revision:'research1',disciplines:['Arcana'],tasks:[{id:'ARC-001',disciplineId:'Arcana',status:'implemented',learningGoals:['wave'],effectIds:['001']}]};
 const access={...stamp,verified:true,researchCatalogRevision:'research1',visibleMentorIds:['M1'],reachableMentorIds:['M1'],visibleTaskIds:['ARC-001'],availableTaskIds:['ARC-001']};
 const context={verified:true,ownerId:'P1',runId:'R1',saveRevision:7,epoch:1,mode:'world',hostReady:true,catalogRevision:'r1'};
 const request={requestId:'req1',discoveryId:'D1',planId:'plan1',assignmentId:'A1',expectedSaveRevision:7,expectedRunId:'R1'};
 const base={actorId:'P1',request,context,state,registry,assignment,catalog,access};
 const launch=(over={})=>prepareResearchLaunch({...base,...over});
 const record={verified:true,planId:'plan1',assignmentId:'A1',taskId:'ARC-001',record:{completionId:'completion1',actorId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1',learningGoal:'wave',effectId:'001',researchRevision:2,helpLevel:3,success:true}};
 const evidence=(over={})=>composeResearchEvidence({...base,records:[record],verifyCompletion:r=>r,...over});
 return [
 ['existing task selected',()=>A.equal(launch().taskId,'ARC-001')],
 ['binding includes existing goal and revision',()=>{A.equal(launch().learningGoal,'wave');A.equal(launch().researchRevision,2)}],
 ['no generated seed or reward',()=>{A.equal(launch().seed,undefined);A.equal(launch().xp,undefined)}],
 ['foreign owner blocked',()=>A.throws(()=>launch({actorId:'P2'}))],
 ['stale save blocked',()=>A.throws(()=>launch({context:{...context,saveRevision:8}}))],
 ['other run blocked',()=>A.throws(()=>launch({request:{...request,expectedRunId:'R2'}}))],
 ['combat blocked',()=>A.throws(()=>launch({context:{...context,mode:'combat'}}))],
 ['host unavailable blocked',()=>A.throws(()=>launch({context:{...context,hostReady:false}}))],
 ['wrong stage blocked',()=>A.throws(()=>launch({state:{...state,stage:'candidate'}}))],
 ['wrong plan blocked',()=>A.throws(()=>launch({request:{...request,planId:'other'}}))],
 ['unreachable mentor blocked',()=>A.throws(()=>launch({access:{...access,reachableMentorIds:[]}}))],
 ['hidden task blocked',()=>A.throws(()=>launch({access:{...access,visibleTaskIds:[]}}))],
 ['prototype task blocked',()=>A.throws(()=>launch({catalog:{...catalog,tasks:[{...catalog.tasks[0],status:'prototype'}]}}))],
 ['client cannot choose seed',()=>A.throws(()=>launch({request:{...request,seed:1}}))],
 ['actual host launch called with scoped binding',async()=>{let b;const service=createResearchLaunchService({authenticate:async()=>({actorId:'P1'}),load:async()=>base,launchExisting:async(s,x)=>{b=x;return {ok:true}}});await service('s',request);A.equal(b.assignmentId,'A1')}],
 ['failed authorization never launches',async()=>{let calls=0;const service=createResearchLaunchService({authenticate:async()=>({actorId:'P2'}),load:async()=>base,launchExisting:async()=>{calls++}});await A.rejects(service('s',request));A.equal(calls,0)}],
 ['research proof from verified completion',()=>A.equal(evidence().proof.researchComplete,true)],
 ['no completion no research proof',()=>A.equal(evidence({records:[]}).proof.researchComplete,false)],
 ['no quality or cast authorization',()=>{const p=evidence().proof;A.equal(p.qualityPassed,undefined);A.equal(p.hostExecutionValidated,undefined)}],
 ['no extra XP',()=>A.equal(evidence().researchEvidence[0].xp,undefined)]
 ];
}
for(const [name,fn] of launchCases({createRegistry,createDiscovery,prepareResearchLaunch,createResearchLaunchService,composeResearchEvidence},A))test(name,fn);
