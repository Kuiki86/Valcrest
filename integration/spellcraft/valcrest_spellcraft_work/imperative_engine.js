'use strict';
// Trusted host adapter; behavior plans never execute a world action or create damage.
const m=require('./modular_transaction'),z=require('./nullzone_engine'),b=require('./behavior_engine');
const {ok,id,int,xy,dist}=m,own=Object.hasOwn;
const SPELL='018', unlock=[['halt','komm'],['flieh','knie'],['lass-fallen','schweig'],['oeffne','schliesse','sieh-weg'],['schlaf']];
const commands=unlock.flat();
function rules(rank){ok(int(rank,1,5),'INVALID_RANK');return {range:rank+2,commands:unlock.slice(0,rank).flat(),immunityRounds:2};}
function available(s,k){const a=s.actors[k];return !!a&&a.hp>0&&!z.contains(s,a.position)&&!require('./temporal_engine').isStased(s,k)&&!s.arena.protected.some(p=>dist(p,a.position)===0);}
function validate(s){for(const key of ['imperatives','imperativeImmunity'])if(s[key]!=null)ok(typeof s[key]==='object'&&!Array.isArray(s[key]),'INVALID_IMPERATIVE_STORE');const seen=new Set();for(const [target,e] of Object.entries(s.imperatives??{})){ok(e&&id(e.id)&&!seen.has(e.id)&&target===e.targetId&&own(s.actors,target)&&own(s.actors,e.ownerId)&&e.ownerId!==target&&int(e.rank,1,5)&&rules(e.rank).commands.includes(e.command)&&id(e.choiceId)&&int(e.castRound,1,s.chronicle?.round??0)&&int(e.appliedRevision,1,s.revision)&&typeof e.hidden==='boolean','INVALID_IMPERATIVE');if(e.turn)ok(id(e.turn.id)&&int(e.turn.after,0,s.chronicle.entries.length),'INVALID_TURN');
 seen.add(e.id);}for(const [target,entries] of Object.entries(s.imperativeImmunity??{})){ok(own(s.actors,target)&&entries&&typeof entries==='object'&&!Array.isArray(entries),'INVALID_IMPERATIVE_IMMUNITY');for(const [cmd,until] of Object.entries(entries))ok(commands.includes(cmd)&&int(until,1,(s.chronicle?.round??0)+2),'INVALID_IMPERATIVE_IMMUNITY');}}
