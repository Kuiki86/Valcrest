import test from 'node:test';
import A from 'node:assert/strict';
import {createIssueLookup,createOutboxRecovery} from './outbox-recovery.mjs';
import {formatIssue} from './gateway.mjs';
import {createDiscovery} from './discovery.mjs';
import {enqueue,transition} from './outbox.mjs';
const proposal={repository:'Kuiki86/Valcrest',idempotencyKey:'public-1',category:'innovation-proposal',payload:{schemaVersion:1,publicId:'DISC-1',category:'innovation-proposal',playability:'not-playable',simulation:'not-fully-simulatable',balance:'not-finalized',score:null,missingCapabilities:['force-new'],content:{title:'Resonanz',summary:'Idee',school:'Arkana',mechanics:['Wirkung'],requirements:['Adapter'],openQuestions:[],acceptanceCriteria:['Test'],visualRequirements:[]}}};
const issue=formatIssue(proposal);
const result={number:42,repository_url:'https://api.github.com/repos/Kuiki86/Valcrest',user:{id:123,type:'Bot'},title:issue.title,body:issue.body};
test('direct fixed-repository issue lookup requires exact app author, title and body',async()=>{
 const lookup=createIssueLookup({appBotId:123,token:async()=> 'fixture',fetch:async(url,opts)=>{A.equal(url,'https://api.github.com/repos/Kuiki86/Valcrest/issues/42');A.equal(opts.method,'GET');A.equal(opts.redirect,'error');return {status:200,json:async()=>result};}});
 A.deepEqual(await lookup(proposal,42),{issueNumber:42,marker:issue.marker});
});
test('wrong author, altered body, foreign repo, PR or missing issue remain unresolved',async()=>{
 for(const data of [{...result,user:{id:124,type:'Bot'}},{...result,body:issue.marker},{...result,repository_url:'https://api.github.com/repos/other/repo'},{...result,pull_request:{}},{...result,number:43}]){
  A.equal(await createIssueLookup({appBotId:123,token:async()=> 'fixture',fetch:async()=>({status:200,json:async()=>data})})(proposal,42),null);
 }
 for(const status of [404,403,429,500])A.equal(await createIssueLookup({appBotId:123,token:async()=> 'fixture',fetch:async()=>({status})})(proposal,42),null);
});
function fixture(status='reconcile'){
 let row=enqueue(proposal);
 if(status!=='queued')row=transition(row,{type:'claim',expectedRevision:0,leaseId:'L1'});
 if(status==='reconcile')row=transition(row,{type:'result',expectedRevision:1,leaseId:'L1',outcome:'ambiguous'});
 const state=createDiscovery({discoveryId:'D1',ownerId:'P1',draft:{kind:'core',title:'Test',intent:'Idee'},catalogRevision:'r1'});
 let current={verified:true,ownerId:'P1',runId:'R1',revision:7,epoch:1,save:{hero:{level:2},inv:{items:[]},persist:{run_id:'R1',revision:7,ledger:[]},discovery:{schemaVersion:1,ownerId:'P1',runId:'R1',records:[state],receipts:[],proposals:[{binding:{ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1',publicId:'DISC-1',category:'innovation-proposal',idempotencyKey:'public-1'},outbox:row}]}}};
 let writes=0,lookups=0,deny=false,fenced=true,found=true,race=false;
 const q={key:'public-1',expectedOutboxRevision:row.revision,type:status==='reconcile'?'reconcile':status==='sending'?'lease-expired':'cancel',...(status==='reconcile'?{issueNumber:42}:status==='sending'?{leaseId:'L1'}:{})};
 const api=createOutboxRecovery({authenticateWorker:async s=>({verified:s==='worker',principalId:'WORKER'}),locateOutbox:async key=>({verified:true,key,ownerId:'P1',runId:'R1'}),load:async()=>structuredClone(current),
  authorizeResolution:async(p,scope)=>({verified:!deny,permitId:'permit1',scope,leaseExpired:true,senderFenced:fenced}),
  lookupIssue:async()=>{lookups++;if(race)current.epoch++;return found?{issueNumber:42,marker:issue.marker}:null;},
  sealNativeSave:(save,x)=>{save.persist.revision=x.revision;save.persist.ledger.push(x.event.kind);return save;},
  compareAndSwap:async x=>{A.equal(x.resolutionPermit.id,'permit1');A.equal(x.resolutionPermit.scope.saveRevision,current.revision);if(x.expectedRevision!==current.revision||x.epoch!==current.epoch)return false;current={...current,revision:x.revision,save:x.save};writes++;return true;}});
 return {api,q,go:()=>api.resolve('worker',q),writes:()=>writes,lookups:()=>lookups,current:()=>current,deny:()=>{deny=true;},unfence:()=>{fenced=false;},missing:()=>{found=false;},race:()=>{race=true;}};
}
test('positive reconciliation records existing issue in same save without re-sending',async()=>{const f=fixture();A.equal((await f.go()).status,'sent');A.equal(f.current().save.discovery.proposals[0].outbox.issueNumber,42);A.equal(f.current().revision,8);A.equal(f.writes(),1);await A.rejects(f.go(),/RECOVERY_STALE/);});
test('unverified absence or network failure never queues another send',async()=>{const f=fixture();f.missing();A.equal((await f.go()).status,'unresolved');A.equal(f.writes(),0);await A.rejects(f.api.resolve('worker',{...f.q,definitelyAbsent:true}),/RECOVERY_REQUEST/);});
test('authorization and stale scope precede network lookup',async()=>{const f=fixture();await A.rejects(f.api.resolve('stranger',f.q),/WORKER_AUTH/);await A.rejects(f.api.resolve('worker',{...f.q,expectedOutboxRevision:0}),/RECOVERY_STALE/);f.deny();await A.rejects(f.go(),/RECOVERY_AUTH/);A.equal(f.lookups(),0);});
test('epoch changes during issue lookup cannot commit',async()=>{const f=fixture();f.race();A.equal((await f.go()).status,'conflict');A.equal(f.writes(),0);});
test('expired lease requires fencing and moves only to reconciliation',async()=>{const f=fixture('sending');f.unfence();await A.rejects(f.go(),/SENDER_NOT_FENCED/);A.equal(f.writes(),0);const g=fixture('sending');A.equal((await g.go()).status,'reconcile');A.equal(g.lookups(),0);});
test('cancel only on queued or failed, without external call',async()=>{const f=fixture('queued');A.equal((await f.go()).status,'cancelled');A.equal(f.lookups(),0);const g=fixture('sending');await A.rejects(g.api.resolve('worker',{key:g.q.key,expectedOutboxRevision:g.q.expectedOutboxRevision,type:'cancel'}),/RECOVERY_STATE/);});
