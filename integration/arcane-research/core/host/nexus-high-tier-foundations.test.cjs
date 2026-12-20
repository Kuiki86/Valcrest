'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog');
const {project}=require('./nexus-profile-index.cjs');
const {firstFoundation,tierIVFoundation,tierVFoundation}=require('./nexus-high-tier-foundations.cjs');
const {rootManifestation}=require('./nexus-manifestation-research.cjs');
const {instantiate}=require('./nexus-profile-puzzle.cjs');
const M=require('../nexus2/model');
const P=require('../nexus2/placement');
const {load,assess}=require('./nexus-profile-progress.cjs');
const Approved=require('./nexus-approved-catalog.cjs');
test('high-tier native families get a first real tier III research task with no new spell approval',()=>{
 const progress=load(),rows=project().rows;
 let count=0;
 for(const row of rows){
  const task=row.tieredTasks[0],proposal=rootManifestation(row,task,1)??firstFoundation(row,task,1);
  if(!proposal)continue;
  count++;
  A.ok(row.mechanics.length>0&&row.tieredTasks.some(t=>t.tier===5),row.id);
  A.equal(proposal.spec.tier,task.tier,row.id);
  A.equal(proposal.spec.type,C.types.indexOf(task.type),row.id);
  A.ok(proposal.lessonIds.every(id=>[...row.directLessons,...row.proposedLessons].some(l=>l.id===id)),row.id);
  A.ok(proposal.learningGoal&&proposal.limitation,row.id);
  const qualification=assess(proposal.spec,proposal.spec.type,proposal.spec.tier);
  A.equal(qualification.status,'MODEL_AND_PLANNER_PASS',row.id+JSON.stringify(qualification));
  A.deepEqual(qualification.samples.map(s=>s.seed),[0,7,23],row.id);
  const state=progress.profiles.find(p=>p.id===row.id);
  if(!state.approvedPoolMember)A.deepEqual(state.tasks[0].proposal,proposal,row.id);
  A.ok(state.requiresTierV&&!state.tierVLocked&&!state.drawAllowed,row.id);
  A.throws(()=>Approved.puzzle(row.id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/,row.id);
 }
 A.equal(count,32);
});
test('fourteen additional tier IV tasks use the owner-approved two-network geometry, preserving native task positions',()=>{
 const progress=load();let count=0;
 for(const row of project().rows)for(const [i,t] of row.tieredTasks.entries()){
  const proposal=tierIVFoundation(row,t,i+1);if(!proposal)continue;
  count++;
  A.equal(proposal.spec.tier,t.tier,row.id);A.equal(proposal.spec.type,C.types.indexOf(t.type),row.id);
  A.equal(proposal.spec.networks.length,2,row.id);
  const q=assess(proposal.spec,proposal.spec.type,proposal.spec.tier);A.equal(q.status,'MODEL_AND_PLANNER_PASS',row.id+JSON.stringify(q));
  for(const seed of [0,7,23]){
   const p=instantiate(proposal.spec,seed),s=M.solve(p);
   A.equal(p.tier,4,row.id);A.equal(p.components.length,2,row.id);A.equal(s.minimum,5,row.id);
   A.ok(s.solutions.every(a=>M.evaluate(p,a).ok),row.id);
   A.ok(new Set(s.solutions.map(a=>Object.keys(a).sort().join(';'))).size>1,row.id);
  }
  const state=progress.profiles.find(p=>p.id===row.id);
  if(!state.approvedPoolMember)A.deepEqual(state.tasks[i].proposal,proposal,row.id);A.ok(state.requiresTierV&&!state.tierVLocked&&!state.drawAllowed,row.id);
 }
 A.equal(count,14);
});
test('41 tier V investigations retain original difficulty and must be qualified before entering the draw',()=>{
 const progress=load();let count=0;
 A.equal(Approved.maxPlayableTier,5);
 for(const row of project().rows)for(const [i,t] of row.tieredTasks.entries()){
  const proposal=tierVFoundation(row,t,i+1);if(!proposal)continue;
  count++;
  A.equal(proposal.spec.tier,t.tier,row.id);A.equal(proposal.spec.type,C.types.indexOf(t.type),row.id);
  const q=assess(proposal.spec,proposal.spec.type,proposal.spec.tier);
  A.equal(q.status,'MODEL_AND_PLANNER_PASS',row.id+JSON.stringify(q));A.deepEqual(q.samples.map(x=>x.seed),[0,7,23]);
  for(const seed of [0,7,23]){
   const p=instantiate(proposal.spec,seed),s=M.solve(p),a=s.solutions[0];
   A.ok(s.solutions.length&&M.evaluate(p,a).ok,row.id);
   if(p.components){
    A.equal(p.radius,5);A.equal(p.components.length,2);A.equal(s.minimum,7);
    A.ok(new Set(s.solutions.map(x=>Object.keys(x).sort().join(';'))).size>1);
    for(const c of p.components){
     const only=Object.fromEntries(Object.entries(a).filter(([k])=>c.cells.includes(k)));
     A.equal(M.evaluate(p,only).ok,false);
    }
   }
   let state={answer:p.initial,history:[],extraPaid:false},m={staub:30,tinte:2,ess_bindung:2,arkankristall:2};let first=true;
   for(const [key,aspect] of Object.entries(a).filter(([k,v])=>state.answer[k]!==v)){
    const r=P.plan(p,state,m,{kind:'place',key,aspect});A.equal(r.status,'ok');A.deepEqual(r.cost,first?{staub:1,arkankristall:1}:{staub:1});first=false;
    state=JSON.parse(JSON.stringify(r.state));m=JSON.parse(JSON.stringify(r.materials));
    A.equal(P.plan(p,state,m,{kind:'place',key,aspect}).status,'unchanged');
   }
   A.equal(m.arkankristall,1);A.ok(M.evaluate(p,state.answer).ok);A.deepEqual(P.plan(p,state,m,{kind:'reset'}).materials,m);
  }
  const state=progress.profiles.find(p=>p.id===row.id);
  if(!state.approvedPoolMember)A.deepEqual(state.tasks[i].proposal,proposal,row.id);A.ok(state.requiresTierV&&!state.tierVLocked&&!state.drawAllowed,row.id);
  A.throws(()=>Approved.puzzle(row.id,'not-approved',i,0),/NEXUS_APPROVED_PROFILE/,row.id);
 }
 A.equal(count,41);A.ok(Approved.profiles.every(p=>p.specs.every(t=>t.tier<=5)));
});
