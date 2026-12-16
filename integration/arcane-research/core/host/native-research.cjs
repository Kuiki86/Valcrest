'use strict';
// Composition only. All recipes, rules, model assessment and game saves remain
// with their original owners. Never mark an unverified source installed.
const {connectSpellcraft}=require('./spellcraft-provider.cjs');
function composeNativeResearch({enabled=false,sourceCommit,ports,practical,game,discovery,openIsolated,randomSeed}={}){
 if(enabled!==true)return Object.freeze({enabled:false});
 const {policy,rules,design,catalogRevision,createLessonProjection,createStructuredResearch,createNativeReferenceWorkshop}=ports;
 if(!Array.isArray(practical)||practical.length!==15||new Set(practical.map(p=>p.taskId)).size!==15||
 practical.some(p=>policy.engineStamps[p.taskId]!==p.revision)||policy.teachingIds.length!==22||policy.pendingApplications.length!==0)throw Error('PRACTICAL_COVERAGE');
 // Recipe approvals are tied to the exact reviewed source commit. A newer
 // graphic/code commit must not silently become the approved recipe source.
 for(const taskId of [...policy.teachingIds,...Object.keys(policy.engineStamps)]){
  if(rules.practicalRequirement(taskId).sourceCommit!==sourceCommit)throw Error('RESEARCH_SOURCE_APPROVAL_REQUIRED');
 }
 const {projection,structuredTrials}=connectSpellcraft({enabled:true,sourceCommit,design,catalogRevision,createLessonProjection,createStructuredResearch,practical,teachingPractical:policy.teachingIds});
 if(new Set(structuredTrials.promptTaskIds()).size!==120||structuredTrials.virtualTaskIds().length!==83)throw Error('RESEARCH_PROMPT_COVERAGE');
 const structuredRules=rules.createStructuredSimulationRules(structuredTrials.virtualTaskIds());
 const rows=Object.fromEntries(['MEC-001','OPT-001','ELE-006'].map(id=>[id,{teaching:projection.readTeaching(id),hints:[1,2,3].map(n=>projection.readHint(id,n))}]));
 return createNativeReferenceWorkshop({enabled:true,game,discovery,openIsolated,randomSeed,lessonContent:{sourceCommit,rows},structuredTrials,structuredRules,lessons:projection.readLesson});
}
module.exports={composeNativeResearch};
