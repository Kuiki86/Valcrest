'use strict';
// Bounded diagnostic, not target qualification. Lesson-prefix overlap is only
// a coarse warning; it cannot establish spell strength, causality or approval.
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const A=require('node:assert/strict');
const ids=new Map(C.aspects.map(a=>[a.id,a.discipline]));
const entries=R.entries.filter(x=>['core','classic','fusion'].includes(x.kind));
const tasks=entries.flatMap(e=>e.tasks.map(t=>({id:e.id,...t,disciplines:[...new Set(e.lessons.map(id=>id.split('-')[0]))]})));
const pairs=new Map();
for(const t of tasks){const type=C.types.indexOf(t.type);A.ok(type>=0&&t.tier>=N.minTiers[type]&&t.tier<=5);const key=type+':'+t.tier;if(!pairs.has(key))pairs.set(key,{type,tier:t.tier});}
const seeds=Array.from({length:16},(_,i)=>i);
for(const value of pairs.values()){
 value.samples=seeds.map(seed=>{
  const p=N.generate(value.type,value.tier,seed),s=N.solve(p);
  A.ok(s.solutions.length>0&&s.solutions.every(a=>N.evaluate(p,a).ok),'solver mismatch');
  const witness=s.solutions[0],solved={...Object.fromEntries(Object.entries(p.fixed).map(([k,v])=>[k,v.aspect])),...witness};
  // A real legal alternative at an occupied slot; mere blank board isn't counted.
  const wrongSwap=Object.entries(witness).some(([k,v])=>p.slots[k].allowed.some(a=>a!==v&&!N.evaluate(p,{...witness,[k]:a}).ok));
  return {disciplines:[...new Set(Object.values(solved).map(a=>{A.ok(ids.has(a));return ids.get(a);}))].sort(),wrongSwap};
 });
}
const result={profiles:entries.length,taskPositions:tasks.length,typeTierPairs:pairs.size,seedsPerPair:seeds.length,generatedSamples:pairs.size*seeds.length,legalIncorrectSwapSamples:0,withoutSampleDisciplineOverlap:[],byType:{}};
for(const x of pairs.values())result.legalIncorrectSwapSamples+=x.samples.filter(s=>s.wrongSwap).length;
for(const t of tasks){const pair=pairs.get(C.types.indexOf(t.type)+':'+t.tier),possible=pair.samples.filter(s=>s.disciplines.some(d=>t.disciplines.includes(d)));
 const stat=result.byType[t.type]??={positions:0,noSampleOverlap:0,allSamplesOverlap:0};
 stat.positions++;
 if(!possible.length){stat.noSampleOverlap++;result.withoutSampleDisciplineOverlap.push({id:t.id,type:t.type,tier:t.tier,lessonDisciplines:t.disciplines,sampledDisciplines:[...new Set(pair.samples.flatMap(s=>s.disciplines))].sort()});}
 if(possible.length===pair.samples.length)stat.allSamplesOverlap++;
}
console.log(JSON.stringify(result,null,2));
