'use strict';
// Decision 57 part 2: local Discovery host for Liber Inventorum in the game.
// Composition only: the existing createLocalDiscovery workflow on the old
// native save (decision 52), the question catalogue from known executable
// spells (way 1) and research assignments from the original curriculum via
// the native research workshop. No new store, no grant, no proposal dispatch.
// Personal grants stay locked (no personal qualification port is installed).
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog');
const {createLocalDiscovery}=require('./local-discovery');
const {deriveQuestionOptions}=require('./discovery-question-catalog');
// Only mentors with lessons can assign research (decision 92): no school is offered that ends in a dead end.
const teaching=new Set(require('./research-index').designSnapshot().tasks.flatMap(t=>[t.leadMentorId,t.deputyMentorId]));
const {nativeName}=require('./native-research-access');
const {localEpoch}=require('../../../data/spellcraft-native-primitives.js');
const {createExistingSaveBoundary}=require('./existing-save');
const copy=x=>structuredClone(x);
// The commands this local host supports. Later stages need host proofs
// (balance, simulation, review) that do not exist locally; they stay closed.
const LOCAL_ACTIONS=Object.freeze(['revise','answer','classify','startResearch','researchComplete']);
// Spells the hero knows: learned cores/fusions and spells with mastery.
function knownEffectIds(s){
 const p=s.spellcraft?.progress??{};
 const ids=[...(s.hero?.cores??[]),...(s.spellcraft?.learnedFusions??[]),...(s.spells??[]).map(x=>x?.core),
  ...Object.keys(p.coreMastery??{}),...Object.keys(p.fusionMastery??{})];
 // Decision 61: personal Spellcraft cores (lesson or rediscovery) are known too.
 ids.push(...Object.values(s.spellcraft?.personal??{}).map(x=>x?.effectId));
 return [...new Set(ids.filter(id))].sort();
}
// Bare operation match: the building blocks chosen in the discovery draft.
const bare=o=>{const {parameterProfileId,...rest}=o;return JSON.stringify(Object.entries(rest).sort());};
function relatedEffectIds(state,s){
 const d=state.draft,ops=new Set((d.profile?.operations??[]).map(bare)),known=new Set(knownEffectIds(s));
 const fromOps=c.spellSnapshot().entries.filter(e=>known.has(e.id)&&e.draft?.profile?.operations.some(o=>ops.has(bare(o)))).map(e=>e.id);
 return [...new Set([...fromOps,...(d.sourceAbilityId?[d.sourceAbilityId]:[]),...(d.coreRoles??[])])].filter(id).sort();
}
// Decision 59: rediscovery. After the research, a discovery whose mechanism
// equals an existing native core the hero does not know yet yields that core
// as an experimental, revocable spell. Several matches: the simplest (lowest
// base mana, then catalogue order), as in the lessons (decision 58).
const SELF=['heal','shield','haste','levit','deflect'];
function nativeMatch(state,known,fingerprint){
 const fp=fingerprint(state.draft);if(!fp)return null;
 const k=new Set(known),rows=c.spellSnapshot().entries;
 const hits=rows.map((e,i)=>({e,i})).filter(({e})=>e.nativeProfile&&e.draft&&!k.has(e.id)&&fingerprint({...e.draft,kind:'core'})===fp);
 hits.sort((a,b)=>(a.e.costs.baseMana-b.e.costs.baseMana)||(a.i-b.i));
 return hits[0]?.e??null;
}
const profileDigest=e=>c.hash(e.draft.profile);
// Decision 60: families of personal Spellcraft spells that the native combat
// can execute (data/spellcraft-combat-engines.js). A fusion discovery yields
// the existing fusion of exactly its two cores (unordered), if that fusion
// belongs to an executable family and the hero does not have it yet.
const PERSONAL_FAMILIES=Object.freeze({signalFusion:e=>e.kind==='fusion'&&['pair:002:ERK-02','pair:002:ERK-03'].includes(e.id)&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='signal_fusion_engine',reaction:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='reaction_engine',bann:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='control_engine'&&e.draft.profile.operations[0].operationId==='dispel',stasis:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='temporal_engine'&&e.draft.profile.operations[0].operationId==='stasis',commandFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='imperative_engine',insight:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='fusion_rules'&&['spectrum','fatigue','vitals','illusion','veilTrace','life','outline','script','microstructure','hextech','rift','knownLife'].includes(e.draft.profile.operations[0].operationId),transformationFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='transformation_engine',vitalityFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='vitality_engine'&&['bastion','light','steadfast'].includes(e.draft.profile.operations[0].operationId),boost:e=>e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='strengthening_engine'&&e.kind==='fusion'&&e.draft.profile.operations[0].operationId!=='grip',elementShield:e=>e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='shield_engine'&&e.draft.profile.operations[0].operationId==='elementShield',constructFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='controlled_constructs',summonFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='summon_engine',structureFusion:e=>['form:015:flaeche','form:016:flaeche','pair:015:G-034','pair:016:funke','pair:016:hexblitz:ALT-043','pair:016:hexblitz:ALT-047','pair:016:steinhaut','pair:016:natur_heilung','pair:006:016','pair:009:016','pair:015:ERK-01:ALT-036','pair:015:ERK-01:ALT-066'].includes(e.id)||e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='structure_engine'&&['heat','brittle','electrolysis','decouple','decay','shield','preserve','sealBreak','delayed'].includes(e.draft.profile.operations[0].operationId),sealFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='rune_permission'&&['alarm','veil','timer','banWard','signature'].includes(e.draft.profile.operations[0].operationId),spatialFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&e.draft.profile.operations[0].capabilityId==='spatial_engine'&&['jump','conceal','spirit','anchor','sentinel','pastTrace'].includes(e.draft.profile.operations[0].operationId),corpseFusion:e=>e.kind==='fusion'&&e.draft?.profile?.operations?.length===1&&['corpse_burst/methane','corpse_burst/corrosive','corpse_registry/consecrate','corpse_registry/claim'].includes(e.draft.profile.operations[0].capabilityId+'/'+e.draft.profile.operations[0].operationId),fieldFusion:e=>e.kind==='fusion'&&['pair:schwerefeld:umlenkfeld','pair:hexblitz:kraftzug','pair:G-034:arkanschild','pair:ERK-02:G-034','pair:G-034:kraftstoss','pair:arkanschild:runenwall'].includes(e.id),ritual:e=>e.kind==='fusion'&&['pair:004:heiligeslicht','pair:heiligeslicht:natur_heilung'].includes(e.id),single:e=>e.kind==='fusion'&&['pair:006:012','pair:019:lebensband','pair:heiligeslicht:umlenkfeld'].includes(e.id),aura:e=>['pair:012:018:ALT-029','pair:arkanschild:segensklinge','pair:004:019','pair:019:natur_heilung','pair:019:verwirrung'].includes(e.id),locate:e=>['pair:ERK-02:jaegermal','pair:ERK-02:ERK-03','pair:ERK-03:jaegermal','pair:008:ERK-03','pair:011:ERK-03','pair:ERK-01:ERK-03','pair:009:ERK-03'].includes(e.id),curseSight:e=>e.id==='pair:004:ERK-01:ALT-071',corrosion:e=>e.kind==='fusion'&&e.id==='pair:015:giftklinge'&&e.draft?.profile?.operations?.[0]?.capabilityId==='equipment_engine'});
const familyOf=e=>Object.keys(PERSONAL_FAMILIES).find(k=>PERSONAL_FAMILIES[k](e))??null;
function fusionMatch(state,personal){
 const pair=state.draft?.kind==='fusion'&&Array.isArray(state.draft.coreRoles)&&state.draft.coreRoles.length===2?[...state.draft.coreRoles].sort().join('+'):null;
 if(!pair)return null;
 const owned=new Set(Object.values(personal).map(x=>x.effectId)),rows=c.spellSnapshot().entries;
 const hits=rows.map((e,i)=>({e,i})).filter(({e})=>e.kind==='fusion'&&familyOf(e)&&!owned.has(e.id)&&[...e.coreRoles].sort().join('+')===pair);
 hits.sort((a,b)=>(a.e.costs.manaRoles.reduce((x,y)=>x+y,0)-b.e.costs.manaRoles.reduce((x,y)=>x+y,0))||(a.i-b.i));
 return hits[0]?.e??null;
}
// Decision 92: a form (Erosionsfeld, Rekonstruktionsfeld) has one core and no
// partner; a variant discovery of exactly that core yields it.
function formMatch(state,personal){
 if(state.draft?.kind!=='variant'||!state.draft.sourceAbilityId)return null;
 const owned=new Set(Object.values(personal).map(x=>x.effectId));
 return c.spellSnapshot().entries.find(e=>e.kind==='form'&&familyOf(e)&&!owned.has(e.id)&&e.coreRoles.length===1&&e.coreRoles[0]===state.draft.sourceAbilityId)??null;
}
function createLocalDiscoveryHost({game,discovery,workshop,openLedgerSandbox,newId,ownerId='hero'}){
 ok(game&&typeof openLedgerSandbox==='function'&&typeof newId==='function'&&
  ['questions','buildDiscoveryScreen','createRegistry','readDiscoveryProjection'].every(k=>typeof discovery?.[k]==='function')&&
  typeof workshop?.discoveryStartEvidence==='function'&&typeof workshop.discoveryPlan==='function'&&typeof workshop.discoveryCompletionEvidence==='function'&&
  typeof discovery.fingerprint==='function','LOCAL_DISCOVERY_HOST_PORTS');
 const boundary=createExistingSaveBoundary(game);
 const token=Object.freeze({}),initial=game.S(),runId=initial?.persist?.run_id,slot=game.U()?.slot;
 ok(id(runId)&&[1,2,3].includes(slot)&&(initial.discovery===undefined||initial.discovery.ownerId===ownerId),'LOCAL_DISCOVERY_HOST_CONTEXT');
 const registry=discovery.createRegistry(c.snapshot());
 function live(){
  const s=game.S();
  ok(game.persistValid(s)&&s.persist.run_id===runId&&game.U()?.slot===slot&&(s.discovery===undefined||s.discovery.ownerId===ownerId),'LOCAL_DISCOVERY_HOST_CONTEXT');
  return s;
 }
 // Only schools of mentors the hero has met (no spoiler of unmet tutors).
 const seenMentor=(s,key)=>nativeName(game,key).some(n=>Object.hasOwn(s.npcs??{},n)||(Array.isArray(s.present)&&s.scene?.loc===s.loc&&s.present.includes(n)));
 const visibleSchools=s=>c.snapshot().schools.filter(x=>typeof x.name==='string'&&x.name.trim()&&x.mentorIds.some(k=>teaching.has(k)&&seenMentor(s,k)));
 const visibleMentors=s=>[...new Set(c.snapshot().schools.flatMap(x=>x.mentorIds))].filter(k=>seenMentor(s,k)).map(k=>({id:k,name:nativeName(game,k)[0]}));
 function options(env,state){
  return deriveQuestionOptions({state,registry,spellCatalog:c.spellSnapshot(),knownEffectIds:knownEffectIds(env.save),
   visibleSchoolIds:visibleSchools(env.save).map(x=>x.id),questions:discovery.questions,saveRevision:env.revision,epoch:env.epoch});
 }
 const local=createLocalDiscovery({game,discovery,openIsolated:openLedgerSandbox,readEpoch:localEpoch,
  authenticate:async session=>{live();return session===token?{actorId:ownerId}:null;},
  authorize:async(base,a)=>({verified:a.actorId===ownerId&&same(base,live()),ownerId,runId}),
  resolveEvidence:async(env,q,projection)=>{
   ok(LOCAL_ACTIONS.includes(q.type)||q.type==='create','LOCAL_DISCOVERY_ACTION_DISABLED');
   if(q.type==='answer')return {questionOptions:options(env,projection.state)};
   if(q.type==='researchComplete'){
    const state=projection.state;ok(state?.stage==='researching','LOCAL_DISCOVERY_STAGE');
    const x=workshop.discoveryCompletionEvidence(copy(env),copy(state));
    ok(x.proof?.researchComplete===true,'RESEARCH_INCOMPLETE');
    return {proof:x.proof,researchEvidence:x.researchEvidence};
   }
   if(q.type==='startResearch'){
    const state=projection.state;ok(state?.stage==='classified','LOCAL_DISCOVERY_STAGE');
    return workshop.discoveryStartEvidence(copy(env),copy(state),relatedEffectIds(state,env.save));
   }
   return {};
  }});
 function envelope(s){
  return {verified:true,ownerId,runId,epoch:localEpoch(s,ownerId),revision:s.persist.revision,save:copy(s)};
 }
 async function readScreen(){
  revokeStale();
  const s=live(),env=envelope(s),records=s.discovery?.records??[];
  const context={verified:true,ownerId,runId,saveRevision:s.persist.revision,epoch:env.epoch,catalogRevision:c.revision,hostReady:true,canCreate:true};
  const wrap=(d,x)=>({verified:true,ownerId,discoveryId:d.id,discoveryRevision:d.revision,catalogRevision:d.catalogRevision,epoch:env.epoch,saveRevision:env.revision,...x});
  const current=records.filter(d=>d.ownerId===ownerId&&d.catalogRevision===c.revision);
  const researchPlans=[];
  for(const d of current.filter(d=>d.stage==='researching'&&d.researchAssignment)){
   try{researchPlans.push(wrap(d,{plan:workshop.discoveryPlan(copy(env),copy(d))}));}catch(_){/* stale or foreign plan: not shown */}
  }
  const screen=discovery.buildDiscoveryScreen({context,registry,discoveries:copy(records),visibleSchools:visibleSchools(s).map(x=>({id:x.id,name:x.name,kind:x.kind})),
   visibleMentors:visibleMentors(s),researchPlans,actionGrants:records.filter(d=>d.ownerId===ownerId).map(d=>wrap(d,{actions:d.catalogRevision===c.revision?LOCAL_ACTIONS.filter(a=>a!=='researchComplete'||researchDone(env,d)):['revise']})),
   questionOptions:current.filter(d=>['candidate','classified','researching'].includes(d.stage)).map(d=>options(env,d))});
  for(const r of screen.records){
   const d=current.find(x=>x.id===r.id),x=d&&rediscoveryOf(s,d);
   if(!x)continue;
   r.rediscovery={status:x.status,name:x.name??null,...(x.noBond?{noBond:true,reward:s.spellcraft?.emptyPairs?.[pairKey(d)]?.discoveryId===d.id?3:0}:{})};
   if(x.status==='available')r.actions.push('rediscover');
  }
  return screen;
 }
 function researchDone(env,d){
  if(d.stage!=='researching'||!d.researchAssignment)return false;
  try{return workshop.discoveryCompletionEvidence(copy(env),copy(d)).proof?.researchComplete===true;}catch(_){return false;}
 }
 // Rediscovery entries live in the native Spellcraft extension of the save.
 const entriesOf=s=>s.spellcraft?.rediscoveries??{};
 const personalOf=s=>s.spellcraft?.personal??{};
 function staleEntries(s){
  const rows=new Map(c.spellSnapshot().entries.map(e=>[e.id,e]));
  return [...Object.entries(entriesOf(s)).map(([k,x])=>[k,{...x,effect:x.core,store:'rediscoveries'}]),...Object.entries(personalOf(s)).filter(([,x])=>!x?.source) /* only Discovery grants; lesson/shop cores are never revoked */.map(([k,x])=>[k,{...x,effect:x.effectId,store:'personal'}])].filter(([discoveryId,x])=>{
   const d=(s.discovery?.records??[]).find(r=>r.id===discoveryId),e=rows.get(x.effect);
   // Revised/removed record, or a catalogue change that altered the matched profile.
   return !d||d.revision!==x.discoveryRevision||c.revision!==x.catalogRevision&&(!e?.draft||profileDigest(e)!==x.profileDigest);
  }).map(([discoveryId,x])=>[discoveryId,x.store]);
 }
 function rediscoveryOf(s,d){
  const x=entriesOf(s)[d.id]??personalOf(s)[d.id];
  if(x)return {status:'granted',core:x.core??x.effectId,name:x.name};
  if(d.stage!=='balancing'||!(d.researchEvidence?.length>0)||d.catalogRevision!==c.revision)return null;
  const f=fusionMatch(d,personalOf(s))??formMatch(d,personalOf(s));
  if(f)return {status:'available',core:f.id,name:f.name,personal:familyOf(f)};
  const e=nativeMatch(d,knownEffectIds(s),discovery.fingerprint);
  if(e)return {status:'available',core:e.id,name:e.name};
  return noBond(d)?{status:'none',noBond:true}:{status:'none'};
 }
 // Decision 92 (author: small reward): two cores without any fusion. The research
 // still leaves 3 Arkanstaub (as a deepened lesson does), once per pair.
 const pairKey=d=>d.draft?.kind==='fusion'&&Array.isArray(d.draft.coreRoles)&&d.draft.coreRoles.length===2?[...d.draft.coreRoles].sort().join('+'):null;
 function noBond(d){const k=pairKey(d);return !!k&&!c.spellSnapshot().entries.some(e=>e.kind==='fusion'&&[...e.coreRoles].sort().join('+')===k);}
 function consoleNoBond(discoveryId,requestId){
  const s=live(),d=(s.discovery?.records??[]).find(r=>r.id===discoveryId);
  if(!d||d.stage!=='balancing'||rediscoveryOf(s,d)?.noBond!==true)return;
  const k=pairKey(d);if(Object.hasOwn(s.spellcraft?.emptyPairs??{},k))return;
  commitNative('discovery-no-bond',requestId,draft=>{(draft.spellcraft.emptyPairs??={})[k]={discoveryId};draft.hero.mats.staub=(draft.hero.mats.staub??0)+3;});
 }
 function commitNative(kind,requestId,mutate){
  const s=live(),e=boundary.open(runId,s.persist.revision),draft=copy(e.base);
  draft.spellcraft??={revision:0};const fields=kind==='discovery-no-bond'?['spellcraft','hero']:['spellcraft','hero','spells'];
  mutate(draft);
  draft.spellcraft.revision=(draft.spellcraft.revision??0)+1;
  return boundary.commit(e,draft,fields,{kind,requestId,actorId:ownerId});
 }
 // Revoke stale experimental cores: the record was revised or removed, or the
 // matched native profile changed. Removes exactly what the grant added.
 function revokeStale(){
  const s=live(),stale=staleEntries(s);
  for(const [discoveryId,store] of stale){
   const x=live().spellcraft[store][discoveryId];
   commitNative('discovery-revoke','revoke-'+c.hash([discoveryId,x.grantRequestId]).slice(0,40),draft=>{
    if(x.addedCore)draft.hero.cores=draft.hero.cores.filter(k=>k!==x.core);
    if(x.spellId)draft.spells=draft.spells.filter(sp=>sp.id!==x.spellId);
    delete draft.spellcraft[store][discoveryId];
   });
  }
  return stale.length;
 }
 function rediscover(q){
  const s=live();
  ok(q.expectedRunId===runId&&q.expectedSaveRevision===s.persist.revision&&id(q.requestId)&&id(q.discoveryId),'STALE_SAVE');
  const d=(s.discovery?.records??[]).find(r=>r.id===q.discoveryId&&r.ownerId===ownerId);
  ok(d,'OWNER');
  const r=rediscoveryOf(s,d);
  ok(r?.status==='available','REDISCOVERY_UNAVAILABLE');
  const e=c.spellSnapshot().entries.find(x=>x.id===r.core);
  if(r.personal){
   // Personal Spellcraft spell (decision 60): rank from existing fusion
   // mastery, at least I (decision 59); executed by the native combat.
   const mastery=s.spellcraft?.progress?.fusionMastery?.[e.id]??0,rank=Math.min(4,Math.max(1,Number.isSafeInteger(mastery)?mastery:0));
   return commitNative('discovery-rediscover',q.requestId,draft=>{
    (draft.spellcraft.personal??={})[d.id]={schemaVersion:1,experimental:true,effectId:e.id,name:e.name,family:r.personal,rank,discoveryRevision:d.revision,
     catalogRevision:d.catalogRevision,profileDigest:profileDigest(e),grantRequestId:q.requestId};
   });
  }
  const addedCore=!s.hero.cores.includes(e.id);
  const kind=e.native.kind,teach=s.spells.length<6&&!s.spells.some(sp=>sp.core===e.id);
  const spellId=teach?c.hash(['rediscover',q.requestId]).slice(0,7):null;
  return commitNative('discovery-rediscover',q.requestId,draft=>{
   if(addedCore)draft.hero.cores.push(e.id);
   if(teach)draft.spells.push({id:spellId,name:e.name,core:e.id,form:SELF.includes(kind)?'selbst':kind==='coat'?'waffe':'geschoss',runes:[],traits:[],amp:0});
   (draft.spellcraft.rediscoveries??={})[d.id]={schemaVersion:1,experimental:true,core:e.id,name:e.name,discoveryRevision:d.revision,
    catalogRevision:d.catalogRevision,profileDigest:profileDigest(e),addedCore,spellId,grantRequestId:q.requestId};
  });
 }
 async function execute(command){
  const q=copy(command);
  ok(q&&(q.type==='create'||q.type==='rediscover'||LOCAL_ACTIONS.includes(q.type)),'LOCAL_DISCOVERY_ACTION_DISABLED');
  // Stale experimental cores are revoked before any new step.
  if(revokeStale())ok(false,'STALE_SAVE');
  if(q.type==='rediscover'){
   const prior=live().persist.ledger.find(x=>x.id==='spellcraft-local-'+c.hash([runId,'discovery-rediscover',q.requestId,ownerId]));
   if(prior)return {replayed:true};
   const r=rediscover(q);return {replayed:false,revision:r.revision,persistence:r.persistence};
  }
  const result=await local.execute(token,q);
  // A revised or re-answered record loses its experimental core at once.
  revokeStale();
  if(q.type==='researchComplete')consoleNoBond(q.discoveryId,q.requestId);
  return result;
 }
 return Object.freeze({enabled:true,researchMode:'native',readScreen,execute,newId:()=>{const x=newId();ok(id(x),'LOCAL_DISCOVERY_ID');return x;}});
}
module.exports={createLocalDiscoveryHost,knownEffectIds,relatedEffectIds,nativeMatch,fusionMatch,familyOf,LOCAL_ACTIONS};

