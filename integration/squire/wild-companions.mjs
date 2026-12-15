export function companions(e){
 if(e?.verified!==true||e.consumed!==false||!e.eventId||!e.creatureId||!e.ownerId||e.creatureId===e.ownerId||e.nativeCreatureConfirmed!==true||e.summoned!==false)return null;
 if(e.kind==="bond"&&e.willing===true&&e.eligible===true&&e.probeConfirmed===true&&e.success===true)return {kind:"native-bond-intent",creatureId:e.creatureId,ownerId:e.ownerId,eventId:e.eventId};
 if(e.kind==="command"&&e.bondConfirmed===true&&e.commandAllowed===true&&["follow","wait","guard","assist"].includes(e.command))return {kind:"native-command-intent",command:e.command,creatureId:e.creatureId,ownerId:e.ownerId,eventId:e.eventId};
 return null;
}
