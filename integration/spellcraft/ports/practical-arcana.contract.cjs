'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const pilot=require('./practical-rune-bench'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{createNativeWorkshopHost}=require('./native-workshop-host');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:[pilot]});
const taskId=pilot.taskId,trial='arcane-structured-v1',entry=structuredTrials.list().find(t=>t.taskId===taskId),lesson=require(path.join(arc,'arcana/lessons'))[taskId];
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'practical-rune-pilot',trials:[{verified:true,taskId,trial,modelRevision:entry.modelRevision,sourceCommit,executionMode:'practical',practicalRevision:pilot.revision,recipeDecision:54}]};
const cat=projectCatalog(install,structuredTrials),task=cat.tasks.find(t=>t.id===taskId),effectId=lesson.relatedEffectIds[0],binding={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId,learningGoal:taskId+'-goal',effectId,researchRevision:1};


test('ARC-011 complete native ward truth table, genuine inscription and triggered events, no permission grant',()=>{
 const m=models[0],cases=new Set();
 A.equal(task.executionMode,'practical');A.equal(task.practicalRevision,pilot.revision);
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 for(let seed=0;seed<64;seed++){
  const p=m.generate(taskId,seed,false),d=structuredTrials.descriptor(binding,seed),prompt=structuredTrials.publicPrompt(d,binding);
  A.equal(prompt.cases.length,8);A.equal(prompt.seed,undefined);
  for(const rule of p.triggers)for(const filter of p.filters){
   const answer={rule,filter},raw=m.check(p,answer),proof=pilot.execute(p,answer);
   A.equal(proof.rows.length,8);A.equal(proof.passed,raw.ok);
   A.deepEqual(structuredTrials.check(d,binding,answer),{valid:true,success:raw.ok});
   if(raw.ok)cases.add(rule+'/'+filter);
  }
 }
 A.equal(cases.size,12);
 const q=rules.practicalRequirement(taskId);A.equal(q.failurePercent,50);A.deepEqual(q.recipe,{mana:0,materials:{tinte:2}});
});
test('ARC-015 native cast and zone geometry expose source differences without installing paid task',()=>{
 const m=models[0],review=require('./practical-nullzone-review');let agree=0,different=0;
 for(let seed=0;seed<32;seed++){
  const p=m.generate('ARC-015',seed,false);
  for(const answer of m.solve(p)){
   A.ok(m.check(p,answer).ok);
   const v=review.measure(p,answer);A.equal(v.authorizing,false);
   if(v.geometryPass)agree++;else different++;
  }
 }
 A.ok(agree>0&&different>0);A.equal(plain.list().find(t=>t.taskId==='ARC-015').executionMode,undefined);
 A.equal(rules.quote('ARC-015').status,'planned-unimplemented');
});
