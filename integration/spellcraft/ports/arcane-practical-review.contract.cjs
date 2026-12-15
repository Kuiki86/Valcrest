'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path'),fs=require('node:fs');
const {execFileSync}=require('node:child_process'),root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core');
const review=require('./arcane-practical-review.json'),matrix=require('./research-resource-design.json'),rules=require('./research-rules');
const sourceCommit=process.env.ARCANE_RESEARCH_SHA;
A.equal(review.sourceCommit,sourceCommit);execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));
const c=require('./catalog'),design=require('./research-index').designSnapshot(),adapter=require('./arcane-structured-research').createStructuredResearch({sourceCommit,design,catalogRevision:c.revision,models});
const list=adapter.list(),engine=path.join(__dirname,'../valcrest_spellcraft_work');
test('37 practical proposals have exact canonical source and a separate explicit native execution gap',()=>{
 A.equal(review.rows.length,37);
 A.deepEqual(review.rows.map(x=>x.taskId).sort(),matrix.rows.filter(x=>x.practicalProposal).map(x=>x.taskId).sort());
 for(const row of review.rows){
  const src=require(path.join(root,row.sourcePath))[row.taskId],t=src.lesson??src;
  A.equal(row.lessonRevision,t.revision);A.equal(row.learningGoalId,t.learningGoalId);A.deepEqual(row.relatedEffectIds,t.relatedEffectIds);
  A.equal(row.sourceExercise,t.gameDesign??t.exercise);A.equal(row.sourceLimit,t.limit);
  A.deepEqual(row.practicalProposal,matrix.rows.find(x=>x.taskId===row.taskId).practicalProposal);
  A.equal(rules.resourcePolicy(row.originalResourceType).successPercent,0);
  A.equal(row.status,'native-execution-unqualified');A.equal(row.authorizing,false);
  A.ok(row.nativeGap.length>15&&row.proposedFixture.length>3);
  if(row.candidateEngine)A.ok(fs.existsSync(path.join(engine,row.candidateEngine)),row.candidateEngine);
  A.equal(rules.quote(row.taskId).status,'planned-unimplemented');
 }
});
for(const row of review.rows)test(row.taskId+' practical precursor: original model, all legal answers and bound solver; no invented physical proof',()=>{
 const t=list.find(t=>t.taskId===row.taskId),m=models.find(m=>m.ids.includes(row.taskId));
 A.ok(t&&m);A.deepEqual(t.effectIds,row.relatedEffectIds);
 const b={actorId:'hero',runId:'review-run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision:c.revision,researchCatalogRevision:'review',planId:'plan',assignmentId:'assignment-'+t.taskId,taskId:t.taskId,learningGoal:t.learningGoal,effectId:t.effectIds[0]??null,researchRevision:1};
 for(const seed of [0,17,0xffffffff]){
  const p=m.generate(row.taskId,seed,false),d=adapter.descriptor(b,seed),solutions=m.solve(p);
  A.ok(solutions.length);A.equal(d.modelRevision,m.revision);A.equal(d.authorizing,false);
  for(const a of solutions)A.deepEqual(adapter.check(d,b,a),{valid:true,success:true});
  A.deepEqual(adapter.check(d,b,{...solutions[0],physicalProof:true}),{valid:false,success:false});
  A.throws(()=>adapter.check(d,{...b,runId:'other'},solutions[0]),/ATTEMPT_STALE/);
 }
});
test('ARC-015 source fixed-radius solution does not authorize native larger zone',()=>{
 const m=models[0],native=require(path.join(engine,'nullzone_engine.js'));
 let differences=0;
 for(let seed=0;seed<32;seed++){
  const p=m.generate('ARC-015',seed,false);
  for(const a of m.solve(p)){
   A.ok(m.check(p,a).ok);
   const s={arena:{width:8,height:5},actors:{hero:{position:{x:a.center,y:2}}}};
   const cells=native.zoneCells(s,{stationary:true,center:{x:a.center,y:2},ownerId:'hero',rank:a.tier});
   const inside=x=>cells.some(c=>c.x===x&&c.y===2);
   if(inside(p.lamp))differences++;
  }
 }
 A.ok(differences>0,'Expected at least one source-valid solution to include the protected lamp in the larger native zone');
});
test('ARC-016 historical cost examples compared to existing fusionMana export, no native rune grant',()=>{
 const m=models[0],spell=require(path.join(engine,'spellcraft.js'));
 A.equal(typeof spell.fusionMana,'function');
 for(let seed=0;seed<32;seed++){
  const p=m.generate('ARC-016',seed,false);
  for(const a of m.solve(p)){
   const r=m.check(p,a);
   A.ok(r.ok);
   A.equal(a.cost,spell.fusionMana(p.first,p.second,a.harmony,p.tier,{master:true}));
  }
 }
});
