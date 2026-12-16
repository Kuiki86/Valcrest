'use strict';
// Trusted host input only. These adapters select existing operations. The engines
// own eligibility, mana, concentration, geometry, duration and stacking.
const {ok,id,int,dist}=require('../valcrest_spellcraft_work/modular_transaction');
const structures=require('../valcrest_spellcraft_work/structure_engine');
const definitions={
 summon:['summon_engine','placement'],transform:['transformation_engine','self'],
 seal:['rune_permission','inscription'],blade:['controlled_constructs','placement'],
 astral:['spatial_engine','projection'],command:['imperative_engine','opponent']
};
function construct(p){
 if(p.route==='weapon')return 'elementalBlade';
 if(p.id==='pair:008:trugbild')return 'veiledEye';
 if(p.id==='pair:008:heiligeslicht')return 'luminousEye';
 if(p.id==='006')return 'hand';
 if(p.id==='008')return 'eye';
 if(p.id==='010')return 'blade';
 return null;
}
function describe(p){
 const kind=construct(p);
 if(kind)return ['controlled_constructs','placement',kind];
 if(p.family==='structure'&&p.effect!=='corrosion'){
  if(p.effect==='shield')return ['structure_engine','damagedShield'];
  return ['structure_engine',p.form?'structures':'structure'];
 }
 return Object.hasOwn(definitions,p.family)?definitions[p.family]:null;
}
const material=p=>p.family==='structure'&&!['corrosion','shield'].includes(p.effect);
const repair=p=>['repair','preserve'].includes(p.effect);
function bind(p,s,q,a,random){
 const h=q.hostCheck,actor=s.actors[q.actorId],keys=a.targets,first=keys[0];
 ok(keys.length===1||p.form,'ONE_TARGET_REQUIRED');
 if(material(p)){
  const rule=structures.rule(repair(p)?'016':'015',q.rank);
  ok(a.visible===true&&(repair(p)||a.resistanceConfirmed===true),'STRUCTURE_CONFIRMATION_REQUIRED');
  const rows=p.form?a.allocations:[{id:a.objectId,amount:a.amount,resolved:a.resolved}];
  ok(Array.isArray(rows)&&rows.length===keys.length,'INVALID_ALLOCATION');
  h.allocations=rows.map((row,i)=>{
   const key=keys[i];
   ok(id(key)&&key===row.id&&Object.hasOwn(s.structures??{},key)&&
    dist(actor.position,s.structures[key].position)<=a.range,'BAD_TARGET');
   return {id:key,amount:row.amount,...(repair(p)?{}:{resolved:row.resolved})};
  });
  Object.assign(h,{visible:true,lineOfSight:true,materialResponse:a.materialResponse??null,
   sealConfirmed:a.sealConfirmed===true,rolls:Array.from({length:rule.dice},()=>random(rule.sides))});
  if(repair(p))h.professionBonus=a.professionBonus??0;
  return;
 }
 if(p.family==='seal'){
  ok(id(first)&&first===a.objectId&&a.position&&dist(actor.position,a.position)<=a.range,'BAD_TARGET');
  q.objectId=first;q.position={x:a.position.x,y:a.position.y};
  Object.assign(h,{objectPresent:a.objectPresent,canInscribe:a.canInscribe,touchConfirmed:a.touchConfirmed,gameMinute:a.gameMinute});
  if(p.effect==='timer')h.lockMinutes=a.lockMinutes;
  return;
 }
 if(p.family==='command'){
  q.targetId=first;q.choiceId=a.choiceId;q.command=a.command;
  const checks=a.commandCheck;
  ok(checks?.targetId===first&&checks.channel===p.effect&&Array.isArray(checks.options),'INVALID_COMMAND_CONTEXT');
  for(const key of ['targetPerceived','understands','hasWill','targetHostile','resisted','immune','hidden',
   'resistanceConfirmed','pathClear','registered','eventId','nextRegularTurn',p.effect+'Confirmed'])
   if(Object.hasOwn(checks,key))h[key]=checks[key];
  h.options=checks.options.map(({id,command,safe,accessAuthorized,allowed,available})=>({id,command,safe,accessAuthorized,allowed,available}));
  return;
 }
 ok(first===q.actorId,'SELF_ONLY');
 if(p.family==='summon'){
  ok(a.placementAllowed===true&&a.position&&dist(actor.position,a.position)<=a.range,'BAD_PLACEMENT');
  delete q.hostCheck;
  q.units=[{profile:a.creatureProfile,command:a.command,position:{x:a.position.x,y:a.position.y}}];
 }else if(p.family==='transform'){
  q.form=a.form;
  for(const key of ['formFits','returnFits','questAllowed','singleCell'])h[key]=a[key];
 }else if(p.family==='blade'||construct(p)){
  ok(a.position&&dist(actor.position,a.position)<=a.range&&int(a.distanceMeters,0),'BAD_PLACEMENT');
  const weapon=p.family==='blade'||['blade','elementalBlade'].includes(construct(p));
  ok(weapon?typeof a.form==='string':a.form==null,'INVALID_CONSTRUCT_FORM');
  q.units=[{position:{x:a.position.x,y:a.position.y},...(weapon?{form:a.form}:{})}];
  h.placementAllowed=a.placementAllowed;h.distanceMeters=[a.distanceMeters];
 }else if(p.family==='astral'&&p.effect==='anchor'){
  h.anchorConfirmed=a.anchorConfirmed;h.objectId=a.objectId;
 }else if(p.effect==='shield'){h.shieldId=a.shieldId;h.visible=a.visible;h.lineOfSight=a.lineOfSight;}
}
function created(p,s,q){
 if(construct(p))return s.controlledConstructs?.['construct-'+q.id];
 switch(p.family){
  case 'summon':return s.summons?.[q.id];
  case 'transform':return s.transformations?.[q.actorId];
  case 'seal':return s.sealRunes?.['rune-'+q.id];
  case 'blade':return s.controlledConstructs?.['construct-'+q.id];
  case 'astral':return s.astral?.['astral-'+q.id];
  case 'command':return s.imperatives?.[q.targetId];
  case 'structure':return p.effect==='delayed'?s.structures[q.hostCheck.allocations[0].id].decayRune:
   p.effect==='preserve'?s.structures[q.hostCheck.allocations[0].id].preservation:null;
 }
}
function tag(p,result,q,originKey){
 const e=created(p,result.state,q);
 if(e&&!(p.family==='command'&&!result.receipt.applied))e.originKey=originKey;
}
function measure(p,start,x,a,b,metrics,touched,out){
 const s=x.state,who=b.actorId;
 if(material(p)){
  let total=0;
  for(const k of a.targets){
   const delta=s.structures[k].points-start.structures[k].points;
   ok(repair(p)?delta>0:delta<0,'STRUCTURE_NOT_EXERCISED');
   total+=Math.abs(delta);touched.add(k);
  }
  if(repair(p))out.repairedPoints=total;
  else{
   out.structuralDamage=total;
   metrics.damagePerAction=total/metrics.actions;metrics.damagePerResource=total/metrics.resourceCost;
   if(out.scenario==='resistance')ok(x.events.some(e=>e.type==='structure.damaged'&&e.resisted>0),'RESISTANCE_NOT_EXERCISED');
  }
  return;
 }
 if(p.effect==='shield'){
  out.repairedPoints=s.actors[who].elementShield.points-start.actors[who].elementShield.points;
  ok(out.repairedPoints>0,'SHIELD_NOT_EXERCISED');touched.add(who);return;
 }
 const e=created(p,s,{id:a.requestId,actorId:who,targetId:a.targets[0]});
 if(p.family==='command'&&out.scenario==='resistance'){
  ok(!e&&x.receipt.applied===false,'RESISTANCE_NOT_EXERCISED');return;
 }
 ok(e?.originKey&&e.spellId===p.id&&e.ownerId===who,'CAST_NOT_EXERCISED');
 if(e.remaining)metrics.duration=e.remaining;
 if(p.family==='command')metrics.controlTurns=1;
 touched.add(a.targets[0]);
}
module.exports={construct,describe,material,repair,bind,tag,measure};
