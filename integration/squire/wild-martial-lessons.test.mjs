import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('./wild-martial-lessons.json',import.meta.url),'utf8'));
assert.equal(d.status,'draft');assert.equal(d.lessons.length,12);assert.equal(new Set(d.lessons.map(l=>l.id)).size,12);
const subjects=new Map();
for(const l of d.lessons){assert.equal(l.status,'draft');assert.ok(l.title&&l.mentorText.split(/\s+/).length>=75&&l.exercise&&l.rubric);assert.deepEqual(l.grants,[]);subjects.set(l.subject,(subjects.get(l.subject)||0)+1);}
assert.equal(subjects.size,6);assert.ok([...subjects.values()].every(n=>n===2));console.log('12 lesson drafts in six subjects validated');
