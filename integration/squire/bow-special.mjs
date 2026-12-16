export function specialArrow(e){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.weaponUid)||!id(e.ammoUid)||!id(e.targetId)||!id(e.projectileId)||e.weaponClass!=="fern"||e.ammoCompatible!==true||e.ammoUseConfirmed!==true||e.attackCommitted!==true||typeof e.hitConfirmed!=="boolean"||e.profileConfirmed!==true)return null;
 const elements=["feuer","frost","blitz","licht","natur","phys"];
 if(!elements.includes(e.element)||!["element","poison","corrosion","bind","ban"].includes(e.profile))return null;
 const receipt={eventId:e.eventId,projectileId:e.projectileId,weaponUid:e.weaponUid,ammoUid:e.ammoUid,targetId:e.targetId};
 if(!e.hitConfirmed)return {kind:"miss",receipt};
 // Elemental damage belongs to the actual attack, not a second damage event.
 if(e.profile==="element")return {kind:"native-element-already-resolved",element:e.element,receipt};
 if(e.nativeEffectConfirmed!==true||!id(e.effectRef))return null;
 if(e.profile==="corrosion"){
  if(!["armor","natural-resistance","none"].includes(e.defenseKind))return null;
  if(e.defenseKind==="none")return {kind:"no-applicable-defense",receipt};
  if(!id(e.defenseId)||e.defenseKind==="natural-resistance"&&!id(e.resistanceId))return null;
  return {kind:"native-projectile-effect",profile:e.profile,effectRef:e.effectRef,defense:{kind:e.defenseKind,id:e.defenseId,...(e.defenseKind==="natural-resistance"?{resistanceId:e.resistanceId}:{})},receipt};
 }
 return {kind:"native-projectile-effect",profile:e.profile,effectRef:e.effectRef,receipt};
}
