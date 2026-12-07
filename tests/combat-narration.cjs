"use strict";
const A=require("node:assert/strict"),N=require("../data/combat-narration.js");
const initial=N.create();
let l=N.append(initial,[{type:"move",actorId:"hero",x:2,y:3},{type:"damage",targetId:"e1",damage:3},{type:"ignite",objectId:"hay"},{type:"damage",targetId:"secret",damage:9,hidden:true}]);
A.equal(initial.entries.length,0);A.equal(l.entries.length,3);
let r=N.route(l);A.equal(r.requestAI,false);A.equal(r.delta,null);A.equal(r.local.length,2);A.equal(r.cursor,3);
A.equal(N.route(l,{after:3}).local.length,0);
l=N.append(l,[{type:"bossPhase",targetId:"boss"},{type:"spread",objectId:"crate"}]);
r=N.route(l,{after:3});A.equal(r.requestAI,true);A.deepEqual(r.delta.e.map(e=>e.k),["bph","spr"]);A.ok(!JSON.stringify(r.delta).includes("secret"));A.equal(r.cursor,5);
A.equal(N.route(l,{after:3,allowAI:false}).requiresStoryFallback,true);
A.equal(N.route(l,{after:3,allowAI:false}).delta,null);
A.equal(N.route(l,{maxEvents:1}).delta.e[0].k,"bph");
A.throws(()=>N.append(l,[{type:"invented"}]));
let ordinary=N.create();for(let i=0;i<1000;i++)ordinary=N.append(ordinary,[{type:"attack"},{type:"damage",damage:2},{type:"move"}]);
A.equal(N.route(ordinary).requestAI,false);A.equal(N.route(ordinary).delta,null);A.equal(ordinary.entries.length,3000);
console.log("Engine-first event routing and 1000 ordinary action cycles passed");

const finaleLedger=N.append(N.create(),[
 {type:"ignite",objectId:"hay",x:1,y:1},
 {type:"burnTick",objectId:"hay",x:1,y:1},
 {type:"ignite",objectId:"hay",x:2,y:1},
 {type:"conduct",objectId:"pipe",x:3,y:1},
 {type:"dry",objectId:"crate"},
 {type:"extinguish",objectId:"crate"},
 {type:"damage",targetId:"secret",damage:99,hidden:true},
 {type:"damage",targetId:"undiscovered",damage:99,discovered:false}
]);
const snapshot=JSON.stringify(finaleLedger);
const summary=N.finale(finaleLedger);
A.deepEqual(summary.map(e=>e.k),["ign","con","dry","ext"]);
A.deepEqual(summary[0].p,[2,1]);
A.ok(!JSON.stringify(summary).includes("secret"));
A.ok(!JSON.stringify(summary).includes("undiscovered"));
A.equal(JSON.stringify(finaleLedger),snapshot);
A.equal(N.finale(finaleLedger,{maxEvents:2}).length,2);
A.deepEqual(N.finale(null),[]);
A.equal(N.finale(ordinary).length,1);
A.equal(N.route(ordinary).requestAI,false);
const host=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
for(const kind of ["combatEnd","fled","duel","parley","surrender"])A.ok(host.includes("kind:'"+kind+"'")&&new RegExp("kind:'"+kind+"'[^}]{0,80}combatFinale:gCombat2Finale\\(c\\)").test(host),kind);
A.ok(host.includes("ENGINE-ERGEBNIS VERBINDLICH"));
A.ok(host.includes("dm({kind:'survived',combatFinale,text:"));
console.log("Compact combat finale and host wiring assertions passed");
