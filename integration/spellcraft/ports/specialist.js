'use strict';
// Trusted host only. Operation identity and accepted request fields are fixed in
// code. All costs, permissions and mutations are resolved by the original engine.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {isDeepStrictEqual:same}=require('node:util');
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const effects=require('../valcrest_spellcraft_work/fusion_effects');
const structureLifecycle=require('./structure-lifecycle');
const attributeLifecycle=require('./attribute-lifecycle');
const controlLifecycle=require('./control-lifecycle');
const finalLifecycle=require('./final-lifecycle');
const profiles=new Map();
function group(engine,target,fields,entries,trigger='cast'){
 for(const [key,operation] of Object.entries(entries)){
  if(profiles.has(key))throw Error('DUPLICATE_SPECIALIST:'+key);
  const parent=key==='V-024'?'001':key==='V-027'?'pair:G-026:todesgriff':key;
  const mode=trigger==='begin'?'world':'combat';
  profiles.set(key,{engine,target,operation,trigger,mode,parent,maxRank:parent.startsWith('pair:')?4:5,
   fields:fields?fields.split(' '):[]});
 }
}
group('illusion_engine','decoys','decoys hostCheck',{'001':'double'});
group('illusion_engine','area','center hostCheck',{'007':'scene'});
group('illusion_engine','self','hostCheck',{'V-024':'veil'});
group('rune_permission','inscription','objectId position filter networkId conditionId delayMinutes hostCheck',{'002':'ward'});
group('rune_permission','inscription','objectId position grants hostCheck',{'009':'seal'});
group('infection_engine','actor','targetId hostCheck',{'003':'infect'});
group('control_engine','area','stationary',{'004':'nullzone'});
group('control_engine','effect','effectId hostCheck',{'pair:004:ERK-01':'dispel'});
group('impulse_field','area','center mode hostCheck',{'005':'impulse'});
group('spatial_engine','projection','hostCheck',{'011':'projection'});
group('spatial_engine','cell','destination resolution hostCheck',{'pair:011:schwebefeld':'jump'});
group('strengthening_engine','consentingActor','targetId attribute hostCheck',{'012':'strengthen'});
group('structure_engine','structure','objectId hostCheck',{'015':'disintegrate','016':'reconstruct','pair:015:G-034':'resonance'});
group('imperative_engine','opponent','targetId choiceId command hostCheck',{'018':'command','pair:012:018:ALT-051':'voice'});
group('vitality_engine','allies','targetIds hostCheck',{'019':'blessing'});
group('perception_engine','subject','targetId hostCheck',{'ERK-01':'analyse'});
group('perception_engine','subjects','hostCheck',{'ERK-02':'sense'});
group('perception_engine','anchor','anchorId hostCheck',{'ERK-03':'locate'});
group('transformation_engine','self','form hostCheck',{'G-023':'transform','pair:G-023:trugbild':'shadowFur',
 'pair:G-023:steinhaut':'armouredForm','pair:G-023:sturmruf':'stormWing','pair:G-023:natur_heilung':'wildForm'});
group('summon_engine','placement','units',{'G-026':'summon'});
group('summon_engine','corpse','corpseId position command hostCheck',{'V-027':'raise'});
group('corpse_burst','corpse','corpseId hostCheck',{leichenexplosion:'burst','pair:feuerball:leichenexplosion':'methane','pair:giftklinge:leichenexplosion':'corrosive'});
group('corpse_registry','corpse','corpseId hostCheck',{'pair:009:heiligeslicht':'consecrate','pair:009:todesgriff':'claim'});
group('animal_speech','self','minute hostCheck',{tiersprache:'animalSpeech'});
group('acoustic_engine','area','direction anchor hostCheck',{'G-034':'sound','pair:G-034:arkanschild':'silence'});
group('acoustic_engine','direction','direction hostCheck',{'pair:ERK-02:G-034':'echo','pair:G-034:kraftstoss':'sonicBoom'});
group('reaction_engine','self','',{'pair:004:ERK-02':'counter','pair:011:umlenkfeld':'redirect'},'prepare');
group('treatment_engine','condition','instanceId hostCheck',{'pair:004:heiligeslicht':'breakCurse','pair:heiligeslicht:natur_heilung':'healRitual'},'begin');
group('cast_engine','cells','cells',{'pair:arkanschild:runenwall':'barrier'});
group('temporal_engine','actor','targetId hostCheck',{'pair:zeitriss:zeitschleife':'stasis'});
group('gravity_engine','area','origin direction hostCheck',{'pair:schwerefeld:umlenkfeld':'gravity'});
group('magnetism_engine','anchor','anchor hostCheck',{'pair:hexblitz:kraftzug':'polarity'});
group('optical_cast','cells','source nodes hostCheck',{'pair:heiligeslicht:umlenkfeld':'lightPath'});
group('signal_fusion_engine','stations','stations anchorId excluded hostCheck',{'pair:002:ERK-02':'warning'});
group('signal_fusion_engine','stations','stations anchorId hostCheck',{
 'pair:ERK-02:jaegermal':'trail','pair:ERK-02:ERK-03':'compass','pair:ERK-03:jaegermal':'path',
 'pair:008:ERK-03':'eye','pair:011:ERK-03':'crossPlane','pair:ERK-01:ERK-03':'artifact',
 'pair:009:ERK-03':'tag','pair:002:ERK-03':'network'});
