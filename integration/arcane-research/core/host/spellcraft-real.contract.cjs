'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const path=require('node:path');
const ports=path.resolve(process.env.SPELLCRAFT_PORTS||'integration/spellcraft/ports');
const {connectSpellcraft}=require('./spellcraft-provider.cjs');
const sourceCommit=process.env.RESEARCH_TEST_SHA;
const design=require(path.join(ports,'research-index')).designSnapshot();
const catalogRevision=require(path.join(ports,'catalog')).revision;
const createLessonProjection=require(path.join(ports,'arcane-lesson-projection')).createLessonProjection;
const createStructuredResearch=require(path.join(ports,'arcane-structured-research')).createStructuredResearch;
test('real Spellcraft accepts all original lessons and structured models',()=>{
 const {projection,structuredTrials}=connectSpellcraft({enabled:true,sourceCommit,design,catalogRevision,createLessonProjection,createStructuredResearch});
 assert.equal(projection.summary.tasks,123);assert.equal(projection.summary.foundations,53);
 const rows=structuredTrials.list();assert.equal(rows.length,120);assert.equal(rows.filter(t=>!t.effectIds.length).length,51);
 assert(rows.every(t=>!t.authorizing));
 const models=[require('../arcana/model'),require('../mechanica/model'),require('../labs/core')];
 for(const t of rows){
  const b={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision,researchCatalogRevision:'research1',planId:'plan',assignmentId:'assignment-'+t.taskId,taskId:t.taskId,learningGoal:t.learningGoal,effectId:t.effectIds[0]??null,researchRevision:1};
  const m=models.find(m=>m.ids.includes(t.taskId)),seed=17,d=structuredTrials.descriptor(b,seed),answer=m.solve(m.generate(t.taskId,seed,false))[0];
  assert.deepEqual(structuredTrials.check(d,b,answer),{valid:true,success:true},t.taskId);
  assert.throws(()=>structuredTrials.check(d,{...b,runId:'other'},answer),/ATTEMPT_STALE/);
  if(structuredTrials.virtualTaskIds().includes(t.taskId)){const p=structuredTrials.publicPrompt(d,b);assert.equal(p.taskId,t.taskId);assert(!Object.hasOwn(p,'seed')&&!Object.hasOwn(p,'answer'));}
 }
 assert.equal(structuredTrials.virtualTaskIds().length,83);
});
