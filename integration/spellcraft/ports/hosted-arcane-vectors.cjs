'use strict';
// A separate original-model verifier for the browser qualification harness.
// Its receipt is review evidence only, not a native Discovery/save receipt.
const A=require('node:assert/strict'),path=require('node:path'),readline=require('node:readline');
const {execFileSync}=require('node:child_process'),root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core');
const review=require('./arcane-practical-review.json'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
A.equal(review.sourceCommit,sourceCommit);execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const catalogRevision=require('./catalog').revision,design=require('./research-index').designSnapshot(),adapter=require('./arcane-structured-research').createStructuredResearch({sourceCommit,design,catalogRevision,models});
const cases=new Map();
for(const row of review.rows){
 const t=adapter.list().find(t=>t.taskId===row.taskId),m=models.find(m=>m.ids.includes(t.taskId));
 const binding={actorId:'hero',runId:'ui-review-run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision,researchCatalogRevision:'review',planId:'plan',assignmentId:'assignment-'+t.taskId,taskId:t.taskId,learningGoal:t.learningGoal,effectId:t.effectIds[0]??null,researchRevision:1};
 const seed=17,descriptor=adapter.descriptor(binding,seed),attemptId='review-'+t.taskId,solution=m.solve(m.generate(t.taskId,seed,false))[0],raw=require(path.join(root,row.sourcePath))[t.taskId],lesson=raw.lesson??raw;
 cases.set(attemptId,{binding,descriptor,solution,lesson,launch:{attemptId,taskId:t.taskId,seed,modelRevision:m.revision,helpLevel:0}});
}
const send=x=>process.stdout.write(JSON.stringify(x)+'\n');
send([...cases.values()].map(x=>({launch:x.launch,keys:x.descriptor.controls.map(c=>c.key),answer:x.solution})));
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
rl.on('line',line=>{
 try{
  const {kind,request}=JSON.parse(line),c=cases.get(request.attemptId);A.ok(c);
  if(kind==='help'){
   A.deepEqual(Object.keys(request).sort(),['attemptId','level','requestId']);A.ok(Number.isInteger(request.level)&&request.level>=1&&request.level<=3);
   send({attemptId:request.attemptId,helpLevel:request.level,dialogue:{level:request.level,text:c.lesson.hints[request.level-1],mentorName:'Lehrmeister'}});
  }else{
   A.equal(kind,'submit');A.deepEqual(Object.keys(request).sort(),['answer','attemptId','requestId']);
   const r=adapter.check(c.descriptor,c.binding,request.answer);A.equal(r.valid,true);
   send({attemptId:request.attemptId,status:r.success?'completed':'incorrect',retryAllowed:!r.success});
  }
 }catch(e){send({error:String(e)});}
});
