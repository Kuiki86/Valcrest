export function companions(e){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.creatureId)||!id(e.ownerId)||!id(e.actorId)||e.actorId!==e.ownerId||e.creatureId===e.ownerId||e.nativeCreatureConfirmed!==true||e.summoned!==false||e.alive!==true)return null;
 const receipt={eventId:e.eventId,creatureId:e.creatureId,ownerId:e.ownerId};
 if(e.kind==="bond"){
  if(e.currentOwnerId!==null||e.willing!==true||e.eligible!==true||e.probeConfirmed!==true||e.skill!=="Tierkunde"||e.success!==true||e.capacityConfirmed!==true)return null;
  return {kind:"native-bond-intent",receipt};
 }
 if(e.currentOwnerId!==e.ownerId||e.bondConfirmed!==true||!id(e.bondId))return null;
 if(e.kind==="release"&&e.releaseConfirmed===true)return {kind:"native-release-intent",bondId:e.bondId,receipt};
 if(e.kind==="command"&&e.commandAllowed===true&&e.inCommunicationRange===true&&e.creatureAvailable===true&&["follow","wait","guard","assist"].includes(e.command)){
  if(e.command==="guard"||e.command==="assist"){
   if(!id(e.subjectId)||e.subjectLegal!==true)return null;
  }else if(e.subjectId!==undefined)return null;
  return {kind:"native-command-intent",command:e.command,bondId:e.bondId,...(e.subjectId?{subjectId:e.subjectId}:{}),receipt};
 }
 return null;
}
