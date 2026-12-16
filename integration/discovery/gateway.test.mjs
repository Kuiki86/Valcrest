import {test} from 'node:test';
import A from 'node:assert/strict';
import {enqueue} from './outbox.mjs';
import {formatIssue,createIssueTransport,deliverQueued} from './gateway.mjs';
export function gatewayCases({enqueue,formatIssue,createIssueTransport,deliverQueued},A){
 const p={repository:'Kuiki86/Valcrest',idempotencyKey:'public-1',category:'innovation-proposal',payload:{schemaVersion:1,publicId:'DISC-1',category:'innovation-proposal',playability:'not-playable',simulation:'not-fully-simulatable',balance:'not-finalized',score:null,missingCapabilities:['force-new'],content:{title:'Resonanz @all',summary:'<script> & @team',school:'Arkana',mechanics:['Wirkung'],requirements:['Adapter'],openQuestions:['Grenzen'],acceptanceCriteria:['Test'],visualRequirements:[]}}};
 const run=(fetch,token=async()=>'fixture-token')=>createIssueTransport({fetch,token})(p);
 function worker({outcome={outcome:'created',issueNumber:42},approved=true,conflict=false,postConflict=false,throwTransport=false,payloadChanged=false}={}){
  let row=enqueue(p),calls=0;
  const ports={read:async()=>row,commit:async(key,revision,next)=>{if((conflict&&next.status==='sending')||(postConflict&&row.status==='sending')||row.revision!==revision)return false;row=next;return true;},authorize:async({leaseId,row})=>({approved,leaseId,publicPayload:payloadChanged?'different':JSON.stringify(row.proposal.payload)}),transport:async()=>{calls++;if(throwTransport)throw Error('network');return outcome;}};
  return {go:()=>deliverQueued(ports,p.idempotencyKey,'lease1'),row:()=>row,calls:()=>calls};
 }
 return [
 ['fixed repository',()=>A.throws(()=>formatIssue({...p,repository:'elsewhere/repo'}))],
 ['stable reconciliation marker',()=>A.equal(formatIssue(p).marker,'<!-- valcrest-discovery:public-1 -->')],
 ['innovation explicitly unplayable',()=>A.ok(formatIssue(p).body.includes('nicht spielbar'))],
 ['no false balance score',()=>A.throws(()=>formatIssue({...p,payload:{...p.payload,score:99}}))],
 ['HTML escaped',()=>A.ok(formatIssue(p).body.includes('&lt;script&gt;'))],
 ['mentions neutralized',()=>A.equal(formatIssue(p).body.includes('@team'),false)],
 ['no extra private fields accepted',()=>A.throws(()=>formatIssue({...p,payload:{...p.payload,content:{...p.payload.content,rawChat:'secret'}}}))],
 ['oversized body blocked',()=>A.throws(()=>formatIssue({...p,payload:{...p.payload,content:{...p.payload.content,mechanics:Array(24).fill('x'.repeat(1000)),requirements:Array(24).fill('x'.repeat(1000)),openQuestions:Array(24).fill('x'.repeat(1000))}}}))],
 ['post uses fixed endpoint and auth header',async()=>{const r=await run(async(url,opts)=>{A.equal(url,'https://api.github.com/repos/Kuiki86/Valcrest/issues');A.equal(opts.method,'POST');A.equal(opts.redirect,'error');A.equal(opts.headers.Authorization,'Bearer fixture-token');A.equal(opts.body.includes('fixture-token'),false);return {status:201,json:async()=>({number:42})};});A.equal(r.issueNumber,42)}],
 ['token failure before network retryable',async()=>A.equal((await run(async()=>{throw Error('must not fetch')},async()=>{throw Error('token')})).outcome,'definitely-not-created')],
 ['network error ambiguous',async()=>A.equal((await run(async()=>{throw Error('network')})).outcome,'ambiguous')],
 ['invalid success receipt ambiguous',async()=>A.equal((await run(async()=>({status:201,json:async()=>({})}))).outcome,'ambiguous')],
 ['403 terminal',async()=>A.equal((await run(async()=>({status:403}))).outcome,'permanent-failure')],
 ['5xx ambiguous',async()=>A.equal((await run(async()=>({status:503}))).outcome,'ambiguous')],
 ['worker sends once',async()=>{const w=worker();A.equal((await w.go()).status,'sent');A.equal((await w.go()).status,'not-queued');A.equal(w.calls(),1)}],
 ['revoked consent prevents send',async()=>{const w=worker({approved:false});A.equal((await w.go()).status,'failed');A.equal(w.calls(),0)}],
 ['changed review payload prevents send',async()=>{const w=worker({payloadChanged:true});A.equal((await w.go()).status,'failed');A.equal(w.calls(),0)}],
 ['conflicting claim prevents send',async()=>{const w=worker({conflict:true});A.equal((await w.go()).status,'claim-conflict');A.equal(w.calls(),0)}],
 ['ambiguous response cannot retry automatically',async()=>{const w=worker({outcome:{outcome:'ambiguous'}});A.equal((await w.go()).status,'reconcile');A.equal((await w.go()).status,'not-queued');A.equal(w.calls(),1)}],
 ['transport exception ambiguous',async()=>{const w=worker({throwTransport:true});A.equal((await w.go()).status,'reconcile')}],
 ['post-write conflict needs reconciliation',async()=>{const w=worker({postConflict:true});A.equal((await w.go()).status,'reconciliation-required');A.equal(w.row().status,'sending');A.equal((await w.go()).status,'not-queued')}],
 ['definite pre-write failure returns queue',async()=>{const w=worker({outcome:{outcome:'definitely-not-created'}});A.equal((await w.go()).status,'queued')}],
 ['bad transport receipt remains ambiguous',async()=>{const w=worker({outcome:{outcome:'created',issueNumber:0}});A.equal((await w.go()).status,'reconcile')}]
 ];
}
for(const [name,fn] of gatewayCases({enqueue,formatIssue,createIssueTransport,deliverQueued},A)) test(name,fn);
