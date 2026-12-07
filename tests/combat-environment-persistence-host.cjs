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
