import {hunting} from './wild-hunting.mjs';
function test(plan){
 let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`test ${n+1}`);n++};
 const e={verified:true,consumed:false,eventId:"e",siteId:"s",actorId:"h",contextConfirmed:true,kind:"hunt",encounterResolved:true,harvestAllowed:true,harvested:false,carcassConfirmed:true,creatureId:"c",encounterId:"fight",harvestProfileId:"p"};
 eq(plan(e).kind,"harvest-intent");eq(plan(e).encounterId,"fight");eq(plan(e).receipt.siteId,"s");
 for(const b of [{verified:false},{consumed:true},{eventId:{}},{siteId:""},{actorId:""},{contextConfirmed:false},{kind:"unknown"},{encounterResolved:false},{harvestAllowed:false},{harvested:true},{harvested:undefined},{carcassConfirmed:false},{creatureId:""},{encounterId:""},{harvestProfileId:""}])eq(plan({...e,...b}),null);
 const t={...e,kind:"trap",trapId:"trap",targetId:"target",trapProfileId:"profile",triggerConfirmed:true,targetEligible:true,armed:true,nativeTrapConfirmed:true,siteMatchConfirmed:true};
 eq(plan(t).kind,"native-trap-trigger");eq(plan(t).targetId,"target");eq(plan(t).profile,"profile");
 for(const b of [{trapId:""},{targetId:""},{trapProfileId:""},{triggerConfirmed:false},{targetEligible:false},{armed:false},{nativeTrapConfirmed:false},{siteMatchConfirmed:false}])eq(plan({...t,...b}),null);
 eq(plan(null),null);return n;
}
console.log(test(hunting)+' hunting assertions passed');
