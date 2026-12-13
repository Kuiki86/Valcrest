// W8 decision B: personal experimental entitlement; pure policy, no live execution.
function createExperimentalModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const modes=["combat","world"];
 const same=(state,proof)=>proof&&proof.discoveryId===state.id&&proof.ownerId===state.ownerId&&proof.discoveryRevision===state.revision&&proof.catalogRevision===state.catalogRevision;
 // This is a pure policy calculation, not authentication or a capability token.
 // All proof inputs MUST be loaded and validated by the authoritative host.
 function evaluateExperimental(state,registry,proof,policy){
  const reasons=[];
  const fail=(condition,reason)=>{if(!condition)reasons.push(reason)};
  if(!state||!registry||!policy)throw Error("missing inputs");
  fail(policy.enabled===true,"feature-disabled");
  fail(id(policy.version)&&policy.version===proof?.policyVersion,"policy-revision");
  fail(["simulated","review_ready","submitted","approved"].includes(state.stage),"stage");
  fail(registry.complete===true&&registry.sourceRevision===state.catalogRevision,"catalog-revision");
  fail(same(state,proof),"proof-binding");
  fail(proof?.researchComplete===true,"research");
  fail(proof?.qualityPassed===true,"quality");
  fail(proof?.balancePassed===true,"balance");
  fail(proof?.simulationPassed===true,"simulation");
  fail(proof?.safetyPassed===true,"safety");
  fail(proof?.hostExecutionValidated===true,"host-execution");
  fail(id(proof?.profileId),"unregistered-profile");
  const p=state.draft?.profile;
  const school=state.draft?.primarySchoolId&&registry.resolveSchool(state.draft.primarySchoolId,state.draft.schoolKind);
  fail(school&&["resolved","missing-asset"].includes(school.status),"school");
  fail((state.draft?.secondarySchoolIds??[]).every(s=>["resolved","missing-asset"].includes(registry.resolveSchool(s,state.draft.schoolKind).status)),"secondary-school");
  fail(Array.isArray(p?.operations)&&p.operations.length>0&&registry.checkCapabilities(p.operations.map(o=>o.capabilityId)).ready,"capabilities");
  fail(Array.isArray(proof?.allowedModes)&&proof.allowedModes.length>0&&new Set(proof.allowedModes).size===proof.allowedModes.length&&proof.allowedModes.every(m=>modes.includes(m)&&p?.contexts?.includes(m)&&policy.allowedModes?.includes(m)),"modes");
  if(reasons.length)return {allowed:false,reasons};
  return {allowed:true,reasons:[],entitlement:{schemaVersion:1,kind:"experimental",discoveryId:state.id,ownerId:state.ownerId,discoveryRevision:state.revision,catalogRevision:state.catalogRevision,policyVersion:policy.version,profileId:proof.profileId,allowedModes:[...proof.allowedModes],primarySchoolId:state.draft.primarySchoolId,fallbackAssetId:school.assetId??null}};
 }
 function authorizeExperimentalUse({state,registry,proof,policy,entitlement,actorId,mode,revoked=false}){
  if(revoked!==false)return {allowed:false,reason:"revoked"};
  if(!state||actorId!==state.ownerId||!entitlement||entitlement.ownerId!==actorId)return {allowed:false,reason:"owner"};
  const result=evaluateExperimental(state,registry,proof,policy);
  if(!result.allowed)return {allowed:false,reason:"revalidation",details:result.reasons};
  const e=result.entitlement;
  const keys=["schemaVersion","kind","discoveryId","ownerId","discoveryRevision","catalogRevision","policyVersion","profileId","primarySchoolId"];
  if(keys.some(k=>entitlement[k]!==e[k])||!Array.isArray(entitlement.allowedModes)||entitlement.allowedModes.length!==e.allowedModes.length||!e.allowedModes.every(m=>entitlement.allowedModes.includes(m)))return {allowed:false,reason:"stale-entitlement"};
  if(!e.allowedModes.includes(mode))return {allowed:false,reason:"mode"};
  // Host separately performs normal costs, target, cooldown, mastery, CAS and action checks.
  return {allowed:true,profileId:e.profileId,experimental:true};
 }
 return {evaluateExperimental,authorizeExperimentalUse};
}
export const {evaluateExperimental,authorizeExperimentalUse}=createExperimentalModule();
