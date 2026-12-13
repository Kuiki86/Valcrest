'use strict';
const catalog=require('./fusion_catalog'),m=require('./modular_transaction');
const {ok,int,id,dist}=m;
function extra(r,family){
 const p=catalog.get(r.spellId);
 return p?.family===family?{spellId:p.id,effect:p.effect}:null;
}
function seal(r){
 const x=extra(r,'seal');
 if(x?.effect==='timer'){
  const h=r.hostCheck;
  ok(int(h.lockMinutes,1,1440*r.rank)&&int(h.gameMinute+h.lockMinutes),'INVALID_TIME_LOCK');
  x.opensAt=h.gameMinute+h.lockMinutes;
 }
 return x;
}
function observeSeal(s,objectId,h){
 const e=require('./rune_permission').seal(s,objectId);
 ok(e&&h?.authorized===true&&h.objectPresent===true,'NO_SEAL');
 if(h.suppressed)return {};
 return {visible:e.effect!=='veil'||h.detected===true,
  alarm:e.effect==='alarm'&&h.tamperConfirmed===true,
  dispelResistance:e.effect==='banWard'?e.rank:0,
  recognised:e.effect==='signature'&&h.signatureMatched===true};
}
function channel(r){
 const x=extra(r,'command');
 if(!x)return false;
 const h=r.hostCheck;
 ok(h?.[x.effect+'Confirmed']===true&&h.resistanceConfirmed===true,'COMMAND_CHANNEL_REQUIRED');
 if(x.effect==='alarm')ok(id(h.eventId)&&h.registered===true,'ALARM_REQUIRED');
 if(x.effect==='timed')ok(h.nextRegularTurn===true,'INVALID_TIMING');
 if(x.effect==='signal')ok(h.pathClear===true,'SIGNAL_BLOCKED');
 if(x.effect==='fear')ok(['flieh','halt','knie'].includes(r.command),'UNSAFE_FEAR');
 if(x.effect==='instinct')ok(['flieh','halt','komm'].includes(r.command),'INVALID_INSTINCT');
 return true;
}
function astral(s,r){
 const x=extra(r,'astral');
 if(!x)return null;
 if(x.effect==='anchor'){
  const e=require('./rune_permission').seal(s,r.hostCheck?.objectId);
  ok(e&&e.ownerId===r.actorId&&r.hostCheck.anchorConfirmed===true,'ANCHOR_REQUIRED');
  x.anchorId=e.id;
 }
 return x;
}
function boost(s,r){
 const x=extra(r,'boost');
 if(x){
  ok(r.attribute===(x.effect==='grip'?'STR':x.effect),'WRONG_ATTRIBUTE');
  if(x.effect==='grip')ok(Object.values(s.controlledConstructs??{}).some(e=>e.ownerId===r.targetId&&e.spellId==='006'&&e.units.some(u=>require('./controlled_constructs').active(s,e,u))),'HAND_REQUIRED');
 }
 return x;
}
function vitality(r){
 const x=extra(r,'vitality');
 if(x?.effect==='sharing')ok(r.targetIds.length>=2,'PARTNERS_REQUIRED');
 return x;
}
function absorb(s,k,amount){
 const b=require('./strengthening_engine').active(s,k),v=s.vitality?.[k];
 let spent=b?.effect==='STR'?Math.min(amount,b.rank):0;
 if(v?.effect==='bastion'&&!v.suppressed){
  const n=Math.min(amount-spent,v.pool);v.pool-=n;spent+=n;
 }
 return spent;
}
// Combat host asks for the modifiers at the time of a confirmed event.
function modifiers(s,k,h){
 ok(h?.authorized===true&&s.actors[k]?.hp>0,'INVALID_MODIFIER_TARGET');
 const b=require('./strengthening_engine').active(s,k),v=s.vitality?.[k],result={};
 if(b?.effect==='GES')result.movement=b.rank;
 if(b?.effect==='grip')result.handStrength=b.rank;
 if(b?.effect==='INT')result.mentalCheck=b.rank;
 if(!v||v.suppressed||require('./nullzone_engine').contains(s,s.actors[k].position))return result;
 if(v.effect==='steadfast')Object.assign(result,{stunResistance:v.rank,pushResistance:v.rank});
 if(v.effect==='light'&&h.undeadContact===true)result.lightDamage=v.rank;
 if(v.effect==='sharing'&&h.shares){
  ok(h.redirected===false,'RECURSIVE_DAMAGE');
  const members=Object.values(s.vitality).filter(t=>t.effect==='sharing'&&t.link===v.link&&!t.suppressed&&s.actors[t.targetId].hp>0);
  result.shares=require('./vitality_engine').validateShares(h.amount,h.shares,members.map(x=>x.targetId));
 }
 return result;
}
function projection(s,eid,h){
 const e=s.astral?.[eid];
 ok(e&&h?.authorized===true&&h.actorId===e.ownerId&&s.actors[e.ownerId].hp>0&&!require('./nullzone_engine').contains(s,e.position),'INVALID_PROJECTION');
 switch(e.effect){
  case 'anchor':return {canReturn:!!s.sealRunes?.[e.anchorId]&&h.anchorConfirmed===true};
  case 'conceal':return {concealment:e.rank};
  case 'spirit':return {spiritDetected:h.spiritVisible===true};
  case 'sentinel':return {alert:h.crossingConfirmed===true};
  case 'pastTrace':return {trace:h.released===true&&int(h.ageMinutes,0,e.rank*10)&&h.traceConfirmed===true};
  default:return {};
 }
}
function blade(s,eid,h){
 const e=s.controlledConstructs?.[eid],p=catalog.get(e?.spellId);
 ok(p?.family==='blade'&&h?.authorized===true&&e.units.some(u=>require('./controlled_constructs').active(s,e,u)),'INVALID_BLADE');
 switch(p.effect){
  case 'invisible':return {visible:h.detected===true};
  case 'watch':return {alarm:h.intrusionConfirmed===true};
  case 'slow':return {movementPenalty:h.hitConfirmed===true?1:0};
  case 'dispel':return {dispelCheck:h.hitConfirmed===true&&h.dispellable===true?e.fusionRank:0};
  case 'decoy':return {illusions:e.fusionRank,realStrikes:1};
 }
}
function insightLimits(p,rank){
 const area=p.cores[0]==='ERK-02';
 return {remote:p.effect==='knownLife',range:area?2+rank:1,subjects:area?rank+1:1};
}
function insight(p,s,r){
 const limits=insightLimits(p,r.rank);
 // Remove denied, unrelated and out-of-range observations before fingerprinting.
 if(Array.isArray(r.hostCheck?.samples)){
  const samples=[],seen=new Set();
  for(const x of r.hostCheck.samples){
   if(x?.released!==true||x.readerId!==r.actorId||x.channel!==p.effect||
    !id(x.subject)||!id(x.finding)||seen.has(x.subject))continue;
   if(limits.remote?x.subject!==r.hostCheck.knownId:(!int(x.distance,0,limits.range)||x.lineOfSight!==true))continue;
   const {subject,readerId,released,channel,distance,lineOfSight,finding}=x;
   samples.push({subject,readerId,released,channel,distance,lineOfSight,finding});
   seen.add(subject);
   if(samples.length>=limits.subjects)break;
  }
  r={...r,hostCheck:{...r.hostCheck,samples}};
 }
 return m.transact(s,r,'insight',['actorId','spellId','rank','hostCheck'],(next,q,emit)=>{
  const h=q.hostCheck,{a,mana}=m.caster(next,q,{concentration:false});
  ok(h?.authorized===true&&h.readerId===q.actorId&&h.effectId===p.id&&Array.isArray(h.samples),'INSIGHT_PERMISSION');
  if(limits.remote)ok(id(h.knownId)&&h.signatureConfirmed===true,'KNOWN_SIGNATURE_REQUIRED');
  const facts=h.samples.map(({subject,finding})=>({subject,finding}));
  (next.privateInsights??={})[q.actorId]={effectId:p.id,revision:next.revision+1,facts};
  emit('insight.finished',{hidden:true});m.visual(emit,p.id,'cast',[a.position]);
  return {manaSpent:mana};
 },{cast:true});
}
function cast(p,s,r){
 switch(p.family){
  case 'seal':return require('./rune_permission').cast(s,r);
  case 'blade':return require('./controlled_constructs').cast(s,r);
  case 'astral':return require('./spatial_engine').cast(s,r);
  case 'boost':return require('./strengthening_engine').cast(s,r);
  case 'command':return require('./imperative_engine').cast(s,r);
  case 'vitality':return require('./vitality_engine').cast(s,r);
  case 'insight':return insight(p,s,r);
  case 'structure':return require('./fusion_structure').cast(p,s,r);
  default:throw Error('UNKNOWN_PROFILE');
 }
}
module.exports={cast,insightLimits,seal,observeSeal,channel,astral,boost,vitality,absorb,modifiers,projection,blade};
