'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {worklist}=require('./nexus-native-worklist.cjs'),{project}=require('./nexus-profile-index.cjs'),{load}=require('./nexus-profile-progress.cjs');
test('every missing native core/fusion is tied to actual registry evidence and existing dependency roles',()=>{
 const w=worklist(),checkpoint=load();
 const all=[...w.cores,...w.dependentFusions,...w.independentFusions],byId=new Map(all.map(x=>[x.id,x]));
 const rows=project().rows.filter(r=>r.blockers.includes('MISSING_NATIVE_EVIDENCE'));
 A.equal(byId.size,all.length);A.deepEqual([...byId.keys()].sort(),rows.map(x=>x.id).sort());
 A.deepEqual(w.counts,{profiles:203,blocked:69,core:4,dependentFusion:23,independentFusion:42,tierVAlsoBlocked:32});
 for(const r of rows){
  const b=byId.get(r.id),p=checkpoint.profiles.find(x=>x.id===r.id);
  A.ok(b.reasons.length&&p.native==='BLOCKED_MISSING_NATIVE_BINDING'&&!p.approvedPoolMember&&!p.drawAllowed,r.id);
  A.deepEqual(b.roles,r.roles);A.equal(b.tierV,p.requiresTierV);
  for(const id of b.missingCoreRoles)A.ok(w.cores.find(c=>c.id===id).dependentFusionIds.includes(b.id),b.id);
 }
 A.equal(w.cores[0].id,'009');A.equal(w.cores[0].dependentFusionIds.length,12);
 A.ok(byId.get('pair:002:018').reasons.includes('NATIVE_DEFERRED_TRIGGER_MISSING'));
 A.ok(byId.get('pair:018:G-034').reasons.includes('NATIVE_SIGNAL_CHANNEL_UNPROVEN'));
});
