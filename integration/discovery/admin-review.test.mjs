import test from 'node:test';
import A from 'node:assert/strict';
import {createAdminReviewService} from './admin-review.mjs';
function fixture(){
 const q={ownerId:'P1',runId:'R1',discoveryId:'D1'};
 const state={id:'D1',ownerId:'P1',revision:2,catalogRevision:'r1',stage:'submitted',submission:{category:'innovation-proposal'},draft:{kind:'core',title:'Kraft',intent:'Idee'}};
 let ctx={principalId:'admin',actorId:'P1',runId:'R1',adminAuthorized:true,saveRevision:7,epoch:1,state,registry:{sourceRevision:'r1'},requireRunBinding:true,developerDecision:{confirmed:true,ownerId:'P1',discoveryId:'D1',discoveryRevision:2,decisionId:'review1',action:'accept-development'}};
 let commits=0;const api=createAdminReviewService({ports:{authenticate:async s=>({actorId:s,roles:s==='admin'?['discovery-admin']:[]}),read:async(a,d,r)=>({...ctx,priorReceipt:ctx.priorReceipt?.requestId===r?ctx.priorReceipt:null}),commit:async i=>{commits++;ctx={...ctx,state:i.state,saveRevision:i.revision,priorReceipt:i.receipt};return true;}},listAuthorized:async()=>[{...q,verified:true,principalId:'admin',label:'Entdeckung'}]});
 return {api,q,command:{...q,expectedSaveRevision:7,decisionId:'review1',confirmed:true},get:()=>ctx,commits:()=>commits};
}
test('only authenticated admin sees and confirms prepared decision; innovation never becomes playable',async()=>{
 const f=fixture();A.equal((await f.api.list('admin')).length,1);const v=await f.api.read('admin',f.q);A.equal(v.preparedDecision.action,'accept-development');A.equal(v.state,undefined);A.equal(v.proof,undefined);
 const first=await f.api.apply('admin',f.command);A.equal(f.get().state.stage,'submitted');A.equal(f.get().state.innovationDecision.action,'accept-development');A.equal(f.get().state.entitlement,undefined);A.equal(f.commits(),1);
 A.deepEqual((await f.api.apply('admin',f.command)).receipt,first.receipt);A.equal(f.commits(),1);
});
test('non-admin and target substitution fail before commit',async()=>{
 const f=fixture();await A.rejects(f.api.list('P1'),/ADMIN_AUTH/);await A.rejects(f.api.read('P1',f.q),/ADMIN_AUTH/);await A.rejects(f.api.apply('P1',f.command),/ADMIN_AUTH/);
 for(const p of [{ownerId:'P2'},{runId:'R2'},{discoveryId:'D2'}])await A.rejects(f.api.apply('admin',{...f.command,...p}),/ADMIN_TARGET/);
 A.equal(f.commits(),0);
});
test('missing confirmation, invented action or changed decision/revision cannot commit',async()=>{
 const f=fixture();for(const p of [{confirmed:false},{action:'approve'},{verified:true}])await A.rejects(f.api.apply('admin',{...f.command,...p}),/ADMIN_CONFIRMATION/);
 await A.rejects(f.api.apply('admin',{...f.command,decisionId:'fake'}),/ADMIN_DECISION_CHANGED/);
 await A.rejects(f.api.apply('admin',{...f.command,expectedSaveRevision:6}),/STALE_SAVE/);A.equal(f.commits(),0);
});
