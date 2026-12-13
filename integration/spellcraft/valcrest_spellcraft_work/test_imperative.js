'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),e=require('./effect_engine'),d=require('./damage_engine'),i=require('./imperative_engine');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(x,y)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x,y},progress:{coreMastery:{'018':5,verwirrung:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(2,1),other:actor(3,1),far:actor(9,9)},effects:{},receipts:{},outbox:[]},'imperative-test');}
function req(s,extra={}){const command=extra.command??'halt';return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId:'018',rank:5,targetId:'foe',command,choiceId:'option',hostCheck:{authorized:true,targetPerceived:true,understands:true,hasWill:true,targetHostile:true,resisted:false,immune:false,hidden:false,options:[{id:'option',command,safe:true,accessAuthorized:true,allowed:true,available:true}]},...extra};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);A.deepEqual(v.events,[]);}
function cast(s=state(),extra={}){return good(c.cast,s,req(s,extra));}
function begin(s){return good(i.beginTurn,s,{id:'begin'+s.revision,expectedRevision:s.revision,targetId:'foe',effectId:i.active(s,'foe').id,hostCheck:{authorized:true,nextRegularTurn:true,actorId:'foe',turnId:'turn1'}});}
function finish(s,extra={}){if(!i.active(s,'foe').turn)s=begin(s);return good(i.finishTurn,s,{id:'end'+s.revision,expectedRevision:s.revision,targetId:'foe',effectId:i.active(s,'foe').id,hostCheck:{authorized:true,turnId:"turn1",regularOpportunity:true,targetTurnEnded:true},...extra});}
test('all mastery unlocks, canonical cost and no direct action',()=>{for(let rank=1;rank<=5;rank++)for(const command of i.rules(rank).commands){const s=cast(state(),{rank,command});A.equal(s.actors.hero.mana,37);A.equal(s.actors.foe.actions,10);A.equal(s.actors.foe.hp,20);A.equal(i.policy(begin(s),'foe').command,command);A.equal(e.concentration(s,'hero').length,0);A.equal(s.chronicle.entries.some(x=>x.type==='action.resolved'),false);}});
test('rank, range and host safety gate cast atomically',()=>{let s=state();bad(c.cast,s,req(s,{rank:1,command:'schlaf'}));bad(c.cast,s,req(s,{targetId:'far'}));for(const flag of ['safe','accessAuthorized','allowed','available']){const r=req(s);r.hostCheck.options[0][flag]=false;bad(c.cast,s,r);}for(const flag of ['authorized','targetPerceived','understands','hasWill','targetHostile']){const r=req(s);r.hostCheck[flag]=false;bad(c.cast,s,r);}});
test('resistance and immunity consume mana without control',()=>{for(const flag of ['resisted','immune']){const s=state(),r=req(s);r.hostCheck[flag]=true;const v=good(c.cast,s,r);A.equal(v.actors.hero.mana,37);A.equal(i.active(v,'foe'),null);A.equal(v.chronicle.entries.at(-1).type,'imperative.resisted');}});
test('same command immunity is target-wide; replay is idempotent',()=>{let s=state(),r=req(s),v=good(c.cast,s,r);A.ok(c.cast(v,r).replayed);bad(c.cast,v,req(v,{command:'komm'}));v=finish(v);bad(c.cast,v,req(v,{actorId:'other'}));for(let k=0;k<2;k++)v=good(c.advanceRound,v,{id:'tick'+k,expectedRevision:v.revision});A.ok(c.cast(v,req(v,{actorId:'other'})).ok);});
test('turn without evidence ends without inventing action',()=>{let s=finish(cast());A.equal(i.active(s,'foe'),null);A.ok(s.chronicle.entries.some(x=>x.type==='imperative.unfulfilled'));A.ok(!s.chronicle.entries.some(x=>x.type==='imperative.fulfilled'));});
test('invalid evidence rejected atomically',()=>{let s=cast();bad(i.finishTurn,s,{id:'bad',expectedRevision:s.revision,targetId:'foe',effectId:i.active(s,'foe').id,hostCheck:{authorized:true,turnId:"turn1",regularOpportunity:true,targetTurnEnded:true},actionSeq:1});});
test('sleep ends only on actual damage',()=>{let s=cast(state(),{command:'schlaf'});s=good(d.hit,s,{id:'hit',expectedRevision:s.revision,sourceId:'other',targetId:'foe',damage:3,element:'phys',delivery:'area',magical:false,canContinue:false,counterSucceeded:false});A.equal(s.actors.foe.hp,17);A.equal(i.active(s,'foe'),null);A.ok(s.chronicle.entries.some(x=>x.reason==='woken-by-damage'));});
test('dispel, nullzone and combat close terminate',()=>{for(const kind of ['dispel','nullzone','close']){let s=cast();s=kind==='close'?good(j.close,s,{combatId:'imperative-test',expectedRevision:s.revision,outcome:'victory'}):good(e.transition,s,{id:'end',expectedRevision:s.revision,kind,...(kind==='dispel'?{effectId:i.active(s,'foe').id,succeeded:true}:{cells:[{x:2,y:1}]})});A.equal(i.active(s,'foe'),null);}});
test('round changes preserve pending command',()=>{let s=cast();for(let k=0;k<2;k++)s=good(c.advanceRound,s,{id:'tick'+k,expectedRevision:s.revision});A.ok(i.active(s,'foe'));});
test('canonical host action is acknowledged exactly once without double damage',()=>{let s=begin(cast());const eid=i.active(s,'foe').id;j.recordHost(s,'performed',[{type:'action.resolved',committed:true,actorId:'foe',effectId:eid,abilityId:'option',profileId:'halt',outcome:'performed'}]);s=finish(s,{actionSeq:s.chronicle.entries.length});A.ok(s.chronicle.entries.some(x=>x.type==='imperative.fulfilled'));A.equal(s.actors.foe.hp,20);A.equal(s.chronicle.entries.filter(x=>x.type==='action.resolved').length,1);});
test('private command and host action never enter narrator projection',()=>{let s=state(),r=req(s);r.hostCheck.hidden=true;s=begin(good(c.cast,s,r));const eid=i.active(s,'foe').id;j.recordHost(s,'private-action',[{type:'action.resolved',committed:true,actorId:'foe',effectId:eid,abilityId:'option',profileId:'halt',outcome:'performed',hidden:true}]);s=finish(s,{actionSeq:s.chronicle.entries.length});A.deepEqual(j.visibleEntries(s,()=>true),[]);});
test('previous round action cannot satisfy a new turn',()=>{
 const s=begin(cast()),eid=i.active(s,'foe').id;
 j.recordHost(s,'old',[{type:'action.resolved',committed:true,actorId:'foe',effectId:eid,abilityId:'option',profileId:'halt',outcome:'performed'}]);
 s.chronicle.round++;
 bad(i.finishTurn,s,{id:'late',expectedRevision:s.revision,targetId:'foe',effectId:eid,hostCheck:{authorized:true,turnId:"turn1",regularOpportunity:true,targetTurnEnded:true},actionSeq:s.chronicle.entries.length});
});

test('same round stale evidence, wrong turn, immediate completion and replay',()=>{
 const s=cast(),eid=i.active(s,'foe').id;
 const action={type:'action.resolved',committed:true,actorId:'foe',effectId:eid,abilityId:'option',profileId:'halt',outcome:'performed'};
 j.recordHost(s,'old',[action]);A.equal(i.policy(s,'foe').restricted,false);
 const t=begin(s),h={authorized:true,turnId:'turn1',regularOpportunity:true};
 const q={id:'done',expectedRevision:t.revision,targetId:'foe',effectId:eid,hostCheck:h,actionSeq:t.chronicle.entries.length};
 bad(i.finishTurn,t,q);j.recordHost(t,'now',[action]);q.actionSeq=t.chronicle.entries.length;
 bad(i.finishTurn,t,{...q,hostCheck:{...h,turnId:'wrong'}});
 const v=good(i.finishTurn,t,q);A.ok(i.finishTurn(v,q).replayed);
 A.equal(i.active(v,'foe'),null);A.equal(v.actors.foe.actions,t.actors.foe.actions);
});
console.log(n+' imperative test groups passed');
