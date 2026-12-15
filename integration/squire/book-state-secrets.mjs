// BOOK-02d: state-specific secret gate composed with existing book catalog.
export function createBookStateSecrets(catalog,definitions){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const states=["active","sealed","cleansed"],rules=new Map();
 if(typeof catalog?.lookupPrivate!=="function"||typeof catalog?.project!=="function"||!Array.isArray(definitions))throw TypeError("contract");
 for(const d of definitions){
  if(!id(d?.secretId)||rules.has(d.secretId)||!id(d.curseId)||!Array.isArray(d.states)||!d.states.length||new Set(d.states).size!==d.states.length||!d.states.every(s=>states.includes(s))||typeof d.requiresControl!=="boolean"||typeof d.requiresResearch!=="boolean")throw TypeError("rule");
  if(d.requiresControl&&!d.states.includes("active"))throw TypeError("control requires active curse");
  rules.set(d.secretId,{curseId:d.curseId,states:[...d.states],requiresControl:d.requiresControl,requiresResearch:d.requiresResearch});
 }
 // Native host resolves ownership, item edition, curse instance, current
 // state, and independent verified control/research records. This is only
 // an additional eligibility restriction, never a discovery or reward.
 function eligible(item,secretId,context){
  if(!id(item?.uid)||!id(secretId)||!catalog.lookupPrivate(item,secretId))return false;
  const r=rules.get(secretId);
  if(!r)return true; // ordinary catalog secret; existing inspection still applies
  if(context?.verified!==true||context.itemUid!==item.uid||context.curseId!==r.curseId||!id(context.curseInstanceId)||!r.states.includes(context.status))return false;
  if(r.requiresControl&&(context.status!=="active"||context.controlConfirmed!==true))return false;
  if(r.requiresResearch&&context.researchConfirmed!==true)return false;
  return true;
 }
 // Already acquired annotations remain readable; a state transition does not
 // erase historical learning. Native known IDs, not available IDs, determine
 // projection. Unknown and inaccessible secret identifiers never leave host.
 function project(item,knownIds){
  return catalog.project(item,knownIds);
 }
 return Object.freeze({eligible,project});
}
