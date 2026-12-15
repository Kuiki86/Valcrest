'use strict';
const A=require('node:assert/strict'),j=require('./combat_chronicle'),c=require('./cast_engine'),sse=require('./status_source_engine'),d=require('./damage_engine');let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name)}
const actor=(x,y)=>({hp:40,maxHp:40,mana:20,actions:3,position:{x,y},learnedFusions:[],progress:{coreMastery:{},fusionMastery:{},characterLevel:20},harmony:50});
const state=()=>j.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(0,0),foe:actor(2,2)},effects:{},receipts:{},outbox:[]},'battle');
const req=(s,extra={})=>({id:'apply',expectedRevision:s.revision,source:{sourceKind:'weapon',sourceId:'hero',ownerId:'hero',originId:'dagger',castId:'strike1'},targetId:'foe',statusId:'poisoned',profile:{duration:3,blocksMovement:false,periodic:{amount:7,element:'phys'}},hostCheck:{authorized:true,originConfirmed:true,visible:true,applied:true},...extra});
function good(fn,s,r){const b=structuredClone(s),x=fn(s,r);A.ok(x.ok,x.code);A.deepEqual(s,b);return x;}
function bad(fn,s,r,code){const b=structuredClone(s),x=fn(s,r);A.equal(x.ok,false);A.equal(x.code,code);A.equal(x.state,s);A.deepEqual(s,b);A.deepEqual(x.events,[]);}
const apply=(s,extra={})=>good(sse.apply,s,req(s,extra));const tick=s=>good(sse.targetTurn,s,{id:'tick',expectedRevision:s.revision,targetId:'foe',hostCheck:{authorized:true}});
const source=(kind)=>({sourceKind:kind,sourceId:['trap','environment'].includes(kind)?'hazard1':'hero',ownerId:['trap','environment'].includes(kind)?null:'hero',originId:'origin1',castId:'action1',...(kind==='spell'?{spellId:'funke'}:{})});
for(const kind of ['weapon','spell','trap','boss','environment','creature'])test(kind+' uses common tick, exact source and no creature scaling',()=>{let s=apply(state(),{source:source(kind)}).state;const x=tick(s);A.equal(x.receipt.totalHpLoss,7);const e=x.state.chronicle.entries.find(e=>e.type==='damage.applied');A.equal(e.sourceKind,kind);A.equal(e.originId,'origin1');A.equal(e.sourceId,source(kind).sourceId);A.equal(e.spellId,kind==='spell'?'funke':undefined);});
test('source can disappear before tick',()=>{let s=apply(state()).state;delete s.actors.hero;A.equal(tick(s).receipt.totalHpLoss,7);});
test('same transport ID replay after save',()=>{let s=state(),r=req(s),x=apply(s);let y=sse.apply(JSON.parse(JSON.stringify(x.state)),r);A.ok(y.replayed);A.deepEqual(y.events,[]);});
test('new ID cannot repeat canonical application',()=>{let s=apply(state()).state;bad(sse.apply,s,req(s,{id:'duplicate'}),'STATUS_APPLICATION_USED');});
test('resisted application cannot be retried',()=>{let s=apply(state(),{hostCheck:{...req(state()).hostCheck,applied:false}}).state;A.equal(s.creatureStatuses,undefined);bad(sse.apply,s,req(s,{id:'again'}),'STATUS_APPLICATION_USED');});
test('hidden source rejected',()=>{let s=state();bad(sse.apply,s,req(s,{hostCheck:{...req(s).hostCheck,visible:false}}),'STATUS_SOURCE_HOST_REQUIRED');});
test('protected target rejected',()=>{let s=state();s.arena.protected=[{x:2,y:2}];bad(sse.apply,s,req(s),'STATUS_TARGET_UNAVAILABLE');});
test('invalid tick amount rejected',()=>{let s=state();bad(sse.apply,s,req(s,{profile:{duration:3,blocksMovement:false,periodic:{amount:-1,element:'phys'}}}),'INVALID_STATUS_PROFILE');});
test('unknown actor rejected',()=>{let s=state();bad(sse.apply,s,req(s,{source:{...source('weapon'),sourceId:'missing',ownerId:'missing'}}),'INVALID_STATUS_ACTOR');});
test('longer existing status not replaced or stacked',()=>{let s=apply(state()).state;let x=apply(s,{id:'two',source:source('trap'),profile:{duration:2,blocksMovement:false,periodic:{amount:30,element:'phys'}}});A.equal(x.receipt.replaced,false);A.equal(tick(x.state).receipt.totalHpLoss,7);});
test('longer new status replaces with correct provenance',()=>{let s=apply(state()).state;let x=apply(s,{id:'two',source:source('trap'),profile:{duration:4,blocksMovement:false,periodic:{amount:9,element:'phys'}}});A.equal(x.receipt.replaced,true);A.equal(tick(x.state).receipt.totalHpLoss,9);});
test('direct periodic bypass blocked',()=>{let s=apply(state()).state;bad((s,r)=>d.hit(s,r,null,false,'poisoned'),s,{id:'fake',expectedRevision:s.revision,sourceId:'hero',targetId:'foe',castId:'strike1',spellId:null,damage:7,element:'phys',delivery:'direct',magical:false,canContinue:false,counterSucceeded:false},'PERIODIC_SCHEDULER_REQUIRED');});
test('same status round shared across origins',()=>{let s=tick(apply(state()).state).state;bad(sse.targetTurn,s,{id:'other',expectedRevision:s.revision,targetId:'foe',hostCheck:{authorized:true}},'CREATURE_STATUS_TURN_USED');});
test('weapon status no invented spell name',()=>{let x=tick(apply(state()).state);A.ok(!x.state.chronicle.entries.some(e=>e.spellId==='G-026'));});
test('duration-only movement block',()=>{let s=apply(state(),{statusId:'webbed',profile:{duration:2,blocksMovement:true}}).state;A.equal(sse.policy(s,'foe').movement,false);A.equal(tick(s).receipt.ticks,0);});
console.log(`RESULT ${n}/${n} global status source tests passed`);
