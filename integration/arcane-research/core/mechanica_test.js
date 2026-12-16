'use strict';
const assert=require('node:assert/strict'),m=require('./mechanica/model'),ref=require('./mechanica/weigh-reference'),L=require('./mechanica/lessons'),T=require('./mechanica/lectures');
const seeds=[...Array.from({length:1024},(_,i)=>i),0xffffffff,0xfffffffe,0x80000000];
const rows=[];
for(const id of m.ids){let n=0,rejected=0,multiple=0,accepted=0,invalid=0;const prompts=new Set(),routes=new Set();assert.equal(L[id].taskId,id);assert.equal(L[id].hints.length,3);assert.equal(T[id].paragraphs.length,3);
 for(const [seed,practice] of [...seeds.map(x=>[x,false]),[17,true]]){const p=m.generate(id,seed,practice);assert.deepEqual(p,m.generate(id,seed,practice));const {seed:_,...prompt}=p;prompts.add(JSON.stringify(prompt));const sol=m.solve(p);assert.ok(sol.length);if(sol.length>1)multiple++;if(id==='MEC-003')for(const s of sol)routes.add(s.route);
 const key=a=>JSON.stringify(a),wanted=new Set(sol.map(key)),seen=new Set();for(const a of m.candidates(p)){const r=m.evaluate(p,a);assert.equal(r.valid,true);assert.equal(r.ok,wanted.has(key(a)),`${id} ${seed} ${key(a)}`);if(r.ok){seen.add(key(a));accepted++;}else rejected++;n++;}
 assert.deepEqual(seen,wanted);assert.ok(m.check(p,sol[0]).ok);assert.throws(()=>m.check({...p,revision:'stale'},sol[0]));for(const bad of [null,{},[],{...sol[0],extra:1},Object.fromEntries(Object.entries(sol[0]).map(([k,v])=>[k,String(v)]))]){assert.equal(m.evaluate(p,bad).valid,false);invalid++;}
 if(id==='MEC-004')for(const a of sol){const v=m.evaluate(p,a).measurement;assert.ok(Math.abs(v.ropeForce*v.ropeTravel-v.work)<1e-8);assert.ok(Math.abs(v.fluidForce*v.fluidTravel-v.work)<1e-8);assert.equal(a.area/p.inputArea*v.fluidForce,p.load);}
 }
 assert.throws(()=>m.generate(id,-1));assert.throws(()=>m.generate(id,4294967296));assert.throws(()=>m.generate(id,1.5));if(id==='MEC-003')assert.equal(routes.size,3);
 rows.push({id,seedCases:seeds.length+1,distinctPrompts:prompts.size,candidates:n,accepted,rejected,multiple,invalid});}
for(let stage=0;stage<3;stage++)assert.deepEqual([1,2,3,4].filter(k=>ref.weigh(stage,k).win),[[4,3,2][stage]]);
console.log(JSON.stringify({status:'PASS',rows},null,2));
