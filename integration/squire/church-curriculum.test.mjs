import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('./church-curriculum.json',import.meta.url),'utf8'));
assert.equal(d.status,'draft');
assert.equal(d.lessons.length,24);
assert.equal(new Set(d.lessons.map(l=>l.id)).size,24);
const subjects=new Map();
for(const l of d.lessons){
 for(const k of ['id','subjectId','subject','title','objective','exercise','mentorText','relatedConcept'])assert.ok(typeof l[k]==='string'&&l[k].trim());
 assert.equal(l.status,'draft');assert.deepEqual(l.grants,[]);assert.ok(['Grundwissen','Entwurf Meisterschaft'].includes(l.proposedTier));
 subjects.set(l.subjectId,(subjects.get(l.subjectId)||0)+1);
}
assert.equal(subjects.size,8);for(const n of subjects.values())assert.equal(n,3);
console.log('24 draft lessons, 8 subjects, no grants, unique IDs');
