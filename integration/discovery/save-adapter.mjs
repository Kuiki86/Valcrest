import {transition} from './outbox.mjs';
import {stages,validateDraft} from './discovery.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(x,c)=>{if(!x)throw Error(c);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const active=new Set(['queued','sending','reconcile','sent']);
function validateEnvelope(e){
 check(e?.verified===true&&id(e.ownerId)&&id(e.runId)&&rev(e.revision)&&rev(e.epoch)&&e.save&&e.save.persist?.run_id===e.runId&&e.save.persist?.revision===e.revision,'NATIVE_SAVE_BINDING');
}
function extension(e){
 validateEnvelope(e);
 const x=e.save.discovery;
 if(x===undefined)return {schemaVersion:1,ownerId:e.ownerId,runId:e.runId,records:[],receipts:[],proposals:[]};
 check(x?.schemaVersion===1&&x.ownerId===e.ownerId&&x.runId===e.runId&&Array.isArray(x.records)&&Array.isArray(x.receipts)&&Array.isArray(x.proposals),'DISCOVERY_SAVE_SCHEMA');
 const records=new Set(),receipts=new Set(),keys=new Set();
 for(const s of x.records){
  check(s?.schemaVersion===1&&s.ownerId===e.ownerId&&id(s.id)&&rev(s.revision)&&id(s.catalogRevision)&&stages.includes(s.stage)&&!records.has(s.id),'DISCOVERY_RECORD');
  validateDraft(s.draft);records.add(s.id);
 }
 for(const r of x.receipts){
  const k=JSON.stringify([r?.principalId,r?.requestId]);
  check(r?.ownerId===e.ownerId&&r.runId===e.runId&&id(r.principalId)&&id(r.requestId)&&records.has(r.discoveryId)&&rev(r.saveRevision)&&r.saveRevision<=e.revision&&typeof r.signature==='string'&&!receipts.has(k),'DISCOVERY_RECEIPT');
  receipts.add(k);
 }
 for(const row of x.proposals){
  const b=row?.binding,o=row?.outbox,p=o?.proposal;
  check(b?.ownerId===e.ownerId&&records.has(b.discoveryId)&&rev(b.discoveryRevision)&&id(b.catalogRevision)&&id(b.publicId)&&id(b.idempotencyKey)&&!keys.has(b.idempotencyKey)&&p?.idempotencyKey===b.idempotencyKey&&p.repository==='Kuiki86/Valcrest'&&p.payload?.publicId===b.publicId&&p.category===b.category&&o.version===1&&rev(o.revision)&&['queued','sending','reconcile','sent','failed','cancelled'].includes(o.status),'DISCOVERY_OUTBOX');
  keys.add(b.idempotencyKey);
 }
 return copy(x);
}
function experiment(save,key){const x=save.spellcraft?.experimental;return x&&Object.hasOwn(x,key)?x[key]:null;}
export function readDiscoveryProjection(envelope,{principalId,discoveryId,requestId}){
 check([principalId,discoveryId,requestId].every(id),'READ_KEYS');
 const x=extension(envelope),state=x.records.find(s=>s.id===discoveryId)??null;
 const rows=x.proposals.filter(p=>p.binding.discoveryId===discoveryId&&p.binding.discoveryRevision===state?.revision);
 const pending=rows.find(p=>active.has(p.outbox.status));
 return {state,priorReceipt:x.receipts.find(r=>r.principalId===principalId&&r.requestId===requestId)??null,pendingProposal:!!pending,privateBinding:pending?.binding??null,outbox:pending?.outbox??null,entitlementExists:!!experiment(envelope.save,discoveryId)};
}
// Projects changes into the EXISTING save. The host owns authentication,
// authoritative save CAS, global deduplication index and Spellcraft grant.
function seal(envelope,save,x,sealNativeSave,event){
 check(typeof sealNativeSave==='function'&&rev(envelope.revision+1),'NATIVE_LEDGER_REQUIRED');
 const expectedExtension=copy(x);
 save.discovery=x;
 // Existing persistence engine advances its own revision/ledger; never just
 // overwrite persist.revision in production. Sealing must be pure on this copy.
 const next=sealNativeSave(save,{expectedRevision:envelope.revision,revision:envelope.revision+1,runId:envelope.runId,event});
 check(next?.persist?.run_id===envelope.runId&&next.persist.revision===envelope.revision+1&&same(next.discovery,expectedExtension),'NATIVE_LEDGER_RESULT');
 return next;
}
export function projectDiscoveryCommit(envelope,intent,{installEntitlement,sealNativeSave}={}){
 const x=extension(envelope),s=intent?.state,r=intent?.receipt;
 check(intent?.actorId===envelope.ownerId&&intent.runId===envelope.runId&&id(intent.principalId)&&intent.epoch===envelope.epoch&&intent.expectedRevision===envelope.revision&&intent.revision===envelope.revision+1,'STALE_NATIVE_SAVE');
 check(s?.schemaVersion===1&&s.ownerId===envelope.ownerId&&id(s.id)&&id(s.catalogRevision)&&rev(s.revision)&&stages.includes(s.stage),'INVALID_DISCOVERY_STATE');
 validateDraft(s.draft);
 check(r?.principalId===intent.principalId&&r.ownerId===s.ownerId&&r.runId===envelope.runId&&id(r.requestId)&&r.discoveryId===s.id&&r.discoveryRevision===s.revision&&r.stage===s.stage&&r.saveRevision===intent.revision&&typeof r.signature==='string','INVALID_RECEIPT');
 check(!x.receipts.some(old=>old.principalId===r.principalId&&old.requestId===r.requestId),'RECEIPT_EXISTS');
 const i=x.records.findIndex(old=>old.id===s.id),old=x.records[i];
 check(old?s.revision>=old.revision&&s.revision<=old.revision+1:s.stage==='candidate'&&s.revision===0,'CONTENT_REVISION');
 if(old&&s.revision===old.revision)check(same(s.draft,old.draft)&&s.catalogRevision===old.catalogRevision,'CONTENT_WITHOUT_REVISION');
 if(old&&s.revision!==old.revision){
  const pending=x.proposals.find(p=>p.binding.discoveryId===s.id&&p.binding.discoveryRevision===old.revision&&active.has(p.outbox.status));
  check(!pending||old.stage==='submitted'&&old.innovationDecision?.action==='accept-development'&&s.stage==='candidate'&&s.innovationHistory?.at(-1)?.submission?.idempotencyKey===pending.binding.idempotencyKey||old.stage==='approved'&&s.stage==='integrated','PENDING_PROPOSAL_REVISION');
  check(!experiment(envelope.save,s.id)||s.stage==='integrated','EXPERIMENT_REVOCATION_REQUIRED');
 }
 if(i<0)x.records.push(copy(s));else x.records[i]=copy(s);
 let uniqueKey=null;
 if(intent.outbox||intent.privateBinding){
  const o=intent.outbox,b=intent.privateBinding;
  check(b?.ownerId===s.ownerId&&b.discoveryId===s.id&&b.discoveryRevision===s.revision&&b.catalogRevision===s.catalogRevision&&id(b.publicId)&&id(b.idempotencyKey)&&o?.version===1&&o.status==='queued'&&o.revision===0&&o.proposal?.repository==='Kuiki86/Valcrest'&&o.proposal?.idempotencyKey===b.idempotencyKey&&o.proposal.payload?.publicId===b.publicId&&o.proposal.category===b.category,'OUTBOX_BINDING');
  check(!x.proposals.some(p=>p.binding.idempotencyKey===b.idempotencyKey||p.binding.discoveryId===s.id&&p.binding.discoveryRevision===s.revision&&active.has(p.outbox.status)),'OUTBOX_DUPLICATE');
  x.proposals.push(copy({binding:b,outbox:o}));uniqueKey=b.idempotencyKey;
 }
 let save=copy(envelope.save);
 if(intent.entitlement){
  const g=intent.entitlement;
  check(g.ownerId===s.ownerId&&g.discoveryId===s.id&&g.discoveryRevision===s.revision&&g.catalogRevision===s.catalogRevision&&id(g.profileId)&&!experiment(save,s.id)&&typeof installEntitlement==='function','GRANT_UNAVAILABLE');
  // Same native Spellcraft entry; no Discovery entitlement store.
  save=installEntitlement(save,copy(g));
  const entry=experiment(save,s.id);
  check(entry?.ownerId===s.ownerId&&entry.profileId===g.profileId&&entry.discoveryRevision===s.revision&&Number.isSafeInteger(entry.rank)&&entry.rank>=1&&!entry.revocation,'GRANT_NOT_INSTALLED');
 }
 check(save?.persist?.run_id===envelope.runId&&save.persist.revision===envelope.revision,'GRANT_SAVE_BINDING');
 x.receipts.push(copy(r));
 return {save:seal(envelope,save,x,sealNativeSave,{kind:'discovery',requestId:r.requestId,discoveryId:s.id}),uniqueKey};
}
function outboxRow(e,key){
 const x=extension(e),i=x.proposals.findIndex(p=>p.binding.idempotencyKey===key);
 return {x,i,row:x.proposals[i]};
}
export function readOutboxProjection(envelope,key){
 check(id(key),'OUTBOX_KEY');return outboxRow(envelope,key).row?.outbox??null;
}
export function projectOutboxCommit(envelope,key,expectedRevision,next,{sealNativeSave}={}){
 check(id(key),'OUTBOX_KEY');const {x,i,row}=outboxRow(envelope,key);
 check(row&&row.outbox.revision===expectedRevision,'OUTBOX_CONFLICT');
 const old=row.outbox;
 let req;
 if(old.status==='queued'&&next?.status==='sending')req={type:'claim',leaseId:next.leaseId};
 else if(old.status==='sending'){
  const outcomes={sent:'created',queued:'definitely-not-created',reconcile:'ambiguous',failed:'permanent-failure'};
  check(Object.hasOwn(outcomes,next?.status),'OUTBOX_TRANSITION');
  req={type:'result',leaseId:old.leaseId,outcome:outcomes[next.status],issueNumber:next.issueNumber};
 }else throw Error('OUTBOX_TRANSITION');
 const derived=transition(old,{...req,expectedRevision});
 check(same(derived,next),'OUTBOX_MUTATION');
 x.proposals[i].outbox=derived;const save=copy(envelope.save);
 return {save:seal(envelope,save,x,sealNativeSave,{kind:'discovery-outbox',key,status:derived.status,outboxRevision:derived.revision}),uniqueKey:null};
}
// Backend ports MUST be server-owned. A browser save or unverified Firestore
// client document cannot supply verified=true. CAS compares run, epoch, revision
// and principal rights, and reserves uniqueKey globally in the same transaction.
// Administrative/worker reconciliation is separately authorized by the host.
// A missing search result is NOT proof that a remote issue was never created.
export function projectOutboxResolution(envelope,key,request,{sealNativeSave}={}){
 check(id(key),'OUTBOX_KEY');
 const {x,i,row}=outboxRow(envelope,key);
 check(row&&request?.verified===true&&request.ownerId===envelope.ownerId&&request.runId===envelope.runId&&request.epoch===envelope.epoch&&request.idempotencyKey===key&&request.expectedRevision===row.outbox.revision,'OUTBOX_RESOLUTION_BINDING');
 check(['cancel','lease-expired','reconcile'].includes(request.type),'OUTBOX_RESOLUTION_TYPE');
 if(request.type==='reconcile'){
  if(request.issueNumber!=null)check(request.markerVerified===true&&request.marker==='<!-- valcrest-discovery:'+key+' -->','ISSUE_MARKER_UNVERIFIED');
  else check(request.definitelyAbsent===true&&request.authoritativeAbsenceVerified===true,'ABSENCE_UNVERIFIED');
 }
 if(request.type==='lease-expired')check(request.leaseExpiredVerified===true,'LEASE_NOT_EXPIRED');
 const next=transition(row.outbox,request);
 x.proposals[i].outbox=next;
 return {save:seal(envelope,copy(envelope.save),x,sealNativeSave,{kind:'discovery-outbox-resolution',key,status:next.status,outboxRevision:next.revision}),uniqueKey:null};
}
// Backend lookup uses a unique, transactional index from public dedupe key to
// owner+run; it does not duplicate the outbox or player state.
export function createNativeOutboxPorts({locateOutbox,load,compareAndSwap,sealNativeSave,authorizeWorker,authorizePublic}){
 check([locateOutbox,load,compareAndSwap,sealNativeSave,authorizeWorker,authorizePublic].every(f=>typeof f==='function'),'OUTBOX_BACKEND_PORTS');
 async function lookup(key){
  check(id(key),'OUTBOX_KEY');
  const loc=await locateOutbox(key);
  if(!loc)return null;
  check(loc.verified===true&&loc.key===key&&id(loc.ownerId)&&id(loc.runId),'OUTBOX_INDEX');
  const e=await load(loc.ownerId,loc.runId);validateEnvelope(e);
  check(e.ownerId===loc.ownerId&&e.runId===loc.runId,'OUTBOX_INDEX_MISMATCH');
  const {row}=outboxRow(e,key);check(row,'OUTBOX_INDEX_MISSING_ROW');
  return {e,row};
 }
 async function read(key){const v=await lookup(key);return v?.row.outbox??null;}
 async function commit(key,expectedRevision,next){
  const v=await lookup(key);if(!v||v.row.outbox.revision!==expectedRevision)return false;
  const {e,row}=v;
  const permission=await authorizeWorker({key,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,old:copy(row.outbox),next:copy(next)});
  if(permission?.verified!==true||!id(permission.principalId))return false;
  const p=projectOutboxCommit(e,key,expectedRevision,next,{sealNativeSave});
  return await compareAndSwap({principalId:permission.principalId,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,expectedRevision:e.revision,revision:e.revision+1,save:p.save,uniqueKey:null})===true;
 }
 async function authorize({key,leaseId,row}){
  const v=await lookup(key);if(!v)return {approved:false};
  const {e,row:stored}=v,b=stored.binding;
  if(stored.outbox.status!=='sending'||stored.outbox.leaseId!==leaseId||!same(stored.outbox,row))return {approved:false};
  const state=readDiscoveryProjection(e,{principalId:e.ownerId,discoveryId:b.discoveryId,requestId:'outbox-check'}).state;
  if(!state||state.revision!==b.discoveryRevision||state.catalogRevision!==b.catalogRevision||['rejected','integrated'].includes(state.stage))return {approved:false};
  // Backend authorization must atomically validate consent, redaction, policy,
  // current epoch, rate limit and active exclusive lease for this exact payload.
  const permit=await authorizePublic({key,leaseId,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,saveRevision:e.revision,privateBinding:copy(b),publicPayload:JSON.stringify(row.proposal.payload),outboxRevision:row.revision});
  if(permit?.approved!==true||permit.leaseId!==leaseId||permit.publicPayload!==JSON.stringify(row.proposal.payload))return {approved:false};
  const latest=await lookup(key);
  if(!latest||latest.e.epoch!==e.epoch||latest.e.revision!==e.revision||!same(latest.row.outbox,row))return {approved:false};
  return {approved:true,leaseId,publicPayload:permit.publicPayload};
 }
 return Object.freeze({read,commit,authorize});
}
export function createNativeSavePorts({authenticate,locate,load,resolveEvidence,authorizeWrite,compareAndSwap,installEntitlement,sealNativeSave}){
 check([authenticate,locate,load,resolveEvidence,authorizeWrite,compareAndSwap,sealNativeSave].every(f=>typeof f==='function'),'BACKEND_PORTS');
 async function read(actor,discoveryId,requestId){
  const loc=await locate(actor,discoveryId);
  check(loc?.verified===true&&id(loc.ownerId)&&id(loc.runId)&&loc.principalId===actor.actorId&&(loc.ownerId===actor.actorId||loc.adminAuthorized===true&&actor.roles?.includes('discovery-admin')),'READ_ACCESS');
  const e=await load(loc.ownerId,loc.runId);validateEnvelope(e);
  check(e.ownerId===loc.ownerId&&e.runId===loc.runId,'READ_SAVE_MISMATCH');
  const projected=readDiscoveryProjection(e,{principalId:actor.actorId,discoveryId,requestId});
  const evidence=await resolveEvidence({actor:copy(actor),envelope:copy(e),state:copy(projected.state),discoveryId,requestId});
  return {...evidence,...projected,actorId:e.ownerId,principalId:actor.actorId,adminAuthorized:loc.adminAuthorized===true,runId:e.runId,requireRunBinding:true,saveRevision:e.revision,epoch:e.epoch};
 }
 async function commit(intent){
  if(await authorizeWrite({principalId:intent.principalId,ownerId:intent.actorId,runId:intent.runId,epoch:intent.epoch})!==true)return false;
  const e=await load(intent.actorId,intent.runId);validateEnvelope(e);
  if(e.ownerId!==intent.actorId||e.runId!==intent.runId||e.revision!==intent.expectedRevision||e.epoch!==intent.epoch)return false;
  const p=projectDiscoveryCommit(e,intent,{installEntitlement,sealNativeSave});
  return await compareAndSwap({principalId:intent.principalId,ownerId:e.ownerId,runId:e.runId,expectedRevision:e.revision,epoch:e.epoch,revision:intent.revision,save:p.save,uniqueKey:p.uniqueKey})===true;
 }
 return Object.freeze({authenticate,read,commit});
}