function active(s,target){const e=s.imperatives?.[target];return e&&available(s,target)?e:null;}
function policy(s,target){const e=active(s,target);return e?.turn?{restricted:true,effectId:e.id,command:e.command,choiceId:e.choiceId}:{restricted:false};}
function effects(s){return Object.values(s.imperatives??{}).map(e=>{const p=xy(s.actors[e.targetId].position);return {instanceId:e.id,spellId:e.spellId??SPELL,ownerId:e.ownerId,recipientId:e.targetId,kind:'imperative',concentration:false,remaining:1,mastery:e.rank,cells:[p],activeCells:active(s,e.targetId)?[p]:[],private:e.hidden};});}
function detail(e){return {effectId:e.id,spellId:e.spellId??SPELL,actorId:e.ownerId,targetId:e.targetId,profileId:e.command,hidden:e.hidden};}
function end(s,e,reason,emit){const target=e.recipientId??e.targetId,old=s.imperatives?.[target];if(!old||old.id!==(e.instanceId??e.id))return;delete s.imperatives[target];emit('imperative.ended',{...detail(old),reason});}
function reconcile(s,emit){for(const e of Object.values(s.imperatives??{}))if(!available(s,e.targetId))end(s,e,'target-unavailable',emit);}
function tick(s,emit){if(!s.chronicle)return;const nextRound=s.chronicle.round+1;for(const [target,entries] of Object.entries(s.imperativeImmunity??{})){for(const [cmd,until] of Object.entries(entries))if(nextRound>=until)delete entries[cmd];if(!Object.keys(entries).length)delete s.imperativeImmunity[target];}reconcile(s,emit);}
function onDamage(s,target,hpLoss,emit){const e=s.imperatives?.[target];if(e&&(s.actors[target].hp<=0||e.command==='schlaf'&&hpLoss>0))end(s,e,s.actors[target].hp<=0?'target-defeated':'woken-by-damage',emit);}
function cast(state,r){return m.transact(state,r,'imperative',['actorId','spellId','rank','targetId','command','choiceId','hostCheck'],(s,r,emit)=>{const h=r.hostCheck,q=rules(r.rank),voice=r.spellId==='pair:012:018:ALT-051';
 const channel=require('./fusion_rules').channel(r);
 if(channel&&require('./fusion_catalog').get(r.spellId).effect==='alarm'){
  const seen=s.imperativeAlarms??={};
  ok(!Object.hasOwn(seen,h.eventId),'ALARM_CONSUMED');seen[h.eventId]=true;
 }
 if(voice)ok(h?.spoken===true&&h.audible===true&&h.resistanceConfirmed===true&&h.commandBonus===r.rank,'VOICE_CHECK_REQUIRED');
 ok((voice||channel||r.spellId===SPELL)&&id(r.targetId)&&own(s.actors,r.targetId)&&r.targetId!==r.actorId&&q.commands.includes(r.command)&&id(r.choiceId)&&h?.authorized===true&&h.targetPerceived===true&&h.understands===true&&h.hasWill===true&&h.targetHostile===true&&typeof h.resisted==='boolean'&&typeof h.immune==='boolean'&&typeof h.hidden==='boolean'&&Array.isArray(h.options),'INVALID_IMPERATIVE_CAST');const {a,mana}=m.caster(s,r,{core:!voice&&!channel,concentration:false});const t=s.actors[r.targetId];ok(available(s,r.targetId)&&dist(a.position,t.position)<=q.range,'IMPERATIVE_TARGET_UNAVAILABLE');ok(!s.imperatives?.[r.targetId],'IMPERATIVE_ALREADY_ACTIVE');ok((s.imperativeImmunity?.[r.targetId]?.[r.command]??0)<=s.chronicle.round,'IMPERATIVE_RECENT_COMMAND');const chosen=h.options.find(o=>o?.id===r.choiceId);ok(chosen?.command===r.command&&chosen.safe===true&&chosen.accessAuthorized===true&&chosen.allowed===true&&chosen.available===true,'IMPERATIVE_ACTION_FORBIDDEN');const plan=b.chooseAction({authorized:true,resisted:h.resisted,immune:h.immune,options:h.options,choiceId:r.choiceId});if(!h.hidden)m.visual(emit,r.spellId,'cast',[a.position]);const e={spellId:r.spellId,id:'impulse-'+r.id,ownerId:r.actorId,targetId:r.targetId,command:r.command,choiceId:r.choiceId,rank:r.rank,castRound:s.chronicle.round,appliedRevision:s.revision+1,hidden:h.hidden};ok(id(e.id)&&!require('./effect_engine').list(s).some(x=>x.instanceId===e.id),'EFFECT_ID_REUSED');if(!plan){emit('imperative.resisted',{...detail(e),reason:h.immune?'immune':'willpower'});return {manaSpent:mana,applied:false};}s.imperatives??={};s.imperativeImmunity??={};s.imperativeImmunity[r.targetId]??={};s.imperativeImmunity[r.targetId][r.command]=s.chronicle.round+q.immunityRounds;s.imperatives[r.targetId]=e;emit('imperative.applied',{...detail(e),duration:1});if(!h.hidden)m.visual(emit,r.spellId,'impact',[t.position]);return {manaSpent:mana,applied:true};},{cast:true});}
// Host opens the next regular target turn, including skipped turns.
function beginTurn(state,r){
 return m.transact(state,r,'imperative-begin',['targetId','effectId','hostCheck'],(s,q)=>{
  const e=s.imperatives?.[q.targetId],h=q.hostCheck;
  ok(e&&e.id===q.effectId&&!e.turn&&h?.authorized===true&&h.nextRegularTurn===true&&
   h.actorId===q.targetId&&id(h.turnId),'INVALID_TURN_START');
  e.turn={id:h.turnId,after:s.chronicle.entries.length};
 });
}
function finishTurn(state,r){
 return m.transact(state,r,'imperative-turn',['targetId','effectId','hostCheck','actionSeq'],(s,q,emit)=>{
  const e=s.imperatives?.[q.targetId],h=q.hostCheck;
  ok(e?.turn&&e.id===q.effectId&&h?.authorized===true&&h.turnId===e.turn.id,'INVALID_IMPERATIVE_TURN');
  const done=q.actionSeq!=null;
  if(done){
   ok(h.regularOpportunity===true&&int(q.actionSeq,e.turn.after+1,s.chronicle.entries.length),'INVALID_ACTION_EVIDENCE');
   const row=s.chronicle.entries[q.actionSeq-1];
   ok(active(s,q.targetId)&&row.type==='action.resolved'&&row.actorId===e.targetId&&
    row.effectId===e.id&&row.abilityId===e.choiceId&&row.profileId===e.command&&
    row.round===s.chronicle.round&&row.outcome==='performed'&&(!e.hidden||row.hidden===true),'INVALID_ACTION_EVIDENCE');
   emit('imperative.fulfilled',{...detail(e),outcome:'performed'});
  }else{
   ok(h.targetTurnEnded===true,'TURN_STILL_OPEN');
   emit('imperative.unfulfilled',{...detail(e),reason:'no-confirmed-action'});
  }
  end(s,e,done?'action-completed':'turn-ended',emit);
  return {fulfilled:done};
 });
}
module.exports={SPELL,rules,validate,active,policy,effects,end,reconcile,tick,onDamage,cast,beginTurn,finishTurn};
