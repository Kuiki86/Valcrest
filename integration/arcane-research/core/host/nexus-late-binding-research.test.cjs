'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),M=require('../nexus2/model'),{profiles,subjects}=require('./nexus-late-binding-research.cjs');
const {project}=require('./nexus-profile-index.cjs'),{load,assess}=require('./nexus-profile-progress.cjs'),{instantiate}=require('./nexus-profile-puzzle.cjs');
const Approved=require('./nexus-approved-catalog.cjs');
const link=(a,b)=>C.relations.some(r=>r.from===a&&r.to===b);
test('45 themes: every profile exists, is bound by the game and uses two known subjects',()=>{
 const rows=new Map(project().rows.map(r=>[r.id,r]));A.equal(Object.keys(profiles).length,45);
 for(const [id,[a,b,why]] of Object.entries(profiles)){const r=rows.get(id);A.ok(r,id);A.ok(!r.blockers.includes('MISSING_NATIVE_EVIDENCE'),id);A.ok(Object.hasOwn(subjects,a)&&Object.hasOwn(subjects,b)&&a!==b,id);A.ok(why.length>30,id)}
});
test('subjects contain only confirmed aspects and confirmed relations of the catalogue',()=>{
 const ids=new Set(C.aspects.map(a=>a.id));
 for(const [k,s] of Object.entries(subjects)){for(const p of [...s.paths,...(s.causal??[])]){A.ok(p.every(x=>ids.has(x)),k);for(let i=1;i<p.length;i++)A.ok(link(p[i-1],p[i]),k+' '+p[i-1]+'>'+p[i])}
  for(const [chain,b] of [...(s.branches??[]),...(s.forks??[])]){A.ok(ids.has(b));for(let i=1;i<chain.length;i++)A.ok(link(chain[i-1],chain[i]),k);A.ok(chain.some(x=>link(x,b)||link(b,x)),k+' '+b)}
  A.ok((s.triples??[]).flat().every(x=>ids.has(x)),k)}
});
test('all 45 keep their task count, levels and lessons, use different board types and pass solver, planner and difficulty at three seeds',()=>{
 const saved=load(),rows=new Map(project().rows.map(r=>[r.id,r]));
 for(const id of Object.keys(profiles)){
  const p=saved.profiles.find(x=>x.id===id),r=rows.get(id);A.ok(p&&!p.stale&&p.allTasksQualified,id);
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),r.tieredTasks.map(t=>[t.type,t.tier]),id);A.deepEqual(p.lessons,[...r.directLessons,...r.proposedLessons].map(l=>l.id),id);
  A.equal(new Set(p.tasks.map(t=>t.proposal.spec.type)).size,p.tasks.length,id);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id),id);
  for(const t of p.tasks){A.equal(t.proposal.spec.tier,t.tier,id);A.match(t.proposal.reviewSource??t.proposal.source,/^FAMILY:late-binding-/);A.match(t.proposal.limitation,/Spielwerte des Zaubers ändern sich nicht/);
   A.equal(assess(t.proposal.spec,C.types.indexOf(t.type),t.tier).status,'MODEL_AND_PLANNER_PASS',id);
   for(const seed of [0,7,23]){const b=instantiate(t.proposal.spec,seed),s=M.solve(b);A.ok(s.solutions.length&&M.evaluate(b,s.solutions[0]).ok,id)}}}
});
