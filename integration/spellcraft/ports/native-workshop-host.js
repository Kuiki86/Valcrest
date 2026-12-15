'use strict';
// T1c / decision 52: composition for the existing native game, not a second
// save, solver, identity provider, or Discovery registry. Disabled by default.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog');
const {createExistingSaveBoundary}=require('./existing-save');
const {createLocalWorkshop}=require('./local-workshop');
const {createNativeWorkshopImpact}=require('./native-workshop-impact');
const {projectAccess,nativeName}=require('./native-research-access');
const {projectCatalog}=require('./research-source');
const rules=require('./research-rules');
const {localEpoch}=require('../../../data/spellcraft-native-primitives.js');
const copy=structuredClone;
function createNativeWorkshopHost({enabled=false,game,discovery,authenticate,authorize,readEpoch=localEpoch,readAssignment,readInstallation,allocateTrial,readRule=rules.readRule,openIsolated}={}){
 if(enabled!==true)return Object.freeze({enabled:false});
 ok([authenticate,authorize,readEpoch,readAssignment,readInstallation,allocateTrial,readRule,openIsolated].every(f=>typeof f==='function')&&
  ['createRegistry','readDiscoveryProjection','createResearchLaunchService','createResearchCompletionService'].every(k=>typeof discovery?.[k]==='function'),'WORKSHOP_HOST_PORTS');
 const boundary=createExistingSaveBoundary(game),registry=discovery.createRegistry(c.snapshot());
 async function invoke(session,input,kind){
  const q=copy(input);
  ok(q&&id(q.expectedRunId)&&id(q.requestId)&&int(q.expectedSaveRevision),'WORKSHOP_HOST_REQUEST');
  const a=copy(await authenticate(session));
  ok(id(a?.actorId),'WORKSHOP_AUTH');
  const e=boundary.open(q.expectedRunId),ownerId=a.actorId,runId=e.base.persist.run_id;
  ok([1,2,3].includes(e.slot),'WORKSHOP_HOST_SLOT');
  const authorized=await authorize(copy(e.base),copy(a));
  boundary.check(e);
  ok(authorized?.verified===true&&authorized.ownerId===ownerId&&authorized.runId===runId,'WORKSHOP_HOST_OWNER');
  const epoch=readEpoch(copy(e.base),ownerId);
  ok(int(epoch),'WORKSHOP_HOST_EPOCH');
  function current(){
   boundary.check(e);
   ok(readEpoch(copy(e.base),ownerId)===epoch,'WORKSHOP_HOST_EPOCH');
  }
  const context={verified:true,ownerId,runId,saveRevision:e.base.persist.revision,epoch,mode:'world',hostReady:true,catalogRevision:c.revision};
  const env={verified:true,ownerId,runId,epoch,revision:context.saveRevision,save:copy(e.base)};
  // Only the current native save determines which discovery a completion or
  // abort belongs to; the caller cannot supply a different discovery or state.
  const attempt=kind==='launch'?null:e.base.spellcraft?.workshop?.attempts?.[q.attemptId];
  const discoveryId=kind==='launch'?q.discoveryId:attempt?.discoveryId;
  ok(id(discoveryId)&&(kind==='launch'||attempt?.actorId===ownerId&&attempt.runId===runId),'WORKSHOP_HOST_ATTEMPT');
  const {state}=discovery.readDiscoveryProjection(env,{principalId:ownerId,discoveryId,requestId:q.requestId});
  ok(state?.ownerId===ownerId&&state.id===discoveryId&&state.catalogRevision===c.revision&&state.stage==='researching','WORKSHOP_HOST_STATE');
  // Freeze one installation/assignment per native baseline. An injected
  // verified=true alone is insufficient: the real scene/mentor access is
  // projected again on every read, and canonical Discovery checks the plan.
  const installation=copy(await readInstallation({actorId:ownerId,runId,epoch}));
  current();
  const catalog=projectCatalog(installation);
  ok(installation.ownerId===ownerId&&installation.runId===runId&&installation.epoch===epoch,'WORKSHOP_HOST_INSTALLATION');
  const assignment=copy(await readAssignment(copy(env),copy(state),copy(catalog)));
  current();
  ok(assignment?.verified===true&&assignment.ownerId===ownerId&&assignment.discoveryId===state.id&&
   assignment.discoveryRevision===state.revision&&assignment.catalogRevision===c.revision&&
   assignment.researchCatalogRevision===catalog.revision,'WORKSHOP_HOST_ASSIGNMENT');
  function impact(base,order,phase){
   const rule=copy(readRule(copy(base),copy(order),phase));
   // Decision 19: this workshop awards academic discipline XP only. The
   // generic resource adapter can stage hero XP, but it is not authorized here.
   ok(rule?.xp===0,'WORKSHOP_HERO_XP_NOT_AUTHORIZED');
   ok(phase==='complete-success'?int(rule.researchXP):rule.researchXP===undefined||rule.researchXP===0,'RESEARCH_XP_RULE');
   const stage=createNativeWorkshopImpact({readRule:()=>rule,openIsolated:checkpoint=>{
    const n=openIsolated(checkpoint);ok(n!==game&&n?.S?.()!==e.live,'WORKSHOP_NATIVE_ISOLATION');return n;
   }});
   const result=stage(base,order,phase);
   ok(rule.minutes===undefined||int(rule.minutes,0,1440)&&(!rule.minutes||phase==='launch'),'RESEARCH_TIME_RULE');
   result.minutes=rule.minutes??0;
   if(phase==='complete-success'){
    const task=catalog.tasks.find(t=>t.id===order.taskId);ok(task,'RESEARCH_XP_DISCIPLINE');
    result.researchReward={...rule,disciplineId:task.disciplineId};
   }
   return result;
  }
  const shop=createLocalWorkshop({game,discovery,authenticate:async()=>a,
   readMentorName:key=>nativeName(game,key)[0],
   readContext:async(base,actor)=>{
    current();ok(same(base,e.base)&&actor.actorId===ownerId,'WORKSHOP_HOST_CONTEXT');
    const access=projectAccess(game,context,assignment,installation);
    return {context:copy(context),state:copy(state),registry,assignment:copy(assignment),catalog,access};
   },
   readInstallation:async binding=>{
    current();ok(binding.actorId===ownerId&&binding.runId===runId&&binding.epoch===epoch,'WORKSHOP_HOST_INSTALLATION');
    return copy(installation);
   },
   allocateTrial:async(binding,trial)=>{
    current();const result=await allocateTrial(copy(binding),trial);current();return result;
   },
   stageImpact:(base,order,phase)=>{
    current();ok(same(base,e.base)&&order.actorId===ownerId&&order.runId===runId&&order.epoch===epoch,'WORKSHOP_HOST_CONTEXT');
    return impact(base,order,phase);
   }
  });
  return shop[kind](session,q);
 }
 return Object.freeze({enabled:true,openResearch:(session,q)=>invoke(session,q,'launch'),
  completeResearch:(session,q)=>invoke(session,q,'complete'),abortResearch:(session,q)=>invoke(session,q,'abort'),helpResearch:(session,q)=>invoke(session,q,'help')});
}
module.exports={createNativeWorkshopHost};
