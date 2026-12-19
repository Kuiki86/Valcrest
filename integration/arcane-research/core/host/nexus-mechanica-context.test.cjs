'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs');
const {project}=require('./nexus-profile-index.cjs'),{inspect,seeds,exercise}=require('./nexus-profile-progress.cjs');
test('approved Newton catalogue: five stable IDs, eight labelled conditional edges, no automatic causal or generic relation',()=>{
 const context=C.dynamicsContext,expected=[['MEC1','MEC11',false],['MEC3','MEC10',true],['MEC11','MEC10',false],['MEC10','MEC9',true],['MEC1','MEC12',false],['MEC9','MEC12',false],['MEC3','MEC12',true],['MEC3','MEC13',false]];
 A.equal(C.legacyAspects.length,64);A.equal(C.aspects.length,69);
 A.deepEqual(C.aspects.slice(64).map(a=>[a.id,a.name]),[['MEC9','Drift'],['MEC10','Driftänderung'],['MEC11','Trägheit'],['MEC12','Schwungsiegel'],['MEC13','Gegenkraft']]);
 A.deepEqual(C.relationsFor(context).map(x=>[x.from,x.to,x.causal]),expected);
 for(const [a,b,causal] of expected){A.equal(N.link(a,b,false,context),true);A.equal(N.link(a,b,true,context),causal);A.equal(N.link(a,b),false);A.equal(N.link(b,a,false,context),false);}
 A.equal(N.link('MEC2','MEC3',true,context),false);A.equal(N.link('MEC12','MEC7',false,context),false);
 A.throws(()=>instantiate({type:6,tier:3,chain:['MEC2','MEC3','MEC10']},0),/CAUSAL/);
 A.throws(()=>instantiate({type:6,tier:3,chain:['MEC1','MEC11','MEC10']},0),/CAUSAL/);
});
test('all five real mechanism profiles retain task count, tier, original lesson references and generate valid paid puzzles on three seeds',()=>{
 const ids=['kraftstoss','kraftzug','umlenkfeld','implosion','005'],seen=new Set();let trials=0;
 for(const row of project().rows.filter(r=>ids.includes(r.id))){
  const p=inspect(row);A.ok(p.allTasksQualified,row.id);A.equal(p.taskCount,row.tieredTasks.length);A.equal(p.approvedPoolMember,false);
  for(const [i,t] of p.tasks.entries()){
   A.equal(t.tier,row.tieredTasks[i].tier);A.equal(C.types[t.proposal.spec.type],row.tieredTasks[i].type);A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');
   for(const seed of seeds){const b=instantiate(t.proposal.spec,seed);A.equal(b.context,C.dynamicsContext);exercise(b);
    for(const v of Object.values(b.fixed))seen.add(v.aspect);for(const v of Object.values(N.solve(b).solutions[0]))seen.add(v);
    trials++;
   }
  }
 }
 A.equal(trials,54);for(const id of ['MEC9','MEC10','MEC11','MEC12','MEC13'])A.ok(seen.has(id),id);
 console.log('Mechanica Nexus: '+trials+' profile/seed cases; contextual model, placement and difficulty passed; no native grant.');
});
