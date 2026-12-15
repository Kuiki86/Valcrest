'use strict';
// Trusted host boundary. This does not execute the originating attack or spend its resources.
const m=require('./modular_transaction'),a=require('./creature_ability'),u=require('./combatant');
const {ok,id,int}=m;
function apply(state,r){return m.transact(state,r,'status-source',['source','targetId','statusId','profile','hostCheck'],(s,r,emit)=>{
 const h=r.hostCheck,src=r.source,p=r.profile,t=u.get(s,r.targetId);
 ok(h&&Object.keys(h).every(k=>['authorized','originConfirmed','visible','applied'].includes(k))&&h.authorized===true&&h.originConfirmed===true&&h.visible===true&&typeof h.applied==='boolean','STATUS_SOURCE_HOST_REQUIRED');
 ok(id(r.targetId)&&t?.hp>0&&id(r.statusId)&&!require('./temporal_engine').isStased(s,r.targetId)&&!s.arena.protected.some(q=>q.x===t.position.x&&q.y===t.position.y),'STATUS_TARGET_UNAVAILABLE');
 ok(src&&Object.keys(src).every(k=>['sourceKind','sourceId','originId','ownerId','castId','spellId'].includes(k))&&src.sourceId!==r.targetId&&src.sourceKind&&a.validSource(s,src),'INVALID_STATUS_SOURCE');
 if(['spell','weapon','boss','creature'].includes(src.sourceKind))ok(Object.hasOwn(s.actors,src.sourceId)&&src.ownerId===src.sourceId,'INVALID_STATUS_ACTOR');
 if(src.ownerId!==null)ok(Object.hasOwn(s.actors,src.ownerId),'INVALID_STATUS_OWNER');
 ok(p&&Object.keys(p).every(k=>['duration','blocksMovement','periodic'].includes(k))&&int(p.duration,1,100)&&typeof p.blocksMovement==='boolean'&&(p.periodic==null||a.validPeriodic(p.periodic)),'INVALID_STATUS_PROFILE');
 // Canonical source action + target + status: a new transport request ID cannot repeat the same application.
 reserve(s,src.castId,r.targetId,r.statusId);
 const detail={...src,targetId:r.targetId,status:r.statusId};
 if(!h.applied||a.blocksControl(t,r.statusId)){emit('status.hostResisted',detail);return {applied:false};}
 const entry={...src,statusId:r.statusId,remaining:p.duration,blocksMovement:p.blocksMovement,...(p.periodic?{periodic:p.periodic}:{})};
 const replaced=a.store(s,r.targetId,entry,emit);return {applied:true,replaced};
 });}
function reserve(s,castId,targetId,statusId){
 const key=JSON.stringify([castId,targetId,statusId]);
 s.statusApplications??={};
 ok(!Object.hasOwn(s.statusApplications,key),'STATUS_APPLICATION_USED');
 s.statusApplications[key]=true;
}
module.exports={reserve,apply,targetTurn:a.targetTurn,policy:a.policy};
