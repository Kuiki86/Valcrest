'use strict';
// Trusted host entry point; original-profile push, no invented damage or balance values.
const m=require('./modular_transaction'), units=require('./combatant'), f=require('./force_engine'), t=require('./temporal_engine'), z=require('./nullzone_engine'), e=require('./effect_engine');
const {ok,int,id,dist,xy}=m;
const profiles=new Set(['pair:G-026:kraftstoss','pair:G-026:sturmruf']);
function validForceProfile(p){return p&&p.kind==='push'&&Object.keys(p).every(k=>['kind','distance','range'].includes(k))&&int(p.distance,1,8)&&int(p.range,1,32);}
function push(state,r){return m.transact(state,r,'companion-force',['unitId','targetId','abilityId','hostCheck'],(s,r,emit)=>{
 const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group:g,unit:u}=found;
 ok(profiles.has(g.spellId),'COMPANION_FORCE_WRONG_PROFILE');
 const policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];
 ok(policy.allows('special',r.abilityId)&&validForceProfile(p),'COMPANION_FORCE_NOT_ALLOWED');
 const h=r.hostCheck,required=['initiativeConfirmed','authorized','visible','hostile','commandAllowed','lineOfEffect','singleCell'],checks=['resisted','immune'];
 ok(h&&Object.keys(h).every(k=>required.includes(k)||checks.includes(k))&&required.every(k=>h[k]===true)&&checks.every(k=>typeof h[k]==='boolean'),'COMPANION_FORCE_HOST_REQUIRED');
 ok(policy.available&&u.command!=='follow'&&s.actors[g.ownerId].hp>0&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId),'COMPANION_FORCE_ACTION_UNAVAILABLE');
 const a=units.get(s,r.targetId);ok(id(r.targetId)&&a&&r.targetId!==u.id&&r.targetId!==g.ownerId&&units.summon(s,r.targetId)?.group.ownerId!==g.ownerId&&a.hp>0&&dist(u.position,a.position)>0&&dist(u.position,a.position)<=p.range&&!t.isStased(s,r.targetId)&&!z.contains(s,a.position)&&!s.arena.protected.some(q=>f.same(q,a.position)),'COMPANION_FORCE_TARGET_UNAVAILABLE');
 const before=e.list(s),ctx={sourceId:u.id,ownerId:g.ownerId,targetId:r.targetId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId};
 const ev=(type,detail)=>emit(type,{...ctx,...detail});
 const result=f.apply(s,{...ctx,vector:f.direction(u.position,a.position,'push'),budget:require('./summon_scaling').scale(p.distance,g.coreLevel),hostCheck:{authorized:true,singleCell:true,resisted:h.resisted,immune:h.immune,protected:false}},ev);
 u.lastActionRound=s.chronicle.round;
 ev('summon.specialResolved',{outcome:result.path.length?'applied':result.reason,amount:result.path.length,position:result.to});
 if(result.path.length||result.collision)m.visual(emit,g.spellId,'impact',[result.to]);
 e.visibilityChanges(before,s,emit);
 return {distance:result.path.length,reason:result.reason,collision:result.collision};
 });}
module.exports={validForceProfile,push};
