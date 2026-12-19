'use strict';
// Versioned extension of the *existing* 120-model adapter. Keep the historical
// adapter and the catalog digest unchanged, so previously saved attempts and
// bindings continue to work. Only MEC-009 receives a new model revision.
const {createStructuredResearch}=require('./arcane-structured-research');
const dynamics=require('../../arcane-research/core/mechanica/dynamics.js');
function createDynamicsResearch(config){
 const base=createStructuredResearch(config),id=dynamics.taskId,legacy=config.models.find(m=>m.ids.includes(id));
 if(!legacy||legacy.revisionFor(id)!==dynamics.revision)throw Error('MEC_DYNAMICS_MODEL');
 // The base adapter requires exactly three complete discipline models. The
 // revised adapter is called exclusively for MEC-009; other ids use base.
 const model={...legacy,revision:dynamics.revision,generate:(task,...args)=>{
  if(task!==id)throw Error('MEC_DYNAMICS_SCOPE');
  return legacy.generate(task,...args,dynamics.revision);
 },goal:dynamics.goal};
 const revised=createStructuredResearch({...config,models:config.models.map(m=>m===legacy?model:m)});
 const isDynamics=t=>t?.taskId===id;
 function forSaved(saved,binding){
  if(!isDynamics(binding))return base;
  if(saved?.modelRevision===dynamics.revision)return revised;
  if(saved?.modelRevision===legacy.revision)return base;
  throw Error('STRUCTURED_RESEARCH:ATTEMPT_STALE');
 }
 function verify(saved,binding){
  const adapter=forSaved(saved,binding);
  if(isDynamics(binding)){
   const current=adapter.descriptor(binding,saved.seed);
   // Exact saved schema binds the revision: a revision-only downgrade cannot
   // turn a new four-station task into the historical three-field task.
   if(JSON.stringify(saved.controls)!==JSON.stringify(current.controls))throw Error('STRUCTURED_RESEARCH:ATTEMPT_STALE');
  }
  return adapter;
 }
 const list=()=>Object.freeze(base.list().map(t=>isDynamics(t)?revised.list().find(isDynamics):t));
 return Object.freeze({...base,list,
  descriptor:(binding,seed)=>(isDynamics(binding)?revised:base).descriptor(binding,seed),
  check:(saved,binding,answer)=>verify(saved,binding).check(saved,binding,answer),
  publicPrompt:(saved,binding)=>verify(saved,binding).publicPrompt(saved,binding)
 });
}
module.exports=Object.freeze({createDynamicsResearch});
