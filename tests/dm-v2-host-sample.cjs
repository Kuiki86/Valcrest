'use strict';
// Actual dmSample and JSON parser, with simulated model responses.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=require('./helpers/game-source.cjs').html();
function slice(start,end){const a=html.indexOf(start),b=html.indexOf(end,a);assert(a>=0&&b>a);return html.slice(a,b)}
const DRR=require('../data/dm-v2-drr.js'),Usage=require('../data/dm-v2-usage.js');
let queue=[],requests=[],waits=[],sessions=[],enabled=false,v22=false,v40=false;
const memory=Array.from({length:40},(_,i)=>'Memory '+i);
const sandbox={setTimeout,clearTimeout,S:{memory,day:1,kanon:[]},STY:()=>({conseq:[]}),ValcrestPromptV22:{compose(p,ctx,on){assert.equal(on,true);assert.equal(ctx.due.length,0);return {prompt:p+' V22'}}},dmUsage:Usage.create({storage:null}),ValcrestDRR:{create(records){const session=DRR.create(records);sessions.push(session);return session}},localStorage:{getItem:k=>((k==='valcrest.dmV2.drr'&&enabled)||(k==='valcrest.dmV22.prompt'&&v22)||(k==='valcrest.dmV40.prompt'&&v40))?'1':null},buildPrompt:()=> 'TEST JSON',dmTier:(a,p,t)=>t?'default':'quick',liveUpdate(){},sleepMs:async n=>waits.push(n),getSample:async()=>async(p,o)=>{requests.push({p,o});assert(queue.length,'Unexpected model request');const next=queue.shift();if(typeof next==='object'&&next.code)throw next;return {text:next}}};
vm.createContext(sandbox);
vm.runInContext(slice('function extractNarr(','function heroSheet()')+'\n'+slice('async function dmSample(','/* ============ Erzähler-Modell'),sandbox);
function setup(items,drr=false){queue=items.slice();requests=[];waits=[];sessions=[];enabled=drr}
const run=()=>sandbox.dmSample({kind:'work'},{text:''});
const ok='{"narration":"Die Werkstatt ist offen.","options":[]}';
(async()=>{
 setup(['invalid','invalid',ok]);
 assert.equal((await run()).j.narration,'Die Werkstatt ist offen.');
 assert.equal(requests.length,3);assert.deepEqual(waits,[2000,4000]);
 assert.equal(requests[0].o.usageTurn,requests[2].o.usageTurn);
 assert.equal(requests[0].o.requestBudget.remaining,9);
 assert.equal(requests[0].o.requestBudget,requests[2].o.requestBudget);
 assert.deepEqual(requests.map(r=>r.o.modelTier),['quick','default','default']);
 setup([{code:'rate_limited'},ok]);
 await run();assert.deepEqual(waits,[6000]);
 for(const code of ['not_granted','forbidden','permission_denied','auth','billing','model','request_budget']){
  setup([{code}]);await assert.rejects(run(),e=>e.code===code);assert.equal(requests.length,1);
 }
 setup(['invalid','invalid','invalid']);
 await assert.rejects(run(),e=>e.code==='parse');assert.equal(requests.length,3);
 setup(['{"drr":["mem0"]}','{"drr":["mem1"]}',ok],true);
 await run();assert.equal(requests.length,3);
 assert(requests[0].p.includes('mem19'));assert(!requests[0].p.includes('mem20'));
 assert(requests[1].p.includes('Memory 10'));assert(requests[2].p.includes('Memory 11'));
 assert(!requests[2].p.includes('OPTIONALE RÜCKFRAGE'));
 assert(!requests[2].p.includes('Memory 30'));assert(sessions[0].summary().closed);
 setup(['{"drr":["mem999"]}','{"drr":["mem999"]}',ok],true);
 await run();assert(requests[2].p.includes('unavailable'));assert.equal(sessions[0].summary().count,0);
 setup(['{"drr":["mem0"]}',ok],false);
 await run();assert.equal(sessions.length,0);assert(!requests[0].p.includes('OPTIONALE RÜCKFRAGE'));
 v22=true;setup([ok]);await run();assert.equal(requests[0].p,'TEST JSON V22');
 // Since 08.12.2026 V2.2 is always on (pure wording compression); the old flag no longer switches it off.
 v22=false;setup([ok]);await run();assert.equal(requests[0].p,'TEST JSON V22');
 // Exercise the real browser modules (UMD globals), not only the compose spy.
 const realBase='TEST JSON\n1 Silber = 50 Kupfer, 1 Gold = 10 Silber = 500 Kupfer, 1 Krone (Platinmünze mit königlichem Wappen) = 125 Gold.';
 sandbox.buildPrompt=()=>realBase;
 vm.runInContext(fs.readFileSync('data/dm-v22-prompt.js','utf8'),sandbox);
 v22=true;setup([ok]);await run();
 const optimized=requests[0].p;
 v22=false;setup([ok]);await run();assert.equal(requests[0].p,optimized,'flag off: still optimized');
 assert.notEqual(optimized,realBase);
 assert(optimized.includes('1 Silber=50 Kupfer; 1 Gold=10 Silber=500 Kupfer; 1 Krone (Platin, Königswappen)=125 Gold.'));
 assert(optimized.startsWith('TEST JSON'));
 setup(['{"drr":["mem0"]}',ok],true);await run();
 assert(requests[0].p.startsWith(optimized));assert(requests[1].p.includes('Memory 10'));
 v22=false;setup([ok]);await run();assert.equal(requests[0].p,optimized);
 v22=true;vm.runInContext('globalThis.ValcrestPromptV22 = undefined',sandbox);assert.equal(vm.runInContext('typeof globalThis.ValcrestPromptV22',sandbox),'undefined');setup([ok]);await run();assert.equal(requests[0].p,realBase);
 // V4.0 runtime selection and rollback using actual browser modules.
 vm.runInContext(fs.readFileSync('data/dm-v22-prompt.js','utf8'),sandbox);
 vm.runInContext(fs.readFileSync('data/dm-v40-prompt.js','utf8'),sandbox);
 const fixture='ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.\nquest: {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} | {"update":{"id":"","note":""}} | {"done":"id"}.';
 sandbox.buildPrompt=()=>fixture;
 v22=false;v40=false;setup([ok]);await run();assert.equal(requests[0].p,fixture);
 v40=true;setup([ok]);await run();const v4=requests[0].p;assert(v4.includes('quest: add:{id,title,goal,giver,reward}'));assert.notEqual(v4,fixture);
 setup(['invalid',ok]);await run();assert.equal(requests[0].p,v4);assert.equal(requests[1].p,v4);
 v40=false;setup([ok]);await run();assert.equal(requests[0].p,fixture);
 v40=true;vm.runInContext('globalThis.ValcrestPromptV40=undefined',sandbox);setup([ok]);await run();assert.equal(requests[0].p,fixture);
 v40=false;
 console.log('Host DM sample: retry ceiling, backoff, terminal errors, shared usage group and bounded DRR passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
