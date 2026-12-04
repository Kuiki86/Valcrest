// V1.6D: lossless classification of actual response schema lines.
// Measure potential size by ownership; do not remove or execute any rule.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const f of files){const c=JSON.parse(await fs.readFile(f,'utf8'));if(c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
assert(capture);
const classify=l=>{
 if(/^(ANTWORTFORMAT|\{"narration"|"options"|"check"|"memory"|"szene")/.test(l))return 'narrative-contract';
 if(/^(Berufsfertigkeiten|Erläuterungen:|xp 0|boni:|loc:|rep:|loot:|combat:|veil:|verbrechen:|learn:|unter:)/.test(l))return 'mixed-mechanical';
 if(/^(wendepunkt:|quest:|haupt:|npcs:|heist:|rivale:|geheimformel:|lore:)/.test(l))return 'mixed-story';
 return 'unclassified-protected';
};
const rows=[];
for(const r of capture.rows){
 const lines=r.profile.slim.split('\n'),start=lines.findIndex(l=>l.startsWith('ANTWORTFORMAT (JSON)'));assert(start>=0);
 const tail=lines.slice(start).map((text,i)=>({i,text,category:classify(text)}));
 assert.equal(tail.map(x=>x.text).join('\n'),lines.slice(start).join('\n'));
 const stats={};for(const category of ['narrative-contract','mixed-mechanical','mixed-story','unclassified-protected']){
 const selected=tail.filter(x=>x.category===category);stats[category]={lines:selected.length,tokens:enc.encode(selected.map(x=>x.text).join('\n')).length};
 }
 rows.push({id:r.id,stats,tail});
}
const summary=Object.keys(rows[0].stats).map(category=>({category,meanLines:rows.reduce((s,r)=>s+r.stats[category].lines,0)/rows.length,meanTokens:Math.round(rows.reduce((s,r)=>s+r.stats[category].tokens,0)/rows.length)}));
await fs.writeFile('dm-host-ownership-report.json',JSON.stringify({hostSha:capture.hostSha,method:'lossless line classification by prefixes; mixed categories need manual field-level ownership review; unknown lines protected; standalone token counts nonadditive; no removal, no model test, no production recommendation',summary,rows},null,2));console.table(summary);
