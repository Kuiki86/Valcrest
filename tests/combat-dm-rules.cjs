"use strict";
// DM rule bundle: injury categories and situation-dependent glossary (no mechanics).
const A=require("node:assert/strict"),D=require("../data/combat-dm-rules.js"),N=require("../data/combat-narration.js");
const sev=(d,m,h)=>D.severity(d,m,h).key;
A.equal(sev(0,40,40),"scratch");A.equal(sev(4,40,36),"scratch","10 % = Kratzer");A.equal(sev(5,40,35),"light");A.equal(sev(10,40,30),"light","25 %");
A.equal(sev(11,40,29),"moderate");A.equal(sev(20,40,20),"moderate","50 %");A.equal(sev(21,40,19),"severe");A.equal(sev(39,40,1),"severe");
A.equal(sev(3,40,0),"fatal","drop to 0 is fatal regardless of size");A.equal(sev(3,40,-2),"fatal");A.equal(sev(NaN,0,5),"scratch","robust input");
A.deepEqual(Object.values(D.RESULT_LABEL),["Kratzer","leichte Verletzung","mittlere Verletzung","schwere Verletzung","tödlich"]);
A.ok(Object.isFrozen(D)&&Object.isFrozen(D.SEVERITY)&&Object.isFrozen(D.GLOSSARY));
const base=D.digest({});A.equal(base,D.GLOSSARY.tuple,"empty combat: only the tuple legend");
const full=D.digest({actions:[["fall","Sturz über 1 Ebene","phys","Wache","light"]],arena:{objects:[{objectId:"crate"},{objectId:"water"},{objectId:"barrel",contents:"oil"}]},grid:{z:{"1,1":1}},weather:"rain",dark:true});
for(const k of ["tuple","fall","height","objects","water","oil","dark","weather"])A.ok(full.includes(D.GLOSSARY[k]),k);
A.ok(!D.digest({arena:{objects:[{objectId:"crate"}]}}).includes(D.GLOSSARY.height),"no height text without heights");
A.ok(full.length<1500,"compact: "+full.length);
// Narration accepts fall highlights with a valid category only; fatal ranks high.
let h=N.actionHighlights([],{kind:"fall",name:"Sturz über 2 Ebenen",element:"phys",target:"Wache",result:"severe"});A.equal(h.length,1);A.equal(h[0].result,"severe");
A.equal(N.actionHighlights([],{kind:"fall",name:"Sturz",result:"hit"}).length,0,"fall needs an injury category");
const many=Array.from({length:30},(_,i)=>({kind:"weapon",name:"Schwert "+i,element:"phys",target:"Wache",result:"hit"}));let list=[];for(const e of many)list=N.actionHighlights(list,e);list=N.actionHighlights(list,{kind:"fall",name:"Sturz",element:"phys",target:"Boss",result:"fatal"});
A.ok(N.selectActions(list,3).some(e=>e.kind==="fall"),"fatal fall survives selection");
console.log("Combat DM rule bundle passed");
