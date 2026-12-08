"use strict";
const A=require("node:assert/strict"), E=require("../data/combat-environment.js"), B=require("../data/combat-arena-adapter.js");
const grid={h:[2,4],cp:[1,4],t:{"1,2":"deckung"}},enemies=[{x:0,y:0,sz:2,hp:50},{x:4,y:1,hp:10}];
for(const district of Object.keys(E.districts))for(let seed=0;seed<100;seed++){const args={grid,enemies,district,seed};const arena=B.build(args);A.deepEqual(arena,B.build(args));A.ok(arena.objects.length<=4);for(const o of arena.objects){const tile=arena.tiles.find(t=>t.x===o.x&&t.y===o.y);A.ok(!tile.spawn&&!tile.exit);A.ok(E.districts[district].includes(o.objectId));const terrain=arena.terrain[o.x+","+o.y];if(E.objects[o.objectId].blocksMove)A.ok(["deckung","fass"].includes(terrain));if(terrain==="fass")A.equal(o.contents,"oil");}A.ok(E.preservesConnectivity(E.connectivity(arena.tiles),E.connectivity(arena.tiles,arena.objects)));}
for(let seed=0;seed<100;seed++){const a=B.build({grid,enemies,district:"hafen",locationId:"HAF-002",seed});A.ok(a.objects.every(o=>E.profiles.morgue.includes(o.objectId)));}
console.log("Arena adapter: 1100 seeded district/location cases passed");
// Legacy terrain migration: old 5x5 kinds become typed objects, generation avoids their fields, terrain is the canonical projection.
{const legacy={"1,2":"deckung","3,1":"fass","0,3":"wasser","9,9":"deckung","2,2":"lava"};
 for(let seed=0;seed<200;seed++){const a=B.build({grid:{h:[2,4],cp:[1,4],t:legacy},legacy,enemies,district:"hafen",seed});
  const at=k=>a.objects.filter(o=>o.x+","+o.y===k);
  A.equal(at("1,2").length,1);A.equal(at("1,2")[0].objectId,"crate");A.equal(at("3,1")[0].objectId,"barrel");A.equal(at("3,1")[0].contents,"oil");A.equal(at("0,3")[0].objectId,"water");
  A.equal(a.objects.filter(o=>o.instanceId.startsWith("legacy:")).length,3,"out of range and unknown kinds dropped");
  A.ok(a.objects.length<=4,"total density unchanged (limit 4)");A.equal(new Set(a.objects.map(o=>o.x+","+o.y)).size,a.objects.length,"no stacking");
  A.deepEqual(a.terrain,E.terrain(a.objects));A.equal(a.terrain["1,2"],"deckung");A.equal(a.terrain["3,1"],"fass");A.equal(a.terrain["0,3"],"wasser");}
 A.deepEqual(E.terrain([{objectId:"barrel",contents:"oil",x:0,y:0,hp:0,state:"destroyed"},{objectId:"water",x:1,y:0,state:"frozen"},{objectId:"crate",x:2,y:0,hp:8,state:"broken"},{objectId:"crate",x:3,y:0,hp:8,state:"intact"}]),{"3,0":"deckung"},"dead, frozen and broken objects project nothing");
 const old=B.build({grid:{h:[2,4],t:{"1,1":"deckung"}},legacy:{"1,1":"deckung"},enemies:[],limit:0});A.deepEqual(old.objects.map(o=>o.objectId),["crate"],"save migration without generation");
}
console.log("Arena adapter: legacy terrain migration passed");
