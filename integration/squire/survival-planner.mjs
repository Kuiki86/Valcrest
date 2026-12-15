// WILD-02a: fictional survival action planning; no real-world safety claims or native mutation.
export function createSurvivalPlanner(policy){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const kinds=["water","food","camp"],methods={water:["filter","boil","purify"],food:["inspect","prepare"],camp:["survey","build"]};
 if(!Array.isArray(policy))throw TypeError("policy");
 const rules=new Map();
 for(const r of policy){
  if(!id(r?.id)||rules.has(r.id)||!kinds.includes(r.kind)||!methods[r.kind].includes(r.method)||!Number.isSafeInteger(r.minutes)||r.minutes<=0||!Array.isArray(r.capabilities)||new Set(r.capabilities).size!==r.capabilities.length||!r.capabilities.every(id)||!Array.isArray(r.addresses)||new Set(r.addresses).size!==r.addresses.length||!r.addresses.every(id))throw TypeError("rule");
  if((r.method==="inspect"||r.method==="survey")&&r.addresses.length)throw TypeError("inspection cannot remove hazards");
  rules.set(r.id,{...r,capabilities:[...r.capabilities],addresses:[...r.addresses]});
 }
 // Private host planner. All hazards, time/cost, capability and result data
 // must come from the authoritative current game context, never the DM/UI.
 function plan(e){
  const no=reason=>({ok:false,reason});
  if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.subjectId)||e.contextConfirmed!==true||e.resourcesConfirmed!==true||e.timeConfirmed!==true||e.probeConfirmed!==true||e.skill!=="Überleben"||typeof e.success!=="boolean")return no("evidence");
  const r=rules.get(e.ruleId);
  if(!r||r.kind!==e.kind||r.method!==e.method)return no("rule");
  if(!Array.isArray(e.capabilities)||!e.capabilities.every(id)||!r.capabilities.every(c=>e.capabilities.includes(c)))return no("capability");
  if(e.hazardsConfirmed!==true||!Array.isArray(e.hazards)||!e.hazards.every(id)||new Set(e.hazards).size!==e.hazards.length)return no("hazards");
  const receipt={eventId:e.eventId,subjectId:e.subjectId,ruleId:e.ruleId,kind:e.kind};
  const base={ok:true,minutes:r.minutes,receipt};
  if(!e.success)return {...base,status:"failed",hazardRemoval:[]};
  if(r.method==="inspect"||r.method==="survey"){
   if(!Array.isArray(e.revealedHazards)||new Set(e.revealedHazards).size!==e.revealedHazards.length||!e.revealedHazards.every(h=>e.hazards.includes(h)))return no("findings");
   return {...base,status:"observed",findings:[...e.revealedHazards],hazardRemoval:[]};
  }
  const removed=e.hazards.filter(h=>r.addresses.includes(h)),remaining=e.hazards.filter(h=>!r.addresses.includes(h));
  return {...base,status:remaining.length?"partially-addressed":"configured-hazards-addressed",hazardRemoval:removed,requiresNativeSafetyReview:true};
 }
 return Object.freeze({plan});
}
