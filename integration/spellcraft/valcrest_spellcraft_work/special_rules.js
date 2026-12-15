'use strict';
const {ok,dist,int,id}=require('./modular_transaction'),cfg=require('./combat_balance.json');
const gear=require('./equipment_engine'),force=require('./force_engine');
const weapons=Object.freeze(Object.fromEntries(Object.entries(cfg.specials).map(([k,v])=>[k,v.id])));
function ready(s,e){
 return !e.splitRank&&e.rank>=4&&e.lastRound!==s.chronicle.round&&
  (s.specialReady?.[e.ownerId]??0)<=s.chronicle.round;
}
function validate(s){
 if(s.specialReady!=null)ok(typeof s.specialReady==='object'&&!Array.isArray(s.specialReady)&&
  Object.entries(s.specialReady).every(([k,n])=>id(k)&&Object.hasOwn(s.actors,k)&&int(n,1,(s.chronicle?.round??0)+2)),'INVALID_COOLDOWN');
}
function plan(s,e,u,q){
 const p=cfg.specials[u.form];
 ok(ready(s,e)&&p.id===q.specialId&&q.hits.length<=p.power.length,'SPECIAL_UNAVAILABLE');
 let first,last=0;
 const powers=q.hits.map(({targetId,hostCheck:h},i)=>{
  const t=require('./combatant').get(s,targetId);
  ok(id(targetId)&&t?.hp>0&&h?.specialConfirmed===true,'UNVERIFIED_SPECIAL');
  const d=dist(u.position,t.position),v=[t.position.x-u.position.x,t.position.y-u.position.y];
  ok(d>=1&&d<=p.reach,'SPECIAL_RANGE');
  first??=v;
  const dot=first[0]*v[0]+first[1]*v[1],cross=first[0]*v[1]-first[1]*v[0];
  if(p.shape==='line')ok(dot>0&&!cross&&d>last,'SPECIAL_LINE');
  if(['arc','fan'].includes(p.shape))ok(dot>=0&&(p.shape!=='fan'||Math.abs(cross)<=dot),'SPECIAL_ARC');
  last=d;
  let power=p.power[i];
  if(p.woundedBonus&&2*t.hp<=t.maxHp)power+=p.woundedBonus;
  if(p.armoredBonus&&Object.values(s.equipment??{}).some(a=>a.ownerId===targetId&&gear.stats(a).ac>0))power+=p.armoredBonus;
  ok(h.powerPercent==null||h.powerPercent===power,'SPECIAL_POWER_MISMATCH');
  ok(h.equipment==null||p.wear,'UNEXPECTED_WEAR');
  return power;
 });
 (s.specialReady??={})[e.ownerId]=s.chronicle.round+cfg.cooldown[e.rank];
 return {powers,p};
}
function follow(s,e,u,hit,result,p,emit){
 const {targetId,hostCheck:h}=hit,t=require('./combatant').get(s,targetId);
 if(!result.hpLoss){ok(h.equipment==null,'NO_CONFIRMED_WEAR');return;}
 const ctx={targetId,actorId:e.ownerId,abilityId:p.id};
 if(p.wear){
  const armor=Object.entries(s.equipment??{}).filter(([,a])=>a.ownerId===targetId&&a.equipped&&a.baseAC>0&&a.durability);
  if(armor.length){
   const key=h.armorId;
   ok(!h.equipment&&armor.some(([k])=>k===key),'ARMOR_ID_REQUIRED');
   result.wear=gear.wear(s,key,p.wear,ctx,emit);
  }else if(h.equipment){
   const a=h.equipment;
   ok(!s.equipment&&a.committed===true&&id(a.objectId)&&int(a.before,1)&&a.after===Math.max(0,a.before-p.wear)&&a.targetId===targetId,'INVALID_EQUIPMENT_RESULT');
   result.wear=a.before-a.after;
   emit('equipment.changed',{...ctx,objectId:a.objectId,amount:result.wear,remaining:a.after,hidden:a.visible!==true});
  }
 }
 if((p.push||p.pull)&&t?.hp>0){
  const budget=p.push??Math.min(p.pull,dist(u.position,t.position)-1);
  result.distance=0;
  if(!budget)return;
  const engine=require('./effect_engine'),before=engine.list(s);
  const v=force.apply(s,{targetId,sourceId:e.ownerId,spellId:e.spellId,castId:e.id.slice(10),
   vector:force.direction(u.position,t.position,p.push?'push':'pull'),budget,hostCheck:h.force},emit);
  result.distance=v.path.length;
  engine.visibilityChanges(before,s,emit);
 }
}
module.exports={weapons,ready,validate,plan,follow};
