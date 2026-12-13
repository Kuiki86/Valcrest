// Server-only composition. Never import this module from the browser bundle.
import {createRegistry} from './registry.mjs';
import {publicPayloadDigest,verifyPublicPreview} from './proposal-consent.mjs';
import {createNativeSavePorts,createNativeOutboxPorts} from './save-adapter.mjs';
import {createDiscoveryService} from './workflow.mjs';
import {createDiscoveryReadService} from './ui-bridge.mjs';
import {createDiscoveryIntake} from './dm-intake.mjs';
import {createCommittedTurnIntake} from './committed-turn.mjs';
import * as research from './research-launch.mjs';
import {createResearchCompletionService} from './research-completion.mjs';
import {createIssueTransport,deliverQueued} from './gateway.mjs';
import {createIssueLookup,createOutboxRecovery} from './outbox-recovery.mjs';
import {fingerprint} from './discovery.mjs';
import {createAdminReviewService} from './admin-review.mjs';
const check=(x,c)=>{if(!x)throw Error(c);};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const copy=x=>structuredClone(x);
function funcs(x,keys){check(x&&keys.every(k=>typeof x[k]==='function'),'RUNTIME_PORTS');}
// No catalog promotion by Discovery. Typed local profiles and actual live
// capabilities are counted separately; incompleteness can never mean novelty.
export function inspectSharedCatalog(shared){
 funcs(shared,['snapshot','spellSnapshot']);
 const raw=copy(shared.snapshot()),spells=copy(shared.spellSnapshot()),registry=createRegistry(raw);
 check(spells?.revision===raw.sourceRevision&&spells.sourceRevision===raw.sourceRevision&&
  typeof spells.complete==='boolean'&&Array.isArray(spells.entries),'CATALOG_REVISION');
 const caps=new Map(raw.capabilities.map(x=>[x.id,x])),seen=new Set(),typed=[],untyped=[],unmapped=[];
 for(const p of spells.entries){
  check(id(p?.id)&&!seen.has(p.id)&&p.revision===raw.sourceRevision,'CATALOG_ENTRY');seen.add(p.id);
  if(!p.draft||!fingerprint(p.draft)){untyped.push(p.id);continue;}
  typed.push(p.id);
  for(const o of p.draft.profile.operations){
   const cap=caps.get(o.capabilityId);
   if(!cap||!Array.isArray(cap.operations)||!cap.operations.includes(o.operationId)||
     !Array.isArray(cap.parameterProfileIds)||!cap.parameterProfileIds.includes(o.parameterProfileId))unmapped.push({effectId:p.id,capabilityId:o.capabilityId});
  }
 }
 const ready=raw.complete===true&&spells.complete===true&&untyped.length===0&&unmapped.length===0;
 // Preserve explicit incomplete state in all projections, even if a future
 // provider accidentally sets one completeness flag without a full mapping.
 const authoritativeRegistry=ready?registry:createRegistry({...raw,complete:false});
 const spellCatalog={...spells,complete:ready};
 const audit=Object.freeze({sourceRevision:raw.sourceRevision,version:raw.version,complete:ready,
  total:seen.size,typed:typed.length,untyped:untyped.length,live:spells.entries.filter(p=>p.live===true).length,
  capabilityCount:caps.size,implementedCapabilities:raw.capabilities.filter(c=>c.status==='implemented').length,
  unmapped:copy(unmapped),untypedIds:[...untyped]});
 return {registry:authoritativeRegistry,spellCatalog,audit};
}
// Deployment must explicitly provide actual backend ports. No localStorage,
// browser-supplied evidence, synthetic catalog upgrade or implicit transport.
export function createDiscoveryRuntime({enabled=false,sharedCatalog,backend,createWorkshop,sharedTrials,verifyResearchCompletion,github}){
 const {registry,spellCatalog,audit}=inspectSharedCatalog(sharedCatalog);
 const ready=enabled===true&&audit.complete===true;
 const needReady=()=>check(ready,'DISCOVERY_NOT_READY');
 funcs(backend,['authenticate','loadScreen']);
 const readScreen=createDiscoveryReadService({authenticate:backend.authenticate,loadScreen:async actor=>{
  const x=await backend.loadScreen(actor);
  check(x?.context?.catalogRevision===registry.sourceRevision,'SCREEN_CATALOG_CHANGED');
  let proposalRows=[];
  if(ready){
   const e=await backend.load(actor.actorId,x.context.runId);
   check(e?.verified===true&&e.ownerId===actor.actorId&&e.runId===x.context.runId&&e.revision===x.context.saveRevision&&e.epoch===x.context.epoch,'SCREEN_SAVE_CHANGED');
   const ext=e.save?.discovery;
   if(ext){check(ext.ownerId===actor.actorId&&ext.runId===e.runId&&Array.isArray(ext.proposals),'SCREEN_SAVE_EXTENSION');proposalRows=ext.proposals;}
  }
  const proposalPreviews=ready&&Array.isArray(x.proposalPreviews)?x.proposalPreviews.map(p=>({...p,publicPreviewDigest:p?.publicPayload?publicPayloadDigest(p.publicPayload):null})):[];
  return {...x,proposalRows,proposalPreviews,registry,context:{...x.context,hostReady:ready&&x.context.hostReady===true}};
 }});
 // Until all gates are satisfied, expose only read-side services.
 if(!ready)return Object.freeze({ready:false,audit,player:Object.freeze({readScreen})});
 funcs(backend,['locate','load','resolveEvidence','authorizeWrite','compareAndSwap','installEntitlement','sealNativeSave',
  'loadCommittedTurn','classify','loadConfirmation','loadResearch','resolveTrial','commitLaunch','loadResearchAttempt','completeExistingResearch']);
 check(typeof createWorkshop==='function','SHARED_WORKSHOP_REQUIRED');
 const withRegistry=x=>{check(x?.context?.catalogRevision===registry.sourceRevision,'RESEARCH_CATALOG_CHANGED');return {...x,registry};};
 const shop=createWorkshop({discovery:research,authenticate:backend.authenticate,
  load:async(a,q)=>withRegistry(await backend.loadResearch(a,q)),resolveTrial:backend.resolveTrial,commitLaunch:backend.commitLaunch});
 const completeResearch=createResearchCompletionService({authenticate:backend.authenticate,
  loadAttempt:async(a,q)=>({...await backend.loadResearchAttempt(a,q),registry}),
  completeExisting:backend.completeExistingResearch,trials:sharedTrials,verifyCompletion:verifyResearchCompletion});
 const ports=createNativeSavePorts({...backend,resolveEvidence:async x=>{
  const evidence=await backend.resolveEvidence(x);
  check(evidence&&(!evidence.registry||evidence.registry.sourceRevision===registry.sourceRevision),'EVIDENCE_CATALOG_CHANGED');
  return {...evidence,registry,spellCatalog};
 }});
 const service=createDiscoveryService({...ports,verifyPublicPreview});
 const turn=createCommittedTurnIntake({authenticate:backend.authenticate,
  loadCommittedTurn:async(a,q)=>({...await backend.loadCommittedTurn(a,q),registry}),classify:backend.classify});
 const confirm=createDiscoveryIntake({authenticate:backend.authenticate,
  loadConfirmation:async(a,q)=>({...await backend.loadConfirmation(a,q),registry}),service});
 const player=Object.freeze({readScreen,execute:(session,command)=>{needReady();check(command?.type!=='developerDecision','ADMIN_ROUTE_REQUIRED');return service.execute(session,command);},
  openResearch:(session,q)=>{needReady();return shop.launch(session,q);},completeResearch,observeCommittedTurn:turn.observe,confirmHint:confirm});
 // Worker is private server API, never returned as part of player services.
 let worker=null;
 if(github?.enabled===true){
  funcs(github,['fetch','token']);funcs(backend,['authenticateWorker','locateOutbox','authorizeWorker','authorizePublic']);
  const transport=createIssueTransport({fetch:github.fetch,token:github.token});
  const recovery=createOutboxRecovery({...backend,lookupIssue:createIssueLookup({fetch:github.fetch,token:github.token,appBotId:github.appBotId})});
  worker=Object.freeze({resolve:recovery.resolve,deliver:async(session,key,leaseId)=>{
   needReady();const principal=await backend.authenticateWorker(session);
   check(principal?.verified===true&&id(principal.principalId),'WORKER_AUTH');
   const p=createNativeOutboxPorts({...backend,authorizeWorker:async args=>{
    const v=await backend.authorizeWorker(principal,args);
    return v?.principalId===principal.principalId?v:null;
   },authorizePublic:args=>backend.authorizePublic(principal,args)});
   return deliverQueued({...p,transport},key,leaseId);
  }});
 }
 const admin=typeof backend.listAuthorized==='function'?createAdminReviewService({ports,listAuthorized:backend.listAuthorized}):null;
 return Object.freeze({ready,audit,player,worker,admin,
  // Internal, authenticated evidence resolver only. Never expose to browser.
  verifyResearch:(input,attempts)=>shop.evidence(withRegistry(input),attempts)});
}
