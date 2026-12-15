'use strict';
// Design-time only: no registration, execution or learning side effects.
const sc=require('./spellcraft');
function audit(plan, registry=require('./registry.json')) {
 const {cores,pairs}=sc.validateRegistry(registry);
 const refs=new Set([...cores.keys(),...registry.pairs.map(x=>x.origin).filter(Boolean),...pairs.keys(),...registry.legacyElementFusions.map(x=>x.id),...registry.pendingProfiles.map(x=>x.audit_id),...registry.variants.map(x=>x.id)]);
 const reserved=new Set(registry.pendingProfiles.filter(x=>x.suggested_cores?.length===2).map(x=>sc.pairKey(...x.suggested_cores)));
 const ids=new Set(), visuals=new Set(), proposed=new Set();
 if(!Array.isArray(plan))throw Error('INVALID_PLAN');
 return plan.map(p=>{
  if(!p||!/^KPJ-\d{2}$/.test(p.conceptId)||ids.has(p.conceptId)||!p.name||!p.mechanic||!p.visual?.id||!p.visual.description||visuals.has(p.visual.id)||p.visual.renderStatus!=='concept_only'||p.executionReady!==false||p.status!=='development_scope_accepted_design_pending')throw Error('INVALID_CONCEPT');
  ids.add(p.conceptId); visuals.add(p.visual.id);
  if(!['reuse','pending','variant','fusion'].includes(p.route)||!Array.isArray(p.references)||p.references.some(r=>!refs.has(r)))throw Error('INVALID_REFERENCE');
  if(p.route!=='fusion') {if(p.recipe!==null||!p.references.length)throw Error('INVALID_REUSE');return {id:p.conceptId,route:p.route};}
  if(!Array.isArray(p.recipe)||p.recipe.length!==2||!p.recipe.every(k=>cores.has(k)))throw Error('UNKNOWN_CORE');
  const key=sc.pairKey(...p.recipe);if((pairs.has(key)&&pairs.get(key).origin!==p.conceptId)||reserved.has(key)||proposed.has(key))throw Error('PAIR_COLLISION:'+key);
  proposed.add(key);
  return {id:p.conceptId,route:p.route,pair:key,previewMana:[0,25,50,75,90].map(harmony=>({harmony,ranks:[1,2,3,4].map(rank=>sc.fusionMana(...p.recipe.map(k=>cores.get(k).mana),harmony,rank))})),executionReady:false};
 });
}
module.exports={audit};
