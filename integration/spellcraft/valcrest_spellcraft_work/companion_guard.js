'use strict';
// Trusted host only. Original-profile protection; canonical shield arithmetic and combat transaction.
const m=require('./modular_transaction'), units=require('./combatant'), z=require('./nullzone_engine'), t=require('./temporal_engine');
const {ok,int,id,dist,xy}=m, EARTH='pair:G-026:steinhaut', LIFE='pair:G-026:natur_heilung';
const allowed=k=>k===EARTH||k===LIFE;
function validProfile(p){return p&&p.kind==='guard'&&Object.keys(p).every(k=>['kind','amount','uses','range','duration'].includes(k))&&int(p.amount,1,1000000)&&int(p.uses,1,100)&&int(p.range,1,32)&&int(p.duration,1,100);}
function validate(s){
 if(s.companionGuardBudget!=null)ok(typeof s.companionGuardBudget==='object'&&!Array.isArray(s.companionGuardBudget)&&Object.entries(s.companionGuardBudget).every(([k,v])=>id(k)&&Object.hasOwn(s.actors,k)&&v&&int(v.limit,1,100)&&int(v.spent,1,v.limit)),'INVALID_GUARD_BUDGET');
 if(s.companionGuards!=null){ok(typeof s.companionGuards==='object'&&!Array.isArray(s.companionGuards),'INVALID_GUARD_STATE');const seen=new Set();for(const [target,e] of Object.entries(s.companionGuards)){ok(units.get(s,target)?.hp>0&&e&&e.targetId===target&&typeof e.id==='string'&&/^guard:[A-Za-z0-9_.-]{1,60}$/.test(e.id)&&!seen.has(e.id)&&allowed(e.spellId)&&id(e.ownerId)&&Object.hasOwn(s.actors,e.ownerId)&&s.summonProvenance?.[e.sourceId]===e.ownerId&&id(e.castId)&&id(e.abilityId)&&int(e.mastery,4,5)&&int(e.points,1,1000000)&&int(e.remaining,1,100),'INVALID_GUARD_STATE');seen.add(e.id);}}
}
function details(e){return {effectId:e.id,recipientId:e.targetId,sourceId:e.sourceId,ownerId:e.ownerId,castId:e.castId,spellId:e.spellId,abilityId:e.abilityId};}
function effects(s){return Object.values(s.companionGuards??{}).map(e=>{const p=xy(units.get(s,e.targetId).position);return {instanceId:e.id,spellId:e.spellId,ownerId:e.ownerId,targetId:e.targetId,kind:'companionGuard',concentration:false,remaining:e.remaining,mastery:e.mastery,points:e.points,cells:[p],activeCells:z.contains(s,p)?[]:[p]};});}
function clear(s,targetId,reason,emit){const e=s.companionGuards?.[targetId];if(!e)return;delete s.companionGuards[targetId];emit('shield.ended',{...details(e),reason});}
function end(s,e,reason,emit){if(s.companionGuards?.[e.targetId]?.id===e.instanceId)clear(s,e.targetId,reason,emit);}
function tick(s,emit){for(const e of Object.values(s.companionGuards??{}))if(--e.remaining===0)clear(s,e.targetId,'duration',emit);}
function absorb(s,targetId,damage,emit){const e=s.companionGuards?.[targetId],a=units.get(s,targetId);if(!e||!damage||z.contains(s,a.position))return {absorbed:0,remaining:damage};const q=require('./shield_engine').absorbPool(e.points,damage);e.points=q.points;emit('shield.hit',{...details(e),absorbed:q.absorbed,spent:q.absorbed,points:q.points,position:xy(a.position)});m.visual(emit,e.spellId,'impact',[a.position]);if(!e.points)clear(s,targetId,'depleted',emit);return q;}
function guard(state,r){return m.transact(state,r,'companion-guard',['unitId','targetId','abilityId','hostCheck'],(s,r,emit)=>{
 const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group:g,unit:u}=found;ok(allowed(g.spellId),'GUARD_WRONG_PROFILE');
 const policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];ok(policy.allows('special',r.abilityId)&&validProfile(p),'GUARD_NOT_ALLOWED');
 const flags=['initiativeConfirmed','authorized','visible','friendly','commandAllowed','lineOfEffect'],h=r.hostCheck;ok(h&&Object.keys(h).every(k=>flags.includes(k))&&flags.every(k=>h[k]===true),'GUARD_HOST_REQUIRED');
 ok(policy.available&&s.actors[g.ownerId].hp>0&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId),'GUARD_ACTION_UNAVAILABLE');
 const a=units.get(s,r.targetId);ok(id(r.targetId)&&a&&r.targetId!==u.id&&a.hp>0&&dist(u.position,a.position)<=p.range&&!t.isStased(s,r.targetId)&&!z.contains(s,a.position)&&!s.arena.protected.some(q=>dist(q,a.position)===0),'GUARD_TARGET_UNAVAILABLE');
 s.companionGuards??={};ok(!Object.hasOwn(s.companionGuards,r.targetId),'GUARD_ALREADY_ACTIVE');s.companionGuardBudget??={};const prior=s.companionGuardBudget[g.ownerId],limit=Math.min(prior?.limit??p.uses,p.uses),spent=prior?.spent??0;ok(spent<limit,'GUARD_BUDGET_EXHAUSTED');
 const points=require('./summon_scaling').scale(p.amount,g.coreLevel),e={id:'guard:'+r.id,targetId:r.targetId,sourceId:u.id,ownerId:g.ownerId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId,mastery:g.coreLevel,points,remaining:p.duration};ok(!require('./effect_engine').list(s).some(x=>x.instanceId===e.id),'GUARD_ID_REUSED');s.companionGuards[r.targetId]=e;s.companionGuardBudget[g.ownerId]={limit,spent:spent+1};u.lastActionRound=s.chronicle.round;
 emit('shield.created',{...details(e),points,remaining:e.remaining,position:xy(a.position)});m.visual(emit,g.spellId,'impact',[a.position]);return {points,remaining:p.duration,usesLeft:limit-spent-1};
 });}
module.exports={EARTH,LIFE,validProfile,validate,effects,clear,end,tick,absorb,guard};
