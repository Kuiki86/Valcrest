'use strict';
// A separate local repair path: a provably stale reservation can be explicitly
// aborted without re-authorizing its invalid research assignment or awarding XP.
// No automatic loss on reload; an owner must confirm the displayed settlement.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {localEpoch}=require('../../../data/spellcraft-native-primitives.js');
const {createExistingSaveBoundary}=require('./existing-save');
const {createNativeWorkshopImpact}=require('./native-workshop-impact');
const {planReservation}=require('./research-reservations');
const c=require('./catalog'),copy=structuredClone;
function createStaleReservationRecovery({game,discovery,openIsolated,ownerId,runId,slot,readStudyState}){
 const study=typeof readStudyState==='function';
 ok(id(ownerId)&&id(runId)&&[1,2,3].includes(slot)&&typeof discovery?.readDiscoveryProjection==='function','STALE_RESEARCH_CONTEXT');
 const boundary=createExistingSaveBoundary(game);
 function open(revision){
  const e=boundary.open(runId,revision);
  ok(e.slot===slot&&(e.base.discovery===undefined&&study||e.base.discovery?.ownerId===ownerId&&e.base.discovery.runId===runId),'STALE_RESEARCH_CONTEXT');
  return e;
 }
 function status(base,t){
  ok(t?.verified===true&&t.actorId===ownerId&&t.runId===runId&&id(t.attemptId)&&id(t.discoveryId)&&
   int(t.epoch)&&int(t.discoveryRevision)&&t.status==='open'&&t.resourceReservation?.status==='reserved','STALE_RESEARCH_RESERVATION');
  const epoch=localEpoch(base,ownerId),env={verified:true,ownerId,runId,epoch,revision:base.persist.revision,save:copy(base)};
  const state=study&&t.discoveryId.startsWith('study.')?readStudyState(env,t.discoveryId):discovery.readDiscoveryProjection(env,{principalId:ownerId,discoveryId:t.discoveryId,requestId:'stale-research-read'}).state;
  ok(state?.ownerId===ownerId&&state.revision>=t.discoveryRevision&&epoch>=t.epoch,'STALE_RESEARCH_CONTEXT');
  // Do not infer staleness from a missing mentor, temporary unavailability,
  // or the limited three-reference installation's research-catalog stamp.
  return t.epoch<epoch?'revocation-epoch':t.catalogRevision!==c.revision?'catalog-changed':
   state.revision>t.discoveryRevision?'discovery-revised':state.stage!=='researching'?'research-ended':null;
 }
 function project(base,t,requestId){
  const reason=status(base,t);if(!reason)return null;
  const order={...copy(t),requestId,expectedSaveRevision:base.persist.revision};
  const rule={verified:true,kind:'abort',actorId:ownerId,runId,requestId,taskId:t.taskId,expectedSaveRevision:base.persist.revision,mana:0,materials:{},xp:0};
  const p=planReservation(base,order,'abort',rule);
  ok(p?.record?.status==='settled','STALE_RESEARCH_RESERVATION');
  return {reason,order,rule:{...rule,releaseMaterials:p.releaseMaterials},record:p.record};
 }
 function list(){
  const e=open(),rows=[];
  for(const [key,t] of Object.entries(e.base.spellcraft?.workshop?.attempts??{})){
   if(t.status!=='open'||!t.resourceReservation)continue;
   ok(key===t.attemptId,'STALE_RESEARCH_RESERVATION');
   const p=project(e.base,t,'stale-research-preview');
   if(p)rows.push({attemptId:key,taskId:t.taskId,reason:p.reason,settlement:copy(p.record.settlement)});
  }
  return c.freeze({runId,saveRevision:e.base.persist.revision,rows});
 }
 function abort(input){
  const q=copy(input);
  ok(q&&Object.keys(q).sort().join(',')==='attemptId,expectedRunId,expectedSaveRevision,requestId'&&
   q.expectedRunId===runId&&id(q.requestId)&&id(q.attemptId)&&int(q.expectedSaveRevision),'STALE_RESEARCH_REQUEST');
  const e=open(),w=copy(e.base.spellcraft?.workshop),k=c.hash([ownerId,q.requestId]),prior=w?.receipts?.[k];
  if(prior){
   ok(prior.kind==='stale-abort'&&prior.actorId===ownerId&&prior.runId===runId&&same(prior.request,q)&&
    prior.revision===q.expectedSaveRevision+1&&prior.revision<=e.base.persist.revision,'WORKSHOP_REQUEST_REUSED');
   return {...copy(prior.receipt),replayed:true};
  }
  ok(e.base.persist.revision===q.expectedSaveRevision,'STALE_NATIVE_SAVE');
  const t=w?.attempts?.[q.attemptId];ok(t?.attemptId===q.attemptId,'STALE_RESEARCH_RESERVATION');
  const p=project(e.base,t,q.requestId);ok(p,'RESEARCH_RESERVATION_NOT_STALE');
  const result=createNativeWorkshopImpact({openIsolated,readRule:()=>p.rule})(e.base,p.order,'abort');
  boundary.check(e);
  const draft=copy(e.base);draft.hero=copy(result.hero);draft.inv=copy(result.inv);
  t.status='aborted';t.resourceReservation=copy(p.record);
  const receipt={attemptId:t.attemptId,status:'aborted',reason:p.reason,settlement:copy(p.record.settlement),saveRevision:q.expectedSaveRevision+1};
  w.receipts[k]={kind:'stale-abort',actorId:ownerId,runId,request:q,revision:receipt.saveRevision,receipt:copy(receipt),impact:{settlement:copy(p.record.settlement)}};
  draft.spellcraft.workshop=w;ok(int(draft.spellcraft.revision+1),'WORKSHOP_SAVE_SHAPE');draft.spellcraft.revision++;
  boundary.commit(e,draft,['spellcraft','hero','inv'],{kind:'workshop-stale-abort',actorId:ownerId,requestId:q.requestId,digest:c.hash([p.order,p.reason,p.record])});
  return {...receipt,replayed:false};
 }
 return Object.freeze({list,abort});
}
module.exports={createStaleReservationRecovery};
