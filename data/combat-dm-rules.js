/* Combat DM rule bundle (08.12.2026). One place that explains to the DM what the engine's confirmed combat data means.
   It adds no mechanics: it only translates engine results (damage) into narrative categories and builds a short
   keyword line (surroundings, light, weather, injuries) from which the DM improvises. Rule freeze: new combat mechanics are not added here. */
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
/* Keyword line (08.12.2026, author): the DM only needs weather, light and surroundings as cues and improvises the
   story in context. Confirmed injuries are named by category so the DM tells exactly that severity. */
const GROUND=f({cobble:"Kopfsteinpflaster",marble:"Marmorboden",arcaneStone:"Runenstein",metal:"Metallplatten",mud:"Schlamm",dock:"Hafensteg",grass:"Gras",sewer:"Kanalziegel",earth:"festgetretene Erde",wood:"Holzdielen",rock:"Fels",tile:"Fliesen"});
const clean=v=>String(v??"").replace(/[\u0000-\u001f\u007f;·]/g," ").replace(/\s+/g," ").trim().slice(0,60);
function keywords({ground=null,objects=[],dark=false,weather=null,height=false,injuries=[]}={}){
 const parts=[];const objs=[...new Set(objects.map(clean).filter(Boolean))].slice(0,8);
 const env=[GROUND[ground]||"",...objs].filter(Boolean);if(env.length)parts.push("Umgebung: "+env.join(", ")+(height?", erhöhte Stellen":""));else if(height)parts.push("Umgebung: erhöhte Stellen");
 parts.push("Licht: "+(dark?"dunkel":"hell"));
 if(weather)parts.push("Wetter: "+clean(weather));
 const inj=injuries.filter(i=>i&&i.target&&RESULT_LABEL[i.result]).slice(0,6).map(i=>clean(i.target)+" "+RESULT_LABEL[i.result]+(i.cause?" ("+clean(i.cause)+")":""));
 if(inj.length)parts.push("Verletzungen: "+inj.join(", "));
 return "Stichworte: "+parts.join(" · ")+".";
}
return f({version:2,SEVERITY,FATAL,RESULT_LABEL,GROUND,severity,keywords,maxLevel:B?.elevation?.maxLevel??2});
});
