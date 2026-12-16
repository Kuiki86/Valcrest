import test from 'node:test';
import A from 'node:assert/strict';
import {projectProposalView} from './proposal-view.mjs';
import {buildDiscoveryScreen,makePlayerCommand} from './ui-bridge.mjs';
import {createDiscovery} from './discovery.mjs';
import {createRegistry} from './registry.mjs';
const context={verified:true,ownerId:'P1',runId:'R1',saveRevision:7,epoch:1,catalogRevision:'r1',hostReady:true};
const state={...createDiscovery({discoveryId:'D1',ownerId:'P1',draft:{kind:'core',title:'Kraft',intent:'Idee'},catalogRevision:'r1'}),stage:'researching'};
const stamp={ownerId:'P1',discoveryId:'D1',discoveryRevision:0,catalogRevision:'r1'};
const payload={schemaVersion:1,publicId:'DISC-1',category:'innovation-proposal',playability:'not-playable',simulation:'not-fully-simulatable',balance:'not-finalized',score:null,missingCapabilities:['force-new'],content:{title:'Kraftfeld',summary:'Redigierte Idee',school:'Arkana',mechanics:['Wirkung'],requirements:['Adapter'],openQuestions:['Grenzen'],acceptanceCriteria:['Test'],visualRequirements:[]}};
const preview={...stamp,verified:true,epoch:1,saveRevision:7,privacyPassed:true,publicPreviewDigest:'a'.repeat(64),publicPayload:payload};
const row={binding:{...stamp,idempotencyKey:'private-dedupe',publicId:'DISC-1',category:payload.category},outbox:{status:'sent',leaseId:'PRIVATE-LEASE',issueNumber:42,proposal:{repository:'Kuiki86/Valcrest',idempotencyKey:'private-dedupe',category:payload.category,payload}}};
const registry=createRegistry({version:'1',sourceRevision:'r1',complete:true,schools:[],capabilities:[]});
function screen(over={}){
 return buildDiscoveryScreen({context,registry,discoveries:[state],visibleSchools:[],visibleMentors:[],actionGrants:[{...stamp,verified:true,epoch:1,saveRevision:7,actions:['queueProposal','confirmSubmission']}],...over});
}
test('only current redacted preview is visible and private keys never leave projection',()=>{
 const v=projectProposalView({context,state,preview});A.equal(v.status,'preview');A.equal(v.content.summary,'Redigierte Idee');A.equal(v.publicId,'DISC-1');A.equal(v.publicPreviewDigest,'a'.repeat(64));
 A.equal(projectProposalView({context,state,preview:{...preview,saveRevision:6}}),null);
 A.equal(projectProposalView({context,state,preview:{...preview,privacyPassed:false}}),null);
});
test('verified sent status grants confirmation only; private binding and worker lease never exposed',()=>{
 const s=screen({proposalRows:[row]}),r=s.records[0];A.equal(r.proposal.status,'sent');A.equal(r.proposal.issueNumber,42);A.deepEqual(r.actions,['confirmSubmission']);
 A.equal(JSON.stringify(s).includes('PRIVATE-LEASE'),false);A.equal(JSON.stringify(s).includes('private-dedupe'),false);
 A.equal(makePlayerCommand(s,{type:'confirmSubmission',requestId:'req',discoveryId:'D1'}).type,'confirmSubmission');
});
test('queue blocked unless a redacted preview is present; ambiguous send is not retryable',()=>{
 A.equal(screen().records[0].actions.length,0);
 const ready=screen({proposalPreviews:[preview]});A.deepEqual(ready.records[0].actions,['queueProposal']);A.equal(makePlayerCommand(ready,{type:'queueProposal',requestId:'req',discoveryId:'D1'}).publicPreviewDigest,'a'.repeat(64));
 for(const status of ['queued','sending','reconcile']){const s=screen({proposalRows:[{...row,outbox:{...row.outbox,status}}],proposalPreviews:[preview]});A.equal(s.records[0].proposal.status,status);A.equal(s.records[0].actions.length,0);}
});
test('foreign or ambiguous outbox does not grant confirmation',()=>{
 A.equal(screen({proposalRows:[{...row,binding:{...row.binding,ownerId:'P2'}}]}).records[0].actions.length,0);
 A.equal(screen({proposalRows:[row,row]}).records[0].proposal.status,'unavailable');
 A.equal(screen({proposalRows:[row,row]}).records[0].actions.length,0);
});
