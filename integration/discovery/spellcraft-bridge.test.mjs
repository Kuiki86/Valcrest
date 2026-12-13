import {test} from 'node:test';
import A from 'node:assert/strict';
import {prepareSpellcraftRevocation,verifySpellcraftRevocation} from './spellcraft-bridge.mjs';
export function bridgeCases({prepareSpellcraftRevocation,verifySpellcraftRevocation},A){
 const decision={confirmed:true,decisionId:'R1',discoveryId:'D1',ownerId:'P1',profileId:'exp1',discoveryRevision:2,reason:'exploit'};
 const effect={instanceId:'E1',origin:'experimental',ownerId:'P1',discoveryId:'D1',profileId:'exp1',discoveryRevision:2,engineId:'shield',terminationOperationId:'end',active:true,bounded:true};
 const snapshot={saveRevision:7,epoch:3,complete:true,effects:[effect]};
 const context={actorId:'P1',requestId:'req1',saveRevision:7,epoch:3,provenanceVerified:true,adapterCoverageVerified:true};
 const prepare=(over={})=>prepareSpellcraftRevocation({decision,snapshot,context,...over});
 const result={receipt:{kind:'revoke',revision:8,critical:true,digest:'digest1',ended:1,adjusted:0}};
 const after={verified:true,requestId:'req1',ownerId:'P1',discoveryId:'D1',profileId:'exp1',discoveryRevision:2,saveRevision:8,epoch:3,revoked:true,researchPreserved:true,masteryPreserved:true,rewardsGranted:false,complete:true,effects:[]};
 return [
 ['exact host request',()=>A.equal(JSON.stringify(prepare().request),JSON.stringify({kind:'revoke',requestId:'req1',discoveryId:'D1',expectedRevision:7}))],
 ['normal reason maps',()=>A.equal(prepare({decision:{...decision,reason:'balance'}}).order.reason,'routine')],
 ['critical reason maps',()=>A.equal(prepare({decision:{...decision,reason:'critical-error'}}).order.reason,'critical-bug')],
 ['exploit reason maps',()=>A.equal(prepare().order.reason,'exploit')],
 ['wrong owner rejected',()=>A.throws(()=>prepare({context:{...context,actorId:'P2'}}))],
 ['incomplete inventory blocks',()=>A.equal(prepare({snapshot:{...snapshot,complete:false}}).status,'blocked')],
 ['unverified coverage blocks',()=>A.equal(prepare({context:{...context,adapterCoverageVerified:false}}).status,'blocked')],
 ['shared actor discovery key blocks cross-revision cleanup',()=>A.equal(prepare({snapshot:{...snapshot,effects:[effect,{...effect,instanceId:'E2',discoveryRevision:1}]}}).reason,'SHARED_ORIGIN_KEY')],
 ['unrelated effect allowed',()=>A.equal(prepare({snapshot:{...snapshot,effects:[effect,{...effect,instanceId:'E2',discoveryId:'D2'}]}}).status,'ready')],
 ['aggregate result alone insufficient',()=>A.equal(verifySpellcraftRevocation(prepare(),result,null).status,'unconfirmed')],
 ['clean inventory confirms',()=>A.equal(verifySpellcraftRevocation(prepare(),result,after).status,'confirmed')],
 ['remaining effect keeps cleanup pending',()=>A.equal(verifySpellcraftRevocation(prepare(),result,{...after,effects:[effect]}).status,'cleanup-pending')],
 ['malformed remaining inventory keeps cleanup pending',()=>A.equal(verifySpellcraftRevocation(prepare(),result,{...after,effects:[{...effect,profileId:null}]}).status,'cleanup-pending')],
 ['wrong receipt revision blocks',()=>A.equal(verifySpellcraftRevocation(prepare(),{receipt:{...result.receipt,revision:9}},after).status,'unconfirmed')],
 ['lost mastery blocks',()=>A.equal(verifySpellcraftRevocation(prepare(),result,{...after,masteryPreserved:false}).status,'unconfirmed')],
 ['ordinary revoke does not end effects',()=>{const p=prepare({decision:{...decision,reason:'balance'}});A.equal(verifySpellcraftRevocation(p,{receipt:{...result.receipt,critical:false,ended:0}},{...after,effects:[effect]}).status,'confirmed')}],
 ['ordinary revoke must not remove effects',()=>{const p=prepare({decision:{...decision,reason:'balance'}});A.equal(verifySpellcraftRevocation(p,{receipt:{...result.receipt,critical:false}},after).status,'unconfirmed')}]
 ];
}
for(const [name,fn] of bridgeCases({prepareSpellcraftRevocation,verifySpellcraftRevocation},A)) test(name,fn);
