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

test('decision 53 B: exact centrally configured success, failure and abort rates',()=>{
 const expected={theory:[0,0],simulation:[0,0],measurement:[0,0],alchemy:[100,100],hextech:[100,30],materia:[100,25],rune:[100,50],optimization:[100,100],practice:[0,0],planning:[0,0]};
 A.equal(r.listResourcePolicies().length,Object.keys(expected).length);
 for(const [type,[success,failure]] of Object.entries(expected)){
  const recipe={mana:100,materials:{teile:100}},policy=r.resourcePolicy(type);
  A.equal(policy.successPercent,success);A.equal(policy.failurePercent,failure);A.equal(policy.abortPercent,failure);
  for(const [outcome,percent] of [['success',success],['failure',failure],['abort',failure]]){
   const q=r.splitResearchResources(type,recipe,outcome);
   A.equal(q.policyVersion,'research-resource-B-53');A.equal(q.percent,percent);
   A.equal(q.consumed.mana,percent);A.equal(q.consumed.materials.teile??0,percent);
   A.equal(q.reserved.mana,success?100:0);A.equal(q.released.mana,success?100-percent:0);
   A.equal(q.released.materials.teile??0,success?100-percent:0);
  }
  A.deepEqual(recipe,{mana:100,materials:{teile:100}});
 }
});
test('floor per reserved resource, no minimum loss or charge against unrelated inventory',()=>{
 const recipe={mana:7,materials:{teile:3,holz:11,tinte:1}};
 const q=r.splitResearchResources('hextech',recipe,'failure');
 A.deepEqual(q.reserved,recipe);A.deepEqual(q.consumed,{mana:2,materials:{holz:3}});
 A.deepEqual(q.released,{mana:5,materials:{teile:3,holz:8,tinte:1}});
 A.deepEqual(r.splitResearchResources('hextech',recipe,'abort').consumed,q.consumed);
 A.deepEqual(r.splitResearchResources('rune',{mana:0,materials:{tinte:5}},'failure').consumed,{mana:0,materials:{tinte:2}});
 A.deepEqual(r.splitResearchResources('materia',{mana:0,materials:{erz:7}},'failure').consumed,{mana:0,materials:{erz:1}});
 const n=Number.MAX_SAFE_INTEGER;
 A.equal(r.splitResearchResources('hextech',{mana:n,materials:{}},'failure').consumed.mana,Number(BigInt(n)*30n/100n));
});
test('policy is non-authorizing, invalid recipes and unknown outcomes fail closed',()=>{
 A.throws(()=>r.resourcePolicy('unknown'),/RESEARCH_RESOURCE_TYPE/);
 A.throws(()=>r.splitResearchResources('hextech',{mana:0,materials:{}},'retry'),/RESEARCH_RESOURCE_OUTCOME/);
 for(const recipe of [null,{mana:-1,materials:{}},{mana:0,materials:{teile:0}},{mana:0,materials:{teile:1.5}},{mana:0,materials:[]},{mana:0,materials:{constructor:1}},{mana:0,materials:{},discount:99}]){
  A.throws(()=>r.splitResearchResources('hextech',recipe,'failure'),/RESEARCH_RESOURCE_RECIPE/);
 }
 const p=r.resourcePolicy('hextech');p.failurePercent=0;A.equal(r.resourcePolicy('hextech').failurePercent,30);
 A.equal(r.list().filter(x=>x.status==='reference-rule').length,3);
 A.equal(r.createStructuredSimulationRules().quote('ARC-004').status,'structured-simulation-rule');
 A.equal(r.createStructuredSimulationRules().quote('ELE-016').status,'planned-unimplemented');
});

test('approved MAT-006 glass material: native shops, base price, exact reservation and failure refund',()=>{
 const g=require('../../../tests/helpers/host.cjs').load(['MATS','MP','SHOPMATS']);
 A.equal(g.MATS.glas,'Glas');A.equal(g.MP.glas,35);
 A.ok(g.SHOPMATS.markt.includes('glas'));A.ok(g.SHOPMATS.hextech.includes('glas'));
 const q=r.practicalRequirement('MAT-006');A.deepEqual(q.recipe,{mana:0,materials:{glas:4}});
 A.deepEqual(r.splitResearchResources('materia',q.recipe,'failure').consumed,{mana:0,materials:{glas:1}});
 A.deepEqual(r.splitResearchResources('materia',q.recipe,'failure').released,{mana:0,materials:{glas:3}});
 // Earlier open attempts retain their saved escrow recipe, not the new quote.
 A.deepEqual(r.splitResearchResources('materia',{mana:0,materials:{staub:4}},'failure').consumed,{mana:0,materials:{staub:1}});
});
