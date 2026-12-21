'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const N=require('../nexus2/model'),C=require('../nexus2/catalog');
const {revision,generateThemedReview:gen,projectThemedReviewBoard:project,checkThemedReview:check}=require('./nexus-themed-review.cjs');
const specs=[
 {type:0,tier:1,chain:['ELE4','ELE5','ELE6']},
 {type:1,tier:2,chain:['ALC3','ALC4','ALC5','ALC6'],branch:'ELE1'},
 {type:2,tier:2,chain:['THE1','THE2','THE3']},
 {type:3,tier:2,aspects:['ELE3','ELE4','ELE5']},
 {type:4,tier:2,chain:['ALC2','ALC3','ALC4','ALC5']},
 {type:5,tier:2,chain:['ALC2','ALC3','ALC4','ALC5']},
 {type:6,tier:2,chain:['ELE4','ELE5','ELE6']},
 {type:7,tier:2,aspects:['THE6','THE7','THE8']},
 {type:8,tier:2,aspects:['ELE3','ELE4','ELE5']},
 {type:9,tier:3,chain:['ALC2','ALC3','ALC4','ALC5','ALC6'],branch:'ELE1'},
 // Actual existing advanced topology referenced by the established generator.
 {type:9,tier:4,chain:['ELE2','ELE3','ELE5','THE2','MAT1','THE5','THE4'],alternate:'THE3',branch:'THE6'}
];
test('all ten types dispatch deterministically and expose no solution-specific metadata',()=>{
 for(const data of specs){
  const spec={...data,seed:9},p=gen(spec),client=project(spec),s=N.solve(p);
  A.equal(client.revision,revision);A.equal(client.type,spec.type);
  A.equal(Object.hasOwn(client,'pairs'),false);A.equal(Object.hasOwn(client,'chain'),false);A.equal(Object.hasOwn(client,'alternate'),false);A.equal(Object.hasOwn(client,'aspects'),false);
  A.deepEqual(Object.keys(client.theme),['kind']);A.ok(s.solutions.every(a=>check(spec,a).ok));A.deepEqual(project(spec),client);
  A.throws(()=>N.check(client,s.solutions[0]),/NEXUS_REVISION/);
  // Client display alterations do not change checking of the trusted spec.
  client.fixed={};client.slots={};client.budget=999;
  A.equal(check(spec,s.solutions[0]).ok,true);
 }
});
test('rejects unknown / conflicting spec fields and disallows forged result or board payloads',()=>{
 const valid={...specs[0],seed:0};
 for(const extra of [{board:{}},{answer:{}},{xp:50},{alternate:'ELE7'},{branch:'ELE7'},{aspects:['ELE4','ELE5','ELE6']},{result:'ok'}])A.throws(()=>gen({...valid,...extra}),/NEXUS_REVIEW_FIELDS/);
 A.throws(()=>gen({...valid,type:'0'}),/NEXUS_REVIEW_SPEC/);
 A.throws(()=>gen(null),/NEXUS_REVIEW_SPEC/);
 A.equal(check(valid,{'invalid-coordinate':'ELE5'}).valid,false);
 A.equal(C.legacyAspects.length,64);A.equal(C.aspects.length,110);
});
