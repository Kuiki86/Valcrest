'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs');
const {project}=require('./nexus-profile-index.cjs'),{inspect,seeds,exercise}=require('./nexus-profile-progress.cjs');
test('approved Newton catalogue: five stable IDs, eight labelled conditional edges, no automatic causal or generic relation',()=>{
 const context=C.dynamicsContext,expected=[['MEC1','MEC11',false],['MEC3','MEC10',true],['MEC11','MEC10',false],['MEC10','MEC9',true],['MEC1','MEC12',false],['MEC9','MEC12',false],['MEC3','MEC12',true],['MEC3','MEC13',false]];
 A.equal(C.legacyAspects.length,64);A.equal(C.aspects.length,110);
 A.deepEqual(C.aspectsFor(context).slice(64).map(a=>[a.id,a.name]),[['MEC9','Drift'],['MEC10','Driftänderung'],['MEC11','Trägheit'],['MEC12','Schwungsiegel'],['MEC13','Gegenkraft']]);
 A.deepEqual(C.relationsFor(context).map(x=>[x.from,x.to,x.causal]),expected);
 for(const [a,b,causal] of expected){A.equal(N.link(a,b,false,context),true);A.equal(N.link(a,b,true,context),causal);A.equal(N.link(a,b),false);A.equal(N.link(b,a,false,context),false);}
 A.equal(N.link('MEC2','MEC3',true,context),false);A.equal(N.link('MEC12','MEC7',false,context),false);
 A.throws(()=>instantiate({type:6,tier:3,chain:['MEC2','MEC3','MEC10']},0),/CAUSAL/);
 A.throws(()=>instantiate({type:6,tier:3,chain:['MEC1','MEC11','MEC10']},0),/CAUSAL/);
});
test('all five real mechanism profiles retain task count, tier, original lesson references and generate valid paid puzzles on three seeds',()=>{
 const ids=['kraftstoss','kraftzug','umlenkfeld','implosion','005'],seen=new Set();let trials=0;
 for(const row of project().rows.filter(r=>ids.includes(r.id))){
  const p=inspect(row);A.ok(p.allTasksQualified,row.id);A.equal(p.taskCount,row.tieredTasks.length);A.equal(p.approvedPoolMember,true);
  for(const [i,t] of p.tasks.entries()){
   A.equal(t.tier,row.tieredTasks[i].tier);A.equal(C.types[t.proposal.spec.type],row.tieredTasks[i].type);A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');
   for(const seed of seeds){const b=instantiate(t.proposal.spec,seed);A.equal(b.context,C.dynamicsContext);exercise(b);
    for(const v of Object.values(b.fixed))seen.add(v.aspect);for(const v of Object.values(N.solve(b).solutions[0]))seen.add(v);
    trials++;
   }
  }
 }
 A.equal(trials,54);for(const id of ['MEC9','MEC10','MEC11','MEC12','MEC13'])A.ok(seen.has(id),id);
 console.log('Mechanica Nexus: '+trials+' profile/seed cases; contextual model, placement and difficulty passed; approved draft profiles.');
});

test('approved vertical load context: three distinct terms, five new scoped edges, two prior approved edges',()=>{
 const ctx=C.loadContext,added=[['MEC1','MEC14',false],['MEC2','MEC14',true],['MEC14','MEC16',false],['MEC15','MEC16',false],['MEC16','MEC10',true]],reused=[['MEC1','MEC11',false],['MEC10','MEC9',true]];
 A.deepEqual(C.aspectsFor(C.loadContext).slice(69).map(a=>[a.id,a.name]),[['MEC14','Gewichtssiegel'],['MEC15','Stützkraft'],['MEC16','Kraftbilanz']]);
 A.deepEqual(C.relationsFor(ctx).map(e=>[e.from,e.to,e.causal]),[...added,...reused]);
 A.equal(C.aspectsFor(C.dynamicsContext).length,69);
 for(const [a,b,causal] of added){A.equal(N.link(a,b,false,ctx),true);A.equal(N.link(a,b,true,ctx),causal);A.equal(N.link(a,b,false),false);A.equal(N.link(a,b,false,C.dynamicsContext),false);A.equal(N.link(b,a,false,ctx),false);}
 A.equal(N.link('MEC15','MEC13',false,ctx),false);
 A.equal(N.link('MEC13','MEC16',false,ctx),false);
 A.equal(N.link('MEC3','MEC10',false,ctx),false);
 A.match(C.relationsFor(ctx).find(e=>e.from==='MEC16').label,/Geschwindigkeit konstant, nicht zwingend der Ort/);
});
test('both native load profiles retain four original tasks, exact tiers and 24 qualified seed scenarios',()=>{
 const review=require('../NEXUS_MECHANICA_LOAD_REVIEW.json'),seen=new Set();let trials=0;
 for(const row of project().rows.filter(r=>review.modelQualifiedProfiles.includes(r.id))){
  const p=inspect(row);A.ok(p.allTasksQualified,row.id);A.equal(p.taskCount,4);A.equal(p.approvedPoolMember,true);
  A.deepEqual(p.tasks.map(t=>t.tier),review.tiers);
  A.deepEqual(p.lessons, [...row.directLessons,...row.proposedLessons].map(l=>l.id));
  for(const [i,t] of p.tasks.entries()){
   A.equal(C.types[t.proposal.spec.type],row.tieredTasks[i].type);A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');
   for(const seed of seeds){const b=instantiate(t.proposal.spec,seed);A.equal(b.context,C.loadContext);exercise(b);
    for(const v of Object.values(b.fixed))seen.add(v.aspect);for(const v of Object.values(N.solve(b).solutions[0]))seen.add(v);trials++;
   }
  }
 }
 A.equal(trials,24);for(const id of ['MEC14','MEC15','MEC16'])A.ok(seen.has(id),id);
 console.log('Load Nexus: 24 seed cases passed, approved draft profiles.');
});
