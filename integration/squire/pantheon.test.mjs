import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const c=read('./pantheon.json'),p=read('./philosophy-curriculum.json');
assert.equal(c.gods.length,12);
const ids=new Set(c.gods.map(g=>g.id));
assert.equal(ids.size,12);assert.equal(new Set(c.gods.map(g=>g.name)).size,12);
assert.equal(c.gods.find(g=>g.id==='amarythia').name,'Amarythia');
assert.ok(!c.gods.some(g=>g.name==='Amalthea'));
assert.equal(c.tensions.length,6);
assert.deepEqual(c.tensions.flatMap(t=>t.gods).sort(),[...ids].sort());
assert.deepEqual(c.folioLinks.map(f=>f.virtue).sort(),p.books.map(b=>b.virtue).sort());
for(const f of c.folioLinks)assert.ok(f.gods.length>=2&&f.gods.every(g=>ids.has(g)));
assert.deepEqual(c.grants,[]);
console.log('PASS Liber Duodecim: twelve unique editorial entities, six tensions, six existing folio references, no grants');

const church=read('./church-curriculum.json');
assert.equal(c.chapters.length,12);
assert.deepEqual(c.chapters.map(x=>x.godId).sort(),[...ids].sort());
assert.deepEqual(c.chapters.map(x=>x.number),Array.from({length:12},(_,i)=>i+2));
let sum=0;
for(const x of c.chapters){
 assert.match(x.path,/^duodecim\/\d{2}-[a-z]+\.md$/);
 const t=readFileSync(new URL(x.path,import.meta.url),'utf8');
 const g=c.gods.find(g=>g.id===x.godId);
 assert.ok(t.startsWith('# ')&&t.split('\n')[0].includes(g.name));
 assert.ok(t.includes(g.motto)&&t.includes(g.symbol));
 assert.match(t,/^## Das Gleichnis/m);
 assert.match(t,/^## Der Disput mit /m);
 assert.match(t,/^## Der Schatten/m);
 assert.match(t,/^## Unterweisung in Valcrest/m);
 assert.match(t,/^## Fragen an den Schüler/m);
 assert.match(t,/^## Vertiefung:/m);
 assert.match(t,/^## Redaktioneller Quellen- und Unterrichtsvermerk/m);
 const questions=t.split('## Fragen an den Schüler')[1].split('## ')[0];
 assert.equal((questions.match(/^\d+\. /gm)||[]).length,5);
 assert.equal(x.status,'draft_full_chapter');assert.equal(x.evidenceStatus,'review_pending');
 const words=t.trim().split(/\s+/).length;
 assert.equal(words,x.wordCount,x.path);assert.ok(words>=1500&&words<=2500,x.path);sum+=words;
}
assert.equal(sum,c.chapterWordCount);
const all=[...p.lessons,...church.lessons].map(l=>l.id).sort();
assert.equal(all.length,42);
assert.deepEqual(c.lessonLinks.map(l=>l.lessonId).sort(),all);
for(const l of c.lessonLinks){assert.equal(l.status,'editorial_cross_reference_only');assert.ok(l.focus&&l.gods.length>=2&&l.gods.every(g=>ids.has(g)));}
console.log('PASS Liber Duodecim: 12 full chapters, '+sum+' words, 60 questions, 12 case seminars, 42 lesson cross-references; review pending');
