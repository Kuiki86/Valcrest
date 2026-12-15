'use strict';
// V-027, a variant of the existing Bone Guardian fusion. Trusted host only.
// A corpse is persistent world data, NOT another actor, loot generator or timer.
const m=require('./modular_transaction'), scaling=require('./summon_scaling'), z=require('./nullzone_engine');
const {ok,id,int,xy,dist}=m, own=Object.hasOwn;
const SPELL='pair:G-026:todesgriff', VARIANT='V-027';
const classes=['small-animal','medium-animal','ordinary-humanoid','large-ordinary'];
const hpLimits=[20,35,50,70]; // approved design's provisional profile ceilings
const statuses=['available','animated','spent'];
const bools=['boss','elite','quest','protected','approved'];
function site(s){return s.corpseSiteId??s.chronicle?.combatId;}
function pos(p){return p&&int(p.x,0,31)&&int(p.y,0,31)&&(p.z??0)===0&&Object.keys(p).every(k=>['x','y','z'].includes(k));}
function local(s,p){return pos(p)&&p.x<s.arena.width&&p.y<s.arena.height;}
function profile(p){const a=scaling.snapshot(p);scaling.derive(a,5);return a;}
function checkProfile(c){scaling.derive(c.original,5);if(c.animation!==null){scaling.derive(c.animation,5);ok(c.animation.creatureTraits?.kind==='undead'&&c.animation.hp<=c.original.hp,'INVALID_CORPSE_ANIMATION');}}
function eligible(c,rank){return c.consecration==null&&c.approved&&!c.boss&&!c.elite&&!c.quest&&!c.protected&&classes.indexOf(c.bodyClass)>=0&&classes.indexOf(c.bodyClass)<rank&&c.animation!==null&&c.original.hp<=hpLimits[rank-1]&&c.animation.hp<=hpLimits[rank-1];}
function validate(s){if(s.consecrationActions!=null)ok(s.consecrationActions&&typeof s.consecrationActions==='object'&&!Array.isArray(s.consecrationActions)&&Object.entries(s.consecrationActions).every(([k,v])=>id(k)&&v===true),'INVALID_CONSECRATION_ACTIONS');if(s.corpseSiteId!=null)ok(id(s.corpseSiteId),'INVALID_CORPSE_SITE');const reg=s.corpses??{};ok(typeof reg==='object'&&!Array.isArray(reg),'INVALID_CORPSE_REGISTRY');const entities=new Set(),deaths=new Set(),bindings=new Set();for(const [k,c] of Object.entries(reg)){
 ok(c&&id(k)&&c.id===k&&id(c.entityId)&&id(c.deathId)&&id(c.siteId)&&!entities.has(c.entityId)&&!deaths.has(c.deathId)&&pos(c.position)&&typeof c.looted==='boolean'&&bools.every(b=>typeof c[b]==='boolean')&&[...classes,'other'].includes(c.bodyClass)&&statuses.includes(c.status),'INVALID_CORPSE');entities.add(c.entityId);deaths.add(c.deathId);checkProfile(c);
 if(c.claim!=null)ok(c.status==='available'&&id(c.claim.id)&&id(c.claim.ownerId)&&int(c.claim.rank,1,4),'INVALID_CLAIM');
 if(c.consecration!=null)ok(c.status==='available'&&c.consecration&&id(c.consecration.id)&&id(c.consecration.ownerId)&&int(c.consecration.rank,1,4),'INVALID_CORPSE_CONSECRATION');
 if(c.status==='animated'){ok(id(c.binding)&&!bindings.has(c.binding),'INVALID_CORPSE_BINDING');bindings.add(c.binding);const g=s.summons?.[c.binding];ok(g&&g.corpseId===k&&g.spellId===SPELL&&c.siteId===site(s)&&eligible(c,g.rank)&&Object.keys(g.units).length===1&&JSON.stringify(Object.values(g.units)[0].original)===JSON.stringify(c.animation)&&c.endReason==null,'INVALID_CORPSE_BINDING');}
 else {ok(c.binding==null,'INVALID_CORPSE_BINDING');if(c.status==='spent')ok(typeof c.endReason==='string'&&c.endReason.length>0&&int(c.lastHp,0,c.animation?.hp??0),'INVALID_SPENT_CORPSE');else ok(c.endReason==null&&c.lastHp==null,'INVALID_CORPSE');}
 }
 for(const g of Object.values(s.summons??{}))if(g.corpseId!=null)ok(own(reg,g.corpseId)&&reg[g.corpseId].binding===g.id&&reg[g.corpseId].status==='animated','INVALID_CORPSE_BINDING');
}
// Registration is a host-confirmed death snapshot. A stable world entity ID is unique across encounters.
// No new loot / XP / quest trigger. No public registration event (may be a hidden corpse).
function register(state,r){return m.transact(state,r,'corpse-register',['corpseId','entityId','deathId','actorId','position','bodyClass','original','animation','flags','looted','hostCheck'],(s,r)=>{
 const h=r.hostCheck,flags=r.flags;ok(h&&Object.keys(h).every(k=>['authorized','deathConfirmed','realBody','notSummoned'].includes(k))&&['authorized','deathConfirmed','realBody','notSummoned'].every(k=>h[k]===true),'CORPSE_HOST_REQUIRED');
 ok(id(r.corpseId)&&id(r.entityId)&&id(r.deathId)&&id(r.actorId)&&id(site(s))&&local(s,r.position)&&[...classes,'other'].includes(r.bodyClass)&&typeof r.looted==='boolean'&&flags&&Object.keys(flags).every(k=>bools.includes(k))&&bools.every(k=>typeof flags[k]==='boolean'),'INVALID_CORPSE');
 const a=s.actors[r.actorId];ok(!own(s.summonProvenance??{},r.actorId)&&!own(s.summonProvenance??{},r.entityId)&&!require('./combatant').summon(s,r.actorId)&&(!a||a.hp===0&&dist(a.position,r.position)===0),'CORPSE_SOURCE_NOT_DEAD');
 s.corpses??={};ok(!own(s.corpses,r.corpseId)&&!Object.values(s.corpses).some(c=>c.entityId===r.entityId||c.deathId===r.deathId),'CORPSE_ID_REUSED');
 const c={id:r.corpseId,entityId:r.entityId,deathId:r.deathId,siteId:site(s),position:xy(r.position),bodyClass:r.bodyClass,original:profile(r.original),animation:r.animation==null?null:profile(r.animation),...flags,looted:r.looted,status:'available',binding:null};checkProfile(c);s.corpses[c.id]=c;
 });}
