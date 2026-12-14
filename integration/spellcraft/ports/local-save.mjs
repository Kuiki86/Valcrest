// Decision 51: local, world-only checkpoint transport for the existing native
// ledger. No server authentication, cross-device CAS or second save store.
// The active/adopt/authorize callbacks belong to the trusted native host.
const fail=(condition,code)=>{if(!condition)throw Error(code);};
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,60}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const slotKey=slot=>slot===1?'valcrest-save':'valcrest-save-'+slot;
const slotValid=slot=>[1,2,3].includes(slot);
const receiptRows=save=>save.spellcraft?.portReceipts??{};
const fields=(x,excluded)=>Object.fromEntries(Object.entries(x).filter(([k])=>!excluded.includes(k)));
// Epoch is reconstructed from the existing retained D04 receipts. No new
// storage key/clock; old unbound receipts or gaps require explicit migration.
// Never prune these receipts until a verified monotonic archive exists.
export function localEpoch(save,ownerId){
 const byEpoch=new Map();
 for(const r of Object.values(receiptRows(save))){
  if(r.kind!=='revoke')continue;
  const b=r.revocationBinding;
  fail(r.runId===save.persist.run_id&&rev(r.requestEpoch)&&rev(r.requestEpoch+1)&&
   rev(r.revision)&&r.revision<=save.persist.revision&&b?.ownerId===ownerId&&id(b.discoveryId)&&
   id(b.profileId)&&id(b.decisionId)&&rev(b.discoveryRevision)&&!byEpoch.has(r.requestEpoch+1),'LOCAL_EPOCH_HISTORY');
  byEpoch.set(r.requestEpoch+1,r);
 }
 const epoch=byEpoch.size;
 fail([...byEpoch.keys()].every(k=>k>=1&&k<=epoch),'LOCAL_EPOCH_HISTORY');
 for(const [discoveryId,e] of Object.entries(save.spellcraft?.experimental??{})){
  if(!e.revocation)continue;
  const m=e.revocation,r=byEpoch.get(m.epoch),b=r?.revocationBinding;
  fail(e.ownerId===ownerId&&b?.discoveryId===discoveryId&&b.profileId===e.profileId&&
   b.discoveryRevision===e.discoveryRevision&&b.decisionId===m.decisionId&&b.reason===m.reason&&
   r.critical===m.critical&&r.paused===m.paused,'LOCAL_EPOCH_MARKER');
 }
 return epoch;
}
function scopeSave(save,ownerId,validateSave){
 fail(validateSave(copy(save))===true&&id(save.persist?.run_id)&&rev(save.persist.revision)&&
  Array.isArray(save.persist.ledger)&&!save.persistPending&&!save.combat&&!save.suspendedCombat,'LOCAL_NATIVE_SAVE');
 if(save.discovery!==undefined)fail(save.discovery?.ownerId===ownerId&&save.discovery.runId===save.persist.run_id,'LOCAL_OWNER');
 for(const rows of [save.spellcraft?.experimental,save.spellcraft?.masteryReserves]){
  for(const entry of Object.values(rows??{}))fail(entry.ownerId===ownerId,'LOCAL_OWNER');
 }
 return localEpoch(save,ownerId);
}
function ledgerStep(base,next){
 const a=base.persist,b=next.persist,row=b.ledger.at(-1);
 return a.ledger.length<=200&&b.ledger.length<=200&&
  same(fields(a,['revision','ledger']),fields(b,['revision','ledger']))&&
  row?.rev===b.revision&&typeof row.id==='string'&&row.id.length>0&&typeof row.d==='string'&&row.d.length>0&&
  row.r===true&&Number.isFinite(row.t)&&!a.ledger.some(v=>v.id===row.id)&&
  same(b.ledger,[...a.ledger,row].slice(-200));
}
function retained(base,next){
 const old=receiptRows(base),after=receiptRows(next);
 if(!Object.entries(old).every(([k,r])=>Object.hasOwn(after,k)&&same(after[k],r)))return false;
 const a=base.discovery?.receipts??[],b=next.discovery?.receipts??[];
 return Array.isArray(a)&&Array.isArray(b)&&b.length>=a.length&&a.every((r,i)=>same(b[i],r));
}
export function createLocalSavePorts({storage,locks,active,adopt,validateSave,authorizeMutation}){
 fail(storage&&['getItem','setItem'].every(k=>typeof storage[k]==='function')&&
  locks&&typeof locks.request==='function'&&[active,adopt,validateSave,authorizeMutation].every(f=>typeof f==='function'),
  'LOCAL_SAVE_PORTS');
 const session=Object.freeze({});
 function current(){
  const s=active();
  fail(s?.ready===true&&slotValid(s.slot)&&id(s.ownerId)&&s.save,'LOCAL_SAVE_CONTEXT');
  const key=slotKey(s.slot),raw=storage.getItem(key);
  fail(typeof raw==='string'&&raw===JSON.stringify(s.save),'LOCAL_CHECKPOINT_STALE');
  const save=JSON.parse(raw),epoch=scopeSave(save,s.ownerId,validateSave);
  return {verified:true,ownerId:s.ownerId,runId:save.persist.run_id,revision:save.persist.revision,epoch,slot:s.slot,save};
 }
 async function authenticate(token){
  if(token!==session)return null;
  const e=current();
  // verified denotes a host-local binding only, never remote authentication.
  return {verified:true,principalId:e.ownerId,ownerId:e.ownerId};
 }
 async function load(ownerId,runId){
  const e=current();
  fail(e.ownerId===ownerId&&e.runId===runId,'LOCAL_SAVE_SCOPE');
  return e;
 }
 function permitted(e,x){
  if(!x||x.ownerId!==e.ownerId||x.principalId!==e.ownerId||x.runId!==e.runId||
   x.expectedRevision!==e.revision||x.epoch!==e.epoch||x.revision!==e.revision+1||
   !rev(x.revision)||!rev(x.nextEpoch)||x.nextEpoch<e.epoch||x.nextEpoch>e.epoch+1||x.uniqueKey!==null||
   x.save?.persist?.run_id!==e.runId||x.save.persist.revision!==x.revision)return false;
  const next=copy(x.save);
  if(scopeSave(next,e.ownerId,validateSave)!==x.nextEpoch||!ledgerStep(e.save,next)||!retained(e.save,next)||
   !same(fields(e.save,['persist','spellcraft','discovery']),fields(next,['persist','spellcraft','discovery']))||
   !same(e.save.discovery?.proposals??[],next.discovery?.proposals??[]))return false;
  return authorizeMutation(copy({slot:e.slot,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,nextEpoch:x.nextEpoch,
   expectedRevision:e.revision,revision:x.revision,base:e.save,save:next}))===true;
 }
 async function authorizeWrite(x){
  const e=current();
  return {...Object.fromEntries(['principalId','ownerId','runId','epoch','nextEpoch','expectedRevision','revision'].map(k=>[k,x[k]])),
   verified:true,allowed:permitted(e,x)};
 }
 async function compareAndSwap(x,base){
  if(!base||!slotValid(base.slot)||base.ownerId!==x.ownerId||base.runId!==x.runId)return false;
  const key=slotKey(base.slot);
  // Same origin lock name as the existing native flush(). No lockless fallback
  // for these new transactions; ordinary legacy saves are not changed.
  return locks.request('valcrest-save:'+key,{mode:'exclusive'},()=>{
   let e;
   try{e=current();}catch(err){
    if(['LOCAL_SAVE_CONTEXT','LOCAL_CHECKPOINT_STALE','LOCAL_SAVE_SCOPE'].includes(err.message))return false;
    throw err;
   }
   if(e.slot!==base.slot||e.ownerId!==base.ownerId||e.runId!==base.runId||e.epoch!==base.epoch||
    e.revision!==base.revision||!same(e.save,base.save)||!permitted(e,x))return false;
   const before=JSON.stringify(e.save),raw=JSON.stringify(x.save);
   // No await between the last check and the synchronous localStorage write.
   if(storage.getItem(key)!==before)return false;
   try{storage.setItem(key,raw);}catch(err){
    if(storage.getItem(key)===before)return false;
    throw Error('LOCAL_COMMIT_UNCONFIRMED');
   }
   fail(storage.getItem(key)===raw,'LOCAL_COMMIT_UNCONFIRMED');
   // Host must adopt the sealed checkpoint and update its existing save
   // baseline synchronously. A failed adoption is NOT a failed durable write.
   try{adopt({slot:e.slot,key,save:JSON.parse(raw),raw});}catch(err){throw Error('LOCAL_COMMIT_UNCONFIRMED');}
   const after=current();
   fail(after.slot===e.slot&&after.runId===e.runId&&after.revision===x.revision&&after.epoch===x.nextEpoch&&
    same(after.save,x.save),'LOCAL_COMMIT_UNCONFIRMED');
   return true;
  });
 }
 return Object.freeze({session,authenticate,load,authorizeWrite,compareAndSwap,validateSave});
}
