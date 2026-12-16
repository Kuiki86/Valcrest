// Server-only recovery of an existing outbox. No issue creation here.
import {formatIssue} from './gateway.mjs';
import {projectOutboxResolution,readOutboxProjection} from './save-adapter.mjs';
import {isDeepStrictEqual as same} from 'node:util';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const issueNo=x=>Number.isSafeInteger(x)&&x>0;
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>structuredClone(x);
// Only a direct GET of the exact issue in the fixed repo can positively
// establish delivery. Never interpret 404, search results or timeouts as absence.
export function createIssueLookup({fetch,token,appBotId}){
 check(typeof fetch==='function'&&typeof token==='function'&&issueNo(appBotId),'ISSUE_LOOKUP_PORTS');
 return async(proposal,number)=>{
  check(issueNo(number),'ISSUE_NUMBER');
  const expected=formatIssue(proposal);
  let response,data;
  try{
   const key=await token();
   if(typeof key!=='string'||!key||/[\r\n]/.test(key))return null;
   response=await fetch('https://api.github.com/repos/Kuiki86/Valcrest/issues/'+number,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
   if(response?.status!==200)return null;
   data=await response.json();
  }catch{return null;}
  if(data?.number!==number||data.repository_url!=='https://api.github.com/repos/Kuiki86/Valcrest'||data.pull_request||data.user?.id!==appBotId||data.user?.type!=='Bot'||data.title!==expected.title||data.body!==expected.body)return null;
  return {issueNumber:number,marker:expected.marker};
 };
}
// Backend must atomically fence the old sender before resolving an expired
// lease; authorization is bound to this exact revision, row and operation.
// There is intentionally no public 'definitely absent' or manual retry route.
export function createOutboxRecovery({authenticateWorker,locateOutbox,load,authorizeResolution,compareAndSwap,sealNativeSave,lookupIssue}){
 check([authenticateWorker,locateOutbox,load,authorizeResolution,compareAndSwap,sealNativeSave,lookupIssue].every(f=>typeof f==='function'),'RECOVERY_PORTS');
 async function resolve(session,input){
  const q=copy(input??null);
  const fields=['key','expectedOutboxRevision','type'];
  check(q&&id(q.key)&&rev(q.expectedOutboxRevision)&&['cancel','lease-expired','reconcile'].includes(q.type),'RECOVERY_REQUEST');
  if(q.type==='reconcile')fields.push('issueNumber');
  if(q.type==='lease-expired')fields.push('leaseId');
  check(Object.keys(q).length===fields.length&&Object.keys(q).every(k=>fields.includes(k))&&(q.type!=='reconcile'||issueNo(q.issueNumber))&&(q.type!=='lease-expired'||id(q.leaseId)),'RECOVERY_REQUEST');
  const principal=await authenticateWorker(session);
  check(principal?.verified===true&&id(principal.principalId),'WORKER_AUTH');
  const loc=await locateOutbox(q.key);
  check(loc?.verified===true&&loc.key===q.key&&id(loc.ownerId)&&id(loc.runId),'RECOVERY_INDEX');
  const e=await load(loc.ownerId,loc.runId);
  check(e?.verified===true&&e.ownerId===loc.ownerId&&e.runId===loc.runId,'RECOVERY_SAVE');
  const row=readOutboxProjection(e,q.key);
  check(row&&row.revision===q.expectedOutboxRevision,'RECOVERY_STALE');
  check(q.type==='reconcile'?row.status==='reconcile':q.type==='lease-expired'?row.status==='sending'&&row.leaseId===q.leaseId:['queued','failed'].includes(row.status),'RECOVERY_STATE');
  // Authorization before any network read. Permit may fence an expired sender
  // but must not mutate the save/outbox revision in this preparatory step.
  const scope={principalId:principal.principalId,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,saveRevision:e.revision,key:q.key,outboxRevision:row.revision,type:q.type,leaseId:row.leaseId,issueNumber:q.issueNumber??null};
  const permit=await authorizeResolution(principal,copy(scope));
  check(permit?.verified===true&&id(permit.permitId)&&same(permit.scope,scope),'RECOVERY_AUTH');
  if(q.type==='lease-expired')check(permit.leaseExpired===true&&permit.senderFenced===true,'SENDER_NOT_FENCED');
  let extra={};
  if(q.type==='reconcile'){
   const found=await lookupIssue(copy(row.proposal),q.issueNumber);
   if(found?.issueNumber!==q.issueNumber||found.marker!=='<!-- valcrest-discovery:'+q.key+' -->')return {status:'unresolved'};
   extra={issueNumber:found.issueNumber,marker:found.marker,markerVerified:true};
  }
  if(q.type==='lease-expired')extra={leaseId:q.leaseId,leaseExpiredVerified:true};
  const latest=await load(e.ownerId,e.runId);
  if(latest?.verified!==true||latest.ownerId!==e.ownerId||latest.runId!==e.runId||latest.epoch!==e.epoch||latest.revision!==e.revision||!same(readOutboxProjection(latest,q.key),row))return {status:'conflict'};
  const request={verified:true,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,idempotencyKey:q.key,expectedRevision:row.revision,type:q.type,...extra};
  const projected=projectOutboxResolution(latest,q.key,request,{sealNativeSave});
  // Existing save CAS must verify and consume permit/fence in the same commit.
  const committed=await compareAndSwap({principalId:principal.principalId,ownerId:e.ownerId,runId:e.runId,epoch:e.epoch,expectedRevision:e.revision,revision:e.revision+1,save:projected.save,uniqueKey:null,resolutionPermit:{id:permit.permitId,scope}});
  if(committed!==true)return {status:'conflict'};
  const next=readOutboxProjection({...latest,save:projected.save,revision:e.revision+1},q.key);
  return {status:next.status,issueNumber:next.issueNumber,outboxRevision:next.revision};
 }
 return Object.freeze({resolve});
}
