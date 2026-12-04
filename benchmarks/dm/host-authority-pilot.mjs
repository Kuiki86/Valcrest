// V1.7C: paired real-host prompt candidates for a narrow engine-authoritative pilot.
// Only compact exact matched lines; preserve all other fields and rules.
// No production edits. These candidates require a resolver integration before gameplay.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const report=JSON.parse(await fs.readFile('dm-base-sections-report.json','utf8'));
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const f of files){const c=JSON.parse(await fs.readFile(f,'utf8'));if(c.hostSha===report.hostSha&&c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
assert(capture);
const rows=[];
for(const r of capture.rows){
 const base=report.rows.find(x=>x.id===r.id);assert(base);
 // Conservative protocol overlay: only actions already settled by the host.
 // These are NOT arbitrary free actions; all other mechanics remain on legacy path.
 const settled={work:['geld'],gift:['npcs.rel for recipient'],combatEnd:['combat'],travel:['travel duration']};
 const kind=r.action.kind;
 const covered=Object.hasOwn(settled,kind);
 const instructions=covered?'\nHOST-AUTORITÄT: Bereits vom Spiel abgewickelte Aktion: '+kind+'. Nicht erneut ausführen: '+settled[kind].join(', ')+'. Erzähle nur die bestätigten Folgen; andere neue Effekte nach bisherigen Regeln.\n':'';
 const candidate=base.candidate+instructions;
 const originalTokens=enc.encode(r.prompt).length,candidateTokens=enc.encode(candidate).length;
 rows.push({id:r.id,kind,covered,originalTokens,candidateTokens,candidate,scope:covered?settled[kind]:[]});
}
const covered=rows.filter(x=>x.covered);
const avg=(rs,k)=>rs.length?Math.round(rs.reduce((a,x)=>a+x[k],0)/rs.length):null;
const summary={cases:rows.length,covered:covered.length,original:avg(rows,'originalTokens'),candidate:avg(rows,'candidateTokens'),coveredOriginal:avg(covered,'originalTokens'),coveredCandidate:avg(covered,'candidateTokens')};
await fs.writeFile('dm-host-authority-pilot.json',JSON.stringify({hostSha:capture.hostSha,method:'real prompt conservative seven-rule compaction plus narrow settled-action authority overlay; no schema deletion; no new resolver integration; token overhead measured; semantic fidelity and compliance require actual model runs',summary,rows},null,2));
console.log(JSON.stringify(summary));
