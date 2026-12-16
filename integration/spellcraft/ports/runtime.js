'use strict';
// Trusted Node host only. No raw target checks, dice or engine commands from the client.
const {isDeepStrictEqual:same}=require('node:util');
const catalog=require('./catalog'),fusion=require('../valcrest_spellcraft_work/fusion_engine');
const extended=require('./extended');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const {int,id,ok,dist}=require('../valcrest_spellcraft_work/modular_transaction');
const {revision,engineRevision,freeze}=catalog;
const fields=['round','type','actorId','sourceId','targetId','recipientId','spellId','element','hpLoss','points','remaining','healing','status','duration','structuralDamage'];
const visibleTypes=['attribute.applied','attribute.ended','shield.created','shield.ended','damage.applied','heal.applied','status.applied','status.ended','structure.damaged','corrosion.applied','corrosion.ended'];
function chronicle(s,canSeeEvent){
 return journal.visibleEntries(s,canSeeEvent).filter(e=>visibleTypes.includes(e.type))
  .map(e=>Object.fromEntries(fields.filter(k=>Object.hasOwn(e,k)).map(k=>[k,e[k]])));
}
function resolve(id,profile){
 const p=catalog.operation(id);
 // Native cores (decision 58) run only through the original game cast.
 ok(p&&!p.specialist?.previewOnly&&p.family!=='native-standard','UNSUPPORTED_OPERATION');
 const entry=catalog.spellSnapshot().entries.find(x=>x.id===id);
 ok(same(entry.draft.profile,profile),'PROFILE_CHANGED');
 return p;
}
// One call at the server boundary, using the same prerequisites in sandbox and host.
function run(state,binding,action,random){
 const {effectId,profile,actorId,rank}=binding,p=resolve(effectId,profile);
 const {targets,requestId}=action;
 ok(binding.catalogRevision===revision&&state.mode==='combat'&&id(actorId)&&id(requestId)&&
  int(rank,1,4)&&action.revision===state.revision&&action.actorId===actorId&&
  action.effectId===effectId&&action.rank===rank&&action.authorized===true&&action.cooldownReady===true&&
  action.lineOfSight===true&&int(action.range,0,31),'HOST_ACTION_REQUIRED');
 const a=state.actors[actorId],custom=extended.describe(p);
 ok(a?.hp>0&&Array.isArray(targets)&&targets.length>0&&new Set(targets).size===targets.length&&
  targets.every(k=>extended.material(p)||p.family==='seal'||id(k)&&Object.hasOwn(state.actors,k)&&
   state.actors[k].hp>0&&dist(a.position,state.actors[k].position)<=action.range&&
   !state.arena.protected.some(pos=>dist(pos,state.actors[k].position)===0)&&
   !require('../valcrest_spellcraft_work/nullzone_engine').contains(state,state.actors[k].position)),'BAD_TARGET');
 const originKey=require('./revocation').originKey({...binding,ownerId:actorId});
 const h={authorized:true,effectId,originKey},q={id:requestId,expectedRevision:state.revision,actorId,spellId:effectId,rank,hostCheck:h};
 if(p.family==='elementShield'){
  ok(targets.length===1&&targets[0]===actorId,'SELF_ONLY');
  delete q.hostCheck;
 }else if(custom){
  extended.bind(p,state,q,action,random);
 }else if(p.family==='insight'){
  const {remote,subjects}=require('../valcrest_spellcraft_work/fusion_rules').insightLimits(p,rank);
  ok(targets.length<=subjects&&Array.isArray(action.samples),'INSIGHT_TARGETS');
  h.readerId=actorId;
  if(remote){
   ok(action.knownId===targets[0]&&action.signatureConfirmed===true,'KNOWN_SIGNATURE_REQUIRED');
   h.knownId=action.knownId;h.signatureConfirmed=true;
  }
  // The shared engine checks reader, channel, release, range and signature before storage.
  h.samples=action.samples.filter(x=>targets.includes(x?.subject)).map(x=>({
   subject:x.subject,readerId:x.readerId,channel:x.channel,released:x.released,finding:x.finding,
   distance:dist(a.position,state.actors[x.subject].position),lineOfSight:x.lineOfSight===true}));
 }else if(p.family==='boost'){
  ok(targets.length===1,'ONE_TARGET_REQUIRED');
  q.targetId=targets[0];q.attribute=p.effect==='grip'?'STR':p.effect;
  if(q.targetId!==actorId){
   ok(action.consent===true&&action.touchConfirmed===true,'CONSENT_REQUIRED');
   h.touchConfirmed=true;h.targetConsents=true;
  }
 }else if(p.family==='vitality'){
  ok(action.consent===true,'CONSENT_REQUIRED');q.targetIds=h.eligibleTargetIds=targets;
 }else{
  ok(targets.length===1&&targets[0]!==actorId,'ONE_OPPONENT_REQUIRED');
  q.targetId=targets[0];
  Object.assign(h,{targetId:q.targetId,inRange:true,lineOfSight:true,visible:true});
  if(p.elements){
   h.rolls=Array.from({length:p.dice},()=>random(p.sides));
   if(p.condition){
    ok(typeof action.applied==='boolean'&&int(action.duration,1,100),'STATUS_CHECK_REQUIRED');
    h.applied=action.applied;h.duration=action.duration;
   }
  }else{
   ok(p.effect==='corrosion'&&action.exposureConfirmed===true&&id(action.objectId),'EXPOSURE_REQUIRED');
   q.objectId=h.objectId=action.objectId;h.exposureConfirmed=true;
  }
 }
 // The adapter can lend only the exact, host-proven rank for this single call.
 // Restore the persistent progression before handing the result to the host.
 const input=structuredClone(state),actor=input.actors[actorId];
 if(!p.elements)ok(int(binding.mastery,rank,4),'MISSING_PERSONAL_MASTERY');
 if(p.cores){
  if(!actor.learnedFusions.includes(effectId))actor.learnedFusions.push(effectId);
  (actor.progress.fusionMastery??={})[effectId]=binding.mastery;
 }
 const result=fusion.cast(input,q);
 ok(result.ok&&!result.replayed,result.code||'DUPLICATE_CAST');
 if(custom)extended.tag(p,result,q,originKey);
 if(p.family==='boost'){
  const e=result.state.strengthening?.[q.targetId];
  if(e?.id==='strength-'+requestId&&e.ownerId===actorId&&e.spellId===effectId&&
    result.events.some(v=>v.type==='attribute.applied'&&v.effectId===e.id))e.originKey=originKey;
 }
 if(p.family==='elementShield')result.state.actors[actorId].elementShield.originKey=originKey;
 if(p.condition){
  const status=result.state.creatureStatuses?.[q.targetId]?.[p.condition];
  if(status?.castId===requestId&&status.sourceId===actorId&&status.spellId===effectId)status.originKey=originKey;
 }
 result.state.actors[actorId].progress=structuredClone(a.progress);
 result.state.actors[actorId].learnedFusions=structuredClone(a.learnedFusions);
 return result;
}
function dice(seed){
 ok(int(seed,0,4294967295),'INVALID_SEED');
 let i=0;
 return sides=>1+Math.floor(parseInt(catalog.hash([seed,i++]).slice(0,8),16)*sides/4294967296);
}
function exercise(scenario,p,s,b,a){
 const target=s.actors[a.targets[0]];
 switch(scenario){
  case 'single-target':return a.targets.length===1;
  case 'group':return a.targets.length>1&&(p.form||p.family==='vitality'||p.family==='insight'&&p.cores[0]==='ERK-02');
  case 'low-rank':return b.rank===1;
  case 'high-rank':return b.rank===4;
  case 'resistance':return p.family==='command'?a.commandCheck?.resisted===true:extended.material(p)?(p.form?a.allocations.some(v=>v.resolved<v.amount):a.resolved<a.amount):p.effect==='corrosion'?s.equipment?.[a.objectId]?.material==='resistant':
   p.elements&&target?.resistances?.[p.element]>0;
  case 'equipment':return p.effect==='corrosion'&&s.equipment?.[a.objectId]?.equipped;
  case 'repeat-cast':return a.cooldown===0;
  case 'save-reload':return true;
  case 'mode-transition':return p.elements&&!p.condition;
  default:return false;
 }
}
function simulate(plan,fixture,probe){
 const {discoveryId,discoveryRevision,catalogRevision,runs}=plan;
 ok(catalogRevision===revision&&id(discoveryId)&&int(discoveryRevision)&&Array.isArray(runs)&&runs.length<=1408,'INVALID_PLAN');
 // Never combine successes from different effect IDs into one approval.
 const keys=new Set(runs.map(x=>fixture[x.scenario]?.binding?.effectId).filter(Boolean));
 ok(keys.size<=1,'MIXED_PROFILES');
 const receipts=runs.map(({scenario,seed,runId})=>{
  const out={discoveryId,discoveryRevision,catalogRevision,engineRevision,runId,seed,scenario,
   status:'unsupported',liveMutation:false,rewardGranted:false};
  try{
   ok(runId===scenario+':'+seed,'INVALID_RUN');
   const input=fixture[scenario];if(!input)return out;
   const {state,binding,action}=structuredClone(input);
   ok(!state.chronicle?.entries?.length&&state.chronicle?.round===1,'FRESH_FIXTURE_REQUIRED');
   ok(binding.discoveryId===discoveryId&&binding.discoveryRevision===discoveryRevision&&binding.catalogRevision===revision,'STALE_SCENARIO');
   const p=resolve(binding.effectId,binding.profile);
   out.effectId=p.id;out.rank=binding.rank;out.profileDigest=catalog.hash(binding.profile);
   const special=scenario==='boss'||scenario==='environment';
   if(special?!probe||p.family==='command':!exercise(scenario,p,state,binding,action))return out;
   const random=dice(seed),before=state.actors[binding.actorId],start=state.chronicle.entries.length;
   let x=run(state,binding,action,random);
   if(special){
    out.probe=probe.measure(p,scenario,seed,x.receipt.amount);
    out.probeDigest=catalog.hash(out.probe);
    if(out.probe.needsReview)return {...out,error:'CONTROL_PROTECTION_REVIEW'};
   }
   if(scenario==='repeat-cast'){
    const blocked=extended.construct(p)||p.family==='summon'?'CONCENTRATION_OCCUPIED':{transform:'ACTOR_UNAVAILABLE',seal:'OBJECT_ALREADY_SEALED',command:p.effect==='alarm'?'ALARM_CONSUMED':'IMPERATIVE_ALREADY_ACTIVE',
     astral:'ACTOR_UNAVAILABLE',blade:'CONCENTRATION_OCCUPIED'}[p.family]??(p.effect==='delayed'?'RUNE_ALREADY_BOUND':null);
    const repeat={...action,requestId:'repeat-'+action.requestId,revision:x.state.revision};
    try{
     const again=run(x.state,binding,repeat,random);
     ok(!blocked,'REPEAT_GUARD_MISSING');x=again;
    }catch(error){
     if(!blocked||blocked!==error.message)throw error;
     out.repeatBlocked=blocked;
    }
   }
   if(scenario==='save-reload'){
    const restored=JSON.parse(JSON.stringify(x.state));
    require('../valcrest_spellcraft_work/cast_engine').validateState(restored);
    for(const key of ['summons','summonProvenance','transformations','controlledConstructs','astral','sealRunes','imperatives','imperativeImmunity','imperativeAlarms'])
     ok(same(restored[key],x.state[key]),'RELOAD_MISMATCH');
    ok(same(restored.actors,x.state.actors)&&same(restored.receipts,x.state.receipts)&&same(restored.structures,x.state.structures)&&same(restored.privateInsights,x.state.privateInsights)&&same(restored.strengthening,x.state.strengthening),'RELOAD_MISMATCH');
   }
   if(scenario==='mode-transition'){
    const world=require('../valcrest_spellcraft_work/world_transfer');
    const exit=world.leave(x.state,{combatId:x.state.chronicle.combatId,expectedRevision:x.state.revision,
     worldSecond:0,outcome:'draw',hostCheck:{authorized:true}});
    ok(exit.ok,exit.code);
    const fresh=structuredClone(state);
    fresh.actors=structuredClone(exit.state.actors);
    delete fresh.chronicle;
    const back=world.enter(exit.state,journal.start(fresh,'resume-'+seed),{
     expectedRevision:exit.state.revision,hostCheck:{authorized:true,positionsConfirmed:true}});
    ok(back.ok&&same(back.state.actors,x.state.actors),'TRANSITION_FAILED');
   }
   if(scenario==='equipment'||scenario==='resistance'&&p.effect==='corrosion'){
    const affected=x.state.equipment[action.objectId];
    const normalLoss=require('../valcrest_spellcraft_work/equipment_engine').loss({...affected,material:'normal'});
    const tick=require('../valcrest_spellcraft_work/cast_engine').advanceRound(x.state,{expectedRevision:x.state.revision,id:'exposure'});
    ok(tick.ok,tick.code);
    out.durabilityLoss=state.equipment[action.objectId].durability-tick.state.equipment[action.objectId].durability;
    if(scenario==='resistance')ok(out.durabilityLoss<normalLoss,'PROTECTION_NOT_EXERCISED');
    x=tick;
   }
   if(p.effect==='delayed'){
    const tick=require('../valcrest_spellcraft_work/cast_engine').advanceRound(x.state,{expectedRevision:x.state.revision,id:'delayed'});
    ok(tick.ok&&!tick.state.structures[action.objectId].decayRune,'DELAY_FAILED');
    x=tick;
   }
   const after=x.state.actors[binding.actorId],resourceCost=before.mana-after.mana,actions=before.actions-after.actions;
   ok(resourceCost>0&&actions>0,'INVALID_MEASUREMENTS');
   const events=chronicle(x.state,e=>e.seq>start);
   const structure=binding.profile.target==='structure';
   const damage=events.reduce((a,e)=>a+((structure?e.structuralDamage:e.hpLoss)??0),0);
   const metrics={resourceCost,actions,damagePerAction:damage/actions,damagePerResource:damage/resourceCost};
   const touched=new Set(events.map(e=>e.recipientId??e.targetId).filter(Boolean));
   if(p.family==='elementShield'&&after.elementShield?.spellId===p.id){
    touched.add(binding.actorId);metrics.duration=after.elementShield.remaining;
   }
   if(p.family==='vitality')for(const k of action.targets)if(x.state.vitality?.[k]?.spellId===p.id)touched.add(k);
   if(p.family==='insight'){
    const report=x.state.privateInsights?.[binding.actorId];
    ok(report?.effectId===p.id&&report.revision===x.state.revision&&report.facts.length>0,'INSIGHT_NOT_EXERCISED');
    for(const fact of report.facts)touched.add(fact.subject);
   }
   if(p.family==='boost'){
    const e=x.state.strengthening?.[action.targets[0]];
    ok(e?.spellId===p.id&&e.effect===p.effect&&e.id==='strength-'+x.events.find(v=>v.type==='attribute.applied')?.castId,'BOOST_NOT_EXERCISED');
    metrics.duration=e.remaining;touched.add(e.targetId);
   }
   if(extended.describe(p))extended.measure(p,state,x,action,binding,metrics,touched,out);
   metrics.affectedTargets=touched.size;
   if(scenario==='group')ok(touched.size>1,'GROUP_NOT_EXERCISED');
   if(scenario==='resistance'&&p.elements)ok(x.events.some(e=>e.type==='damage.applied'&&e.resisted>0),'RESISTANCE_NOT_EXERCISED');
   if(int(action.cooldown))metrics.cooldown=action.cooldown;
   metrics.range=action.range;
   const status=events.find(e=>e.type==='status.applied');
   if(status?.duration)metrics.duration=status.duration;
   const corrosion=events.find(e=>e.type==='corrosion.applied');
   if(corrosion?.duration)metrics.duration=corrosion.duration;
   if(status?.status==='stunned')metrics.controlTurns=status.duration;
   if(p.family==='vitality')metrics.duration=x.state.vitality[action.targets[0]].remaining;
   return {...out,status:'pass',metrics,events};
  }catch(e){return {...out,status:e.message==='UNSUPPORTED_OPERATION'?'unsupported':'fail',
   error:/^[A-Z_]{1,80}$/.test(e.message)?e.message:'INVALID_FIXTURE'};}
 });
 return freeze(receipts);
}
// Policy and comparator provenance are resolved by the host. Discovery owns scoring.
function balanceCompare({sample,references,policy,approvedVersion,registry,evaluateBalance}){
 ok(sample.status==='pass'&&sample.catalogRevision===revision&&sample.engineRevision===engineRevision&&
  policy?.version===approvedVersion&&typeof approvedVersion==='string'&&registry.sourceRevision===revision&&registry.complete===true,'UNVERIFIED_BALANCE');
 const category=catalog.operation(sample.effectId);
 const target=catalog.spellSnapshot().entries.find(e=>e.id===sample.effectId)?.draft?.profile.target;
 const authentic=s=>s.profileDigest===catalog.hash(catalog.spellSnapshot().entries.find(p=>p.id===s.effectId)?.draft?.profile??null);
 ok(authentic(sample),'PROFILE_CHANGED');
 const ready=id=>{
  const draft=catalog.spellSnapshot().entries.find(x=>x.id===id)?.draft;
  return !catalog.operation(id)?.specialist?.previewOnly&&!!draft&&registry.checkCapabilities(draft.profile.operations.map(o=>o.capabilityId)).ready;
 };
 ok(ready(sample.effectId)&&!sample.rewardGranted&&!sample.liveMutation,'UNVERIFIED_SAMPLE');
 ok(category&&references.length>0,'NO_COMPARATOR');
 const comparators=references.map(ref=>{
  const other=catalog.operation(ref.effectId),draft=catalog.spellSnapshot().entries.find(x=>x.id===ref.effectId)?.draft;
  ok(other&&!other.specialist?.previewOnly&&authentic(ref)&&ref.rank===sample.rank&&!ref.liveMutation&&!ref.rewardGranted&&other.id!==category.id&&other.family===category.family&&
   draft?.profile.target===target&&ref.status==='pass'&&ref.engineRevision===engineRevision&&
   ref.catalogRevision===revision&&ref.scenario===sample.scenario&&ref.seed===sample.seed&&
   registry.checkCapabilities(draft.profile.operations.map(x=>x.capabilityId)).ready,'INVALID_REFERENCE');
  return {id:ref.effectId,status:'implemented',catalogRevision:revision,metrics:ref.metrics};
 });
 return evaluateBalance({discoveryRevision:sample.discoveryRevision,catalogRevision:revision,profile:sample.metrics,comparators,policy});
}
module.exports={run,chronicle,simulate,balanceCompare};
