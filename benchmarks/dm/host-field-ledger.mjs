// V1.6E: field-level ownership ledger from actual host prompt contract.
// No prompt removal or changes to host. This is a conservative migration inventory.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const report=JSON.parse(await fs.readFile('dm-host-ownership-report.json','utf8'));
const groups={
 narrative:['narration','options','memory','szene','anwesend','kapitel','lore','hinweis','spannung','kanon','enthuellt'],
 proposal:['check','quest','npcs','rep','loot','combat','veil','heist','rivale','verbrechen','learn','unter','haupt','wendepunkt','faeden','folge','werte','begleiter','auftrag','front'],
 engine:['xp','geld','hp','mana','minuten','boni','loc','safe','krankheit','echoSlot','geheimformel','ereignis','haus','beweis','finale','wissen','tafel','stadtschutz','portal','hauspunkte','ehre','gunst','ritterschlag','gassenruf','bandenkopf','talent']
};
const owner=Object.fromEntries(Object.entries(groups).flatMap(([g,keys])=>keys.map(k=>[k,g])));
assert.equal(Object.keys(owner).length,Object.values(groups).flat().length);
const candidates=[];
for(const [field,authority] of Object.entries(owner)){
 const occurrences=report.rows.map(r=>({id:r.id,lines:r.tail.filter(x=>x.text.includes('"'+field+'"')||x.text.startsWith(field+':')).map(x=>x.i)}));
 const observed=occurrences.filter(x=>x.lines.length).length;
 candidates.push({field,authority,observed,occurrences,disposition:authority==='narrative'?'retain':authority==='proposal'?'retain until validated adapter':'retain until engine-authoritative calculation and authorization implemented'});
}
const unknown=[];
for(const r of report.rows)for(const l of r.tail){
 const match=l.text.match(/^([a-zA-Z][a-zA-Z0-9_]*):/);
 if(match&&!Object.hasOwn(owner,match[1]))unknown.push({id:r.id,line:l.i,prefix:match[1]});
}
const summary=Object.keys(groups).map(authority=>({authority,fields:candidates.filter(x=>x.authority===authority).length,observed:candidates.filter(x=>x.authority===authority&&x.observed).length}));
await fs.writeFile('dm-host-field-ledger.json',JSON.stringify({hostSha:report.hostSha,method:'manual candidate ownership categories, literal occurrence audit only; not exhaustive parser; engine fields may still need narrative proposals; no fields removed; unknown retained',summary,candidates,unknown},null,2));console.table(summary);console.log('unclassified prefix occurrences',unknown.length);
