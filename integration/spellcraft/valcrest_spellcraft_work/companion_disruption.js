'use strict';
// Trusted host only. Original-profile targeted field interruption; reuse canonical effect termination.
const m=require('./modular_transaction'), units=require('./combatant'), effects=require('./effect_engine'), z=require('./nullzone_engine'), t=require('./temporal_engine');
const {ok,int,id,dist,xy}=m, VOID='pair:G-026:leerenblick';
const kinds=new Set(['barrier','shield','companionGuard','gravityField','magneticField','silenceField','opticalField']);
function validProfile(p){return p&&p.kind==='fieldDisruption'&&Object.keys(p).every(k=>['kind','range','maxMastery','effectKinds'].includes(k))&&int(p.range,1,32)&&int(p.maxMastery,1,5)&&Array.isArray(p.effectKinds)&&p.effectKinds.length>0&&p.effectKinds.every(k=>kinds.has(k))&&new Set(p.effectKinds).size===p.effectKinds.length;}
function disrupt(state,r){return m.transact(state,r,'companion-disruption',['unitId','effectId','abilityId','position','hostCheck'],(s,r,emit)=>{
 const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group:g,unit:u}=found;ok(g.spellId===VOID,'DISRUPTION_WRONG_PROFILE');
 const policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];ok(policy.allows('special',r.abilityId)&&validProfile(p),'DISRUPTION_NOT_ALLOWED');
 const required=['initiativeConfirmed','authorized','identified','visible','hostile','commandAllowed','lineOfEffect','bannable'], checks=['protected','resisted'],h=r.hostCheck;
 ok(h&&Object.keys(h).every(k=>required.includes(k)||checks.includes(k))&&required.every(k=>h[k]===true)&&checks.every(k=>typeof h[k]==='boolean'),'DISRUPTION_HOST_REQUIRED');
 ok(policy.available&&u.command!=='follow'&&s.actors[g.ownerId].hp>0&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId),'DISRUPTION_ACTION_UNAVAILABLE');
 const before=effects.list(s), matches=before.filter(e=>e.instanceId===r.effectId);ok(matches.length===1,'DISRUPTION_UNKNOWN_EFFECT');const target=matches[0];
 ok(!h.protected&&target.ownerId!==g.ownerId&&target.targetId!==g.ownerId&&target.targetId!==u.id&&p.effectKinds.includes(target.kind)&&int(target.mastery,1,p.maxMastery)&&!target.cells.some(a=>s.arena.protected.some(b=>dist(a,b)===0)),'DISRUPTION_EFFECT_INELIGIBLE');
 const pos=r.position;ok(pos&&Object.keys(pos).every(k=>['x','y','z'].includes(k))&&int(pos.x,0,s.arena.width-1)&&int(pos.y,0,s.arena.height-1)&&(pos.z??0)===0&&dist(u.position,pos)<=p.range&&target.activeCells.some(a=>dist(a,pos)===0)&&!z.contains(s,pos),'DISRUPTION_POSITION_UNAVAILABLE');
 const ctx={sourceId:u.id,ownerId:g.ownerId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId,effectId:target.instanceId,originalSpellId:target.spellId,recipientId:target.targetId??target.ownerId,position:xy(pos)};
 // Shared lifecycle emits canonical termination and reconciliation; do not mutate effect pools directly.
 u.lastActionRound=s.chronicle.round;
 if(!h.resisted){effects.end(s,target,'field-disrupted',emit);effects.visibilityChanges(before,s,emit);}
 emit('summon.specialResolved',{...ctx,outcome:h.resisted?'resisted':'applied',reason:'field-disruption'});m.visual(emit,g.spellId,'impact',[pos]);
 return {disrupted:!h.resisted};
 });}
module.exports={VOID,validProfile,disrupt};
