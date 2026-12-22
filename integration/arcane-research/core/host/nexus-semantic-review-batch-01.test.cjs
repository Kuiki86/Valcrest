'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../nexus2/catalog'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json'),B=require('../NEXUS_SEMANTIC_REVIEW_BATCH_01.json');
const {qualifySpec,allAspects}=require('./nexus-themed-candidate-audit.cjs');
const aspects=new Map(C.aspects.map(a=>[a.id,a]));
test('all twelve native core profiles and every proposed position are traced without changing assignment, tier or lesson',()=>{
 assert.equal(B.status,'REVIEW_ONLY_NOT_RUNTIME');
 assert.equal(B.entries.length,12);assert.equal(new Set(B.entries.map(e=>e.id)).size,12);
 let candidates=0,gaps=0;
 for(const e of B.entries){
  const original=R.entries.find(x=>x.kind==='core'&&x.id===e.id);
  assert.ok(original);assert.deepEqual(e.lessons,original.lessons);assert.deepEqual(e.existingLinks,original.existingLinks);
  assert.equal(e.tasks.length,original.count);
  for(const [i,t] of e.tasks.entries()){
   assert.equal(t.position,i+1);assert.equal(t.type,original.tasks[i].type);assert.equal(t.tier,original.tasks[i].tier);assert.ok(t.reason.length>20);
   if(t.status==='FACHLICHE_LUECKE'){assert.ok(!t.spec&&!t.lesson&&!t.lessonLink);gaps++;continue;}
   assert.equal(t.status,'FACHLICHER_KANDIDAT_ZUR_ABNAHME');assert.equal(t.scope,'GRUNDLAGEN_ODER_ANALOGIE_NICHT_WIRKMODELL');
   assert.ok(t.limit.length>20);assert.ok(e.lessons.includes(t.lesson));
   assert.equal(t.lessonLink,e.existingLinks.includes(t.lesson)?'BESTAETIGTE_DIREKTE_LEHRREFERENZ':'VORGESCHLAGENE_LEHRREFERENZ');
   assert.equal(t.spec.type,C.types.indexOf(t.type));assert.equal(t.spec.tier,t.tier);
   assert.ok(allAspects(t.spec).every(id=>aspects.get(id)?.discipline===t.lesson.split('-')[0]));
   candidates++;
  }
 }
 assert.equal(candidates,12);assert.equal(gaps,24);
});
test('review candidates qualify in the existing dispatcher and solver at three seeds, without new relations',()=>{
 for(const e of B.entries)for(const t of e.tasks)if(t.spec)assert.ok(qualifySpec(t.spec),e.id+':'+t.position);
});
test('review source signatures still match registered cores and native basis, not inferred spell names',()=>{
 const registry=require('../../../spellcraft/valcrest_spellcraft_work/registry.json');
 const basis=fs.readFileSync(path.resolve(__dirname,'../../../../data/app/01-basis.js'),'utf8');
 for(const e of B.entries){
  const n=registry.cores.find(x=>x.id===e.id);assert.ok(n);
  assert.deepEqual(e.registered,{kind:n.kind,element:n.element,mana:n.mana});
  assert.ok(basis.includes(e.nativeDefinition),e.id);
 }
 const rat=B.entries.find(e=>e.id==='rattenschwarm');assert.equal(rat.registered.kind,'dmg');assert.ok(rat.tasks.every(t=>!t.spec));
 assert.equal(B.entries.find(e=>e.id==='heiligeslicht').registered.kind,'heal');
 assert.equal(B.entries.find(e=>e.id==='giftklinge').registered.kind,'coat');
});
