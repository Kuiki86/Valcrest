'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),P=require('../NEXUS_ASSIGNMENT_POLICY.json'),Q=require('../NEXUS_MAGIC_ASPECT_PROPOSALS.json'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const {inspectProfile}=require('./nexus-assignment-review-gate.cjs');
const frost={position:2,spec:{type:5,tier:2,chain:['THE3','THE4','THE5','THE6']},lessonIds:['THE-002','THE-010'],learningGoal:'Zustandsbegriffe als begrenzten Zusammenhang unterscheiden.',limitation:'Keine kausale Abkühlungskette; keine zusätzliche Kampfwirkung.',scope:'FOUNDATION_OR_ANALOGY'};
const one=(p,e='frostsplitter')=>inspectProfile(e,[p]);
const reason=(p,e)=>one(p,e).results[0].reason;
test('confirmed policy covers ten real puzzle types and all 203 core/fusion profiles without changing catalogue or count',()=>{
 A.deepEqual(P.types.map(x=>x.type),C.types);
 A.equal(P.status,'DESIGN_RULE_CONFIRMED_REVIEW_ONLY_IMPLEMENTATION');
 const profiles=R.entries.filter(e=>P.scope.profileKinds.includes(e.kind));A.equal(profiles.length,203);A.equal(profiles.reduce((n,e)=>n+e.count,0),858);
 for(const e of profiles){A.ok(e.count>=P.scope.assignmentMin&&e.count<=P.scope.assignmentMax);A.equal(e.tasks.length,e.count);A.equal(new Set(e.tasks.map(t=>t.type)).size,e.tasks.length);}
 A.equal(C.legacyAspects.length,64);A.equal(C.aspects.length,110);A.ok(C.legacyAspects.every(a=>a.status==='proposal'));
 A.equal(P.scope.liveIntegration,false);A.equal(P.discovery.autoMerge,false);A.deepEqual(Object.values(P.discovery.dailyDistribution),[25,40,25,10]);
});
test('all ten proposed magical concepts are separate and do not mint ids, relations or canon; Sphärenbindung name approval is separate from lore and catalogue approval',()=>{
 const ids=new Map(C.aspects.map(x=>[x.id,x]));
 A.equal(Q.entries.length,10);
 for(const e of Q.entries){A.equal(e.approval,'PENDING_USER_REVIEW');A.equal(e.newCatalogId,null);A.deepEqual(e.relations,[]);A.ok(e.existingAspectIds.every(id=>ids.has(id)));A.ok(e.possibleDisciplines.every(d=>Object.hasOwn(C.disciplines,d)));}
 const e=Q.entries.find(x=>x.name==='Sphärenbindung');A.equal(ids.get('MAT5').name,'Bindung');A.notEqual(ids.get('MAT5').name,e.name);A.equal(e.assessment,'NAMENSKOLLISION_AUFGELOEST_DEFINITION_OFFEN');A.equal(e.nameApproval,'CONFIRMED_USER_2026-12-18');A.equal(e.approval,'PENDING_USER_REVIEW');
});
test('Frostsplitter equally tiered error-diagnosis is a technical candidate only; causal change is shown, all three seeds checked',()=>{
 const snapshot=JSON.stringify(R),result=one(frost),r=result.results[0];
 A.equal(result.status,'REVIEW_ONLY_NOT_RUNTIME');A.equal(result.runtimeEligible,false);A.equal(result.taskCount,3);
 A.deepEqual(result.types,['Aspektvervollständigung','Fehlerdiagnose','Wissenspfad']);
 A.equal(r.status,'TECHNICAL_CANDIDATE_REQUIRES_REVIEW');A.equal(r.tier,2);A.equal(r.lowerBoundsPassed,true);
 A.deepEqual(r.metrics.map(x=>x.seed),[0,7,23]);A.ok(r.metrics.every(x=>x.candidate.validWrong>0));
 A.ok(r.difficultyNotes.includes('CAUSAL_EXERCISE_CHANGED_REVIEW_LEARNING_GOAL'));A.ok(r.requiresIndividualSemanticAndDifficultyApproval);
 A.equal(JSON.stringify(R),snapshot);
});
test('tier changes, invalid spec fields and unsupported effect/position are blocked',()=>{
 A.equal(reason({...frost,spec:{...frost.spec,tier:1}}),'TYPE_TIER_OR_SPEC_INVALID');
 A.equal(reason({...frost,spec:{...frost.spec,seed:0}}),'TYPE_TIER_OR_SPEC_INVALID');
 A.equal(reason({...frost,position:0}),'INVALID_PROPOSAL_OR_POSITION');
 A.equal(inspectProfile('made_up',[frost]).reason,'UNKNOWN_OR_OUT_OF_SCOPE_EFFECT');
 A.equal(inspectProfile('frostsplitter',[frost,frost]).reason,'INVALID_OR_DUPLICATE_POSITIONS');
});
test('unapproved lessons, additional disciplines and new aspects are separate review cases',()=>{
 A.equal(reason({...frost,lessonIds:['VIT-009']}),'SEPARATE_LESSON_REVIEW_REQUIRED');
 A.equal(reason({...frost,spec:{...frost.spec,chain:['THE3','THE4','MAT5','THE6']}}),'SEPARATE_DISCIPLINE_REVIEW_REQUIRED');
 A.equal(reason({...frost,spec:{...frost.spec,chain:['THE3','THE4','NEW_SOUL','THE6']}}),'NEW_ASPECT_REVIEW_REQUIRED');
});
test('invented directed relation cannot qualify; claimed approval and missing semantic scope are blocked',()=>{
 A.equal(reason({...frost,spec:{...frost.spec,chain:['THE3','THE4','THE1','THE6']}}),'EXISTING_RELATION_OR_SOLVER_CHECK_FAILED');
 A.equal(reason({...frost,approval:true}),'INVALID_PROPOSAL_OR_POSITION');
 A.equal(reason({...frost,limitation:''}),'SEMANTIC_REVIEW_MISSING');
});
test('replacement cannot duplicate a retained task type',()=>{
 const r=one({...frost,spec:{type:0,tier:2,chain:['THE3','THE4','THE5','THE6']}});
 A.equal(r.reason,'DUPLICATE_TASK_TYPES');A.equal(r.runtimeEligible,false);
});
test('high-tier requirement cannot be replaced with a much smaller causal geometry',()=>{
 const r=one({position:2,spec:{type:6,tier:4,chain:['MEC2','MEC3','MEC4']},lessonIds:['MEC-009'],learningGoal:'Mechanische Ursache und Wirkung als Prüfkandidat verbinden.',limitation:'Keine Gewährung einer komplexen Waffenschöpfung und keine neue Fähigkeit.',scope:'FOUNDATION_OR_ANALOGY'},'010');
 A.equal(r.status,'BLOCKED_REVIEW');A.equal(r.results[0].reason,'DIFFICULTY_LOWER_BOUND_LOST');
});

