// Trusted server-side admin review. The browser never supplies a decision,
 // official mapping, verified flags or a spell/entitlement to execute.
import {createHash} from 'node:crypto';
import {createDiscoveryService} from './workflow.mjs';
import {formatIssue} from './gateway.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>structuredClone(x);
function validTarget(q){return q&&[q.ownerId,q.runId,q.discoveryId].every(id);}
function permitted(ctx,q,a){
 check(ctx?.adminAuthorized===true&&ctx.principalId===a.actorId&&ctx.actorId===q.ownerId&&ctx.runId===q.runId&&ctx.state?.id===q.discoveryId&&ctx.state.ownerId===q.ownerId&&rev(ctx.saveRevision)&&rev(ctx.epoch),'ADMIN_TARGET');
}
function decision(ctx){
 const d=ctx.developerDecision,s=ctx.state;
 const allowed=s.submission?.category==='innovation-proposal'?['accept-development','reject']:['approve','reject'];
 return s.stage==='submitted'&&d?.confirmed===true&&id(d.decisionId)&&d.ownerId===s.ownerId&&d.discoveryId===s.id&&d.discoveryRevision===s.revision&&allowed.includes(d.action)?{decisionId:d.decisionId,action:d.action}:null;
}
export function createAdminReviewService({ports,listAuthorized}){
 check(ports&&['authenticate','read','commit'].every(k=>typeof ports[k]==='function')&&typeof listAuthorized==='function','ADMIN_PORTS');
 async function authenticate(session){
  const a=await ports.authenticate(session);
  check(id(a?.actorId)&&a.roles?.includes('discovery-admin'),'ADMIN_AUTH');
  return a;
 }
 async function list(session){
  const a=await authenticate(session),rows=await listAuthorized(a);
  check(Array.isArray(rows)&&rows.length<=100,'ADMIN_LIST');
  const keys=new Set();
  return rows.map(r=>{
   const k=JSON.stringify([r?.ownerId,r?.runId,r?.discoveryId]);
   check(r?.verified===true&&r.principalId===a.actorId&&validTarget(r)&&!keys.has(k),'ADMIN_LIST_SCOPE');keys.add(k);
   return {ownerId:r.ownerId,runId:r.runId,discoveryId:r.discoveryId,label:typeof r.label==='string'?r.label.slice(0,120):r.discoveryId};
  });
 }
 async function read(session,input){
  const q=copy(input);check(validTarget(q)&&Object.keys(q).length===3,'ADMIN_QUERY');
  const a=await authenticate(session),ctx=await ports.read(a,q.discoveryId,'admin-review-read');
  permitted(ctx,q,a);
  const s=ctx.state;
  let proposal=null;
  if(ctx.privateBinding?.ownerId===q.ownerId&&ctx.privateBinding?.discoveryId===q.discoveryId&&ctx.privateBinding.discoveryRevision===s.revision&&ctx.privateBinding.catalogRevision===s.catalogRevision&&ctx.outbox?.proposal?.idempotencyKey===ctx.privateBinding.idempotencyKey){
   // Revalidate public payload before display; never pass raw evidence, save or hidden draft.
   const publicIssue=formatIssue(ctx.outbox.proposal);
   proposal={title:publicIssue.title,body:publicIssue.body,status:ctx.outbox.status,issueNumber:ctx.outbox.issueNumber??null};
  }
  return {ownerId:q.ownerId,runId:q.runId,discoveryId:q.discoveryId,saveRevision:ctx.saveRevision,discoveryRevision:s.revision,catalogRevision:s.catalogRevision,stage:s.stage,category:s.submission?.category??null,proposal,preparedDecision:decision(ctx)};
 }
 async function apply(session,input){
  const q=copy(input);
  check(validTarget(q)&&Object.keys(q).length===6&&Object.keys(q).every(k=>['ownerId','runId','discoveryId','expectedSaveRevision','decisionId','confirmed'].includes(k))&&rev(q.expectedSaveRevision)&&id(q.decisionId)&&q.confirmed===true,'ADMIN_CONFIRMATION');
  const a=await authenticate(session);
  const requestId='admin-decision:'+createHash('sha256').update(JSON.stringify([a.actorId,q.ownerId,q.runId,q.discoveryId,q.decisionId])).digest('hex');
  const service=createDiscoveryService({authenticate:async s=>{const b=await authenticate(s);check(b.actorId===a.actorId,'ADMIN_PRINCIPAL_CHANGED');return b;},read:async(actor,d,r)=>{
   const ctx=await ports.read(actor,d,r);permitted(ctx,q,actor);
   if(!ctx.priorReceipt)check(decision(ctx)?.decisionId===q.decisionId,'ADMIN_DECISION_CHANGED');
   return ctx;
  },commit:ports.commit});
  return service.execute(session,{type:'developerDecision',discoveryId:q.discoveryId,requestId,expectedRunId:q.runId,expectedSaveRevision:q.expectedSaveRevision});
 }
 return Object.freeze({list,read,apply});
}
