// W6/7: comparator and simulation report contracts. No game formula or live simulator is reimplemented.
function createValidationModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const n=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
 const metrics=Object.freeze(["damagePerAction","damagePerResource","controlTurns","affectedTargets","range","duration","resourceCost","actions","cooldown"]);
 const scenarios=Object.freeze(["single-target","group","boss","low-rank","high-rank","resistance","environment","equipment","repeat-cast","save-reload","mode-transition"]);
 function evaluateBalance({discoveryRevision,catalogRevision,profile,comparators,policy}){
  if(!Number.isSafeInteger(discoveryRevision)||discoveryRevision<0||!id(catalogRevision)||!id(policy?.id)||!id(policy?.version)||!Array.isArray(comparators)||!profile||!Array.isArray(policy.requiredMetrics)||!policy.requiredMetrics.length||new Set(policy.requiredMetrics).size!==policy.requiredMetrics.length||!policy.requiredMetrics.every(k=>metrics.includes(k)))throw Error("balance inputs");
  if(!comparators.length)return {status:"missing-comparators",discoveryRevision,catalogRevision,policyId:policy.id,policyVersion:policy.version,findings:[]};
  const seen=new Set();
  for(const c of comparators){
   if(!id(c?.id)||seen.has(c.id)||c.catalogRevision!==catalogRevision||c.status!=="implemented")throw Error("unverified comparator");
   seen.add(c.id);
  }
  const findings=policy.requiredMetrics.map(key=>{
   const range=policy.ranges?.[key],values=comparators.map(c=>c.metrics?.[key]),actual=profile[key];
   if(!n(actual)||values.some(v=>!n(v))||!n(range?.minRatio)||!n(range?.maxRatio)||range.minRatio>range.maxRatio)return {key,status:"missing"};
   const sorted=[...values].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2),median=sorted.length%2?sorted[mid]:(sorted[mid-1]/2+sorted[mid]/2);
   const low=median*range.minRatio,high=median*range.maxRatio;
   if(!Number.isFinite(low)||!Number.isFinite(high))return {key,status:"missing"};
   return {key,actual,median,low,high,status:actual<low?"below":actual>high?"above":"within"};
  });
  return {status:findings.some(f=>f.status==="missing")?"incomplete":findings.some(f=>f.status!=="within")?"adjustment-needed":"within-configured-bounds",discoveryRevision,catalogRevision,policyId:policy.id,policyVersion:policy.version,comparatorIds:[...seen],findings};
 }
 function planSimulation({discoveryId,discoveryRevision,catalogRevision,seeds,requiredScenarios=scenarios}){
  if(!id(discoveryId)||!id(catalogRevision)||!Number.isSafeInteger(discoveryRevision)||discoveryRevision<0||!Array.isArray(seeds)||!seeds.length||seeds.length>128||!seeds.every(s=>Number.isSafeInteger(s)&&s>=0&&s<=4294967295)||new Set(seeds).size!==seeds.length||!Array.isArray(requiredScenarios)||!requiredScenarios.length||new Set(requiredScenarios).size!==requiredScenarios.length||!requiredScenarios.every(s=>scenarios.includes(s)))throw Error("simulation plan");
  return {discoveryId,discoveryRevision,catalogRevision,runs:requiredScenarios.flatMap(scenario=>seeds.map(seed=>({scenario,seed,runId:scenario+":"+seed})))};
 }
 function assessSimulation(plan,receipts){
  if(!Array.isArray(receipts)||!Array.isArray(plan?.runs)||!plan.runs.length)throw Error("receipts");
  const map=new Map(),expected=new Set(plan.runs.map(r=>r.runId));
  if(expected.size!==plan.runs.length)throw Error("duplicate plan");
  for(const r of receipts){
   if(!expected.has(r?.runId)||map.has(r.runId)||r.discoveryId!==plan.discoveryId||r.discoveryRevision!==plan.discoveryRevision||r.catalogRevision!==plan.catalogRevision||!id(r.engineRevision)||!["pass","fail","unsupported"].includes(r.status)||typeof r.liveMutation!=="boolean"||typeof r.rewardGranted!=="boolean")throw Error("invalid receipt");
   map.set(r.runId,r);
  }
  const results=plan.runs.map(run=>{
   const r=map.get(run.runId);
   return {runId:run.runId,status:!r?"missing":r.liveMutation||r.rewardGranted?"fail":r.status};
  });
  return {status:results.some(r=>r.status==="fail")?"failed":results.every(r=>r.status==="pass")?"passed":"incomplete",results,discoveryRevision:plan.discoveryRevision,catalogRevision:plan.catalogRevision};
 }
 return {metrics,scenarios,evaluateBalance,planSimulation,assessSimulation};
}
export const {metrics,scenarios,evaluateBalance,planSimulation,assessSimulation}=createValidationModule();
