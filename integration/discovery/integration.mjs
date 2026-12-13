// W11 Discovery-side approval and receipt projection. Character migration remains in Spellcraft ports/host.js.
function createIntegrationModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const rev=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
 const copy=x=>JSON.parse(JSON.stringify(x));
 // Only for authenticated host-side composition. No character mastery changes here.
 function prepareMigration({discovery,experimental,official,approval,context}){
  if(!discovery||!experimental||!official||!approval||!context)throw Error("migration inputs");
  const deny=reason=>({status:"blocked",reason});
  if(discovery.stage!=="approved")return deny("developer-approval");
  if(!id(discovery.id)||!id(discovery.ownerId)||!rev(discovery.revision)||!id(context.catalogRevision)||!rev(context.saveRevision)||!id(context.actorId)||context.actorId!==discovery.ownerId)return deny("identity");
  if(context.inCombat!==false||approval.activeEffects!==false)return deny("active-combat-or-effects");
  if(experimental.ownerId!==context.actorId||experimental.discoveryId!==discovery.id||!id(experimental.profileId)||!rev(experimental.discoveryRevision))return deny("experimental-binding");
  if(approval.confirmed!==true||approval.ownerId!==context.actorId||approval.discoveryId!==discovery.id||approval.discoveryRevision!==experimental.discoveryRevision||approval.profileId!==experimental.profileId||approval.catalogRevision!==context.catalogRevision||approval.effectId!==official.id||approval.officialDigest!==official.digest||!id(official.digest)||!id(official.id))return deny("approval-binding");
  if(!discovery.integrationApproval||discovery.integrationApproval.effectId!==official.id||discovery.integrationApproval.officialDigest!==official.digest||discovery.integrationApproval.catalogRevision!==context.catalogRevision||discovery.integrationApproval.experimentalRevision!==experimental.discoveryRevision||discovery.integrationApproval.profileId!==experimental.profileId)return deny("discovery-approval-binding");
  if(official.status!=="implemented"||official.kind!=="fusion"||official.catalogRevision!==context.catalogRevision)return deny("official-not-deployed");
  if(approval.compatible!==true||!Number.isSafeInteger(experimental.rank)||experimental.rank<1||!Number.isSafeInteger(official.maxRank)||experimental.rank>official.maxRank)return deny("incompatible-mastery");
  if(!id(context.requestId))return deny("request-id");
  return {status:"ready",binding:{discoveryId:discovery.id,ownerId:context.actorId,discoveryRevision:discovery.revision,experimentalRevision:experimental.discoveryRevision,catalogRevision:context.catalogRevision,effectId:official.id,officialDigest:official.digest,minimumRank:experimental.rank,maxRank:official.maxRank,requestId:context.requestId,expectedRevision:context.saveRevision},request:{kind:"migrate",requestId:context.requestId,discoveryId:discovery.id,expectedRevision:context.saveRevision}};
 }
 function finalizeMigration(discovery,binding,hostResult){
  if(!discovery||!binding||!hostResult)throw Error("migration result inputs");
  const r=hostResult.receipt;
  // Host must load receipt by the authenticated actor/request key; this is not signature verification.
  if(!r||r.kind!=="migrate"||r.effectId!==binding.effectId||r.revision!==binding.expectedRevision+1||!Number.isSafeInteger(r.rank)||r.rank<binding.minimumRank||r.rank>binding.maxRank||!id(r.digest)||!id(binding.requestId)||!rev(binding.discoveryRevision)||discovery.id!==binding.discoveryId||discovery.ownerId!==binding.ownerId)throw Error("invalid host receipt");
  const integrated={requestId:binding.requestId,receiptDigest:r.digest,effectId:r.effectId,catalogRevision:binding.catalogRevision,rank:r.rank,saveRevision:r.revision};
  if(discovery.stage==="integrated"){
   const old=discovery.integrationReceipt;
   if(!old||Object.keys(integrated).some(k=>old[k]!==integrated[k]))throw Error("different integration receipt");
   return {status:"replayed",discovery:copy(discovery)};
  }
  if(discovery.stage!=="approved"||discovery.revision!==binding.discoveryRevision||!rev(discovery.revision)||discovery.integrationApproval?.effectId!==binding.effectId||discovery.integrationApproval?.officialDigest!==binding.officialDigest||discovery.integrationApproval?.catalogRevision!==binding.catalogRevision||discovery.integrationApproval?.experimentalRevision!==binding.experimentalRevision)throw Error("stale discovery approval");
  const next=copy(discovery);next.stage="integrated";next.revision++;next.integrationReceipt=integrated;
  // No XP, unlock or mastery writes. Host already performed all character changes.
  return {status:"integrated",discovery:next};
 }
 function recordSubmission(discovery,{expectedRevision,privateBinding,outbox}){
  if(!discovery||discovery.revision!==expectedRevision||!rev(expectedRevision)||!id(discovery.id)||!id(discovery.ownerId))throw Error("stale submission");
  const p=outbox?.proposal,b=privateBinding;
  if(!b||b.discoveryId!==discovery.id||b.ownerId!==discovery.ownerId||b.discoveryRevision!==discovery.revision||b.catalogRevision!==discovery.catalogRevision||outbox?.status!=="sent"||!Number.isSafeInteger(outbox.issueNumber)||outbox.issueNumber<=0||p?.repository!=="Kuiki86/Valcrest"||p.idempotencyKey!==b.idempotencyKey||p.payload?.publicId!==b.publicId||p.category!==b.category||!id(b.publicId)||!id(b.idempotencyKey)||!["implementation-proposal","innovation-proposal"].includes(b.category))throw Error("submission binding");
  const submission={publicId:b.publicId,category:b.category,issueNumber:outbox.issueNumber,idempotencyKey:b.idempotencyKey};
  if(discovery.stage==="submitted"){
   if(!discovery.submission||Object.keys(submission).some(k=>submission[k]!==discovery.submission[k]))throw Error("different submission");
   return {status:"replayed",discovery:copy(discovery)};
  }
  if(b.category==="implementation-proposal"?discovery.stage!=="review_ready":!["classified","researching","balancing","simulated","review_ready"].includes(discovery.stage))throw Error("submission stage");
  const next=copy(discovery);next.stage="submitted";next.submission=submission;
  // Submission changes workflow, not ability content. Keep proof revision valid; host CAS uses save revision.
  return {status:"submitted",discovery:next};
 }
 function recordApproval(discovery,{expectedRevision,developerDecision,official}){
  if(!discovery||discovery.stage!=="submitted"||discovery.revision!==expectedRevision||!rev(expectedRevision)||!id(discovery.id)||!id(discovery.ownerId))throw Error("stale approval");
  if(!developerDecision||developerDecision.confirmed!==true||developerDecision.discoveryId!==discovery.id||developerDecision.discoveryRevision!==discovery.revision||developerDecision.ownerId!==discovery.ownerId||!id(developerDecision.decisionId)||!["approve","reject"].includes(developerDecision.action))throw Error("developer authority");
  // Approval does not edit the ability; preserve content-revision evidence. Host CAS guards workflow changes.
  const next=copy(discovery);next.stage=developerDecision.action==="approve"?"approved":"rejected";
  if(next.stage==="approved"){
   if(!official||!id(official.id)||!id(official.digest)||!id(official.catalogRevision)||!id(developerDecision.profileId)||!rev(developerDecision.experimentalRevision))throw Error("official mapping");
   next.integrationApproval={decisionId:developerDecision.decisionId,effectId:official.id,officialDigest:official.digest,catalogRevision:official.catalogRevision,experimentalRevision:developerDecision.experimentalRevision,profileId:developerDecision.profileId};
  }else next.integrationApproval=null;
  return next;
 }
 return {recordSubmission,recordApproval,prepareMigration,finalizeMigration};
}
export const {recordSubmission,recordApproval,prepareMigration,finalizeMigration}=createIntegrationModule();
