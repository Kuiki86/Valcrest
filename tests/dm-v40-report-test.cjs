'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),{report}=require('./dm-v40-report.cjs');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const tasks=Array.from({length:39},(_,i)=>[1,2].map(n=>({id:i.toString(16).padStart(16,'0')+'-'+n,prompt:'fixture '+i+' '+n,modelTier:'default'}))).flat();
const raw=tasks.map(t=>JSON.stringify(t)).join('\n');
const key=tasks.map((t,i)=>({id:t.id,scenario:'s'+Math.floor(i/2),variant:i%2?'candidate':'baseline',promptSha256:hash(t.prompt)}));
// Same model label at two providers must remain separate.
const rows=['a','b'].flatMap(provider=>tasks.map((t,i)=>({id:t.id,provider,model:'same',max:4096,response:'answer '+provider+' '+i,usage:{input:i%2?70:100,total:i%2?90:120}})));
const scores=rows.map(r=>({id:r.id,provider:r.provider,model:r.model,responseSha256:hash(r.response),critical:false,canon:3,mechanics:3,options:3,narration:3,consequences:3}));
let good=report(raw,key,rows,scores);assert(good.reviewReady);assert(!good.productionEligible);assert.equal(good.models.length,2);
const bad=scores.map((s,i)=>i===1?{...s,critical:true}:s);
assert.equal(report(raw,key,rows,bad).models[0].recommendation,'retain_baseline_quality');
assert(!report(raw,key,rows,bad).reviewReady);
assert.equal(report(raw,key,rows.map((r,i)=>i===0?{...r,usage:{input:100}}:r),scores).models[0].recommendation,'insufficient_usage');
assert.equal(report(raw,key,rows.map((r,i)=>i%2?{...r,usage:{input:100,total:120}}:r),scores).models[0].recommendation,'retain_baseline_efficiency');
assert(!report(raw,key,rows,scores.slice(1)).reviewReady);
assert.throws(()=>report(raw,key,rows,scores.map((s,i)=>i?s:{...s,responseSha256:'bad'})));
assert.throws(()=>report(raw,key,rows,scores.map((s,i)=>i?s:{...s,provider:'unknown'})));
console.log('Combined report: provider identity, response integrity, quality veto and missing usage verified (synthetic only).');
