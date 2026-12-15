'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),r=require('./rune_permission');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(x,y)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x,y},progress:{coreMastery:{'002':5,'009':5,runenwall:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',corpseSiteId:'crypt',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(2,1)},effects:{},receipts:{},outbox:[]},'rune-test');}
function req(s,extra={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId:'002',rank:5,objectId:'chest'+s.revision,position:{x:1,y:2},hostCheck:{authorized:true,objectPresent:true,canInscribe:true,touchConfirmed:true,gameMinute:10,reusable:false},...extra};}
function good(fn,s,q){const v=fn(s,q);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,q){const v=fn(s,q);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(s=state(),extra={}){return good(c.cast,s,req(s,extra));}
function trigger(s,extra={}){return {id:'trig'+s.revision,expectedRevision:s.revision,effectId:'rune-c0',eventId:'event1',actorId:'hero',mode:'enter',position:{x:1,y:2},hostCheck:{authorized:true,objectPresent:true,triggerConfirmed:true,entered:true,networkConfirmed:true,conditionSatisfied:true,gameMinute:10,relation:'hostile',visible:true},...extra};}
test('atomic ward consumption, no replacement site or second use',()=>{
 const s=cast(),q=trigger(s);bad(r.trigger,s,{...q,position:{x:1,y:3}});
 const t=JSON.parse(JSON.stringify(good(r.trigger,s,q)));
 A.equal(t.runeRetirements[q.effectId].objectId,'chest0');A.ok(r.trigger(t,q).replayed);
 bad(r.trigger,t,trigger(t,{eventId:'other'}));
});
test('linked object and ward retire together, no orphan or double use',()=>{
 const q=req(state());Object.assign(q.hostCheck,{mineId:'linked',mineBound:true});
 const s=good(c.cast,state(),q),t=trigger(s);bad(r.trigger,s,t);
 Object.assign(t.hostCheck,{mineId:'linked',mineConfirmed:true,objectId:'chest0'});
 const v=good(r.trigger,s,t);A.equal(v.spentRuneObjects.linked.outcome,'triggered');
 const remove={id:'disarm',actorId:'hero',expectedRevision:1,effectId:'rune-c0',reason:'released',hostCheck:t.hostCheck};
 bad(r.remove,v,{...remove,expectedRevision:v.revision});
 const w=good(r.remove,s,remove);A.equal(w.spentRuneObjects.linked.outcome,'disarmed');
 bad(r.trigger,w,{...t,expectedRevision:w.revision});
});
test('dispel preserves intact and damaged linked objects, no duplicate pickup',()=>{
 for(const undamaged of [true,false]){
  const q=req(state());Object.assign(q.hostCheck,{mineId:'linked',mineBound:true});
  const s=good(c.cast,state(),q),r1={id:'ban',actorId:'hero',expectedRevision:1,effectId:'rune-c0',reason:'dispelled',
   hostCheck:{authorized:true,dispelSucceeded:true,mineId:'linked',mineConfirmed:true,objectId:'chest0',undamaged}};
  const t=good(r.remove,s,r1);A.ok(!t.spentRuneObjects?.linked);
  const a=t.runeRetirements['rune-c0'];A.equal(a.recoverable,undamaged);A.equal(a.durabilityLoss,0);
  A.ok(r.remove(JSON.parse(JSON.stringify(t)),r1).replayed);
  bad(r.trigger,t,trigger(t));A.ok(s.wardRunes['rune-c0']);
  if(undamaged)A.ok(good(c.cast,t,{...req(t),hostCheck:q.hostCheck}).wardRunes['rune-c2']);
 }
});
test('simulated failed persistence and two competing revisions',()=>{
 const q=req(state());Object.assign(q.hostCheck,{mineId:'linked',mineBound:true});
 let saved=good(c.cast,state(),q);
 const t=trigger(saved);Object.assign(t.hostCheck,{mineId:'linked',mineConfirmed:true,objectId:'chest0'});
 const ban={id:'ban2',actorId:'hero',expectedRevision:1,effectId:'rune-c0',reason:'dispelled',
 hostCheck:{...t.hostCheck,dispelSucceeded:true,undamaged:true}};
 const first=good(r.trigger,saved,t),second=good(r.remove,saved,ban);
 function commit(v,failed){if(failed||saved.revision!==v.revision-1)return false;saved=JSON.parse(JSON.stringify(v));return true;}
 A.equal(commit(first,true),false);A.ok(saved.wardRunes['rune-c0']);A.equal(saved.spentRuneObjects,undefined);
 A.ok(commit(second,false));A.equal(commit(first,false),false);
 A.ok(saved.runeRetirements['rune-c0'].recoverable);A.equal(saved.spentRuneObjects,undefined);
});
