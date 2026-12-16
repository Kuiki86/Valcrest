export function volley(e){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.weaponUid)||!id(e.ammoUid)||e.weaponClass!=="fern"||e.techniqueAuthorized!==true||e.actionBudgetConfirmed!==true||e.ammoBudgetConfirmed!==true||!["multi","rain"].includes(e.mode)||!Array.isArray(e.shots)||!Number.isSafeInteger(e.maxShots)||e.maxShots<2||e.shots.length<2||e.shots.length>e.maxShots)return null;
 // The legacy quiver is an equipped item, not necessarily a counted stack.
 // Numeric cost is accepted only from a separately confirmed host budget.
 if(!["equipped","counted"].includes(e.ammoMode))return null;
 if(e.ammoMode==="counted"&&(!Number.isSafeInteger(e.availableAmmo)||e.availableAmmo<e.shots.length))return null;
 if(e.mode==="rain"&&!id(e.areaId))return null;
 const ids=new Set(),targets=new Set();
 for(const s of e.shots){
  if(!id(s?.shotId)||ids.has(s.shotId)||!id(s.targetId)||s.legal!==true||s.rangeConfirmed!==true||s.lineConfirmed!==true)return null;
  ids.add(s.shotId);
  if(e.mode==="rain"){if(s.areaConfirmed!==true||s.areaId!==e.areaId||targets.has(s.targetId))return null;targets.add(s.targetId);}
 }
 return {kind:"native-volley-intent",eventId:e.eventId,weaponUid:e.weaponUid,ammoUid:e.ammoUid,mode:e.mode,...(e.mode==="rain"?{areaId:e.areaId}:{}),shots:e.shots.map(s=>({shotId:s.shotId,targetId:s.targetId})),ammoRequirement:{mode:e.ammoMode,...(e.ammoMode==="counted"?{units:e.shots.length}:{})},awardMasteryOnce:true};
}
