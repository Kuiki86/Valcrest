'use strict';
// A separate original-model verifier for the browser qualification harness.
// Its receipt is review evidence only, not a native Discovery/save receipt.
const A=require('node:assert/strict'),path=require('node:path'),readline=require('node:readline');
const {execFileSync}=require('node:child_process'),root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core');
const review=require('./arcane-practical-review.json'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
A.equal(review.sourceCommit,sourceCommit);require('./arcane-source-pin.cjs').assertApprovedSource(root,sourceCommit);
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const catalogRevision=require('./catalog').revision,design=require('./research-index').designSnapshot(),adapter=require('./mechanica-dynamics-research').createDynamicsResearch({sourceCommit,design,catalogRevision,models});
const full=process.env.FULL_LAB_MATRIX==='1';
const cases=new Map();
const allLessons=full?require('./arcane-reference-content.cjs').loadLessonContent().lessons:null;
const matrix=full?adapter.list().map(t=>({taskId:t.taskId})):review.rows;
if(full)A.equal(matrix.length,120);
for(const row of matrix){
 const t=adapter.list().find(t=>t.taskId===row.taskId),m=models.find(m=>m.ids.includes(t.taskId));
 const binding={actorId:'hero',runId:'ui-review-run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision,researchCatalogRevision:'review',planId:'plan',assignmentId:'assignment-'+t.taskId,taskId:t.taskId,learningGoal:t.learningGoal,effectId:t.effectIds[0]??null,researchRevision:1};
 const seed=17,descriptor=adapter.descriptor(binding,seed),attemptId='review-'+t.taskId,spec=m.generate(t.taskId,seed,false,descriptor.modelRevision),solution=m.solve(spec)[0];
 const raw=full?allLessons[t.taskId]:require(path.join(root,row.sourcePath))[t.taskId],lesson=raw.lesson??raw;
 A.equal(adapter.check(descriptor,binding,solution).success,true,t.taskId);
 let wrong=null;
 if(full)for(const c of descriptor.controls){
  if(wrong)break;
  const variants=c.kind==='sequence'?c.values.map(value=>{const a=structuredClone(solution[c.key]);a[0]=value;return a}):c.values;
  for(const value of variants){
   const answer={...solution,[c.key]:value},r=adapter.check(descriptor,binding,answer);
   if(r.valid&&!r.success){wrong=answer;break}
  }
 }
 const flatten=answer=>descriptor.controls.flatMap(c=>c.kind==='sequence'?answer[c.key]:[answer[c.key]]);
 cases.set(attemptId,{binding,descriptor,solution,lesson,wrong,values:flatten(solution),wrongValues:wrong?flatten(wrong):null,launch:{attemptId,taskId:t.taskId,seed,modelRevision:descriptor.modelRevision,helpLevel:0}});
}
const send=x=>process.stdout.write(JSON.stringify(x)+'\n');
send([...cases.values()].map(x=>({launch:x.launch,keys:x.descriptor.controls.map(c=>c.key),answer:x.solution,values:x.values,wrongValues:x.wrongValues})));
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