test('seven initial case reviews are traceable; only two supply existing-graph candidates and none is runtime eligible',()=>{
 const cases=require('../NEXUS_REPLACEMENT_CASES_01.json');A.equal(cases.entries.length,7);A.equal(cases.status,'REVIEW_ONLY_NOT_RUNTIME');
 let technical=0,blocked=0;
 for(const c of cases.entries){const e=R.entries.find(x=>x.id===c.effectId);A.deepEqual(c.original,e.tasks[c.position-1]);A.ok(C.types.includes(c.desiredType));A.ok(c.reviewNeed.length>20);
  if(!c.proposal){A.equal(c.status,'BLOCKED_NO_CANONICAL_MECHANISM_OR_RELATION');blocked++;continue;}
  A.equal(c.proposal.position,c.position);A.equal(C.types[c.proposal.spec.type],c.desiredType);
  const r=inspectProfile(c.effectId,[c.proposal]);A.equal(r.runtimeEligible,false);A.equal(r.results[0].status,c.status);technical++;
 }
 A.equal(technical,2);A.equal(blocked,5);
 const t=cases.entries.find(x=>x.effectId==='trugbild');A.ok(inspectProfile(t.effectId,[t.proposal]).results[0].difficultyNotes.includes('FEWER_OPTIONS_OR_DISTRACTORS_REVIEW'));
});
