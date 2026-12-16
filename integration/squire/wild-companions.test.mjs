import {companions} from './wild-companions.mjs';
function run(plan){
 let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`test ${n+1}`);n++};
 const e={verified:true,consumed:false,eventId:"e",creatureId:"c",ownerId:"h",actorId:"h",nativeCreatureConfirmed:true,summoned:false,alive:true,kind:"bond",currentOwnerId:null,willing:true,eligible:true,probeConfirmed:true,skill:"Tierkunde",success:true,capacityConfirmed:true};
 eq(plan(e).kind,"native-bond-intent");eq(plan(e).receipt.ownerId,"h");
 for(const b of [{verified:false},{consumed:true},{eventId:{}},{creatureId:""},{ownerId:"c",actorId:"c"},{actorId:"other"},{nativeCreatureConfirmed:false},{summoned:true},{alive:false},{currentOwnerId:"other"},{currentOwnerId:undefined},{willing:false},{eligible:false},{probeConfirmed:false},{skill:"Natur"},{success:false},{capacityConfirmed:false}])eq(plan({...e,...b}),null);
 const c={...e,kind:"command",currentOwnerId:"h",bondConfirmed:true,bondId:"bond",commandAllowed:true,inCommunicationRange:true,creatureAvailable:true,command:"follow"};
 for(const command of ["follow","wait"])eq(plan({...c,command}).command,command);
 for(const command of ["guard","assist"]){eq(plan({...c,command,subjectId:"s",subjectLegal:true}).subjectId,"s");eq(plan({...c,command}),null)}
 for(const b of [{currentOwnerId:"other"},{bondConfirmed:false},{bondId:""},{commandAllowed:false},{inCommunicationRange:false},{creatureAvailable:false},{command:"attack"},{subjectId:"s"}])eq(plan({...c,...b}),null);
 eq(plan({...c,kind:"release",releaseConfirmed:true}).kind,"native-release-intent");eq(plan({...c,kind:"release",releaseConfirmed:false}),null);eq(plan(null),null);
 return n;
}
console.log(run(companions)+' companion assertions passed');
