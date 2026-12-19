'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const D=require('../mechanica/dynamics'),M=require('../mechanica/model');
const base=require('../../../spellcraft/ports/arcane-structured-research');
const {createDynamicsResearch}=require('../../../spellcraft/ports/mechanica-dynamics-research');
const arc=require('../arcana/model'),labs=require('../labs/core'),curriculum=require('../curriculum');
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require('../labs/'+n);
test('MEC-009 four station datasets: independent physics, deterministic generation, legal wrong choices and old revision',()=>{
 const seen=new Set(),seeds=[0,7,23,...Array.from({length:256},(_,i)=>i)];
 for(const seed of seeds){
  const p=M.generate('MEC-009',seed,false,D.revision);
  A.deepEqual(p,M.generate('MEC-009',seed,false,D.revision));const a=M.solve(p)[0],r=M.check(p,a);A.ok(r.valid&&r.ok);
  A.ok(!M.check(p,M.initial(p)).ok);
  for(const [id,d] of Object.entries(p.data))seen.add(id+':'+d.index);
  for(const [key,,values] of M.fields(p)){const wrong={...a,[key]:values.find(v=>v!==a[key])};A.equal(M.check(p,wrong).ok,false,key);}
  const {inertia:i,acceleration:b,reaction:c,collision:e}=p.data;
  A.equal(a.inertiaForce+i.force,0);A.equal(a.inertiaDrift,i.velocity);
  A.equal(b.velocity+a.driveForce/b.mass*b.time,b.target);
  A.equal(c.force+a.reactionForce,0);A.equal(c.force*c.time+c.massB*a.recoil,0);
  A.equal(e.m1*e.u1+e.m2*e.u2,(e.m1+e.m2)*a.coupledSpeed);
  A.equal(e.m1*e.u1+e.m2*e.u2,e.m1*a.elasticV1+e.m2*a.elasticV2);
  A.equal(e.m1*e.u1**2+e.m2*e.u2**2,e.m1*a.elasticV1**2+e.m2*a.elasticV2**2);
  A.equal(a.elasticV2-a.elasticV1,e.u1-e.u2);
  A.ok(r.measurement.collision.Ec<=r.measurement.collision.E);
  const old=M.generate('MEC-009',seed,false);A.equal(old.revision,M.revision);A.equal(M.fields(old).length,3);A.ok(M.check(old,M.solve(old)[0]).ok);
 }
 A.equal(seen.size,Object.values(D.bank).reduce((n,rows)=>n+rows.length,0));
 console.log('Mechanica: '+seen.size+' datasets, '+seeds.length+' seed scenarios, four stations and legacy checked');
});
test('existing structured adapter: only MEC-009 changes, legacy descriptor remains valid and cannot downgrade new attempt',()=>{
 const tasks=curriculum.map(r=>({id:r.id,disciplineId:r.id.slice(0,3),relatedEffectIds:r.id==='MEC-009'?['kraftstoss','005']:[]}));
 const config={sourceCommit:'8187d369fb033b9bbe06f6e5c77f4600357364e5',design:{revision:'fixture-design',tasks},catalogRevision:'fixture-catalog',models:[arc,M,labs],lessons:id=>({taskId:id,name:id,exercise:'Original lesson'})};
 const original=base.createStructuredResearch(config),extended=createDynamicsResearch(config);
 A.deepEqual(extended.list().filter(t=>t.taskId!=='MEC-009'),original.list().filter(t=>t.taskId!=='MEC-009'));
 A.deepEqual(extended.virtualTaskIds(),original.virtualTaskIds());
 const id='MEC-009',binding={actorId:'hero',runId:'run',epoch:0,discoveryId:'discovery',discoveryRevision:1,catalogRevision:config.catalogRevision,researchCatalogRevision:'research',planId:'plan',assignmentId:'assignment',taskId:id,learningGoal:id+'-goal',effectId:'kraftstoss',researchRevision:1};
 for(const seed of [0,7,23]){
  const old=original.descriptor(binding,seed),current=extended.descriptor(binding,seed);
  A.equal(old.modelRevision,M.revision);A.equal(current.modelRevision,D.revision);A.equal(current.controls.length,8);
  const a=M.solve(M.generate(id,seed,false,D.revision))[0],legacy=M.solve(M.generate(id,seed,false))[0];
  A.deepEqual(extended.check(JSON.parse(JSON.stringify(old)),binding,legacy),{valid:true,success:true});
  A.deepEqual(extended.check(JSON.parse(JSON.stringify(current)),binding,a),{valid:true,success:true});
  A.equal(extended.check(current,binding,legacy).success,false);
  A.throws(()=>extended.check({...current,modelRevision:old.modelRevision},binding,legacy),/ATTEMPT_STALE/);
  const prompt=extended.publicPrompt(current,binding);
  A.match(prompt.description,/Trägheitsbahn.*Beschleunigungsprüfstand.*Rückstoßkammer.*Sphärische Stoßbahn/);
 }
});
test('active historical installation stays available; completed awards and new attempts use current installation',()=>{
 const {selectNativeResearchHost}=require('../../../spellcraft/ports/mechanica-dynamics-research');
 const legacy={enabled:true,catalog:()=>({revision:'old'})},current={enabled:true,catalog:()=>({revision:'new'})};
 const select=save=>selectNativeResearchHost(save,()=>legacy,()=>current);
 A.equal(select({}),current);
 const save={spellcraft:{workshop:{attempts:{a:{status:'open',researchCatalogRevision:'old'}}}}};
 A.equal(select(save),legacy);
 save.spellcraft.workshop.attempts.a.status='completed';A.equal(select(save),current);
 save.discovery={records:[{stage:'researching',researchAssignment:{assignment:{researchCatalogRevision:'old'}}}]};
 A.equal(select(save),legacy);
 save.discovery.records[0].stage='complete';A.equal(select(save),current);
 save.spellcraft.workshop.attempts.b={status:'open',researchCatalogRevision:'new'};A.equal(select(save),current);
});
