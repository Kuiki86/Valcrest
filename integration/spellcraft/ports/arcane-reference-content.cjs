'use strict';
// Build-time only: use the original, exactly pinned Arcane Research source.
// The generated browser artifact carries the projection, not a second source
// of truth. No unverified local replacement or older hint fallback.
const path=require('node:path'),{execFileSync}=require('node:child_process');
const {createLessonProjection}=require('./arcane-lesson-projection');
const {designSnapshot}=require('./research-index');
function loadReferenceContent(sourceCommit=process.env.ARCANE_RESEARCH_SHA){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit??''))throw Error('ARCANE_SOURCE_COMMIT_REQUIRED');
 const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core');
 execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
 const load=p=>require(path.join(arc,p));
 const group=(l,q)=>Object.fromEntries(Object.entries(l).map(([id,lesson])=>[id,{lesson,lecture:q[id]}]));
 const groups=[group(load('arcana/lessons'),load('arcana/lectures')),group(load('mechanica/lessons'),load('mechanica/lectures')),...['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'].map(x=>load('scene-data/'+x))];
 const projection=createLessonProjection({sourceCommit,design:designSnapshot(),curriculum:load('curriculum'),groups});
 const rows=Object.fromEntries(['MEC-001','OPT-001','ELE-006'].map(id=>[id,{teaching:projection.readTeaching(id),hints:[1,2,3].map(n=>projection.readHint(id,n))}]));
 return {sourceCommit,rows};
}
// All 123 attempt-safe lesson rows (task statement, help texts, mentors) from
// the same pinned projection; used by the workshop for structured attempts.
function loadLessonContent(sourceCommit=process.env.ARCANE_RESEARCH_SHA){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit??''))throw Error('ARCANE_SOURCE_COMMIT_REQUIRED');
 const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core');
 execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
 const load=p=>require(path.join(arc,p));
 const group=(l,q)=>Object.fromEntries(Object.entries(l).map(([id,lesson])=>[id,{lesson,lecture:q[id]}]));
 const groups=[group(load('arcana/lessons'),load('arcana/lectures')),group(load('mechanica/lessons'),load('mechanica/lectures')),...['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'].map(x=>load('scene-data/'+x))];
 const projection=createLessonProjection({sourceCommit,design:designSnapshot(),curriculum:load('curriculum'),groups});
 return {sourceCommit,lessons:Object.fromEntries(load('curriculum').map(r=>[r.id,projection.readLesson(r.id)]))};
}
module.exports={loadReferenceContent,loadLessonContent};
