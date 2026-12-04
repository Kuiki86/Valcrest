// V1.8A blind scoring aggregator; does not grade text or simulate model responses.
// Usage: node benchmarks/dm/model-quality.mjs ratings.json dm-model-pilot-key.json
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const weights={rules:20,narrative:20,continuity:15,autonomy:15,mechanics:10,npc:10,format:5,retrieval:5};
const flags=['autonomy','reward','canon','combatQuest','format','other'];
const calculate=r=>{
 assert(['ok','error','timeout','missing'].includes(r.status));
 if(r.status!=='ok')return {quality:null,utility:0,critical:null,mask:null};
 assert(r.scores&&Object.keys(r.scores).length===8);
 let total=0,applicable=0;const mask=[];
 for(const [k,w] of Object.entries(weights)){
 const s=r.scores[k];if(s===null){assert(['npc','retrieval'].includes(k),'required dimension: '+k);assert(typeof r.naReasons?.[k]==='string'&&r.naReasons[k].trim());continue}
 assert(Number.isInteger(s)&&s>=0&&s<=4,k);total+=w*s/4;applicable+=w;mask.push(k);
 }
 assert(Array.isArray(r.critical));
 for(const f of r.critical){assert(flags.includes(f.flag)&&typeof f.evidence==='string'&&f.evidence.trim()&&typeof f.rule==='string'&&f.rule.trim())}
 const quality=100*total/applicable;
 return {quality,utility:quality,critical:r.critical.length>0,mask:mask.join(','),applicable};
};
function aggregate(key,ratings){
 const known=new Map(key.map(x=>[x.task,x]));assert.equal(known.size,key.length);
 const received=new Map();for(const r of ratings){assert(known.has(r.task)&&!received.has(r.task),'unknown or duplicate task');received.set(r.task,r)}
 const rows=key.map(k=>{const r=received.get(k.task)||{status:'missing'};return {task:k.task,id:k.id,variant:k.variant,status:r.status,...calculate(r)}});
 const mean=(a,k)=>a.length?a.reduce((s,r)=>s+r[k],0)/a.length:null;
 const variants=['original','compact'].map(variant=>{
 const a=rows.filter(r=>r.variant===variant),ok=a.filter(r=>r.status==='ok');
 return {variant,expected:a.length,completed:ok.length,criticalCount:ok.filter(r=>r.critical).length,criticalRate:ok.length?ok.filter(r=>r.critical).length/ok.length:null,meanQuality:mean(ok,'quality'),meanAllTaskUtility:mean(a,'utility')};
 });
 const pairs=[];for(const a of rows.filter(r=>r.variant==='original')){
 const b=rows.find(r=>r.variant==='compact'&&r.id===a.id);assert(b,'missing manifest pair');
 if(a.status==='ok'&&b.status==='ok'&&a.mask===b.mask)pairs.push({id:a.id,delta:b.quality-a.quality});
 }
 return {variants,matchedPairs:pairs,meanPairedDelta:mean(pairs,'delta'),rows};
}
if(process.argv[2]==='--selftest'){
 const key=[{task:'a',id:'1',variant:'original'},{task:'b',id:'1',variant:'compact'},{task:'c',id:'2',variant:'original'},{task:'d',id:'2',variant:'compact'}];
 const scores=Object.fromEntries(Object.keys(weights).map(k=>[k,k==='retrieval'?null:4]));
 const r={status:'ok',scores,naReasons:{retrieval:'legacy'},critical:[]};
 const q=aggregate(key,[{task:'a',...r},{task:'b',...r,scores:{...scores,narrative:2}},{task:'c',status:'timeout'}]);
 assert.equal(q.variants[0].meanAllTaskUtility,50);assert.equal(q.variants[0].meanQuality,100);assert.equal(q.matchedPairs.length,1);assert(q.meanPairedDelta<0);assert.equal(q.rows.find(x=>x.task==='d').status,'missing');assert.throws(()=>aggregate(key,[{task:'a',...r},{task:'a',...r}]));
 console.log('Quality aggregation selftest passed (scripted ratings, no model inference).');
}else{
 const [path,keyPath='dm-model-pilot-key.json']=process.argv.slice(2);assert(path,'ratings required');
 const manifest=JSON.parse(await fs.readFile(keyPath,'utf8')),ratings=JSON.parse(await fs.readFile(path,'utf8'));
 assert(typeof ratings.profile==='string'&&ratings.profile.trim());assert(typeof ratings.assessor==='string'&&ratings.assessor.trim());
 const result=aggregate(manifest.key,ratings.ratings);
 await fs.writeFile('dm-model-quality-report.json',JSON.stringify({profile:ratings.profile,assessor:ratings.assessor,method:'manual blind scores; paired comparison on identical applicability masks; missing/error/timeout zero all-task utility; critical flags reported separately',...result},null,2));console.table(result.variants);
}
