'use strict';
// Attempt-local escrow in the original workshop save; no second inventory,
// solver, reward path, clock, or client-selected quote.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {resourcePolicy,splitResearchResources}=require('./research-rules');
const {hash}=require('./catalog'),copy=structuredClone;
const scopeFields=['actorId','runId','epoch','discoveryId','discoveryRevision','catalogRevision','researchCatalogRevision','planId','assignmentId','taskId','learningGoal','effectId','researchRevision'];
const scope=o=>Object.fromEntries(scopeFields.map(k=>[k,o[k]]));
function planReservation(base,order,phase,rule){
 if(phase==='launch'){
  if(rule.reservationType===undefined)return null; // previous no-cost/reference paths
  const p=resourcePolicy(rule.reservationType),recipe={mana:rule.mana,materials:copy(rule.materials)};
  ok(p.successPercent===100&&(recipe.mana>0||Object.keys(recipe.materials).length>0),'RESEARCH_RESERVATION_RECIPE');
  // No partially refundable mana until the native cap/regeneration rule is
  // qualified. Current partial-loss proposals reserve only materials.
  ok(!recipe.mana||p.failurePercent===100,'RESEARCH_RESERVATION_MANA_RETURN');
  const split=splitResearchResources(p.type,recipe,'success');
  ok(same(split.reserved,recipe),'RESEARCH_RESERVATION_RECIPE');
  const record={schemaVersion:1,policyVersion:p.policyVersion,type:p.type,status:'reserved',binding:scope(order),launchRequestId:order.requestId,recipe:copy(split.reserved)};
  return {record,releaseMaterials:{}};
 }
 const previous=base.spellcraft?.workshop?.attempts?.[order.attemptId],record=previous?.resourceReservation;
 if(record===undefined){
  const launch=previous&&base.spellcraft.workshop.receipts[hash([order.actorId,previous.requestId])];
  ok(rule.reservationType===undefined&&launch?.impact?.reservationDigest===undefined,'RESEARCH_RESERVATION_MISSING');return null;
 }
 ok(previous.verified===true&&previous.status==='open'&&previous.attemptId===order.attemptId&&
  record.schemaVersion===1&&record.status==='reserved'&&same(record.binding,scope(order))&&
  record.policyVersion===resourcePolicy(record.type).policyVersion&&id(record.launchRequestId)&&
  previous.requestId===record.launchRequestId,'RESEARCH_RESERVATION_BINDING');
 const launch=base.spellcraft.workshop.receipts[hash([order.actorId,record.launchRequestId])];
 ok(launch?.kind==='launch'&&launch.attemptId===order.attemptId&&launch.actorId===order.actorId&&launch.runId===order.runId&&
  launch.impact?.reservationDigest===hash(record),'RESEARCH_RESERVATION_BINDING');
 ok(rule.mana===0&&Object.keys(rule.materials).length===0&&(rule.reservationType===undefined||rule.reservationType===record.type),'RESEARCH_RESERVATION_DOUBLE_CHARGE');
 const outcome=phase==='complete-success'?'success':phase==='complete-incorrect'?'failure':phase==='abort'?'abort':null;
 const settlement=splitResearchResources(record.type,record.recipe,outcome);
 ok(!settlement.released.mana,'RESEARCH_RESERVATION_MANA_RETURN');
 return {record:{...copy(record),status:'settled',settlement,settledRequestId:order.requestId},releaseMaterials:settlement.released.materials};
}
module.exports={planReservation};
