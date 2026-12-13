'use strict';
// 006, 008, 010: common persistent-in-combat remote construct lifecycle. No separate NPC or inventory store.
// Host remains authoritative for line of sight, real weapon attack resolution, item changes and perception.
const m=require('./modular_transaction'),f=require('./force_engine'),z=require('./nullzone_engine');
const {ok,id,int,xy,dist}=m,own=Object.hasOwn,HAND='006',EYE='008',VEIL='pair:008:trugbild',SUN='pair:008:heiligeslicht',WEAPON='010',spells=[HAND,EYE,WEAPON];
const weapons={sword:'rundumschlag',greatsword:'spaltender-hieb',dagger:'praezisionsstich',axe:'ruestungsspalt',hammer:'wuchtschlag',spear:'durchstoss',mace:'erschuetterung',bow:'faecherpfeile',crossbow:'durchschlagsbolzen',scythe:'sensenbogen',chain:'fesselzug'};
const eye=id=>id===EYE||id===VEIL||id===SUN;
function rules(spell,rank){if(eye(spell))spell=EYE;ok(spells.includes(spell)&&int(rank,1,5),'INVALID_CONSTRUCT_RANK');let k=rank-1;if(spell===HAND)return {count:rank===5?2:1,hp:[15,20,25,30,40][k],dice:[3,3,4,4,5][k],sides:8,movement:[3,4,4,5,6][k],range:[5,6,7,8,10][k],duration:[4,4,5,5,6][k],minutes:[5,10,15,20,30][k]};if(spell===EYE)return {count:rank===5?2:1,movement:4,rangeMeters:[25,50,100,200,500][k],radius:5,duration:5,minutes:rank===5?60:15};return {count:rank===5?2:1,dice:[2,3,3,3,4][k],sides:[8,6,8,8,8][k],movement:[3,3,4,4,5][k],range:rank+5,duration:[3,3,4,4,5][k]};}
const point=(s,p)=>p&&f.inside(s,p)&&(p.z??0)===0;
function free(s,p){return point(s,p)&&!z.contains(s,p)&&!s.arena.blocked.some(x=>f.same(x,p))&&!s.arena.protected.some(x=>f.same(x,p))&&!require('./cast_engine').activeBarriers(s).some(x=>f.same(x,p));}
function groups(s){return Object.values(s.controlledConstructs??{});}
function validate(s){ok(s.controlledConstructs==null||s.controlledConstructs&&typeof s.controlledConstructs==='object'&&!Array.isArray(s.controlledConstructs),'INVALID_CONSTRUCT_STORE');const owners=new Set();for(const [k,e] of Object.entries(s.controlledConstructs??{})){const q=rules(e.spellId,e.rank);ok(e.splitRank===undefined||e.spellId===WEAPON&&int(e.splitRank,1,5),'INVALID_SPLIT_RANK');ok(e.spellId!==SUN||int(e.fusionRank,1,4)&&e.rank>=e.fusionRank+1,'INVALID_SUN_EYE');ok(e.spellId!==VEIL||int(e.fusionRank,1,4)&&e.rank>=Math.max(3,e.fusionRank+1),'INVALID_VEIL');ok(id(k)&&k===e.id&&own(s.actors,e.ownerId)&&!owners.has(e.ownerId)&&int(e.remaining,1,q.duration)&&int(e.lastRound,0,s.chronicle?.round??0)&&Array.isArray(e.units)&&e.units.length>=1&&e.units.length<=q.count,'INVALID_CONSTRUCT');ok(e.ticks==null||q.minutes&&int(e.ticks,1,3600)&&Math.ceil(e.ticks*q.duration/3600)===e.remaining,'BAD_TICKS');owners.add(e.ownerId);const ids=new Set();for(const u of e.units){ok(u.grip==null||e.spellId===HAND&&id(u.grip)&&own(s.actors,u.grip)&&!u.guard,'BAD_GRIP');ok(id(u.id)&&!ids.has(u.id)&&point(s,u.position)&&(e.spellId===WEAPON?own(weapons,u.form):u.form==null)&&(e.spellId===HAND?int(u.hp,1,q.hp):u.hp==null)&&(u.guard==null||e.spellId===HAND&&u.guard&&own(s.actors,u.guard.targetId)&&int(u.guard.round,1,s.chronicle?.round??0)),'INVALID_CONSTRUCT_UNIT');ids.add(u.id);}}}
function active(s,e,u){return s.actors[e.ownerId]?.hp>0&&!z.contains(s,s.actors[e.ownerId].position)&&!require('./temporal_engine').isStased(s,e.ownerId)&&!z.contains(s,u.position);}
function effects(s){return groups(s).map(e=>({instanceId:e.id,spellId:e.spellId,ownerId:e.ownerId,kind:'controlledConstruct',concentration:true,remaining:e.remaining,mastery:e.rank,private:eye(e.spellId),cells:e.units.map(u=>xy(u.position)),activeCells:e.units.filter(u=>active(s,e,u)).map(u=>xy(u.position))}));}
function end(s,e,reason,emit){const g=s.controlledConstructs?.[e.instanceId??e.id];if(!g)return;for(const u of g.units)require('./construct_actions').release(g,u,emit,reason);delete s.controlledConstructs[g.id];emit('construct.ended',{effectId:g.id,spellId:g.spellId,actorId:g.ownerId,reason,hidden:eye(g.spellId)});}
function tick(s,emit){require('./construct_actions').reconcile(s,emit);for(const e of groups(s)){if(e.ticks!=null)e.ticks-=3600/rules(e.spellId,e.rank).duration;if(--e.remaining===0||s.actors[e.ownerId].hp<=0)end(s,e,e.remaining===0?'duration':'owner-defeated',emit);else for(const u of e.units)delete u.guard;}}
function inRange(s,e,p,h){const q=rules(e.spellId,e.rank);return eye(e.spellId)?Number.isFinite(h?.distanceMeters)&&h.distanceMeters>=0&&h.distanceMeters<=q.rangeMeters:dist(s.actors[e.ownerId].position,p)<=q.range;}
function cast(state,r){return m.transact(state,r,'construct-cast',['actorId','spellId','rank','units','hostCheck'],(s,r,emit)=>{const h=r.hostCheck,veil=r.spellId===VEIL,fusion=veil||r.spellId===SUN;
const rank=fusion?s.actors[r.actorId]?.progress?.coreMastery?.[EYE]:r.rank;
const q=rules(r.spellId,rank);
if(h?.splitRank!==undefined){
 const sc=require('./spellcraft');
 const preview=sc.checkModifiers(r.spellId,{form:'waffe',runes:['spaltung'],runeSlots:h.runeSlots});
 ok(r.spellId===WEAPON&&h.runeEquipped===true&&int(h.splitRank,1,5)&&
    preview.errors.every(x=>x==='NEW_MODIFIER_POLICY_PENDING'),'INVALID_SPLIT_LOADOUT');
}ok(h?.authorized===true&&h.placementAllowed===true&&Array.isArray(r.units)&&r.units.length>=1&&r.units.length<=q.count,'CONSTRUCT_HOST_REQUIRED');const {a,mana}=m.caster(s,r,{core:!fusion});const k='construct-'+r.id;ok(id(k)&&!require('./effect_engine').list(s).some(e=>e.instanceId===k),'EFFECT_ID_REUSED');const e={id:k,spellId:r.spellId,ownerId:r.actorId,rank,...(h.splitRank?{splitRank:h.splitRank}:{}),...(fusion?{fusionRank:r.rank}:{}),remaining:q.duration,lastRound:0,units:[]};for(const [i,u] of r.units.entries()){ok(free(s,u.position)&&inRange(s,e,u.position,{distanceMeters:h.distanceMeters?.[i]})&&(!e.units.some(x=>f.same(x.position,u.position)))&&(r.spellId===WEAPON?own(weapons,u.form):u.form==null),'INVALID_CONSTRUCT_PLACEMENT');e.units.push({id:k+'.'+(i+1),position:xy(u.position),...(r.spellId===WEAPON?{form:u.form}:{}),...(r.spellId===HAND?{hp:q.hp}:{})});}s.controlledConstructs??={};s.controlledConstructs[k]=e;emit('construct.created',{effectId:k,spellId:r.spellId,actorId:r.actorId,remaining:q.duration,hidden:eye(r.spellId)});if(!veil)m.visual(emit,r.spellId,'cast',[a.position]);return {manaSpent:mana,effectId:k};},{cast:true});}
function group(s,r){const e=s.controlledConstructs?.[r.effectId],u=e?.units.find(x=>x.id===r.unitId);ok(e&&u&&e.ownerId===r.actorId&&active(s,e,u),'CONSTRUCT_UNAVAILABLE');return {e,u,a:s.actors[e.ownerId]};}
function spend(s,e,a,emit){ok(a.actions>0&&e.lastRound!==s.chronicle.round&&require('./spatial_engine').policy(s,e.ownerId).physicalAction&&require('./transformation_engine').policy(s,e.ownerId).canCast,'CONSTRUCT_ACTION_UNAVAILABLE');for(const u of e.units)if(u.grip)require('./construct_actions').release(e,u,emit,'new-command');a.actions--;e.lastRound=s.chronicle.round;for(const u of e.units)delete u.guard;}
function move(state,r){return m.transact(state,r,'construct-move',['actorId','effectId','unitId','path','hostCheck'],(s,r,emit)=>{const {e,u,a}=group(s,r),h=r.hostCheck,q=rules(e.spellId,e.rank);ok(h?.authorized===true&&h.pathClear===true&&Array.isArray(r.path)&&r.path.length>=1&&r.path.length<=q.movement,'INVALID_CONSTRUCT_PATH');let p=u.position;for(const [i,n] of r.path.entries()){ok(free(s,n)&&dist(p,n)===1&&inRange(s,e,n,{distanceMeters:h.distanceMeters?.[i]}),'INVALID_CONSTRUCT_STEP');if(n.x!==p.x&&n.y!==p.y)ok(free(s,{x:n.x,y:p.y})&&free(s,{x:p.x,y:n.y}),'CONSTRUCT_CORNER_BLOCKED');p=n;}spend(s,e,a,emit);const from=u.position;u.position=xy(p);emit('construct.moved',{effectId:e.id,instanceId:u.id,spellId:e.spellId,actorId:e.ownerId,from,to:u.position,hidden:eye(e.spellId)});});}
function strike(state,r){
 return m.transact(state,r,'construct-strike',['actorId','effectId','unitId','targetId','path','hostCheck'],(s,r,emit)=>{
  const {e,a}=group(s,r);
  ok(!e.splitRank,'SPLIT_REQUIRED');
  spend(s,e,a,emit);
  return resolveStrike(s,r,emit,100,'');
 });
}
function splitStrike(state,r){
 return m.transact(state,r,'construct-split',['actorId','effectId','unitId','strikes'],(s,r,emit)=>{
  const {e,a}=group(s,r);
  ok(e.spellId===WEAPON&&e.splitRank&&Array.isArray(r.strikes)&&r.strikes.length===2,'SPLIT_REQUIRED');
  spend(s,e,a,emit);
  const percent=Math.round(require('./reference_core_1.5').rune.split[e.splitRank-1]*100),hits=[];
  for(const [i,hit] of r.strikes.entries()){
   ok(hit&&Object.keys(hit).every(k=>['targetId','path','hostCheck'].includes(k)),'INVALID_SPLIT_HIT');
   if(i&&hit.targetId===r.strikes[0].targetId&&hits[0].hpLoss>0&&
      !(require('./combatant').get(s,hit.targetId)?.hp>0))break;
   hits.push(resolveStrike(s,{...r,targetId:hit.targetId,path:hit.path,hostCheck:hit.hostCheck},emit,percent,i+1));
  }
  return {percent,hits,hpLoss:hits.reduce((n,h)=>n+(h.hpLoss??0),0)};
 });
}
function resolveStrike(s,r,emit,percent,index){
 const {e,u,a}=group(s,r),h=r.hostCheck,t=require('./combatant').get(s,r.targetId),q=rules(e.spellId,e.rank);
 ok(!eye(e.spellId)&&t?.hp>0&&r.targetId!==r.actorId&&h?.authorized===true&&h.targetPerceived===true&&h.profileConfirmed===true&&typeof h.hitPassed==='boolean'&&!z.contains(s,t.position)&&!s.arena.protected.some(p=>f.same(p,t.position)),'CONSTRUCT_STRIKE_FORBIDDEN');
 const range=e.spellId===HAND?1:h.weaponRange;
 ok(int(range,1,32)&&dist(u.position,t.position)<=range&&Array.isArray(r.path)&&r.path.length>=2&&f.same(r.path[0],u.position)&&f.same(r.path.at(-1),t.position),'CONSTRUCT_STRIKE_RANGE');
 const ctx={effectId:e.id,instanceId:u.id,spellId:e.spellId,actorId:e.ownerId,targetId:r.targetId,abilityId:r.specialId??(index?'spaltung':'strike'),attackId:r.id+'.strike'+index,...(u.form?{profileId:u.form}:{})};
 if(!h.hitPassed){ok(h.dice==null,'UNUSED_CONSTRUCT_DICE');
 emit('attack.missed',ctx);
 return {outcome:'miss'};
 }ok(Array.isArray(h.dice)&&h.dice.length===q.dice&&h.dice.every(n=>int(n,1,q.sides)),'INVALID_CONSTRUCT_DICE');
 const amount=Math.floor(h.dice.reduce((n,v)=>n+v,0)*percent/100),delivery=['bow','crossbow'].includes(u.form)?'projectile':'melee';
 const result=require('./damage_engine').hit(s,{id:ctx.attackId,expectedRevision:s.revision,sourceId:e.ownerId,targetId:r.targetId,castId:e.id.slice(10),spellId:e.spellId,damage:amount,element:'arkan',delivery,magical:true,path:r.path,canContinue:false,counterSucceeded:false,...(h.concentrationChecks?{concentrationChecks:h.concentrationChecks}:{}),...(h.shieldConfirmation?{shieldConfirmation:h.shieldConfirmation}:{})},u.position);
 ok(result.ok&&!result.replayed,result.code??'CONSTRUCT_DAMAGE_REPLAY');
 for(const [k,v] of Object.entries(result.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=v;
 emit('attack.resolved',{...ctx,damage:amount,element:'arkan',delivery});
 for(const {id,type,committed,...detail} of result.events){
 if(type==='visual'&&detail.spellId===WEAPON&&detail.phase==='impact'){
   detail.weaponForm=u.form;
 
   if(r.specialId)detail.abilityId=r.specialId;else if(index)detail.splitIndex=index;
 
 }
 emit(type,detail);
 
}return {outcome:'resolved',hpLoss:result.receipt.original?.hpLoss??0};
 }
function push(state,r){return m.transact(state,r,'construct-push',['actorId','effectId','unitId','targetId','hostCheck'],(s,r,emit)=>{const {e,u,a}=group(s,r),t=require('./combatant').get(s,r.targetId);ok(e.spellId===HAND&&t?.hp>0&&dist(u.position,t.position)===1,'HAND_PUSH_FORBIDDEN');spend(s,e,a,emit);const before=require('./effect_engine').list(s);const v=f.apply(s,{targetId:r.targetId,sourceId:r.actorId,spellId:HAND,castId:e.id.slice(10),vector:f.direction(u.position,t.position,'push'),budget:[2,3,3,4,4][e.rank-1],hostCheck:r.hostCheck},emit);require('./effect_engine').visibilityChanges(before,s,emit);return {distance:v.path.length,collision:v.collision};});}
// Provisional guard window: until the next round starts or the shared construct is commanded again.
function guard(state,r){return m.transact(state,r,'hand-guard',['actorId','effectId','unitId','targetId','hostCheck'],(s,r,emit)=>{const {e,u,a}=group(s,r),t=s.actors[r.targetId];ok(e.spellId===HAND&&t?.hp>0&&dist(u.position,t.position)<=1&&r.hostCheck?.authorized===true&&(r.targetId===r.actorId||e.rank>=4&&r.hostCheck.allyConfirmed===true),'HAND_GUARD_FORBIDDEN');spend(s,e,a,emit);u.guard={targetId:r.targetId,round:s.chronicle.round};emit('hand.guard',{effectId:e.id,instanceId:u.id,spellId:HAND,actorId:r.actorId,targetId:r.targetId});});}
function absorb(s,targetId,amount,emit){const target=s.actors[targetId];if(!target||!amount||z.contains(s,target.position))return {remaining:amount,absorbed:0};const pair=groups(s).filter(e=>e.spellId===HAND).flatMap(e=>e.units.map(u=>({e,u}))).filter(({e,u})=>u.guard?.targetId===targetId&&u.guard.round===s.chronicle?.round&&active(s,e,u)&&dist(u.position,target.position)<=1).sort((a,b)=>b.u.hp-a.u.hp||a.u.id.localeCompare(b.u.id))[0];if(!pair)return {remaining:amount,absorbed:0};const {e,u}=pair,n=Math.min(u.hp,amount);u.hp-=n;emit('hand.guardHit',{effectId:e.id,instanceId:u.id,spellId:HAND,actorId:e.ownerId,recipientId:targetId,absorbed:n,points:u.hp});if(!u.hp){e.units=e.units.filter(v=>v.id!==u.id);emit('construct.destroyed',{effectId:e.id,instanceId:u.id,spellId:HAND,actorId:e.ownerId,reason:'shield-depleted'});if(!e.units.length)end(s,e,'shield-depleted',emit);}return {remaining:amount-n,absorbed:n};}
function options(s,r){const {e,u}=group(s,r);if(e.spellId===SUN)return ['observe',...require('./burning_eye').options(e.fusionRank)];if(eye(e.spellId))return ['observe'];if(e.spellId===HAND)return ['strike','push','grip','guard','manipulate'];return [e.splitRank?'spaltung':'strike',...(e.rank>=4?[weapons[u.form]]:[])];}
// Plan/consume a host action only after the actual action has been validated and executed by the host.
// No raw damage or object mutation is accepted here; host must use canonical damage/structure/manipulation paths.
function confirmAction(state,r){return m.transact(state,r,'construct-action',['actorId','effectId','unitId','action','actionSeq','hostCheck'],(s,r,emit)=>{const {e,u,a}=group(s,r);ok(!eye(e.spellId)&&r.action!=='spaltung'&&options(s,r).includes(r.action)&&r.hostCheck?.authorized===true&&int(r.actionSeq,1,s.chronicle.entries.length),'CONSTRUCT_ACTION_FORBIDDEN');const row=s.chronicle.entries[r.actionSeq-1];ok(row.type==='action.resolved'&&row.actorId===e.ownerId&&row.effectId===e.id&&row.instanceId===u.id&&row.abilityId===r.action&&row.outcome==='performed'&&row.round===s.chronicle.round,'CONSTRUCT_ACTION_EVIDENCE_REQUIRED');spend(s,e,a,emit);emit('construct.actionConfirmed',{effectId:e.id,instanceId:u.id,spellId:e.spellId,actorId:e.ownerId,abilityId:r.action,outcome:'performed'});});}
// Eye observation uses host visibility, no invented observations, no public event/sample storage.
function observe(s,r){const {e,u}=group(s,r);const h=r.hostCheck;ok(eye(e.spellId)&&h?.authorized===true&&Array.isArray(h.observations)&&h.observations.length<=128,'EYE_HOST_REQUIRED');return h.observations.filter(v=>v&&v.visible===true&&v.authorized===true&&point(s,v.position)&&dist(u.position,v.position)<=5&&!z.contains(s,v.position)&&['visual','sound','mana'].includes(v.channel)&&(v.channel!=='sound'||e.rank>=3)&&(v.channel!=='mana'||e.rank>=4)&&(v.channel!=='visual'||v.lit===true||e.rank>=2)&&typeof v.description==='string'&&v.description.length<=300).map(v=>({channel:v.channel,position:xy(v.position),description:v.description}));}
// Caller supplies viewer-specific host evidence. Never expose the observation stream.
function veilFrame(s,{effectId,unitId,viewerId,hostCheck:h}={}){
 const e=s.controlledConstructs?.[effectId],u=e?.units.find(v=>v.id===unitId);
 if(e?.spellId!==VEIL||!u||!active(s,e,u)||!own(s.actors,viewerId)||
    h?.authorized!==true||h.viewerId!==viewerId||h.unitId!==unitId||
    (viewerId!==e.ownerId&&h.magicDetected!==true))return null;
 return {id:u.id,spellId:VEIL,phase:'persistent',committed:true,visible:true,cells:[xy(u.position)]};
}
module.exports={special,group,spend,splitStrike,veilFrame,spells,weapons,rules,validate,effects,end,tick,cast,move,strike,push,guard,absorb,options,confirmAction,observe};

// Validated target list from host. Every hit traverses the same damage and chronicle paths.
function special(state,r){return m.transact(state,r,'construct-special',['actorId','unitId','effectId','specialId','hits','hostCheck'],(s,q,emit)=>{
 const {e,u,a}=group(s,q),h=q.hostCheck;
 ok(e.spellId===WEAPON&&e.rank>=4&&!e.splitRank&&weapons[u.form]===q.specialId&&h?.authorized===true&&h.geometryConfirmed===true&&h.form===u.form&&
 Array.isArray(q.hits)&&q.hits.length>=1&&q.hits.length<=32&&new Set(q.hits.map(v=>v.targetId)).size===q.hits.length,'SPECIAL_DENIED');
 if(!['sword','greatsword','spear','bow','crossbow','scythe'].includes(u.form))ok(q.hits.length===1,'SINGLE_TARGET_REQUIRED');
 spend(s,e,a,emit);
 const hits=[];
 for(const hit of q.hits){
  ok(hit&&id(hit.targetId)&&int(hit.hostCheck?.powerPercent,1,100)&&hit.hostCheck?.specialConfirmed===true,'UNVERIFIED_SPECIAL');
  const result=resolveStrike(s,{...q,targetId:hit.targetId,path:hit.path,hostCheck:hit.hostCheck},emit,hit.hostCheck.powerPercent,'s'+hits.length);
  hits.push(result);
  const item=hit.hostCheck.equipment;
  if(item){
   ok(result.outcome==='resolved'&&item.committed===true&&id(item.objectId)&&int(item.before)&&int(item.after,0,item.before)&&item.after<item.before&&item.targetId===hit.targetId,'INVALID_EQUIPMENT_RESULT');
   emit('equipment.changed',{actorId:e.ownerId,targetId:hit.targetId,objectId:item.objectId,abilityId:q.specialId,amount:item.before-item.after,remaining:item.after,hidden:item.visible!==true});
  }
 }
 return {hits};
});}
