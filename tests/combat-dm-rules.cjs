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
// Sequence: rounds in order, environment events interleaved by ledger position, repeats counted, nothing invented.
const seq=D.sequence({actions:[
 {kind:"enemy",name:"Eisenbart",target:"Held",result:"hit",mode:"power",ability:"Sturmfrucht",r:2,at:6},
 {kind:"spell",name:"Feuerball",element:"feuer",target:"Wache",result:"critical",r:1,at:3},
 {kind:"enemy",name:"Wache",element:"phys",target:"Held",result:"miss",mode:"melee",r:1,at:5,x:2},
 {kind:"fall",name:"Sturz über 2 Ebenen",target:"Wache",result:"severe",r:2,at:7}],
 environment:[{k:"ign",o:"barrel",q:3,r:1},{k:"spr",o:"crate",q:4,r:1},{k:"dst",o:"crate",q:7,r:2},{k:"zzz",q:8,r:2},{k:"dmg",t:"hero",q:8,r:2}],names:{barrel:"Ölfass",crate:"Kiste"}});
A.equal(seq,"Ablauf: R1: Held – Feuerball (feuer) → Wache: kritischer Treffer; Ölfass fängt Feuer; Feuer greift auf Kiste über; Wache – Nahkampf → Held: verfehlt ×2 | R2: Eisenbart – Sturmfrucht, Spezialangriff → Held: trifft; Wache stürzt (Sturz über 2 Ebenen): schwere Verletzung; Kiste zerbricht.");
A.equal(D.sequence({}),"","no data, no sequence");
A.equal(D.sequence({actions:[{kind:"weapon",name:"Schwert",target:"X",result:"hit"},{kind:"weapon",name:"Axt",target:"X",result:"miss"}]}),"Ablauf: Held – Schwert → X: trifft; Held – Axt → X: verfehlt.","old saves without rounds keep their order");
A.ok(D.keywords({sequence:seq}).endsWith(seq));

// Narration accepts fall highlights with a valid category only; fatal ranks high.
let h=N.actionHighlights([],{kind:"fall",name:"Sturz über 2 Ebenen",element:"phys",target:"Wache",result:"severe"});A.equal(h.length,1);A.equal(h[0].result,"severe");
A.equal(N.actionHighlights([],{kind:"fall",name:"Sturz",result:"hit"}).length,0,"fall needs an injury category");
const many=Array.from({length:30},(_,i)=>({kind:"weapon",name:"Schwert "+i,element:"phys",target:"Wache",result:"hit"}));let list=[];for(const e of many)list=N.actionHighlights(list,e);list=N.actionHighlights(list,{kind:"fall",name:"Sturz",element:"phys",target:"Boss",result:"fatal"});
A.ok(N.selectActions(list,3).some(e=>e.kind==="fall"),"fatal fall survives selection");
console.log("Combat DM rule bundle passed");
