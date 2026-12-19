'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core');
const sourceCommit=process.env.ARCANE_RESEARCH_SHA;
assert.match(sourceCommit??'',/^[a-f0-9]{40}$/);
require('./arcane-source-pin.cjs').assertApprovedSource(root,sourceCommit);
const load=p=>require(path.join(arc,p));
const A=load('arcana/model'),M=load('mechanica/model'),L=load('labs/core');
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])load('labs/'+n);
const design=require('./research-index').designSnapshot(),catalogRevision=require('./catalog').revision;
const {createDynamicsResearch:createStructuredResearch}=require('./mechanica-dynamics-research');
const adapter=createStructuredResearch({sourceCommit,design,catalogRevision,models:[A,M,L]});
const byId=id=>[A,M,L].find(m=>m.ids.includes(id));
const binding=t=>({actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision,researchCatalogRevision:'research1',planId:'plan',assignmentId:'assignment-'+t.taskId,taskId:t.taskId,learningGoal:t.learningGoal,effectId:t.effectIds[0]??null,researchRevision:1});
const list=adapter.list();
test('120 structured models and three unchanged scalar reference contracts; no synthetic effects',()=>{
 assert.equal(list.length,120);assert.equal(new Set(list.map(t=>t.taskId)).size,120);
 assert.equal(list.filter(t=>!t.effectIds.length).length,51);
 assert.equal(list.filter(t=>t.effectIds.length).length,69);
 assert(list.every(t=>!t.authorizing&&t.status==='model-bound'));
 for(const id of ['MEC-001','OPT-001','ELE-006'])assert.throws(()=>adapter.descriptor(binding({taskId:id,learningGoal:id+'-goal',effectIds:[]}),1),/TASK_UNAVAILABLE/);
});
for(const t of list)test(t.taskId+' source schema, deterministic resume and original model verification',()=>{
 const b=binding(t),m=byId(t.taskId);
 for(const seed of [0,123456789]){
  const d=adapter.descriptor(b,seed),p=m.generate(t.taskId,seed,false,d.modelRevision),solutions=m.solve(p);
  assert(solutions.length>0);assert.deepEqual(adapter.descriptor(b,seed),d);
  assert(Object.isFrozen(d.controls));assert.equal(d.authorizing,false);
  assert(!Object.hasOwn(d,'solution')&&!Object.hasOwn(d,'answer')&&!Object.hasOwn(d,'prompt'));
  const correct=solutions[0];assert.deepEqual(adapter.check(d,b,correct),{valid:true,success:true});
  for(const a of [null,1,{},[correct],{...correct,success:true},{...correct,seed}])assert.deepEqual(adapter.check(d,b,a),{valid:false,success:false});
  const wrong={...correct,[d.controls[0].key]:'__invalid__'};
  assert.deepEqual(adapter.check(d,b,wrong),{valid:false,success:false});
  for(const patch of [{actorId:'other'},{runId:'other'},{epoch:1},{assignmentId:'other'},{researchCatalogRevision:'other'},{discoveryRevision:2}])assert.throws(()=>adapter.check(d,{...b,...patch},correct),/ATTEMPT_STALE/);
  assert.throws(()=>adapter.check({...d,modelRevision:'old'},b,correct),/ATTEMPT_STALE/);
  assert.throws(()=>adapter.check({...d,sourceCommit:'0'.repeat(40)},b,correct),/ATTEMPT/);
  assert.throws(()=>adapter.descriptor({...b,effectId:t.effectIds.length?null:'invented'},seed),/GOAL_EFFECT/);
 }
});
test('reject invalid seed, revision, duplicate models and unknown task',()=>{
 const b=binding(list[0]);
 for(const seed of [-1,0x100000000,1.5,'1',null])assert.throws(()=>adapter.descriptor(b,seed),/SEED/);
 assert.throws(()=>adapter.descriptor({...b,catalogRevision:'wrong'},1),/BINDING/);
 assert.throws(()=>adapter.descriptor({...b,taskId:'unknown'},1),/TASK_UNAVAILABLE/);
 assert.throws(()=>createStructuredResearch({sourceCommit,design,catalogRevision,models:[A,M,M]}),/MODEL_TASK/);
});

test('MEC-009 retains exact original persisted controls and rejects a revision-only downgrade',()=>{
 const t=list.find(t=>t.taskId==='MEC-009'),b=binding(t),seed=7,d=adapter.descriptor(b,seed),old=M.generate(t.taskId,seed,false);
 assert.equal(d.modelRevision,M.revisionFor(t.taskId));assert.notEqual(d.modelRevision,old.revision);
 const oldSaved={...d,modelRevision:old.revision,controls:M.fields(old).map(([key,label,values])=>({key,label,kind:'choice',values}))};
 assert.deepEqual(adapter.check(JSON.parse(JSON.stringify(oldSaved)),b,M.solve(old)[0]),{valid:true,success:true});
 assert.throws(()=>adapter.check({...d,modelRevision:old.revision},b,M.solve(old)[0]),/ATTEMPT_STALE/);
});
