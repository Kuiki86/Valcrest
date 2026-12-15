// WILD-03a: verified trail findings and route intents, no duplicate world simulation.
export function createTrackingPlanner(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const minute=x=>Number.isSafeInteger(x)&&x>=0;
 const directions=["N","NE","E","SE","S","SW","W","NW"];
 const signs=["footprint","broken-vegetation","fur","feather","scent","sound","other"];
 const modes=["mundane","aetheric","spherical"];
 function valid(t){
  return id(t?.trailId)&&id(t?.siteId)&&id(t?.signId)&&signs.includes(t.sign)&&minute(t.createdMinute)&&minute(t.expiresMinute)&&t.expiresMinute>t.createdMinute&&modes.includes(t.mode);
 }
 // Private canonical trail record. The current native host clock determines
 // expiry. Unconfirmed species, destination and source identity are not projected.
 function inspect(t,e){
  const no=reason=>({ok:false,reason});
  if(!valid(t))return no("trail");
  if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||e.trailId!==t.trailId||e.siteId!==t.siteId||e.signId!==t.signId||!minute(e.minute)||e.minute<t.createdMinute||e.reachable!==true||e.probeConfirmed!==true||e.skill!=="Überleben"||typeof e.success!=="boolean")return no("evidence");
  if(t.mode!=="mundane"&&e.nativeTraceConfirmed!==true)return no("trace-port");
  const receipt={eventId:e.eventId,trailId:t.trailId,signId:t.signId,siteId:t.siteId};
  if(e.minute>=t.expiresMinute)return {ok:true,status:"expired",receipt};
  if(!e.success)return {ok:true,status:"unresolved",receipt};
  const findings={sign:t.sign};
  if(e.ageConfirmed===true)findings.ageMinutes=e.minute-t.createdMinute;
  if(e.directionConfirmed===true){
   if(!directions.includes(t.direction))return no("direction");
   findings.direction=t.direction;
  }
  if(e.speciesConfirmed===true){
   if(!id(t.creatureType)||e.registeredTypeConfirmed!==true)return no("species");
   findings.creatureType=t.creatureType;
  }
  return {ok:true,status:"observed",findings,receipt};
 }
 // Navigation intent only: an observation may justify following a route, not
 // teleporting to prey, generating an encounter or awarding resources.
 function follow(t,observation,e){
  const no=reason=>({ok:false,reason});
  if(!valid(t)||observation?.status!=="observed"||observation.receipt?.trailId!==t.trailId||observation.receipt?.signId!==t.signId||observation.receipt?.siteId!==t.siteId||!id(observation.receipt?.eventId)||!directions.includes(t.direction)||observation.findings?.direction!==t.direction)return no("observation");
  if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||e.observationEventId!==observation.receipt.eventId||e.observationConfirmed!==true||e.trailId!==t.trailId||e.siteId!==t.siteId||e.signId!==t.signId||!minute(e.minute)||e.minute<t.createdMinute||e.minute>=t.expiresMinute||e.routeConfirmed!==true||e.playerConfirmed!==true||!id(e.routeId)||!Number.isSafeInteger(e.travelMinutes)||e.travelMinutes<=0)return no("route");
  return {ok:true,status:"follow-planned",routeId:e.routeId,travelMinutes:e.travelMinutes,receipt:{eventId:e.eventId,trailId:t.trailId,observationEventId:e.observationEventId}};
 }
 return Object.freeze({inspect,follow});
}
