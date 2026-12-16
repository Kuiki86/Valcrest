'use strict';
// T1: shared authenticated save boundary. The backend remains the sole writer.
// No client may provide the authoritative envelope, permissions or receipt.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const copy=structuredClone;
function createCommitBoundary({authenticate,load,authorizeWrite,compareAndSwap,validateSave}){
 ok([authenticate,load,authorizeWrite,compareAndSwap,validateSave].every(f=>typeof f==='function'),'NATIVE_TRANSACTION_PORTS');
 async function read(actor,runId){
  ok(actor?.verified===true&&id(actor.principalId)&&id(actor.ownerId)&&actor.principalId===actor.ownerId&&typeof runId==='string'&&runId.length>0&&runId.length<=128,'NATIVE_AUTH');
  const e=copy(await load(actor.ownerId,runId));
  ok(e?.verified===true&&e.ownerId===actor.ownerId&&e.runId===runId&&int(e.revision)&&int(e.epoch)&&
   e.save?.persist?.run_id===runId&&e.save.persist.revision===e.revision&&validateSave(e.save)===true,'NATIVE_SAVE_BINDING');
  return e;
 }
 async function open(session,runId){
  const actor=copy(await authenticate(session));
  ok(actor?.verified===true&&id(actor.principalId)&&id(actor.ownerId)&&actor.principalId===actor.ownerId,'NATIVE_AUTH');
  return {actor,envelope:await read(actor,runId)};
 }
 async function commit(actor,base,change){
  const e=copy(base),x=copy(change);
  ok(actor?.verified===true&&id(actor.principalId)&&actor.principalId===actor.ownerId&&e.verified===true&&e.ownerId===actor.ownerId&&
   typeof e.runId==='string'&&e.runId.length>0&&e.runId.length<=128&&int(e.revision)&&int(e.epoch)&&
   e.save?.persist?.run_id===e.runId&&e.save.persist.revision===e.revision&&x.ownerId===actor.ownerId&&x.principalId===actor.principalId&&
   x.runId===e.runId&&x.epoch===e.epoch&&x.expectedRevision===e.revision&&int(e.revision+1)&&x.revision===e.revision+1&&
   int(x.nextEpoch,e.epoch,e.epoch+1)&&x.save?.persist?.run_id===e.runId&&x.save.persist.revision===x.revision&&
   validateSave(e.save)===true&&validateSave(x.save)===true&&
   x.save.persist.ledger?.at(-1)?.rev===x.revision&&typeof x.save.persist.ledger.at(-1).id==='string'&&
   (x.uniqueKey===null||typeof x.uniqueKey==='string'&&x.uniqueKey.length>0),'NATIVE_COMMIT_SCOPE');
  // Reject a stale or fabricated base before requesting write authorization.
  const current=await read(actor,e.runId);
  if(current.revision!==e.revision||current.epoch!==e.epoch||!same(current.save,e.save))return false;
  const permission=await authorizeWrite(copy({principalId:actor.principalId,ownerId:actor.ownerId,runId:e.runId,epoch:e.epoch,
   nextEpoch:x.nextEpoch,expectedRevision:e.revision,revision:x.revision,uniqueKey:x.uniqueKey,save:x.save}));
  ok(permission?.verified===true&&permission.allowed===true&&['principalId','ownerId','runId','epoch','nextEpoch','expectedRevision','revision'].every(k=>permission[k]===x[k]),'NATIVE_WRITE_DENIED');
  // The actual CAS MUST independently recheck permissions and bind nextEpoch
  // atomically with the save and unique key. No retry on uncertain response.
  // Optional second argument is the exact read envelope, for the local slot lock.
  // Existing server ports may ignore it; their original independent CAS remains required.
  if(await compareAndSwap(copy(x),copy(e))!==true)return false;
  const after=await read(actor,e.runId);
  // A concurrent newer commit is not proof of failure; require caller reload
  // the exact persisted request receipt rather than retry the mutation blindly.
  ok(after.revision===x.revision&&after.epoch===x.nextEpoch&&same(after.save,x.save),'NATIVE_COMMIT_UNCONFIRMED');
  return true;
 }
 return Object.freeze({open,read,commit});
}
module.exports={createCommitBoundary};
