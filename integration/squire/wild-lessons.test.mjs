import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('./wild-lessons.json',import.meta.url),'utf8'));
assert.equal(d.status,'draft');assert.equal(d.lessons.length,10);assert.equal(new Set(d.lessons.map(l=>l.id)).size,10);
for(const l of d.lessons){assert.ok(['Tierkunde','Überleben'].includes(l.skill));assert.ok(l.title&&l.mentorText.length>100&&l.exercise);assert.equal(l.status,'draft');assert.deepEqual(l.grants,[]);}
console.log('10 wilderness lessons validated');
