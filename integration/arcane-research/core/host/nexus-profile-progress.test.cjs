'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {project}=require('./nexus-profile-index.cjs'),{build,load,seeds,familySignature,fingerprint}=require('./nexus-profile-progress.cjs'),Approved=require('./nexus-approved-catalog.cjs');
test('203 canonical profiles: complete parameterized baseline, candidate and placement qualification at 0/7/23; no review promotion',()=>{
 const index=project(),actual=build({previous:null}),saved=load();
 A.deepEqual(seeds,[0,7,23]);A.equal(actual.counts.profiles,203);A.equal(actual.counts.taskPositions,858);A.equal(actual.counts.baselinePassed,858);
 A.equal(actual.counts.semanticApproved,Approved.profiles.length);A.equal(actual.counts.unapproved,203-Approved.profiles.length);
 for(const row of actual.profiles){
  const source=index.rows.find(r=>r.id===row.id);A.equal(row.tasks.length,source.tieredTasks.length,row.id);
  A.equal(row.drawAllowed,false);A.equal(row.approvedPoolMember,Approved.profiles.some(p=>p.id===row.id));
  for(const [i,t] of row.tasks.entries()){
   A.equal(t.type,source.tieredTasks[i].type);A.equal(t.tier,source.tieredTasks[i].tier);A.equal(t.baseline,'PASS_0_7_23');
   if(t.proposal)A.equal(t.proposal.spec.tier,t.tier);
   for(const q of [t.qualification,t.diagnostic?.qualification].filter(Boolean))if(q.samples)A.deepEqual(q.samples.map(x=>x.seed),seeds);
  }
  if(!row.approvedPoolMember)A.throws(()=>Approved.puzzle(row.id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/,row.id);
  if(row.semantic==='USER_APPROVED')A.ok(row.allTasksQualified,row.id);
 }
 const {run,...checkpoint}=actual;A.deepEqual(checkpoint,saved,'generated checkpoint stale: run --write');
 const incremental=build({previous:saved});A.equal(incremental.run.processed,0);A.equal(incremental.run.reused,203);
 const stale=structuredClone(saved);stale.profiles.find(r=>r.id==='feuerball').fingerprint='old';
 const next=build({previous:stale,onlyId:'feuerball'});A.equal(next.run.processed,1);A.equal(next.run.reused,202);
 console.log('Nexus profiles: '+JSON.stringify(actual.counts));
});
test('actual native registry values, mechanics families and missing routes are preserved, not inferred from names',()=>{
 const {rows}=project(),get=id=>rows.find(r=>r.id===id);
 A.deepEqual(get('funke').mechanics[0].definition.dc,[2,6]);A.equal(get('funke').family,get('feuerball').family);
 A.notEqual(get('kraftstoss').family,get('kraftzug').family);
 A.deepEqual(get('005').canonical.requirements,[['verwirrung',3]]);A.equal(get('005').mechanics[0].family,'impulse');
 A.ok(get('pair:002:ERK-02').mechanics.some(x=>x.family==='signal'));A.ok(get('pair:002:ERK-02').nativeQuote);
 A.ok(get('G-034').blockers.includes('MISSING_NATIVE_EVIDENCE'));
});

test('airflow derives investigation from original wind-damage mechanics; other profiles unaffected',()=>{
 const rows=project().rows,get=id=>rows.find(r=>r.id===id),saved=load();
 for(const [id,count,tiers] of [['klingensturm',3,[1,2,2]],['sturmruf',4,[2,3,3,3]]]){
  const row=get(id),actual=saved.profiles.find(r=>r.id===id);
  A.equal(row.mechanics[0].definition.el,'wind');A.equal(row.mechanics[0].definition.k,'dmg');
  A.equal(actual.theme,'mechanica-airflow');A.equal(actual.taskCount,count);A.deepEqual(actual.tasks.map(t=>t.tier),tiers);
  A.ok(actual.allTasksQualified);A.equal(actual.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(actual.drawAllowed,false);
  A.ok(actual.lessons.includes('THE-007'));if(!actual.approvedPoolMember)A.equal(actual.tasks.every(t=>t.proposal.scope==='FOUNDATION_OR_ANALOGY'),true);
  A.ok(actual.tasks.every(t=>t.proposal.spec.chain.every(x=>x.startsWith('MEC'))));
  A.equal(familySignature(row)[0],'mechanica-airflow');
  // Same effect data but different display name does not select a different family.
  const alias=structuredClone(row);alias.mechanics[0].definition.n='renamed';
  A.deepEqual(familySignature(alias),familySignature(row));
  const other=structuredClone(row);other.mechanics[0].definition.el='frost';
  A.equal(familySignature(other)[0],null);A.notEqual(fingerprint(other),fingerprint(row));
 }
 A.equal(familySignature(get('dampfstoss'))[0],'thermal-phase-cycle');
 A.equal(familySignature(get('kraftstoss'))[0],'mechanica-dynamics');
});

test('approved Electrica context retains exactly nine conditional links, old contexts unchanged, and lightning profiles retain the approved context and catalogue gate',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),ctx=C.electricaContext,saved=load();
 A.deepEqual(C.aspectsFor(ctx).slice(64).map(a=>[a.id,a.name]),[['ELE9','Feldmarke'],['ELE10','Fasssiegel'],['ELE11','Abklingmaß']]);
 A.equal(C.aspectsFor(C.loadContext).length,72);A.equal(C.aspectsFor(C.dynamicsContext).length,69);
 const links=[['ELE1','ELE9',true],['ELE9','MEC3',true],['ELE10','ELE1',false],['ELE3','ELE1',true],['ELE10','ELE11',false],['ELE4','ELE11',false],['ELE11','ELE3',true],['ELE3','ELE2',true],['ELE2','ELE1',true]];
 A.equal(C.relationsFor(ctx).length,9);
 for(const [a,b,causal] of links){A.equal(N.link(a,b,false,ctx),true);A.equal(N.link(a,b,true,ctx),causal);if([a,b].some(x=>['ELE9','ELE10','ELE11'].includes(x)))A.equal(N.link(a,b,false),false);}
 for(const [id,count,tiers] of [['funkenkugel',3,[1,2,2]],['hexblitz',4,[2,3,3,3]]]){
  const row=saved.profiles.find(r=>r.id===id);A.ok(row.allTasksQualified);A.equal(row.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(row.taskCount,count);A.deepEqual(row.tasks.map(t=>t.tier),tiers);
  for(const t of row.tasks)for(const seed of seeds){const b=require('./nexus-profile-puzzle.cjs').instantiate(t.proposal.spec,seed);A.equal(b.context,ctx);A.ok(N.solve(b).solutions.length);}
 }
});

test('thermal and electrical family templates extend to matching classic fusion effects without changing the source registry',()=>{
 const {rows}=project(),saved=load();
 for(const [id,roles,theme,tiers] of [['feuersturm',['feuer','wind'],'thermal-heat',[2,3,3,3]],['gewitter',['blitz','wind'],'electrica-field-discharge',[2,3,3,3]]]){
  const source=rows.find(r=>r.id===id),p=saved.profiles.find(r=>r.id===id);
  A.equal(source.kind,'classic');A.deepEqual(source.roles,roles);A.equal(p.theme,theme);
  A.equal(p.taskCount,4);A.deepEqual(p.tasks.map(t=>t.tier),tiers);A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.ok(p.lessons.includes('ARC-012'));
  A.equal(p.tasks.every(t=>t.qualification.status==='MODEL_AND_PLANNER_PASS'),true);
 }
});

test('material and mixture families use only original native components and existing curricula',()=>{
 const rows=project().rows,saved=load();
 for(const [id,kind,theme,tiers,lesson] of [['lavastrom','classic','thermica-material-phase',[2,3,3,3],'THE-002'],['giftnebel','classic','alchemica-mixture-dispersion',[1,2,2],'ALC-006'],['steinhaut','core','materia-structure-shield',[1,2,2],'MAT-003'],['dornen','core','vitalis-plant-transport',[2,3,3,3],'VIT-003'],['blutdornen','classic','vitalis-plant-transport',[1,2,2],'VIT-003']]){
  const source=rows.find(r=>r.id===id),p=saved.profiles.find(r=>r.id===id);
  A.equal(source.kind,kind);A.equal(p.theme,theme);A.deepEqual(p.tasks.map(t=>t.tier),tiers);
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.ok(p.lessons.includes(lesson));
 }
});
test('recognition and observation families use the original public core routes and retain every task tier',()=>{
 const rows=project().rows,saved=load();
 for(const [id,theme,tiers,lesson] of [['ERK-01','insight-spectrum-analysis',[1,2,2],'ALC-016'],['ERK-02','insight-field-sensor',[2,3,3,3],'ELE-010'],['ERK-03','insight-tracking',[2,3,3,3],'OPT-009'],['jaegermal','optica-observation',[1,2,2],'OPT-002'],['008','optica-observation',[2,3,3,3],'OPT-008']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.kind,'core');A.equal(p.theme,theme);A.deepEqual(p.tasks.map(t=>t.tier),tiers);
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.ok(p.lessons.includes(lesson));
 }
 A.equal(saved.profiles.find(x=>x.id==='trugbild').allTasksQualified,false);
 A.equal(saved.profiles.find(x=>x.id==='006').nativeStatus,'SECRET_NATIVE_TEACHER_RESTRICTED');
});
