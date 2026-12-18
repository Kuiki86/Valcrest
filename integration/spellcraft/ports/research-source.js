'use strict';
// W15c/W16b: translate the delegated design into the existing Discovery
// research contract. Installation evidence and access are independent.
// This module neither stores attempts nor grants research/XP/spell access.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog'),research=require('./research-index'),practicalPolicy=require('./practical-research-policy');
const models=Object.freeze({
 'MEC-001':Object.freeze({trial:'weigh',comparators:Object.freeze(['006'])}),
 'OPT-001':Object.freeze({trial:'mirror',comparators:Object.freeze([])}),
 'ELE-006':Object.freeze({trial:'nodeRead',comparators:Object.freeze(['hexblitz'])})
});
const structuredKind='arcane-structured-v1';
function projectCatalog(installation,structuredTrials){
 const d=research.designSnapshot();
 ok(installation?.verified===true&&installation.catalogRevision===c.revision&&
  installation.designRevision===d.revision&&id(installation.installationRevision)&&
  Array.isArray(installation.trials)&&installation.trials.length<=123,'RESEARCH_INSTALLATION');
 const installed=new Map(),structured=new Map();
 if(structuredTrials!==undefined){
  ok(['list','descriptor','selectNewSeed','check','publicPrompt','promptTaskIds'].every(k=>typeof structuredTrials[k]==='function'),'STRUCTURED_RESEARCH_PORTS');
  for(const t of structuredTrials.list())if(structuredTrials.promptTaskIds().includes(t.taskId)){
   const r=require('./research-rules');
   if(t.executionMode==='practical'){
    const q=r.practicalRequirement(t.taskId);
    ok(practicalPolicy.practicalStamp(t.taskId)===t.practicalRevision&&typeof t.practicalRevision==='string'&&t.recipeDecision===q.decision&&t.sourceCommit===q.sourceCommit,'PRACTICAL_INSTALLATION');
    structured.set(t.taskId,t);
   }else if(r.createStructuredSimulationRules(typeof structuredTrials.virtualTaskIds==='function'?structuredTrials.virtualTaskIds():['ARC-004']).quote(t.taskId).status==='structured-simulation-rule')structured.set(t.taskId,t);
  }
 }
 for(const x of installation.trials){
  ok(x&&typeof x==='object','RESEARCH_TRIAL_INSTALLATION');
  const scalar=Object.hasOwn(models,x.taskId)&&x.trial===models[x.taskId].trial;
  const model=structured.get(x.taskId),extended=x.trial===structuredKind&&model&&model.modelRevision===x.modelRevision&&model.sourceCommit===x.sourceCommit&&
   (model.executionMode==='practical'?x.executionMode==='practical'&&x.practicalRevision===model.practicalRevision&&x.recipeDecision===model.recipeDecision:
    x.executionMode===undefined&&x.practicalRevision===undefined&&x.recipeDecision===undefined);
  ok((scalar||extended)&&x.verified===true&&!installed.has(x.taskId),'RESEARCH_TRIAL_INSTALLATION');
  installed.set(x.taskId,x.trial);
 }
 ok([...installed.keys()].every(id=>d.tasks.some(t=>t.id===id)),'RESEARCH_UNKNOWN_TASK');
 const entries=d.tasks.map(t=>{
  const model=Object.hasOwn(models,t.id)?models[t.id]:null;
  const effectIds=[...new Set([...t.relatedEffectIds,...(model?.comparators??[])])];
  ok(effectIds.every(id=>d.effects.some(e=>e.effectId===id)),'RESEARCH_COMPARATOR');
  const extended=installed.get(t.id)===structuredKind;
  return {id:t.id,disciplineId:t.disciplineId,status:installed.has(t.id)?'implemented':model?'prototype':'catalogued',
   learningGoals:[t.id+'-goal'],effectIds,designLearningGoal:t.designLearningGoal,
   trial:extended?structuredKind:model?.trial??null,...(extended?{researchKind:effectIds.length?'application':'foundation',modelRevision:structured.get(t.id).modelRevision,sourceCommit:structured.get(t.id).sourceCommit,...(structured.get(t.id).executionMode==='practical'?{executionMode:'practical',practicalRevision:structured.get(t.id).practicalRevision,recipeDecision:54}:{})}:{})};
 });
 // A verified catalogue is not a verified assignment, access or completeness.
 return c.freeze({verified:true,complete:false,designRevision:d.revision,catalogRevision:c.revision,
  revision:c.hash([d.revision,installation.installationRevision,entries]),disciplines:d.disciplines.map(x=>x.id),tasks:entries});
}
// Trusted host callbacks; no request parameters from the client can install
// a solver or choose a seed. Use these ports in the existing createWorkshop.
function createResearchSource({readInstallation,allocateTrial,structuredTrials}){
 ok(typeof readInstallation==='function'&&typeof allocateTrial==='function','RESEARCH_SOURCE_PORTS');
 async function catalog(context){
  context=structuredClone(context);
  ok(context?.verified===true&&id(context.ownerId)&&id(context.runId)&&int(context.epoch)&&
   context.catalogRevision===c.revision,'RESEARCH_SOURCE_CONTEXT');
  const installation=await readInstallation({actorId:context.ownerId,runId:context.runId,epoch:context.epoch});
  ok(installation?.ownerId===context.ownerId&&installation.runId===context.runId&&installation.epoch===context.epoch,'RESEARCH_INSTALLATION_CONTEXT');
  return projectCatalog(structuredClone(installation),structuredTrials);
 }
 async function resolveTrial(binding){
  binding=structuredClone(binding);
  ok(binding&&id(binding.actorId)&&id(binding.runId)&&int(binding.epoch)&&id(binding.taskId)&&id(binding.learningGoal)&&
   (binding.effectId===null||typeof binding.effectId==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(binding.effectId)),'DESIGN_TRIAL_BINDING');
  const x=await catalog({verified:true,ownerId:binding.actorId,runId:binding.runId,epoch:binding.epoch,catalogRevision:binding.catalogRevision});
  const t=x.tasks.find(t=>t.id===binding.taskId);
  ok(binding.researchCatalogRevision===x.revision&&t?.status==='implemented'&&
   t.learningGoals.includes(binding.learningGoal)&&(t.researchKind==='foundation'?binding.effectId===null&&t.effectIds.length===0:t.effectIds.includes(binding.effectId)),'DESIGN_TRIAL_UNAVAILABLE');
  const spec=await allocateTrial(structuredClone(binding),t.trial);
  ok(spec?.verified===true&&spec.taskId===t.id&&spec.trial===t.trial&&spec.researchCatalogRevision===x.revision&&
   int(spec.seed,0,4294967295)&&(t.trial===structuredKind?!Object.hasOwn(spec,'stage'):int(spec.stage,0,2)),'DESIGN_TRIAL_ALLOCATION');
  if(t.trial===structuredKind){
   // Only newly allocated trials pass this selection; saved attempts
   // are rechecked directly with their unchanged persisted seeds.
   const seed=structuredTrials.selectNewSeed(t.id,spec.seed);
   ok(int(seed,0,4294967295),'DESIGN_TRIAL_VARIATION');
   const descriptor=structuredTrials.descriptor(binding,seed);
   ok(descriptor.modelRevision===t.modelRevision&&descriptor.sourceCommit===t.sourceCommit,'DESIGN_TRIAL_ALLOCATION');
   structuredTrials.publicPrompt(descriptor,binding);
   return c.freeze({taskId:t.id,verified:true,researchCatalogRevision:x.revision,trial:t.trial,seed,structured:descriptor});
  }
  return c.freeze({taskId:t.id,verified:true,researchCatalogRevision:x.revision,trial:t.trial,stage:spec.stage,seed:spec.seed});
 }
 return Object.freeze({catalog,resolveTrial});
}
module.exports={projectCatalog,createResearchSource};
