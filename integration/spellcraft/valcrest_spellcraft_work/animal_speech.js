'use strict';
// Shared absolute world-minute interval for combat and exploration.
// Existing actor record owns the spell and mana; host persists returned clone with CAS.
const {ok,id,int}=require('./modular_transaction'), sc=require('./spellcraft'), behavior=require('./behavior_engine');
const cl=structuredClone;
const SPELL='tiersprache', MANA=sc.inspect(SPELL).mana;
function duration(rank){ok(int(rank,1,5),'INVALID_RANK');return [5,10,20,30,60][rank-1];}
function castWorld(actor,{castId,expectedRevision,rank,minute,hostCheck}={}){try{ok(id(actor?.id)&&int(actor.revision)&&int(actor.mana)&&id(castId)&&int(expectedRevision)&&int(minute)&&hostCheck?.authorized===true&&hostCheck.available===true&&hostCheck.worldMode===true,'ANIMAL_SPEECH_HOST_REQUIRED');const fp=JSON.stringify([rank,minute]);const prior=Object.hasOwn(actor.animalSpeechReceipts??{},castId)?actor.animalSpeechReceipts[castId]:null;if(prior){ok(prior.fingerprint===fp,'REQUEST_ID_REUSED');return {ok:true,replayed:true,actor};}ok(actor.revision===expectedRevision,'STALE_REVISION');const minutes=duration(rank);ok(int(minute+minutes)&&minute>=(actor.animalSpeechMinute??0),'INVALID_SPEECH_TIME');ok(actor.hp===undefined||actor.hp>0,'ACTOR_UNAVAILABLE');ok(int(actor.progress?.coreMastery?.[SPELL],rank,5)&&sc.coreEligibility(SPELL,actor.progress).eligible,'NOT_LEARNED_OR_MASTERED');ok(actor.mana>=MANA,'INSUFFICIENT_MANA');const out=cl(actor);out.mana-=MANA;out.revision++;out.animalSpeechMinute=minute;out.animalSpeech={castId,rank,startsAt:minute,endsAt:minute+minutes};out.animalSpeechReceipts??={};out.animalSpeechReceipts[castId]={fingerprint:fp,revision:out.revision};return {ok:true,actor:out,receipt:{manaSpent:MANA,revision:out.revision},visual:{spellId:SPELL,motif:'nature-dialogue-ripples',renderStatus:'not_integrated'}};}catch(e){return {ok:false,code:e.message,actor};}}
function projectDialogue(actor,creature,{minute,hostCheck,canReveal,options}={}){const e=actor?.animalSpeech,h=hostCheck;if(!e||!id(e.castId)||!int(e.rank,1,5)||!int(e.startsAt)||!int(e.endsAt)||e.endsAt!==e.startsAt+duration(e.rank)||!id(actor.id)||!int(minute)||minute<(actor.animalSpeechMinute??0)||minute<e.startsAt||minute>=e.endsAt||h?.authorized!==true||h.viewerId!==actor.id||h.available!==true)return null;return behavior.personality.packet(creature,{viewerId:actor.id,rank:e.rank,minute,authorized:true,spellActive:true,inRange:h.inRange,alive:h.alive,eligibleCreature:h.eligibleCreature,magical:h.magical===true,cooperates:h.cooperates===true,canReveal,options});}

