'use strict';
const m=require('./modular_transaction'),u=require('./structure_engine'),{ok,int,id,dist}=m;
function cast(p,state,r){
 return m.transact(state,r,'material',['actorId','spellId','rank','targetId','objectId','hostCheck'],(s,q,emit)=>{
  const h=q.hostCheck,k=p.effect,n=q.rank;
  ok(h?.authorized===true&&h.visible===true&&h.lineOfSight===true&&h.effectId===p.id,'MATERIAL_CONFIRMATION');
  const {a,mana}=m.caster(s,p.form?{...q,spellId:p.core}:q,{core:!!p.form,concentration:false});
  const result={manaSpent:mana};
  if(k==='corrosion'){
   const t=s.actors[q.targetId];
   ok(id(q.targetId)&&t?.hp>0&&dist(t.position,a.position)<=n+2&&!require('./nullzone_engine').contains(s,t.position)&&
    !s.arena.protected.some(x=>dist(x,t.position)===0)&&s.equipment?.[q.objectId]?.equipped,'INVALID_EXPOSURE');
   const x=require('./equipment_engine').corrode(s,{id:q.id,expectedRevision:s.revision,targetId:q.targetId,objectId:q.objectId,source:'spell',hostCheck:h});
   ok(x.ok&&!x.replayed,x.code||'REPEATED_EXPOSURE');Object.assign(s,x.state);
   return result;
  }
  if(k==='shield'){
   const e=a.elementShield;
   ok(e&&h.shieldId===e.id,'NO_SHIELD');
   const cap=require('./shield_engine').make(e.spellId,e.rank,e.id).points;
   ok(e.points<cap,'FULL_SHIELD');
   e.points=Math.min(cap,e.points+n*2);emit('shield.repaired',{points:e.points,effectId:e.id});
   return result;
  }
  const repair=['repair','preserve'].includes(k),core=repair?'016':'015',rule=u.rule(core,n);
  const rows=h.allocations;
  ok(Array.isArray(rows)&&rows.length>0&&rows.length<=(p.form?n+1:1)&&new Set(rows.map(x=>x.id)).size===rows.length,'INVALID_ALLOCATION');
  const bonus=h.professionBonus??0;
  ok(int(bonus,0,25)&&bonus%5===0&&(repair||bonus===0),'INVALID_BONUS');
  let budget=Math.floor(u.roll(h,rule)*rule.multiplier*(100+bonus)/100);
  if(['heat','brittle','electrolysis','decouple','decay'].includes(k)){
   ok(h.materialResponse===k,'MATERIAL_MISMATCH');
   budget+=n*({heat:2,brittle:3,electrolysis:2,decouple:1,decay:1})[k];
  }
  for(const row of rows){
   ok(id(row.id)&&int(row.amount,1,budget),'SHARED_BUDGET_EXCEEDED');budget-=row.amount;
   const o=s.structures?.[row.id];u.permitted(s,o);
   ok(a.progress.coreMastery[core]>u.tiers.indexOf(o.material)&&dist(a.position,o.position)<=rule.range&&
     u.clearPath(s,a.position,o.position,true),'INVALID_STRUCTURE_TARGET');
   if(repair){
    ok(!o.missingMatter&&o.points<o.maxPoints,'REPAIR_FORBIDDEN');
    const amount=Math.min(o.maxPoints-o.points,row.amount);o.points+=amount;
    if(k==='preserve')o.preservation={points:n,remaining:n+1};
    emit('structure.repaired',{objectId:o.id,amount,remaining:o.points});
   }else{
    ok(int(row.resolved,0,row.amount),'INVALID_RESISTANCE');
    if(k==='sealBreak')ok(o.sealStructure===true&&h.sealConfirmed===true,'NOT_A_SEAL');
    if(k==='delayed'){
     ok(!o.decayRune,'RUNE_ALREADY_BOUND');
     o.decayRune={raw:row.amount,loss:row.resolved};emit('rune.bound',{objectId:o.id});
    }else u.applyDamage(s,o,row.amount,row.resolved,emit,{cause:'disintegration',magical:true});
   }
   m.visual(emit,p.id,'impact',[o.position]);
  }
  return result;
 },{cast:true});
}
function tick(s,emit){
 for(const o of Object.values(s.structures??{})){
  if(o.preservation&&--o.preservation.remaining<=0)delete o.preservation;
  const r=o.decayRune;if(!r)continue;
  delete o.decayRune;
  if(o.points&&!o.quest&&!o.protected&&!o.artifact&&!s.arena.protected.some(p=>dist(p,o.position)===0)&&!require('./nullzone_engine').contains(s,o.position))
   u.applyDamage(s,o,r.raw,r.loss,emit,{cause:'disintegration',magical:true});
 }
}
// Withdraw only pending contributions. Damage and repairs already applied remain.
function withdraw(s,key){
 ok(typeof key==='string'&&key.length>0,'ORIGIN_REQUIRED');
 let ended=0;
 for(const o of Object.values(s.structures??{})){
  for(const field of ['decayRune','preservation'])if(o[field]?.originKey===key){
   delete o[field];ended++;
  }
 }
 return ended;
}
module.exports={cast,tick,withdraw};
