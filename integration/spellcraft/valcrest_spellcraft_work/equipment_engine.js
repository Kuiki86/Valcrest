'use strict';
// Local adapter to canonical item records, keyed by object ID. No item creation.
const {ok,int,id,transact}=require('./modular_transaction');
const cfg=require('./combat_balance.json').corrosion;
const sources=['spell','alchemy','creature','environment'];
function validate(s){
 if(s.equipment==null)return;
 ok(typeof s.equipment==='object'&&!Array.isArray(s.equipment),'INVALID_EQUIPMENT');
 for(const [key,a] of Object.entries(s.equipment)){
  ok(id(key)&&id(a.ownerId)&&Object.hasOwn(s.actors,a.ownerId)&&int(a.maximum,1,1e7)&&
    int(a.durability,0,a.maximum)&&int(a.baseAC,0,10000)&&typeof a.equipped==='boolean'&&
    typeof a.visible==='boolean'&&['normal','resistant'].includes(a.material)&&
    int(a.enchantmentReduction??0,0,100)&&int(a.protectionReduction??0,0,100),'INVALID_ITEM');
  const c=a.corrosion;
  if(c!=null)ok(int(c.level,1,cfg.cap)&&int(c.remaining,1,cfg.rounds)&&sources.includes(c.source),'INVALID_CORROSION');
 }
}
function stats(a){
 const usable=a.durability>0,penalty=usable?(a.corrosion?.level??0):0;
 return {usable,penalty,ac:usable&&a.equipped?Math.max(0,a.baseAC-penalty):0};
}
function wear(s,key,n,context,emit){
 const a=s.equipment?.[key];
 ok(id(key)&&a&&context.targetId===a.ownerId&&int(n),'INVALID_WEAR');
 const amount=Math.min(n,a.durability);
 a.durability-=amount;
 if(amount)emit('equipment.changed',{...context,objectId:key,amount,remaining:a.durability,hidden:!a.visible});
 return amount;
}
function corrode(state,r){
 return transact(state,r,'corrode',['objectId','targetId','source','hostCheck'],(s,q,emit)=>{
  const a=s.equipment?.[q.objectId],h=q.hostCheck;
  ok(id(q.objectId)&&a?.ownerId===q.targetId&&a?.durability>0&&sources.includes(q.source)&&
    h?.authorized===true&&h.exposureConfirmed===true&&h.objectId===q.objectId,'INVALID_EXPOSURE');
  const prior=a.corrosion;
  a.corrosion={level:Math.min(cfg.cap,(a.corrosion?.level??0)+1),remaining:cfg.rounds,source:q.source};
  require('./effect_sources').corrosion(prior,a.corrosion,h.originKey);
  emit('corrosion.applied',{objectId:q.objectId,targetId:q.targetId,sourceKind:q.source,rank:a.corrosion.level,duration:cfg.rounds,hidden:!a.visible});
  return {source:q.source,level:a.corrosion.level,remaining:a.corrosion.remaining};
 });
}
function loss(a){
 if(!a.corrosion||!a.durability)return 0;
 const reduction=Math.min(100,(a.material==='resistant'?cfg.resistantReduction:0)+(a.enchantmentReduction??0)+(a.protectionReduction??0));
 return Math.min(a.durability,Math.ceil(a.maximum*cfg.percent*a.corrosion.level*(100-reduction)/10000));
}
function tick(s,emit){
 for(const [key,a] of Object.entries(s.equipment??{})){
  if(!a.corrosion)continue;
  const context={targetId:a.ownerId,sourceKind:a.corrosion.source,abilityId:'corrosion'};
  wear(s,key,loss(a),context,emit);
  for(const t of a.corrosion.timers??[])t.remaining=Math.max(0,t.remaining-1);
  if(--a.corrosion.remaining===0){
   delete a.corrosion;
   emit('corrosion.ended',{...context,objectId:key,hidden:!a.visible});
  }
 }
}
function withdrawCorrosion(item,objectId,key,emit){
   const c=item.corrosion;
   const timers=c.timers.filter(t=>t.key!==key&&t.remaining>0);
   const keep=timers.length?c.layers.filter(p=>p.key!==key):[];
   if(!keep.length){delete item.corrosion;}
   else{
    c.layers=keep;c.level=keep.length;c.timers=timers;c.source=timers.at(-1).source;
    c.remaining=Math.max(...timers.map(t=>t.remaining));
   }
   emit(keep.length?'corrosion.reduced':'corrosion.ended',{objectId,targetId:item.ownerId,
    hidden:!item.visible,reason:'revoked',rank:keep.length});
   return keep.length>0;
}
module.exports={withdrawCorrosion,corrode,stats,wear,loss,tick,validate};
