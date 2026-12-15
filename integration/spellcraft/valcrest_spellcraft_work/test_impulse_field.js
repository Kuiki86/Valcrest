'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),e=require('./effect_engine'),i=require('./impulse_field');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(x,y)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x,y},progress:{coreMastery:{'005':5,verwirrung:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(6,5),other:actor(8,8)},effects:{},receipts:{},outbox:[]},'field-test');}
function req(s,extra={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId:'005',rank:5,center:{x:4,y:5},mode:'pull',hostCheck:{authorized:true,lineOfSight:true},...extra};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(s=state(),extra={}){return good(c.cast,s,req(s,extra));}
function resolve(s,extra={}){return {id:'resolve'+s.revision,expectedRevision:s.revision,targetId:'foe',hostCheck:{authorized:true,singleCell:true,resisted:false,immune:false,protected:false},...extra};}
test('all ranks canonical cost and concentration',()=>{for(let rank=1;rank<=5;rank++){let s=cast(state(),{rank});A.equal(s.actors.hero.mana,36);A.equal(e.concentration(s,'hero')[0].remaining,i.rules(rank).duration);}});
test('pull stops at center without damage; no duplicate resolution',()=>{let s=cast();s=good(i.resolve,s,resolve(s));A.deepEqual(s.actors.foe.position,{x:4,y:5,z:0});A.equal(s.actors.foe.hp,20);bad(i.resolve,s,resolve(s));});
test('push and wall collision use global force',()=>{let s=state();s.arena.blocked=[{x:7,y:5}];s=cast(s,{mode:'push'});s=good(i.resolve,s,resolve(s));A.equal(s.actors.foe.position.x,6);A.ok(s.chronicle.entries.some(e=>e.type==='collision'));});
test('resisted movement and nullzone suppress',()=>{let s=cast(),r=resolve(s);r.hostCheck.resisted=true;s=good(i.resolve,s,r);A.equal(s.actors.foe.position.x,6);s=good(c.advanceRound,s,{id:'t',expectedRevision:s.revision});s=good(e.transition,s,{id:'zone',expectedRevision:s.revision,kind:'nullzone',cells:[{x:4,y:5}]});s=good(i.resolve,s,resolve(s));A.equal(s.actors.foe.position.x,6);});
test('opposing fields cancel',()=>{let s=cast();s=cast(s,{actorId:'other',mode:'push'});A.deepEqual(i.net(s,s.actors.foe.position),{x:0,y:0});s=good(i.resolve,s,resolve(s));A.equal(s.actors.foe.position.x,6);});
test('IV moves center; only V switches direction; once per round',()=>{for(const rank of [4,5]){let s=cast(state(),{rank});const r={id:'a',expectedRevision:s.revision,actorId:'hero',effectId:'impulse-field-c0',center:{x:5,y:5},hostCheck:{authorized:true}};if(rank===4)bad(i.adjust,s,{...r,mode:'push'});s=good(i.adjust,s,{...r,...(rank===5?{mode:'push'}:{})});bad(i.adjust,s,{...r,id:'b',expectedRevision:s.revision});}});
test('range invalid anchor and occupied concentration fail atomically',()=>{let s=state();bad(c.cast,s,req(s,{rank:1,center:{x:9,y:9}}));s.arena.blocked=[{x:4,y:5}];bad(c.cast,s,req(s));s=cast();bad(c.cast,s,req(s));});
test('expiry and close clear concentration',()=>{let s=cast(state(),{rank:1});for(let k=0;k<4;k++)s=good(c.advanceRound,s,{id:'tick'+k,expectedRevision:s.revision});A.equal(e.concentration(s,'hero').length,0);s=cast();s=good(j.close,s,{combatId:'field-test',outcome:'victory',expectedRevision:s.revision});A.equal(e.concentration(s,'hero').length,0);});
console.log(n+' impulse field test groups passed');
