export function volley(e){
 if(e?.verified!==true||e.consumed!==false||!e.eventId||!e.weaponUid||e.weaponClass!=="fern"||e.techniqueAuthorized!==true||e.actionBudgetConfirmed!==true||e.ammoBudgetConfirmed!==true||!["multi","rain"].includes(e.mode)||!Array.isArray(e.shots)||!Number.isSafeInteger(e.maxShots)||e.maxShots<1||e.shots.length<1||e.shots.length>e.maxShots)return null;
 const ids=new Set();
 for(const s of e.shots){if(!s?.shotId||ids.has(s.shotId)||!s.targetId||s.legal!==true||s.rangeConfirmed!==true||s.lineConfirmed!==true)return null;ids.add(s.shotId);if(e.mode==="rain"&&s.areaConfirmed!==true)return null;}
 return {kind:"native-volley-intent",eventId:e.eventId,shots:e.shots.map(s=>({shotId:s.shotId,targetId:s.targetId})),awardMasteryOnce:true};
}
