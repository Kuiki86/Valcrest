'use strict';
// Private Discovery research workflow on the old native save. No external
// proposal dispatch, developer decisions, grants, or live cast authorization.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog');
const {createExistingSaveBoundary}=require('./existing-save');
const {createSealer}=require('./game');
const copy=x=>structuredClone(x);
const privateCommands=new Set(['create','revise','answer','classify','startResearch','researchComplete','balanceComplete','simulationComplete','review']);
function createLocalDiscovery({game,discovery,authenticate,authorize,readEpoch,resolveEvidence,openIsolated,
 loadCommittedTurn,loadConfirmation,classify}){
 ok([authenticate,authorize,readEpoch,resolveEvidence,openIsolated].every(f=>typeof f==='function')&&
  ['createRegistry','createDiscoveryService','readDiscoveryProjection','projectDiscoveryCommit'].every(k=>typeof discovery?.[k]==='function'),'LOCAL_DISCOVERY_PORTS');
 const boundary=createExistingSaveBoundary(game),registry=discovery.createRegistry(c.snapshot()),spellCatalog=c.spellSnapshot();
 async function open(session,runId){
  const actor=await authenticate(session);ok(id(actor?.actorId),'DISCOVERY_AUTH');
  const e=boundary.open(runId),a=actor.actorId;
  const auth=await authorize(copy(e.base),copy(actor));
  ok(auth?.verified===true&&auth.ownerId===a&&auth.runId===runId,'DISCOVERY_OWNER');
  boundary.check(e);
  const epoch=readEpoch(copy(e.base),a);ok(int(epoch),'DISCOVERY_EPOCH');
  return {actor,e,env:{verified:true,ownerId:a,runId,revision:e.base.persist.revision,epoch,save:copy(e.base)}};
 }
 function current({e,env}){
  boundary.check(e);ok(readEpoch(copy(e.base),env.ownerId)===env.epoch,'DISCOVERY_EPOCH');
 }
 async function execute(session,input){
  const q=copy(input);
  ok(q&&privateCommands.has(q.type)&&id(q.expectedRunId),'LOCAL_DISCOVERY_ACTION_DISABLED');
  const opened=await open(session,q.expectedRunId),{actor,e,env}=opened;
  const a=actor.actorId;
  const service=discovery.createDiscoveryService({
   authenticate:async()=>actor,
   read:async(_actor,discoveryId,requestId)=>{
    current(opened);
    const projection=discovery.readDiscoveryProjection(env,{principalId:a,discoveryId,requestId});
    const evidence=projection.priorReceipt?{}:await resolveEvidence(copy(env),copy(q),copy(projection));
    current(opened);
    // Host evidence cannot overwrite identity, revision, receipt or registry.
    return {...evidence,...projection,registry,spellCatalog,principalId:a,actorId:a,runId:env.runId,
     epoch:env.epoch,saveRevision:env.revision,requireRunBinding:true,adminAuthorized:false};
   },
   commit:async intent=>{
    current(opened);
    ok(intent.principalId===a&&intent.actorId===a&&!intent.entitlement&&!intent.outbox&&!intent.privateBinding,'LOCAL_DISCOVERY_ACTION_DISABLED');
    const sealed=discovery.projectDiscoveryCommit(env,intent,{sealNativeSave:createSealer(()=>{
     const n=openIsolated(copy(e.base));ok(n!==game&&n.S()!==e.live&&same(n.S(),e.base),'LOCAL_DISCOVERY_ISOLATION');return n;
    })});
    ok(sealed.uniqueKey===null&&sealed.save.persist.ledger.at(-1)?.rev===env.revision+1,'LOCAL_DISCOVERY_COMMIT');
    const draft=copy(sealed.save);draft.persist=copy(e.base.persist);
    boundary.commit(e,draft,['discovery'],{kind:'discovery-private',actorId:a,requestId:q.requestId,digest:c.hash(q)});
    return true;
   }});
  const result=await service.execute(session,q);
  if(result.replayed)current(opened);
  return {...result,persistence:result.replayed?'existing-save':'existing-save-scheduled'};
 }
 // DM classification stays a read, not a workflow transition. The existing
 // native ledger must contain the exact committed turn and trusted input.
 async function observe(session,input){
  ok(typeof loadCommittedTurn==='function'&&typeof classify==='function'&&typeof discovery.createCommittedTurnIntake==='function','LOCAL_DM_DISABLED');
  const q=copy(input),opened=await open(session,q?.runId),{actor,e,env}=opened;
  const intake=discovery.createCommittedTurnIntake({authenticate:async()=>actor,classify,
   loadCommittedTurn:async(a,request)=>{
    current(opened);
    const native=e.base.persist.ledger.find(r=>r.id===request.turnId&&r.rev===request.saveRevision);
    ok(native&&request.saveRevision===env.revision,'TURN_NOT_AUTHORITATIVE');
    const v=await loadCommittedTurn(copy(e.base),copy(a),copy(request));
    current(opened);
    ok(v?.ledger?.id===native.id&&v.ledger.rev===native.rev&&v.current?.epoch===env.epoch,'TURN_NOT_AUTHORITATIVE');
    return {...v,registry};
   }});
  return intake.observe(session,q);
 }
 async function confirm(session,confirmationId,runId){
  ok(typeof loadConfirmation==='function'&&typeof discovery.createDiscoveryIntake==='function','LOCAL_DM_DISABLED');
  const opened=await open(session,runId),{actor,e,env}=opened;
  const intake=discovery.createDiscoveryIntake({authenticate:async()=>actor,service:{execute},
   loadConfirmation:async(a,id)=>{
    current(opened);const v=await loadConfirmation(copy(e.base),copy(a),id);current(opened);
    ok(v?.current?.runId===env.runId&&v.current.saveRevision===env.revision&&v.current.epoch===env.epoch,'STALE_OR_FOREIGN_HINT');
    return {...v,registry};
   }});
  return intake(session,confirmationId);
 }
 return Object.freeze({execute,observe,confirm,privateOnly:true});
}
module.exports={createLocalDiscovery};
