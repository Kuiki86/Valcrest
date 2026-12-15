export function mastery(e){
 const classes=["klinge","wucht","stange","fern","feuer","stab","peitsche","schild"];
 if(e?.verified!==true||e.consumed!==false||!e.eventId||!e.weaponUid||!classes.includes(e.weaponClass)||e.nativeClassConfirmed!==true||e.manual!==true||e.committed!==true||e.rootAction!==true||e.nativeXpAlreadyHandled!==false)return null;
 if(!["hit","miss","training"].includes(e.outcome)||e.outcome==="training"&&e.trainingConfirmed!==true)return null;
 return {kind:"native-mastXP-intent",weaponClass:e.weaponClass,eventId:e.eventId};
}
