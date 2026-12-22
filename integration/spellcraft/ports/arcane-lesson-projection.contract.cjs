'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');
const arc=path.join(root,'integration/arcane-research/core');
const load=p=>require(path.join(arc,p));
const commit=process.env.ARCANE_RESEARCH_SHA;
assert.match(commit??'',/^[a-f0-9]{40}$/);
const files=['curriculum.js','arcana/lessons.js','arcana/lectures.js','mechanica/lessons.js','mechanica/lectures.js',...['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'].map(x=>'scene-data/'+x+'.js')];
require('./arcane-source-pin.cjs').assertApprovedSource(root,commit);
for(const f of files){
 const rel='integration/arcane-research/core/'+f,original=execFileSync('git',['show',commit+':'+rel],{cwd:root,maxBuffer:4*1024*1024});
 if(!['mechanica/lessons.js','mechanica/lectures.js'].includes(f)){assert.deepEqual(fs.readFileSync(path.join(root,rel)),original,rel);continue;}
 const context={module:{exports:{}}};require('node:vm').runInNewContext(original.toString(),context);
 const previous=JSON.parse(JSON.stringify(context.module.exports)),current=JSON.parse(JSON.stringify(load(f)));
 const before=previous['MEC-009'],after=current['MEC-009'];delete previous['MEC-009'];delete current['MEC-009'];
 assert.deepEqual(current,previous,rel);
 for(const k of f.includes('lessons')?['taskId','name','disciplineId','level','relatedEffectIds','leadMentorId','deputyMentorId','learningGoalId','designLearningGoal','revision']:['question','choices','correct'])assert.deepEqual(after[k],before[k],k);
}
function group(lessons,lectures){assert.deepEqual(Object.keys(lessons).sort(),Object.keys(lectures).sort());return Object.fromEntries(Object.entries(lessons).map(([id,lesson])=>[id,{lesson,lecture:lectures[id]}]));}
const groups=[group(load('arcana/lessons'),load('arcana/lectures')),group(load('mechanica/lessons'),load('mechanica/lectures')),...['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'].map(x=>load('scene-data/'+x))];
const curriculum=load('curriculum'),design=require('./research-index').designSnapshot(),{createLessonProjection}=require('./arcane-lesson-projection');
const args={sourceCommit:commit,design,curriculum,groups},project=()=>createLessonProjection(args);
const refs={'MEC-001':'weigh','OPT-001':'mirror','ELE-006':'nodeRead'};
test('all 123 original lessons match actual Spellcraft design; 53 foundations have no design effect',()=>{assert.deepEqual(project().summary,{sourceCommit:commit,tasks:123,disciplines:8,foundations:53,spellApplications:70,references:3,authorizing:false});});
for(const [id,trial] of Object.entries(refs)){
 test(id+' exact original teaching and gated-hint source',()=>{const p=project(),source=groups.find(g=>Object.hasOwn(g,id))[id],c=p.readTeaching(id);assert.equal(c.trial,trial);for(const k of ['name','intro','theory','demo','exercise','book','runeKey','relatedEffectIds','limit','source','leadMentorId','deputyMentorId','designLearningGoal','learningGoalId'])assert.deepEqual(c[k],source.lesson[k],k);assert.deepEqual(c.lecture.paragraphs,source.lecture.paragraphs);assert(!Object.hasOwn(c,'hints'));assert(!Object.hasOwn(c.lecture,'correct'));assert(!Object.hasOwn(c.lecture,'explanation'));assert(Object.isFrozen(c.lecture.paragraphs[0]));for(let level=1;level<=3;level++)assert.equal(p.readHint(id,level),source.lesson.hints[level-1]);});
}
test('no effect invented, no unqualified 120-task installation or extra help',()=>{const p=project();assert.deepEqual(p.readTeaching('MEC-001').relatedEffectIds,[]);assert.deepEqual(p.readTeaching('ELE-006').relatedEffectIds,[]);for(const r of curriculum.filter(r=>!Object.hasOwn(refs,r.id)))assert.throws(()=>p.readTeaching(r.id),/REFERENCE_UNAVAILABLE/);for(const n of [0,4,1.5,'1',null])assert.throws(()=>p.readHint('MEC-001',n),/HELP_LEVEL/);});
test('source mismatch, duplicates, missing tasks, mentor or effect drift fail closed',()=>{assert.throws(()=>createLessonProjection({...args,sourceCommit:'main'}),/SOURCE_COMMIT/);assert.throws(()=>createLessonProjection({...args,groups:[...groups,groups[0]]}),/DUPLICATE/);assert.throws(()=>createLessonProjection({...args,groups:groups.slice(1)}),/COVERAGE/);for(const patch of [{relatedEffectIds:['006']},{leadMentorId:'unknown'},{name:'wrong'},{designLearningGoal:'wrong'}]){assert.throws(()=>createLessonProjection({...args,design:{tasks:design.tasks.map(t=>t.id==='MEC-001'?{...t,...patch}:t)}}),/ARCANE_CONTENT:/);}});
const M=load('mechanica/model'),L=load('labs/core');load('labs/electrica');load('labs/optica');
const original=require('../Valcrest_Research_1.5/electrica/trials');
for(const [id,trial] of Object.entries(refs))test(id+' all three stages compared with the original host solver (not a replacement)',()=>{const model=id==='MEC-001'?M:L,seen=new Set();for(let seed=0;seed<64&&seen.size<3;seed++){const p=model.generate(id,seed,false),stage=p.stage;if(seen.has(stage))continue;seen.add(stage);if(trial==='weigh'){const t=original.weigh(stage,1);assert.deepEqual([p.left,p.arm,p.right],[t.left,t.arm,t.right]);for(let slot=1;slot<=4;slot++)assert.equal(model.check(p,{slot}).ok,original.weigh(stage,slot).win);}else if(trial==='mirror'){const t=original.mirror(stage,1);assert(Math.abs(Math.atan2(t.target.y,t.target.x)*180/Math.PI-p.target)<1e-8);for(let slot=1;slot<=5;slot++)assert.equal(model.check(p,{slot}).ok,original.mirror(stage,slot).win);}else{const t=original.nodeRead(stage);assert.deepEqual([p.all,p.lamp],[t.all,t.lamp]);for(let other=0;other<=12;other++)assert.equal(model.check(p,{other}).ok,other===t.other);}}assert.equal(seen.size,3);});
