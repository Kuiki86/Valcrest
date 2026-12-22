'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const {buildReview,requirements,sufficient,chooseNonDuplicate}=require('./nexus-themed-alternative-review.cjs');
const {allAspects}=require('./nexus-themed-candidate-audit.cjs'),{generateThemedReview:gen}=require('./nexus-themed-review.cjs');
const r=buildReview(),entries=new Map(R.entries.map(e=>[e.id,e])),discs=new Map(C.aspects.map(a=>[a.id,a.discipline]));
test('all 297 gaps receive a traceable review outcome without mutating existing requirements',()=>{
 A.equal(r.positions,297);A.equal(Object.values(r.stats).reduce((a,b)=>a+b,0),297);
 A.equal(r.status,'REVIEW_ONLY_NOT_RUNTIME');
 for(const x of r.rows){const e=entries.get(x.effectId),original=e.tasks[x.position-1];A.equal(x.type,original.type);A.equal(x.tier,original.tier);A.equal(e.count,e.tasks.length);}
});
test('equivalent proposals preserve tier, geometry lower bounds, budget and route choices; no duplicate types',()=>{
 const picked=r.rows.filter(x=>x.equivalent),groups=new Map();
 for(const x of picked){const e=entries.get(x.effectId),spec=x.equivalent.spec;
  A.equal(spec.tier,x.tier);A.notEqual(C.types[spec.type],x.type);
  A.ok(allAspects(spec).every(id=>x.disciplines.includes(discs.get(id))));
  for(const seed of [0,7,23]){const p=gen({...spec,seed}),s=N.solve(p);A.ok(sufficient({placements:s.minimum,targets:p.targets.length,required:p.requireSlots.length,optimal:p.optimal===true,advanced:p.advanced===true,routeChoice:new Set(s.solutions.map(a=>Object.keys(a).sort().join(';'))).size>1},requirements(C.types.indexOf(x.type),x.tier)));}
  if(!groups.has(x.effectId))groups.set(x.effectId,[]);groups.get(x.effectId).push(x.equivalent.type);
  const open=new Set(r.rows.filter(y=>y.effectId===x.effectId).map(y=>y.position));A.ok(!e.tasks.some((t,i)=>!open.has(i+1)&&t.type===x.equivalent.type));
 }
 for(const values of groups.values())A.equal(new Set(values).size,values.length);
 const s=chooseNonDuplicate([{position:1,sameTier:[{type:'A'},{type:'B'}]},{position:2,sameTier:[{type:'A'}]}],[]);A.equal(s.length,2);
});
test('expansion lane retains type/tier and adds only one related discipline with original majority',()=>{
 for(const x of r.rows)for(const e of x.expansions){const a=[...new Set(allAspects(e.spec))],fields=a.map(id=>discs.get(id));A.equal(e.spec.tier,x.tier);A.equal(C.types[e.spec.type],x.type);A.ok(fields.filter(d=>x.disciplines.includes(d)).length*2>=a.length);A.ok(fields.includes(e.addedDiscipline));A.ok(fields.every(d=>x.disciplines.includes(d)||d===e.addedDiscipline));A.ok(!x.disciplines.includes(e.addedDiscipline));}
});
