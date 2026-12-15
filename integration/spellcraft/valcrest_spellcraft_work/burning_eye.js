'use strict';
// Trusted host integration. No synthetic material or damage rolls.
const m=require('./modular_transaction'),x=require('./controlled_constructs'),g=require('./ray_engine');
const {ok,id,int}=m,SPELL='pair:008:heiligeslicht';
const ranks={illuminate:1,kindle:1,ignite:2,temper:3,beam:4};
function options(rank){return Object.keys(ranks).filter(k=>ranks[k]<=rank);}
function merge(s,result,emit){
 ok(result.ok&&!result.replayed,result.code??'FOCUS_REPLAY');
 for(const [k,v] of Object.entries(result.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=v;
 for(const {id,type,committed,...detail} of result.events)emit(type,detail);
 return result.receipt;
}
function focus(state,r,host){
 return m.transact(state,r,'eye-focus',['effectId','unitId','actorId','action','targetId','position','hostCheck'],(s,q,emit)=>{
  const {e,u,a}=x.group(s,q),h=q.hostCheck,k=q.action,t=q.targetId,p=q.position;
  ok(e.spellId===SPELL&&options(e.fusionRank).includes(k)&&h?.authorized===true&&h.visible===true&&
   h.lineOfSight===true&&h.targetConfirmed===true&&g.cell(p,s.arena)&&
   (k==='illuminate'?t==null:id(t)),'FOCUS_DENIED');
  const path=require('./optics_engine').direct(s,u.position,p,e.fusionRank,h.accessibleCells,k==='temper');
  x.spend(s,e,a);
  const ctx={actorId:q.actorId,spellId:SPELL,castId:e.id.slice(10),abilityId:k};
  const send=(type,d)=>emit(type,{...ctx,...d});
  const sub={id:'sun-'+q.id,expectedRevision:s.revision};
  ok(id(sub.id),'INVALID_FOCUS_ID');
  if(k!=='beam'&&t){
   ok(h.sealClear===true&&!require('./rune_permission').seal(s,t),'FOCUS_SEALED');
  }
  m.visual(send,SPELL,'travel',path);
  if(k==='beam'){
   const target=require('./combatant').get(s,t);
   ok(target?.hp>0&&g.key(target.position)===g.key(p)&&t!==q.actorId&&h.damageConfirmed===true&&int(h.damage,1,1000000),'INVALID_BEAM_TARGET');
   const attack={...sub,castId:ctx.castId,spellId:SPELL,sourceId:q.actorId,targetId:t,damage:h.damage,
    element:'feuer',delivery:'beam',magical:true,path,canContinue:false,counterSucceeded:false,
    concentrationChecks:h.concentrationChecks,shieldConfirmation:h.shieldConfirmation};
   const v=require('./damage_engine').hit(s,attack,u.position);
   send('attack.resolved',{attackId:attack.id,targetId:t,sourceId:q.actorId,damage:h.damage,element:'feuer',delivery:'beam'});
   const receipt=merge(s,v,send);
   return {hpLoss:receipt.original?.hpLoss??0};
  }
  if(k==='temper'){
   const o=s.structures?.[t];
   ok(o&&g.key(o.position)===g.key(p)&&h.materialConfirmed===true&&h.thermalConfirmed===true&&
    ['steel-forcefield','alloy'].includes(o.material)&&h.metal===true&&
    (['thin-metal','simple-lock'].includes(h.kind)||h.kind==='reinforced-lock'&&e.fusionRank>=4),'INVALID_THERMAL_TARGET');
   const v=require('./structure_engine').damage(s,{...sub,objectId:t,magical:true,cause:'burning-eye',
    raw:h.raw,hostCheck:{authorized:true,visible:true,resolvedDamage:h.resolvedDamage}});
   const receipt=merge(s,v,send);
   m.visual(send,SPELL,'impact',[p]);
   return {structuralDamage:receipt.structuralDamage,remaining:receipt.remaining};
  }
  if(k!=='illuminate'){
   const o=s.environmentArena?.objects.find(v=>v.instanceId===t);
   ok(o&&g.key(o)===g.key(p)&&!o.hidden&&o.discovered!==false&&!o.protected&&!o.quest&&!o.artifact&&
    h.materialConfirmed===true&&h.flammable===true&&(k==='ignite'||['torch','candle'].includes(o.objectId)),'INVALID_IGNITION_TARGET');
  }
  const v=require('./environment_commit').commit(s,{...sub,kind:'action',actionId:sub.id,hostConfirmed:true,
   action:{position:m.xy(p),element:k==='illuminate'?'licht':'feuer',power:h.power}},host);
  const receipt=merge(s,v,send);
  const arena=s.environmentArena;
  const applied=k==='illuminate'
   ?arena.zones.some(v=>g.key(v)===g.key(p)&&v.type==='light'&&v.duration>0)
   :arena.objects.some(v=>v.instanceId===t&&g.key(v)===g.key(p)&&v.state==='burning');
  ok(applied,'FOCUS_EFFECT_MISSING');
  m.visual(send,SPELL,'impact',[p]);
  send('action.resolved',{outcome:'performed'});
  return {publicChanges:receipt.publicChanges};
 });
}
module.exports={SPELL,focus,options};
