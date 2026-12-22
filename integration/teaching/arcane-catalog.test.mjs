import A from 'node:assert/strict';
import fs from 'node:fs';
import {buildTeachingPacket} from '../../data/teaching/teacher-context.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{buildCatalog}=require('./build-arcane-catalog.cjs');
const sourceCommit='a'.repeat(40);
const ids=Array.from({length:123},(_,i)=>'CASE-'+(i+1));
const rows=Object.fromEntries(ids.map(id=>[id,{taskId:id,name:'Test '+id,revision:'r1',theory:'General theory '+id,limit:'Model limit '+id,demo:'SECRET_DEMO',exercise:'SECRET_EXERCISE',hints:['SECRET_HINT'],answer:'SECRET_ANSWER'}]));
const lessons=Object.fromEntries(ids.map(id=>[id,{name:rows[id].name,lessonRevision:'r1'}]));
let c=buildCatalog({sourceCommit,lessons,groups:[rows],reviewed:{courseId:'arcane-research',lessons:[],sources:[],passages:[]}});
A.equal(c.lessons.length,123);A.equal(c.passages.length,246);
A.doesNotMatch(JSON.stringify(c),/SECRET_|reviewedOn/);
A.throws(()=>buildCatalog({sourceCommit,lessons,groups:[rows,rows],reviewed:{courseId:'arcane-research',lessons:[],sources:[],passages:[]}}),/DUPLICATE/);
if(process.argv[2])c=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
A.equal(c.lessons.length,123);
for(const l of c.lessons){
 const access={runId:'R1',slot:1,revision:0,sessionId:'T1',courseId:c.courseId,lessonId:l.id,mentorName:'Magister Test',allowedLessonIds:[l.id]};
 const packet=buildTeachingPacket({access,question:'Was ist die Theorie?',catalog:c});
 A.equal(packet.lesson.mentorName,'Magister Test');
 A.ok(packet.evidence.some(x=>x.domain==='canon'&&x.source.publication),l.id);
 A.ok(packet.evidence.every(x=>x.lessonId===l.id),l.id);
 A.ok(packet.evidence.filter(x=>x.source.publication).every(x=>!Object.hasOwn(x.source,'reviewedOn')&&/^[a-f0-9]{40}$/.test(x.source.sourceCommit)));
}
const first=c.lessons.find(l=>l.status==='published-canon'),fake=structuredClone(c);
for(const p of fake.passages)if(p.lessonId===first.id)p.domain='real';
const access={runId:'R1',slot:1,revision:0,sessionId:'T1',courseId:c.courseId,lessonId:first.id,allowedLessonIds:[first.id]};
A.deepEqual(buildTeachingPacket({access,question:'Theorie?',catalog:fake}).evidence,[],'unreviewed canon cannot masquerade as real evidence');
console.log('PASS 123 teacher lesson contexts, canon provenance, isolation and no invented review');
