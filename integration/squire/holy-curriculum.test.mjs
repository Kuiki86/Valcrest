import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const d=read('./holy-curriculum.json');
const r=read('../spellcraft/valcrest_spellcraft_work/registry.json');
const k=read('../spellcraft/valcrest_spellcraft_work/knight_hunter_fusion_plan.json');
const registry=new Set([...r.cores,...r.legacyElementFusions,...r.pairs].map(x=>x.id));
const concepts=new Set(k.map(x=>x.conceptId));
assert.equal(d.entries.length,21);
assert.equal(new Set(d.entries.map(x=>x.id)).size,21);
assert.equal(d.status,'draft');
for(const e of d.entries){
 assert.equal(e.status,'draft');assert.equal(e.executionReady,false);assert.deepEqual(e.grants,[]);
 assert.ok(e.registryRefs.length&&e.registryRefs.every(x=>registry.has(x)),e.id);
 assert.ok(e.conceptRefs.every(x=>concepts.has(x)),e.id);
 assert.ok(e.subject&&e.lesson&&e.mechanic&&e.visual,e.id);
 assert.ok(['reuse','recipe-proposal','variant-proposal','ritual-proposal'].includes(e.route),e.id);
}
assert.equal(d.entries.filter(e=>e.route==='ritual-proposal').length,2);
assert.equal(d.entries.flatMap(e=>e.conceptRefs).length,10);
console.log('21 holy curriculum entries; 10 existing KPJ references; no executable grants');
