import {test} from 'node:test';
import A from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
import {createDiscoveryService} from './workflow.mjs';
import {createNativeSavePorts,createNativeOutboxPorts} from './save-adapter.mjs';
import {deliverQueued,createIssueTransport} from './gateway.mjs';
import {conceptGates} from './proposal.mjs';
export function hostFlowCases({createRegistry,createDiscoveryService,createNativeSavePorts,createNativeOutboxPorts,deliverQueued,createIssueTransport,conceptGates},A){
 const draft={kind:'core',title:'Resonanz',intent:'Synthetische Konzeptidee',primarySchoolId:'arcane',schoolKind:'magic',profile:{trigger:'cast',target:'object',operations:[{capabilityId:'new-engine',operationId:'resonate'}],contexts:['world'],counterIds:['dispel'],limits:{range:2},resourceCosts:{mana:3},scalingId:'rank'}};
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'arcane',kind:'magic',assetId:'fx_arcane',mentorIds:[]}],capabilities:[{id:'new-engine',status:'planned'}]});
 const publicContent={title:'Resonanz',summary:'Synthetischer Vorschlag',school:'Arkana',mechanics:['Resonanz'],requirements:['Neue Engine'],openQuestions:['Grenzen'],acceptanceCriteria:['Test'],visualRequirements:[]};
 const payload={schemaVersion:1,publicId:'DISC-TEST',category:'innovation-proposal',playability:'not-playable',simulation:'not-fully-simulatable',balance:'not-finalized',score:null,missingCapabilities:['new-engine'],content:publicContent};
 const clone=x=>JSON.parse(JSON.stringify(x));
 function setup({consent=true,ambiguous=false}={}){
  let current={verified:true,ownerId:'P1',runId:'R1',revision:0,epoch:1,save:{hero:{level:1,xp:7},inv:{gold:12},persist:{run_id:'R1',revision:0,ledger:[]}}};
  let index=new Map(),posts=0,request=0,allow=consent;
  const sealNativeSave=(s,c)=>{s.persist.revision=c.revision;s.persist.ledger.push(c.event.kind);return s;};
  const load=async()=>clone(current);
  const compareAndSwap=async x=>{
   if(x.ownerId!==current.ownerId||x.runId!==current.runId||x.epoch!==current.epoch||x.expectedRevision!==current.revision||x.uniqueKey&&index.has(x.uniqueKey))return false;
   if(x.uniqueKey)index.set(x.uniqueKey,{verified:true,key:x.uniqueKey,ownerId:x.ownerId,runId:x.runId});
   current={...current,revision:x.revision,save:clone(x.save)};return true;
  };
  const makeService=()=>createDiscoveryService(createNativeSavePorts({
   authenticate:async s=>s==='player'?{actorId:'P1',roles:[]}:s==='admin'?{actorId:'A1',roles:['discovery-admin']}:null,
   locate:async actor=>({verified:true,principalId:actor.actorId,ownerId:'P1',runId:'R1',adminAuthorized:actor.actorId==='A1'}),
   load,compareAndSwap,sealNativeSave,authorizeWrite:async()=>true,
   resolveEvidence:async({state})=>{
    const stamp={discoveryId:state?.id,ownerId:'P1',discoveryRevision:state?.revision,catalogRevision:'r1'};
    return {registry,proof:{...stamp,researchComplete:true,duplicateReviewPassed:true},conceptChecks:{...stamp,gates:Object.fromEntries(conceptGates.map(k=>[k,'pass']))},publicId:'DISC-TEST',publicContent,publicReview:{publicPayload:JSON.stringify(payload),consent:allow,privacyPassed:true,deduplicated:true,rateLimitPassed:true,dedupeKey:'public-1'},gatewayPolicy:{enabled:true,repository:'Kuiki86/Valcrest'},developerDecision:{...stamp,confirmed:true,decisionId:'admin1',action:'accept-development'}};
   }
  }));
  const worker=createNativeOutboxPorts({locateOutbox:async key=>index.get(key)??null,load,compareAndSwap,sealNativeSave,authorizeWorker:async()=>({verified:true,principalId:'WORKER'}),authorizePublic:async x=>({approved:allow,leaseId:x.leaseId,publicPayload:x.publicPayload})});
  const transport=createIssueTransport({token:async()=>'synthetic-installation-token',fetch:async(url,options)=>{posts++;A.equal(url,'https://api.github.com/repos/Kuiki86/Valcrest/issues');const body=JSON.parse(options.body);A.ok(body.body.includes('nicht spielbar'));A.equal(body.body.includes('P1'),false);if(ambiguous)throw Error('simulated network loss');return {status:201,json:async()=>({number:101})};}});
  const command=(type,extra={})=>({type,requestId:'request-'+(++request),discoveryId:'D1',expectedSaveRevision:current.revision,expectedRunId:'R1',...extra});
  const exec=(type,extra={},session='player')=>makeService().execute(session,command(type,extra));
  const queue=async()=>{await exec('create',{draft});await exec('classify');await exec('startResearch');await exec('queueProposal');};
  const send=()=>deliverQueued({...worker,transport},'public-1','lease1');
  return {queue,send,exec,current:()=>clone(current),posts:()=>posts,worker,withdraw:()=>{allow=false;current={...current,epoch:current.epoch+1};}};
 }
 return [
 ['native save -> queue -> simulated GitHub -> submission -> development-only approval',async()=>{
  const h=setup();await h.queue();A.equal(h.current().save.discovery.proposals[0].outbox.status,'queued');
  A.equal((await h.send()).issueNumber,101);await h.exec('confirmSubmission');
  A.equal(h.current().save.discovery.records[0].submission.issueNumber,101);
  await h.exec('developerDecision',{},'admin');
  const s=h.current().save;A.equal(s.discovery.records[0].stage,'submitted');A.equal(s.discovery.records[0].innovationDecision.action,'accept-development');
  A.equal(s.hero.xp,7);A.equal(s.inv.gold,12);A.equal(s.spellcraft,undefined);A.equal(h.posts(),1);
 }],
 ['restarted service does not duplicate sent issue',async()=>{const h=setup();await h.queue();await h.send();A.equal((await h.send()).status,'not-queued');await h.exec('confirmSubmission');A.equal(h.posts(),1)}],
 ['withdraw consent after enqueue blocks network',async()=>{const h=setup();await h.queue();h.withdraw();A.equal((await h.send()).status,'failed');A.equal(h.posts(),0);await A.rejects(h.exec('confirmSubmission'))}],
 ['unknown network response does not trigger a retry or submission',async()=>{const h=setup({ambiguous:true});await h.queue();A.equal((await h.send()).status,'reconcile');A.equal((await h.send()).status,'not-queued');await A.rejects(h.exec('confirmSubmission'));A.equal(h.posts(),1)}],
 ['ordinary player cannot approve submitted innovation',async()=>{const h=setup();await h.queue();await h.send();await h.exec('confirmSubmission');await A.rejects(h.exec('developerDecision'));A.equal(h.current().save.discovery.records[0].innovationDecision,undefined)}]
 ];
}
for(const [name,fn] of hostFlowCases({createRegistry,createDiscoveryService,createNativeSavePorts,createNativeOutboxPorts,deliverQueued,createIssueTransport,conceptGates},A)) test(name,fn);
