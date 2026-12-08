"use strict";
const A=require("node:assert/strict"),V=require("../data/combat-creative-action.js");
const offered=[{action:{type:"overturn",targetId:"table1"}}];
const valid={objectAction:{type:"overturn",targetId:"table1"}};
A.deepEqual(V.validate(valid,offered),{kind:"local",action:valid.objectAction});
for(const r of [{objectAction:null},{objectAction:{type:"push",targetId:"table1"}},{objectAction:{type:"overturn",targetId:"secret"}},{...valid,damage:"100d6"},{objectAction:{...valid.objectAction,cost:0}}])A.equal(V.validate(r,offered).kind,"blocked");
A.equal(V.validate(valid,[]).kind,"blocked");A.equal(V.validate({damage:"1d4"},offered).kind,"legacy");console.log("DM object action allowlist passed");
