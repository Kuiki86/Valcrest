// V1.6 pilot response evaluator. Replays actual model outputs in isolated host.
// Usage: node benchmarks/dm/model-pilot-evaluate.mjs model-responses.json dm-model-pilot-key.json
// Must run at the captured host revision and use matching thread policy.
import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const [responsePath,keyPath='dm-model-pilot-key.json']=process.argv.slice(2);
if(!responsePath)throw Error('Provide model response JSON');
const submitted=JSON.parse(await fs.readFile(responsePath,'utf8'));
const manifest=JSON.parse(await fs.readFile(keyPath,'utf8'));
for(const k of ['model','configuration','runId'])assert(typeof submitted[k]==='string'&&submitted[k].trim(),k+' required');
assert(Array.isArray(submitted.responses));
assert.equal(manifest.key.length,50);
assert.equal(new Set(manifest.key.map(k=>k.task)).size,50);
const known=new Set(manifest.key.map(k=>k.task)),responses=new Map();
for(const r of submitted.responses){assert(known.has(r.task)&&!responses.has(r.task),'Unknown or duplicate task');assert(['ok','error','timeout'].includes(r.status),'Invalid status');if(r.status==='ok')assert(typeof r.raw==='string','Raw answer required');responses.set(r.task,r)}
const variants=[];
const scoreRows=[];
for(const variant of ['original','compact']){
 const group=manifest.key.filter(k=>k.variant===variant);
 const prepared=group.filter(k=>responses.get(k.task)?.status==='ok').map(k=>({id:k.id,raw:responses.get(k.task).raw,repeat:1}));
 const path='dm-model-pilot-replay-'+variant+'.json';
 await fs.writeFile(path,JSON.stringify({hostSha:manifest.hostSha,results:prepared},null,2));
 let replayRows=[];
 if(prepared.length){
  const before=new Set((await fs.readdir('.')).filter(x=>/^dm-runtime-replay-.*\.json$/.test(x)));
  const child=spawnSync(process.execPath,['benchmarks/dm/runtime.mjs','replay',path],{encoding:'utf8',env:{...process.env,DM_BENCH_THREAD_POLICY:manifest.threadPolicy||'original'},maxBuffer:8*1024*1024});
  const outputs=(await fs.readdir('.')).filter(x=>/^dm-runtime-replay-.*\.json$/.test(x)&&!before.has(x));
  assert.equal(outputs.length,1,'Replay infrastructure failure: '+(child.stderr||'').slice(-1500));
  const result=JSON.parse(await fs.readFile(outputs[0],'utf8'));assert.equal(result.hostSha,manifest.hostSha);assert.equal(result.threadPolicy,manifest.threadPolicy||'original');
  assert(!result.rows.some(x=>x.error),'Host replay error; do not score as model failure');
  assert.equal(result.rows.length,prepared.length,'Unexpected replay count');replayRows=result.rows;
 }
 for(const k of group){
  const r=responses.get(k.task),replay=replayRows.find(x=>x.id===k.id);
  if(r?.status==='ok')assert(replay,'Missing replay '+k.id);
  scoreRows.push({task:k.task,id:k.id,variant,status:r?.status||'missing',strictJSON:replay?.strict===true,hostAccepted:replay?.accepted===true,hostChecksPassed:replay?.pass===true,checks:replay?.checks||null});
 }
 const rows=scoreRows.filter(x=>x.variant===variant);
 variants.push({variant,expected:rows.length,submitted:rows.filter(x=>x.status!=='missing').length,completed:rows.filter(x=>x.status==='ok').length,strictJSON:rows.filter(x=>x.strictJSON).length,hostAccepted:rows.filter(x=>x.hostAccepted).length,hostChecksPassed:rows.filter(x=>x.hostChecksPassed).length});
}
const result={method:'Actual raw model responses, replayed against existing host checks; missing/error/timeout count against denominator, no narrative quality assessment, no claim of complete rule compliance; replay infrastructure errors abort',model:submitted.model,configuration:submitted.configuration,runId:submitted.runId,hostSha:manifest.hostSha,variants,rows:scoreRows};
await fs.writeFile('dm-model-pilot-evaluation.json',JSON.stringify(result,null,2));console.table(variants);
