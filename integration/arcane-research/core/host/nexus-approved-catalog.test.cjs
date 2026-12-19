'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const M=require('../nexus2/model'),{profiles,puzzle}=require('./nexus-approved-catalog.cjs');
const wrong=(p,a)=>Object.entries(a).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&M.evaluate(p,{...a,[k]:x}).valid&&!M.evaluate(p,{...a,[k]:x}).ok).length,0);
test('only individually accepted Funke and Frostsplitter, three exact learning goals each; no other review row can create a puzzle',()=>{
 A.deepEqual(profiles.map(x=>x.id),['funke','frostsplitter']);A.deepEqual(profiles[1].lessons,['THE-001','THE-002','THE-010']);A.equal(profiles[1].specs.length,3);A.deepEqual(profiles[0].lessons,['THE-001','THE-010']);A.equal(profiles[0].specs.length,3);
 A.throws(()=>puzzle('005','funke-20261219-v1',0,0),/NEXUS_APPROVED_PROFILE/);
 A.throws(()=>puzzle('funke','wrong',0,0),/NEXUS_APPROVED_PROFILE/);
});
test('192 generated approved tasks preserve native model difficulty, all have real correct and wrong answers and deterministic boards',()=>{
 for(const x of profiles)for(let i=0;i<3;i++)for(let seed=0;seed<32;seed++){
  const p=puzzle(x.id,x.revision,i,seed),s=M.solve(p),a=s.solutions[0],base=M.generate(p.type,p.tier,seed),orig=M.solve(base),b=orig.solutions[0];
  A.ok(M.evaluate(p,a).ok);A.deepEqual(p,puzzle(x.id,x.revision,i,seed));A.ok(wrong(p,a)>0);
  A.ok(s.minimum>=orig.minimum);A.ok(p.targets.length>=base.targets.length);A.ok(p.requireSlots.length>=base.requireSlots.length);
  A.equal(p.causal,base.causal);A.equal(p.tier,x.specs[i].tier);A.ok(p.budget-s.minimum<=base.budget-orig.minimum);
  A.ok(Object.values(p.slots).flatMap(x=>x.allowed).length>=Object.values(base.slots).flatMap(x=>x.allowed).length);
  A.ok(wrong(p,a)>=wrong(base,b));
 }
});
