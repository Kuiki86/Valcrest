import {mastery} from './martial-mastery.mjs';
function test(plan){
 let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`test ${n+1}`);n++};
 const e={verified:true,consumed:false,eventId:"e",rootActionId:"root",actorId:"h",weaponUid:"w",weaponClass:"klinge",nativeClassConfirmed:true,manual:true,committed:true,rootAction:true,nativeXpAlreadyHandled:false,outcome:"hit"};
 eq(plan(e).kind,"native-mastXP-intent");eq(plan(e).rootActionId,"root");eq(plan(e).weaponUid,"w");
 for(const weaponClass of ["klinge","wucht","stange","fern","feuer","stab","peitsche","schild"])eq(plan({...e,weaponClass}).weaponClass,weaponClass);
 eq(plan({...e,outcome:"miss"}).kind,"native-mastXP-intent");eq(plan({...e,outcome:"training",trainingConfirmed:true}).kind,"native-mastXP-intent");
 for(const b of [{verified:false},{consumed:true},{eventId:{}},{rootActionId:""},{actorId:""},{weaponUid:""},{weaponClass:"unknown"},{nativeClassConfirmed:false},{manual:false},{committed:false},{rootAction:false},{nativeXpAlreadyHandled:true},{nativeXpAlreadyHandled:undefined},{outcome:"proc"},{outcome:"training",trainingConfirmed:false}])eq(plan({...e,...b}),null);
 eq(plan(null),null);return n;
}
console.log(test(mastery)+' mastery assertions passed');
