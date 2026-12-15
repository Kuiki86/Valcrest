'use strict';
// Original-profile essence and astral traversal. Trusted host, not a second movement/status engine.
const m=require('./modular_transaction'), units=require('./combatant'), f=require('./force_engine'), z=require('./nullzone_engine'), t=require('./temporal_engine');
const {ok,int,id,dist,xy}=m;
const GHOST='pair:G-026:tiergeist', BONE='pair:G-026:todesgriff';
function validateTraits(o){const p=o.creatureTraits;if(p==null)return;ok(p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>['kind','statusImmunities','attackElement'].includes(k))&&['astral','undead','ordinary'].includes(p.kind)&&Array.isArray(p.statusImmunities)&&p.statusImmunities.every(id)&&new Set(p.statusImmunities).size===p.statusImmunities.length&&(p.attackElement==null||p.kind==='undead'&&['phys','schatten'].includes(p.attackElement)),'INVALID_CREATURE_TRAITS');}
function validPhaseProfile(p){return p&&p.kind==='astral-step'&&Object.keys(p).every(k=>['kind','distance'].includes(k))&&int(p.distance,1,8);}
function immune(s,targetId,statusId){const a=units.summon(s,targetId);if(!a)return false;return (a.group.spellId===BONE&&statusId==='seuchenfluch')||a.unit.original.creatureTraits?.statusImmunities.includes(statusId)===true;}
function attackElement(spell,original){return spell===BONE&&original?.creatureTraits?.kind==='undead'?original.creatureTraits.attackElement??null:null;}
function phase(state,r){return m.transact(state,r,'companion-astral',['unitId','abilityId','path','hostCheck'],(s,r,emit)=>{
 const a=units.summon(s,r.unitId);ok(a,'UNKNOWN_SUMMON');const {group:g,unit:u}=a, policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];
 ok(g.spellId===GHOST&&u.original.creatureTraits?.kind==='astral'&&policy.allows('special',r.abilityId)&&validPhaseProfile(p),'ASTRAL_NOT_ALLOWED');
 const h=r.hostCheck,flags=['authorized','initiativeConfirmed','commandAllowed','visiblePath','singleCell'];ok(h&&Object.keys(h).every(k=>flags.includes(k)||k==='permeableCells')&&flags.every(k=>h[k]===true)&&Array.isArray(h.permeableCells),'ASTRAL_HOST_REQUIRED');
 ok(policy.available&&s.actors[g.ownerId].hp>0&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId)&&require('./creature_ability').policy(s,u.id).movement,'ASTRAL_ACTION_UNAVAILABLE');
 const validCell=q=>q&&int(q.x,0,s.arena.width-1)&&int(q.y,0,s.arena.height-1)&&(q.z??0)===0&&Object.keys(q).every(k=>['x','y','z'].includes(k));
 ok(Array.isArray(r.path)&&r.path.length>=2&&r.path.length<=Math.min(u.stats.movement,require('./summon_scaling').scale(p.distance,g.coreLevel))&&r.path.every(validCell)&&h.permeableCells.every(validCell),'INVALID_ASTRAL_PATH');
 const key=q=>`${q.x},${q.y}`,allowed=new Set(h.permeableCells.map(key)),seen=new Set([key(u.position)]),crossed=new Set(),from=xy(u.position);ok(allowed.size===h.permeableCells.length,'INVALID_ASTRAL_PATH');let prev=from;
 for(const [i,q] of r.path.entries()){
  ok(Math.abs(q.x-prev.x)+Math.abs(q.y-prev.y)===1&&!seen.has(key(q))&&!z.contains(s,q),'INVALID_ASTRAL_PATH');seen.add(key(q));
  // Check every protection independently: terrain can mask a barrier/occupied cell in obstacle().
  ok(!s.arena.protected.some(x=>f.same(x,q))&&!require('./cast_engine').activeBarriers(s).some(x=>f.same(x,q))&&!units.entries(s).some(([k,x])=>k!==u.id&&f.same(x.position,q)),'ASTRAL_BLOCKED');
  const obstacle=f.obstacle(s,q,u.id);if(obstacle){ok(obstacle==='terrain'&&i<r.path.length-1&&allowed.has(key(q)),'ASTRAL_BLOCKED');crossed.add(key(q));}prev=q;
 }
 ok(crossed.size>0&&crossed.size===allowed.size&&[...allowed].every(k=>crossed.has(k)),'INVALID_ASTRAL_PERMEABILITY');
 u.position=xy(prev);u.lastActionRound=s.chronicle.round;
 emit('actor.moved',{actorId:u.id,ownerId:g.ownerId,spellId:g.spellId,castId:g.id,from,to:u.position});
 emit('summon.specialResolved',{sourceId:u.id,ownerId:g.ownerId,spellId:g.spellId,castId:g.id,abilityId:r.abilityId,outcome:'applied',position:u.position});m.visual(emit,g.spellId,'impact',[u.position]);return {distance:r.path.length};
 });}
module.exports={GHOST,BONE,validateTraits,validPhaseProfile,immune,attackElement,phase};
