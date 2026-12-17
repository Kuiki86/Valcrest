import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const c=load('./liber-naturalis-curriculum.json'),lessons=c.disciplines.flatMap(d=>d.lessons);
assert.equal(c.status,'editorial_draft_not_runtime');
assert.equal(c.disciplines.length,14);assert.equal(lessons.length,104);
const ids=new Set(lessons.map(l=>l.id));assert.equal(ids.size,104);
const legacy=[...load('./wild-lessons.json').lessons,...load('./wild-martial-lessons.json').lessons];
const mapped=lessons.flatMap(l=>l.legacy);assert.equal(mapped.length,14);assert.equal(new Set(mapped).size,14);
assert.deepEqual(mapped.sort(),legacy.filter(l=>l.id.startsWith('WILD-')||/^WML-0[1-4]$/.test(l.id)).map(l=>l.id).sort());
const seen=new Set();for(const l of lessons){assert.ok(l.title&&l.objective);assert.ok(l.level>=1&&l.level<=5);assert.ok(l.prerequisites.every(p=>seen.has(p)));seen.add(l.id);assert.ok(l.sourceLeads.every(s=>Object.hasOwn(c.sources,s)));assert.ok(['outline','draft_text'].includes(l.contentStatus));if(l.contentStatus==='draft_text'){assert.ok(l.textPath);const t=readFileSync(new URL('../'+l.textPath.replace('integration/',''),import.meta.url),'utf8');assert.ok(t.split(/\s+/).length>=1000);assert.ok(l.sourceLeads.length>0);}assert.deepEqual(l.grants,[]);assert.ok(l.wordTarget.min>=1000&&l.wordTarget.max>=l.wordTarget.min);}
assert.equal(c.variantPolicy.easy,'first');assert.equal(c.variantPolicy.deterministic,true);
console.log('PASS Liber Naturalis: 104 editorial outlines, 14 legacy mappings, prerequisite/source references, no grants');