function dialogue(actor,creature,context){
 const h=context?.hostCheck;
 if(!id(actor?.id)||!id(creature?.id)||actor.id===creature.id||creature.personality?.creatureId!==creature.id||h?.worldMode!==true||h.targetId!==creature?.id||h.perceived!==true||
    typeof h.magical!=='boolean'||typeof h.cooperates!=='boolean'||actor?.hp===0||creature?.hp===0)return null;
 return projectDialogue(actor,creature,context);
}
const tx=require('./modular_transaction'), zone=require('./nullzone_engine');
const effectId=(actorId,castId)=>'speech-'+require('node:crypto').createHash('sha256').update(JSON.stringify([actorId,castId])).digest('hex').slice(0,32);
function validate(s){
 for(const [key,a] of Object.entries(s.actors)){
  if(a.animalSpeechMinute!==undefined)ok(int(a.animalSpeechMinute),'INVALID_SPEECH_TIME');
  const e=a.animalSpeech;
  if(e==null)continue;
  ok(id(key)&&(!a.id||key===a.id)&&id(e.castId)&&int(e.startsAt)&&int(e.endsAt)&&
     e.endsAt===e.startsAt+duration(e.rank)&&int(a.animalSpeechMinute??e.startsAt,e.startsAt,e.endsAt-1),'INVALID_SPEECH_STATE');
 }
}
function available(s,key,a){
 return a?.hp>0&&!zone.contains(s,a.position)&&!require('./temporal_engine').isStased(s,key);
}
function effects(s){
 return Object.entries(s.actors).filter(([,a])=>a.animalSpeech).map(([key,a])=>{
  const e=a.animalSpeech,cells=[tx.xy(a.position)];
  return {instanceId:effectId(key,e.castId),ownerId:key,spellId:SPELL,kind:'animalSpeech',concentration:false,
   mastery:e.rank,endsAtMinute:e.endsAt,cells,activeCells:available(s,key,a)?cells:[]};
 });
}
function end(s,e,reason,emit){
 const a=s.actors[e.ownerId],old=a?.animalSpeech;
 if(!old)return;
 delete a.animalSpeech;
 emit('animalSpeech.ended',{actorId:e.ownerId,spellId:SPELL,castId:old.castId,effectId:effectId(e.ownerId,old.castId),reason});
}
// Only an authoritative game minute can move the interval forward. No round-to-minute estimate.
function sync(s,minute,emit){
 ok(int(minute),'INVALID_SPEECH_TIME');
 for(const [ownerId,a] of Object.entries(s.actors)){
  if(!a.animalSpeech&&a.animalSpeechMinute===undefined)continue;
  ok(minute>=(a.animalSpeechMinute??a.animalSpeech.startsAt),'SPEECH_CLOCK_REWIND');
  a.animalSpeechMinute=minute;
  if(a.animalSpeech&&minute>=a.animalSpeech.endsAt)end(s,{ownerId},'duration',emit);
 }
}
function advance(state,r){
 return tx.transact(state,r,'speech-time',['minute','hostCheck'],(s,q,emit)=>{
  ok(q.hostCheck?.authorized===true&&q.hostCheck.clockConfirmed===true,'SPEECH_CLOCK_REQUIRED');
  sync(s,q.minute,emit);
 });
}
function cast(state,r){
 return tx.transact(state,r,'speech-cast',['actorId','spellId','rank','minute','hostCheck'],(s,q,emit)=>{
  ok(q.spellId===SPELL&&q.hostCheck?.authorized===true&&q.hostCheck.clockConfirmed===true,'SPEECH_CLOCK_REQUIRED');
  sync(s,q.minute,emit);
  const {a,mana}=tx.caster(s,q,{core:true,concentration:false});
  const endsAt=q.minute+duration(q.rank);
  ok(int(endsAt),'INVALID_SPEECH_TIME');
  ok(a.animalSpeech?.castId!==q.id,'REQUEST_ID_REUSED');
  if(a.animalSpeech)end(s,{ownerId:q.actorId},'replaced',emit);
  const k=effectId(q.actorId,q.id);
  ok(id(k)&&!require('./effect_engine').list(s).some(e=>e.instanceId===k),'EFFECT_ID_REUSED');
  a.animalSpeechMinute=q.minute;
  a.animalSpeech={castId:q.id,rank:q.rank,startsAt:q.minute,endsAt};
  emit('animalSpeech.started',{effectId:k,rank:q.rank});
  tx.visual(emit,SPELL,'cast',[a.position]);
  return {effectId:k,manaSpent:mana,endsAt};
 },{cast:true});
}
// Trusted host callback is passed separately. Never serialize dialogue content into receipts or the outbox.
function converse(state,r,{canReveal}={}){
 let packets;
 const result=tx.transact(state,r,'animal-dialogue',['actorId','castId','minute','targets','hostCheck'],(s,q,emit)=>{
  const a=s.actors[q.actorId],h=q.hostCheck;
  ok(id(q.actorId)&&(a?.id==null||a.id===q.actorId)&&Object.hasOwn(s.actors,q.actorId)&&h?.authorized===true&&h.viewerId===q.actorId&&
     h.clockConfirmed===true&&h.turnConfirmed===true&&h.medium===true,'DIALOGUE_HOST_REQUIRED');
  sync(s,q.minute,emit);
  const e=a.animalSpeech;
  ok(e&&e.castId===q.castId&&available(s,q.actorId,a)&&a.actions>0&&
     require('./spatial_engine').policy(s,q.actorId).physicalAction,'DIALOGUE_UNAVAILABLE');
  ok(Array.isArray(q.targets)&&q.targets.length>0&&(q.targets.length===1||e.rank>=4)&&
     new Set(q.targets).size===q.targets.length&&Array.isArray(h.checks)&&h.checks.length===q.targets.length,'INVALID_ANIMAL_GROUP');
  packets=q.targets.map((key,i)=>{
   const check=h.checks[i],t=require('./combatant').get(s,key);
   ok(id(key)&&key!==q.actorId&&t?.id===key&&t.personality?.creatureId===key&&Object.values(s.actors).filter(v=>v.id===key).length===1&&available(s,key,t)&&
      check?.targetId===key&&check.perceived===true&&check.inRange===true&&check.eligibleCreature===true&&
      typeof check.magical==='boolean'&&typeof check.cooperates==='boolean'&&check.audible===true,'INVALID_ANIMAL');
   const sound=require('./acoustic_engine');
   for(const [from,to] of [[a,t],[t,a]])ok(sound.propagation(s,from.position,to.position,{medium:h.medium}).strength>0,'DIALOGUE_BLOCKED');
   const packet=projectDialogue({...a,id:q.actorId},t,{minute:q.minute,hostCheck:{authorized:true,viewerId:q.actorId,
    available:true,inRange:true,alive:true,eligibleCreature:true,magical:check.magical,cooperates:check.cooperates},
    canReveal,options:check.options});
   ok(packet,'DIALOGUE_DENIED');
   return packet;
  });
  require('./illusion_engine').beforeAction(s,q.actorId,emit);
  a.actions--;
  emit('action.resolved',{actorId:q.actorId,spellId:SPELL,castId:e.castId,abilityId:'animal-dialogue',outcome:'performed',hidden:true});
  return {actionsSpent:1};
 });
 if(result.ok&&!result.replayed)result.privatePackets=packets;
 return result;
}
module.exports={SPELL,MANA,duration,castWorld,dialogue,validate,effects,end,advance,cast,converse};
