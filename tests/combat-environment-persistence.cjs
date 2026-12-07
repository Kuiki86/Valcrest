"use strict";
const assert=require("node:assert/strict");
const P=require("../data/combat-environment-persistence.js"),E=require("../data/combat-environment.js");
const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
const arena={locationId:"GOS-010",seed:42,tiles,objects:[{...E.instantiate("crate",1,1,"a"),hp:0,state:"destroyed"},{...E.instantiate("generator",2,2,"b"),disabled:true},{...E.instantiate("hay",3,3,"c"),state:"burning"}],zones:[{type:"fire",duration:2}],terrain:{}};
const before=JSON.stringify(arena),saved=P.store({},arena);
assert.equal(JSON.stringify(arena),before);
assert.equal(saved["GOS-010"].objects[2].state,"charred");
assert.equal(saved["GOS-010"].objects[0].hp,0);
assert.equal(saved["GOS-010"].objects[1].disabled,true);
assert.equal(saved["GOS-010"].zones,undefined);
const fresh={...arena,seed:99,objects:[],zones:[]};
const restored=P.restore(JSON.parse(JSON.stringify(saved)),fresh);
assert.equal(restored.seed,42);
assert.deepEqual(restored.objects,saved["GOS-010"].objects);
assert.equal(restored.terrain["1,1"],undefined);
assert.equal(restored.terrain["2,2"],"deckung");
assert.deepEqual(restored.zones,[]);
assert.strictEqual(P.restore(saved,{...fresh,locationId:"GOS-011"}).seed,99);
const invalid={...fresh,tiles:tiles.map(t=>({...t,spawn:t.x===2&&t.y===2}))};
assert.strictEqual(P.restore(saved,invalid),invalid);
const bad=JSON.parse(JSON.stringify(saved));bad["GOS-010"].objects.push(bad["GOS-010"].objects[0]);
assert.strictEqual(P.restore(bad,fresh),fresh);
assert.equal(P.capture({...arena,locationId:null}),null);
assert.deepEqual(P.store(saved,{...arena,locationId:null}),saved);
console.log("Environment persistence: 15 assertions passed");

const hero=[2,4],companion=[1,4];
let scenarios=0;
for(let x=0;x<5;x++)for(let y=0;y<5;y++)for(const large of [false,true])for(const extra of [false,true]){
 const enemies=[{hp:20,x,y,sz:large?2:1},...(extra?[{hp:10,x:2,y:2,sz:1}]:[]),{hp:0,x:0,y:0}];
 const input={hero,companion,enemies};
 const original=JSON.stringify([saved,fresh,input]);
 const plan=P.planEncounter(saved,fresh,input);
 assert.ok(plan);
 assert.deepEqual(plan.arena.objects,saved["GOS-010"].objects);
 assert.equal(plan.positions.length,extra?2:1);
 const occupied=new Set(["2,4","1,4","2,2","3,3"]);
 for(const p of plan.positions)for(let dx=0;dx<enemies[p.index].sz;dx++)for(let dy=0;dy<enemies[p.index].sz;dy++){
  const px=p.x+dx,py=p.y+dy,k=px+","+py;
  assert.ok(px>=0&&px<5&&py>=0&&py<5);
  assert.ok(!occupied.has(k));occupied.add(k);
  assert.equal(plan.arena.tiles.find(t=>t.x===px&&t.y===py).spawn,true);
 }
 assert.deepEqual(P.planEncounter(saved,fresh,input),plan);
 assert.equal(JSON.stringify([saved,fresh,input]),original);
 scenarios++;
}
const impossible={hero,companion,enemies:[{hp:10,x:0,y:0,sz:5}]};
assert.equal(P.planEncounter(saved,fresh,impossible),null);
assert.equal(P.planEncounter(saved,fresh,{hero:[2,2],enemies:[]}),null);
assert.equal(P.planEncounter(saved,{...fresh,locationId:"GOS-011"},{hero,enemies:[]}),null);
assert.equal(P.planEncounter(bad,fresh,{hero,enemies:[]}),null);
console.log("Persistent encounter placement: "+scenarios+" scenarios and 4 fallback cases passed");
