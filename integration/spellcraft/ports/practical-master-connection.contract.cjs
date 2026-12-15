'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const pilot=require('./practical-master-connection'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:[pilot]});
const taskId=pilot.taskId,trial='arcane-structured-v1',entry=structuredTrials.list().find(t=>t.taskId===taskId),lesson=require(path.join(arc,'arcana/lessons'))[taskId];
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'practical-connection-pilot',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit,executionMode:'practical',practicalRevision:pilot.revision,recipeDecision:54}]};
const cat=projectCatalog(install,structuredTrials),task=cat.tasks.find(t=>t.id===taskId),effectId=lesson.relatedEffectIds[0]??null,binding={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId,learningGoal:taskId+'-goal',effectId,researchRevision:1};



test('ARC-016 original cost minimum with canonical fusion pricing, explicit paid foundation and no permanent rune',()=>{
 const m=models[0],q=rules.practicalRequirement(taskId);A.equal(task.researchKind,'foundation');A.equal(task.executionMode,'practical');A.equal(task.practicalRevision,pilot.revision);
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 A.deepEqual(q.recipe,{mana:0,materials:{tinte:4}});A.equal(q.failurePercent,50);
 for(let seed=0;seed<64;seed++){
  const p=m.generate(taskId,seed,false),d=structuredTrials.descriptor(binding,seed),prompt=structuredTrials.publicPrompt(d,binding);
  A.ok(prompt.description.includes('Mindestharmonie '+p.minimum+' %'));A.equal(prompt.seed,undefined);
  for(const harmony of p.harmonies)for(const cost of p.costs){
   const answer={harmony,cost},raw=m.check(p,answer),v=pilot.execute(p,answer);
   A.equal(v.passed,raw.ok);A.equal(v.authorizing,false);
   A.deepEqual(structuredTrials.check(d,binding,answer),{valid:true,success:raw.ok});
  }
  A.deepEqual(structuredTrials.check(d,binding,{...m.solve(p)[0],grantRune:true}),{valid:false,success:false});
  A.equal(rules.readPracticalRule({persist:{run_id:'run',revision:0}},{...binding,structured:d,requestId:'start',expectedSaveRevision:0},'launch',task).materials.tinte,4);
 }
});
