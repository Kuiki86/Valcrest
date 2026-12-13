import {planRevocation} from './revocation.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const reasonMap=Object.freeze({balance:'routine',exploit:'exploit','critical-error':'critical-bug'});
const sameOrigin=(e,p)=>e.origin==='experimental'&&e.ownerId===p.ownerId&&e.discoveryId===p.discoveryId&&e.profileId===p.profileId&&e.discoveryRevision===p.discoveryRevision;
// Spellcraft 1.7.22: stage cleanup at the old epoch; persist revocation at nextEpoch.
// This bridge never performs a second cleanup or writes a save.
// The host must persist the decision/epoch and supply complete effect provenance.
export function prepareSpellcraftRevocation({decision,snapshot,context}){
 if(!context||context.actorId!==decision?.ownerId||!id(context.requestId)||!Number.isSafeInteger(context.saveRevision)||context.saveRevision<0||!Number.isSafeInteger(context.epoch)||context.epoch<0||!Number.isSafeInteger(context.epoch+1)||snapshot?.saveRevision!==context.saveRevision||snapshot?.epoch!==context.epoch)throw Error('REVOCATION_CONTEXT');
 const plan=planRevocation(decision,snapshot);
 if(plan.status==='blocked-inventory'||plan.status==='review-required')return {status:'blocked',reason:plan.status,blockNewUses:true,pauseAffectedProcessing:plan.pauseAffectedProcessing};
 if(context.provenanceVerified!==true||context.adapterCoverageVerified!==true)return {status:'blocked',reason:'UNVERIFIED_EFFECT_COVERAGE',blockNewUses:true,pauseAffectedProcessing:plan.mode==='terminate'};
 // Legacy adapters may use actor+discovery. Only a trusted host that has
 // verified the actual profile-scoped engine can allow mixed revisions.
 if(context.profileScopedProvenanceVerified!==true&&snapshot.effects.some(e=>e.origin==='experimental'&&e.active&&e.ownerId===plan.ownerId&&e.discoveryId===plan.discoveryId&&!sameOrigin(e,plan)))return {status:'blocked',reason:'SHARED_ORIGIN_KEY',blockNewUses:true,pauseAffectedProcessing:plan.mode==='terminate'};
 return {status:'ready',plan,request:{kind:'revoke',requestId:context.requestId,discoveryId:decision.discoveryId,expectedRevision:context.saveRevision},order:{verified:true,actorId:decision.ownerId,discoveryId:decision.discoveryId,profileId:decision.profileId,discoveryRevision:decision.discoveryRevision,epoch:context.epoch,requestId:context.requestId,decisionId:plan.decisionId,reason:reasonMap[decision.reason]}};
}
// Aggregate Spellcraft receipt alone does not prove all instances terminated.
// The 1.7.22 engine calls this on its staged save BEFORE the outer CAS.
// A confirmed result here is not a persisted commit or an authorization grant.
export function verifySpellcraftRevocation(prepared,hostResult,after){
 if(prepared?.status!=='ready'||!prepared.plan||!prepared.request)throw Error('REVOCATION_PLAN');
 const p=prepared.plan,r=hostResult?.receipt,critical=p.mode==='terminate';
 if(!r||r.kind!=='revoke'||r.revision!==prepared.request.expectedRevision+1||r.critical!==critical||r.paused===true||!id(r.digest)||!Number.isSafeInteger(r.ended)||r.ended<0||!Number.isSafeInteger(r.adjusted)||r.adjusted<0)return {status:'unconfirmed',blockNewUses:true};
 if(!critical&&(r.ended!==0||r.adjusted!==0))return {status:'unconfirmed',blockNewUses:true};
 if(!after||after.verified!==true||after.complete!==true||!Array.isArray(after.effects)||after.requestId!==prepared.request.requestId||after.ownerId!==p.ownerId||after.discoveryId!==p.discoveryId||after.profileId!==p.profileId||after.discoveryRevision!==p.discoveryRevision||after.saveRevision!==r.revision||after.epoch!==prepared.order.epoch||after.revoked!==true||after.researchPreserved!==true||after.masteryPreserved!==true||after.rewardsGranted!==false)return {status:'unconfirmed',blockNewUses:true};
 try{
  const remaining=planRevocation({...p,confirmed:true},after);
  if(critical&&(remaining.status!=='no-cleanup-required'||remaining.actions.length!==0))return {status:'cleanup-pending',blockNewUses:true,pauseAffectedProcessing:true};
  if(!critical&&(remaining.status!=='no-cleanup-required'||JSON.stringify(remaining.actions)!==JSON.stringify(p.actions)))return {status:'unconfirmed',blockNewUses:true};
 }catch{return critical?{status:'cleanup-pending',blockNewUses:true,pauseAffectedProcessing:true}:{status:'unconfirmed',blockNewUses:true};}
 return {status:'confirmed',blockNewUses:true,pauseAffectedProcessing:false};
}

// Durable confirmation is separate from the pre-CAS engine check. The trusted
// host must reload the committed receipt, revocation marker and full inventory;
// a client flag is never evidence. Do not retry an uncertain mutation blindly.
export function verifyCommittedSpellcraftRevocation(prepared,hostResult,after){
 const unconfirmed={status:'unconfirmed',blockNewUses:true,pauseAffectedProcessing:true};
 const p=prepared?.plan,r=hostResult?.receipt,marker=after?.revocation;
 if(prepared?.status!=='ready'||!p||!r||r.paused!==false||after?.committed!==true||
    after.epoch!==prepared.order.epoch+1||after.decisionId!==p.decisionId||
    marker?.decisionId!==p.decisionId||marker.epoch!==after.epoch||marker.paused!==false||
    marker.critical!==(p.mode==='terminate')||marker.reason!==prepared.order.reason)return unconfirmed;
 const staged=verifySpellcraftRevocation(prepared,hostResult,{...after,epoch:prepared.order.epoch});
 return staged.status==='confirmed'?{...staged,committed:true,epoch:after.epoch,revision:r.revision}:unconfirmed;
}
