export function hunting(e){
 const id=x=>typeof x==="string"&&x.length>0&&x.length<=128;
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.siteId)||e.contextConfirmed!==true)return null;
 if(e.kind==="hunt"){if(e.encounterResolved!==true||e.harvestAllowed!==true||!id(e.creatureId)||!id(e.harvestProfileId))return null;return {kind:"harvest-intent",profile:e.harvestProfileId,creatureId:e.creatureId,eventId:e.eventId};}
 if(e.kind==="trap"){if(!id(e.trapId)||!id(e.targetId)||e.triggerConfirmed!==true||e.targetEligible!==true||e.armed!==true)return null;return {kind:"native-trap-trigger",trapId:e.trapId,targetId:e.targetId,eventId:e.eventId};}
 return null;
}
