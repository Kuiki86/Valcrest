'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {connectSpellcraft}=require('./spellcraft-provider.cjs');
test('provider remains dormant by default',()=>assert.throws(()=>connectSpellcraft(),/RESEARCH_DISABLED/));
test('requires canonical ports',()=>assert.throws(()=>connectSpellcraft({enabled:true}),/SPELLCRAFT_PORTS_REQUIRED/));
test('original model and lesson coverage delegated without new rules',()=>{
 const design={revision:'test'},sourceCommit='a'.repeat(40),catalogRevision='test';
 const projection={summary:{tasks:123},readLesson:()=>null};
 const practical=[],teachingPractical=[];
 const r=connectSpellcraft({enabled:true,design,sourceCommit,catalogRevision,practical,teachingPractical,
 createLessonProjection(args){assert.equal(args.design,design);assert.equal(args.sourceCommit,sourceCommit);assert.equal(args.curriculum.length,123);assert.equal(args.groups.reduce((n,g)=>n+Object.keys(g).length,0),123);return projection;},
 createStructuredResearch(args){assert.equal(args.sourceCommit,sourceCommit);assert.equal(args.design,design);assert.equal(args.catalogRevision,catalogRevision);assert.equal(args.lessons,projection.readLesson);assert.equal(args.practical,practical);assert.equal(args.teachingPractical,teachingPractical);assert.equal(new Set(args.models.flatMap(m=>m.ids)).size,123);return {list:()=>Array(120).fill(null)};}});
 assert.equal(r.projection,projection);
});
