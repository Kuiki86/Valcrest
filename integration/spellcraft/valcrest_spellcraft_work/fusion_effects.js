'use strict';
const m=require('./modular_transaction'),sc=require('./spellcraft'),z=require('./nullzone_engine');
const {ok,int,id,dist}=m;
const table=new Map(require('./registry.json').pairs.filter(p=>p.group==='wave15').map(p=>[p.id,p]));
const route=k=>table.get(k)?.route;
const auras=['presence','healing','fear-resistance','retaliation','status-resistance'];
// Called by the host after it validates a completed research task or training step.
function learn(actor,{effectId,rank,expectedRevision,hostCheck:h}){
 try{
  const a=structuredClone(actor),p=require("./fusion_catalog").get(effectId);
  ok(p&&!p.form&&id(a.id)&&h?.authorized===true&&h.actorId===a.id&&h.effectId===effectId&&
   h.completed===true&&h.rank===rank&&int(expectedRevision)&&a.revision===expectedRevision,'UNCONFIRMED_PROGRESS');
  const levels=a.progress.fusionMastery??={},old=levels[effectId]??0;
  ok(int(rank,1,4)&&rank===old+1&&a.learnedFusions.includes(effectId)===(old>0)&&
    sc.fusionEligibility(effectId,rank,a.progress).eligible,'INVALID_TRAINING');
  if(!old)a.learnedFusions.push(effectId);
  levels[effectId]=rank;a.revision++;
  return {ok:true,actor:a};
 }catch(err){return {ok:false,actor,code:err.message};}
}
function validate(s){
 for(const [k,v] of Object.entries(s.fusionAuras??{})){
  ok(id(k)&&k===v.id&&Object.hasOwn(s.actors,v.ownerId)&&auras.includes(route(v.spellId))&&
   int(v.rank,1,4)&&int(v.remaining,1,2+v.rank),'INVALID_FUSION_AURA');
 }
}
// Remove only the source and its cached memberships; keep spent tick keys and history.
function endAura(s,key,reason,emit){
 const v=s.fusionAuras?.[key];if(!v)return false;
 delete s.fusionAuras[key];
 for(const [target,ids] of Object.entries(s.auraMembership??{})){
  if(!ids.includes(key))continue;
  s.auraMembership[target]=ids.filter(id=>id!==key);
  emit('aura.left',{effectId:key,targetId:target,hidden:true});
 }
 emit('aura.ended',{effectId:key,spellId:v.spellId,actorId:v.ownerId,reason});
 return true;
}
function tick(s,emit){
 for(const v of Object.values(s.fusionAuras??{})){
  if(--v.remaining&&s.actors[v.ownerId].hp>0)continue;
  endAura(s,v.id,v.remaining===0?'duration':'owner-defeated',emit);
 }
}
function sources(s,targetId,checks){
 return Object.values(s.fusionAuras??{}).map(v=>{
  const h=checks?.[v.id],owner=s.actors[v.ownerId];
  ok(h?.confirmed===true&&h.targetId===targetId&&typeof h.reachable==='boolean','MISSING_AURA_RELATION');
  const category=route(v.spellId);
  return {...v,category,filter:category==='presence'?'any':'ally',relation:h.relation,
   reachable:h.reachable,active:true,eligible:h.eligible===true,radius:1+v.rank,strength:v.rank,
   position:owner.position,suppressed:z.contains(s,owner.position)};
 });
}
function cast(state,r,host){
 const k=route(r.spellId);
 if(k==='voice')return require('./imperative_engine').cast(state,r);
 if(k==='weapon')return require('./controlled_constructs').cast(state,r);
 if(k==='methane'||k==='corrosive')return require('./corpse_burst').cast(state,r,host);
 if(k==='claim')return require('./corpse_registry').claim(state,r);
 return m.transact(state,r,'fusion-effect',['spellId','actorId','rank','objectId','hostCheck'],(s,q,emit)=>{
  const h=q.hostCheck;
  ok(h?.authorized===true&&h.effectId===q.spellId,'FUSION_HOST_REQUIRED');
  const {a,mana}=m.caster(s,q,{concentration:false});
  const result={manaSpent:mana};
  if(auras.includes(k)){
   const key='aura-'+q.id;
   ok(id(key)&&!s.fusionAuras?.[key]&&q.objectId==null,'INVALID_AURA');
   (s.fusionAuras??={})[key]={id:key,spellId:q.spellId,rank:q.rank,ownerId:q.actorId,remaining:2+q.rank};
   emit('aura.started',{effectId:key,duration:2+q.rank});
   m.visual(emit,q.spellId,'cast',[a.position]);return {...result,effectId:key};
  }
  ok(id(q.objectId)&&h.objectId===q.objectId&&h.accessible===true,'INACCESSIBLE_ITEM');
  if(k==='curse'){
   const curse=s.curses?.[q.objectId];
   ok(curse?.active===true&&curse.revision===h.revision&&id(curse.revision)&&h.safeInspection===true&&
    typeof curse.hidden==='boolean'&&(!curse.hidden||a.progress.coreMastery['ERK-01']===5),'CURSE_UNAVAILABLE');
   const fields=['effect','trigger','countermeasure'];
   ok(fields.every(f=>typeof curse[f]==='string'&&curse[f].length<=300),'INCOMPLETE_EVIDENCE');
   // Read only previously stored facts. Never put the secret in a receipt or public event.
   (a.curseStudies??={})[q.objectId]={revision:curse.revision,rank:q.rank};
   emit('curse.examined',{hidden:true});return result;
  }
  const u=require('./structure_engine'),o=s.structures?.[q.objectId];
  const armor=s.equipment?.[q.objectId];
  if(k==='metal'&&armor){
   ok(!o&&armor.baseAC>0&&armor.durability<armor.maximum&&h.metal===true&&
     h.ownerAuthorized===true&&h.materialConfirmed===true&&h.inReach===true&&
     !armor.protected&&!armor.artifact&&!armor.quest&&h.missingMatter===false&&!armor.missingMatter,'INVALID_ARMOR');
   const points=u.roll(h,u.rule('016',q.rank));
   ok(int(h.professionBonus,0,25)&&h.professionBonus%5===0,'INVALID_PROFESSION_BONUS');
   const amount=Math.min(armor.maximum-armor.durability,Math.floor(points*(100+h.professionBonus)/100));
   armor.durability+=amount;
   emit('equipment.repaired',{objectId:q.objectId,targetId:armor.ownerId,amount,remaining:armor.durability,hidden:!armor.visible});
   return {...result,repaired:amount};
  }
  u.permitted(s,o);
  ok(h.lineOfSight===true&&dist(a.position,o.position)<=1&&!z.contains(s,o.position)&&
    u.clearPath(s,a.position,o.position,true),'INVALID_STRUCTURE_LOCATION');
  m.visual(emit,q.spellId,'impact',[o.position]);
  if(k==='fracture'){
   ok(id(o.weakPoint)&&Array.isArray(h.allies)&&h.allies.length<=q.rank&&
    h.allies.every(t=>id(t)&&s.actors[t]?.hp>0)&&h.alliesConfirmed===true,'INVALID_MARK');
   for(const t of new Set([q.actorId,...h.allies])){
    (s.actors[t].structureStudies??={})[o.id]={weakPoint:o.weakPoint,damage:o.maxPoints-o.points,round:s.chronicle.round};
   }
   emit('structure.examined',{hidden:true});return result;
  }
  if(k==='precision'){
   const part=o.parts?.[h.partId];
   ok(id(h.partId)&&int(part?.difficulty,1,q.rank)&&int(part.points,1,o.points-1)&&
    part.protected===false&&h.partConfirmed===true,'INVALID_COMPONENT');
   const loss=part.points;
   const dealt=u.applyDamage(s,o,loss,loss,emit,{cause:'disintegration',magical:true});
   part.points-=dealt.structuralDamage;return {...result,structuralDamage:dealt.structuralDamage};
  }
  const metal=['steel-forcefield','alloy'].includes(o.material)&&h.metal===true;
  const valid={
   metal,circuit:o.material==='hextech',
   weld:metal&&h.seamConfirmed===true,
   crystal:o.material==='stone-ceramic'&&h.crystalConfirmed===true,
   organic:o.material==='organic-glass'&&h.deadOrganicConfirmed===true,
   mechanism:metal&&h.mechanismConfirmed===true,
   substrate:h.runeCarrierConfirmed===true
  };
  ok(valid[k]===true,'WRONG_REPAIR_MATERIAL');
  ok(a.progress.coreMastery['016']>=u.tiers.indexOf(o.material)+1&&o.points<o.maxPoints,'REPAIR_UNAVAILABLE');
  if(o.missingMatter){
   ok(h.replacementConsumed===true&&id(h.materialReceipt)&&!s.materialReceipts?.[h.materialReceipt],'REPLACEMENT_REQUIRED');
   (s.materialReceipts??={})[h.materialReceipt]=true;o.missingMatter=false;
  }
  const points=u.roll(h,u.rule('016',q.rank));
  ok(int(h.professionBonus,0,25)&&h.professionBonus%5===0,'INVALID_PROFESSION_BONUS');
  const amount=Math.min(o.maxPoints-o.points,Math.floor(points*(100+h.professionBonus)/100));
  o.points+=amount;emit('structure.repaired',{objectId:o.id,amount,remaining:o.points,position:o.position});
  return {...result,repaired:amount};
 },{cast:true});
}
function readCurse(s,viewer,key){
 const c=s.curses?.[key],a=s.actors[viewer];
 if(!c?.active||!id(c.revision)||c.hidden&&a?.progress?.coreMastery?.['ERK-01']!==5||a?.curseStudies?.[key]?.revision!==c.revision)return null;
 return {effect:c.effect,trigger:c.trigger,countermeasure:c.countermeasure};
}
module.exports={cast,learn,route,validate,sources,tick,endAura,readCurse};
