'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test'),path=require('node:path');
const ports=path.resolve(process.env.SPELLCRAFT_PORTS||'integration/spellcraft/ports');
const load=n=>require(path.join(ports,n));
const {composeNativeResearch}=require('./native-research.cjs');
const policy=load('practical-research-policy'),rules=load('research-rules');
const sourceCommit=rules.practicalRequirement(policy.teachingIds[0]).sourceCommit;
const practical=['practical-optics','practical-optics-chamber','practical-rune-bench','practical-hextech','practical-reconstruction','practical-master-connection','practical-arcana-applications','practical-arcana-masters','practical-thermal','practical-transmutation'].flatMap(load);
const design=load('research-index').designSnapshot(),catalogRevision=load('catalog').revision;
const models=[require('../arcana/model'),require('../mechanica/model'),require('../labs/core')];
test('all 37 approved practical tasks through canonical ports and resource rules',()=>{
 assert.deepEqual(composeNativeResearch(),{enabled:false});
 const args={enabled:true,sourceCommit,practical,ports:{policy,rules,design,catalogRevision,createLessonProjection:load('arcane-lesson-projection').createLessonProjection,createStructuredResearch:load('arcane-structured-research').createStructuredResearch,createNativeReferenceWorkshop:x=>x}};
 assert.throws(()=>composeNativeResearch({...args,sourceCommit:'0'.repeat(40)}),/RESEARCH_SOURCE_APPROVAL_REQUIRED/);
 assert.throws(()=>composeNativeResearch({...args,practical:practical.slice(1)}),/PRACTICAL_COVERAGE/);
 const host=composeNativeResearch(args),s=host.structuredTrials;
 assert.equal(s.promptTaskIds().length,120);
 const entries=s.list().filter(t=>t.executionMode==='practical');
 assert.equal(entries.length,37);
 const install={verified:true,catalogRevision,designRevision:design.revision,installationRevision:'test',trials:entries.map(t=>({...t,verified:true,trial:'arcane-structured-v1'}))};
 const catalog=load('research-source').projectCatalog(install,s);
 for(const t of entries){
  const taskId=t.taskId,b={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision,researchCatalogRevision:catalog.revision,planId:'plan',assignmentId:'assignment-'+taskId,taskId,learningGoal:t.learningGoal,effectId:t.effectIds[0]??null,researchRevision:1};
  const m=models.find(m=>m.ids.includes(taskId)),seed=17,d=s.descriptor(b,seed),answer=m.solve(m.generate(taskId,seed,false))[0];
  assert.deepEqual(s.check(d,b,answer),{valid:true,success:true},taskId);
  assert.equal(s.publicPrompt(d,b).taskId,taskId);
  const entry=catalog.tasks.find(x=>x.id===taskId),q=rules.practicalRequirement(taskId),base={persist:{run_id:'run',revision:0}},order={...b,structured:d,requestId:'start',expectedSaveRevision:0};
  const launch=rules.readPracticalRule(base,order,'launch',entry);
  assert.deepEqual({mana:launch.mana,materials:launch.materials},q.recipe);
  assert.equal(launch.minutes,q.minutes);assert.equal(launch.xp,0);
  assert.equal(rules.readPracticalRule(base,order,'complete-success',entry).researchXP,q.baseXP);
 }
});
