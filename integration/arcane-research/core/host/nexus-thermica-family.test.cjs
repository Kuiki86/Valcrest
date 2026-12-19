'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs');
const {project}=require('./nexus-profile-index.cjs'),{inspect,exercise,seeds}=require('./nexus-profile-progress.cjs'),review=require('../NEXUS_THERMICA_FAMILY_REVIEW.json');
test('two actual thermal profiles retain approved task counts and tiers, using only existing graph edges and three seeds',()=>{
 let count=0;
 for(const entry of review.profiles){
  const row=project().rows.find(r=>r.id===entry.id),p=inspect(row);
  A.equal(row.kind,entry.kind);A.equal(p.approvedPoolMember,false);A.ok(p.allTasksQualified,entry.id);
  A.equal(p.taskCount,entry.taskCount);A.deepEqual(p.lessons,entry.lessonIds);
  A.deepEqual(p.tasks.map(t=>t.tier),entry.tiers);
  for(const [i,t] of p.tasks.entries()){
   A.equal(C.types[t.proposal.spec.type],row.tieredTasks[i].type);A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');
   for(const seed of seeds){const b=instantiate(t.proposal.spec,seed);A.equal(b.context,undefined);exercise(b);
    for(const v of Object.values(b.fixed))A.ok(v.aspect.startsWith('THE'));
    for(const s of Object.values(b.slots))A.ok(s.allowed.every(v=>v.startsWith('THE')));
    count++;
   }
  }
 }
 A.equal(count,24);
});
test('phase transition network preserves genuine valid alternatives without an easier task',()=>{
 const spec={type:1,tier:3,chain:['THE2','THE5','THE6','THE7'],branch:'THE3'};
 for(const seed of seeds){const p=instantiate(spec,seed),a=exercise(p),b=exercise(N.generate(1,3,seed));A.ok(a.validWrong>=b.validWrong);A.ok(a.options>=b.options);A.equal(a.placements,b.placements);A.equal(a.targets,b.targets);A.ok(N.solve(p).solutions.every(x=>N.evaluate(p,x).ok));}
});
