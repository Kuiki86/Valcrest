'use strict';
// The review is a mapping, not a second Spellcraft catalogue or curriculum.
// This index reconciles it with the original installed registry, approved
// lesson mapping, and actual native bridge inventory. It authorizes nothing.
const R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const registry=require('../../../spellcraft/valcrest_spellcraft_work/registry.json');
const {install}=require('../../../spellcraft/valcrest_spellcraft_work/fusion_profiles.js');
const lessons=require('../../../spellcraft/Valcrest_Research_1.5/catalog.json');
const {blocks}=require('../../../spellcraft/ports/research-decisions.js');
const {audit}=require('./nexus-spellcraft-layer-audit.cjs');
const fail=(key,id)=>{throw Error('NEXUS_PROFILE_'+key+':'+id);};
const sameSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
function project(review=R,native=audit()){
 const source=structuredClone(registry);install(source);
 const canonical=new Map();
 for(const [kind,rows] of Object.entries({core:source.cores,classic:source.legacyElementFusions,fusion:source.pairs,variant:source.variants,form:source.areaForms})){
  for(const s of rows){if(canonical.has(s.id))fail('DUPLICATE_CANON',s.id);canonical.set(s.id,{kind,s});}
 }
 const lessonById=new Map(lessons.map(l=>[l.id,l]));
 if(lessonById.size!==lessons.length)fail('DUPLICATE_LESSON','catalogue');
 const direct=new Map(),focus=new Map();
 for(const [prefix,list] of Object.entries(blocks))for(const [i,[goal,refs]] of list.entries()){
  const id=prefix+'-'+String(i+1).padStart(3,'0');
  if(!lessonById.has(id)||focus.has(id))fail('LESSON_DRIFT',id);focus.set(id,goal);
  for(const e of refs.split(',').filter(Boolean)){
   if(!canonical.has(e))fail('DIRECT_EFFECT_UNKNOWN',e);
   const rows=direct.get(e)??[];if(rows.includes(id))fail('DUPLICATE_LINK',e);rows.push(id);direct.set(e,rows);
  }
 }
 if(focus.size!==lessonById.size)fail('LESSON_COVERAGE',focus.size);
 if(review?.status!=='REVIEW_ONLY_NOT_RUNTIME'||!Array.isArray(review.entries)||review.entries.length!==canonical.size)fail('REVIEW_COVERAGE','catalogue');
 const missing=new Set(native.missingCoreIds),unquoted=new Set(native.notQuotedIds),missingRole=new Set(native.quotedWithMissingCoreRoleIds);
 const ids=new Set(),rows=[];
 for(const p of review.entries){
  const c=canonical.get(p.id);
  if(!c||ids.has(p.id)||c.kind!==p.kind||p.status!=='REVIEW_ONLY')fail('ID_KIND_STATUS',p.id);ids.add(p.id);
  const {kind,s}=c;
  const roles=kind==='fusion'?s.cores:kind==='classic'?s.elements:kind==='variant'?s.parent.split(' + '):kind==='form'?[s.core]:[];
  if(!sameSet(p.roles,roles))fail('ROLES',p.id);
  if(!Number.isInteger(p.count)||p.count<3||p.count>5||!Array.isArray(p.tasks)||p.tasks.length!==p.count||new Set(p.tasks.map(t=>t.type)).size!==p.count)fail('TASK_COUNT',p.id);
  for(const t of p.tasks){const i=C.types.indexOf(t.type);if(i<0||!Number.isInteger(t.tier)||t.tier<N.minTiers[i]||t.tier>5)fail('TASK_TYPE_TIER',p.id);}
  if(!Array.isArray(p.lessons)||!p.lessons.length||new Set(p.lessons).size!==p.lessons.length||p.lessons.some(id=>!lessonById.has(id)))fail('LESSON_IDS',p.id);
  const existing=direct.get(p.id)??[];
  if(!sameSet(p.existingLinks,existing)||existing.some(id=>!p.lessons.includes(id)))fail('DIRECT_LINKS',p.id);
  const separate=kind==='variant'||kind==='form';
  // Alarm commands have a registered price and story description but no
  // native deferred trigger/grant route. A quote alone is not evidence.
  const deferredCommand=kind==='fusion'&&(native.mechanics?.[p.id]??[]).some(m=>m.family==='imperative'&&m.definition==='alarm')&&!native.provenCommands?.includes(p.id);
  // The acoustic role is now present, but original silent command explicitly
  // requires a confirmed signal channel, clear path and resistance. The
  // generic imperative cast does not prove that distinct native route.
  const unprovenSignal=kind==='fusion'&&(native.mechanics?.[p.id]??[]).some(m=>m.family==='imperative'&&m.definition==='signal')&&!native.provenCommands?.includes(p.id);
  const nativeMissing=kind==='core'&&missing.has(p.id)||kind==='fusion'&&(unquoted.has(p.id)||missingRole.has(p.id)||deferredCommand||unprovenSignal);
  const nativeStatus=separate?'SEPARATE_SCOPE':nativeMissing?'NATIVE_BINDING_OR_ROLE_MISSING':
   kind==='fusion'?'QUOTE_AND_ROLES_PRESENT_EXECUTION_UNPROVEN':kind==='core'&&native.secretTeacherIds?.includes(p.id)?'SECRET_NATIVE_TEACHER_RESTRICTED':kind==='core'&&s.status!=='legacy'?'TEACHER_AND_BUNDLE_PRESENT_EXECUTION_UNPROVEN':'EXISTING_NATIVE_ROUTE_REQUIRES_ELIGIBILITY';
  rows.push({
   id:p.id,name:s.name??p.name,kind,roles:[...roles],tieredTasks:structuredClone(p.tasks),
   directLessons:existing.map(id=>({id,focus:focus.get(id)})),
   proposedLessons:p.lessons.filter(id=>!existing.includes(id)).map(id=>({id,focus:focus.get(id)})),
   canonical: {...structuredClone(s),mana:s.mana??null,element:s.element??null,execution:s.execution??null},
   mechanics:structuredClone(native.mechanics?.[p.id]??[]),
   nativeQuote:structuredClone(native.quotes?.[p.id]??null),
   family: (native.mechanics?.[p.id]?.map(m=>m.family).sort().join('|')) || (s.family?'registry:'+s.family:(kind==='fusion'?'unresolved-fusion:'+roles.map(id=>native.mechanics?.[id]?.map(m=>m.family).sort().join('|')||id).sort().join('&'):'unresolved:'+p.id)),
   // Bound by game code after the research themes were reviewed (decisions 85-91).
   lateBinding:!!native.gameFamilies?.[p.id]||roles.some(id=>Object.hasOwn(native.gameFamilies??{},id))||kind==='fusion'&&!!native.provenCommands?.includes(p.id)&&(native.mechanics?.[p.id]??[]).some(m=>['signal','alarm'].includes(m.definition)),nativeStatus,blockers:[...(separate?['OUTSIDE_DRAW_SCOPE']:[]),...(nativeMissing?['MISSING_NATIVE_EVIDENCE']:[]),...(deferredCommand?['NATIVE_DEFERRED_TRIGGER_MISSING']:[]),...(unprovenSignal?['NATIVE_SIGNAL_CHANNEL_UNPROVEN']:[]),'SEMANTIC_DIFFICULTY_AND_CURRICULUM_APPROVAL_REQUIRED','NATIVE_ELIGIBILITY_AND_GRANT_PROOF_REQUIRED'],
   drawEligible:false
  });
 }
 return {status:'PREPARED_NOT_RUNTIME',count:rows.filter(r=>!['form','variant'].includes(r.kind)).length,lessonCount:lessonById.size,rows};
}
module.exports=Object.freeze({project});
if(require.main===module){
 const p=project(),counts={};for(const r of p.rows)counts[r.nativeStatus]=(counts[r.nativeStatus]??0)+1;
 console.log(JSON.stringify({profileCount:p.count,lessonCount:p.lessonCount,status:p.status,nativeStatusCounts:counts,eligible:p.rows.filter(r=>r.drawEligible).length},null,2));
}
