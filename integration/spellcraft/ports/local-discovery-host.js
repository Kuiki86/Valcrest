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
const {nativeName}=require('./native-research-access');
const {localEpoch}=require('../../../data/spellcraft-native-primitives.js');
const copy=x=>structuredClone(x);
// The commands this local host supports. Later stages need host proofs
// (balance, simulation, review) that do not exist locally; they stay closed.
const LOCAL_ACTIONS=Object.freeze(['revise','answer','classify','startResearch']);
// Spells the hero knows: learned cores/fusions and spells with mastery.
function knownEffectIds(s){
 const p=s.spellcraft?.progress??{};
 const ids=[...(s.hero?.cores??[]),...(s.spellcraft?.learnedFusions??[]),...(s.spells??[]).map(x=>x?.core),
  ...Object.keys(p.coreMastery??{}),...Object.keys(p.fusionMastery??{})];
 return [...new Set(ids.filter(id))].sort();
}
// Bare operation match: the building blocks chosen in the discovery draft.
const bare=o=>{const {parameterProfileId,...rest}=o;return JSON.stringify(Object.entries(rest).sort());};
function relatedEffectIds(state,s){
 const d=state.draft,ops=new Set((d.profile?.operations??[]).map(bare)),known=new Set(knownEffectIds(s));
 const fromOps=c.spellSnapshot().entries.filter(e=>known.has(e.id)&&e.draft?.profile?.operations.some(o=>ops.has(bare(o)))).map(e=>e.id);
 return [...new Set([...fromOps,...(d.sourceAbilityId?[d.sourceAbilityId]:[]),...(d.coreRoles??[])])].filter(id).sort();
}
function createLocalDiscoveryHost({game,discovery,workshop,openLedgerSandbox,newId,ownerId='hero'}){
 ok(game&&typeof openLedgerSandbox==='function'&&typeof newId==='function'&&
  ['questions','buildDiscoveryScreen','createRegistry','readDiscoveryProjection'].every(k=>typeof discovery?.[k]==='function')&&
  typeof workshop?.discoveryStartEvidence==='function'&&typeof workshop.discoveryPlan==='function','LOCAL_DISCOVERY_HOST_PORTS');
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
 const visibleSchools=s=>c.snapshot().schools.filter(x=>typeof x.name==='string'&&x.name.trim()&&x.mentorIds.some(k=>seenMentor(s,k)));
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
  const s=live(),env=envelope(s),records=s.discovery?.records??[];
  const context={verified:true,ownerId,runId,saveRevision:s.persist.revision,epoch:env.epoch,catalogRevision:c.revision,hostReady:true,canCreate:true};
  const wrap=(d,x)=>({verified:true,ownerId,discoveryId:d.id,discoveryRevision:d.revision,catalogRevision:d.catalogRevision,epoch:env.epoch,saveRevision:env.revision,...x});
  const current=records.filter(d=>d.ownerId===ownerId&&d.catalogRevision===c.revision);
  const researchPlans=[];
  for(const d of current.filter(d=>d.stage==='researching'&&d.researchAssignment)){
   try{researchPlans.push(wrap(d,{plan:workshop.discoveryPlan(copy(env),copy(d))}));}catch(_){/* stale or foreign plan: not shown */}
  }
  return discovery.buildDiscoveryScreen({context,registry,discoveries:copy(records),visibleSchools:visibleSchools(s).map(x=>({id:x.id,name:x.name,kind:x.kind})),
   visibleMentors:visibleMentors(s),researchPlans,actionGrants:current.map(d=>wrap(d,{actions:[...LOCAL_ACTIONS]})),
   questionOptions:current.filter(d=>['candidate','classified','researching'].includes(d.stage)).map(d=>options(env,d))});
 }
 async function execute(command){
  const q=copy(command);
  ok(q&&(q.type==='create'||LOCAL_ACTIONS.includes(q.type)),'LOCAL_DISCOVERY_ACTION_DISABLED');
  return local.execute(token,q);
 }
 return Object.freeze({enabled:true,researchMode:'native',readScreen,execute,newId:()=>{const x=newId();ok(id(x),'LOCAL_DISCOVERY_ID');return x;}});
}
module.exports={createLocalDiscoveryHost,knownEffectIds,relatedEffectIds,LOCAL_ACTIONS};
