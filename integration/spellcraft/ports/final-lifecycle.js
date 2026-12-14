'use strict';
// Isolated staging only. No new damage, corpse, status or behavior engine.
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
function supports(spec){return ['imperative_engine','infection_engine','corpse_registry','corpse_burst'].includes(spec.engine)||spec.engine==='summon_engine'&&spec.operation==='raise';}
function prepare(snapshot,spec,request,key){
 if(spec.engine!=='corpse_burst')return;
 ok(request.hostCheck&&request.hostCheck.originKey===undefined,'PERSONAL_ORIGIN_OVERRIDE');
 if(spec.operation==='methane'){
  ok(!snapshot.environmentArena,'PERSONAL_ENVIRONMENT_REVIEW');
  // The existing burning store cannot separate overlapping sources.
  ok(Object.keys(request.hostCheck.targets??{}).every(t=>!snapshot.creatureStatuses?.[t]?.burning),'PERSONAL_BURNING_OVERLAP');
 }
 if(spec.operation==='corrosive')request.hostCheck.originKey=key;
}
function settle(snapshot,result,spec,binding,action,key){
 const s=result.state,id=action.requestId,owner=binding.actorId,inputs=action.inputs;
 if(spec.engine==='imperative_engine'){
  const e=s.imperatives?.[inputs.targetId];
  if(result.receipt.applied===true){ok(e?.ownerId===owner&&e.id==='impulse-'+id,'MISSING_LIFECYCLE_INSTANCE');e.originKey=key;}
  else ok(result.receipt.applied===false&&!e,'MISSING_IMPERATIVE_RESOLUTION');
 }else if(spec.engine==='infection_engine'){
  const e=s.creatureStatuses?.[inputs.targetId]?.seuchenfluch;
  if(result.receipt.applied===true){
   if(e){ok(e.ownerId===owner&&e.castId===id,'INFECTION_ORIGIN_MISMATCH');e.originKey=key;}
   else ok(!require('../valcrest_spellcraft_work/combatant').get(s,inputs.targetId)?.hp,'MISSING_INFECTION_STATUS');
  }else ok(result.receipt.applied===false&&!e,'MISSING_INFECTION_RESOLUTION');
 }else if(spec.operation==='raise'){
  const g=s.summons?.[id];ok(g?.ownerId===owner&&g.corpseId===inputs.corpseId&&s.corpses?.[g.corpseId]?.binding===id,'MISSING_CORPSE_BINDING');g.originKey=key;
 }else if(spec.engine==='corpse_registry'){
  const e=s.corpses?.[inputs.corpseId]?.[spec.operation==='claim'?'claim':'consecration'];
  ok(e?.ownerId===owner&&e.id===id,'MISSING_CORPSE_BINDING');e.originKey=key;
 }else{
  ok(int(result.receipt.totalHpLoss)&&s.corpses?.[inputs.corpseId]?.status==='spent','MISSING_BURST_RESOLUTION');
  for(const [target,rows] of Object.entries(s.creatureStatuses??{}))for(const e of Object.values(rows)){
   if(e.ownerId!==owner||e.castId!==id||e.spellId!==binding.effectId)continue;
   ok(!snapshot.creatureStatuses?.[target]?.[e.statusId],'PERSONAL_STATUS_OVERLAP');e.originKey=key;
  }
  // Damage, consumed corpse, loot history and spent applications are permanent consequences.
 }
}
module.exports={supports,prepare,settle};
