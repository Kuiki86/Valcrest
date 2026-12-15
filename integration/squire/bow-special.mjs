export function specialArrow(e){
 if(e?.verified!==true||e.consumed!==false||!e.eventId||!e.weaponUid||!e.ammoUid||!e.targetId||e.weaponClass!=="fern"||e.ammoCompatible!==true||e.ammoUseConfirmed!==true||e.attackCommitted!==true)return null;
 if(!["feuer","frost","blitz","licht","natur","phys"].includes(e.element)||!["element","corrosion","bind","ban"].includes(e.profile))return null;
 if(e.hitConfirmed!==true)return {kind:"miss",eventId:e.eventId};
 if(e.profile!=="element"&&e.nativeEffectConfirmed!==true)return null;
 return {kind:"native-projectile-effect",eventId:e.eventId,targetId:e.targetId,element:e.element,profile:e.profile};
}
