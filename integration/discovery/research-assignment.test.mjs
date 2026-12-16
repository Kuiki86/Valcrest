import test from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createDiscovery,reviseDiscovery} from './discovery.mjs';
import {advanceDiscovery,createDiscoveryService} from './workflow.mjs';
import {readSavedResearchAssignment} from './research-bridge.mjs';
import {prepareResearchLaunch} from './research-launch.mjs';
function setup(){
 const registry=createRegistry({version:'1',sourceRevision:'cat1',complete:true,schools:[{id:'arc',kind:'magic',assetId:'fx',mentorIds:['M1']}],capabilities:[]});
 const draft={kind:'core',title:'Kraftfeld',intent:'Idee',primarySchoolId:'arc',schoolKind:'magic'};
 const state={...createDiscovery({discoveryId:'D1',ownerId:'P1',draft,catalogRevision:'cat1'}),stage:'classified'};
 const stamp={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'cat1'};
 const assignment={...stamp,verified:true,planId:'plan1',researchCatalogRevision:'research1',complete:true,tasks:[{assignmentId:'A1',taskId:'ARC-003',learningGoal:'ARC-003-goal',effectId:null,mentorId:'M1',required:true,purpose:'principle',researchRevision:1,privateExtra:'not persisted'}]};
 const catalog={verified:true,revision:'research1',disciplines:['Arcana'],tasks:[{id:'ARC-003',disciplineId:'Arcana',status:'implemented',learningGoals:['ARC-003-goal'],effectIds:[],researchKind:'foundation'}]};
 const access={...stamp,verified:true,researchCatalogRevision:'research1',visibleMentorIds:['M1'],reachableMentorIds:[],visibleTaskIds:['ARC-003'],availableTaskIds:[]};
 const context={...stamp,verified:true,runId:'R1',saveRevision:7,epoch:1,mode:'world',hostReady:true};
 const ctx={registry,actorId:'P1',principalId:'P1',runId:'R1',saveRevision:7,epoch:1,researchAssignment:assignment,researchCatalog:catalog,researchAccess:access,state};
 const action={type:'startResearch',expectedRevision:0};
 return {registry,draft,state,assignment,catalog,access,context,ctx,action};
}
test('original startResearch stores only the exact host assignment in its existing transaction',async()=>{
 const f=setup();let intent;
 const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>f.ctx,commit:async x=>{intent=x;return true;}});
 await service.execute('P1',{type:'startResearch',requestId:'req1',discoveryId:'D1',expectedSaveRevision:7,expectedRunId:'R1'});
 A.equal(intent.state.stage,'researching');A.equal(intent.revision,8);A.equal(intent.state.researchAssignment.assignedAtSaveRevision,8);
 A.equal(intent.state.researchAssignment.assignment.tasks[0].privateExtra,undefined);
 const context={...f.context,saveRevision:8};
 const a=readSavedResearchAssignment({state:structuredClone(intent.state),context,catalog:f.catalog});
 A.equal(a.tasks[0].effectId,null);A.equal(a.planId,'plan1');
 const request={requestId:'launch1',discoveryId:'D1',planId:a.planId,assignmentId:'A1',expectedRunId:'R1',expectedSaveRevision:8};
 const current={state:intent.state,registry:f.registry,assignment:a,catalog:f.catalog,context,actorId:'P1',request,access:f.access};
 A.throws(()=>prepareResearchLaunch(current),/TASK_UNAVAILABLE/);
 A.equal(prepareResearchLaunch({...current,access:{...f.access,reachableMentorIds:['M1'],availableTaskIds:['ARC-003']}}).taskId,'ARC-003');
});
test('foreign run, stale epoch, catalog change, old save and revised record reject stored assignment',()=>{
 const f=setup(),state=advanceDiscovery(f.state,f.action,f.ctx),context={...f.context,saveRevision:8};
 for(const patch of [{runId:'R2'},{epoch:2},{saveRevision:7},{catalogRevision:'new'},{ownerId:'other'}])A.throws(()=>readSavedResearchAssignment({state,context:{...context,...patch},catalog:f.catalog}),/SAVED_RESEARCH_ASSIGNMENT/);
 A.throws(()=>readSavedResearchAssignment({state,context,catalog:{...f.catalog,revision:'other'}}),/SAVED_RESEARCH_ASSIGNMENT/);
 const revised=reviseDiscovery(state,{actorId:'P1',expectedRevision:0,draft:f.draft,catalogRevision:'cat1'});
 A.equal(revised.researchAssignment,undefined);
 A.throws(()=>readSavedResearchAssignment({state:revised,context,catalog:f.catalog}),/SAVED_RESEARCH_ASSIGNMENT/);
});
test('no UI-supplied plan, no fabricated mentor, no implicit legacy assignment',async()=>{
 const f=setup(),ctx={...f.ctx};delete ctx.researchAssignment;delete ctx.researchCatalog;delete ctx.researchAccess;
 const legacy=advanceDiscovery(f.state,f.action,ctx);A.equal(legacy.researchAssignment,undefined);
 A.throws(()=>readSavedResearchAssignment({state:legacy,context:{...f.context,saveRevision:8},catalog:f.catalog}),/SAVED_RESEARCH_ASSIGNMENT/);
 A.throws(()=>advanceDiscovery(f.state,f.action,{...f.ctx,researchAssignment:{...f.assignment,tasks:[{...f.assignment.tasks[0],mentorId:null}]}}),/SAVED_RESEARCH_PLAN/);
 const service=createDiscoveryService({authenticate:async()=>({actorId:'P1'}),read:async()=>ctx,commit:async()=>{throw Error('must not commit');}});
 await A.rejects(service.execute('P1',{type:'startResearch',requestId:'req1',discoveryId:'D1',expectedSaveRevision:7,expectedRunId:'R1',assignment:f.assignment}),/COMMAND_FIELDS/);
});