function cast(state,r){return m.transact(state,r,'corpse-cast',['actorId','spellId','rank','variant','corpseId','position','command','hostCheck'],(s,r,emit)=>{
 const u=require('./summon_engine'),h=r.hostCheck;ok(r.spellId===SPELL&&r.variant===VARIANT,'INVALID_CORPSE_VARIANT');
 ok(h&&Object.keys(h).every(k=>['authorized','visible','lineOfSight','bodyPresent','profileApproved'].includes(k))&&['authorized','visible','lineOfSight','bodyPresent','profileApproved'].every(k=>h[k]===true),'CORPSE_HOST_REQUIRED');
 ok(id(r.corpseId)&&own(s.corpses??{},r.corpseId),'UNKNOWN_CORPSE');const c=s.corpses[r.corpseId];ok(c.status==='available'&&c.binding==null,'CORPSE_UNAVAILABLE');ok(c.consecration==null,'CORPSE_CONSECRATED');ok(!c.claim||c.claim.ownerId===r.actorId,'CLAIM_RESERVED');ok(c.siteId===site(s)&&local(s,c.position)&&!z.contains(s,c.position)&&!s.arena.protected.some(p=>dist(p,c.position)===0)&&!s.arena.blocked.some(p=>dist(p,c.position)===0)&&!require('./cast_engine').activeBarriers(s).some(p=>dist(p,c.position)===0),'CORPSE_PROTECTED_OR_REMOTE');
 const {a,mana}=m.caster(s,r,{core:false});ok(eligible(c,r.rank),'CORPSE_NOT_ELIGIBLE');
 // The body remains at its registered site; use its own cell or one adjacent free cell
 // (the defeated host actor may still occupy the body cell).
 ok(local(s,r.position)&&u.free(s,r.position)&&dist(c.position,a.position)<=3&&dist(a.position,r.position)<=3&&dist(c.position,r.position)<=1&&u.commands.includes(r.command),'INVALID_CORPSE_POSITION');
 const uid=r.id+'.1',unit=u.makeUnit(s,r.actorId,uid,SPELL,structuredClone(c.animation),a.progress.coreMastery[u.CORE],r.position,r.command);
 delete c.claim;c.status='animated';c.binding=r.id;u.installGroup(s,r,a,{[uid]:unit},emit,c.id);
 emit('corpse.animated',{effectId:r.id,instanceId:uid,ownerId:r.actorId,spellId:SPELL,mode:VARIANT,position:xy(r.position)});return {manaSpent:mana};
 },{cast:true});}
