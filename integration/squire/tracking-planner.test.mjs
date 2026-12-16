import {createTrackingPlanner} from './tracking-planner.mjs';
function runTests(create){
 const x=create();let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 const trail={trailId:"trail",siteId:"site",signId:"sign",sign:"footprint",createdMinute:100,expiresMinute:180,mode:"mundane",direction:"NE",creatureType:"MON-08",sourceId:"private-source",destinationId:"private-dest"};
 const e={verified:true,consumed:false,eventId:"obs",trailId:"trail",siteId:"site",signId:"sign",minute:110,reachable:true,probeConfirmed:true,skill:"Überleben",success:true};
 const a=x.inspect(trail,e);t(a.status,"observed");t(a.findings.sign,"footprint");t(Object.keys(a.findings).length,1);t("sourceId" in a.findings,false);t("destinationId" in a.findings,false);
 const b=x.inspect(trail,{...e,ageConfirmed:true,directionConfirmed:true,speciesConfirmed:true,registeredTypeConfirmed:true});
 t(b.findings.ageMinutes,10);t(b.findings.direction,"NE");t(b.findings.creatureType,"MON-08");
 t(x.inspect(trail,{...e,minute:180}).status,"expired");t(x.inspect(trail,{...e,minute:179}).status,"observed");
 t(x.inspect(trail,{...e,success:false,directionConfirmed:true}).status,"unresolved");t("findings" in x.inspect(trail,{...e,success:false}),false);
 for(const bad of [{verified:false},{consumed:true},{eventId:""},{siteId:"other"},{trailId:"other"},{signId:"other"},{minute:99},{minute:1.5},{reachable:false},{probeConfirmed:false},{skill:"Natur"},{success:undefined},{speciesConfirmed:true}] )t(x.inspect(trail,{...e,...bad}).ok,false);
 for(const bad of [{...trail,expiresMinute:100},{...trail,mode:"fake"},{...trail,sign:"fake"},{...trail,createdMinute:-1},null])t(x.inspect(bad,e).ok,false);
 for(const mode of ["aetheric","spherical"]){t(x.inspect({...trail,mode},e).ok,false);t(x.inspect({...trail,mode},{...e,nativeTraceConfirmed:true}).status,"observed");}
 const f={...e,eventId:"follow",observationEventId:"obs",observationConfirmed:true,routeConfirmed:true,playerConfirmed:true,routeId:"route",travelMinutes:15};
 const r=x.follow(trail,b,f);t(r.status,"follow-planned");t(r.travelMinutes,15);t(r.routeId,"route");t("destinationId" in r,false);t("reward" in r,false);
 t(x.follow(trail,a,f).ok,false);t(x.follow(trail,{...b,findings:{direction:"S"}},f).ok,false);
 for(const bad of [{verified:false},{consumed:true},{observationEventId:"other"},{observationConfirmed:false},{minute:180},{minute:99},{routeConfirmed:false},{playerConfirmed:false},{routeId:""},{travelMinutes:0},{siteId:"other"},{signId:"other"}])t(x.follow(trail,b,{...f,...bad}).ok,false);
 t(trail.direction,"NE");return n;
}
console.log(`${runTests(createTrackingPlanner)} tracking assertions passed`);
