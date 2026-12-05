'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {evaluate,dimensions}=require('./dm-v40-quality-evaluate.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'valcrest-quality-'));
try{
 const fixtures=Array.from({length:39},(_,i)=>({id:'synthetic-'+i,baseline:'original '+i,v40_runtime:'candidate '+i,routing_host:'default'}));
 const input=path.join(dir,'fixtures.json'),out=path.join(dir,'out');
 fs.writeFileSync(input,JSON.stringify(fixtures));
 execFileSync(process.execPath,[path.join(__dirname,'dm-v40-quality-export.cjs'),input,out]);
 const key=JSON.parse(fs.readFileSync(path.join(out,'private-key.json'),'utf8'));
 const tasks=fs.readFileSync(path.join(out,'requests.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
 assert.equal(tasks.length,78);assert.equal(key.length,78);
 for(const t of tasks){assert(!('variant' in t));assert(!('scenario' in t));assert.equal(crypto.createHash('sha256').update(t.prompt).digest('hex'),key.find(k=>k.id===t.id).promptSha256);}
 const scores=['synthetic-a','synthetic-b'].flatMap(model=>key.map(k=>({id:k.id,model,critical:false,...Object.fromEntries(dimensions.map(d=>[d,3]))})));
 const good=evaluate(key,scores);assert(good.qualityPass);assert(!good.productionEligible);
 assert(!evaluate(key,[]).qualityPass);
 assert(!evaluate(key,scores.filter(s=>s.model==='synthetic-a')).qualityPass);
 assert(!evaluate(key,scores.slice(1)).qualityPass);
 const candidate=key.find(k=>k.variant==='candidate').id;
 const modify=fn=>scores.map(s=>s.id===candidate&&s.model==='synthetic-a'?fn(s):s);
 assert(!evaluate(key,modify(s=>({...s,critical:true}))).qualityPass);
 assert(!evaluate(key,modify(s=>({...s,canon:1}))).qualityPass);
 assert(!evaluate(key,scores.map(s=>key.find(k=>k.id===s.id).variant==='candidate'?{...s,narration:2}:s)).qualityPass);
 assert.throws(()=>evaluate(key,[...scores,scores[0]]));
 assert.throws(()=>evaluate(key,modify(s=>({...s,canon:5}))));
 assert.throws(()=>evaluate(key,[...scores,{...scores[0],id:'unknown'}]));
 assert.throws(()=>evaluate(key.slice(1),scores));
 console.log('V4.0 quality tooling: export integrity, completeness, critical errors, noninferiority and malformed input tests passed (synthetic only)');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
