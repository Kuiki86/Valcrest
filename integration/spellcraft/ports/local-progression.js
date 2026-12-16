'use strict';
// D03/D05 through the existing native local tx. Reuse the original Discovery
// approval, reserve and projection services. The isolated sealer is validation
// only; the live ledger receives one mutation, and save() owns persistence.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {createNativeProgression}=require('./native');
const {createExistingSaveBoundary}=require('./existing-save');
const {createSealer}=require('./game');
const {inventory}=require('./native-persistent');
const {hash}=require('./catalog');
const copy=x=>structuredClone(x);
function createLocalProgression({game,discovery,authenticate,readEpoch,resolveEvidence,readCoverage,openIsolated}){
 ok([authenticate,readEpoch,resolveEvidence,readCoverage,openIsolated].every(f=>typeof f==='function'),'LOCAL_PROGRESSION_PORTS');
 const boundary=createExistingSaveBoundary(game);
 async function transact(session,input){
  const q=copy(input),actorId=await authenticate(session);
  ok(id(actorId)&&q&&['migrate','release'].includes(q.kind)&&id(q.discoveryId)&&id(q.requestId)&&int(q.expectedRevision),'INVALID_REQUEST');
  const e=boundary.open(q.expectedRunId),runId=e.base.persist.run_id,revision=e.base.persist.revision;
  const epoch=readEpoch(copy(e.base),actorId);ok(int(epoch),'LOCAL_PROGRESSION_EPOCH');
  const key=hash([actorId,q.requestId]),prior=e.base.spellcraft?.portReceipts?.[key];
  if(!prior)ok(q.expectedRevision===revision,'STALE_NATIVE_SAVE');
  const ports={discovery,authenticate:async()=>actorId,
   load:async()=>({verified:true,ownerId:actorId,runId,revision,epoch,save:copy(e.base)}),
   resolveEvidence:async(env,request)=>{
    boundary.check(e);
    const section=e.base.spellcraft,source=q.kind==='release'?section?.masteryReserves?.[q.discoveryId]:section?.experimental?.[q.discoveryId];
    ok(source&&source.ownerId===actorId&&id(source.profileId)&&int(source.discoveryRevision),'UNKNOWN_DISCOVERY');
    const scope={ownerId:actorId,discoveryId:q.discoveryId,profileId:source.profileId,discoveryRevision:source.discoveryRevision};
    const binding={...scope,runId,saveRevision:revision,epoch,requestId:q.requestId};
    const coverage=await readCoverage(copy(e.base),copy(binding));
    ok(coverage?.verified===true&&coverage.complete===true&&same(coverage.binding,binding)&&inventory(e.base,scope).length===0,'MIGRATION_ACTIVE_EFFECTS');
    const evidence=await resolveEvidence(copy(env),copy(request));
    boundary.check(e);ok(readEpoch(copy(e.base),actorId)===epoch,'LOCAL_PROGRESSION_EPOCH');
    return evidence;
   },
   sealNativeSave:createSealer(()=>{
    const n=openIsolated(copy(e.base));
    ok(n!==game&&n.S()!==e.live&&same(n.S(),e.base),'LOCAL_PROGRESSION_ISOLATION');
    return n;
   }),
   // Adapter for the original service's commit callback; this is explicitly
   // NOT a server or disk CAS. It synchronously seals the existing live tx.
   compareAndSwap:async change=>{
    boundary.check(e);
    ok(change.principalId===actorId&&change.ownerId===actorId&&change.runId===runId&&change.epoch===epoch&&
     readEpoch(copy(e.base),actorId)===epoch&&change.expectedRevision===revision&&change.revision===revision+1&&
     change.uniqueKey===null&&change.save?.persist?.run_id===runId&&change.save.persist.revision===change.revision&&
     change.save.persist.ledger.at(-1)?.rev===change.revision,'LOCAL_PROGRESSION_COMMIT');
    const draft=copy(change.save);draft.persist=copy(e.base.persist);
    boundary.commit(e,draft,['spellcraft','discovery'],{kind:'mastery-'+q.kind,actorId,requestId:q.requestId,digest:hash(q)});
    return true;
   }};
  const result=await createNativeProgression(ports).transact(session,q);
  if(result.replayed)boundary.check(e);
  return {...result,persistence:result.replayed?'existing-save':'existing-save-scheduled'};
 }
 return Object.freeze({transact});
}
module.exports={createLocalProgression};
