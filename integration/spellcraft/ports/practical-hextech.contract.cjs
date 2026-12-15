'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));

const pilots=require('./practical-hextech'),rules=require('./research-rules'),c=require('./catalog'),design=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source');
const create=require('./arcane-structured-research').createStructuredResearch,plain=create({sourceCommit,design,catalogRevision:c.revision,models}),structuredTrials=create({sourceCommit,design,catalogRevision:c.revision,models,practical:pilots});
const installation={verified:true,ownerId:'hero',runId:'run',epoch:0,catalogRevision:c.revision,designRevision:design.revision,installationRevision:'practical-hextech-pilot',trials:pilots.map(p=>({verified:true,taskId:p.taskId,trial:'arcane-structured-v1',modelRevision:structuredTrials.list().find(t=>t.taskId===p.taskId).modelRevision,sourceCommit,executionMode:'practical',practicalRevision:p.revision,recipeDecision:54}))};
const cat=projectCatalog(installation,structuredTrials),lessons=require(path.join(arc,'scene-data/electrica'));
const bindingFor=id=>({actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:cat.revision,planId:'P1',assignmentId:'A1',taskId:id,learningGoal:id+'-goal',effectId:lessons[id].lesson.relatedEffectIds[0],researchRevision:1});
function all(fields){return fields.reduce((rows,[key,,values])=>rows.flatMap(row=>values.map(v=>({...row,[key]:v}))),[{}]);}
test('three Hextech practical installations require explicit versioned bench and approved cost',()=>{
 A.throws(()=>projectCatalog(installation,plain),/RESEARCH_TRIAL_INSTALLATION/);
 A.equal(cat.tasks.filter(t=>t.executionMode==='practical').length,3);
 for(const p of pilots){
  const t=cat.tasks.find(t=>t.id===p.taskId);A.equal(t.practicalRevision,p.revision);A.equal(rules.practicalRequirement(p.taskId).failurePercent,30);
 }
 for(const id of ['ELE-011','ELE-014'])A.equal(cat.tasks.find(t=>t.id===id).status,'catalogued');
});
for(const p of pilots)test(p.taskId+' canonical instrument independently measures original model candidates',()=>{
 const b=bindingFor(p.taskId);let solved=0,rejected=0;const coveredSpecs=new Set();
 for(let seed=0;seed<32;seed++){
  const spec=labs.generate(p.taskId,seed,false),d=structuredTrials.descriptor(b,seed),prompt=structuredTrials.publicPrompt(d,b);
  A.ok(prompt.description.includes(labs.goal(spec)));A.equal(prompt.seed,undefined);
  const {seed:ignoredSeed,...semanticSpec}=spec,key=JSON.stringify(semanticSpec);
  // Every seed remains bound/checked, but identical full answer domains
  // need the exhaustive canonical execution only once per semantic spec.
  if(coveredSpecs.has(key))continue;coveredSpecs.add(key);
  for(const a of all(labs.fields(spec))){
   const raw=labs.check(spec,a),v=p.execute(spec,a),r=structuredTrials.check(d,b,a);
   A.equal(r.success,raw.ok&&v.passed);A.equal(r.valid,raw.valid);
   if(raw.ok){solved++;A.ok(v.passed,JSON.stringify({seed,a,v}));}
   else rejected++;
  }
 }
 A.ok(solved>0&&rejected>0);
 if(p.taskId==='ELE-009')A.equal(coveredSpecs.size,4);
});
