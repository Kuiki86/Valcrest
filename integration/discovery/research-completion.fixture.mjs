import {createRegistry} from './registry.mjs';
import {prepareResearchLaunch} from './research-launch.mjs';
export function fixture({registry,revision='r1',effect='001',school='arc'}={}){
 registry??=createRegistry({version:'1',sourceRevision:revision,complete:true,schools:[{id:school,kind:'magic',assetId:'fx_arc',mentorIds:[]}],capabilities:[]});
 const state={schemaVersion:1,id:'D1',ownerId:'P1',revision:2,catalogRevision:revision,stage:'researching',draft:{kind:'core',title:'Kraft',intent:'Idee',primarySchoolId:school,schoolKind:'magic'}};
 const stamp={ownerId:'P1',discoveryId:'D1',discoveryRevision:2,catalogRevision:revision};
 const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:'research1',complete:true,tasks:[{assignmentId:'A1',taskId:'weigh',learningGoal:'lever',effectId:effect,required:true,purpose:'principle',researchRevision:8}]};
 const catalog={verified:true,revision:'research1',disciplines:['Electrica'],tasks:[{id:'weigh',disciplineId:'Electrica',status:'implemented',learningGoals:['lever'],effectIds:[effect]}]};
 const access={...stamp,verified:true,researchCatalogRevision:'research1',visibleMentorIds:[],reachableMentorIds:[],visibleTaskIds:['weigh'],availableTaskIds:['weigh']};
 const context={...stamp,verified:true,runId:'R1',saveRevision:7,epoch:1,mode:'world',hostReady:true};
 const base={registry,state,assignment,catalog,access,context};
 const launch=prepareResearchLaunch({...base,actorId:'P1',request:{requestId:'launch1',discoveryId:'D1',assignmentId:'A1',planId:'P1',expectedSaveRevision:7,expectedRunId:'R1'}});
 const attempt={...launch,verified:true,status:'open',attemptId:'T1',trial:'weigh',stage:0,seed:9,helpLevel:0};
 context.saveRevision=8;
 const q={requestId:'answer1',attemptId:'T1',expectedRunId:'R1',expectedSaveRevision:8,answer:4};
 const current={...base,attempt};
 let commits=0,fail=false;
 const ports={authenticate:async s=>({actorId:s}),loadAttempt:async()=>current,
  completeExisting:async(s,o,validate)=>{if(fail)return {committed:false};const record=o.success?{confirmed:true,success:true,completionId:'C1',actorId:o.actorId,discoveryId:o.discoveryId,discoveryRevision:o.discoveryRevision,catalogRevision:o.catalogRevision,learningGoal:o.learningGoal,effectId:o.effectId,revision:o.researchRevision,seed:o.seed,helpLevel:o.helpLevel,trial:o.trial,stage:o.stage,answer:o.answer}:null;validate(record);commits++;const receipt={verified:true,ownerId:o.actorId,runId:o.runId,attemptId:o.attemptId,requestId:o.requestId,answer:o.answer,expectedSaveRevision:o.expectedSaveRevision,saveRevision:o.expectedSaveRevision+1,success:o.success};current.priorReceipt=receipt;current.context.saveRevision=receipt.saveRevision;return {committed:true,receipt,record};}};
 return {q,current,ports,commits:()=>commits,fail:()=>{fail=true;}};
}
