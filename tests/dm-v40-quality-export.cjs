'use strict';
// Offline export only. Prompts are synthetic test fixtures, not real player saves.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const fixtures=JSON.parse(fs.readFileSync(process.argv[2]||'dm-v2-token-fixtures.json','utf8'));
assert.equal(fixtures.length,39);
const dir=process.argv[3]||'dm-v40-quality';
fs.mkdirSync(dir,{recursive:true});
const tasks=[],key=[];
for(const f of fixtures){
 assert(typeof f.baseline==='string'&&typeof f.v40_runtime==='string');
 const hash=crypto.createHash('sha256').update(f.id).digest('hex');
 const flip=parseInt(hash.slice(0,2),16)%2===1;
 const pair=flip?[['candidate',f.v40_runtime],['baseline',f.baseline]]:[['baseline',f.baseline],['candidate',f.v40_runtime]];
 pair.forEach(([variant,prompt],i)=>{
  const id=hash.slice(0,16)+'-'+(i+1);
  tasks.push({id,prompt,modelTier:f.routing_host});
  key.push({id,scenario:f.id,variant,promptSha256:crypto.createHash('sha256').update(prompt).digest('hex')});
 });
}
assert.equal(new Set(tasks.map(t=>t.id)).size,78);
fs.writeFileSync(dir+'/requests.jsonl',tasks.map(t=>JSON.stringify(t)).join('\n')+'\n');
fs.writeFileSync(dir+'/private-key.json',JSON.stringify(key,null,2));
fs.writeFileSync(dir+'/responses.jsonl','');
fs.writeFileSync(dir+'/README.md',[
 '# V4.0 paired quality benchmark',
 'Run each request independently with the same model, settings and output budget within each pair. No previous chat context. Repeat for each model tested.',
 'Do not reveal private-key.json to the evaluator. Collect response IDs, model/version, raw response, usage and errors; judge blind against the corresponding prompt.',
 'Score 0–4 each: canon continuity, mechanical correctness, option validity, narrative quality, and consequence handling. Separately flag critical errors (invented canon, forbidden state transitions, lost mandatory consequence, invalid response).',
 'Unblind only after scores are locked. Missing responses, critical failures and model/version mismatch prevent release. Report paired deltas by model and origin.',
 'This export does not execute models, certify quality, or grant production approval.'
].join('\n')+'\n');
console.log('V4.0 quality export: '+tasks.length+' requests in '+fixtures.length+' blinded pairs; no provider calls.');
