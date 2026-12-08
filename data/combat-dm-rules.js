/* Combat DM rule bundle (08.12.2026). One place that explains to the DM what the engine's confirmed combat data means.
   It adds no mechanics: it only translates engine results (codes, levels, damage) into narrative categories and a compact,
   situation-dependent glossary. Rule freeze: new combat mechanics are not added here. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-balance.js"));else root.ValcrestCombatDMRules=factory(root.ValcrestCombatBalance);})(typeof globalThis!=="undefined"?globalThis:this,function(B){
"use strict";
const f=Object.freeze;
/* Injury categories by damage relative to the target's maximum hit points; "fatal" when the hit drops it to 0. */
const SEVERITY=f([f({key:"scratch",label:"Kratzer",upTo:.10}),f({key:"light",label:"leichte Verletzung",upTo:.25}),f({key:"moderate",label:"mittlere Verletzung",upTo:.50}),f({key:"severe",label:"schwere Verletzung",upTo:Infinity})]);
const FATAL=f({key:"fatal",label:"tödlich"});
function severity(damage,maxHp,hpAfter){
 const d=Math.max(0,Number(damage)||0),m=Math.max(1,Number(maxHp)||1);
 if(Number.isFinite(hpAfter)&&hpAfter<=0)return FATAL;
 const r=d/m;return SEVERITY.find(s=>r<=s.upTo)||SEVERITY[SEVERITY.length-1];
}
const RESULT_LABEL=f(Object.fromEntries([...SEVERITY.map(s=>[s.key,s.label]),[FATAL.key,FATAL.label]]));
/* Glossary entries; only those relevant to the current combat are sent. */
const GLOSSARY=f({
 tuple:"actions: [Art, Name, Element, Ziel, Ergebnis, Angriffsmodus, optional Spezialfähigkeit]; environment: k=Ereigniscode, o=Objekt, p=Feld, st=Zustand, t=Ziel, s=Status.",
 fall:"Art fall = Sturz über eine Kante; Ergebnis scratch=Kratzer, light=leichte Verletzung, moderate=mittlere, severe=schwere Verletzung, fatal=tödlich. Erzähle genau diese Schwere, keine schwerere oder leichtere.",
 height:"Das Kampffeld hat Höhenstufen 0 bis 2 (Boden, Podest, hohes Podest), verbunden durch Treppen, Rampen oder Leitern. Wer höher steht, hat Überblick; Kanten ohne Übergang sind Abgründe.",
 objects:"Kisten, Fässer und andere Objekte sind Teil des Schlachtfelds: sie geben Deckung, können brechen, brennen oder umgestoßen werden. Nur bestätigte Zustände erzählen.",
 water:"Wasserflächen bremsen und durchnässen; gefrorenes Wasser ist Eis.",
 oil:"Ölfässer und Öllachen können bei Feuer explodieren oder brennen, aber nur, wenn ein Ereignis das bestätigt.",
 dark:"Teile des Felds liegen im Dunkeln; Sicht und Zielen sind dort erschwert.",
 weather:"Das Wetter wirkt auf den Kampf (z. B. Regen, Wind, Gewitter); nur die bestätigten Folgen erzählen."
});
/* Pick the glossary lines that matter for this combat (compact: unused rules never reach the DM). */
function digest({actions=[],arena=null,grid=null,weather=null,dark=false}={}){
 const keys=["tuple"];const objs=Array.isArray(arena?.objects)?arena.objects:[];
 if(actions.some(a=>(Array.isArray(a)?a[0]:a?.kind)==="fall"))keys.push("fall");
 if(grid?.z&&Object.keys(grid.z).length)keys.push("height");
 if(objs.some(o=>o&&o.objectId!=="water"&&o.objectId!=="oil"))keys.push("objects");
 if(objs.some(o=>o?.objectId==="water"))keys.push("water");
 if(objs.some(o=>o?.objectId==="oil"||(o?.objectId==="barrel"&&o.contents==="oil")))keys.push("oil");
 if(dark)keys.push("dark");
 if(weather)keys.push("weather");
 return keys.map(k=>GLOSSARY[k]).join(" ");
}
return f({version:1,SEVERITY,FATAL,RESULT_LABEL,GLOSSARY,severity,digest,maxLevel:B?.elevation?.maxLevel??2});
});
