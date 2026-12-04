// V1.6C: measure break-even of whole prompt section routing; NEVER execute candidates.
// Removal is a hypothetical upper bound, not a validated optimization.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const f of files){const c=JSON.parse(await fs.readFile(f,'utf8'));if(c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
assert(capture);
const headings=['HERKUNFT DES HELDEN','WÄHRUNG','REGELN FÜR DICH','HELD','ORT UND ZEIT','MISSIONEN','FIGUREN','BISHERIGE EREIGNISSE','LETZTE SZENEN (die letzte DM-Szene vollständig)','AKTUELL','ANTWORTFORMAT (JSON)'];
const groups=[['currency',['WÄHRUNG']],['missions',['MISSIONEN']],['schema',['ANTWORTFORMAT (JSON)']],['missions+schema',['MISSIONEN','ANTWORTFORMAT (JSON)']],['missions+location+schema',['MISSIONEN','ORT UND ZEIT','ANTWORTFORMAT (JSON)']]];
const rows=[];
for(const r of capture.rows){
 const p=r.profile;const lines=p.slim.split('\n'),starts=[{name:'WORLD_INTRO',i:0}];
 for(const h of headings){const matches=lines.map((l,i)=>({l,i})).filter(x=>x.l===h||(h==='ANTWORTFORMAT (JSON)'&&x.l.startsWith(h+' – ')));assert.equal(matches.length,1);starts.push({name:h,i:matches[0].i})}
 starts.sort((a,b)=>a.i-b.i);const sections=starts.map((h,i)=>({name:h.name,text:lines.slice(h.i,starts[i+1]?.i??lines.length).join('\n')}));
 const post=p.post.map(x=>x[1]).join('');assert.equal(sections.map(x=>x.text).join('\n')+post,r.prompt);
 const baseline=enc.encode(r.prompt).length;
 for(const [group,ids] of groups){
 const removed=sections.filter(s=>ids.includes(s.name)),kept=sections.filter(s=>!ids.includes(s.name));
 const stub='\nHypothetische Modulreferenzen: '+ids.join('; ')+'. Fehlende Module vor Verwendung anfordern. {"request_modules":["name"]}.\n';
 const initial=kept.map(x=>x.text).join('\n')+post+stub;
 const init=enc.encode(initial).length;
 const q=JSON.stringify({request_modules:ids}),reply=JSON.stringify({modules:removed});
 const repeat=enc.encode(initial+'\n'+q+'\n'+reply).length;
 const total=init+repeat;
 const threshold=repeat>0?(baseline-init)/repeat:0;
 rows.push({id:r.id,group,baseline,initial:init,fullHistoryRetrieval:total,breakEvenRate:threshold});
 }
}
const summary=groups.map(([group])=>{const r=rows.filter(x=>x.group===group),avg=k=>Math.round(r.reduce((a,x)=>a+x[k],0)/r.length);const baseline=avg('baseline'),initial=avg('initial'),fullHistoryRetrieval=avg('fullHistoryRetrieval');return{group,baseline,initial,fullHistoryRetrieval,breakEvenPct:100*(baseline-initial)/(fullHistoryRetrieval-initial)}});
await fs.writeFile('dm-host-module-ceiling-report.json',JSON.stringify({hostSha:capture.hostSha,method:'hypothetical whole-section removal ceilings only; sections contain essential rules and state and MUST NOT be dropped in production; full-history input accounting; no actual model, no semantic equivalence; no candidates exported',summary,rows},null,2));console.table(summary);
