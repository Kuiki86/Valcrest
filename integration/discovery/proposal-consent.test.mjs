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
