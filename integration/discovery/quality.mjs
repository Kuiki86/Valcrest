// Discovery W2: evidence-based assessment; inputs must be produced by trusted host validators, never DM/client scores.
function createQualityModule(){
 const weights=Object.freeze({engineCompatibility:20,lore:15,plausibility:15,balance:15,gameplay:10,originality:10,feasibility:5,synergies:5,counterplay:5});
 const gates=Object.freeze(["identity","catalog","requiredQuestions","exploit","persistence","privacy","simulation","novelty"]);
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const text=x=>typeof x==="string"&&x.trim().length>0&&x.length<=1000;
 const knownSources=["rule","simulation","review"];
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 function evidenceValid(e,revision,catalogRevision){
  return e&&id(e.evidenceId)&&knownSources.includes(e.source)&&e.discoveryRevision===revision&&e.catalogRevision===catalogRevision&&text(e.reason);
 }
 function assessQuality(state, evidence, gateEvidence, currentCatalogRevision){
  if(!state||!Number.isSafeInteger(state.revision)||state.revision<0||!id(state.catalogRevision)||!id(currentCatalogRevision)||!evidence||!gateEvidence)throw Error("assessment inputs");
  const stale=state.catalogRevision!==currentCatalogRevision;
  const criteria=Object.entries(weights).map(([key,weight])=>{
   const e=own(evidence,key)?evidence[key]:null;
   const valid=!stale&&evidenceValid(e,state.revision,state.catalogRevision)&&Number.isInteger(e.rating)&&e.rating>=0&&e.rating<=4;
   return {key,weight,rating:valid?e.rating:null,points:valid?weight*e.rating/4:null,evidenceId:valid?e.evidenceId:null,reason:valid?e.reason:null};
  });
  const checks=gates.map(key=>{
   const e=own(gateEvidence,key)?gateEvidence[key]:null;
   const valid=!stale&&evidenceValid(e,state.revision,state.catalogRevision)&&["pass","fail"].includes(e.status);
   return {key,status:valid?e.status:"missing",evidenceId:valid?e.evidenceId:null};
  });
  const score=criteria.every(c=>c.points!==null)?criteria.reduce((n,c)=>n+c.points,0):null;
  const band=score===null?"unrated":score<40?"revise":score<60?"research":score<75?"experimental":score<85?"prototype":score<95?"qualified":"exceptional";
  return {discoveryRevision:state.revision,catalogRevision:state.catalogRevision,stale,score,band,criteria,checks,readyForReview:!stale&&score!==null&&score>=85&&checks.every(c=>c.status==="pass")};
 }
 return {weights,gates,assessQuality};
}
export const {weights,gates,assessQuality}=createQualityModule();
