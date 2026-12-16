'use strict';
// Isolated staging only; never grant a new host entitlement.
const {ok}=require('../valcrest_spellcraft_work/modular_transaction');
const life=require('../valcrest_spellcraft_work/effect_engine');
function supports(spec){return ['control_engine','impulse_field','cast_engine'].includes(spec.engine)&&['nullzone','dispel','impulse','barrier'].includes(spec.operation);}
function settle(snapshot,result,spec,binding,action,key){
 const s=result.state;
 if(spec.operation==='dispel'){
  const target=action.inputs.effectId;
  ok(life.list(snapshot).some(e=>e.instanceId===target),'MISSING_DISPEL_TARGET');
  ok(life.list(s).some(e=>e.instanceId===target)===action.inputs.hostCheck.resisted,'DISPEL_RESULT_MISMATCH');
  return; // A resolved dispel is not a lasting effect and must never be undone by D04.
 }
 const store=spec.operation==='nullzone'?s.nullzones:spec.operation==='barrier'?s.effects:s.impulseFields;
 const id=spec.operation==='impulse'?'impulse-field-'+action.requestId:action.requestId;
 const instance=store?.[id];
 ok(instance?.id===id&&instance.ownerId===binding.actorId,'MISSING_LIFECYCLE_INSTANCE');
 instance.originKey=key;
}
module.exports={supports,settle};
