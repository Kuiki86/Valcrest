// V1.6F: reconcile provisional ownership ledger with actual host effect consumers.
// Static lexical inventory, conservative: no production changes and no schema pruning.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const html=await fs.readFile('index.html','utf8');
const ledger=JSON.parse(await fs.readFile('dm-host-field-ledger.json','utf8'));
const start=html.indexOf('function applyEffects(j,e,a){');
const end=html.indexOf('function gainXP(',start);
assert(start>=0&&end>start,'host markers changed');
const body=html.slice(start,end);
const fields=new Map();
for(const m of body.matchAll(/\bj\.([a-zA-Z_$][\w$]*)/g)){const k=m[1];fields.set(k,(fields.get(k)||0)+1)}
const mapped=new Map(ledger.candidates.map(x=>[x.field,x]));
const rows=[...fields].sort(([a],[b])=>a.localeCompare(b)).map(([field,references])=>({field,references,authority:mapped.get(field)?.authority||'unclassified-protected',disposition:'retain until consumer and delegated effects validated'}));
const delegates=[...new Set([...body.matchAll(/\b([\w$]+)\(j(?:,|\))/g)].map(m=>m[1]).filter(x=>x!=='applyEffects'))].sort();
const summaries=Object.fromEntries(['narrative','proposal','engine','unclassified-protected'].map(k=>[k,rows.filter(r=>r.authority===k).length]));
const compatibility=[
 {field:'gold',canonical:'geld',note:'legacy numeric gold fallback; do not silently drop'},
 {field:'time',canonical:'minuten',note:'legacy time fallback uses 240-minute increments'},
 {field:'safe',note:'absence resets S.safe; omission is not neutral'},
 {field:'options',note:'absence clears options; check can also clear options'},
 {field:'auftrag',note:'may grant money and XP indirectly'},
 {field:'heist',note:'may generate money, loot, XP and reputation indirectly'},
 {field:'loot',note:'loot generator can grant relic indirectly'},
 {field:'szene_abgeschlossen',note:'story progression gate; keep protected'}
];
for(const c of compatibility)assert(fields.has(c.field),'expected host consumer changed: '+c.field);
await fs.writeFile('dm-host-consumer-report.json',JSON.stringify({hostSha:ledger.hostSha,method:'lexical direct j.field references within applyEffects only; delegated consumers and bracket accesses not enumerated; no claim of exhaustiveness; compatibility observations from source; no mutations',summaries,rows,delegates,compatibility,ledgerNotDirectlyObserved:ledger.candidates.filter(x=>!fields.has(x.field)).map(x=>x.field)},null,2));
console.log(JSON.stringify({directFields:rows.length,summaries,unknown:rows.filter(x=>x.authority==='unclassified-protected').map(x=>x.field),delegates,compatibility:compatibility.length}));
