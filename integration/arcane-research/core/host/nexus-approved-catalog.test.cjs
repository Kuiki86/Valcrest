'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const M=require('../nexus2/model'),{profiles,puzzle}=require('./nexus-approved-catalog.cjs');
const wrong=(p,a)=>Object.entries(a).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&M.evaluate(p,{...a,[k]:x}).valid&&!M.evaluate(p,{...a,[k]:x}).ok).length,0);
test('only 27 explicitly approved and native-qualified draft profiles; all remaining review rows blocked',()=>{
 A.deepEqual(profiles.map(x=>x.id),['funke','frostsplitter','kraftstoss','kraftzug','umlenkfeld','implosion','005','schwebefeld','schwerefeld','feuerball','dampfstoss','klingensturm','sturmruf','funkenkugel','hexblitz','feuersturm','gewitter','lavastrom','giftnebel','steinhaut','dornen','blutdornen','jaegermal','008','ERK-01','ERK-02','ERK-03']);A.deepEqual(profiles[1].lessons,['THE-001','THE-002','THE-010']);A.equal(profiles[1].specs.length,3);A.deepEqual(profiles[0].lessons,['THE-001','THE-010']);A.equal(profiles[0].specs.length,3);
 for(const id of ["klingensturm", "sturmruf", "funkenkugel", "hexblitz", "feuersturm", "gewitter", "lavastrom", "giftnebel", "steinhaut", "dornen", "blutdornen"]){const p=profiles.find(x=>x.id===id);A.equal(p.qualification.commit,'e12cba8df57494b34bba127956e5955338644e72');A.deepEqual(p.qualification.seeds,[0,7,23]);}
 for(const id of ['jaegermal','008','ERK-01','ERK-02','ERK-03']){const p=profiles.find(x=>x.id===id);A.equal(p.qualification.commit,'2beaa306ccad1f6a9b7efcc168318aafce6a89e6');A.deepEqual(p.qualification.seeds,[0,7,23]);}
 A.throws(()=>puzzle('005','funke-20261219-v1',0,0),/NEXUS_APPROVED_PROFILE/);
 A.throws(()=>puzzle('006','mechanica-20261219-v1',0,0),/NEXUS_APPROVED_PROFILE/);
 A.throws(()=>puzzle('funke','wrong',0,0),/NEXUS_APPROVED_PROFILE/);
});
test('approved tasks preserve native model difficulty, all have real correct and wrong answers and deterministic boards',()=>{
 for(const x of profiles)for(let i=0;i<x.specs.length;i++)for(const seed of ['funke','frostsplitter'].includes(x.id)?Array.from({length:32},(_,i)=>i):[0,7,23]){
  const p=puzzle(x.id,x.revision,i,seed),s=M.solve(p),a=s.solutions[0],base=M.generate(p.type,p.tier,seed),orig=M.solve(base),b=orig.solutions[0];
  A.ok(M.evaluate(p,a).ok);A.deepEqual(p,puzzle(x.id,x.revision,i,seed));A.ok(wrong(p,a)>0);
  A.ok(s.minimum>=orig.minimum);A.ok(p.targets.length>=base.targets.length);A.ok(p.requireSlots.length>=base.requireSlots.length);
  A.equal(p.causal,base.causal);A.equal(p.tier,x.specs[i].tier);A.ok(p.budget-s.minimum<=base.budget-orig.minimum);
  A.ok(Object.values(p.slots).flatMap(x=>x.allowed).length>=Object.values(base.slots).flatMap(x=>x.allowed).length);
  A.ok(wrong(p,a)>=wrong(base,b));
 }
});
