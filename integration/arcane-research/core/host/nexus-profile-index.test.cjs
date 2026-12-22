'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {project}=require('./nexus-profile-index.cjs'),{audit}=require('./nexus-spellcraft-layer-audit.cjs');
const source=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const copy=()=>structuredClone(source);
test('all 203 research targets and four separate profiles resolve against real installed effect and lesson registries',()=>{
 const r=project();A.equal(r.count,203);A.equal(r.rows.length,207);A.equal(r.lessonCount,123);A.equal(r.rows.filter(x=>x.directLessons.length).length,53);
 A.deepEqual(['core','classic','fusion','variant','form'].map(k=>r.rows.filter(x=>x.kind===k).length),[59,10,134,2,2]);
 A.ok(r.rows.every(x=>!x.drawEligible));A.equal(r.rows.find(x=>x.id==='funke').directLessons[0].id,'THE-010');
});
test('new native families do not imply research approval; missing native roles/quotes remain separate from semantic status',()=>{
 const r=project(),a=audit();
 A.equal(r.rows.find(x=>x.id==='006').nativeStatus,'SECRET_NATIVE_TEACHER_RESTRICTED');
 for(const id of ['005','002','ERK-01','ERK-02','ERK-03','008'])A.equal(r.rows.find(x=>x.id===id).nativeStatus,'TEACHER_AND_BUNDLE_PRESENT_EXECUTION_UNPROVEN');
 for(const id of [...a.missingCoreIds,...a.notQuotedIds,...a.quotedWithMissingCoreRoleIds])A.ok(r.rows.find(x=>x.id===id).blockers.includes('MISSING_NATIVE_EVIDENCE'),id);
 A.ok(r.rows.every(x=>x.blockers.includes('SEMANTIC_DIFFICULTY_AND_CURRICULUM_APPROVAL_REQUIRED')));
});
test('element shield family is indexed from the existing shield engine rather than inferred from the name or fusion roles alone',()=>{
 const r=project(),shields=r.rows.filter(x=>x.family==='elementShield');
 A.equal(shields.length,10);
 A.deepEqual(shields.find(x=>x.id==='pair:arkanschild:funke').mechanics,[{family:'elementShield',definition:{element:'feuer'}}]);
 A.ok(shields.every(x=>x.roles.includes('arkanschild')&&x.nativeQuote&&!x.drawEligible));
 const barrier=r.rows.find(x=>x.id==='pair:arkanschild:runenwall');A.equal(barrier.nativeStatus,'QUOTE_AND_ROLES_PRESENT_EXECUTION_UNPROVEN');A.equal(barrier.lateBinding,true);A.notEqual(barrier.family,'elementShield');// decision 89: a field, no element shield
});
test('rejects fake profile, swapped effect roles, missing decision-46 references, unknown lessons, invented tasks and edits promoting review to runtime',()=>{
 for(const [change,code] of [
  [r=>r.entries[0].id='nonexistent','ID_KIND_STATUS'],
  [r=>r.entries.find(x=>x.kind==='fusion').roles=['005','002'],'ROLES'],
  [r=>r.entries[0].existingLinks=[],'DIRECT_LINKS'],
  [r=>r.entries[0].lessons.push('ARC-999'),'LESSON_IDS'],
  [r=>r.entries[0].tasks[0].tier=0,'TASK_TYPE_TIER'],
  [r=>r.entries[0].status='LIVE','ID_KIND_STATUS'],
  [r=>r.entries.pop(),'REVIEW_COVERAGE'],
 ]){const r=copy();change(r);A.throws(()=>project(r),new RegExp('NEXUS_PROFILE_'+code));}
});

test('the imperative alarm rune is bound by its adventure route, not by a combat claim',()=>{
 const row=project().rows.find(x=>x.id==='pair:002:018');
 A.deepEqual(row.mechanics,[{family:'imperative',definition:'alarm'}]);
 A.ok(row.nativeQuote);A.equal(row.nativeStatus,'QUOTE_AND_ROLES_PRESENT_EXECUTION_UNPROVEN');
 A.ok(!row.blockers.includes('NATIVE_DEFERRED_TRIGGER_MISSING'));
 A.ok(!row.blockers.includes('MISSING_NATIVE_EVIDENCE'));A.equal(row.drawEligible,false);
});