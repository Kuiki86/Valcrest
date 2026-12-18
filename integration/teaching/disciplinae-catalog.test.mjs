import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildTeachingPacket,createTeachingSession} from '../../data/teaching/teacher-context.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const c=read('../../data/teaching/catalogs/liber-disciplinae.json');
const from=name=>read('../squire/'+name+'.json').lessons;
const wild=from('wild-lessons'),church=from('church-curriculum'),philosophy=from('philosophy-curriculum'),practice=from('wild-martial-lessons');
const available=[...wild,...church.filter(l=>l.proposedTier==='Grundwissen'),...philosophy,...practice];
const ids=available.map(l=>l.id);
const expected=['WILD-L01','WILD-L02','WILD-L04','WILD-L05','WILD-L08','WILD-L09','CH-theology-1','CH-philosophy-2','PH-justice-1','PH-courage-1','PH-steadfastness-1','PH-wisdom-1'];
assert.equal(ids.length,56);
assert.deepEqual(c.lessons.map(l=>l.id).sort(),expected.sort());
const source=new Map(c.sources.map(s=>[s.id,s]));
assert.equal(source.size,c.sources.length);
const access=(lessonId,allowedLessonIds=ids)=>({runId:'knappe-fixture',slot:1,revision:0,sessionId:'lesson-fixture',courseId:c.courseId,lessonId,allowedLessonIds});
for(const l of c.lessons){
 const original=available.find(x=>x.id===l.id);
 assert.ok(original);assert.equal(l.title,original.title);
 assert.equal(original.status,'draft','native draft itself is not approved by evidence');
 assert.equal(l.status,'approved');
 const packet=buildTeachingPacket({access:access(l.id,[l.id]),question:'Erkläre die Theorie dieser Lehre.',catalog:c});
 assert.ok(packet.evidence.length>0,l.id);
 assert.equal(packet.lesson.id,l.id);
 for(const e of packet.evidence){
  assert.equal(e.lessonId,l.id);assert.equal(e.domain,source.get(e.source.id).domain);
  assert.ok(['real','historical'].includes(e.domain),'no draft canon');
  assert.match(e.source.url,/^https:\/\//);assert.match(e.source.reviewedOn,/^\d{4}-\d{2}-\d{2}$/);
  for(const field of ['mentorText','objective','exercise','rubric','solution','answer','seed','grants'])assert.ok(!(field in e));
  assert.equal(e.text,c.passages.find(p=>p.id===e.id).text);
 }
}
for(const p of c.passages){assert.ok(expected.includes(p.lessonId));assert.ok(source.has(p.sourceId));assert.equal(p.status,'approved')}
assert.equal(new Set(c.passages.map(p=>p.id)).size,c.passages.length);
assert.ok(!c.lessons.some(l=>church.some(ch=>ch.id===l.id&&ch.proposedTier!=='Grundwissen')||practice.some(p=>p.id===l.id)));
let calls=0;
for(const lessonId of ['WILD-L03','CH-soul-1','PH-sacrifice-2','WML-01']){
 const sess=createTeachingSession({readAccess:()=>access(lessonId),readCatalog:async()=>c,request:async()=>{calls++;throw Error('must not call provider')}});
 assert.equal((await sess.ask('Erkläre mir die Lehre.')).status,'insufficient');
}
assert.equal(calls,0);
assert.throws(()=>buildTeachingPacket({access:access('CH-theology-1',['WILD-L01']),question:'Licht?',catalog:c}),/TEACH_CONTEXT/);
assert.throws(()=>buildTeachingPacket({access:access('CH-theology-3',ids),question:'Meisterschaft?',catalog:c}),/TEACH_CONTEXT/);
console.log('PASS Liber Disciplinae: '+c.lessons.length+' existing lessons, '+c.sources.length+' source records, '+c.passages.length+' passages; no draft/locked mastery or exam grants');