// Called by the existing summon lifecycle on every termination, never by a separate timer.
function release(s,g,reason,emit){if(g.corpseId==null)return;const c=s.corpses?.[g.corpseId];ok(c&&c.status==='animated'&&c.binding===g.id,'INVALID_CORPSE_BINDING');const u=Object.values(g.units)[0];c.status='spent';c.binding=null;c.endReason=reason;c.lastHp=u.hp;
 // No original corpse coordinates, identity or loot contents leave private state.
 emit('corpse.returned',{effectId:g.id,instanceId:u.id,ownerId:g.ownerId,spellId:SPELL,mode:VARIANT,reason});}
// Marks existing host loot as taken, never creates loot or resets a spent corpse.
function markLooted(state,r){return m.transact(state,r,'corpse-looted',['corpseId','hostCheck'],(s,r)=>{ok(r.hostCheck?.authorized===true&&r.hostCheck?.existingLootTaken===true&&Object.keys(r.hostCheck).every(k=>['authorized','existingLootTaken'].includes(k)),'CORPSE_HOST_REQUIRED');ok(id(r.corpseId)&&own(s.corpses??{},r.corpseId),'UNKNOWN_CORPSE');const c=s.corpses[r.corpseId];ok(c.status!=='animated'&&!c.looted,'CORPSE_LOOT_UNAVAILABLE');c.looted=true;});}
// Trusted host bridge for the approved Totenweihe; actual fusion registration/payment remains separate.
// Evidence is a canonical, host-owned action receipt, not a player-provided capability.
function sealBody(s,r,emit,paidExternally){
 const c=s.corpses?.[r.corpseId],h=r.hostCheck;ok(c&&c.status==='available'&&c.consecration==null&&c.siteId===site(s)&&local(s,c.position)&&!c.protected&&!c.quest&&!z.contains(s,c.position)&&!s.arena.protected.some(p=>dist(p,c.position)===0)&&id(r.actorId)&&own(s.actors,r.actorId)&&s.actors[r.actorId].hp>0&&dist(s.actors[r.actorId].position,c.position)<=1&&int(r.rank,1,4)&&id(r.actionId)&&h?.authorized===true&&h.bodyPresent===true,'CORPSE_CONSECRATION_FORBIDDEN');
 let manaSpent=0;
 if(paidExternally)ok(h.fusionPaidAndResolved===true,'CORPSE_CONSECRATION_FORBIDDEN');
 else{
  ok(r.spellId==='pair:009:heiligeslicht'&&h.fusionPaidAndResolved==null&&h.visible===true&&
     h.lineOfSight===true&&h.placementAllowed===true&&c.approved,'INVALID_CONSECRATION');
  manaSpent=m.caster(s,r,{concentration:false}).mana;
 }
 require('./rune_permission').bindConsecration(s,c,r);
 emit('corpse.consecrated',{actorId:r.actorId,effectId:r.actionId,hidden:true});
 if(!paidExternally)m.visual(emit,r.spellId,'impact',[c.position]);
 return paidExternally?{protected:true}:{protected:true,manaSpent,effectId:r.actionId};
}
function consecrate(state,r){
 return m.transact(state,r,'corpse-consecrate',['corpseId','actorId','rank','actionId','hostCheck'],
   (s,r,emit)=>sealBody(s,r,emit,true));
}
function castConsecration(state,r){
 return m.transact(state,r,'corpse-seal',['corpseId','actorId','spellId','rank','hostCheck'],
   (s,r,emit)=>sealBody(s,{...r,actionId:r.id},emit,false),{cast:true});
}
function dispelConsecration(state,r){return m.transact(state,r,'corpse-dispel',['corpseId','effectId','hostCheck'],(s,r,emit)=>{const c=s.corpses?.[r.corpseId];ok(c?.consecration?.id===r.effectId&&c.siteId===site(s)&&r.hostCheck?.authorized===true&&r.hostCheck.dispelSucceeded===true,'CORPSE_DISPEL_FORBIDDEN');delete c.consecration;emit('corpse.consecrationEnded',{effectId:r.effectId,hidden:true});});}
function necromancyAllowed(s,corpseId,actorId){const c=s.corpses?.[corpseId];return !!c&&(!c.claim||c.claim.ownerId===actorId)&&c.status==='available'&&c.consecration==null&&c.approved&&!c.protected&&!c.quest&&!c.boss&&!c.elite;}
// Internal mutation helper for the transaction-local clone only.
function burstBody(s,key,consume=false,actorId){
 ok(id(key)&&own(s.corpses??{},key),'UNKNOWN_CORPSE');
 const c=s.corpses[key];
 ok(!c.consecration,'CORPSE_CONSECRATED');
 ok(necromancyAllowed(s,key,actorId)&&classes.includes(c.bodyClass)&&c.binding==null&&
    c.siteId===site(s)&&local(s,c.position)&&!z.contains(s,c.position)&&
    ![...s.arena.protected,...s.arena.blocked,...require('./cast_engine').activeBarriers(s)].some(p=>dist(p,c.position)===0),'CORPSE_UNAVAILABLE');
 if(consume){delete c.claim;c.status='spent';c.endReason='leichenexplosion';c.lastHp=0;}
 return xy(c.position);
}
module.exports={burstBody,castConsecration,consecrate,dispelConsecration,necromancyAllowed,SPELL,VARIANT,register,cast,release,markLooted,validate,eligible};

