'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const {generateThemedCausalChain:gen,checkThemedCausalChain:check}=require('./nexus-themed-causal-review.cjs');
const paths=[undefined,...C.contexts].flatMap(context=>{const graph=C.relationsFor(context);return graph.filter(e=>e.causal).flatMap(e=>graph.filter(f=>f.causal&&f.from===e.to&&f.to!==e.from).map(f=>({chain:[e.from,e.to,f.to],...(context?{context}:{})})));});
test('all existing two-edge directed causal chains remain solvable with legal incorrect answers',()=>{
 A.ok(paths.length>=4);
 let count=0;
 for(const {chain,context} of paths)for(const tier of [2,3,4,5])for(const seed of [0,1,2,7,9,23,0xffffffff]){
  const spec={tier,seed,chain,...(context?{context}:{})},p=gen(spec),k=Object.keys(p.slots)[0],s=N.solve(p);
  A.equal(p.context,context);A.equal(p.fixed[p.sources[0]].aspect,chain[0]);A.equal(p.fixed[p.targets[0]].aspect,chain[2]);
  A.ok(s.solutions.length&&s.solutions.every(a=>check(spec,a).ok));
  A.equal(check(spec,{[k]:chain[1]}).ok,true);
  A.ok(p.slots[k].allowed.filter(a=>a!==chain[1]).every(a=>{const r=check(spec,{[k]:a});return r.valid&&!r.ok;}));
  A.deepEqual(gen(spec),p);count++;
 }
 console.log('qualified review instances:',count);
});
test('rejects invalid IDs, repeats, non-causal or reversed edges and invalid tier/seed',()=>{
 for(const chain of [['ELE1','ELE2','ELE3'],['THE3','THE2','THE1'],['ELE4','ELE5','ELE4'],['unknown','ELE5','ELE6']])
  A.throws(()=>gen({tier:2,seed:1,chain}),/NEXUS_THEME/);
 const chain=['ELE4','ELE5','ELE6'];
 for(const [tier,seed] of [[1,1],[6,1],[2,-1],[2,1.5]])A.throws(()=>gen({tier,seed,chain}),/NEXUS_/);
});
test('electrical chain review uses existing ELE relations, not a generic heat/spectrum puzzle',()=>{
 const spec={tier:2,seed:9,chain:['ELE4','ELE5','ELE6']},generic=N.generate(6,2,9),p=gen(spec);
 A.equal(p.fixed[p.sources[0]].aspect,'ELE4');A.equal(p.fixed[p.targets[0]].aspect,'ELE6');
 A.ok(p.slots[Object.keys(p.slots)[0]].allowed.every(id=>id.startsWith('ELE')));
 // The original generic type is unaffected.
 A.deepEqual(N.generate(6,2,9),generic);
 A.deepEqual(p.theme,{kind:'review-causal-chain-v1'});
});

test('legacy identifiers do not silently acquire contextual electrical meaning',()=>{
 const chain=['ELE3','ELE2','ELE1'];
 A.throws(()=>gen({tier:2,seed:0,chain}),/NEXUS_THEME_CAUSAL/);
 const context=C.electricaContext,p=gen({tier:2,seed:0,chain,context});
 A.equal(p.context,context);A.ok(N.solve(p).solutions.length);
 A.throws(()=>gen({tier:2,seed:0,chain,context:'invented'}),/NEXUS_THEME_CONTEXT/);
 A.throws(()=>gen({tier:2,seed:0,chain:['ELE1','ELE9','MEC3'],context:C.dynamicsContext}),/NEXUS_THEME_CONTEXT/);
});
