import {planMasteryMigration,verifyMasteryReceipt} from './mastery.mjs';
// W11 Discovery-side approval and receipt projection. Character migration remains in Spellcraft ports/host.js.
function createIntegrationModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const rev=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
 const copy=x=>JSON.parse(JSON.stringify(x));
 // Only for authenticated host-side composition. No character mastery changes here.
 function prepareMigration({discovery,experimental,official,approval,context,mastery}){
  if(!discovery||!experimental||!official||!approval||!context)throw Error("migration inputs");
  const deny=reason=>({status:"blocked",reason});
  if(discovery.stage!=="approved")return deny("developer-approval");
  if(!id(discovery.id)||!id(discovery.ownerId)||!rev(discovery.revision)||!id(context.catalogRevision)||!rev(context.saveRevision)||!id(context.actorId)||context.actorId!==discovery.ownerId)return deny("identity");
  if(context.inCombat!==false||approval.activeEffects!==false)return deny("active-combat-or-effects");
  if(experimental.ownerId!==context.actorId||experimental.discoveryId!==discovery.id||!id(experimental.profileId)||!rev(experimental.discoveryRevision))return deny("experimental-binding");
  if(approval.confirmed!==true||approval.ownerId!==context.actorId||approval.discoveryId!==discovery.id||approval.discoveryRevision!==experimental.discoveryRevision||approval.profileId!==experimental.profileId||approval.catalogRevision!==context.catalogRevision||approval.effectId!==official.id||approval.officialDigest!==official.digest||!id(official.digest)||!id(official.id))return deny("approval-binding");
  if(!discovery.integrationApproval||discovery.integrationApproval.effectId!==official.id||discovery.integrationApproval.officialDigest!==official.digest||discovery.integrationApproval.catalogRevision!==context.catalogRevision||discovery.integrationApproval.experimentalRevision!==experimental.discoveryRevision||discovery.integrationApproval.profileId!==experimental.profileId)return deny("discovery-approval-binding");
  if(official.status!=="implemented"||official.kind!=="fusion"||official.catalogRevision!==context.catalogRevision)return deny("official-not-deployed");
  if(!Number.isSafeInteger(experimental.rank)||experimental.rank<1||!Number.isSafeInteger(official.maxRank)||official.maxRank<1)return deny("incompatible-mastery");
  if(!id(context.requestId))return deny("request-id");
  let masteryPlan=null;
  if(mastery!==undefined||experimental.progress!=null||approval.compatible!==true||experimental.rank>official.maxRank){
   if(context.reserveMigrationSupported!==true)return deny("reserve-host-not-supported");
   if(!mastery?.mapping||mastery.mapping.decisionId!==approval.masteryMappingDecisionId||typeof approval.compatible!=="boolean"||(approval.compatible===false&&mastery.mapping.kind!=="reviewed-change"))return deny("mastery-mapping");
   masteryPlan=planMasteryMigration({source:experimental,official,mapping:mastery.mapping,currentRank:mastery.currentRank,context:{...context,activeEffects:approval.activeEffects}});
   if(masteryPlan.status!=="ready")return deny(masteryPlan.reason);
  }
  const binding={discoveryId:discovery.id,ownerId:context.actorId,discoveryRevision:discovery.revision,experimentalRevision:experimental.discoveryRevision,catalogRevision:context.catalogRevision,effectId:official.id,officialDigest:official.digest,minimumRank:masteryPlan?masteryPlan.targetRank:experimental.rank,maxRank:official.maxRank,requestId:context.requestId,expectedRevision:context.saveRevision};
  if(masteryPlan)binding.masteryPlan=masteryPlan;
  return {status:"ready",binding,request:{kind:"migrate",requestId:context.requestId,discoveryId:discovery.id,expectedRevision:context.saveRevision}};
 }
 function finalizeMigration(discovery,binding,hostResult){
  if(!discovery||!binding||!hostResult)throw Error("migration result inputs");
  const r=hostResult.receipt;
  // Host must load receipt by the authenticated actor/request key; this is not signature verification.
  if(!r||r.kind!=="migrate"||r.effectId!==binding.effectId||r.revision!==binding.expectedRevision+1||!Number.isSafeInteger(r.rank)||r.rank<binding.minimumRank||r.rank>binding.maxRank||!id(r.digest)||!id(binding.requestId)||!rev(binding.discoveryRevision)||discovery.id!==binding.discoveryId||discovery.ownerId!==binding.ownerId)throw Error("invalid host receipt");
  if(binding.masteryPlan&&(!verifyMasteryReceipt(binding.masteryPlan,r.masteryReceipt)||r.rank!==binding.masteryPlan.targetRank))throw Error("missing or invalid mastery reserve receipt");
  const integrated={requestId:binding.requestId,receiptDigest:r.digest,effectId:r.effectId,catalogRevision:binding.catalogRevision,rank:r.rank,saveRevision:r.revision};
  if(binding.masteryPlan){integrated.masteryReserveRevision=binding.masteryPlan.reserve.revision;integrated.sourceRank=binding.masteryPlan.reserve.sourceRank;integrated.remainingRanks=binding.masteryPlan.reserve.remainingRanks;}
  if(discovery.stage==="integrated"){
   const old=discovery.integrationReceipt;
   if(!old||Object.keys(old).length!==Object.keys(integrated).length||Object.keys(integrated).some(k=>old[k]!==integrated[k]))throw Error("different integration receipt");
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
 function reopenInnovation(discovery,{expectedRevision,registry,authorization}){
  if(discovery?.stage!=="submitted"||discovery.submission?.category!=="innovation-proposal"||discovery.innovationDecision?.action!=="accept-development"||discovery.revision!==expectedRevision||!rev(expectedRevision))throw Error("innovation not accepted");
  const a=authorization;
  if(!a||a.confirmed!==true||a.ownerId!==discovery.ownerId||a.discoveryId!==discovery.id||a.discoveryRevision!==discovery.revision||a.decisionId!==discovery.innovationDecision.decisionId||a.catalogRevision!==registry?.sourceRevision||registry.complete!==true||registry.sourceRevision===discovery.catalogRevision||!id(registry.sourceRevision))throw Error("innovation deployment not verified");
  const ops=discovery.draft?.profile?.operations;
  if(!Array.isArray(ops)||!ops.length||!registry.checkCapabilities(ops.map(o=>o.capabilityId)).ready)throw Error("innovation capabilities missing");
  const next=copy(discovery);next.innovationHistory=[...(next.innovationHistory??[]),{submission:next.submission,decision:next.innovationDecision,catalogRevision:next.catalogRevision,discoveryRevision:next.revision}];
  next.revision++;next.catalogRevision=registry.sourceRevision;next.stage="candidate";next.researchEvidence=[];next.assessment=null;next.simulation=null;
  delete next.balance;delete next.submission;delete next.innovationDecision;delete next.integrationApproval;
  return next;
 }
 function recordInnovationDecision(discovery,{expectedRevision,developerDecision}){
  if(discovery?.stage!=="submitted"||discovery.submission?.category!=="innovation-proposal"||discovery.revision!==expectedRevision||!rev(expectedRevision)||!id(discovery.id)||!id(discovery.ownerId))throw Error("innovation state");
  const d=developerDecision;
  if(!d||d.confirmed!==true||d.discoveryId!==discovery.id||d.ownerId!==discovery.ownerId||d.discoveryRevision!==discovery.revision||!id(d.decisionId)||!["accept-development","reject"].includes(d.action))throw Error("innovation authority");
  if(discovery.innovationDecision){if(discovery.innovationDecision.decisionId!==d.decisionId||discovery.innovationDecision.action!==d.action)throw Error("innovation already decided");return copy(discovery);}
  const next=copy(discovery);next.innovationDecision={decisionId:d.decisionId,action:d.action};
  if(d.action==="reject")next.stage="rejected";
  // Acceptance authorizes a development backlog item only, not a spell, cast or mastery.
  return next;
 }
 function recordApproval(discovery,{expectedRevision,developerDecision,official}){
  if(!discovery||discovery.stage!=="submitted"||discovery.revision!==expectedRevision||!rev(expectedRevision)||!id(discovery.id)||!id(discovery.ownerId))throw Error("stale approval");
  if(!developerDecision||developerDecision.confirmed!==true||developerDecision.discoveryId!==discovery.id||developerDecision.discoveryRevision!==discovery.revision||developerDecision.ownerId!==discovery.ownerId||!id(developerDecision.decisionId)||!["approve","reject"].includes(developerDecision.action))throw Error("developer authority");
  // Approval does not edit the ability; preserve content-revision evidence. Host CAS guards workflow changes.
  const next=copy(discovery);next.stage=developerDecision.action==="approve"?"approved":"rejected";
  if(next.stage==="approved"){
   if(discovery.submission?.category==="innovation-proposal")throw Error("innovation requires new implementation review");
   if(!official||!id(official.id)||!id(official.digest)||!id(official.catalogRevision)||!id(developerDecision.profileId)||!rev(developerDecision.experimentalRevision))throw Error("official mapping");
   next.integrationApproval={decisionId:developerDecision.decisionId,effectId:official.id,officialDigest:official.digest,catalogRevision:official.catalogRevision,experimentalRevision:developerDecision.experimentalRevision,profileId:developerDecision.profileId};
  }else next.integrationApproval=null;
  return next;
 }
 return {recordSubmission,reopenInnovation,recordInnovationDecision,recordApproval,prepareMigration,finalizeMigration};
}
export const {recordSubmission,reopenInnovation,recordInnovationDecision,recordApproval,prepareMigration,finalizeMigration}=createIntegrationModule();
