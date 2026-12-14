'use strict';
// Trusted host input only. Figures beyond the base roll are local balancing proposals.
const m=require('./modular_transaction'), bodies=require('./corpse_registry'), units=require('./combatant');
const statuses=require('./creature_ability'), zones=require('./nullzone_engine');
const {ok,id,int,dist}=m,SPELL='leichenexplosion';
const variants=new Map([['pair:feuerball:leichenexplosion','feuer'],['pair:giftklinge:leichenexplosion','natur']]);
const isBurst=k=>k===SPELL||variants.has(k);
const pending=new WeakMap();
function resolving(s,r){
 return pending.get(s)===r.id&&r.delivery==='area'&&isBurst(r.spellId);
}
function rules(rank){
 ok(int(rank,1,5),'INVALID_RANK');
 return {count:Math.ceil(rank/2),bonus:rank,radius:Math.ceil(rank/2),range:rank+3};
}
function targets(s,center,radius,owner){
 return units.entries(s).filter(([,a])=>a.hp>0&&dist(center,a.position)<=radius&&
   !zones.contains(s,a.position)&&!s.arena.protected.some(p=>dist(a.position,p)===0))
   .map(([key])=>key).sort((a,b)=>Number(a===owner)-Number(b===owner)||(a<b?-1:a>b?1:0));
}
function inflict(s,q,key,check,emit){
 const src={sourceKind:'spell',spellId:q.spellId,sourceId:q.actorId,ownerId:q.actorId,originId:q.id,castId:q.id};
 for(const statusId of ['poisoned','diseased']){
  const decision=variants.has(q.spellId)?exposure(check[statusId],2):check[statusId];
  ok(['apply','resist','immune'].includes(decision),'STATUS_DECISION_REQUIRED');
  require('./status_source_engine').reserve(s,q.id,key,statusId);
  const immune=require('./companion_essence').immune(s,key,statusId)||
   (statusId==='diseased'&&require('./infection_engine').immune(s,key,check.kind));
  if(immune||decision!=='apply'){
   emit('status.hostResisted',{...src,targetId:key,status:statusId,reason:immune||decision==='immune'?'immune':'resisted'});
   continue;
  }
  // Existing effects keep their source, periodic profile and duration.
  if(s.creatureStatuses?.[key]?.[statusId])continue;
  const entry={...src,statusId,...(!check.visible?{hidden:true}:{}),remaining:2,blocksMovement:false};
  if(statusId==='poisoned')entry.periodic={amount:1,element:'natur'};
  statuses.store(s,key,entry,emit);
 }
}
function resolve(s,q,key,check,index,amount,emit,element){
 const target=units.get(s,key);
 if(!target?.hp)return 0; // Earlier hits may end a summon.
 const send=(type,detail)=>emit(type,check.visible?detail:{...detail,hidden:true});
 if(!check.exposed)return 0;
 const attack={id:q.id+'.'+index,expectedRevision:s.revision,sourceId:q.actorId,targetId:key,castId:q.id,
  spellId:q.spellId,damage:amount,element,delivery:'area',magical:true,canContinue:false,counterSucceeded:false,
  concentrationChecks:check.concentrationChecks,shieldConfirmation:check.shieldConfirmation};
 pending.set(s,attack.id);
 let result;
 try{result=require('./damage_engine').hit(s,attack);}finally{pending.delete(s);}
 ok(result.ok&&!result.replayed,result.code??'NESTED_DAMAGE_REPLAY');
 for(const [k,v] of Object.entries(result.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=v;
 send('attack.resolved',{attackId:attack.id,targetId:key,sourceId:q.actorId,damage:amount,delivery:'area',element:attack.element});
 for(const {id,type,committed,...detail} of result.events){
  if(type==='visual'&&!check.visible)continue;
  send(type,detail);
 }
 const loss=result.receipt.original?.hpLoss??0;

 return loss;
}
function cast(state,r,host){
 return m.transact(state,r,'corpse-burst',['actorId','spellId','rank','corpseId','hostCheck'],(s,q,emit)=>{
  const h=q.hostCheck,rule=rules(q.rank);
  ok(isBurst(q.spellId)&&id(q.actorId)&&Object.hasOwn(s.actors,q.actorId)&&
   h?.authorized===true&&h.bodyPresent===true&&h.visible===true&&h.lineOfSight===true&&
   h.eligible===true&&h.lootResolved===true,'BURST_HOST_REQUIRED');
  const center=bodies.burstBody(s,q.corpseId,false,q.actorId);
  ok(dist(s.actors[q.actorId].position,center)<=rule.range,'BURST_RANGE');
  ok(Array.isArray(h.dice)&&h.dice.length===rule.count&&Array.from(h.dice).every(n=>int(n,1,8)),'INVALID_BURST_ROLL');
  const keys=targets(s,center,rule.radius,q.actorId),checks=h.targets;
  ok(checks&&typeof checks==='object'&&!Array.isArray(checks)&&Object.keys(checks).length===keys.length&&
   keys.every(k=>Object.hasOwn(checks,k)&&checks[k]?.authorized===true&&typeof checks[k].exposed==='boolean'&&
    typeof checks[k].visible==='boolean'&&['living','undead','construct','hextech','other'].includes(checks[k].kind)),'BURST_TARGET_MISMATCH');
  const {a,mana}=m.caster(s,q,{core:q.spellId===SPELL,concentration:false});
  const amount=h.dice.reduce((n,x)=>n+x,rule.bonus);
  m.visual(emit,q.spellId,'cast',[a.position]);
  bodies.burstBody(s,q.corpseId,true,q.actorId);
  emit('corpse.consumed',{reason:q.spellId});
  m.visual(emit,q.spellId,'impact',[center]);
  let totalHpLoss=0;
  const element=variants.get(q.spellId);
  if(element==='feuer')environment(s,q,host,center,rule.radius,emit);
  keys.forEach((key,i)=>{
   const check=checks[key],send=(type,d)=>emit(type,check.visible?d:{...d,hidden:true});
   const base=resolve(s,q,key,check,i,amount,emit,'schatten');
   const extra=element&&check.exposed&&units.get(s,key)?.hp>0
    ?resolve(s,q,key,{...check,concentrationChecks:check.extraChecks,shieldConfirmation:check.extraShield},'e'+i,q.rank+1,emit,element):0;
   totalHpLoss+=base+extra;
   if(base+extra>0&&units.get(s,key)?.hp>0){
    inflict(s,q,key,check,send);
    if(extra>0)follow(s,q,key,check,center,element,send);
   }
  });
  return {manaSpent:mana,totalHpLoss};
 },{cast:true});
}
module.exports={isBurst,exposure,SPELL,rules,targets,cast,resolving};
// Confirmed basis points and independent d20000 rolls preserve half of odd basis points.
function exposure(v,divisor){
 ok(v?.confirmed===true&&int(v.baseBP,0,10000)&&int(v.roll,1,20000)&&typeof v.immune==='boolean','INVALID_EXPOSURE_ROLL');
 return v.immune?'immune':v.roll<=v.baseBP*2/divisor?'apply':'resist';
}
function follow(s,q,key,h,center,element,send){
 if(element==='natur'){
  const armor=Object.entries(s.equipment??{}).filter(([,a])=>a.ownerId===key&&a.equipped&&a.durability>0);
  if(!armor.length){ok(h.itemId==null,'WRONG_ITEM');return;}
  ok(armor.some(([k])=>k===h.itemId),'WRONG_ITEM');
  const v=require('./equipment_engine').corrode(s,{id:q.id+'.acid',expectedRevision:s.revision,
   objectId:h.itemId,targetId:key,source:'spell',hostCheck:{authorized:true,exposureConfirmed:true,objectId:h.itemId,...(q.hostCheck.originKey?{originKey:q.hostCheck.originKey}:{})}});
  ok(v.ok&&!v.replayed,v.code??'REPLAYED_CORROSION');s.equipment=v.state.equipment;
  for(const {id,type,committed,...detail} of v.events)send(type,detail);
  return;
 }
 const t=units.get(s,key);
 if(exposure(h.burning,1)==='apply'&&!require('./companion_essence').immune(s,key,'burning')){
  statuses.store(s,key,{sourceKind:'spell',spellId:q.spellId,sourceId:q.actorId,ownerId:q.actorId,originId:q.id,castId:q.id,
   statusId:'burning',remaining:2,periodic:{amount:1,element:'feuer'},blocksMovement:false,hidden:!h.visible},send);
 }
 if(dist(center,t.position)>0){
  const force=require('./force_engine'),engine=require('./effect_engine'),before=engine.list(s);
  force.apply(s,{targetId:key,sourceId:q.actorId,castId:q.id,spellId:q.spellId,
   vector:force.direction(center,t.position,'push'),budget:q.rank>=3?2:1,hostCheck:h.force},send);
  engine.visibilityChanges(before,s,send);
 }
}
function environment(s,q,host,center,radius,emit){
 if(!s.environmentArena){ok(q.hostCheck.noEnvironment===true,'ENVIRONMENT_REQUIRED');return;}
 const cells=new Map();
 for(const o of s.environmentArena.objects){
  if(dist(center,o)<=radius&&!o.protected&&!o.quest&&!o.artifact&&!zones.contains(s,o)&&!s.arena.protected.some(p=>dist(o,p)===0))
   cells.set(o.x+','+o.y,m.xy(o));
 }
 let i=0;
 for(const position of cells.values()){
  const actionId=q.id+'.fire'+i++;
  const v=require('./environment_commit').commit(s,{id:actionId,expectedRevision:s.revision,kind:'action',actionId,
   hostConfirmed:true,action:{element:'feuer',position,power:q.rank}},host);
  ok(v.ok&&!v.replayed,v.code??'REPLAYED_ENVIRONMENT');
  s.environmentArena=v.state.environmentArena;s.environmentApplications=v.state.environmentApplications;
  for(const {id,type,committed,...detail} of v.events)emit(type,detail);
 }
}
