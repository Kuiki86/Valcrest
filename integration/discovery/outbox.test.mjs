import {test} from 'node:test';
import assert from 'node:assert/strict';
import {enqueue,transition} from './outbox.mjs';
function cases({enqueue,transition},a){
 const prop={repository:"Kuiki86/Valcrest",idempotencyKey:"public-1",category:"innovation-proposal",payload:{publicId:"DISC-1",category:"innovation-proposal"}};
 const make=()=>enqueue(prop),claim=()=>transition(make(),{type:"claim",expectedRevision:0,leaseId:"L1"});
 const result=(outcome,extra={})=>transition(claim(),{type:"result",expectedRevision:1,leaseId:"L1",outcome,...extra});
 return [
 ["enqueue",()=>a.equal(make().status,"queued")],
 ["copy payload",()=>{const r=make();r.proposal.payload.publicId="other";a.equal(prop.payload.publicId,"DISC-1")}],
 ["claim",()=>a.equal(claim().status,"sending")],
 ["attempt recorded",()=>a.equal(claim().attempts,1)],
 ["creation recorded",()=>a.equal(result("created",{issueNumber:4}).issueNumber,4)],
 ["definite failure retry",()=>a.equal(result("definitely-not-created").status,"queued")],
 ["ambiguous requires reconcile",()=>a.equal(result("ambiguous").status,"reconcile")],
 ["ambiguous cannot claim",()=>a.throws(()=>transition(result("ambiguous"),{type:"claim",expectedRevision:2,leaseId:"L2"}))],
 ["expired claim ambiguous",()=>a.equal(transition(claim(),{type:"lease-expired",expectedRevision:1,leaseId:"L1"}).status,"reconcile")],
 ["reconcile existing issue",()=>a.equal(transition(result("ambiguous"),{type:"reconcile",expectedRevision:2,verified:true,issueNumber:8}).status,"sent")],
 ["reconcile verified absent",()=>a.equal(transition(result("ambiguous"),{type:"reconcile",expectedRevision:2,verified:true,definitelyAbsent:true}).status,"queued")],
 ["unverified reconcile rejected",()=>a.throws(()=>transition(result("ambiguous"),{type:"reconcile",expectedRevision:2,definitelyAbsent:true}))],
 ["stale worker blocked",()=>a.throws(()=>transition(claim(),{type:"result",expectedRevision:0,leaseId:"L1",outcome:"ambiguous"}))],
 ["wrong lease blocked",()=>a.throws(()=>result("ambiguous",{leaseId:"L2"}))],
 ["cancel queued",()=>a.equal(transition(make(),{type:"cancel",expectedRevision:0}).status,"cancelled")],
 ["cannot cancel ambiguous write",()=>a.throws(()=>transition(result("ambiguous"),{type:"cancel",expectedRevision:2}))],
 ["sent terminal",()=>a.throws(()=>transition(result("created",{issueNumber:4}),{type:"claim",expectedRevision:2,leaseId:"L2"}))]
 ];
}
for(const [name,fn] of cases({enqueue,transition},assert)) test(name,fn);
