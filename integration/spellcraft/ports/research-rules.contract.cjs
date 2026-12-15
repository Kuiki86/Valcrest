'use strict';
const test=require('node:test'),A=require('node:assert/strict'),r=require('./research-rules');
test('all 123 canonical tasks have explicit time and base XP; only 3 reference rules executable',()=>{
 const rows=r.list();A.equal(rows.length,123);A.equal(new Set(rows.map(t=>t.taskId)).size,123);
 A.equal(rows.filter(t=>t.status==='reference-rule').length,3);
 A.ok(rows.every(t=>Number.isSafeInteger(t.minutes)&&t.minutes>0&&Number.isSafeInteger(t.baseXP)&&t.baseXP>0));
 A.ok(rows.filter(t=>t.status!=='reference-rule').every(t=>t.mana===null&&t.materials===null));
});
test('reference rule: theoretical launch consumes time only, no later charge, no hero XP',()=>{
 const base={persist:{run_id:'run1',revision:4}},o={taskId:'ELE-006',actorId:'hero',runId:'run1',requestId:'q1',expectedSaveRevision:4};
 const q=r.quote(o.taskId);
 for(const phase of ['launch','complete-success','complete-incorrect','abort']){
  const p=r.readRule(base,o,phase);A.equal(p.mana,0);A.deepEqual(p.materials,{});A.equal(p.xp,0);
  A.equal(p.minutes,phase==='launch'?q.minutes:0);A.equal(p.researchXP,phase==='complete-success'?q.baseXP:0);
 }
 A.throws(()=>r.readRule(base,{...o,taskId:'ELE-016'},'launch'),/RESEARCH_RULE_UNAVAILABLE/);
 A.throws(()=>r.readRule(base,{...o,expectedSaveRevision:3},'launch'),/RESEARCH_RULE_UNAVAILABLE/);
});
