'use strict';
// Trusted host boundary. Only time actually advanced outside combat is charged here.
const {ok,int,id,dist,transact}=require('./modular_transaction'),x=require('./controlled_constructs');
const units=s=>Object.values(s.controlledConstructs??{}).flatMap(e=>e.units.map(u=>({e,u})));
function release(e,u,emit,reason){
 if(!u.grip)return;
 emit('hand.released',{effectId:e.id,instanceId:u.id,spellId:e.spellId,actorId:e.ownerId,targetId:u.grip,reason});
 delete u.grip;
}
function held(s,k){
 return units(s).some(({e,u})=>u.grip===k&&valid(s,e,u));
}
function valid(s,e,u){
 const a=s.actors[u.grip],o=s.actors[e.ownerId],z=require('./nullzone_engine');
 return e.spellId==='006'&&a?.hp>0&&o.hp>0&&dist(a.position,u.position)<=1&&dist(o.position,u.position)<=x.rules('006',e.rank).range&&
 ![a,o,u].some(v=>z.contains(s,v.position))&&!require('./temporal_engine').isStased(s,e.ownerId);
}
function reconcile(s,emit){for(const {e,u} of units(s))if(u.grip&&!valid(s,e,u))release(e,u,emit,'interrupted');}
function hand(state,r){return transact(state,r,'hand-command',['actorId','unitId','effectId','action','targetId','hostCheck'],(s,q,emit)=>{
 const h=q.hostCheck,t=q.targetId,a=s.actors[q.actorId];
 ok(id(t)&&id(q.actorId)&&a?.hp>0&&h?.authorized===true&&h.targetId===t,'HAND_AUTH');
 reconcile(s,emit);
 const escape=q.action==='escape';
 const {e,u}=x.group(s,{...q,actorId:escape?s.controlledConstructs?.[q.effectId]?.ownerId:q.actorId});
 ok(e.spellId==='006','HAND_ONLY');
 const ctx={actorId:q.actorId,targetId:t,instanceId:u.id,effectId:e.id,spellId:e.spellId,abilityId:q.action};
 if(escape){
  ok(t===q.actorId&&u.grip===t&&h.turnConfirmed===true&&a.actions>0&&typeof h.strengthPassed==='boolean'&&!require('./temporal_engine').isStased(s,t)&&require('./spatial_engine').policy(s,t).physicalAction,'INVALID_ESCAPE');
  a.actions--;emit('hand.escape',{...ctx,outcome:h.strengthPassed?'success':'failed'});
  if(h.strengthPassed)release(e,u,emit,'escaped');return {escaped:h.strengthPassed};
 }
 if(q.action==='release'){ok(u.grip===t,'NO_GRIP');release(e,u,emit,'released');return;}
 ok(!u.grip&&h.pathClear===true,'HAND_OCCUPIED');
 if(q.action==='grip'){
  ok(t!==q.actorId&&h.gripAllowed===true&&typeof h.resisted==='boolean'&&!held(s,t)&&valid(s,e,{...u,grip:t}),'INVALID_GRIP');
  x.spend(s,e,a);if(!h.resisted)u.grip=t;
  emit('hand.grip',{...ctx,outcome:h.resisted?'resisted':'held'});return {held:!h.resisted};
 }
 const obj=s.structures?.[t];
 ok(q.action==='manipulate'&&obj?.points>0&&!obj.protected&&!obj.quest&&!obj.artifact&&dist(obj.position,u.position)<=1&&h.mechanismConfirmed===true&&typeof h.complex==='boolean'&&(!h.complex||e.rank>=3)&&
 !require('./nullzone_engine').contains(s,obj.position)&&require('./rune_permission').access(s,{objectId:t,principalId:q.actorId,groups:h.groups,gameMinute:h.gameMinute,hostCheck:h}).allowed,'MECHANISM_LOCKED');
 x.spend(s,e,a);emit('hand.manipulated',{...ctx,hidden:h.visible!==true});return {confirmed:true};
});}
function clock(state,r){return transact(state,r,'construct-clock',['from','to','hostCheck'],(s,q,emit)=>{
 const h=q.hostCheck;
 ok(h?.authorized===true&&h.clockConfirmed===true&&['world','combat','paused'].includes(h.phase)&&int(q.from)&&int(q.to,q.from)&&q.from===(s.constructMinute??q.from)&&
 (h.phase!=='paused'||q.to===q.from),'INVALID_CLOCK');
 s.constructMinute=q.to;
 if(h.phase!=='world')return;
 for(const e of Object.values(s.controlledConstructs??{})){
  const rule=x.rules(e.spellId,e.rank);
  if(!rule.minutes)continue;
  const ticks=(e.ticks??e.remaining*3600/rule.duration)-Math.min(rule.minutes,q.to-q.from)*3600/rule.minutes;
  if(ticks<=0||s.actors[e.ownerId].hp<=0)x.end(s,e,'world-expired',emit);
  else {e.ticks=ticks;e.remaining=Math.ceil(ticks*rule.duration/3600);}
 }
 reconcile(s,emit);
});}
module.exports={clock,hand,reconcile,held,release};
