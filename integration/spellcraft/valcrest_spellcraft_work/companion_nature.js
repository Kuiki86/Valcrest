'use strict';
// Trusted host only. Original-profile controls and self-regeneration; no parallel status store.
const m=require('./modular_transaction'), units=require('./combatant'), z=require('./nullzone_engine'), t=require('./temporal_engine');
const {ok,int,id,dist}=m;
const FROST='pair:G-026:frostsplitter',NATURE='pair:G-026:dornen';
function validControlProfile(p,o){return p&&['freeze','root'].includes(p.kind)&&Object.keys(p).every(k=>['kind','statusId','range'].includes(k))&&id(p.statusId)&&int(p.range,1,32)&&o.statusProfiles?.[p.statusId]?.blocksMovement===true;}
function validRegenProfile(p){return p&&p.kind==='regeneration'&&Object.keys(p).every(k=>['kind','amount'].includes(k))&&int(p.amount,1,1000000);}
function source(s,r){const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group:g,unit:u}=found;const policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];ok(policy.allows('special',r.abilityId),'COMPANION_NATURE_NOT_ALLOWED');ok(s.actors[g.ownerId].hp>0&&!z.contains(s,u.position)&&!z.contains(s,s.actors[g.ownerId].position)&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId),'COMPANION_NATURE_SOURCE_UNAVAILABLE');return {g,u,p,policy};}
function control(state,r){return m.transact(state,r,'companion-control',['unitId','targetId','abilityId','hostCheck'],(s,r,emit)=>{
 const {g,u,p,policy}=source(s,r);ok(validControlProfile(p,u.original)&&((g.spellId===FROST&&p.kind==='freeze')||(g.spellId===NATURE&&p.kind==='root')),'COMPANION_CONTROL_WRONG_PROFILE');
 const h=r.hostCheck,flags=['initiativeConfirmed','authorized','visible','hostile','commandAllowed','lineOfEffect','barrierClear'];ok(h&&Object.keys(h).every(k=>flags.includes(k)||['hitPassed','statusApplied'].includes(k))&&flags.every(k=>h[k]===true)&&typeof h.hitPassed==='boolean'&&typeof h.statusApplied==='boolean'&&(h.hitPassed||!h.statusApplied),'COMPANION_CONTROL_HOST_REQUIRED');
 ok(policy.available&&u.command!=='follow','COMPANION_CONTROL_ACTION_UNAVAILABLE');const a=units.get(s,r.targetId);
 ok(id(r.targetId)&&a?.hp>0&&r.targetId!==u.id&&r.targetId!==g.ownerId&&units.summon(s,r.targetId)?.group.ownerId!==g.ownerId&&dist(u.position,a.position)>0&&dist(u.position,a.position)<=p.range&&!t.isStased(s,r.targetId)&&!z.contains(s,a.position)&&!s.arena.protected.some(q=>dist(q,a.position)===0),'COMPANION_CONTROL_TARGET_UNAVAILABLE');
 const ctx={sourceId:u.id,ownerId:g.ownerId,targetId:r.targetId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId};const ev=(type,detail)=>emit(type,{...ctx,...detail});
 u.lastActionRound=s.chronicle.round;const outcome=!h.hitPassed?'miss':h.statusApplied?'applied':'resisted';
 if(h.hitPassed)require('./creature_ability').apply(s,{unit:u,group:g,targetId:r.targetId,statusId:p.statusId,applied:h.statusApplied},ev);
 ev('summon.specialResolved',{outcome,position:m.xy(a.position)});if(outcome==='applied')m.visual(emit,g.spellId,'impact',[a.position]);return {outcome};
 });}
function regenerate(state,r){return m.transact(state,r,'companion-regeneration',['unitId','abilityId','hostCheck'],(s,r,emit)=>{
 const {g,u,p}=source(s,r);ok(g.spellId===NATURE&&validRegenProfile(p),'COMPANION_REGEN_WRONG_PROFILE');
 const h=r.hostCheck,flags=['authorized','visible','turnConfirmed','effectActive'];ok(h&&Object.keys(h).every(k=>flags.includes(k))&&flags.every(k=>h[k]===true),'COMPANION_REGEN_HOST_REQUIRED');
 ok(id(u.id)&&!s.arena.protected.some(q=>dist(q,u.position)===0),'COMPANION_REGEN_TARGET_UNAVAILABLE');
 // Share the existing vitality tick ledger; one self-regeneration per summon and round, even with multiple profile IDs.
 const key=[g.id,u.id,s.chronicle.round].join(':');s.regenerationTicks??={};ok(!Object.hasOwn(s.regenerationTicks,key),'REGENERATION_ALREADY_TICKED');
 const amount=require('./summon_scaling').scale(p.amount,g.coreLevel);const result=require('./treatment_engine').applyHeal(s,u.id,amount,emit,{sourceId:u.id,ownerId:g.ownerId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId,reason:'regeneration'});s.regenerationTicks[key]=true;
 if(result.healing)m.visual(emit,g.spellId,'impact',[u.position]);return result;
 });}
module.exports={FROST,NATURE,validControlProfile,validRegenProfile,control,regenerate};
