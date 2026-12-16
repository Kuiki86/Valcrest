// D04 C: pure revocation plan, no effect-engine duplication. Host authenticates and commits.
function createRevocationModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const rev=x=>Number.isSafeInteger(x)&&x>=0;
 const reasons=Object.freeze({balance:"expire",exploit:"terminate","critical-error":"terminate"});
 const copy=x=>JSON.parse(JSON.stringify(x));
 // Host authenticates decision, persists revocation and advances authorization epoch atomically.
 function classifyRevocation(decision){
  if(!decision||decision.confirmed!==true||!id(decision.decisionId)||!id(decision.discoveryId)||!id(decision.ownerId)||!id(decision.profileId)||!rev(decision.discoveryRevision)||!Object.hasOwn(reasons,decision.reason))throw Error("invalid revocation");
  return {decisionId:decision.decisionId,discoveryId:decision.discoveryId,ownerId:decision.ownerId,profileId:decision.profileId,discoveryRevision:decision.discoveryRevision,reason:decision.reason,mode:reasons[decision.reason],blockNewUses:true,preserveResearch:true,preserveMastery:true};
 }
 function planRevocation(decision,snapshot){
  const policy=classifyRevocation(decision);
  if(!snapshot||!rev(snapshot.saveRevision)||!rev(snapshot.epoch)||snapshot.complete!==true||!Array.isArray(snapshot.effects))return {...policy,status:"blocked-inventory",pauseAffectedProcessing:policy.mode==="terminate",actions:[]};
  const seen=new Set(),actions=[];
  for(const e of snapshot.effects){
   if(!e||!id(e.instanceId)||seen.has(e.instanceId)||!["experimental","official","other"].includes(e.origin))throw Error("invalid effect inventory");
   seen.add(e.instanceId);
   if(e.origin!=="experimental")continue;
   if(![e.ownerId,e.discoveryId,e.profileId].every(id)||!rev(e.discoveryRevision))throw Error("missing provenance");
   if(e.ownerId!==policy.ownerId||e.discoveryId!==policy.discoveryId||e.profileId!==policy.profileId||e.discoveryRevision!==policy.discoveryRevision)continue;
   if(!id(e.engineId)||!id(e.terminationOperationId)||typeof e.active!=="boolean"||typeof e.bounded!=="boolean")throw Error("invalid effect");
   if(!e.active)continue;
   actions.push({instanceId:e.instanceId,engineId:e.engineId,operationId:policy.mode==="terminate"?e.terminationOperationId:null,action:policy.mode==="terminate"?"terminate":e.bounded?"expire":"review-unbounded"});
  }
  actions.sort((a,b)=>a.instanceId.localeCompare(b.instanceId,"en"));
  return {...policy,saveRevision:snapshot.saveRevision,epoch:snapshot.epoch,status:actions.some(a=>a.action==="review-unbounded")?"review-required":actions.some(a=>a.action==="terminate")?"cleanup-required":"no-cleanup-required",pauseAffectedProcessing:actions.some(a=>a.action==="terminate"||a.action==="review-unbounded"),actions};
 }
 function checkCleanup(plan,receipt){
  if(plan?.mode!=="terminate"||plan.status!=="cleanup-required"||!Array.isArray(plan.actions))throw Error("no termination plan");
  const pending=plan.actions.map(a=>a.instanceId);
  if(!receipt||receipt.decisionId!==plan.decisionId||receipt.discoveryId!==plan.discoveryId||receipt.ownerId!==plan.ownerId||receipt.profileId!==plan.profileId||receipt.discoveryRevision!==plan.discoveryRevision||receipt.expectedRevision!==plan.saveRevision||receipt.epoch!==plan.epoch||!rev(receipt.committedRevision)||receipt.committedRevision<=plan.saveRevision||receipt.committed!==true||receipt.researchPreserved!==true||receipt.masteryPreserved!==true||receipt.rewardsGranted!==false||!Array.isArray(receipt.results))return {status:"unconfirmed",pending};
  const expected=new Map(plan.actions.map(a=>[a.instanceId,a]));
  const seen=new Set();
  for(const r of receipt.results){
   const a=expected.get(r?.instanceId);
   if(!a||seen.has(r.instanceId)||r.engineId!==a.engineId||r.operationId!==a.operationId||!["terminated","already-ended"].includes(r.status))return {status:"unconfirmed",pending};
   seen.add(r.instanceId);
  }
  const remaining=pending.filter(i=>!seen.has(i));
  return {status:remaining.length?"incomplete":"confirmed",pending:remaining};
 }
 return {classifyRevocation,planRevocation,checkCleanup};
}
export const {classifyRevocation,planRevocation,checkCleanup}=createRevocationModule();
