'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {project}=require('./nexus-profile-index.cjs'),{build,load,seeds}=require('./nexus-profile-progress.cjs'),Approved=require('./nexus-approved-catalog.cjs');
test('203 canonical profiles: complete parameterized baseline, candidate and placement qualification at 0/7/23; no review promotion',()=>{
 const index=project(),actual=build({previous:null}),saved=load();
 A.deepEqual(seeds,[0,7,23]);A.equal(actual.counts.profiles,203);A.equal(actual.counts.taskPositions,858);A.equal(actual.counts.baselinePassed,858);
 A.equal(actual.counts.semanticApproved,Approved.profiles.length);A.equal(actual.counts.unapproved,203-Approved.profiles.length);
 for(const row of actual.profiles){
  const source=index.rows.find(r=>r.id===row.id);A.equal(row.tasks.length,source.tieredTasks.length,row.id);
  A.equal(row.drawAllowed,false);A.equal(row.approvedPoolMember,Approved.profiles.some(p=>p.id===row.id));
  for(const [i,t] of row.tasks.entries()){
   A.equal(t.type,source.tieredTasks[i].type);A.equal(t.tier,source.tieredTasks[i].tier);A.equal(t.baseline,'PASS_0_7_23');
   if(t.proposal)A.equal(t.proposal.spec.tier,t.tier);
   for(const q of [t.qualification,t.diagnostic?.qualification].filter(Boolean))if(q.samples)A.deepEqual(q.samples.map(x=>x.seed),seeds);
  }
  if(!row.approvedPoolMember)A.throws(()=>Approved.puzzle(row.id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/,row.id);
  if(row.semantic==='USER_APPROVED')A.ok(row.allTasksQualified,row.id);
 }
 const {run,...checkpoint}=actual;A.deepEqual(checkpoint,saved,'generated checkpoint stale: run --write');
 const incremental=build({previous:saved});A.equal(incremental.run.processed,0);A.equal(incremental.run.reused,203);
 const stale=structuredClone(saved);stale.profiles.find(r=>r.id==='feuerball').fingerprint='old';
 const next=build({previous:stale,onlyId:'feuerball'});A.equal(next.run.processed,1);A.equal(next.run.reused,202);
 console.log('Nexus profiles: '+JSON.stringify(actual.counts));
});
test('actual native registry values, mechanics families and missing routes are preserved, not inferred from names',()=>{
 const {rows}=project(),get=id=>rows.find(r=>r.id===id);
 A.deepEqual(get('funke').mechanics[0].definition.dc,[2,6]);A.equal(get('funke').family,get('feuerball').family);
 A.notEqual(get('kraftstoss').family,get('kraftzug').family);
 A.deepEqual(get('005').canonical.requirements,[['verwirrung',3]]);A.equal(get('005').mechanics[0].family,'impulse');
 A.ok(get('pair:002:ERK-02').mechanics.some(x=>x.family==='signal'));A.ok(get('pair:002:ERK-02').nativeQuote);
 A.ok(get('G-034').blockers.includes('MISSING_NATIVE_EVIDENCE'));
});
