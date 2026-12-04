// V1.6B: real-host conservative candidate with lossless retrieval catalog.
// Research only: no production changes; no model decisions.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const f of files){const c=JSON.parse(await fs.readFile(f,'utf8'));if(c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
assert(capture,'profile capture required');
const prefixes={
 economy:['WÄHRUNG'], // kept in initial prompt; routing measured separately
 profession:['Berufsfertigkeiten (','learn: null oder'],
 combat:['combat: null oder'],
 world:['loc: '],
 lore:['lore: null oder'],
 veil:['veil: '],
 heist:['heist: nur während'],
 rival:['rivale: null oder'],
 crime:['verbrechen: '],
 wardrobe:['unter: '],
 reputation:['rep: '],
 quest:['quest: null oder'],
 loot:['loot: höchstens'],
};
const optional=new Set(['profession','lore','rival','wardrobe','heist']);
const rows=[];
for(const r of capture.rows){
 const p=r.profile;assert.equal(p.slim+p.post.map(x=>x[1]).join(''),r.prompt);
 const lines=p.slim.split('\n'),start=lines.findIndex(x=>x.startsWith('ANTWORTFORMAT (JSON)'));assert(start>=0);
 const moved=[],kept=[];
 for(let i=0;i<lines.length;i++){
  const line=lines[i];const matches=i>start?Object.entries(prefixes).filter(([id,ps])=>optional.has(id)&&ps.some(x=>line.startsWith(x))):[];
  assert(matches.length<=1);
  if(matches.length)moved.push({i,id:matches[0][0],line});else kept.push({i,line});
 }
 const restored=[...kept,...moved].sort((a,b)=>a.i-b.i).map(x=>x.line).join('\n');assert.equal(restored,p.slim);
 const catalog=[...new Set(moved.map(x=>x.id))];
 const protocol='\nOPTIONALE FELDREGELN: '+catalog.join(', ')+'. Bei Bedarf antworte zuerst ausschließlich als {"request_rules":["id",...]} statt Narration; niemals ein zurückgehaltenes Feld ohne Regel verwenden.\n';
 const candidate=kept.map(x=>x.line).join('\n')+p.post.map(x=>x[1]).join('')+protocol;
 const originalTokens=enc.encode(r.prompt).length,initialTokens=enc.encode(candidate).length;
 const query=JSON.stringify({request_rules:catalog}),result=JSON.stringify({rules:moved.map(x=>[x.id,x.line])});
 const allRetrieval=initialTokens+enc.encode(candidate+'\n'+query+'\n'+result).length;
 rows.push({id:r.id,originalTokens,initialTokens,allRetrieval,removedLines:moved.length,catalog,moved,candidate});
}
const avg=k=>Math.round(rows.reduce((a,x)=>a+x[k],0)/rows.length);
const summary={cases:rows.length,original:avg('originalTokens'),initial:avg('initialTokens'),allRetrieval:avg('allRetrieval'),removedLines:rows.reduce((a,x)=>a+x.removedLines,0)};
await fs.writeFile('dm-host-retrieval-report.json',JSON.stringify({hostSha:capture.hostSha,method:'Exact line extraction from actual prompts, lossless reconstruction; small optional catalog; all-rule request is a cost stress bound not actual model behavior; no semantic equivalence, no host adapter; optional fields still listed elsewhere and could be used accidentally',summary,rows},null,2));console.log(JSON.stringify(summary));
