// W10 decision B: separate public proposal routes. Pure validation, no network or credentials.
function createProposalModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const text=(x,max=2000)=>typeof x==="string"&&x.trim().length>0&&x.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x);
 const list=(x,max=24)=>Array.isArray(x)&&x.length<=max&&x.every(v=>text(v,1000));
 const capList=x=>Array.isArray(x)&&x.length>0&&x.length<=32&&x.every(id)&&new Set(x).size===x.length;
 const categories=Object.freeze(["implementation-proposal","innovation-proposal"]);
 const conceptGates=Object.freeze(["identity","catalog","school","research","lore","plausibility","gameplay","technicalDesign","novelty","privacy"]);
 const publicFields=["title","summary","school","mechanics","requirements","openQuestions","acceptanceCriteria","visualRequirements"];
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 function routeProposal({state,registry,proof,assessment,balance,simulation,conceptChecks}){
  if(!state||!registry||!proof)throw Error("proposal inputs");
  const matches=x=>x&&x.discoveryRevision===state.revision&&x.catalogRevision===state.catalogRevision;
  if(!registry.complete||registry.sourceRevision!==state.catalogRevision||!matches(proof)||proof.discoveryId!==state.id||proof.ownerId!==state.ownerId||!["classified","researching","balancing","simulated","review_ready"].includes(state.stage)||proof.researchComplete!==true||proof.duplicateReviewPassed!==true)return {status:"blocked",reason:"research-catalog-or-identity"};
  const school=state.draft?.primarySchoolId&&registry.resolveSchool(state.draft.primarySchoolId,state.draft.schoolKind);
  if(!school||!["resolved","missing-asset"].includes(school.status))return {status:"blocked",reason:"school"};
  const ops=state.draft?.profile?.operations;
  if(!Array.isArray(ops)||!ops.length)return {status:"blocked",reason:"operations"};
  const caps=registry.checkCapabilities(ops.map(o=>o.capabilityId));
  const missing=caps.results.filter(x=>x.status!=="implemented");
  if(caps.ready===true&&missing.length===0){
   if(state.stage!=="review_ready"||!matches(assessment)||assessment.readyForReview!==true||!Number.isFinite(assessment.score)||assessment.score<85||assessment.score>100||!matches(balance)||balance.status!=="within-configured-bounds"||!matches(simulation)||simulation.status!=="passed")return {status:"blocked",reason:"implementation-checks"};
   return {status:"eligible",category:categories[0],playable:true,score:assessment.score,missingCapabilities:[]};
  }
  if(!missing.length||missing.some(x=>!["prototype","planned","unregistered"].includes(x.status)))return {status:"blocked",reason:"unknown-capability"};
  // Missing capabilities need a separate technical review, not a fictional score or simulation.
  if(!matches(conceptChecks)||!conceptChecks.gates||!conceptGates.every(k=>own(conceptChecks.gates,k)&&conceptChecks.gates[k]==="pass"))return {status:"blocked",reason:"concept-checks"};
  return {status:"eligible",category:categories[1],playable:false,score:null,missingCapabilities:missing.map(x=>x.id)};
 }
 function preparePublicProposal({route,publicId,publicContent,review,policy}){
  if(!route||route.status!=="eligible"||!categories.includes(route.category)||!id(publicId)||!policy||policy.enabled!==true||policy.repository!=="Kuiki86/Valcrest")throw Error("proposal disabled or invalid");
  if(!publicContent||Object.keys(publicContent).some(k=>!publicFields.includes(k))||!text(publicContent.title,100)||!text(publicContent.summary)||!text(publicContent.school,120)||!["mechanics","requirements","openQuestions","acceptanceCriteria","visualRequirements"].every(k=>list(publicContent[k]))||!publicContent.requirements.length||!publicContent.acceptanceCriteria.length)throw Error("public fields");
  const concept=route.category===categories[1];
  if(concept?(!capList(route.missingCapabilities)||route.playable!==false||route.score!==null||!publicContent.openQuestions.length):(!Array.isArray(route.missingCapabilities)||route.missingCapabilities.length||route.playable!==true||!Number.isFinite(route.score)||route.score<85||route.score>100))throw Error("route evidence");
  const payload={schemaVersion:1,publicId,category:route.category,playability:concept?"not-playable":"existing-engines-validated",simulation:concept?"not-fully-simulatable":"passed",balance:concept?"not-finalized":"validated",score:concept?null:route.score,missingCapabilities:[...route.missingCapabilities].sort(),content:Object.fromEntries(publicFields.map(k=>[k,publicContent[k]]))};
  const serialized=JSON.stringify(payload);
  // Review must attest to these EXACT bytes, after server-side redaction and consent.
  // Never send the raw character state, player ID, chat, or internal evidence.
  if(!review||review.publicPayload!==serialized||review.consent!==true||review.privacyPassed!==true||review.deduplicated!==true||review.rateLimitPassed!==true||!id(review.dedupeKey))throw Error("missing public review");
  return {repository:policy.repository,category:route.category,idempotencyKey:review.dedupeKey,payload:JSON.parse(serialized)};
 }
 return {categories,conceptGates,routeProposal,preparePublicProposal};
}
export const {categories,conceptGates,routeProposal,preparePublicProposal}=createProposalModule();
