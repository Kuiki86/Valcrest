'use strict';
const test=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../nexus2/catalog'),M=require('../nexus2/model');
const {project}=require('./nexus-profile-index.cjs'),{load,assess}=require('./nexus-profile-progress.cjs');
const {infectionTask}=require('./nexus-native-infection-research.cjs');
const {rootManifestation,manifestationTask}=require('./nexus-manifestation-research.cjs');
const {instantiate}=require('./nexus-profile-puzzle.cjs');
const Approved=require('./nexus-approved-catalog.cjs');
test('approved infection and manifestation contexts remain limited to actual native source conditions',()=>{
 const ids=['ARC26','ARC27','ARC28','ARC29','ARC30','ARC31','ARC32','ARC33'];
 A.deepEqual(C.aspects.filter(a=>ids.includes(a.id)).map(a=>a.id),ids);
 const relations=ctx=>C.relations.filter(r=>r.context===ctx);
 A.equal(relations(C.infectionContext).length,8);A.equal(relations(C.manifestationContext).length,7);
 for(const ctx of [C.infectionContext,C.manifestationContext])for(const r of relations(ctx)){
  A.ok(r.label.length>30);A.equal(M.link(r.from,r.to,r.causal,ctx),true);
  A.equal(M.link(r.from,r.to,r.causal,ctx===C.infectionContext?C.manifestationContext:C.infectionContext),false);
 }
 const src=require('../../../../tests/helpers/game-source.cjs').appFiles().filter(f=>/\/04/.test(f)).map(f=>fs.readFileSync(path.resolve(__dirname,'../../../..',f),'utf8')).join('\n');
 for(const name of ['spellcraftPlagueCast','spellcraftPlagueTurn','spellcraftPlagueApply','spellcraftPlagueResists','spellcraftConstructCast','spellcraftConstructAct','spellcraftSummonCast'])A.ok(src.includes('function '+name+'('),name);
 A.equal(Approved.maxPlayableTier,5);
});
test('all generated infection and manifestation proposals meet original position, difficulty and seed proof',()=>{
 const progress=load();let infection=0,manifestation=0;
 for(const row of project().rows)for(const [i,t] of row.tieredTasks.entries()){
  const first=infectionTask(row,t,i+1),next=rootManifestation(row,t,i+1)??manifestationTask(row,t,i+1),proposal=first??next;
  const state=progress.profiles.find(p=>p.id===row.id),chosen=state?.tasks[i]?.proposal;
  const source=chosen?.reviewSource??chosen?.source;
  if(!source?.startsWith('FAMILY:native-infection')&&!source?.startsWith('FAMILY:native-manifestation'))continue;
  A.ok(proposal,row.id);
  if(state.approvedPoolMember){
   // Approved profiles retain their original commit-bound specs and review metadata.
   A.equal(chosen.source,'EXPLICIT_APPROVAL');A.equal(chosen.reviewSource,proposal.source);
   A.deepEqual(chosen.spec,proposal.spec,row.id);A.equal(chosen.learningGoal,proposal.learningGoal,row.id);A.equal(chosen.limitation,proposal.limitation,row.id);
  }else A.deepEqual(chosen,proposal,row.id);
  if(first)infection++;else manifestation++;
  A.equal(proposal.spec.tier,t.tier,row.id);A.equal(proposal.position,i+1,row.id);
  const q=assess(proposal.spec,C.types.indexOf(t.type),t.tier);A.equal(q.status,'MODEL_AND_PLANNER_PASS',row.id+':'+JSON.stringify(q));
  A.deepEqual(q.samples.map(x=>x.seed),[0,7,23]);
  for(const seed of [0,7,23]){const p=instantiate(proposal.spec,seed),s=M.solve(p);A.ok(s.solutions.length>0&&M.evaluate(p,s.solutions[0]).ok,row.id);}
  A.ok(state&&!state.drawAllowed,row.id);A.equal(state.approvedPoolMember,Approved.profiles.some(x=>x.id===row.id));
 }
 A.equal(infection,4);A.equal(manifestation,64);
});
