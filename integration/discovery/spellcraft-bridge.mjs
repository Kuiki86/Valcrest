import {planRevocation} from './revocation.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const reasonMap=Object.freeze({balance:'routine',exploit:'exploit','critical-error':'critical-bug'});
const sameOrigin=(e,p)=>e.origin==='experimental'&&e.ownerId===p.ownerId&&e.discoveryId===p.discoveryId&&e.profileId===p.profileId&&e.discoveryRevision===p.discoveryRevision;
// Adapt to Spellcraft #142 v1.7.21. This never performs a second cleanup.
// The host must persist the decision/epoch and supply complete effect provenance.
export function prepareSpellcraftRevocation({decision,snapshot,context}){
 if(!context||context.actorId!==decision?.ownerId||!id(context.requestId)||!Number.isSafeInteger(context.saveRevision)||context.saveRevision<0||!Number.isSafeInteger(context.epoch)||context.epoch<0||snapshot?.saveRevision!==context.saveRevision||snapshot?.epoch!==context.epoch)throw Error('REVOCATION_CONTEXT');
 const plan=planRevocation(decision,snapshot);
 if(plan.status==='blocked-inventory'||plan.status==='review-required')return {status:'blocked',reason:plan.status,blockNewUses:true,pauseAffectedProcessing:plan.pauseAffectedProcessing};
 if(context.provenanceVerified!==true||context.adapterCoverageVerified!==true)return {status:'blocked',reason:'UNVERIFIED_EFFECT_COVERAGE',blockNewUses:true,pauseAffectedProcessing:plan.mode==='terminate'};
 // Spellcraft's current key is actor+discovery (not profile revision). Do not
 // use it if another experimental revision shares that key and is still active.
 if(snapshot.effects.some(e=>e.origin==='experimental'&&e.active&&e.ownerId===plan.ownerId&&e.discoveryId===plan.discoveryId&&!sameOrigin(e,plan)))return {status:'blocked',reason:'SHARED_ORIGIN_KEY',blockNewUses:true,pauseAffectedProcessing:plan.mode==='terminate'};
 return {status:'ready',plan,request:{kind:'revoke',requestId:context.requestId,discoveryId:decision.discoveryId,expectedRevision:context.saveRevision},order:{verified:true,actorId:decision.ownerId,discoveryId:decision.discoveryId,profileId:decision.profileId,discoveryRevision:decision.discoveryRevision,epoch:context.epoch,requestId:context.requestId,reason:reasonMap[decision.reason]}};
}
// Aggregate Spellcraft receipt alone does not prove all instances terminated.
// Host supplies a fresh, authenticated inventory of remaining contributions.
export function verifySpellcraftRevocation(prepared,hostResult,after){
 if(prepared?.status!=='ready'||!prepared.plan||!prepared.request)throw Error('REVOCATION_PLAN');
 const p=prepared.plan,r=hostResult?.receipt,critical=p.mode==='terminate';
 if(!r||r.kind!=='revoke'||r.revision!==prepared.request.expectedRevision+1||r.critical!==critical||!id(r.digest)||!Number.isSafeInteger(r.ended)||r.ended<0||!Number.isSafeInteger(r.adjusted)||r.adjusted<0)return {status:'unconfirmed',blockNewUses:true};
 if(!critical&&(r.ended!==0||r.adjusted!==0))return {status:'unconfirmed',blockNewUses:true};
 if(!after||after.verified!==true||after.requestId!==prepared.request.requestId||after.ownerId!==p.ownerId||after.discoveryId!==p.discoveryId||after.profileId!==p.profileId||after.discoveryRevision!==p.discoveryRevision||after.saveRevision!==r.revision||after.epoch!==prepared.order.epoch||after.revoked!==true||after.researchPreserved!==true||after.masteryPreserved!==true||after.rewardsGranted!==false)return {status:'unconfirmed',blockNewUses:true};
 if(critical){
  try{const remaining=planRevocation({...p,confirmed:true},after);if(remaining.status!=='no-cleanup-required'||remaining.actions.length!==0)return {status:'cleanup-pending',blockNewUses:true,pauseAffectedProcessing:true};}
  catch{return {status:'cleanup-pending',blockNewUses:true,pauseAffectedProcessing:true};}
 }
 return {status:'confirmed',blockNewUses:true,pauseAffectedProcessing:false};
}
