'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const c=require('./catalog'),{report}=require('./profile-qualification');
test('T2 qualification: exhaustive, stable and fail-closed',()=>{
 const r=report(),entries=c.spellSnapshot().entries;
 A.equal(r.rows.length,entries.length);A.equal(new Set(r.rows.map(x=>x.effectId)).size,entries.length);
 A.equal(r.counts['native-preview'],35);A.equal(r.counts['specialist-staged'],65);
 A.equal(r.rows.filter(x=>x.blockers.includes('NATIVE_IMPERATIVE_BOSS_EVIDENCE')).length,6);
 A.equal(r.releaseReady,false);A.ok(r.rows.every(x=>!x.live&&x.blockers.length>0&&Object.isFrozen(x)));
 A.deepEqual(report(),r);
 for(const x of r.rows.filter(x=>x.route==='scenario-planner'))A.deepEqual(x.checks,require('./scenarios').requirements(x.effectId).requiredScenarios);
});
