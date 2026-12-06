"use strict";
const A=require("node:assert/strict"), E=require("../data/combat-environment.js"), B=require("../data/combat-arena-adapter.js");
const grid={h:[2,4],cp:[1,4],t:{"1,2":"deckung"}},enemies=[{x:0,y:0,sz:2,hp:50},{x:4,y:1,hp:10}];
for(const district of Object.keys(E.districts))for(let seed=0;seed<100;seed++){const args={grid,enemies,district,seed};const arena=B.build(args);A.deepEqual(arena,B.build(args));A.ok(arena.objects.length<=4);for(const o of arena.objects){const tile=arena.tiles.find(t=>t.x===o.x&&t.y===o.y);A.ok(!tile.spawn&&!tile.exit);A.ok(E.districts[district].includes(o.objectId));const terrain=arena.terrain[o.x+","+o.y];if(E.objects[o.objectId].blocksMove)A.ok(["deckung","fass"].includes(terrain));if(terrain==="fass")A.equal(o.contents,"oil");}A.ok(E.preservesConnectivity(E.connectivity(arena.tiles),E.connectivity(arena.tiles,arena.objects)));}
for(let seed=0;seed<100;seed++){const a=B.build({grid,enemies,district:"hafen",locationId:"HAF-002",seed});A.ok(a.objects.every(o=>E.profiles.morgue.includes(o.objectId)));}
console.log("Arena adapter: 1100 seeded district/location cases passed");
