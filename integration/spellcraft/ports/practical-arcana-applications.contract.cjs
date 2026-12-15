'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));


const pilots=require('./practical-arcana-applications'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:pilots}),m=models[0];
const install={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'arcana-instruments',trials:pilots.map(p=>({verified:true,taskId:p.taskId,trial:'arcane-structured-v1',modelRevision:structuredTrials.list().find(t=>t.taskId===p.taskId).modelRevision,sourceCommit,executionMode:'practical',practicalRevision:p.revision,recipeDecision:54}))};
const cat=projectCatalog(install,structuredTrials),lessons=require(path.join(arc,'arcana/lessons'));
function binding(id){return {actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId:id,learningGoal:id+'-goal',effectId:lessons[id].relatedEffectIds[0],researchRevision:1};}
test('ARC-009 original parallax controls and actual scene projection, recognition, nullzone and physical separation',()=>{
 const pilot=pilots[0],b=binding(pilot.taskId);
 A.throws(()=>projectCatalog(install,plain),/RESEARCH_TRIAL_INSTALLATION/);
 A.equal(rules.practicalRequirement(pilot.taskId).recipe.mana,4);
 for(let seed=0;seed<24;seed++){
  const p=m.generate(pilot.taskId,seed,false),d=structuredTrials.descriptor(b,seed);
  A.ok(structuredTrials.publicPrompt(d,b).description.includes('linke Zielmarke '+p.left));
  for(const position of p.positions)for(const depth of p.depths){
   const a={position,depth},v=pilot.execute(p,a),raw=m.check(p,a);
   A.equal(v.passed,raw.ok);A.equal(v.recognized,true);A.equal(v.suppressed,true);A.deepEqual(structuredTrials.check(d,b,a),{valid:true,success:raw.ok});
  }
 }
});
test('ARC-014 original selective cancellation AND actual exclusive interruption of the matching cast window',()=>{
 const pilot=pilots[1],b=binding(pilot.taskId);
 A.equal(rules.practicalRequirement(pilot.taskId).recipe.mana,6);
 for(let seed=0;seed<32;seed++){
  const p=m.generate(pilot.taskId,seed,false),d=structuredTrials.descriptor(b,seed),a=m.solve(p)[0];
  const v=pilot.execute(p,a);A.equal(v.passed,true);A.equal(v.disturbance,'interrupted');A.equal(v.signal,'resolved');
  A.deepEqual(structuredTrials.check(d,b,a),{valid:true,success:true});
  const bad={...a,frequency:p.signal},w=pilot.execute(p,bad);
  A.equal(w.passed,false);A.equal(w.signal,'interrupted');A.equal(w.disturbance,'resolved');A.equal(structuredTrials.check(d,b,bad).success,false);
  const phase={...a,angle:0};A.equal(pilot.execute(p,phase).passed,true);A.equal(m.check(p,phase).ok,false);A.equal(structuredTrials.check(d,b,phase).success,false);
 }
});
