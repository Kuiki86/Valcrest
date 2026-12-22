'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const M=require('../nexus2/model'),{profiles,puzzle}=require('./nexus-approved-catalog.cjs');
const wrong=(p,a)=>Object.entries(a).reduce((n,[k,v])=>n+p.slots[k].allowed.filter(x=>x!==v&&M.evaluate(p,{...a,[k]:x}).valid&&!M.evaluate(p,{...a,[k]:x}).ok).length,0);
test('historical approvals remain stable; new draft approvals require native evidence',()=>{
 A.deepEqual(profiles.slice(0,79).map(x=>x.id),['funke','frostsplitter','kraftstoss','kraftzug','umlenkfeld','implosion','005','schwebefeld','schwerefeld','feuerball','dampfstoss','klingensturm','sturmruf','funkenkugel','hexblitz','feuersturm','gewitter','lavastrom','giftnebel','steinhaut','dornen','blutdornen','jaegermal','008','ERK-01','ERK-02','ERK-03',"trugbild","natur_heilung","runenwall","verwirrung","lebensband","zeitriss","zeitschleife","hast","002","012","018","019","seelenfrost","heiligfeuer","leerenblitz","pair:G-023:trugbild","pair:arkanschild:funke","pair:arkanschild:frostsplitter","pair:arkanschild:funkenkugel","pair:arkanschild:steinhaut","pair:arkanschild:klingensturm","pair:arkanschild:dornen","pair:arkanschild:heiligeslicht","pair:002:ERK-02","pair:002:ERK-03","pair:008:heiligeslicht","pair:008:trugbild","pair:012:018:ALT-051","pair:010:trugbild","pair:012:steinhaut","pair:012:sturmruf","pair:012:natur_heilung","pair:012:ERK-01","pair:018:loafluch","pair:018:tiergeist","pair:019:steinhaut","pair:019:heiligeslicht","pair:019:arkanschild","pair:ERK-01:heiligeslicht","pair:ERK-01:steinhaut","pair:008:ERK-01","pair:ERK-01:natur_heilung","pair:ERK-01:trugbild","pair:ERK-01:ERK-02","pair:ERK-02:trugbild","pair:ERK-02:natur_heilung","pair:ERK-02:hexblitz","pair:ERK-03:natur_heilung","heiligeslicht","fluchnadel","loafluch","blutpakt"]);A.deepEqual(profiles[1].lessons,['THE-001','THE-002','THE-010']);A.equal(profiles[1].specs.length,3);A.deepEqual(profiles[0].lessons,['THE-001','THE-010']);A.equal(profiles[0].specs.length,3);
 for(const id of ["klingensturm", "sturmruf", "funkenkugel", "hexblitz", "feuersturm", "gewitter", "lavastrom", "giftnebel", "steinhaut", "dornen", "blutdornen"]){const p=profiles.find(x=>x.id===id);A.equal(p.qualification.commit,'e12cba8df57494b34bba127956e5955338644e72');A.deepEqual(p.qualification.seeds,[0,7,23]);}
 for(const id of ['jaegermal','008','ERK-01','ERK-02','ERK-03']){const p=profiles.find(x=>x.id===id);A.equal(p.qualification.commit,'2beaa306ccad1f6a9b7efcc168318aafce6a89e6');A.deepEqual(p.qualification.seeds,[0,7,23]);}
 for(const p of profiles.slice(27,75)){
  const q=p.qualification;A.equal(q.commit,'f262e7b82719ca45832978b22225e87abd9cac95');A.equal(q.workflowRun,50665245049);A.equal(q.job,156336829294);
  A.deepEqual(q.seeds,[0,7,23]);A.match(q.candidateFingerprint,/^[a-f0-9]{64}$/);A.equal(q.reviewTasks.length,p.specs.length);
  A.ok(q.reviewTasks.every(t=>t.learningGoal&&t.limitation));
 }
 for(const p of profiles.slice(75,79)){
  const q=p.qualification;A.equal(q.commit,'dcc25dc1f74d98769c3603b7f399d66dbcc4013e');A.equal(q.workflowRun,50682351961);A.equal(q.job,156390605553);
  A.deepEqual(q.seedJobs,{'0':156390605553,'7':156390605654,'23':156390605379});
  A.deepEqual(q.seeds,[0,7,23]);A.equal(q.candidateFingerprint,({heiligeslicht:'75e9f28319ee4331892e0fc7c6e16f74774f3ff36a522764aab23a08239673fe',fluchnadel:'109f776fcd6fcb4fc02b80642cd14804ddf49f4eeeac7d8305167feebb68e93c',loafluch:'3083cf1e93996124847b3d6417e638b6051c8291ab7e864016b730797276d354',blutpakt:'7cc01fd914b06c9376f80a2d59b8241f09693bb89d769ea48ba510cb0209b66f'})[p.id]);
  A.equal(q.reviewTasks.length,p.specs.length);A.ok(q.reviewTasks.every(t=>t.learningGoal&&t.limitation));
 }
 for(const p of profiles.slice(79)){const q=p.qualification;A.match(q.candidateFingerprint,/^[a-f0-9]{64}$/);A.match(q.commit,/^[a-f0-9]{40}$/);A.ok(Number.isInteger(q.workflowRun));A.deepEqual(q.seeds,[0,7,23]);A.ok(q.seeds.every(seed=>Number.isInteger(q.seedJobs[String(seed)])));A.equal(q.reviewTasks.length,p.specs.length);A.match(q.approval,/draft only|explicit owner approval/);}
 A.ok(!profiles.some(p=>p.specs.some(t=>t.tier>5)));
 A.throws(()=>puzzle('005','funke-20261219-v1',0,0),/NEXUS_APPROVED_PROFILE/);
 A.throws(()=>puzzle('006','mechanica-20261219-v1',0,0),/NEXUS_APPROVED_PROFILE/);
 A.throws(()=>puzzle('funke','wrong',0,0),/NEXUS_APPROVED_PROFILE/);
});
test('approved tasks preserve native model difficulty, all have real correct and wrong answers and deterministic boards',()=>{
 const C=require('../nexus2/catalog'),rows=require('./nexus-profile-index.cjs').project().rows;
 for(const x of profiles)for(let i=0;i<x.specs.length;i++)for(const seed of ['funke','frostsplitter'].includes(x.id)?Array.from({length:32},(_,i)=>i):[0,7,23]){
  const p=puzzle(x.id,x.revision,i,seed),s=M.solve(p),a=s.solutions[0],original=rows.find(r=>r.id===x.id).tieredTasks[i],baselineType=['f262e7b82719ca45832978b22225e87abd9cac95','dcc25dc1f74d98769c3603b7f399d66dbcc4013e','71f7aa710b0e9711cc2b8ee39b727cc0015e1359','5970b60950b4a25844ebdb36ce9c895e06256b11','1b1c2472e422fb627ef1ae0d90b55f29e3f5bd6b','8086d1f4e98dcff3d9e88043e40181e2a4785041'].includes(x.qualification?.commit)?C.types.indexOf(original.type):p.type,base=M.generate(baselineType,original.tier,seed),orig=M.solve(base),b=orig.solutions[0];
  A.ok(M.evaluate(p,a).ok);A.deepEqual(p,puzzle(x.id,x.revision,i,seed));A.ok(wrong(p,a)>0);
  A.ok(s.minimum>=orig.minimum);A.ok(p.targets.length>=base.targets.length);A.ok(p.requireSlots.length>=base.requireSlots.length);
  if(p.type===baselineType)A.equal(p.causal,base.causal);A.equal(p.tier,original.tier);A.equal(p.tier,x.specs[i].tier);A.ok(p.budget-s.minimum<=base.budget-orig.minimum);
  A.ok(Object.values(p.slots).flatMap(x=>x.allowed).length>=Object.values(base.slots).flatMap(x=>x.allowed).length);
  A.ok(wrong(p,a)>=wrong(base,b));
 }
});
