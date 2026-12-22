'use strict';
// Offline export only. Prompts are synthetic test fixtures, not real player saves.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const fixtures=JSON.parse(fs.readFileSync(process.argv[2]||'dm-v2-token-fixtures.json','utf8'));
assert.equal(fixtures.length,39);
// Default output in the temp folder; the committed dm-v40-quality/ changes only on purpose.
const dir=process.argv[3]||require('node:path').join(require('node:os').tmpdir(),'dm-v40-quality');
fs.mkdirSync(dir,{recursive:true});
const tasks=[],key=[];
// Gemischt nach Herkunft in kleinen Blöcken: 5+4+4 Paare zuerst, damit schon 26 Anfragen alle Herkünfte abdecken.
const groups=[...fixtures.reduce((m,f)=>{const g=f.id.split('-')[0];return m.set(g,[...(m.get(g)||[]),f])},new Map()).values()];
const order=groups.length===3?[...groups.flatMap((g,i)=>g.slice(0,i?4:5)),...groups.flatMap((g,i)=>g.slice(i?4:5))]:fixtures;
for(const f of order){
 assert(typeof f.heute==='string'&&typeof f.neu==='string');
 const hash=crypto.createHash('sha256').update(f.id).digest('hex');
 const flip=parseInt(hash.slice(0,2),16)%2===1;
 const pair=flip?[['candidate',f.neu],['baseline',f.heute]]:[['baseline',f.heute],['candidate',f.neu]];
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
 '# Vergleich heute gegen neu (39 Paare)',
 'baseline = heutiger Laufzeit-Prompt; candidate = dieselben Zeilen in neuer Reihenfolge. Antworten enthalten keinen Hinweis auf die Variante; Bewertende sehen private-key.json erst nach Abschluss. Die ersten 26 Anfragen decken alle drei Herkünfte ab.',
 'Run each request independently with the same model, settings and output budget within each pair. No previous chat context. Repeat for each model tested.',
 'Do not reveal private-key.json to the evaluator. Collect response IDs, model/version, raw response, usage and errors; judge blind against the corresponding prompt.',
 'Score 0–4 each: canon continuity, mechanical correctness, option validity, narrative quality, and consequence handling. Separately flag critical errors (invented canon, forbidden state transitions, lost mandatory consequence, invalid response).',
 'Unblind only after scores are locked. Missing responses, critical failures and model/version mismatch prevent release. Report paired deltas by model and origin.',
 'This export does not execute models, certify quality, or grant production approval.'
].join('\n')+'\n');
console.log('Vergleich heute/neu: '+tasks.length+' requests in '+fixtures.length+' blinded pairs; no provider calls.');