for(const p of fusion.list()){
 if(p.group==='G-026')group('summon_engine','placement','units',{[p.id]:'summon-'+p.cores.find(k=>k!=='G-026')});
 const op=effects.route(p.id);
 if(['presence','healing','fear-resistance','retaliation','status-resistance'].includes(op))
  group('fusion_effects','aura','hostCheck',{[p.id]:op});
 if(['precision','fracture','metal','circuit','curse','weld','crystal','organic','mechanism','substrate'].includes(op))
  group('fusion_effects',op==='metal'?'equipmentOrStructure':op==='curse'?'subject':'structure','objectId hostCheck',{[p.id]:op});
}
function describe(key){return structuredClone(profiles.get(key));}
// Structural coverage only; this does not attest entitlement, host input or execution.
function personalLifecycleAvailable(effectId){
 const spec=profiles.get(effectId);
 return !!spec&&(['prepare','begin'].includes(spec.trigger)||['perception_engine','acoustic_engine','animal_speech','signal_fusion_engine','illusion_engine','rune_permission','fusion_effects','spatial_engine','temporal_engine','gravity_engine','magnetism_engine'].includes(spec.engine)||structureLifecycle.supports(spec)||attributeLifecycle.supports(spec)||controlLifecycle.supports(spec)||finalLifecycle.supports(spec))&&(spec.parent===effectId||effectId==='V-024'||effectId==='V-027')&&
  (spec.engine!=='fusion_effects'||spec.target==='aura'||structureLifecycle.supports(spec));
}
// Bind only inside the server after resolving a trusted, isolated snapshot.
// Caller supplies engine evidence, never a request object from a player or DM.
function invoke(snapshot,binding,action,environment,personal=false){
 const c=require('./catalog'),spec=profiles.get(binding.effectId);
 const entry=c.spellSnapshot().entries.find(p=>p.id===binding.effectId);
 ok(spec&&entry?.specialist&&binding.catalogRevision===c.revision&&same(binding.profile,entry.draft.profile),'STALE_SPECIALIST');
 const {actorId,rank}=binding;
 ok(snapshot.mode===spec.mode&&id(actorId)&&Object.hasOwn(snapshot.actors,actorId)&&
  action.authorized===true&&action.actorId===actorId&&action.effectId===entry.id&&action.rank===rank&&
  int(rank,1,spec.maxRank)&&id(action.requestId)&&int(action.revision)&&action.revision===snapshot.revision,'INVALID_SPECIALIST_CONTEXT');
 const args=action.inputs;
 ok(args&&Object.getPrototypeOf(args)===Object.prototype&&Object.keys(args).every(k=>spec.fields.includes(k)),'INVALID_SPECIALIST_FIELDS');
 const request={...structuredClone(args),actorId,rank,id:action.requestId,expectedRevision:action.revision,spellId:spec.parent};
 if(spec.parent!==entry.id)request.variant=entry.id;
 const state=structuredClone(snapshot);
 const source=snapshot.actors[actorId];
 if(personal){
  ok(personalLifecycleAvailable(entry.id)&&int(binding.mastery,rank,4)&&
   id(binding.discoveryId)&&id(binding.profileId)&&int(binding.discoveryRevision),'INVALID_PERSONAL_LIFECYCLE');
  // Lend exactly the host-proven rank on the isolated copy. No new unlock or XP.
  const actor=state.actors[actorId];
  if(spec.engine==='rune_permission')ok(args.hostCheck?.mineId==null,'PERSONAL_MINE_REVIEW');
  if(spec.engine==='fusion_effects')ok(spec.target==='aura'||structureLifecycle.supports(spec),'INVALID_PERSONAL_LIFECYCLE');
  if(structureLifecycle.supports(spec))structureLifecycle.preflight(snapshot,spec,args);
  if(attributeLifecycle.supports(spec))attributeLifecycle.prepare(snapshot,spec,request,require('./revocation').originKey({...binding,ownerId:actorId}));
  if(finalLifecycle.supports(spec))finalLifecycle.prepare(snapshot,spec,request,require('./revocation').originKey({...binding,ownerId:actorId}));
  if(entry.id==='V-027'){
   ok(source.learnedFusions.includes(spec.parent)&&int(source.progress.fusionMastery?.[spec.parent],rank,4),'RAISE_PARENT_MASTERY_REQUIRED');
  }else if(entry.id==='V-024'){
   ok(rank>=2&&int(source.progress.coreMastery?.[spec.parent],rank,5),'VEIL_PARENT_MASTERY_REQUIRED');
  }else if(['perception_engine','acoustic_engine','animal_speech','illusion_engine','rune_permission','spatial_engine','structure_engine','strengthening_engine','vitality_engine','control_engine','impulse_field','imperative_engine','infection_engine','corpse_burst'].includes(spec.engine)&&entry.kind==='core'){
   (actor.progress.coreMastery??={})[spec.parent]=binding.mastery;
  }else{
   if(!actor.learnedFusions.includes(spec.parent))actor.learnedFusions.push(spec.parent);
   (actor.progress.fusionMastery??={})[spec.parent]=binding.mastery;
  }
 }
 const result=spec.trigger==='prepare'?require('../valcrest_spellcraft_work/reaction_engine').prepare(state,request):
  spec.trigger==='begin'?require('../valcrest_spellcraft_work/treatment_engine').begin(state,request):
  fusion.cast(state,request,environment);
 ok(result.ok&&!result.replayed,result.code||'SPECIALIST_REPLAY');
 const cost=snapshot.actors[actorId].mana-result.state.actors[actorId].mana;
 const reserved=spec.trigger==='prepare';
 ok(int(cost,1)&&cost===(reserved?result.receipt.manaReserved:result.receipt.manaSpent),'SPECIALIST_COST_MISMATCH');
 if(personal){
  const actor=result.state.actors[actorId];
  actor.progress=structuredClone(source.progress);
  actor.learnedFusions=structuredClone(source.learnedFusions);
  const perception=spec.engine==='perception_engine',acoustic=spec.engine==='acoustic_engine';
  const key=require('./revocation').originKey({...binding,ownerId:actorId});
  if(finalLifecycle.supports(spec)){
   finalLifecycle.settle(snapshot,result,spec,binding,action,key);
  }else if(controlLifecycle.supports(spec)){
   controlLifecycle.settle(snapshot,result,spec,binding,action,key);
  }else if(attributeLifecycle.supports(spec)){
   attributeLifecycle.settle(result,spec,binding,action,key);
  }else if(structureLifecycle.supports(spec)){
   structureLifecycle.settle(snapshot,result,spec,binding,action,key);
  }else if(['temporal_engine','gravity_engine','magnetism_engine'].includes(spec.engine)){
   const temporal=spec.engine==='temporal_engine';
   const store=temporal?result.state.temporal?.active:spec.engine==='gravity_engine'?result.state.gravityFields:result.state.magneticFields;
   const instance=store?.[action.requestId];
   if(temporal&&args.hostCheck.resisted){
    ok(!instance&&!result.state.temporal.used.includes(args.targetId),'STASIS_RESISTANCE_MISMATCH');
   }else{
    ok(instance?.ownerId===actorId&&instance.id===action.requestId,'MISSING_LIFECYCLE_INSTANCE');
    instance.originKey=key;
   }
  }else if(spec.engine==='spatial_engine'){
   if(spec.operation==='projection'){
    const instance=result.state.astral?.['astral-'+action.requestId];
    ok(instance?.ownerId===actorId,'MISSING_LIFECYCLE_INSTANCE');
    instance.originKey=key;
   }else{
    ok(spec.operation==='jump'&&typeof result.receipt.moved==='boolean','MISSING_SPATIAL_RESOLUTION');
    // A settled movement is not a persistent experimental effect. Never teleport back on revocation.
    ok(same(result.state.actors[actorId].position,result.receipt.moved?require('../valcrest_spellcraft_work/modular_transaction').xy(args.destination):source.position),'SPATIAL_POSITION_MISMATCH');
   }
  }else if(spec.engine==='fusion_effects'){
   const instance=result.state.fusionAuras?.['aura-'+action.requestId];
   ok(instance?.ownerId===actorId&&instance.spellId===entry.id,'MISSING_LIFECYCLE_INSTANCE');
   instance.originKey=key;
  }else if(spec.engine==='rune_permission'){
   const store=spec.operation==='ward'?'wardRunes':'sealRunes';
   const instance=result.state[store]?.['rune-'+action.requestId];
   ok(instance?.ownerId===actorId&&instance.objectId===args.objectId,'MISSING_LIFECYCLE_INSTANCE');
   instance.originKey=key;
  }else if(spec.engine==='illusion_engine'){
   const instance=result.state.illusions?.['illusion-'+action.requestId];
   ok(instance?.ownerId===actorId&&instance.spellId===entry.id,'MISSING_LIFECYCLE_INSTANCE');
   instance.originKey=key;
  }else if(spec.engine==='signal_fusion_engine'){
   const instance=result.state.signalFusions?.['signal-'+action.requestId];
   if(result.receipt.applied===false){
    ok(spec.operation==='tag'&&!instance,'MISSING_LIFECYCLE_INSTANCE');
   }else{
    ok(instance?.ownerId===actorId&&instance.spellId===entry.id&&result.receipt.applied===true,'MISSING_LIFECYCLE_INSTANCE');
    ok(!Object.values(snapshot.signalFusions??{}).some(e=>e.ownerId===actorId&&e.spellId===entry.id),'SIGNAL_OVERLAP_REVIEW');
    instance.originKey=key;
   }
  }else if(spec.engine==='animal_speech'){
   const speech=actor.animalSpeech;
   ok(speech?.castId===action.requestId,'MISSING_LIFECYCLE_INSTANCE');
   ok(!snapshot.actors[actorId].animalSpeech||snapshot.actors[actorId].animalSpeech.endsAt<=args.minute,'SPEECH_OVERLAP_REVIEW');
   speech.originKey=key;
  }else if(acoustic){
   if(spec.operation==='silence'){
    const field=result.state.silenceFields?.[action.requestId];
    ok(field?.id===action.requestId&&field.ownerId===actorId,'MISSING_LIFECYCLE_INSTANCE');
    field.originKey=key;
   }else if(spec.operation==='sonicBoom'){
    for(const [target,e] of Object.entries(result.state.acousticStatuses??{})){
     if(e.castId!==action.requestId||e.sourceId!==actorId)continue;
     // Existing refresh is max-duration and replaces the source. It cannot
     // distinguish mixed contributions. Refuse rather than borrow duration.
     ok(!snapshot.acousticStatuses?.[target],'ACOUSTIC_OVERLAP_REVIEW');
     e.originKey=key;
    }
   }
  }else if(!perception||spec.operation!=='analyse'){
   const instance=perception?result.state.perceptionEffects?.['percept-'+action.requestId]:reserved?actor.reaction:result.state.rituals[action.requestId];
   ok(instance?.id===(perception?'percept-':'')+action.requestId&&instance.spellId===entry.id,'MISSING_LIFECYCLE_INSTANCE');
   instance.originKey=key;
  }
  if(spec.mode==='combat')require('../valcrest_spellcraft_work/cast_engine').validateState(result.state);
  else require('../valcrest_spellcraft_work/treatment_engine').validateWorld(result.state);
 }
 return {entry,spec,result,cost,reserved};
}
function preview(snapshot,binding,action,environment){
 const c=require('./catalog'),{entry,spec,result,cost,reserved}=invoke(snapshot,binding,action,environment);
 // Only report non-private measurements. The mutated copy never leaves preview.
 return c.freeze({effectId:entry.id,catalogRevision:c.revision,rank:binding.rank,mode:spec.mode,trigger:spec.trigger,
  manaSpent:reserved?0:cost,manaReserved:reserved?cost:0,revision:result.state.revision,
  stateDigest:c.hash(result.state),eventDigest:c.hash(result.events),receiptDigest:c.hash(result.receipt)});
}
// Staging seam for trusted isolated lifecycle verification only. Not connected to
// runtime.run, createHost, Discovery grants, the native save, or the client.
function stagePersonalLifecycle(snapshot,binding,action){
 return invoke(snapshot,binding,action,undefined,true).result;
}
module.exports={describe,preview,stagePersonalLifecycle,personalLifecycleAvailable};
