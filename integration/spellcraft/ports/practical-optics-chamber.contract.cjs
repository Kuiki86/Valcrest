'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const pilot=require('./practical-optics-chamber'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:[pilot]});
const taskId=pilot.taskId,trial='arcane-structured-v1',entry=structuredTrials.list().find(t=>t.taskId===taskId),lesson=require(path.join(arc,'scene-data/optica'))[taskId].lesson;
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'practical-chamber-pilot',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit,executionMode:'practical',practicalRevision:pilot.revision,recipeDecision:54}]};
const cat=projectCatalog(install,structuredTrials),task=cat.tasks.find(t=>t.id===taskId),effectId=lesson.relatedEffectIds[0],binding={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId,learningGoal:taskId+'-goal',effectId,researchRevision:1};

test('OPT-014 original solutions: native staged mirror, splitter and focusing paths must agree with the source model',()=>{
 A.equal(task.executionMode,'practical');A.equal(task.practicalRevision,pilot.revision);
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 A.throws(()=>projectCatalog({...install,trials:[{...install.trials[0],practicalRevision:'opt007-rack-v1'}]},structuredTrials),/RESEARCH_TRIAL_INSTALLATION/);
 const covered=new Set();let solutions=0;
 for(let seed=0;seed<64;seed++){
  const p=labs.generate(taskId,seed,false),d=structuredTrials.descriptor(binding,seed);
  covered.add(p.y);A.ok(structuredTrials.publicPrompt(d,binding).description.includes(labs.goal(p)));
  for(const answer of labs.solve(p)){
   const proof=pilot.execute(p,answer);
   A.equal(proof.first+proof.second,8);A.ok(proof.passed,JSON.stringify({seed,p,answer,proof}));
   A.deepEqual(structuredTrials.check(d,binding,answer),{valid:true,success:true});solutions++;
   const wrong={...answer,s1:1-answer.s1};A.equal(pilot.execute(p,wrong).passed,false);
   A.equal(structuredTrials.check(d,binding,wrong).success,false);
  }
 }
 A.equal(covered.size,4);A.ok(solutions>0);
});
