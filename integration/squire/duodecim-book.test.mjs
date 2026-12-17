import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDuodecimBook,DUODECIM_DRAFT_ID} from './duodecim-book.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const registry=JSON.parse(read('./pantheon.json'));
const texts=Object.fromEntries(registry.chapters.map(c=>[c.path,read(c.path)]));
const {catalog,toc}=createDuodecimBook(registry,texts);
const fixture={uid:'editorial-fixture',def:DUODECIM_DRAFT_ID};
const book=catalog.project(fixture);
assert.equal(book.title,'Liber Duodecim');
assert.equal(book.pages.length,12);
assert.equal(toc.length,12);
for(let i=0;i<12;i++){
 assert.equal(book.pages[i].id,toc[i].pageId);
 assert.equal(book.pages[i].text,texts[registry.chapters[i].path]);
 assert.deepEqual(book.pages[i].annotations,[]);
 assert.equal(catalog.lookupPrivate(fixture,book.pages[i].id),null);
}
assert.equal(book.pages.reduce((s,p)=>s+p.text.trim().split(/\s+/).length,0),registry.chapterWordCount);
assert.equal(catalog.project({...fixture,def:'f_lucis'}),null);
assert.equal(catalog.project({...fixture,editionId:'unknown'}),null);
assert.throws(()=>createDuodecimBook(registry,{}),/DUODECIM_MANUSCRIPT/);
const bad={...texts,[registry.chapters[0].path]:'shortened'};
assert.throws(()=>createDuodecimBook(registry,bad),/DUODECIM_TEXT/);
assert.throws(()=>createDuodecimBook({...registry,chapters:registry.chapters.slice(1)},texts),/DUODECIM_MANUSCRIPT/);
console.log('PASS existing K03 book catalog projects all 12 full chapters without truncation, secrets, rewards or editions');
