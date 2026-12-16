import {createSurvivalPlanner} from './survival-planner.mjs';
function runTests(create){
 const rules=[{id:"filter",kind:"water",method:"filter",minutes:10,capabilities:["filter-tool"],addresses:["sediment"]},{id:"boil",kind:"water",method:"boil",minutes:20,capabilities:["heat"],addresses:["biological"]},{id:"inspect",kind:"food",method:"inspect",minutes:5,capabilities:[],addresses:[]},{id:"prepare",kind:"food",method:"prepare",minutes:15,capabilities:["cook-tool"],addresses:["biological"]},{id:"survey",kind:"camp",method:"survey",minutes:5,capabilities:[],addresses:[]},{id:"build",kind:"camp",method:"build",minutes:30,capabilities:["shelter-kit"],addresses:["exposure"]}];
 const x=create(rules);let n=0;
 const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 const e={verified:true,consumed:false,eventId:"evt",subjectId:"batch",contextConfirmed:true,resourcesConfirmed:true,timeConfirmed:true,probeConfirmed:true,skill:"Überleben",success:true,kind:"water",method:"filter",ruleId:"filter",capabilities:["filter-tool"],hazardsConfirmed:true,hazards:["sediment","biological","chemical"]};
 const a=x.plan(e);t(a.ok,true);t(a.minutes,10);t(a.status,"partially-addressed");t(a.hazardRemoval.join(","),"sediment");t(a.requiresNativeSafetyReview,true);t("safe" in a,false);
 t(x.plan({...e,hazards:["sediment"]}).status,"configured-hazards-addressed");
 t(x.plan({...e,success:false}).status,"failed");t(x.plan({...e,success:false}).hazardRemoval.length,0);
 t(x.plan({...e,ruleId:"boil",method:"boil",capabilities:["heat"]}).hazardRemoval.join(","),"biological");
 const f={...e,kind:"food",method:"inspect",ruleId:"inspect",capabilities:[],revealedHazards:["biological"]};
 t(x.plan(f).status,"observed");t(x.plan(f).findings[0],"biological");t(x.plan(f).hazardRemoval.length,0);t(x.plan({...f,revealedHazards:["unknown"]}).ok,false);
 t(x.plan({...f,revealedHazards:["biological","biological"]}).ok,false);
 const food=x.plan({...e,kind:"food",method:"prepare",ruleId:"prepare",capabilities:["cook-tool"]});t(food.hazardRemoval.join(","),"biological");
 const camp={...e,kind:"camp",method:"build",ruleId:"build",capabilities:["shelter-kit"],hazards:["exposure","hostile"]};
 t(x.plan(camp).hazardRemoval.join(","),"exposure");t(x.plan(camp).status,"partially-addressed");t("restGranted" in x.plan(camp),false);
 t(x.plan({...camp,method:"survey",ruleId:"survey",capabilities:[],revealedHazards:["hostile"]}).findings[0],"hostile");
 for(const bad of [{verified:false},{consumed:true},{eventId:""},{subjectId:""},{contextConfirmed:false},{resourcesConfirmed:false},{timeConfirmed:false},{probeConfirmed:false},{skill:"Natur"},{success:undefined},{ruleId:"unknown"},{method:"purify"},{capabilities:[]},{hazardsConfirmed:false},{hazards:["sediment","sediment"]},{hazards:[""]}])t(x.plan({...e,...bad}).ok,false);
 for(const bad of [{...rules[0],minutes:0},{...rules[0],method:"build"},{...rules[0],addresses:["x","x"]},{...rules[2],addresses:["x"]},{...rules[0],capabilities:["x","x"]}]){let caught=false;try{create([bad])}catch{caught=true}t(caught,true);}
 let caught=false;try{create([rules[0],rules[0]])}catch{caught=true}t(caught,true);
 rules[0].addresses.push("chemical");t(x.plan(e).hazardRemoval.join(","),"sediment");
 return n;
}
console.log(`${runTests(createSurvivalPlanner)} survival assertions passed`);
