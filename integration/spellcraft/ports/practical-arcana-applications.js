'use strict';
// Decision 55. Original lesson controls remain the teaching measurement.
// These isolated instruments separately check the relevant actual spell
// behavior. Optical depth is a station coordinate, not a new spell rank;
// a wave frequency labels a cast window, not a new counterspell mechanic.
const sc=require('../valcrest_spellcraft_work/spellcraft');
const cast=require('../valcrest_spellcraft_work/cast_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const effects=require('../valcrest_spellcraft_work/effect_engine');
const illusion=require('../valcrest_spellcraft_work/illusion_engine');
const reaction=require('../valcrest_spellcraft_work/reaction_engine');
const {ok}=require('../valcrest_spellcraft_work/modular_transaction');
const pt=(x,y)=>({x,y,z:0});
function actor(x,y){
 const cores=Object.fromEntries(sc.inspect(reaction.COUNTER).cores.map(k=>[k,5]));
 return {hp:20,maxHp:20,mana:100,actions:3,position:pt(x,y),progress:{coreMastery:{...cores,'001':5,'007':5,trugbild:5},fusionMastery:{[reaction.COUNTER]:4},characterLevel:20},harmony:75,learnedFusions:[reaction.COUNTER]};
}
function state(actors){
 return journal.start({mode:'combat',revision:0,arena:{width:16,height:16,blocked:[],protected:[],nullzone:[]},actors,effects:{},receipts:{},outbox:[]},'arcana-instruments');
}
function step(fn,s,id,args){const r=fn(s,{id,expectedRevision:s.revision,...args});ok(r.ok,'PRACTICAL_ARCANA_NATIVE:'+r.code);return r;}
function visual(spec,answer){
 ok(spec?.taskId==='ARC-009'&&spec.practice===false&&spec.positions.includes(answer?.position)&&spec.depths.includes(answer.depth),'PRACTICAL_ILLUSION_INPUT');
 const center=pt(4+answer.position,4+answer.depth),target=pt(4+(spec.left+spec.right)/2,4+(spec.left-spec.right)/2);
 const base=state({instrument:actor(5,5),viewer:actor(10,5)});
 const r=step(cast.cast,base,'scene',{actorId:'instrument',spellId:'007',rank:1,center,hostCheck:{authorized:true}});
 const e=effects.list(r.state).find(e=>e.instanceId==='illusion-scene');
 ok(e?.cells.length===9&&r.state.actors.instrument.mana===94,'PRACTICAL_ILLUSION_AREA');
 const visible=p=>p.x===center.x&&p.y===center.y;
 const unknown=illusion.projection(r.state,'viewer',e.instanceId,{authorized:true,isVisible:visible});
 const recognized=illusion.projection(r.state,'viewer',e.instanceId,{authorized:true,isVisible:visible,recognized:true});
 const hidden=illusion.projection(r.state,'viewer',e.instanceId,{authorized:true,isVisible:()=>false});
 const suppressed=step(effects.transition,r.state,'zone',{kind:'nullzone',cells:e.cells}).state;
 const after=illusion.projection(suppressed,'viewer',e.instanceId,{authorized:true,isVisible:()=>true});
 ok(unknown?.appearance==='apparent-scene'&&unknown.spellId===undefined&&recognized?.nonmaterial===true&&recognized.tint==='lightblue'&&
  hidden===null&&after===null&&cast.activeBarriers(r.state).length===0&&r.state.actors.viewer.hp===20,'PRACTICAL_ILLUSION_VISIBILITY');
 return {passed:center.x===target.x&&center.y===target.y,revision:'arc009-scene-bench-v1',center,target,recognized:true,suppressed:true,engine:'illusion_engine.projection'};
}
function counter(spec,answer){
 ok(spec?.taskId==='ARC-014'&&spec.practice===false&&spec.frequencies.includes(answer?.frequency)&&spec.amplitudes.includes(answer.amplitude)&&spec.angles.includes(answer.angle),'PRACTICAL_COUNTER_INPUT');
 // Distinct registered native casts stand for the two teaching channels.
 // The original model alone assesses frequency, amplitude and phase.
 const selected=answer.frequency===spec.disturbance?'disturbance':answer.frequency===spec.signal?'signal':null;
 const base=state({instrument:actor(3,3),disturber:actor(5,3),sender:actor(4,4)});
 let s=step(reaction.prepare,base,'prepare',{actorId:'instrument',spellId:reaction.COUNTER,rank:3}).state;
 for(const [id,sourceId] of [['disturbance','disturber'],['signal','sender']]){
  s=step(reaction.open,s,'open-'+id,{castId:id,sourceId,spellId:'funke',mastery:3,brilliance:false,magical:true,interruptible:true}).state;
 }
 if(selected){
  const q={id:'counter',expectedRevision:s.revision,castId:selected,actorId:'instrument',round:1,perceived:true,lineOfSight:true,roll:20,skillBonus:2,sourceInt:1};
  const r=reaction.attempt(s,q);ok(r.ok&&r.receipt.success&&r.events.some(e=>e.type==='spell.interrupted'),'PRACTICAL_COUNTER_RECEIPT');
  const replay=reaction.attempt(r.state,q);ok(replay.ok&&replay.replayed&&replay.events.length===0,'PRACTICAL_COUNTER_REPLAY');s=r.state;
 }
 for(const id of ['disturbance','signal'])if(s.reactionWindows[id].status==='open')s=step(reaction.close,s,'close-'+id,{castId:id}).state;
 ok(s.actors.disturber.hp===20&&s.actors.sender.hp===20,'PRACTICAL_COUNTER_NO_DAMAGE');
 const disturbance=s.reactionWindows.disturbance.status,signal=s.reactionWindows.signal.status;
 return {passed:disturbance==='interrupted'&&signal==='resolved',revision:'arc014-counter-bench-v1',disturbance,signal,engine:'reaction_engine.attempt'};
}
module.exports=Object.freeze([
 Object.freeze({taskId:'ARC-009',revision:'arc009-scene-bench-v1',execute:visual}),
 Object.freeze({taskId:'ARC-014',revision:'arc014-counter-bench-v1',execute:counter})
]);
