import {test} from 'node:test';
import A from 'node:assert/strict';
import {createDiscovery} from './discovery.mjs';
import {createRegistry} from './registry.mjs';
import {createDiscoveryService} from './workflow.mjs';
import {enqueue,transition} from './outbox.mjs';
import {readDiscoveryProjection,projectDiscoveryCommit,readOutboxProjection,projectOutboxCommit,projectOutboxResolution,createNativeOutboxPorts,createNativeSavePorts} from './save-adapter.mjs';

export function saveCases({createDiscovery,createRegistry,createDiscoveryService,enqueue,transition,readDiscoveryProjection,projectDiscoveryCommit,readOutboxProjection,projectOutboxCommit,projectOutboxResolution,createNativeOutboxPorts,createNativeSavePorts},A){
 const draft={kind:'core',title:'Test',intent:'Testidee',primarySchoolId:'water',schoolKind:'magic'};
 const state=createDiscovery({discoveryId:'D1',ownerId:'P1',draft,catalogRevision:'r1'});
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'water',kind:'magic',assetId:'fx_water',mentorIds:[]}],capabilities:[]});
 const base={verified:true,ownerId:'P1',runId:'run1',revision:7,epoch:1,save:{hero:{level:2},inv:{gold:42},persist:{run_id:'run1',revision:7,ledger:['legacy']},unknown:{keep:true}}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 // Synthetic native sealer; actual Valcrest ledger is an injected host dependency.
 const sealNativeSave=(save,ctx)=>{save.persist.revision=ctx.revision;save.persist.ledger.push(ctx.event.kind);return save;};
 const intent=(s=state,over={})=>({actorId:'P1',principalId:'P1',runId:'run1',epoch:1,expectedRevision:7,revision:8,state:s,receipt:{signature:'sig1',principalId:'P1',ownerId:'P1',runId:'run1',requestId:'req1',discoveryId:'D1',stage:s.stage,discoveryRevision:s.revision,saveRevision:8},...over});
 const apply=(e=base,i=intent(),ports={sealNativeSave})=>projectDiscoveryCommit(e,i,ports);
 const env=(p,e=base)=>({...e,revision:p.save.persist.revision,save:p.save});
 const initialized=()=>env(apply());
 const nextIntent=(e,s,extra={})=>intent(s,{expectedRevision:e.revision,revision:e.revision+1,receipt:{...intent(s).receipt,requestId:'req2',saveRevision:e.revision+1},...extra});
 const proposal={repository:'Kuiki86/Valcrest',idempotencyKey:'public-1',category:'innovation-proposal',payload:{publicId:'DISC-1',category:'innovation-proposal'}};
 const binding={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1',publicId:'DISC-1',category:'innovation-proposal',idempotencyKey:'public-1'};
 const queue=()=>{const e=initialized(),s={...state,stage:'researching'};return env(apply(e,nextIntent(e,s,{outbox:enqueue(proposal),privateBinding:binding})),e);};
 const sending=()=>{const e=queue(),o=readOutboxProjection(e,'public-1'),n=transition(o,{type:'claim',expectedRevision:0,leaseId:'L1'});return env(projectOutboxCommit(e,'public-1',0,n,{sealNativeSave}),e);};
 const resolution=(e,extra)=>({verified:true,ownerId:'P1',runId:'run1',epoch:e.epoch,idempotencyKey:'public-1',expectedRevision:readOutboxProjection(e,'public-1').revision,...extra});
 const resolve=(e,extra)=>env(projectOutboxResolution(e,'public-1',resolution(e,extra),{sealNativeSave}),e);
 const ambiguous=()=>{const e=sending(),o=readOutboxProjection(e,'public-1'),n=transition(o,{type:'result',expectedRevision:o.revision,leaseId:'L1',outcome:'ambiguous'});return env(projectOutboxCommit(e,'public-1',o.revision,n,{sealNativeSave}),e);};
 const read=(e=initialized(),over={})=>readDiscoveryProjection(e,{principalId:'P1',discoveryId:'D1',requestId:'req1',...over});
 const grant={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1',profileId:'exp1'};
 const installEntitlement=(save,g)=>{save.spellcraft={...save.spellcraft,experimental:{[g.discoveryId]:{ownerId:g.ownerId,profileId:g.profileId,discoveryRevision:g.discoveryRevision,rank:1}}};return save;};
 const ports={sealNativeSave,installEntitlement};
 function backend({initial=clone(base),allow=true,evidence={}}={}){
  let current=initial,writes=0,keys=new Set();
  const api=createNativeSavePorts({authenticate:async s=>s==='player'?{actorId:'P1',roles:[]}:s==='admin'?{actorId:'A1',roles:['discovery-admin']}:null,locate:async(actor)=>({verified:true,ownerId:'P1',runId:'run1',principalId:actor.actorId,adminAuthorized:actor.actorId==='A1'}),load:async()=>clone(current),resolveEvidence:async()=>({registry,...evidence}),authorizeWrite:async()=>allow,sealNativeSave,installEntitlement,compareAndSwap:async x=>{if(x.expectedRevision!==current.revision||x.epoch!==current.epoch||x.runId!==current.runId||x.uniqueKey&&keys.has(x.uniqueKey))return false;if(x.uniqueKey)keys.add(x.uniqueKey);current={...current,revision:x.revision,save:clone(x.save)};writes++;return true;}});
  return {api,service:createDiscoveryService(api),current:()=>current,writes:()=>writes};
 }
 function workerBackend({initial=queue(),allowed=true,publicAllowed=true,changeEpoch=false}={}){
  let current=initial,writes=0;
  const worker=createNativeOutboxPorts({locateOutbox:async key=>({verified:true,key,ownerId:'P1',runId:'run1'}),load:async()=>clone(current),compareAndSwap:async x=>{if(x.expectedRevision!==current.revision||x.epoch!==current.epoch)return false;current={...current,revision:x.revision,save:clone(x.save)};writes++;return true;},sealNativeSave,authorizeWorker:async()=>({verified:allowed,principalId:'WORKER'}),authorizePublic:async x=>{if(changeEpoch)current={...current,epoch:current.epoch+1};return {approved:publicAllowed,leaseId:x.leaseId,publicPayload:x.publicPayload};}});
  return {worker,current:()=>current,writes:()=>writes};
 }
 const command=(type,over={})=>({type,requestId:'req1',discoveryId:'D1',expectedSaveRevision:7,expectedRunId:'run1',...over});
 return [
 ['old save opens with empty discovery extension',()=>A.equal(read(base).state,null)],
 ['legacy fields remain intact',()=>{const p=apply();A.deepEqual(p.save.hero,base.save.hero);A.deepEqual(p.save.inv,base.save.inv);A.deepEqual(p.save.unknown,base.save.unknown)}],
 ['source save unchanged',()=>{apply();A.equal(base.save.discovery,undefined);A.equal(base.save.persist.revision,7)}],
 ['native sealer advances ledger',()=>A.deepEqual(apply().save.persist.ledger,['legacy','discovery'])],
 ['missing native ledger sealer rejected',()=>A.throws(()=>apply(base,intent(),{}))],
 ['faulty native sealer rejected',()=>A.throws(()=>apply(base,intent(),{sealNativeSave:s=>s}))],
 ['future schema cannot be silently reset',()=>A.throws(()=>read({...base,save:{...base.save,discovery:{schemaVersion:2}}}))],
 ['unverified save rejected',()=>A.throws(()=>read({...base,verified:false}))],
 ['foreign run rejected',()=>A.throws(()=>read({...base,runId:'run2'}))],
 ['foreign owner extension rejected',()=>A.throws(()=>read({...initialized(),ownerId:'P2'}))],
 ['content and receipt restored',()=>{const r=read();A.equal(r.state.title,undefined);A.equal(r.state.draft.title,'Test');A.equal(r.priorReceipt.requestId,'req1')}],
 ['principal-scoped replay',()=>A.equal(read(initialized(),{principalId:'A1'}).priorReceipt,null)],
 ['stale commit rejected',()=>A.throws(()=>apply(initialized(),intent()))],
 ['epoch mismatch rejected',()=>A.throws(()=>apply(base,intent(state,{epoch:2})))],
 ['wrong run intent rejected',()=>A.throws(()=>apply(base,intent(state,{runId:'run2'})))],
 ['foreign owner state rejected',()=>A.throws(()=>apply(base,intent({...state,ownerId:'P2'})))],
 ['draft cannot change without content revision',()=>{const e=initialized();A.throws(()=>apply(e,nextIntent(e,{...state,draft:{...draft,title:'Altered'}})))}],
 ['revision leap rejected',()=>{const e=initialized();A.throws(()=>apply(e,nextIntent(e,{...state,revision:2})))}],
 ['duplicate receipt rejected',()=>{const e=initialized();A.throws(()=>apply(e,nextIntent(e,state,{receipt:{...intent().receipt,saveRevision:9}})))}],
 ['queue and private binding in same native save',()=>{const e=queue(),r=read(e);A.equal(r.pendingProposal,true);A.equal(r.outbox.status,'queued');A.equal(r.privateBinding.publicId,'DISC-1')}],
 ['global unique key returned to CAS',()=>{const e=initialized();A.equal(apply(e,nextIntent(e,state,{outbox:enqueue(proposal),privateBinding:binding})).uniqueKey,'public-1')}],
 ['duplicate proposal rejected',()=>{const e=queue();A.throws(()=>apply(e,nextIntent(e,{...state,stage:'researching'},{outbox:enqueue(proposal),privateBinding:binding})))}],
 ['edit while pending blocked',()=>{const e=queue();A.throws(()=>apply(e,nextIntent(e,{...state,revision:1})))}],
 ['outbox claim in same save',()=>{const e=queue(),o=readOutboxProjection(e,'public-1'),n=transition(o,{type:'claim',expectedRevision:0,leaseId:'L1'}),p=projectOutboxCommit(e,'public-1',0,n,{sealNativeSave});A.equal(readOutboxProjection(env(p,e),'public-1').status,'sending');A.equal(p.save.persist.revision,e.revision+1)}],
 ['outbox payload mutation rejected',()=>{const e=queue(),o=readOutboxProjection(e,'public-1'),n=transition(o,{type:'claim',expectedRevision:0,leaseId:'L1'});n.proposal.payload.publicId='other';A.throws(()=>projectOutboxCommit(e,'public-1',0,n,{sealNativeSave}))}],
 ['outbox wrong revision rejected',()=>{const e=queue(),o=readOutboxProjection(e,'public-1');A.throws(()=>projectOutboxCommit(e,'public-1',2,o,{sealNativeSave}))}],
 ['queued cancellation persisted',()=>{const e=queue(),n=resolve(e,{type:'cancel'});A.equal(readOutboxProjection(n,'public-1').status,'cancelled');A.equal(read(n).pendingProposal,false)}],
 ['cannot cancel in-flight write',()=>A.throws(()=>resolve(sending(),{type:'cancel'}))],
 ['expired lease requires verified expiration',()=>A.throws(()=>resolve(sending(),{type:'lease-expired',leaseId:'L1'}))],
 ['expired lease moves to reconciliation',()=>A.equal(readOutboxProjection(resolve(sending(),{type:'lease-expired',leaseId:'L1',leaseExpiredVerified:true}),'public-1').status,'reconcile')],
 ['verified issue marker resolves ambiguous write',()=>A.equal(readOutboxProjection(resolve(ambiguous(),{type:'reconcile',issueNumber:4,markerVerified:true,marker:'<!-- valcrest-discovery:public-1 -->'}),'public-1').issueNumber,4)],
 ['wrong marker rejected',()=>A.throws(()=>resolve(ambiguous(),{type:'reconcile',issueNumber:4,markerVerified:true,marker:'wrong'}))],
 ['negative search alone not proof of absence',()=>A.throws(()=>resolve(ambiguous(),{type:'reconcile',definitelyAbsent:true}))],
 ['verified absence permits retry',()=>A.equal(readOutboxProjection(resolve(ambiguous(),{type:'reconcile',definitelyAbsent:true,authoritativeAbsenceVerified:true}),'public-1').status,'queued')],
 ['resolution epoch bound',()=>A.throws(()=>resolve(ambiguous(),{type:'reconcile',epoch:9,definitelyAbsent:true,authoritativeAbsenceVerified:true}))],
 ['worker reads by server index',async()=>A.equal((await workerBackend().worker.read('public-1')).status,'queued')],
 ['worker claim CAS',async()=>{const b=workerBackend(),o=await b.worker.read('public-1'),n=transition(o,{type:'claim',expectedRevision:0,leaseId:'L1'});A.equal(await b.worker.commit('public-1',0,n),true);A.equal(b.writes(),1)}],
 ['worker permission required',async()=>{const b=workerBackend({allowed:false}),o=await b.worker.read('public-1'),n=transition(o,{type:'claim',expectedRevision:0,leaseId:'L1'});A.equal(await b.worker.commit('public-1',0,n),false)}],
 ['public permission bound to active lease',async()=>{const b=workerBackend({initial:sending()}),row=await b.worker.read('public-1');A.equal((await b.worker.authorize({key:'public-1',leaseId:'L1',row})).approved,true);A.equal((await b.worker.authorize({key:'public-1',leaseId:'L2',row})).approved,false)}],
 ['revoked consent blocks send',async()=>{const b=workerBackend({initial:sending(),publicAllowed:false}),row=await b.worker.read('public-1');A.equal((await b.worker.authorize({key:'public-1',leaseId:'L1',row})).approved,false)}],
 ['epoch change while reviewing blocks send',async()=>{const b=workerBackend({initial:sending(),changeEpoch:true}),row=await b.worker.read('public-1');A.equal((await b.worker.authorize({key:'public-1',leaseId:'L1',row})).approved,false)}],
 ['changed payload blocks send',async()=>{const b=workerBackend({initial:sending()}),row=await b.worker.read('public-1');row.proposal.payload.publicId='other';A.equal((await b.worker.authorize({key:'public-1',leaseId:'L1',row})).approved,false)}],
 ['grant without shared host installer blocked',()=>A.throws(()=>apply(base,intent(state,{entitlement:grant})))],
 ['grant installed in shared Spellcraft save only',()=>{const p=apply(base,intent(state,{entitlement:grant}),ports);A.equal(p.save.spellcraft.experimental.D1.rank,1);A.equal(p.save.discovery.entitlements,undefined);A.equal(read(env(p)).entitlementExists,true)}],
 ['bad grant profile rejected',()=>A.throws(()=>apply(base,intent(state,{entitlement:grant}),{sealNativeSave,installEntitlement:s=>s}))],
 ['existing grant cannot duplicate',()=>{const e=env(apply(base,intent(state,{entitlement:grant}),ports));A.throws(()=>apply(e,nextIntent(e,state,{entitlement:grant}),ports))}],
 ['cannot overwrite granted content',()=>{const e=env(apply(base,intent(state,{entitlement:grant}),ports));A.throws(()=>apply(e,nextIntent(e,{...state,revision:1}),ports))}],
 ['real service through native ports creates save',async()=>{const b=backend();await b.service.execute('player',command('create',{draft}));A.equal(b.current().save.discovery.records.length,1);A.equal(b.writes(),1)}],
 ['real service replay after reload',async()=>{const b=backend(),q=command('create',{draft});await b.service.execute('player',q);const restored=backend({initial:b.current()});A.equal((await restored.service.execute('player',q)).replayed,true);A.equal(restored.writes(),0)}],
 ['unauthorized write no mutation',async()=>{const b=backend({allow:false});await A.rejects(b.service.execute('player',command('create',{draft})));A.equal(b.writes(),0)}],
 ['concurrent create only one commit',async()=>{const b=backend(),q=command('create',{draft}),r=await Promise.allSettled([b.service.execute('player',q),b.service.execute('player',{...q,requestId:'req2'})]);A.equal(r.filter(x=>x.status==='fulfilled').length,1);A.equal(b.writes(),1)}],
 ['evidence cannot override native authority',async()=>{const b=backend({evidence:{actorId:'P2',runId:'other',saveRevision:900,epoch:999,priorReceipt:{fake:true},state:{fake:true}}});await b.service.execute('player',command('create',{draft}));A.equal(b.current().save.discovery.records[0].ownerId,'P1')}],
 ['admin cannot create in foreign save',async()=>{const b=backend();await A.rejects(b.service.execute('admin',command('create',{draft})));A.equal(b.writes(),0)}]
 ];
}
for(const [name,fn] of saveCases({createDiscovery,createRegistry,createDiscoveryService,enqueue,transition,readDiscoveryProjection,projectDiscoveryCommit,readOutboxProjection,projectOutboxCommit,projectOutboxResolution,createNativeOutboxPorts,createNativeSavePorts},A)) test(name,fn);
