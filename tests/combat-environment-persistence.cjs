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

const start=1440;
const timed=P.store({},arena,start);
const id=arena.locationId, maintained={maintained:true};
assert.equal(timed[id].changedAt.a,start);
assert.equal(timed[id].changedAt.b,start);
assert.strictEqual(P.repair(timed,id,start+2879,maintained),timed);
const two=P.repair(timed,id,start+2880,maintained);
assert.equal(two[id].objects[0].hp,E.objects.crate.hp);
assert.equal(two[id].objects[0].state,"intact");
assert.equal(two[id].objects[1].disabled,true);
assert.strictEqual(P.repair(two,id,start+4319,maintained),two);
const three=P.repair(two,id,start+4320,maintained);
assert.equal(three[id].objects[1].disabled,false);
assert.equal(three[id].objects[2].state,"charred");
assert.strictEqual(P.repair(three,id,start+99999,maintained),three);
assert.strictEqual(P.repair(timed,id,start+99999,{maintained:false}),timed);
assert.strictEqual(P.repair(timed,id,start-1,maintained),timed);
assert.strictEqual(P.repair(timed,id,NaN,maintained),timed);
assert.strictEqual(P.repair(timed,"GOS-011",start+99999,maintained),timed);
assert.strictEqual(P.repair(saved,id,start+99999,maintained),saved);
const again=P.store(timed,P.restore(timed,fresh),start+1000);
assert.deepEqual(again[id].changedAt,timed[id].changedAt);
const damaged=P.restore(timed,fresh);damaged.objects[1].hp=4;
const changed=P.store(timed,damaged,start+1000);
assert.equal(changed[id].changedAt.a,start);
assert.equal(changed[id].changedAt.b,start+1000);
assert.equal(P.repair(changed,id,start+4320,maintained)[id].objects[1].disabled,true);
assert.equal(P.repair(changed,id,start+5320,maintained)[id].objects[1].hp,E.objects.generator.hp);
assert.equal(timed[id].objects[0].hp,0);
assert.equal(timed[id].objects[1].disabled,true);
console.log("Time-based repairs: 21 assertions passed");

const registry=require("../data/locations/registry.json");
for(const row of registry.locations){
 const place={id:row.id,n:row.name};
 const actual=P.maintainedSite(place,row.district);
 assert.equal(typeof actual,"boolean");
 if(row.questCandidates?.length||/verlassen|ruine|verschütt|zerstört/i.test(row.name))assert.equal(actual,false,row.id);
 assert.equal(P.maintainedSite({...place,blocked:true},row.district),false,row.id);
}
for(const id of ["STE-003","STE-006","STE-036","GOS-004","GOS-013","GOS-030","GOS-034"]){
 const row=registry.locations.find(r=>r.id===id);
 assert.ok(row);
 assert.equal(P.maintainedSite({id,n:row.name},row.district),true,id);
}
assert.equal(P.maintainedSite({id:"MES-004",n:"Ersatzwerkstatt"},"messing"),true);
assert.equal(P.maintainedSite({id:"MES-004",questCandidates:["test"]},"messing"),false);
assert.equal(P.maintainedSite(null,"messing"),false);
console.log("Maintenance policy: "+registry.locations.length+" registry sites checked");

// Retired element types (candle, 08.12.2026) in old snapshots are dropped; the rest of the place is restored.
{const P2=require("../data/combat-environment-persistence.js"),E2=require("../data/combat-environment.js");const t=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
 const arena={version:1,locationId:"TEM-001",seed:7,tiles:t,objects:[E2.instantiate("altar",1,1,"a1")],zones:[],terrain:{}};const st=P2.store({},arena,100);
 st["TEM-001"]={...st["TEM-001"],objects:[...st["TEM-001"].objects,{objectId:"candle",instanceId:"c1",x:2,y:2,hp:1,state:"intact"}]};
 const r=P2.restore(st,{...arena,objects:[]});require("node:assert/strict").deepEqual(r.objects.map(o=>o.objectId),["altar"],"candle dropped, altar kept");console.log("Retired element types in snapshots dropped");}
