"use strict";
const assert=require("node:assert/strict");
const E=require("../data/combat-environment.js");
const registry=require("../data/locations/registry.json");
for(const o of Object.values(E.objects)){assert.ok(E.materials[o.material]);assert.ok(o.cover>=0&&o.cover<=4);}
for(const d of registry.districts){assert.ok(Object.hasOwn(E.districts,d.id),d.id);}
for(const p of [...Object.values(E.profiles),...Object.values(E.districts)])for(const id of p)assert.ok(E.objects[id],id);
assert.ok(E.pool({district:"hafen"}).includes("net"));
assert.ok(E.pool({district:"arkanum"}).includes("lightCrystal"));
assert.ok(E.pool({district:"kronhuegel",locationId:"KRH-001"}).includes("hay"));
assert.ok(E.pool({profile:"obscura"}).includes("firework"));
for(const id of ["tree","wall","crate"]){assert.equal(E.canPlace(id,{road:true}),false);}
assert.equal(E.canPlace("barricade",{road:true}),true);
for(const flag of ["spawn","exit","occupied"])assert.equal(E.canPlace("crate",{[flag]:true}),false);
assert.throws(()=>E.instantiate("unknown",0,0,"x"));
assert.throws(()=>E.instantiate("crate",-1,0,"x"));
const tiles=Array.from({length:100},(_,i)=>({x:i%10,y:Math.floor(i/10),road:i%10===5,spawn:i===0,exit:i===99,occupied:i===50}));
for(const district of registry.districts)for(let seed=0;seed<100;seed++){const args={tiles,context:{district:district.id},seed,limit:12};const a=E.generate(args);assert.deepEqual(a,E.generate({...args,tiles:[...tiles].reverse()}));assert.ok(a.length<=12);assert.equal(new Set(a.map(x=>x.instanceId)).size,a.length);for(const o of a){assert.ok(E.pool(args.context).includes(o.objectId));assert.ok(E.canPlace(o.objectId,tiles.find(t=>t.x===o.x&&t.y===o.y)));}}
console.log("Environment registry and 1000 seeded arena cases passed");

for(const [id,profile] of Object.entries(E.overrides)){assert.ok(registry.locations.some(l=>l.id===id),id);assert.deepEqual(E.pool({locationId:id}),E.pool({profile}));}
assert.ok(E.pool({locationId:"ARK-049"}).includes("mirror"));
assert.ok(E.pool({locationId:"HAF-003"}).includes("furnace"));
const corridor=Array.from({length:9},(_,x)=>({x,y:0,spawn:x===0,exit:x===8}));
for(let seed=0;seed<100;seed++){const result=E.generate({tiles:corridor,context:{profile:"warehouse"},seed,limit:9});assert.equal(result.filter(o=>E.objects[o.objectId].blocksMove).length,0);}
const baseline=E.connectivity(corridor);
assert.equal(E.preservesConnectivity(baseline,E.connectivity(corridor,[E.instantiate("crate",4,0,"cut")])),false);
assert.equal(E.canPlace("crate",{blocked:true}),false);
console.log("Location overrides and 100 corridor cases passed");
