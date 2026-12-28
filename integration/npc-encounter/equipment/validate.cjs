'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const d=require('./items.json'),runtime=require('./runtime-wave1.json');
const root=path.resolve(__dirname,'../../..');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8');
const ids=new Set([...basis.matchAll(/^\s*([a-z][a-z0-9_]*):\{n:'[^']+'[^\n]*?\bk:'(?:waffe|munition|schild|ruestung|trank|werkzeug|fokus)'/gm)].map(x=>x[1]));
const canonical=JSON.parse(fs.readFileSync(path.join(root,'integration/item-expansion/canonical/Items_Aktuell.json'),'utf8'));
const canonicalIds=new Set(canonical.flatMap(x=>[x.id,x.itemId,x.defId]).filter(Boolean));
const seen=new Set(),counts={};
for(const x of d.items){
 assert.match(x.id,/^[a-z][a-z0-9_]*$/);assert.ok(!seen.has(x.id));seen.add(x.id);counts[x.kind]=(counts[x.kind]||0)+1;
 assert.ok(x.name&&x.visual&&x.combat&&x.source.length);
 assert.ok(x.source.every(id=>/^NPC-0(0[1-9]|1[0-8])$/.test(id)));
 assert.ok(['proposed','reuse_candidate','decision_required'].includes(x.status));
 if(x.status==='proposed'){if(!runtime.registered.includes(x.id))assert.ok(!ids.has(x.id),'collision '+x.id);assert.ok(!canonicalIds.has(x.id),'canonical collision '+x.id);assert.ok(x.footprint?.length===2&&x.footprint.every(n=>Number.isInteger(n)&&n>0));assert.ok(Number.isInteger(x.value)&&x.value>0);assert.ok(x.minLevel>=1);}
 if(x.status==='reuse_candidate')assert.ok(ids.has(x.id));
 if(x.kind==='waffe'){assert.ok(x.dice.length===2&&x.dice.every(n=>Number.isInteger(n)&&n>0));assert.ok(['STR','GES','fin'].includes(x.stat));assert.ok([1,2].includes(x.hands));assert.ok(x.reach>=1);assert.ok(x.tag);}
}
assert.equal(counts.waffe,20);assert.equal(d.items.filter(x=>x.kind==='falle').reduce((n,x)=>n+x.weight,0),100);
assert.deepEqual(d.items.find(x=>x.id==='schlagring').source,['NPC-018']);
assert.equal(d.items.find(x=>x.id==='gambeson').rk,0);
for(const [id,dice,stat,reach] of [['wurfmesser',[1,4],'GES',3],['wurfspeer',[1,8],'STR',4],['wurfaxt',[1,6],'STR',3]]){let x=d.items.find(x=>x.id===id);assert.deepEqual(x.dice,dice);assert.equal(x.stat,stat);assert.equal(x.reach,reach);assert.equal(x.recoverable,true);}
console.log(JSON.stringify({entries:seen.size,types:counts,existingRegistryIds:ids.size,canonicalRows:canonical.length,validated:true},null,2));

