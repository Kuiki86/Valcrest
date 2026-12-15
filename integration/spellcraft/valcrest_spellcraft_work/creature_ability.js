'use strict';
// Trusted host only. Normalized original status and special profiles, no new creature balance.
const m=require('./modular_transaction'), units=require('./combatant');
const {ok,int,id,xy}=m,own=Object.hasOwn;
const inFlight=new WeakMap();
function isPeriodicResolution(s,r,statusId){const a=inFlight.get(s);return !!a&&a.id===r.id&&a.targetId===r.targetId&&a.statusId===statusId;}
const damageElements=new Set(['phys','feuer','frost','blitz','erde','wind','natur','licht','schatten','blut','leere','arkan']);
function validPeriodic(p){return dict(p)&&Object.keys(p).every(k=>['amount','element'].includes(k))&&int(p.amount,1,1000000)&&damageElements.has(p.element);}
function dict(v){return v&&typeof v==='object'&&!Array.isArray(v);}
function validateProfiles(o){
 if(o.statusProfiles!=null)ok(dict(o.statusProfiles)&&Object.entries(o.statusProfiles).every(([k,p])=>o.statusIds.includes(k)&&dict(p)&&Object.keys(p).every(x=>['duration','blocksMovement','periodic'].includes(x))&&int(p.duration,1,100)&&typeof p.blocksMovement==='boolean'&&(p.periodic==null||validPeriodic(p.periodic))),'INVALID_ORIGINAL_STATUS_PROFILE');
 if(o.abilityProfiles!=null)ok(dict(o.abilityProfiles)&&Object.entries(o.abilityProfiles).every(([k,p])=>o.abilityIds.includes(k)&&dict(p)&&(p.kind==='contact-status'&&Object.keys(p).every(x=>['kind','statusId'].includes(x))&&id(p.statusId)&&own(o.statusProfiles??{},p.statusId)||require('./companion_support').validHealProfile(p)||require('./companion_force').validForceProfile(p)||require('./elemental_chain').validChainProfile(p)||require('./companion_nature').validControlProfile(p,o)||require('./companion_nature').validRegenProfile(p)||require('./companion_guard').validProfile(p)||require('./life_drain').validProfile(p)||require('./companion_disruption').validProfile(p)||require('./companion_essence').validPhaseProfile(p))),'INVALID_ORIGINAL_ABILITY_PROFILE');
}
const sourceKinds=new Set(['weapon','spell','trap','boss','environment','creature']);
function validSource(s,e){
 if(!e.sourceKind)return typeof e.sourceId==='string'&&own(s.summonProvenance??{},e.sourceId)&&s.summonProvenance[e.sourceId]===e.ownerId&&id(e.castId)&&(e.spellId==null||require('./summon_engine').isFusion(e.spellId));
 return sourceKinds.has(e.sourceKind)&&id(e.sourceId)&&id(e.originId)&&id(e.castId)&&(e.ownerId===null||id(e.ownerId))&&!own(s.summonProvenance??{},e.sourceId)&&(e.sourceKind==='spell'?typeof e.spellId==='string'&&!!require('./spellcraft').inspect(e.spellId)&&require('./spellcraft').inspect(e.spellId).status!=='proposal_pending_approval':e.spellId==null);
}
function spellFor(e){return e.sourceKind?e.spellId??null:e.spellId??'G-026';}
function blocksControl(target,statusId){return ['stunned','frozen'].includes(statusId)&&!!target.cprot;}
function store(s,targetId,entry,emit){
 ok(!require('./companion_essence').immune(s,targetId,entry.statusId),'CREATURE_STATUS_IMMUNE');
 s.creatureStatuses??={};const rows=s.creatureStatuses[targetId]??={};const previous=rows[entry.statusId];
 if(previous)ok(previous.blocksMovement===entry.blocksMovement,'CREATURE_STATUS_PROFILE_CONFLICT');
 const replaced=!previous||entry.remaining>previous.remaining;
 if(replaced)rows[entry.statusId]=entry;
 const active=rows[entry.statusId];
 emit('status.applied',{...(active.hidden?{hidden:true}:{}),status:entry.statusId,targetId,sourceId:active.sourceId,ownerId:active.ownerId,castId:active.castId,...(active.sourceKind?{sourceKind:active.sourceKind,originId:active.originId,spellId:active.spellId??null}:{}),duration:active.remaining,outcome:previous?(replaced?'refreshed':'unchanged'):'applied'});
 return replaced;
}
function validate(s){
 if(s.statusApplications!=null)ok(dict(s.statusApplications)&&Object.values(s.statusApplications).every(v=>v===true),'INVALID_STATUS_APPLICATIONS');
 if(s.creatureStatuses!=null){ok(dict(s.creatureStatuses),'INVALID_CREATURE_STATUS_STATE');for(const [target,rows] of Object.entries(s.creatureStatuses)){ok(units.get(s,target)?.hp>0&&dict(rows)&&Object.keys(rows).length>0,'INVALID_CREATURE_STATUS_TARGET');for(const [k,e] of Object.entries(rows))ok(id(k)&&e.statusId===k&&validSource(s,e)&&int(e.remaining,1,100)&&typeof e.blocksMovement==='boolean'&&(e.periodic==null||validPeriodic(e.periodic))&&(e.infection==null||require('./infection_engine').validMeta(e)&&e.infection.appliedRound<=(s.chronicle?.round??0)),'INVALID_CREATURE_STATUS');}}
 if(s.creatureStatusTurns!=null)ok(dict(s.creatureStatusTurns)&&Object.entries(s.creatureStatusTurns).every(([k,v])=>typeof k==='string'&&int(v,1,s.chronicle?.round??0)),'INVALID_CREATURE_STATUS_TURNS');
}
function apply(s,{unit,group,targetId,statusId,applied},emit){const target=units.get(s,targetId),profile=unit.original.statusProfiles?.[statusId];
 ok(target?.hp>0,'CREATURE_STATUS_TARGET_UNAVAILABLE');
 ok(!applied||!require('./companion_essence').immune(s,targetId,statusId),'CREATURE_STATUS_IMMUNE');
 if(!applied||blocksControl(target,statusId)){emit('status.hostResisted',{status:statusId});return;}
 if(!profile){emit('status.hostConfirmed',{status:statusId});return;}
 ok(!require('./temporal_engine').isStased(s,targetId),'CREATURE_STATUS_TARGET_STASED');
 store(s,targetId,{...(group.originKey?{originKey:group.originKey}:{}),statusId,sourceId:unit.id,ownerId:group.ownerId,castId:group.id,...(group.spellId==='G-026'?{}:{spellId:group.spellId}),remaining:profile.duration,blocksMovement:profile.blocksMovement,...(profile.periodic?{periodic:{amount:require('./summon_scaling').scale(profile.periodic.amount,group.coreLevel),element:profile.periodic.element}}:{})},emit);
}
function remove(s,targetId,statusId,reason,emit){const rows=s.creatureStatuses?.[targetId],e=rows?.[statusId];if(!e)return;delete rows[statusId];if(!Object.keys(rows).length)delete s.creatureStatuses[targetId];emit('status.ended',{...(e.hidden?{hidden:true}:{}),targetId,status:statusId,sourceId:e.sourceId,ownerId:e.ownerId,castId:e.castId,...(e.spellId?{spellId:e.spellId}:{}),...(e.sourceKind?{sourceKind:e.sourceKind,originId:e.originId}:{}),reason});}
function clear(s,targetId,reason,emit){for(const k of Object.keys(s.creatureStatuses?.[targetId]??{}))remove(s,targetId,k,reason,emit);}
function policy(s,targetId){const rows=Object.values(s.creatureStatuses?.[targetId]??{});return {movement:!rows.some(e=>e.blocksMovement),statuses:structuredClone(rows)};}
// Shared internal settlement, also used by the infection engine for its initial roll.
function resolveStatusDamage(s,{targetId,statusId,requestId,amount,element,concentrationCheck,initial=false},emit){
 const e=s.creatureStatuses?.[targetId]?.[statusId];ok(e&&validSource(s,e)&&int(amount,1,1000000)&&damageElements.has(element),'INVALID_STATUS_DAMAGE');
 const saved=e.periodic;ok(e.infection||saved?.amount===amount&&saved.element===element,'INVALID_STATUS_DAMAGE');
 if(e.infection)e.periodic={amount,element};
 let result;inFlight.set(s,{id:requestId,targetId,statusId});
 try{result=require('./damage_engine').hit(s,{id:requestId,expectedRevision:s.revision,sourceId:e.sourceId,targetId,castId:e.castId,spellId:spellFor(e),damage:amount,element,delivery:'direct',magical:false,canContinue:false,counterSucceeded:false,...(concentrationCheck==null?{}:{concentrationChecks:{[targetId]:concentrationCheck}})},null,false,statusId);}finally{inFlight.delete(s);}
 ok(result.ok,result.code);ok(!result.replayed,'NESTED_DAMAGE_REPLAY');
 for(const [k,v] of Object.entries(result.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=v;
 const current=s.creatureStatuses?.[targetId]?.[statusId];if(current?.infection){if(saved)current.periodic=saved;else delete current.periodic;}
 for(const {id,type,committed,...detail} of result.events){
  if(e.hidden&&type==='visual')continue;
  if(e.hidden)detail.hidden=true;
  emit(type,initial?{...detail,delivery:'direct'}:detail);
 }
 return result.receipt.original?.hpLoss??0;
}
// A target turn and all its periodic damage commit together; nested damage receipts are not persisted separately.
function targetTurn(state,r){return m.transact(state,r,'creature-status-turn',['targetId','hostCheck'],(s,r,emit)=>{
 const h=r.hostCheck;
 ok(units.get(s,r.targetId)?.hp>0&&h?.authorized===true,'CREATURE_TURN_HOST_REQUIRED');
 ok(Object.keys(h).every(k=>['authorized','concentrationChecks','infectionDice'].includes(k)),'INVALID_STATUS_TURN_CHECK');
 const checks=h.concentrationChecks??{}, dice=h.infectionDice??{};
 ok(dict(checks)&&Object.entries(checks).every(([k,v])=>id(k)&&typeof v==='boolean')&&dict(dice),'INVALID_STATUS_TURN_CHECK');
 s.creatureStatusTurns??={};ok(s.creatureStatusTurns[r.targetId]!==s.chronicle.round,'CREATURE_STATUS_TURN_USED');
 s.creatureStatusTurns[r.targetId]=s.chronicle.round;
 if(require('./temporal_engine').isStased(s,r.targetId)){ok(!Object.keys(checks).length&&!Object.keys(dice).length,'UNUSED_STATUS_TURN_CHECK');return {paused:true};}
 const ids=Object.keys(s.creatureStatuses?.[r.targetId]??{}).sort(),used=new Set(),usedDice=new Set();let totalHpLoss=0,ticks=0;
 for(const [i,statusId] of ids.entries()){
  const e=s.creatureStatuses?.[r.targetId]?.[statusId];if(!e||!units.get(s,r.targetId)?.hp)break;
  if(e.infection&&e.infection.appliedRound===s.chronicle.round)continue;
  if(e.periodic||e.infection){
   const n=e.infection?require('./infection_engine').amount(e.infection,'periodic',dice[statusId]):e.periodic.amount;
   if(e.infection)usedDice.add(statusId);
   const check=own(checks,statusId)?checks[statusId]:undefined;
   if(n){totalHpLoss+=resolveStatusDamage(s,{targetId:r.targetId,statusId,requestId:r.id+'.'+i,amount:n,element:e.infection?'schatten':e.periodic.element,concentrationCheck:check},emit);if(check!=null)used.add(statusId);}else ok(check==null,'UNUSED_STATUS_TURN_CHECK');
   ticks++;
  }
  const current=s.creatureStatuses?.[r.targetId]?.[statusId];if(current&&--current.remaining===0)remove(s,r.targetId,statusId,'duration',emit);
 }
 ok(Object.keys(checks).every(k=>used.has(k))&&Object.keys(dice).every(k=>usedDice.has(k)),'UNUSED_STATUS_TURN_CHECK');
 return {ticks,totalHpLoss};
 });}
function special(state,r){return m.transact(state,r,'creature-special',['unitId','targetId','abilityId','hostCheck'],(s,r,emit)=>{
 const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group,unit}=found,policy=require('./summon_engine').attackPolicy(s,r.unitId),h=r.hostCheck;
 ok(policy.allows('special',r.abilityId),'CREATURE_SPECIAL_NOT_ALLOWED');const p=unit.original.abilityProfiles?.[r.abilityId];ok(p?.kind==='contact-status','CREATURE_SPECIAL_PROFILE_UNAVAILABLE');
 ok(h&&Object.keys(h).every(k=>['initiativeConfirmed','authorized','visible','hostile','commandAllowed','hitPassed','statusApplied'].includes(k))&&['initiativeConfirmed','authorized','visible','hostile','commandAllowed'].every(k=>h[k]===true)&&typeof h.hitPassed==='boolean'&&typeof h.statusApplied==='boolean'&&(h.hitPassed||!h.statusApplied),'CREATURE_SPECIAL_HOST_REQUIRED');
 ok(policy.available&&require('./companion_combat').options(s,r.unitId,[r.targetId]).includes(r.targetId)&&!require('./temporal_engine').isStased(s,r.targetId),'CREATURE_SPECIAL_ACTION_UNAVAILABLE');
 unit.lastActionRound=s.chronicle.round;const ctx={sourceId:unit.id,ownerId:group.ownerId,targetId:r.targetId,castId:group.id,spellId:group.spellId,abilityId:r.abilityId};const ev=(type,detail)=>emit(type,{...ctx,...detail});
 const target=units.get(s,r.targetId),applied=h.statusApplied&&!blocksControl(target,p.statusId);
 const outcome=!h.hitPassed?'miss':applied?'applied':'resisted';
 ev('summon.specialResolved',{outcome,position:xy(target.position)});
 if(h.hitPassed)apply(s,{unit,group,targetId:r.targetId,statusId:p.statusId,applied},ev);
 if(applied)m.visual(emit,group.spellId,'impact',[target.position]);
 return {outcome};
 });}
module.exports={blocksControl,remove,resolveStatusDamage,validSource,spellFor,store,validPeriodic,isPeriodicResolution,validateProfiles,validate,apply,clear,policy,targetTurn,special};
