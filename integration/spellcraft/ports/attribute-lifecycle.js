'use strict';
const {ok}=require('../valcrest_spellcraft_work/modular_transaction');
function supports(spec){return ['strengthening_engine','vitality_engine'].includes(spec.engine);}
function prepare(snapshot,spec,request,key){
 // Until native mixed-source expiry is verified, never replace an existing buff.
 if(spec.engine==='strengthening_engine')ok(!snapshot.strengthening?.[request.targetId],'PERSONAL_STRENGTHENING_OVERLAP');
 else{
  ok(Array.isArray(request.targetIds)&&request.targetIds.every(id=>!snapshot.vitality?.[id]),'PERSONAL_VITALITY_OVERLAP');
  ok(request.hostCheck&&request.hostCheck.originKey===undefined,'PERSONAL_ORIGIN_OVERRIDE');
  request.hostCheck.originKey=key;
 }
}
function settle(result,spec,binding,action,key){
 const s=result.state;
 if(spec.engine==='strengthening_engine'){
  const e=s.strengthening?.[action.inputs.targetId];
  ok(e?.ownerId===binding.actorId&&e.id==='strength-'+action.requestId,'MISSING_LIFECYCLE_INSTANCE');e.originKey=key;
 }else for(const target of action.inputs.targetIds){
  const e=s.vitality?.[target];
  ok(e?.ownerId===binding.actorId&&e.contributions?.length===1&&e.contributions[0].key===key&&e.contributions[0].ownerId===binding.actorId,'MISSING_VITALITY_SOURCE');
 }
}
module.exports={supports,prepare,settle};
