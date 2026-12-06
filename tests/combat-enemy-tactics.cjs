"use strict";
const A=require("node:assert/strict"),E=require("../data/combat-environment.js"),B=require("../data/combat-enemy-tactics.js");
const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));const arena={tiles,objects:[E.instantiate("wall",2,2,"wall")],zones:[],terrain:{"2,2":"deckung"}};
const grid={h:[4,2]},enemy={id:"e",x:0,y:2,hp:20,tier:"normal",ranged:true};const args={arena,grid,enemies:[enemy],enemy,heroHp:20,legalMove:()=>true};
const before=JSON.stringify(args);const p=B.plan(args);A.ok(p&&p.type==="move","blocked archer finds alternate line");A.deepEqual(B.plan(args),p);A.equal(JSON.stringify(args),before);A.equal(B.plan({...args,legalMove:()=>false}),null);for(const extra of [{tier:"boss"},{charging:1},{summon:1},{sz:2},{hp:0}]){const e={...enemy,...extra};A.equal(B.plan({...args,enemy:e,enemies:[e]}),null);}
A.equal(B.profile({role:"heiler"}),"mage");A.equal(B.profile({ranged:true}),"archer");A.equal(B.profile({}),"soldier");
console.log("Enemy tactics: deterministic reposition, legal move gate and special unit exclusions passed");
