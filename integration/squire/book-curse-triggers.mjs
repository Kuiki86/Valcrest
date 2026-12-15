// BOOK-02c: private trigger and protection planning; no duplicate curse engine.
export function createBookCurseTriggerPolicy(definitions){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const actions=Object.freeze(["touch","open","read-passage","speak-formula","cast-on-book","break-seal","activate-ritual"]);
 const targeted=new Set(actions.slice(2));
 const methods=Object.freeze(["reading","perception","arcane","religion","spell"]);
 const protections=Object.freeze(["ward","seal","cleanse"]);
 const rules=new Map();
 if(!Array.isArray(definitions))throw TypeError("definitions");
 for(const d of definitions){
  if(!id(d?.curseId)||rules.has(d.curseId)||!Array.isArray(d.triggers)||!d.triggers.length||!Array.isArray(d.detection)||!Array.isArray(d.protections))throw TypeError("curse");
  const keys=new Set();
  for(const t of d.triggers){
   if(!actions.includes(t?.action)||(targeted.has(t.action)?!id(t.targetId):t.targetId!==undefined))throw TypeError("trigger");
   const key=t.action+":"+(t.targetId||"");
   if(keys.has(key))throw TypeError("duplicate trigger");keys.add(key);
  }
  if(d.detection.some(m=>!methods.includes(m))||new Set(d.detection).size!==d.detection.length||d.protections.some(p=>!protections.includes(p))||new Set(d.protections).size!==d.protections.length)throw TypeError("method");
  rules.set(d.curseId,{triggers:keys,detection:[...d.detection],protections:[...d.protections]});
 }
 // Private host input only: current item UID, resolved curse instance, status,
 // canonical action and authorized detection/ward outcome. Do not send rule
 // definitions to player/DM. Actual curse, cleansing and persistence are native.
 function evaluate(context,event){
  const no=reason=>({ok:false,reason});
  if(!id(context?.itemUid)||!id(context.curseId)||!id(context.curseInstanceId)||!["active","sealed","cleansed"].includes(context.status))return no("context");
  const r=rules.get(context.curseId);
  if(!r)return no("rule");
  if(event?.verified!==true||event.consumed!==false||!id(event.eventId)||event.itemUid!==context.itemUid||event.curseInstanceId!==context.curseInstanceId)return no("evidence");
  if(event.kind==="inspect"){
   if(!r.detection.includes(event.method)||event.detectionConfirmed!==true)return {ok:true,status:"no-confirmed-hint"};
   return {ok:true,status:"hint",receipt:{eventId:event.eventId,itemUid:context.itemUid,curseInstanceId:context.curseInstanceId,kind:"inspect"}};
  }
  if(event.kind==="protect"){
   if(!r.protections.includes(event.method)||event.protectionConfirmed!==true)return no("protection");
   if(context.status==="cleansed")return no("inactive");
   // A proposal to invoke the existing native mechanism, not a status write.
   return {ok:true,status:"protection-planned",method:event.method,receipt:{eventId:event.eventId,itemUid:context.itemUid,curseInstanceId:context.curseInstanceId,kind:"protect"}};
  }
  if(event.kind!=="action"||!actions.includes(event.action)||(targeted.has(event.action)?!id(event.targetId):event.targetId!==undefined))return no("action");
  if(context.status!=="active")return {ok:true,status:"inactive"};
  if(!r.triggers.has(event.action+":"+(event.targetId||"")))return {ok:true,status:"no-trigger"};
  if(!["unblocked","blocked"].includes(event.wardOutcome))return no("ward-outcome");
  if(event.wardOutcome==="blocked")return {ok:true,status:"blocked",receipt:{eventId:event.eventId,itemUid:context.itemUid,curseInstanceId:context.curseInstanceId,kind:"blocked"}};
  return {ok:true,status:"trigger-candidate",receipt:{eventId:event.eventId,itemUid:context.itemUid,curseInstanceId:context.curseInstanceId,kind:"trigger-candidate"}};
 }
 return Object.freeze({evaluate});
}
