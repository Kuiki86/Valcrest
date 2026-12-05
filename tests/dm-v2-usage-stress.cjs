'use strict';
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {create,groupRows,csvRows}=require('../data/dm-v2-usage.js');
const {createPrices,summarize}=require('../data/dm-v2-usage-cost.js');
const start=performance.now();
const memory=new Map(),storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
const prices=createPrices(storage);
const providers=['openai','claude','gemini','groq','openrouter'];
for(let i=0;i<200;i++)assert.equal(prices.set(providers[i%5],'stress-'+i,{input:2,output:10}),true);
assert.equal(prices.set('openai','overflow',{input:1,output:1}),false);
assert.equal(prices.set('openai','stress-0',{input:2,output:10}),true);
let u=create({storage}),expected={attempts:0,measured:0,unknown:0,input:0,output:0,total:0};
const history=[];
for(let i=0;i<10000;i++){
 if(i%3===0)u.beginTurn();
 const model='stress-'+i%200,provider=providers[i%5],kind=provider==='claude'?'claude':provider==='gemini'?'gem':'chat';
 const failed=i%11===0,missing=i%13===0,input=4000+i%2000,output=100+i%300,cacheRead=1000,cacheWrite=kind==='claude'?100:0,reasoning=kind==='gem'?20:0;
 const usage=missing?{}:{input,output,cacheRead,cacheWrite,reasoning};
 const row={turn:u.current(),model,provider,kind,status:failed?'error':'ok',usage,chars:18000};
 u.record(row);
 expected.attempts++;
 if(missing)expected.unknown++;else{
  expected.measured++;
  expected.input+=input+(kind==='claude'?1100:0);
  expected.output+=output+reasoning;
  expected.total+=input+(kind==='claude'?1100:0)+output+reasoning;
 }
 if(i%1000===999){
  const before=u.summary();
  u=create({storage});
  assert.deepEqual(u.summary(),before);
  assert.deepEqual(u.summary().lifetime,expected);
  assert.equal(u.summary().rows.length,500);
 }
}
const s=u.summary(),g=groupRows(s.rows);
assert.equal(s.rows.length,500);
assert.equal(g.length,200);
assert.deepEqual(s.lifetime,expected);
assert.equal(g.reduce((a,r)=>a+r.attempts,0),500);
assert.equal(g.reduce((a,r)=>a+r.total,0),s.total);
const cost=summarize(s.rows,createPrices(storage));
assert.equal(cost.priced,s.measured);
assert.equal(cost.unknown,s.unknown);
assert(Math.abs(cost.total-(s.input*2+s.output*10)/1e6)<1e-8);
const csv=csvRows(s.rows);
assert.equal(csv.trimEnd().split('\r\n').length,501);
const snapshot=memory.get('valcrest.dmV2.usage.v1');
const priceSnapshot=memory.get('valcrest.dmV2.prices.v1');
storage.setItem('valcrest-dm','test-key');
u.reset();
assert.equal(u.summary().lifetime.attempts,0);
assert.equal(memory.get('valcrest.dmV2.prices.v1'),priceSnapshot);
assert.equal(storage.getItem('valcrest-dm'),'test-key');
assert.equal(create({storage}).summary().rows.length,0);
console.log(JSON.stringify({test:'usage-stress',attempts:expected.attempts,measured:expected.measured,unknown:expected.unknown,input:expected.input,output:expected.output,total:expected.total,retained:s.rows.length,modelGroups:g.length,priced:cost.priced,unpriced:cost.unknown,snapshotBytes:Buffer.byteLength(snapshot),csvBytes:Buffer.byteLength(csv),elapsedMs:Math.round(performance.now()-start)}));
