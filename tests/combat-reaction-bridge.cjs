"use strict";
const A=require("node:assert/strict"),E=require("../data/combat-environment.js"),B=require("../data/combat-reaction-bridge.js");
const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
const arena={tiles,objects:[E.instantiate("hay",2,2,"hay"),E.instantiate("crate",3,2,"crate"),E.instantiate("water",0,0,"water")],zones:[],terrain:{}};
const before=JSON.stringify(arena);
let r=B.react(arena,{element:"feuer",cells:[{x:2,y:2},{x:2,y:2}]});
A.equal(r.events.filter(e=>e.type==="ignite").length,1);A.equal(r.arena.objects[0].state,"burning");A.equal(JSON.stringify(arena),before);
let t=B.tick(r.arena);A.equal(t.arena.objects[1].state,"burning");t=B.tick(t.arena);A.equal(t.arena.objects[0].state,"ash");A.equal(t.arena.terrain["2,2"],undefined);
r=B.react(arena,{element:"frost",cells:[{x:0,y:0}]});A.equal(r.arena.objects[2].state,"frozen");A.equal(r.arena.terrain["0,0"],undefined);
r=B.react(arena,{element:"erde",cells:[{x:1,y:1}],occupied:[{x:1,y:1}]});A.ok(!r.arena.objects.some(o=>o.x===1&&o.y===1));
r=B.react(arena,{element:"erde",cells:[{x:1,y:1}]});A.equal(r.arena.terrain["1,1"],"deckung");for(let i=0;i<3;i++)r=B.tick(r.arena);A.equal(r.arena.terrain["1,1"],undefined);
console.log("Reaction bridge: ignition, spread, frost, occupancy, expiry passed");

 const trace=[],action={element:"feuer",cells:[{x:2,y:2},{x:2,y:2},{x:3,y:2}]};
 const traced=B.react(arena,action,w=>trace.push(w));
 A.deepEqual(traced,B.react(arena,action));
 A.equal(trace.length,2);
 A.ok(trace.every(w=>w.writes.some(x=>x.kind==="max"&&x.location.type==="fire")));
 A.equal(trace[0].arena.objects[1].state,"intact");
 A.equal(trace[1].arena.objects[1].state,"burning");
 A.equal(JSON.stringify(arena),before);
 console.log("Reaction bridge optional per-cell evidence passed");

// Übernommen aus #164 (superseded): vollständige Spur über alle neun Elemente.
{
// Trusted observation has no Spellcraft, Discovery or save dependency.
const trace=(state,action)=>{
 const steps=[],snapshot=structuredClone(state);
 const actual=B.react(state,action,x=>steps.push(structuredClone(x)));
 A.deepEqual(actual,B.react(state,action));A.deepEqual(state,snapshot);
 return {actual,steps};
};
const field={...arena,objects:[],zones:[]};
for(const element of ['feuer','wasser','frost','blitz','wind','erde','licht','schatten','arkan']){
 const {steps}=trace(arena,{element,cells:[{x:1,y:1},{x:2,y:2},{x:1,y:1}],origin:{x:0,y:0}});
 A.equal(steps.length,2,element);
}
const wet={...field,zones:[{x:1,y:1,type:'wet',duration:4}]};
let q=trace(wet,{element:'wasser',cells:[{x:1,y:1}]});
A.deepEqual(q.steps[0].writes,[{kind:'max',location:{kind:'zone',type:'wet',x:1,y:1},duration:2,parents:[]}]);
A.equal(q.actual.arena.zones[0].duration,4);
q=trace(wet,{element:'frost',cells:[{x:1,y:1}]});
A.deepEqual(q.steps[0].writes,[{kind:'clear',location:{kind:'zone',type:'wet',x:1,y:1}},{kind:'max',location:{kind:'zone',type:'ice',x:1,y:1},duration:3,parents:[{kind:'zone',type:'wet',x:1,y:1}]}]);
const smoky={...field,zones:[{x:1,y:1,type:'smoke',duration:3},{x:2,y:1,type:'smoke',duration:1}]};
q=trace(smoky,{element:'wind',cells:[{x:1,y:1}],origin:{x:0,y:1}});
A.deepEqual(q.steps[0].writes,[{kind:'move',from:{kind:'zone',type:'smoke',x:1,y:1},location:{kind:'zone',type:'smoke',x:2,y:1}}]);
A.deepEqual(q.actual.arena.zones,[{x:2,y:1,type:'smoke',duration:3}]);
const burning={...arena,zones:[{x:2,y:2,type:'fire',duration:2}]};
q=trace(burning,{element:'wind',cells:[{x:2,y:2}],origin:{x:1,y:2}});
A.ok(q.steps[0].writes.some(w=>w.location.type==='fire'&&w.location.x===3&&w.parents.some(p=>p.x===2&&p.type==='fire')));
A.ok(q.actual.events.some(e=>e.type==='windIgnite'));
const conductive={...field,zones:[{x:1,y:1,type:'wet',duration:2},{x:2,y:1,type:'wet',duration:2},{x:4,y:4,type:'wet',duration:2}]};
q=trace(conductive,{element:'blitz',cells:[{x:1,y:1}]});
A.equal(q.steps[0].writes.length,2);A.ok(q.steps[0].writes.every(w=>w.location.type==='electric'&&w.parents.length===2));
q=trace(field,{element:'erde',cells:[{x:1,y:1},{x:1,y:2}],occupied:[{x:1,y:1}]});
A.deepEqual(q.steps[0].writes,[]);A.ok(q.steps[1].writes.some(w=>w.kind==='create'&&w.location.id==='earth:1,2'));
console.log('Element trace: nine elements, equal MAX, clear, move, conductivity, wind ignition, wall and immutable input passed');
}
