export function hunting(e){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.siteId)||!id(e.actorId)||e.contextConfirmed!==true)return null;
 const receipt={eventId:e.eventId,siteId:e.siteId,actorId:e.actorId};
 if(e.kind==="hunt"){
  if(e.encounterResolved!==true||e.harvestAllowed!==true||e.harvested!==false||e.carcassConfirmed!==true||!id(e.creatureId)||!id(e.encounterId)||!id(e.harvestProfileId))return null;
  return {kind:"harvest-intent",profile:e.harvestProfileId,creatureId:e.creatureId,encounterId:e.encounterId,receipt};
 }
 if(e.kind==="trap"){
  if(!id(e.trapId)||!id(e.targetId)||!id(e.trapProfileId)||e.triggerConfirmed!==true||e.targetEligible!==true||e.armed!==true||e.nativeTrapConfirmed!==true||e.siteMatchConfirmed!==true)return null;
  return {kind:"native-trap-trigger",trapId:e.trapId,targetId:e.targetId,profile:e.trapProfileId,receipt};
 }
 return null;
}
