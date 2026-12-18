'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const {generateThemedTopology:gen,checkThemedTopology:check}=require('./nexus-themed-topology-review.cjs');
const ids=C.aspects.map(x=>x.id);
const cycles=ids.flatMap(a=>ids.filter(b=>a!==b&&N.link(a,b)).flatMap(b=>ids.filter(c=>c!==a&&c!==b&&N.link(b,c)&&N.link(c,a)).map(c=>[a,b,c])));
const joins=ids.flatMap(c=>{const incoming=ids.filter(a=>a!==c&&N.link(a,c));return incoming.flatMap((a,i)=>incoming.slice(i+1).map(b=>[a,b,c]));});
const anchors=[['ARC7','ARC8','ARC6'],['ELE3','ELE4','ELE5']];
function witness(p,aspects){
 return p.type===3?{[Object.keys(p.slots)[0]]:aspects[1]}:
 p.type===7?{[p.targets[0]]:aspects[1],[p.targets[1]]:aspects[2]}:{[p.targets[0]]:aspects[2]};
}
for(const [type,sets] of [[3,anchors],[7,cycles],[8,joins]])test('type '+type+': every review topology, all tiers and seeded legal wrong alternatives',()=>{
 A.ok(sets.length>0);let count=0;
 for(const aspects of sets)for(const tier of [2,3,4,5])for(const seed of [0,1,7,23,0xffffffff]){
  const spec={type,tier,seed,aspects},generic=N.generate(type,tier,seed),p=gen(spec),a=witness(p,aspects);
  A.equal(check(spec,a).ok,true);A.ok(N.solve(p).solutions.every(x=>check(spec,x).ok));
  A.deepEqual(gen(spec),p);A.deepEqual(N.generate(type,tier,seed),generic);
  A.deepEqual(Object.keys(p.theme),['kind']);
  for(const [k,v] of Object.entries(a))A.ok(p.slots[k].allowed.some(x=>x!==v&&check(spec,{...a,[k]:x}).valid&&!check(spec,{...a,[k]:x}).ok));
  if(type===7)A.equal(p.cycle,true);
  if(type===8)A.equal(p.sources.length,2);
  count++;
 }
 console.log('type',type,'specs',sets.length,'instances',count);
});
test('rejects invented, reversed, repeated and non-reviewed stabilizing relations',()=>{
 for(const [type,aspects] of [[3,['THE1','THE2','THE3']],[3,['ARC6','ARC8','ARC7']],[7,['THE6','THE8','THE7']],[7,['VIT2','VIT3','VIT4']],[8,['ELE1','ELE8','ELE5']],[8,['ELE3','ELE3','ELE5']],[8,['ELE3','unknown','ELE5']],[6,['ELE4','ELE5','ELE6']]])A.throws(()=>gen({type,aspects,tier:2,seed:1}),/NEXUS_/);
 A.throws(()=>gen({type:3,aspects:anchors[0],tier:1,seed:1}),/NEXUS_/);
 A.throws(()=>gen({type:3,aspects:anchors[0],tier:2,seed:-1}),/NEXUS_/);
});
test('current limitation and relation cycle are not claimed as new physical effects',()=>{
 const p=gen({type:3,tier:2,seed:7,aspects:['ELE3','ELE4','ELE5']});
 A.equal(p.fixed[p.sources[0]].aspect,'ELE3');A.equal(p.fixed[p.targets[0]].aspect,'ELE5');
 const r=gen({type:7,tier:2,seed:8,aspects:['ARC6','ARC7','ARC8']});
 A.equal(r.fixed[r.sources[0]].aspect,'ARC6');A.equal(r.cycle,true);
});
