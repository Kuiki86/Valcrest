"use strict";
const A=require("node:assert/strict"), B=require("../data/combat-host-bridge.js");
const h={hp:20,hc:{}},c={round:1,g:{h:[2,4]},en:[{id:"e1",hp:10,x:2,y:1,cond:{}}]};
const before=B.snapshot(c,h);
h.hp=17;h.hc.burning=2;c.en[0].hp=6;c.en[0].x=3;c.round=2;
const events=B.diff(before,B.snapshot(c,h));
A.equal(events.find(e=>e.type==="damage"&&e.targetId==="hero").damage,3);
A.equal(events.find(e=>e.type==="damage"&&e.targetId==="e1").damage,4);
A.ok(events.some(e=>e.type==="status"&&e.status==="burning"));
A.ok(events.some(e=>e.type==="move"&&e.x===3));
const route=B.observe(c,before,h);A.equal(route.requestAI,false);A.equal(route.delta,null);A.equal(h.hp,17);A.equal(c.en[0].hp,6);
const b=B.snapshot(c,h);delete h.hc.burning;h.hp=19;const delta=B.diff(b,B.snapshot(c,h));A.ok(delta.some(e=>e.type==="heal"&&e.amount===2));A.ok(delta.some(e=>e.type==="status"&&e.state==="removed"));
for(let i=0;i<200;i++){const snap=B.snapshot(c,h);c.g.h[0]=i%2;B.observe(c,snap,h);}
A.ok(c.combat2Narration.ledger.entries.length<=128);
const stable=B.snapshot(c,h);A.equal(B.observe(c,stable,h).local.length,0);
console.log("Host bridge authoritative snapshot tests passed");
