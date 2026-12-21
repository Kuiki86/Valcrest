'use strict';
// Data-driven dependency worklist; no second spell registry or claimed combat
// implementation. Keep Nexus research readiness and native implementation
// readiness separate and derive both from the existing canonical audit.
const {audit}=require('./nexus-spellcraft-layer-audit.cjs'),{project}=require('./nexus-profile-index.cjs');
function worklist(){
 const a=audit(),rows=project(undefined,a).rows.filter(r=>r.kind!=='form'&&r.kind!=='variant');
 const missing=new Set(a.missingCoreIds),unquoted=new Set(a.notQuotedIds),missingRole=new Set(a.quotedWithMissingCoreRoleIds);
 const blocked=rows.filter(r=>r.blockers.includes('MISSING_NATIVE_EVIDENCE')).map(r=>{
  const missingCoreRoles=r.roles.filter(id=>missing.has(id));
  const reasons=[
   ...(r.kind==='core'&&missing.has(r.id)?['CORE_NATIVE_TEACHER_OR_EXECUTION_MISSING']:[]),
   ...(r.kind==='fusion'&&unquoted.has(r.id)?['FUSION_NATIVE_QUOTE_MISSING']:[]),
   ...(missingCoreRoles.length?['FUSION_CORE_ROLE_MISSING']:[]),
   ...(r.blockers.includes('NATIVE_DEFERRED_TRIGGER_MISSING')?['NATIVE_DEFERRED_TRIGGER_MISSING']:[]),
   ...(r.blockers.includes('NATIVE_SIGNAL_CHANNEL_UNPROVEN')?['NATIVE_SIGNAL_CHANNEL_UNPROVEN']:[])
  ];
  if(!reasons.length||missingRole.has(r.id)&&!missingCoreRoles.length)throw Error('NEXUS_NATIVE_UNEXPLAINED_BLOCKER:'+r.id);
  return {id:r.id,name:r.name,kind:r.kind,roles:r.roles,missingCoreRoles,reasons,tierV:r.tieredTasks.some(t=>t.tier===5)};
 });
 const cores=blocked.filter(r=>r.kind==='core').map(r=>({...r,dependentFusionIds:blocked.filter(f=>f.missingCoreRoles.includes(r.id)).map(f=>f.id)})).sort((a,b)=>b.dependentFusionIds.length-a.dependentFusionIds.length||a.id.localeCompare(b.id));
 const dependentFusions=blocked.filter(r=>r.kind==='fusion'&&r.missingCoreRoles.length),independentFusions=blocked.filter(r=>r.kind==='fusion'&&!r.missingCoreRoles.length);
 const counts={profiles:rows.length,blocked:blocked.length,core:cores.length,dependentFusion:dependentFusions.length,independentFusion:independentFusions.length,tierVAlsoBlocked:blocked.filter(r=>r.tierV).length};
 return {status:'NATIVE_DEPENDENCIES_NOT_RELEASE',counts,cores,dependentFusions,independentFusions};
}
module.exports=Object.freeze({worklist});
if(require.main===module){
 const result=worklist();
 const family=process.argv.find(a=>a.startsWith('--core='))?.slice(7);
 if(family){
  const core=result.cores.find(r=>r.id===family);if(!core)throw Error('NEXUS_NATIVE_CORE_NOT_FOUND:'+family);
  console.log(JSON.stringify({core,dependentFusions:result.dependentFusions.filter(f=>f.missingCoreRoles.includes(family))}));
 }else if(process.argv.includes('--full'))console.log(JSON.stringify(result));
 else console.log(JSON.stringify({counts:result.counts,priorityCores:result.cores.map(r=>({id:r.id,name:r.name,dependencyCount:r.dependentFusionIds.length})),independentFusionIds:result.independentFusions.map(r=>r.id)}));
}