// Ownership is part of the existing corpse record. Consecration always wins.
function claim(state,r){
 return m.transact(state,r,'corpse-claim',['spellId','actorId','rank','corpseId','hostCheck'],(s,q,emit)=>{
  const h=q.hostCheck,c=s.corpses?.[q.corpseId];
  ok(q.spellId==='pair:009:todesgriff'&&c&&!c.claim&&h?.authorized===true&&h.bodyPresent===true&&
     h.lineOfSight===true&&h.visible===true&&h.placementAllowed===true,'CLAIM_FORBIDDEN');
  const p=burstBody(s,q.corpseId,false,q.actorId);
  const {a,mana}=m.caster(s,q,{concentration:false});
  ok(dist(a.position,p)<=1,'CLAIM_RANGE');
  c.claim={id:q.id,ownerId:q.actorId,rank:q.rank};
  emit('corpse.claimed',{hidden:true,effectId:q.id});
  m.visual(emit,q.spellId,'impact',[p]);return {manaSpent:mana,effectId:q.id};
 },{cast:true});
}
function unbind(state,r){
 return m.transact(state,r,'corpse-unbind',['actorId','corpseId','effectId','hostCheck'],(s,q,emit)=>{
  const h=q.hostCheck,c=s.corpses?.[q.corpseId],a=s.actors[q.actorId];
  ok(c?.claim&&c.claim.id===q.effectId&&id(q.actorId)&&a?.hp>0&&c.siteId===site(s)&&
    h?.authorized===true&&h.bodyPresent===true,'INVALID_CLAIM');
  if(q.actorId!==c.claim.ownerId){
   ok(h.breakConfirmed===true&&h.costPaid===true&&typeof h.succeeded==='boolean','BREAK_REQUIRED');
   if(!h.succeeded)return {released:false};
  }
  delete c.claim;emit('corpse.unbound',{effectId:q.effectId,hidden:true});return {released:true};
 });
}
Object.assign(module.exports,{claim,unbind});

// Internal D04 mutation on a transaction-local snapshot. No body, loot or action is recreated.
function withdrawExperimental(s,key,emit){
 let ended=0;
 for(const c of Object.values(s.corpses??{}))for(const [field,type] of [['claim','corpse.unbound'],['consecration','corpse.consecrationEnded']]){
  const e=c[field];if(e?.originKey!==key)continue;
  delete c[field];emit(type,{effectId:e.id,reason:'revoked',hidden:true});ended++;
 }
 return ended;
}
module.exports.withdrawExperimental=withdrawExperimental;
