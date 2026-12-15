// VIRTUE-03b: isolated route transition planner; no default game policy or native save writes.
export function createFallenTransitions(policy){
 const routes=Object.freeze(["penitent","oathless","shadow","blood","void"]);
 const validRoute=x=>routes.includes(x);
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
 const kinds=["quest","exam","ritual"];
 const edges=new Map();
 if(!Array.isArray(policy))throw TypeError("transition policy");
 for(const p of policy){
  if(!plain(p)||!validRoute(p.from)||!validRoute(p.to)||p.from===p.to||!Array.isArray(p.requirements)||!p.requirements.length)throw TypeError("edge");
  const key=p.from+":"+p.to;
  if(edges.has(key))throw TypeError("duplicate edge");
  const requirementKeys=new Set();
  for(const r of p.requirements){
   if(!plain(r)||!kinds.includes(r.kind)||!id(r.id))throw TypeError("requirement");
   const rk=r.kind+":"+r.id;
   if(requirementKeys.has(rk))throw TypeError("duplicate requirement");
   requirementKeys.add(rk);
  }
  if(!p.requirements.some(r=>r.kind==="quest"||r.kind==="exam"))throw TypeError("missing quest or exam");
  edges.set(key,p.requirements.map(r=>({kind:r.kind,id:r.id})));
 }
 function validState(s){
  return plain(s)&&s.phase===5&&validRoute(s.selectedRouteId)&&Array.isArray(s.eligibleRouteIds)&&new Set(s.eligibleRouteIds).size===s.eligibleRouteIds.length&&s.eligibleRouteIds.every(validRoute);
 }
 // Internal planner, not a client-facing API. Host resolves authoritative
 // evidence, current route, eligibility, and consumption in one native transaction.
 // Output changes only route selection; knowledge is not an output field.
 function plan(s,e){
  if(!validState(s))return {ok:false,reason:"state"};
  if(!plain(e)||e.verified!==true||e.consumed!==false||e.playerConfirmed!==true||!id(e.eventId)||e.from!==s.selectedRouteId||!validRoute(e.to)||e.from===e.to)return {ok:false,reason:"evidence"};
  if(!s.eligibleRouteIds.includes(e.to))return {ok:false,reason:"route-unavailable"};
  const req=edges.get(e.from+":"+e.to);
  if(!req)return {ok:false,reason:"transition-not-configured"};
  if(!Array.isArray(e.proofs))return {ok:false,reason:"proof"};
  const proofIds=new Set(),proofKeys=new Set();
  for(const p of e.proofs){
   if(!plain(p)||p.verified!==true||p.consumed!==false||!kinds.includes(p.kind)||!id(p.id)||!id(p.receiptId)||p.from!==e.from||p.to!==e.to||proofIds.has(p.receiptId)||proofKeys.has(p.kind+":"+p.id))return {ok:false,reason:"proof"};
   proofIds.add(p.receiptId);proofKeys.add(p.kind+":"+p.id);
  }
  if(e.proofs.length!==req.length||!req.every(r=>proofKeys.has(r.kind+":"+r.id)))return {ok:false,reason:"requirements"};
  return {ok:true,routeId:e.to,previousRouteId:e.from,receipt:{eventId:e.eventId,from:e.from,to:e.to,proofReceiptIds:[...proofIds]},recomputeRouteEntitlements:true};
 }
 return Object.freeze({plan});
}
