'use strict';
// A single exhaustive release blocker projection. This is diagnostic only,
// never a capability grant or replacement for the scenario planner.
const c=require('./catalog'),specialist=require('./specialist'),scenarios=require('./scenarios');
const audit=require('../valcrest_spellcraft_work/EXECUTION_AUDIT_1.7.15.json').entries;
function report(){
 const rows=c.spellSnapshot().entries.map(e=>{
  const blockers=['NATIVE_HOST_AUTHORITY_AND_INSTALLATION'];
  let route='unbound',checks=[],observedRanks=[];
  if(e.nativeProfile){route='native-preview';blockers.push('PERSONAL_NATIVE_RANK_MAPPING','PERSONAL_NATIVE_TURN_EXECUTION');}
  else if(e.specialist?.previewOnly){
   route=specialist.personalLifecycleAvailable(e.id)?'specialist-staged':'specialist-unbound';
   observedRanks=audit.find(a=>a.id===e.id)?.observedRanks??[];
   blockers.push('LIVE_SPECIALIST_LIFECYCLE','AUTHORITATIVE_SCENARIO_PLAN');
  }else if(e.draft){
   route='scenario-planner';checks=scenarios.requirements(e.id).requiredScenarios;
   if(c.operation(e.id)?.family==='command')blockers.push('NATIVE_IMPERATIVE_BOSS_EVIDENCE');
   blockers.push('LIVE_PROFILE_EXECUTION_AND_REVOCATION');
  }else blockers.push('PROFILE_ROUTE_UNBOUND');
  if(!e.schoolId)blockers.push('HOST_SCHOOL_BINDING');
  return {effectId:e.id,kind:e.kind,route,profileDigest:c.hash(e.draft?.profile??e.nativeProfile??null),
   checks,observedRanks,blockers,live:false};
 });
 const counts=Object.fromEntries([...new Set(rows.map(r=>r.route))].sort().map(k=>[k,rows.filter(r=>r.route===k).length]));
 return c.freeze({catalogRevision:c.revision,releaseReady:false,counts,rows});
}
module.exports={report};
