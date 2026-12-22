'use strict';
const test=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {audit}=require('./nexus-spellcraft-layer-audit.cjs'),D=require('../NEXUS_COMBAT_LAYER_REVIEW.json'),Q=require('../NEXUS_MAGIC_ASPECT_PROPOSALS.json');
const r=audit(),root=path.resolve(__dirname,'../../../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('the current native teacher registry and real generated bundle match the original Spellcraft inventory; changes require review refresh',()=>{
 A.equal(r.status,'SOURCE_BOUND_REVIEW_ONLY');A.deepEqual(r.inventory,D.inventory);A.deepEqual(r.teacherOnly,[]);A.deepEqual(r.bundleOnly,[]);A.deepEqual(r.unknownTeacher,[]);A.deepEqual(r.unknownQuote,[]);A.deepEqual(r.missingCoreIds,D.missingCoreIds);
 A.deepEqual(r.quotedWithMissingCoreRoleIds,D.quotedWithMissingCoreRoleIds);A.deepEqual(r.notQuotedIds,D.notQuotedIds);A.equal(r.runtimeAvailabilityProven,false);
});
test('all missing core bindings are grouped exactly once, without proposing new base cores or claiming quote eligibility',()=>{
 const ids=D.groups.flatMap(x=>x.coreIds);A.equal(new Set(ids).size,ids.length);A.deepEqual([...ids].sort(),[...r.missingCoreIds].sort());
 for(const e of D.independentReviewExamples)for(const id of e.ids)A.ok(Object.hasOwn(r.gameFamilies,id),id);// bound by the game meanwhile
 A.equal(r.inventory.quotedWithAllCoreRolesMapped+r.inventory.quotedWithMissingCoreRole+r.inventory.notQuoted,r.inventory.registeredAdditionalFusions);
});
test('the ten aspect reviews have actual bundle/native/test source anchors, explicit limits and pending dependency ids',()=>{
 const combat=require('../../../../tests/helpers/game-source.cjs').appFiles().filter(f=>/\/04/.test(f)).map(read).join('\n'),contracts=read('integration/spellcraft/ports/personal-combat.contract.cjs');
 A.deepEqual(D.aspectRows.map(x=>x.name),Q.entries.map(x=>x.name));
 for(const e of D.aspectRows){
  A.equal(e.approval,'REVIEW_ONLY_NO_NEW_ASPECT_OR_RELATION');A.ok(e.observedMechanism.length>20&&e.limits.length>20);
  for(const field of e.nativeBundleFields)A.ok(r.bundledFields.includes(field),e.name+':'+field);
  for(const marker of e.nativeMarkers)A.ok(combat.includes(marker),e.name+':'+marker);
  for(const marker of e.testMarkers)A.ok(contracts.includes("test('"+marker),e.name+':'+marker);
  for(const id of e.dependentCoreIds)A.ok(Object.hasOwn(r.gameFamilies,id),e.name+':'+id);
  if(!e.nativeBundleFields.length)A.ok(e.dependentCoreIds.length>0&&e.nativeMarkers.length===0&&e.testMarkers.length===0);
 }
});
