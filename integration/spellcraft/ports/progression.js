'use strict';
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {isDeepStrictEqual:same}=require('node:util');
const catalog=require('./catalog');
const {revision,hash}=catalog;

function official(save,actorId,q,ctx,discovery){
 const {approval,deployment:official,mapping}=ctx;
 const a=save.spellcraft,key=q.discoveryId,release=q.kind==='release';
 const reserves=a.masteryReserves??={},reserve=Object.hasOwn(reserves,key)?reserves[key]:null;
 const source=release?reserve:Object.hasOwn(a.experimental??{},key)?a.experimental[key]:null;
 ok(!save.combat&&!save.suspendedCombat,'MIGRATION_OUTSIDE_COMBAT_REQUIRED');
 ok(source&&source.ownerId===actorId&&approval?.ownerId===actorId&&approval.discoveryId===key&&
  approval.confirmed===true&&approval.discoveryRevision===source.discoveryRevision&&approval.profileId===source.profileId&&
  typeof approval.compatible==='boolean'&&approval.activeEffects===false,'MIGRATION_REVIEW_REQUIRED');
 const target=catalog.spellSnapshot().entries.find(p=>p.id===approval.effectId);
 // A separately approved lower cap still binds to the installed runtime and its exact profile.
 ok(target?.kind==='fusion'&&official?.verified===true&&official.status==='implemented'&&
  official.kind===target.kind&&official.id===target.id&&int(official.maxRank,1,target.maxRank)&&
  (official.catalogRevision===revision?official.maxRank===target.maxRank:official.runtimeRevision===revision)&&
  approval.catalogRevision===official.catalogRevision&&official.digest===hash({...target,maxRank:official.maxRank})&&
  approval.officialDigest===official.digest,'OFFICIAL_DEPLOYMENT_REQUIRED');
 ok(int(a.revision)&&int(a.revision+1)&&Array.isArray(a.learnedFusions),'INVALID_PROGRESS');
 const levels=a.progress.fusionMastery,k=target.id,old=levels[k]??0;
 ok(int(old,0,official.maxRank)&&a.learnedFusions.includes(k)===(old>0),'INVALID_OFFICIAL_PROGRESS');
 if(release){
  ok(reserve.discoveryId===key&&reserve.revision===q.expectedReserveRevision&&!Object.hasOwn(a.experimental??{},key)&&old>0,'STALE_RESERVE');
 }else{
  ok(!reserve&&int(source.rank,1,4)&&(source.discoveryId===undefined||source.discoveryId===key),'INVALID_SOURCE');
 }
 const result={effectId:k};
 if(release||mapping||source.progress!=null||!approval.compatible||source.rank>official.maxRank||approval.masteryMappingDecisionId!=null){
  ok(discovery&&mapping&&mapping.decisionId===approval.masteryMappingDecisionId&&
   (approval.compatible||mapping.kind==='reviewed-change'),'MASTERY_MAPPING_REQUIRED');
  const context={actorId,epoch:ctx.epoch,saveRevision:ctx.revision,requestId:q.requestId,inCombat:false,
   activeEffects:false,reserveMigrationSupported:true,catalogRevision:official.catalogRevision};
  const input={official,currentRank:old,mapping,context};
  const plan=release?discovery.planMasteryRelease({...input,reserve}):
   discovery.planMasteryMigration({...input,source:{...source,discoveryId:key}});
  ok(plan.status==='ready',plan.reason||'INCOMPATIBLE_MASTERY');
  if(!release){
   const prepared=discovery.prepareMigration({discovery:ctx.discovery,experimental:{...source,discoveryId:key},
    official,approval,context,mastery:{mapping,currentRank:old}});
   ok(prepared.status==='ready'&&same(prepared.request,q)&&same(prepared.binding.masteryPlan,plan),'DISCOVERY_APPROVAL_REQUIRED');
   result.migrationBinding=prepared.binding;
  }
  const receipt={kind:plan.kind,requestId:q.requestId,ownerId:actorId,effectId:k,epoch:ctx.epoch,
   expectedRevision:ctx.revision,revision:ctx.revision+1,rank:plan.targetRank,reserve:plan.reserve,
   committed:true,extraXpGranted:false,rewardsGranted:false};
  ok(discovery.verifyMasteryReceipt(plan,receipt),'INVALID_MASTERY_RECEIPT');
  reserves[key]=plan.reserve;
  result.masteryReceipt=receipt;
  levels[k]=plan.targetRank;
 }else levels[k]=Math.max(old,source.rank);
 if(!old)a.learnedFusions.push(k);
 if(!release)delete a.experimental[key];
 a.revision++;
 return {...result,rank:levels[k]};
}
module.exports={official};
