// WILD-01a: existing RC11 knowledge adapter, not an additional bestiary or save schema.
export function createBestiaryLearning(rc){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 if(typeof rc?.knowledgeTransition!=="function"||typeof rc?.hasKnowledge!=="function"||!Array.isArray(rc?.creatureKnowledgeDefinitions))throw TypeError("existing RC11 knowledge port required");
 // Private planner: native host resolves registered creature and actual probe.
 // Never infer taxonomy or confirmed weakness from name, rumor or player text.
 function plan(old,event){
  const no=reason=>({ok:false,reason});
  if(event?.verified!==true||event.consumed!==false||!id(event.eventId)||!id(event.creatureType)||event.registeredTypeConfirmed!==true||event.probeConfirmed!==true||event.skill!=="Tierkunde"||typeof event.success!=="boolean")return no("evidence");
  if(!["study","observation","encounter"].includes(event.kind))return no("kind");
  if(event.kind==="encounter"&&(!id(event.targetId)||event.targetConfirmed!==true||typeof event.weaknessConfirmed!=="boolean"))return no("target");
  if(event.kind!=="encounter"&&(event.weaknessConfirmed===true||event.targetId!=null))return no("scope");
  const next=rc.knowledgeTransition(old,{hostConfirmed:true,success:event.success,skill:"Tierkunde",context:"creature-investigation",creatureType:event.creatureType,...(event.kind==="encounter"?{targetId:event.targetId,weaknessConfirmed:event.weaknessConfirmed}: {})},rc.creatureKnowledgeDefinitions);
  return {ok:true,next,receipt:{eventId:event.eventId,creatureType:event.creatureType,kind:event.kind,success:event.success}};
 }
 function project(old,identity){
  if(identity?.registeredTypeConfirmed!==true||!id(identity.creatureType)||identity.targetId!=null&&(!id(identity.targetId)||identity.targetConfirmed!==true))return null;
  return {knownType:rc.hasKnowledge(old,"creature",identity.creatureType),knownWeakness:identity.targetId!=null&&rc.hasKnowledge(old,"weakness",identity.targetId)};
 }
 return Object.freeze({plan,project});
}
