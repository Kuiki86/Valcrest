'use strict';
const A=require('node:assert/strict'),a=require('./attribute_engine'),m=require('./manipulation_engine'),j=require('./combat_chronicle');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const base={STR:10,GES:8},mod=(sourceId,category,delta,active=true)=>({sourceId,category,delta,active});const policy={allowedKeys:['STR','GES'],stacking:'sum'};
test('attribute projection never changes base and allows negative deltas',()=>{A.deepEqual(a.project(base,[mod('form','form',{STR:-6,GES:4})],policy),{STR:4,GES:12});A.deepEqual(base,{STR:10,GES:8});});
test('inactive modifiers ignored',()=>A.deepEqual(a.project(base,[mod('x','buff',{STR:10},false)],policy),base));
test('explicit strongest per category and opposite signs',()=>A.deepEqual(a.project(base,[mod('a','buff',{STR:2}),mod('b','buff',{STR:3}),mod('c','curse',{STR:-1}),mod('d','buff',{STR:-2})],{...policy,stacking:'strongest-per-category'}),{STR:10,GES:8}));
test('no stacking default and no unapproved attribute keys',()=>{A.throws(()=>a.project(base,[],{allowedKeys:['STR']}),/INVALID_ATTRIBUTE_POLICY/);A.throws(()=>a.project(base,[mod('x','buff',{HP:10})],policy),/INVALID_ATTRIBUTE_MODIFIER/);});
test('duplicate modifier source rejected',()=>A.throws(()=>a.project(base,[mod('x','buff',{STR:1}),mod('x','buff',{STR:1})],policy),/INVALID_ATTRIBUTE_MODIFIER/));
const actor=(x,y)=>({hp:20,maxHp:20,mana:20,actions:3,position:{x,y},progress:{},learnedFusions:[],harmony:50});function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),enemy:actor(8,8)},effects:{},receipts:{},outbox:[]},'test');}
const req={actorId:'hero',object:{uid:'obj',revision:'r1',position:{x:2,y:1},mass:3},operation:'move',destination:{x:4,y:1},range:4,maxMass:4,hostCheck:{authorized:true,accessible:true,permissionGranted:true,lineOfSight:true,pathClear:true,unattached:true}};
test('manipulation returns revision-bound object plan only',()=>{let s=state(),before=structuredClone(s);A.deepEqual(m.plan(s,req),{uid:'obj',revision:'r1',operation:'move',from:{x:2,y:1,z:0},to:{x:4,y:1,z:0}});A.deepEqual(s,before);});
test('no bypass of permission or attached equipment',()=>{for(const k of ['accessible','permissionGranted','lineOfSight','pathClear','unattached'])A.equal(m.plan(state(),{...req,hostCheck:{...req.hostCheck,[k]:false}}),null);});
test('mass and range explicitly supplied',()=>{A.equal(m.plan(state(),{...req,maxMass:2}),null);A.equal(m.plan(state(),{...req,range:2}),null);});
test('blocked path and null zone prevent move',()=>{let s=state();s.arena.blocked=[{x:3,y:1}];A.equal(m.plan(s,req),null);s=state();s.arena.nullzone=[{x:3,y:1}];A.equal(m.plan(s,req),null);});
test('no damage or inventory result from interaction',()=>A.deepEqual(m.plan(state(),{...req,operation:'interact',destination:null}),{uid:'obj',revision:'r1',operation:'interact',from:{x:2,y:1,z:0}}));
console.log(n+' attribute/manipulation test groups passed');
