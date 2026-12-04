// Smoke-test benchmark ingestion, replay, and missing-task denominators.
// Scripted test inputs only; NOT model answers.
import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const manifest=JSON.parse(await fs.readFile('dm-model-pilot-key.json','utf8'));
const pick=variant=>manifest.key.find(x=>x.id==='start-gosse'&&x.variant===variant).task;
const responses={model:'SCRIPTED-SMOKE',configuration:'not a model',runId:'selftest',responses:[{task:pick('original'),status:'ok',raw:JSON.stringify({narration:'Du siehst dich um.',options:[{text:'Weiter',check:null}]})},{task:pick('compact'),status:'ok',raw:'not JSON'}]};
await fs.writeFile('dm-model-pilot-smoke-input.json',JSON.stringify(responses));
const child=spawnSync(process.execPath,['benchmarks/dm/model-pilot-evaluate.mjs','dm-model-pilot-smoke-input.json'],{stdio:'inherit'});
assert.equal(child.status,0);
const e=JSON.parse(await fs.readFile('dm-model-pilot-evaluation.json','utf8'));
const a=e.variants.find(x=>x.variant==='original'),b=e.variants.find(x=>x.variant==='compact');
assert.equal(a.expected,25);assert.equal(b.expected,25);
assert.equal(a.completed,1);assert.equal(b.completed,1);
assert.equal(a.strictJSON,1);assert.equal(a.hostChecksPassed,1);
assert.equal(b.strictJSON,0);assert.equal(b.hostChecksPassed,0);
assert.equal(e.rows.filter(r=>r.status==='missing').length,48);
await fs.rename('dm-model-pilot-evaluation.json','dm-model-pilot-smoke-report.json');
console.log('Pilot harness smoke test passed; no actual model inference.');
