"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const P=require("../data/combat-environment-persistence.js"),E=require("../data/combat-environment.js");
const host=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const source=host.match(/^function gCombat2Remember\([^\n]+/m)?.[0];
const clock=host.match(/^function gCombat2WorldMinute\([^\n]+/m)?.[0];
assert.ok(source&&clock);
const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
const arena={locationId:"GOS-010",seed:42,tiles,objects:[{...E.instantiate("crate",1,1,"a"),hp:0,state:"destroyed"}],zones:[]};
function fixture({sim=false,conflict=false,duel=false,vision=false,missing=false,unknown=false,existing={}}={}){
 const S={day:3,min:420,combatEnvironment:JSON.parse(JSON.stringify(existing))},U={sim};
 const before=JSON.stringify(S),warn=[];
 const remember=new Function("S","U","globalThis","console",clock+"\n"+source+";return gCombat2Remember")(S,U,{ValcrestEnvironmentPersistence:missing?undefined:P},{warn:(...args)=>warn.push(args)});
 const c={duel,rc11Vision:vision,g:{combat2:{...arena,locationId:unknown?null:arena.locationId,persistenceConflict:conflict}}};
 remember(c);
 return {S,before,warn,remember,c};
}
const normal=fixture();
assert.equal(normal.S.combatEnvironment["GOS-010"].objects[0].hp,0);
assert.equal(normal.S.combatEnvironment["GOS-010"].changedAt.a,4740);
const existing=normal.S.combatEnvironment;
for(const options of [{sim:true},{conflict:true},{duel:true},{vision:true},{missing:true},{unknown:true}]){
 const x=fixture({...options,existing});
 assert.equal(JSON.stringify(x.S),x.before);
 assert.equal(x.warn.length,0);
}
const x=fixture({existing});x.remember(null);assert.equal(JSON.stringify(x.S),JSON.stringify({day:3,min:420,combatEnvironment:existing}));
const matches=host.match(/gCombat2Remember\(S\.combat\);krEnd\(S\.combat\);shEnd\(S\.combat\);S\.combat=null;/g)||[];
assert.equal(matches.length,5);
assert.ok(host.includes('src="data/combat-environment-persistence.js"'));
assert.ok(host.includes("if(!plan)arena.persistenceConflict=true;"));assert.ok(host.includes("P.planEncounter(repaired,arena"));
console.log("Environment persistence host regression passed");

const L=require("../data/locations/dm-context.js");
const narrativeSource=host.match(/^function gCombat2NarrativeDM\([^\n]+/m)?.[0];
assert.ok(narrativeSource);
assert.ok(host.includes("+geoLocationDM(a)+gCombat2NarrativeDM(a)"));
const site={...arena,locationId:"HAF-005",objects:[
 {...E.instantiate("crate",0,1,"c1"),hp:0,state:"destroyed"},
 {...E.instantiate("crate",1,1,"c2"),hp:0,state:"destroyed"},
 {...E.instantiate("generator",2,2,"g1"),disabled:true,hidden:true},
 {...E.instantiate("hay",3,1,"h1"),hp:0,state:"ash",discovered:false},
 {...E.instantiate("table",3,2,"t1")}
]};
const states=P.store(P.store({},site,1440),{...arena,locationId:"HAF-006",objects:[{...E.instantiate("barrel",1,1,"b1"),hp:0,state:"destroyed"}]},1440);
function narr(overrides={},sim=false){
 const S={loc:"hafen",scene:{ort:"Fischmarkt"},day:1,min:0,combatEnvironment:JSON.parse(JSON.stringify(states)),...overrides};
 const before=JSON.stringify(S);
 const fn=new Function("S","U","H","globalThis",clock+"\n"+narrativeSource+";return gCombat2NarrativeDM")(S,{sim},()=>({origin:"gosse"}),{ValcrestEnvironmentPersistence:P,ValcrestLocationContext:L});
 const result=fn({});
 assert.equal(JSON.stringify(S),before);
 return result;
}
const summary=narr();
assert.ok(summary.includes("2× Kiste zerstört"));
for(const token of ["Generator","Strohballen","Tisch","Fass","c1","HAF-005"])assert.ok(!summary.includes(token),token);
assert.equal(narr({day:3}),"");
assert.ok(narr({scene:{ort:"Marktplatz"}}).includes("Fass zerstört"));
assert.ok(!narr({scene:{ort:"Marktplatz"}}).includes("Kiste"));
assert.equal(narr({loc:"gosse"}),"");
assert.equal(narr({scene:{ort:"unbekannt"}}),"");
assert.equal(narr({locationKnowledge:{blocked:["HAF-005"]}}),"");
assert.equal(narr({},true),"");
assert.equal(narr({combat:{duel:true}}),"");
assert.equal(narr({combat:{rc11Vision:true}}),"");
assert.equal(narr({combat:{g:{combat2:{...site,persistenceConflict:true}}}}),"");
assert.equal(narr({combat:{g:{combat2:{...site,objects:[]}}}}),"");
assert.equal(P.narrative(states,"HAF-005",{max:0}),"");
assert.equal(P.narrative(states,"HAF-007"),"");
assert.equal(P.narrative(states,"HAF-005"),"2× Kiste zerstört");
console.log("Compact narrative context: current-site, privacy, repair and read-only tests passed");
