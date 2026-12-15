'use strict';
// Trusted host only. Original-profile healing, shared treatment mutation, per-owner combat budget.
const m=require('./modular_transaction'),units=require('./combatant'),z=require('./nullzone_engine'),t=require('./temporal_engine');
const {ok,int,id,dist}=m, LIFE='pair:G-026:natur_heilung';
function validHealProfile(p){return p&&p.kind==='heal'&&Object.keys(p).every(k=>['kind','amount','uses','range'].includes(k))&&int(p.amount,1,1000000)&&int(p.uses,1,100)&&int(p.range,1,32);}
function validate(s){if(s.companionHealBudget==null)return;const b=s.companionHealBudget;ok(b&&typeof b==='object'&&!Array.isArray(b)&&Object.entries(b).every(([owner,v])=>id(owner)&&Object.hasOwn(s.actors,owner)&&v&&Object.keys(v).every(k=>['limit','spent'].includes(k))&&int(v.limit,1,100)&&int(v.spent,1,v.limit)),'INVALID_COMPANION_HEAL_BUDGET');}
function heal(state,r){return m.transact(state,r,'companion-support',['unitId','targetId','abilityId','hostCheck'],(s,r,emit)=>{
 const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group:g,unit:u}=found;
 ok(g.spellId===LIFE,'COMPANION_HEAL_WRONG_PROFILE');
 const policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];
 ok(policy.allows('special',r.abilityId)&&validHealProfile(p),'COMPANION_HEAL_NOT_ALLOWED');
 const h=r.hostCheck,flags=['initiativeConfirmed','authorized','visible','friendly','commandAllowed','lineOfEffect'];
 ok(h&&Object.keys(h).every(k=>flags.includes(k))&&flags.every(k=>h[k]===true),'COMPANION_HEAL_HOST_REQUIRED');
 ok(policy.available&&s.actors[g.ownerId].hp>0&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId),'COMPANION_HEAL_ACTION_UNAVAILABLE');
 const a=units.get(s,r.targetId);ok(id(r.targetId)&&a&&r.targetId!==u.id&&int(a.hp,1,a.maxHp)&&a.hp<a.maxHp&&dist(u.position,a.position)<=p.range&&!t.isStased(s,r.targetId)&&!z.contains(s,a.position)&&!s.arena.protected.some(q=>dist(q,a.position)===0),'COMPANION_HEAL_TARGET_UNAVAILABLE');
 s.companionHealBudget??={};const prior=s.companionHealBudget[g.ownerId];const limit=Math.min(prior?.limit??p.uses,p.uses),spent=prior?.spent??0;
 ok(spent<limit,'COMPANION_HEAL_BUDGET_EXHAUSTED');
 const amount=require('./summon_scaling').scale(p.amount,g.coreLevel);
 const result=require('./treatment_engine').applyHeal(s,r.targetId,amount,emit,{sourceId:u.id,ownerId:g.ownerId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId});
 s.companionHealBudget[g.ownerId]={limit,spent:spent+1};u.lastActionRound=s.chronicle.round;
 m.visual(emit,g.spellId,'impact',[a.position]);return {...result,remaining:limit-spent-1};
 });}
module.exports={LIFE,validHealProfile,validate,heal};
