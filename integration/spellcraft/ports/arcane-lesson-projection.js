'use strict';
// Read-only teaching projection. Inputs must come from the trusted, pinned research source.
// This grants no assignment, solver authority, XP or save access. Teaching examples may
// contain fixed worked solutions: never use this as a live attempt prompt or automatically expose hints.
function createLessonProjection({sourceCommit,design,curriculum,groups}){
 const fail=msg=>{throw Error('ARCANE_CONTENT:'+msg);};
 const check=(v,msg)=>{if(!v)fail(msg);};
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const str=v=>typeof v==='string'&&v.trim().length>0;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;};
 check(typeof sourceCommit==='string'&&/^[a-f0-9]{40}$/.test(sourceCommit),'SOURCE_COMMIT');
 check(Array.isArray(design?.tasks)&&design.tasks.length===123&&Array.isArray(curriculum)&&curriculum.length===123&&Array.isArray(groups),'COVERAGE');
 const pairs=new Map(),catalog=new Map(),references=new Map([['MEC-001','weigh'],['OPT-001','mirror'],['ELE-006','nodeRead']]);
 for(const g of groups){check(plain(g),'GROUP');for(const [id,p] of Object.entries(g)){check(!pairs.has(id),'DUPLICATE:'+id);pairs.set(id,p);}}
 for(const t of design.tasks){check(str(t.id)&&!catalog.has(t.id),'DESIGN_ID');catalog.set(t.id,t);}
 check(pairs.size===123&&catalog.size===123,'COVERAGE');
 const seen=new Set(),disciplines=new Set(),rows=new Map(),lessons=new Map();let foundations=0;
 for(const r of curriculum){
  const id=r.id,t=catalog.get(id),p=pairs.get(id),l=p?.lesson,q=p?.lecture;
  check(!seen.has(id)&&t&&plain(l)&&plain(q),'TASK:'+id);seen.add(id);
  check(l.taskId===id&&l.learningGoalId===id+'-goal'&&l.name===r.name&&r.name===t.name&&l.level===r.level&&r.level===t.level&&l.disciplineId===t.disciplineId,'IDENTITY:'+id);
  for(const k of ['designLearningGoal','leadMentorId','deputyMentorId'])check(str(l[k])&&l[k]===t[k],'DESIGN_'+k+':'+id);
  check(Array.isArray(l.relatedEffectIds)&&same(l.relatedEffectIds,t.relatedEffectIds),'EFFECTS:'+id);
  for(const k of ['revision','intro','theory','demo','exercise','book','source','limit'])check(str(l[k]),'TEXT_'+k+':'+id);
  check(Array.isArray(l.hints)&&l.hints.length===3&&l.hints.every(str),'HINTS:'+id);
  check(Array.isArray(l.runeKey)&&l.runeKey.every(x=>Array.isArray(x)&&x.length===3&&x.every(str)),'RUNES:'+id);
  check(str(q.method)&&Array.isArray(q.paragraphs)&&q.paragraphs.length===3&&q.paragraphs.every(x=>Array.isArray(x)&&x.length===2&&x.every(str)),'LECTURE:'+id);
  check(str(q.question)&&Array.isArray(q.choices)&&q.choices.every(str)&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length&&str(q.explanation),'LECTURE_QUESTION:'+id);
  disciplines.add(l.disciplineId);if(!l.relatedEffectIds.length)foundations++;
  // Attempt-safe fields only: task statement (no worked demo), the three
  // original help texts for the native help transaction, and mentors.
  lessons.set(id,freeze({taskId:id,name:l.name,level:l.level,disciplineId:l.disciplineId,lessonRevision:l.revision,exercise:l.exercise,limit:l.limit,leadMentorId:l.leadMentorId,deputyMentorId:l.deputyMentorId,hints:clone(l.hints)}));
  if(references.has(id)){
   const content={taskId:id,trial:references.get(id),sourceCommit,lessonRevision:l.revision,disciplineId:l.disciplineId,learningGoalId:l.learningGoalId,designLearningGoal:l.designLearningGoal,relatedEffectIds:l.relatedEffectIds,level:l.level,leadMentorId:l.leadMentorId,deputyMentorId:l.deputyMentorId,name:l.name,intro:l.intro,theory:l.theory,demo:l.demo,exercise:l.exercise,book:l.book,runeKey:l.runeKey,limit:l.limit,source:l.source,lecture:{method:q.method,paragraphs:q.paragraphs,question:q.question,choices:q.choices}};
   rows.set(id,freeze(clone({content,hints:l.hints})));
  }
 }
 check(seen.size===123&&disciplines.size===8&&foundations===53&&rows.size===3,'COVERAGE');
 function reference(id){check(rows.has(id),'REFERENCE_UNAVAILABLE:'+id);return rows.get(id);}
 return Object.freeze({summary:freeze({sourceCommit,tasks:seen.size,disciplines:disciplines.size,foundations,spellApplications:seen.size-foundations,references:rows.size,authorizing:false}),readTeaching:id=>reference(id).content,readHint:(id,level)=>{check(Number.isInteger(level)&&level>=1&&level<=3,'HELP_LEVEL');return reference(id).hints[level-1];},
  readLesson:id=>{check(lessons.has(id),'LESSON_UNAVAILABLE:'+id);return lessons.get(id);},
  readLessonHint:(id,level)=>{check(lessons.has(id)&&Number.isInteger(level)&&level>=1&&level<=3,'HELP_LEVEL');return lessons.get(id).hints[level-1];}});
}
module.exports={createLessonProjection};
