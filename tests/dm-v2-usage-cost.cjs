'use strict';
const assert=require('node:assert/strict');
const {estimate,breakEven}=require('../data/dm-v2-usage-cost.js');
const row={measured:true,input:1000000,output:100000,cacheRead:400000,cacheWrite:100000};
const x=estimate(row,{input:2,output:10,cacheRead:.2,cacheWrite:2.5});
assert(Math.abs(x.total-2.33)<1e-10);
assert.equal(estimate({...row,cacheRead:null},{input:2,output:10,cacheRead:.2}),null);
assert.equal(estimate({...row,cacheRead:2000000},{input:2,output:10}),null);
assert.equal(estimate({...row,measured:false},{input:2,output:10}),null);
assert.equal(estimate(row,{input:-1,output:10}),null);
assert.equal(breakEven({prefix:1024,writeMultiplier:1.25,readMultiplier:.1}),1);
assert.equal(breakEven({prefix:1024,writeMultiplier:2,readMultiplier:.5}),2);
assert.equal(breakEven({prefix:1024,writeMultiplier:1,readMultiplier:1}),null);
assert.equal(breakEven({prefix:0,writeMultiplier:1.25,readMultiplier:.1}),null);
console.log('Local cost estimates and cache break-even checks passed.');


const {parseRates,createPrices,summarize}=require('../data/dm-v2-usage-cost.js');
assert.deepEqual(parseRates({input:'2,5',output:'0',cacheRead:'.25',cacheWrite:''}),{input:2.5,output:0,cacheRead:.25});
for(const input of ['','-1','1e3','0x10','NaN','Infinity','1,2.3',true,{},null]){
 assert.equal(parseRates({input,output:1}),null);
}
const memory=new Map(),storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
const prices=createPrices(storage);
assert.equal(prices.get('openai','test'),null);
assert.equal(prices.set('openai','test',{input:'2',output:'10',cacheRead:'.2',cacheWrite:'2.5'}),true);
assert.equal(prices.set('claude','test',{input:'0',output:'0'}),true);
assert.equal(prices.set('openai','test2',{input:'3',output:'10'}),true);
assert.equal(prices.set('openai','test',{input:'-1',output:'10'}),false);
assert.deepEqual(createPrices(storage).get('openai','test'),{input:2,output:10,cacheRead:.2,cacheWrite:2.5});
assert.equal(createPrices(storage).get('claude','test').input,0);
assert.equal(prices.get('openai','test2').input,3);
const copied=prices.get('openai','test');copied.input=999;
assert.equal(prices.get('openai','test').input,2);
const summary=summarize([{...row,provider:'openai',model:'test'},{...row,provider:'claude',model:'test'},{...row,provider:'unknown',model:'test'},{...row,provider:'openai',model:'test',cacheRead:null}],prices);
assert.equal(summary.priced,2);assert.equal(summary.unknown,2);assert(Math.abs(summary.total-2.33)<1e-10);
const broken=createPrices({getItem:()=>'{broken',setItem:()=>{throw Error('quota')}});
assert.equal(broken.set('openai','test',{input:1,output:2}),false);
assert.equal(broken.get('openai','test'),null);
assert.equal(estimate(row,{input:Number.MAX_VALUE,output:Number.MAX_VALUE}),null);
console.log('Price configuration: decimal validation, model isolation, persistence, partial coverage and failed storage checks passed.');
