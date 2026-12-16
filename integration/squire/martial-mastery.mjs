export function mastery(e){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const classes=["klinge","wucht","stange","fern","feuer","stab","peitsche","schild"];
 if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.rootActionId)||!id(e.actorId)||!id(e.weaponUid)||!classes.includes(e.weaponClass)||e.nativeClassConfirmed!==true||e.manual!==true||e.committed!==true||e.rootAction!==true||e.nativeXpAlreadyHandled!==false)return null;
 if(!["hit","miss","training"].includes(e.outcome)||e.outcome==="training"&&e.trainingConfirmed!==true)return null;
 return {kind:"native-mastXP-intent",weaponClass:e.weaponClass,eventId:e.eventId,rootActionId:e.rootActionId,actorId:e.actorId,weaponUid:e.weaponUid};
}
