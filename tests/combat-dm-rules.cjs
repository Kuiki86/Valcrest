"use strict";
// DM rule bundle: injury categories and situation-dependent glossary (no mechanics).
const A=require("node:assert/strict"),D=require("../data/combat-dm-rules.js"),N=require("../data/combat-narration.js");
const sev=(d,m,h)=>D.severity(d,m,h).key;
A.equal(sev(0,40,40),"scratch");A.equal(sev(4,40,36),"scratch","10 % = Kratzer");A.equal(sev(5,40,35),"light");A.equal(sev(10,40,30),"light","25 %");
A.equal(sev(11,40,29),"moderate");A.equal(sev(20,40,20),"moderate","50 %");A.equal(sev(21,40,19),"severe");A.equal(sev(39,40,1),"severe");
A.equal(sev(3,40,0),"fatal","drop to 0 is fatal regardless of size");A.equal(sev(3,40,-2),"fatal");A.equal(sev(NaN,0,5),"scratch","robust input");
A.deepEqual(Object.values(D.RESULT_LABEL),["Kratzer","leichte Verletzung","mittlere Verletzung","schwere Verletzung","tödlich"]);
A.ok(Object.isFrozen(D)&&Object.isFrozen(D.SEVERITY)&&Object.isFrozen(D.GROUND));
// Keyword line: surroundings, light, weather and confirmed injuries only; compact and free of rule text.
A.equal(D.keywords({}),"Stichworte: Licht: hell.","nothing known: only light");
const kw=D.keywords({ground:"cobble",objects:["Kiste","Ölfass","Kiste","Wasser"],dark:true,weather:"Regen",height:true,injuries:[{target:"Wache",result:"severe",cause:"Sturz über 2 Ebenen"},{target:"X",result:"hit"}]});
A.equal(kw,"Stichworte: Umgebung: Kopfsteinpflaster, Kiste, Ölfass, Wasser, erhöhte Stellen · Licht: dunkel · Wetter: Regen · Verletzungen: Wache schwere Verletzung (Sturz über 2 Ebenen).");
A.ok(!/Stufe|Treppe|\+1|W6|Regel/.test(kw),"no rule language");A.ok(kw.length<200);
A.equal(D.keywords({objects:["a;b·c\n"]}),"Stichworte: Umgebung: a b c · Licht: hell.","separators and control characters cleaned");
A.equal(Object.keys(D.GROUND).length,12);
// Narration accepts fall highlights with a valid category only; fatal ranks high.
let h=N.actionHighlights([],{kind:"fall",name:"Sturz über 2 Ebenen",element:"phys",target:"Wache",result:"severe"});A.equal(h.length,1);A.equal(h[0].result,"severe");
A.equal(N.actionHighlights([],{kind:"fall",name:"Sturz",result:"hit"}).length,0,"fall needs an injury category");
const many=Array.from({length:30},(_,i)=>({kind:"weapon",name:"Schwert "+i,element:"phys",target:"Wache",result:"hit"}));let list=[];for(const e of many)list=N.actionHighlights(list,e);list=N.actionHighlights(list,{kind:"fall",name:"Sturz",element:"phys",target:"Boss",result:"fatal"});
A.ok(N.selectActions(list,3).some(e=>e.kind==="fall"),"fatal fall survives selection");
console.log("Combat DM rule bundle passed");
