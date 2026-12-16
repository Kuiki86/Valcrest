import test from 'node:test';
import A from 'node:assert/strict';
import {publicPayloadDigest,verifyPublicPreview} from './proposal-consent.mjs';
import {createDiscoveryService} from './workflow.mjs';
test('exact public bytes are revision-bound, including public identifier and metadata',()=>{
 const p={publicId:'D1',content:{summary:'redigiert'},score:null},d=publicPayloadDigest(p);
 A.equal(d.length,64);A.equal(verifyPublicPreview(d,p),true);
 for(const q of [{...p,publicId:'D2'},{...p,score:90},{...p,content:{summary:'geändert'}}])A.equal(verifyPublicPreview(d,q),false);
 A.equal(verifyPublicPreview('bad',p),false);
});
test('runtime queue requires digest before any authorization or write',async()=>{
 let calls=0;const api=createDiscoveryService({authenticate:async()=>{calls++;return null},read:async()=>{},commit:async()=>{},verifyPublicPreview});
 const command={type:'queueProposal',requestId:'r1',discoveryId:'D1',expectedSaveRevision:7};
 await A.rejects(api.execute('x',command),/PUBLIC_PREVIEW_COMMAND/);A.equal(calls,0);
 await A.rejects(api.execute('x',{...command,type:'classify',publicPreviewDigest:'a'.repeat(64)}),/PUBLIC_PREVIEW_COMMAND/);A.equal(calls,0);
});

import {createRegistry} from './registry.mjs';
import {createDiscovery} from './discovery.mjs';
import {routeProposal,preparePublicProposal,conceptGates} from './proposal.mjs';
function queueFixture(){
 const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[{id:'arc',kind:'magic',assetId:'fx_arc',mentorIds:[]}],capabilities:[{id:'future',status:'planned'}]});
 const state={...createDiscovery({discoveryId:'D1',ownerId:'P1',draft:{kind:'core',title:'Kraft',intent:'Idee',primarySchoolId:'arc',schoolKind:'magic',profile:{trigger:'cast',target:'enemy',operations:[{capabilityId:'future',operationId:'push'}],contexts:['combat']}},catalogRevision:'r1'}),stage:'researching'};
 const stamp={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1'};
 const proof={...stamp,researchComplete:true,duplicateReviewPassed:true};
 const conceptChecks={...stamp,gates:Object.fromEntries(conceptGates.map(k=>[k,'pass']))};
 const publicContent={title:'Kraft',summary:'Redigierte Idee',school:'Arkana',mechanics:['Kraftfeld'],requirements:['Adapter'],openQuestions:['Grenzen'],acceptanceCriteria:['Test'],visualRequirements:[]};
 const gatewayPolicy={enabled:true,repository:'Kuiki86/Valcrest'};
 const route=routeProposal({state,registry,proof,conceptChecks});
 const payload={schemaVersion:1,publicId:'DISC-1',category:'innovation-proposal',playability:'not-playable',simulation:'not-fully-simulatable',balance:'not-finalized',score:null,missingCapabilities:['future'],content:publicContent};
 const publicReview={publicPayload:JSON.stringify(payload),consent:true,privacyPassed:true,deduplicated:true,rateLimitPassed:true,dedupeKey:'PUB1'};
 const proposal=preparePublicProposal({route,publicId:'DISC-1',publicContent,review:publicReview,policy:gatewayPolicy});
 let prior=null,writes=0,revision=7,outbox=null;
 const api=createDiscoveryService({verifyPublicPreview,authenticate:async()=>({actorId:'P1'}),read:async()=>({principalId:'P1',actorId:'P1',state,registry,proof,conceptChecks,publicId:'DISC-1',publicContent,publicReview,gatewayPolicy,saveRevision:revision,epoch:1,priorReceipt:prior}),commit:async x=>{writes++;prior=x.receipt;outbox=x.outbox;revision=x.revision;return true;}});
 const q={type:'queueProposal',requestId:'req1',discoveryId:'D1',expectedSaveRevision:7,publicPreviewDigest:publicPayloadDigest(proposal.payload)};
 return {api,q,writes:()=>writes,outbox:()=>outbox,publicReview};
}
test('real workflow rejects changed preview, atomically queues exact reviewed proposal, and replays once',async()=>{
 const f=queueFixture();
 await A.rejects(f.api.execute('player',{...f.q,publicPreviewDigest:'b'.repeat(64)}),/PUBLIC_PREVIEW_CHANGED/);A.equal(f.writes(),0);
 await f.api.execute('player',f.q);A.equal(f.outbox().status,'queued');A.equal(publicPayloadDigest(f.outbox().proposal.payload),f.q.publicPreviewDigest);A.equal(f.writes(),1);
 A.equal((await f.api.execute('player',f.q)).replayed,true);A.equal(f.writes(),1);
 await A.rejects(f.api.execute('player',{...f.q,publicPreviewDigest:'b'.repeat(64)}),/REQUEST_REUSED/);
});
test('matching preview does not replace actual server consent or privacy review',async()=>{
 const f=queueFixture();f.publicReview.consent=false;await A.rejects(f.api.execute('player',f.q),/missing public review/);A.equal(f.writes(),0);
 f.publicReview.consent=true;f.publicReview.privacyPassed=false;await A.rejects(f.api.execute('player',f.q),/missing public review/);A.equal(f.writes(),0);
});
