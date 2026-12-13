import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recordSubmission,recordApproval,prepareMigration,finalizeMigration} from './integration.mjs';
function cases({recordSubmission,recordApproval,prepareMigration,finalizeMigration},a){
 const initial={id:"D1",ownerId:"P1",revision:4,stage:"submitted",draft:{title:"Hydroklinge"}};
 const official={id:"pair:001:002",digest:"hash123",catalogRevision:"r2",status:"implemented",kind:"fusion",maxRank:4};
 const decision={confirmed:true,action:"approve",discoveryId:"D1",ownerId:"P1",discoveryRevision:4,decisionId:"decision1",profileId:"exp1",experimentalRevision:3};
 const discovery=recordApproval(initial,{expectedRevision:4,developerDecision:decision,official});
 const experimental={ownerId:"P1",discoveryId:"D1",profileId:"exp1",discoveryRevision:3,rank:3};
 const approval={...decision,discoveryRevision:3,catalogRevision:"r2",effectId:official.id,officialDigest:official.digest,compatible:true,activeEffects:false};
 const context={actorId:"P1",catalogRevision:"r2",saveRevision:7,inCombat:false,requestId:"mig1"};
 const make=(over={})=>prepareMigration({discovery,experimental,official,approval,context,...over});
 const result={replayed:false,receipt:{kind:"migrate",effectId:official.id,rank:3,revision:8,digest:"receipt1"}};
 const submissionDraft={...initial,stage:"review_ready",catalogRevision:"r1"};
 const privateBinding={discoveryId:"D1",ownerId:"P1",discoveryRevision:4,catalogRevision:"r1",publicId:"DISC-1",category:"implementation-proposal",idempotencyKey:"key1"};
 const sent={status:"sent",issueNumber:3,proposal:{repository:"Kuiki86/Valcrest",category:"implementation-proposal",idempotencyKey:"key1",payload:{publicId:"DISC-1"}}};
 const submit=(s=submissionDraft,over={})=>recordSubmission(s,{expectedRevision:4,privateBinding,outbox:sent,...over});
 const done=()=>finalizeMigration(discovery,make().binding,result);
 return [
 ["sent issue moves to submitted",()=>a.equal(submit().discovery.stage,"submitted")],
 ["submission preserves content revision",()=>a.equal(submit().discovery.revision,4)],
 ["queued is not submitted",()=>a.throws(()=>submit(submissionDraft,{outbox:{...sent,status:"queued"}}))],
 ["wrong private binding blocked",()=>a.throws(()=>submit(submissionDraft,{privateBinding:{...privateBinding,ownerId:"P2"}}))],
 ["wrong issue public ID blocked",()=>a.throws(()=>submit(submissionDraft,{privateBinding:{...privateBinding,publicId:"DISC-2"}}))],
 ["submission replay",()=>a.equal(submit(submit().discovery).status,"replayed")],
 ["different issue replay blocked",()=>a.throws(()=>submit(submit().discovery,{outbox:{...sent,issueNumber:9}}))],
 ["approval does not integrate",()=>a.equal(discovery.stage,"approved")],
 ["approval preserves content revision",()=>a.equal(discovery.revision,4)],
 ["approval leaves original untouched",()=>a.equal(initial.stage,"submitted")],
 ["reject is separate",()=>a.equal(recordApproval(initial,{expectedRevision:4,developerDecision:{...decision,action:"reject"}}).stage,"rejected")],
 ["foreign approval blocked",()=>a.throws(()=>recordApproval(initial,{expectedRevision:4,developerDecision:{...decision,ownerId:"P2"},official}))],
 ["stale approval blocked",()=>a.throws(()=>recordApproval(initial,{expectedRevision:3,developerDecision:decision,official}))],
 ["ready for host",()=>a.equal(make().status,"ready")],
 ["exact host request shape",()=>a.equal(JSON.stringify(make().request),JSON.stringify({kind:"migrate",requestId:"mig1",discoveryId:"D1",expectedRevision:7}))],
 ["active combat blocked",()=>a.equal(make({context:{...context,inCombat:true}}).status,"blocked")],
 ["active effects blocked",()=>a.equal(make({approval:{...approval,activeEffects:true}}).status,"blocked")],
 ["foreign actor blocked",()=>a.equal(make({context:{...context,actorId:"P2"}}).status,"blocked")],
 ["wrong profile blocked",()=>a.equal(make({experimental:{...experimental,profileId:"fake"}}).status,"blocked")],
 ["wrong official digest blocked",()=>a.equal(make({official:{...official,digest:"newhash"}}).status,"blocked")],
 ["changed official catalog blocked",()=>a.equal(make({context:{...context,catalogRevision:"r3"}}).status,"blocked")],
 ["prototype not deployed",()=>a.equal(make({official:{...official,status:"prototype"}}).status,"blocked")],
 ["nonfusion adapter not supported",()=>a.equal(make({official:{...official,kind:"tactic"}}).status,"blocked")],
 ["incompatible mastery preserved",()=>{const v=make({official:{...official,maxRank:2}});a.equal(v.reason,"incompatible-mastery");a.equal(experimental.rank,3)}],
 ["explicit incompatibility blocked",()=>a.equal(make({approval:{...approval,compatible:false}}).status,"blocked")],
 ["unapproved discovery blocked",()=>a.equal(make({discovery:initial}).status,"blocked")],
 ["successful receipt integrates",()=>a.equal(done().discovery.stage,"integrated")],
 ["mastery preserved",()=>a.equal(done().discovery.integrationReceipt.rank,3)],
 ["higher existing official rank accepted",()=>a.equal(finalizeMigration(discovery,make().binding,{receipt:{...result.receipt,rank:4}}).discovery.integrationReceipt.rank,4)],
 ["lower rank rejected",()=>a.throws(()=>finalizeMigration(discovery,make().binding,{receipt:{...result.receipt,rank:2}}))],
 ["wrong receipt revision rejected",()=>a.throws(()=>finalizeMigration(discovery,make().binding,{receipt:{...result.receipt,revision:9}}))],
 ["wrong receipt effect rejected",()=>a.throws(()=>finalizeMigration(discovery,make().binding,{receipt:{...result.receipt,effectId:"other"}}))],
 ["replay no additional revision",()=>{const n=done().discovery;const replay=finalizeMigration(n,make().binding,{...result,replayed:true});a.equal(replay.status,"replayed");a.equal(replay.discovery.revision,n.revision)}],
 ["different receipt on replay rejected",()=>a.throws(()=>finalizeMigration(done().discovery,make().binding,{receipt:{...result.receipt,digest:"other"}}))],
 ["new discovery revision rejected",()=>a.throws(()=>finalizeMigration({...discovery,revision:6},make().binding,result))],
 ["no extra progression fields",()=>a.equal(Object.hasOwn(done().discovery,"xp"),false)]
 ];
}
for(const [name,fn] of cases({recordSubmission,recordApproval,prepareMigration,finalizeMigration},assert)) test(name,fn);
