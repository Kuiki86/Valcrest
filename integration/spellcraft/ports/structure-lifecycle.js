'use strict';
// Isolated personal staging only. Existing engines own all effects and costs.
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const repair=new Set(['metal','circuit','weld','crystal','organic','mechanism','substrate']);
const study=new Set(['fracture','curse']);
function supports(spec){
 return spec.engine==='optical_cast'||spec.engine==='structure_engine'||
  spec.engine==='fusion_effects'&&(repair.has(spec.operation)||study.has(spec.operation)||spec.operation==='precision');
}
function preflight(snapshot,spec,args){
 // Native inventory debit and the repair must be one atomic host operation.
 if(spec.engine==='fusion_effects'&&repair.has(spec.operation))
  ok(!snapshot.structures?.[args.objectId]?.missingMatter,'PERSONAL_REPLACEMENT_REVIEW');
}
function settle(snapshot,result,spec,binding,action,key){
 if(spec.engine==='optical_cast'){
  const instance=result.state.opticalFields?.[action.requestId];
  ok(instance?.id===action.requestId&&instance.ownerId===binding.actorId&&instance.sourceId===action.inputs.source.id,'MISSING_LIFECYCLE_INSTANCE');
  instance.originKey=key;
 }else if(study.has(spec.operation)){
  // Facts already learned are not a persistent magical effect. Do not tag or erase them.
  const actor=result.state.actors[binding.actorId],objectId=action.inputs.objectId;
  ok(spec.operation==='curse'?actor.curseStudies?.[objectId]!=null:actor.structureStudies?.[objectId]!=null,'MISSING_STUDY_RESULT');
 }else{
  // A settled repair or damage receipt is not a live buff. No reversal on D04.
  const field=repair.has(spec.operation)||spec.operation==='reconstruct'?'repaired':'structuralDamage';
  ok(int(result.receipt[field],0),'MISSING_STRUCTURE_RESOLUTION');
 }
}
module.exports={supports,preflight,settle};
