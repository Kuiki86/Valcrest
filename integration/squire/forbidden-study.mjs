// BOOK-02b: neutral knowledge and verified action consequences. Pure host planner.
export function createForbiddenStudyPolicy(definitions){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const kinds=Object.freeze(["book-curse-trigger","pact","ritual","spell"]);
 const domains=Object.freeze(["magical","virtue","reputation"]);
 if(!Array.isArray(definitions))throw new TypeError("definitions");
 const rules=new Map();
 for(const d of definitions){
  if(!id(d?.id)||rules.has(d.id)||!kinds.includes(d.kind)||!id(d.subjectId)||!Array.isArray(d.consequences)||d.consequences.length===0)throw new TypeError("rule");
  const seen=new Set();
  for(const c of d.consequences){
   if(!domains.includes(c?.domain)||!id(c.ref)||seen.has(c.domain+":"+c.ref)||(d.kind==="book-curse-trigger"&&c.domain!=="magical"))throw new TypeError("consequence");
   seen.add(c.domain+":"+c.ref);
  }
  rules.set(d.id,{kind:d.kind,subjectId:d.subjectId,consequences:d.consequences.map(c=>({domain:c.domain,ref:c.ref}))});
 }
 // Private host planner. Event fields must be resolved from native canonical
 // book instance / pact / ritual / cast outcome and existing receipt ledger.
 // A reading event never supplies virtue loss or a magical effect. A cursed
 // object can separately generate a verified actual trigger event.
 // No state mutation, native grants, new save store or automatic moral judgment.
 function plan(event){
  if(event?.kind==="read")return {ok:true,status:"neutral",consequences:[]};
  if(!kinds.includes(event?.kind))return {ok:false,reason:"kind"};
  if(event.verified!==true||event.consumed!==false||!id(event.eventId)||!id(event.subjectId))return {ok:false,reason:"evidence"};
  if(event.kind==="book-curse-trigger"&&(event.curseConfirmed!==true||event.triggered!==true||!id(event.itemUid)))return {ok:false,reason:"curse"};
  if(event.kind==="pact"&&(event.playerConfirmed!==true||event.accepted!==true))return {ok:false,reason:"pact"};
  if(event.kind==="ritual"&&event.activated!==true)return {ok:false,reason:"ritual"};
  if(event.kind==="spell"&&event.applied!==true)return {ok:false,reason:"spell"};
  if(event.ruleId===undefined||event.ruleId===null)return {ok:true,status:"no-configured-consequence",consequences:[]};
  const r=rules.get(event.ruleId);
  if(!r||r.kind!==event.kind||r.subjectId!==event.subjectId)return {ok:false,reason:"rule"};
  // No moral or reputation inference from mere school membership, curse
  // victimhood, or knowledge. Host must separately establish rule applicability.
  if(event.applicable!==true)return {ok:false,reason:"applicability"};
  return {ok:true,status:"planned",consequences:r.consequences.map(c=>({...c})),receipt:{eventId:event.eventId,ruleId:event.ruleId,kind:event.kind,subjectId:event.subjectId,...(event.kind==="book-curse-trigger"?{itemUid:event.itemUid}:{})}};
 }
 return Object.freeze({plan});
}
