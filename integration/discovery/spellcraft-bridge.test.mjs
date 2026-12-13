import {test} from 'node:test';
import A from 'node:assert/strict';
import {prepareSpellcraftRevocation,verifySpellcraftRevocation,verifyCommittedSpellcraftRevocation} from './spellcraft-bridge.mjs';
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

test('1.7.22 binds the decision id and rejects epoch overflow',()=>{
 const decision={confirmed:true,decisionId:'R1',discoveryId:'D1',ownerId:'P1',profileId:'exp1',discoveryRevision:2,reason:'exploit'};
 const snapshot={saveRevision:7,epoch:3,complete:true,effects:[]};
 const context={actorId:'P1',requestId:'req1',saveRevision:7,epoch:3,provenanceVerified:true,adapterCoverageVerified:true};
 A.equal(prepareSpellcraftRevocation({decision,snapshot,context}).order.decisionId,'R1');
 A.throws(()=>prepareSpellcraftRevocation({decision,snapshot:{...snapshot,epoch:Number.MAX_SAFE_INTEGER},context:{...context,epoch:Number.MAX_SAFE_INTEGER}}));
});
const decision1722={confirmed:true,decisionId:'R2',discoveryId:'D1',ownerId:'P1',profileId:'exp1',discoveryRevision:2,reason:'exploit'};
const effect1722={instanceId:'E1',origin:'experimental',ownerId:'P1',discoveryId:'D1',profileId:'exp1',discoveryRevision:2,engineId:'shield',terminationOperationId:'end',active:true,bounded:true};
const snapshot1722={saveRevision:7,epoch:3,complete:true,effects:[effect1722]};
const context1722={actorId:'P1',requestId:'req2',saveRevision:7,epoch:3,provenanceVerified:true,adapterCoverageVerified:true};
const prepared1722=prepareSpellcraftRevocation({decision:decision1722,snapshot:snapshot1722,context:context1722});
const result1722={receipt:{kind:'revoke',revision:8,critical:true,digest:'digest2',ended:1,adjusted:0,paused:false}};
const after1722={verified:true,committed:true,decisionId:'R2',requestId:'req2',ownerId:'P1',discoveryId:'D1',profileId:'exp1',discoveryRevision:2,saveRevision:8,epoch:4,revoked:true,researchPreserved:true,masteryPreserved:true,rewardsGranted:false,complete:true,effects:[],revocation:{decisionId:'R2',epoch:4,critical:true,paused:false,reason:'exploit'}};
test('post-CAS confirmation requires the incremented epoch and persisted marker',()=>{
 A.equal(verifySpellcraftRevocation(prepared1722,result1722,after1722).status,'unconfirmed');
 A.equal(verifyCommittedSpellcraftRevocation(prepared1722,result1722,after1722).committed,true);
 for(const change of [{epoch:3},{committed:false},{decisionId:'other'},{revocation:null},{revocation:{...after1722.revocation,paused:true}},{complete:false},{effects:[effect1722]}]){
  A.equal(verifyCommittedSpellcraftRevocation(prepared1722,result1722,{...after1722,...change}).status,'unconfirmed');
 }
 A.equal(verifyCommittedSpellcraftRevocation(prepared1722,{receipt:{...result1722.receipt,paused:true}},after1722).status,'unconfirmed');
});
test('mixed profile revisions require explicit verified scoped engine coverage',()=>{
 const snapshot={...snapshot1722,effects:[effect1722,{...effect1722,instanceId:'E2',discoveryRevision:1}]};
 A.equal(prepareSpellcraftRevocation({decision:decision1722,snapshot,context:context1722}).status,'blocked');
 const p=prepareSpellcraftRevocation({decision:decision1722,snapshot,context:{...context1722,profileScopedProvenanceVerified:true}});
 A.equal(p.status,'ready');A.deepEqual(p.plan.actions.map(x=>x.instanceId),['E1']);
 A.equal(verifyCommittedSpellcraftRevocation(p,result1722,{...after1722,effects:[snapshot.effects[1]]}).committed,true);
});
test('routine staged confirmation rejects disappearing or incomplete effect inventory',()=>{
 const p=prepareSpellcraftRevocation({decision:{...decision1722,reason:'balance'},snapshot:snapshot1722,context:context1722});
 const r={receipt:{...result1722.receipt,critical:false,ended:0}};
 const after={...after1722,epoch:3,effects:[effect1722]};
 A.equal(verifySpellcraftRevocation(p,r,after).status,'confirmed');
 A.equal(verifySpellcraftRevocation(p,r,{...after,effects:[]}).status,'unconfirmed');
 A.equal(verifySpellcraftRevocation(p,r,{...after,complete:false}).status,'unconfirmed');
});
