import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBookCatalog} from './book-catalog.mjs';
const d=JSON.parse(readFileSync(new URL('./forbidden-folio-content.json',import.meta.url),'utf8'));
assert.equal(d.status,'draft');
assert.equal(d.catalog.titles.length,6);
assert.equal(d.catalog.editions.length,3);
assert.equal(d.concepts.length,6);
assert.equal(d.catalog.titles.reduce((n,t)=>n+t.pages.length,0),18);
const catalog=createBookCatalog(d.catalog);
let secrets=0;
for(const t of d.catalog.titles){
 const item={uid:'copy-'+t.id,def:t.id};
 const projection=catalog.project(item,[]);
 assert.equal(projection.pages.length,3);
 assert.ok(projection.pages.every(p=>p.annotations.length===0));
 for(const s of t.secrets){
  assert.equal(s.reward,undefined);
  assert.ok(catalog.lookupPrivate(item,s.id));
  assert.ok(catalog.project(item,[s.id]).pages.some(p=>p.annotations.some(a=>a.text===s.text)));
  secrets++;
 }
 const concept=d.concepts.find(c=>c.titleId===t.id);
 assert.equal(concept.status,'draft');assert.deepEqual(concept.grants,[]);
}
for(const e of d.catalog.editions){
 const item={uid:'copy-'+e.id,def:e.titleId,editionId:e.id};
 assert.equal(catalog.project(item,[]).pages.length,4);
 assert.ok(catalog.project(item,[]).pages.every(p=>p.annotations.length===0));
 for(const s of e.secrets){
  assert.equal(s.reward,undefined);
  assert.ok(catalog.lookupPrivate(item,s.id));
  assert.equal(catalog.lookupPrivate({uid:'plain',def:e.titleId},s.id),null);
  assert.ok(catalog.project(item,[s.id]).pages.some(p=>p.annotations.some(a=>a.text===s.text)));
  secrets++;
 }
}
assert.equal(secrets,12);
assert.equal(d.concepts.flatMap(c=>c.secretConcepts).length,12);
assert.ok(d.concepts.flatMap(c=>c.secretConcepts).every(s=>s.effectRef==null));
console.log('6 folios, 18 base pages, 3 editions, 3 extra pages, 12 hidden texts: catalog checks passed');
