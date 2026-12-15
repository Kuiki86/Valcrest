'use strict';
// Private authoritative prototype state. The live host must map this to its one canonical arena.
const m=require('./modular_transaction'),env=require('./environmental_engine');
const {ok,id,int}=m;
function validate(s){if(s.environmentArena!=null){const a=env.snapshot(s,s.environmentArena);ok(int(a.spellcraftEnvironmentRound??0,0,s.chronicle?.round??0),'INVALID_ENVIRONMENT_ROUND');const keys=new Set();for(const z of a.zones){const k=JSON.stringify([z.type,z.x,z.y]);ok(!keys.has(k),'DUPLICATE_ENVIRONMENT_ZONE');keys.add(k);}}if(s.environmentApplications!=null)ok(typeof s.environmentApplications==='object'&&!Array.isArray(s.environmentApplications)&&Object.entries(s.environmentApplications).every(([k,v])=>id(k)&&v===true),'INVALID_ENVIRONMENT_APPLICATIONS');}
function commit(state,r,host){return m.transact(state,r,'environment-commit',['kind','actionId','action','hostConfirmed'],(s,r,emit)=>{
 ok(s.environmentArena&&r.hostConfirmed===true&&typeof host?.isPublic==='function','ENVIRONMENT_COMMIT_HOST_REQUIRED');
 let result;
 if(r.kind==='action'){
  ok(id(r.actionId)&&r.action&&Object.keys(r.action).every(k=>['element','position','power','dx','dy'].includes(k)),'INVALID_ENVIRONMENT_ACTION');
  s.environmentApplications??={};ok(!Object.hasOwn(s.environmentApplications,r.actionId),'ENVIRONMENT_ACTION_USED');
  result=env.plan(s,s.environmentArena,{...r.action,hostConfirmed:true},host);s.environmentApplications[r.actionId]=true;
 }else if(r.kind==='round'){
  ok(r.actionId==null&&r.action==null,'INVALID_ENVIRONMENT_ACTION');result=env.round(s,s.environmentArena,host);ok(!result.replayed,'ENVIRONMENT_ROUND_USED');
 }else throw Error('INVALID_ENVIRONMENT_ACTION');
 // Only the canonical state diff, never arbitrary host event strings. Both endpoints must be public.
 const visible=env.visibleChanges(result.changes,host.isPublic);
 for(const row of visible){if(row.kind==='object')emit('environment.objectChanged',{position:row.position,outcome:row.state});else emit('environment.zoneChanged',{position:row.position,status:row.type,outcome:row.active?'active':'ended'});}
 s.environmentArena=structuredClone(result.arena);
 return {publicChanges:visible.length};
 });}
module.exports={validate,commit};
