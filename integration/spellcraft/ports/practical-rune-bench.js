'use strict';
// ARC-011: a local instrumented teaching rack, not a new global rune rule.
// The rack combines the original two sensor inputs. The existing native ward
// alone performs arming, filtering, trigger, event receipt and replay.
// Fixture subjects are classified by the examiner; no real permissions,
// mastery, combat actors or items are installed in the player save.
const cast=require('../valcrest_spellcraft_work/cast_engine');
const rune=require('../valcrest_spellcraft_work/rune_permission');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const {ok}=require('../valcrest_spellcraft_work/modular_transaction');
const taskId='ARC-011',revision='arc011-ward-bench-v1';
const pt=(x,y)=>({x,y,z:0});
function actor(x,y){return {hp:20,maxHp:20,mana:40,actions:10,position:pt(x,y),progress:{coreMastery:{'002':5,'009':5,runenwall:5}},learnedFusions:[],harmony:50};}
function setup(filter){
 const s=journal.start({mode:'combat',corpseSiteId:'exam-rack',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{instrument:actor(1,1),probe:actor(2,1)},effects:{},receipts:{},outbox:[]},'arc011-exam');
 const r=cast.cast(s,{id:'inscribe',expectedRevision:0,actorId:'instrument',spellId:'002',rank:5,objectId:'exam-lantern',position:pt(1,2),filter,conditionId:'exam-sensor',
  hostCheck:{authorized:true,objectPresent:true,canInscribe:true,touchConfirmed:true,gameMinute:10,reusable:true}});
 ok(r.ok,'PRACTICAL_RUNE_INSCRIPTION:'+r.code);return r.state;
}
function execute(spec,answer){
 ok(spec?.taskId===taskId&&spec.practice===false&&Array.isArray(spec.cases)&&spec.cases.length===8&&
  new Set(spec.cases.map(c=>[c.touch,c.signal,c.authorized].join(':'))).size===8&&
  spec.cases.every(c=>['touch','signal','authorized','expected'].every(k=>typeof c[k]==='boolean'))&&
  answer&&Object.keys(answer).sort().join(',')==='filter,rule'&&['Berührung','Signal','UND','ODER'].includes(answer.rule)&&
  ['Alle','Berechtigte','Unberechtigte'].includes(answer.filter),'PRACTICAL_RUNE_INPUT');
 const state=setup({'Alle':'any','Berechtigte':'friendly','Unberechtigte':'hostile'}[answer.filter]);
 const rows=spec.cases.map((c,i)=>{
  // These are signals from a *rack controller*, not new rune semantics.
  const gate=answer.rule==='Berührung'?c.touch:answer.rule==='Signal'?c.signal:answer.rule==='UND'?c.touch&&c.signal:c.touch||c.signal;
  const mode=c.touch?'enter':'remote',q={id:'measure-'+i,expectedRevision:state.revision,effectId:'rune-inscribe',eventId:'case-'+i,actorId:mode==='enter'?'probe':'instrument',mode,position:pt(1,2),
   hostCheck:{authorized:true,objectPresent:true,objectId:'exam-lantern',triggerConfirmed:c.touch||c.signal,entered:c.touch,conditionSatisfied:gate,gameMinute:10,relation:c.authorized?'friendly':'hostile',visible:true}};
  const r=rune.trigger(state,q);
  if(r.ok){
   ok(r.events.some(e=>e.type==='rune.triggered')&&r.state.runeTriggers[JSON.stringify(['rune-inscribe',q.eventId])]===true&&r.state.actors.probe.hp===20,'PRACTICAL_RUNE_EVENT');
   const replay=rune.trigger(r.state,q);ok(replay.ok&&replay.replayed&&replay.events.length===0,'PRACTICAL_RUNE_REPLAY');
  }else ok(['WARD_TRIGGER_FORBIDDEN','WARD_FILTERED'].includes(r.code)&&r.state===state&&r.events.length===0,'PRACTICAL_RUNE_GATE:'+r.code);
  return {touch:c.touch,signal:c.signal,authorized:c.authorized,expected:c.expected,actual:r.ok,matched:r.ok===c.expected};
 });
 return {passed:rows.every(r=>r.matched),rows,engine:'rune_permission.trigger',revision};
}
module.exports=Object.freeze({taskId,revision,execute});
