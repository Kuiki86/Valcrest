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
function keywords({ground=null,objects=[],dark=false,weather=null,height=false,injuries=[],sequence=""}={}){
 const parts=[];const objs=[...new Set(objects.map(clean).filter(Boolean))].slice(0,8);
 const env=[GROUND[ground]||"",...objs].filter(Boolean);const hl=height?(typeof height==="string"&&clean(height)?clean(height)+" (erhöhte Stellen)":"erhöhte Stellen"):"";if(hl)env.push(hl);if(env.length)parts.push("Umgebung: "+env.join(", "));
 parts.push("Licht: "+(dark?"dunkel":"hell"));
 if(weather)parts.push("Wetter: "+clean(weather));
 const inj=injuries.filter(i=>i&&i.target&&RESULT_LABEL[i.result]).slice(0,6).map(i=>clean(i.target)+" "+RESULT_LABEL[i.result]+(i.cause?" ("+clean(i.cause)+")":""));
 if(inj.length)parts.push("Verletzungen: "+inj.join(", "));
 return "Stichworte: "+parts.join(" · ")+"."+(sequence?" "+String(sequence).slice(0,1200):"");
}
/* Sequence (08.12.2026, author): the DM must see which attacks and effects happened in which order, round by round,
   (HP snapshot events dmg/hel are left out: they repeat the hits of the actions one snapshot later)
   to tell the fight as a story. Pure translation of confirmed engine data; nothing is added or judged. */
const RESULT=f({hit:"trifft",miss:"verfehlt",critical:"kritischer Treffer",defeated:"besiegt",blocked:"abgewehrt",heal:"heilt",shield:"Schild",levitate:"schwebt",deflect:"lenkt ab",haste:"Eile",coat:"Beschichtung",trap:"Falle gestellt",persist:"wirkt fort",delayed:"verzögert",backfire:"schlägt auf den Wirker zurück",fizzle:"verpufft",enemyHeal:"heilt sich",surge:"Kraftschub",phase:"Phasenwechsel",reinforce:"Verstärkung",chargeAttack:"lädt einen Angriff auf",dodge:"weicht aus",split:"teilt sich",eject:"stößt ab",surrender:"ergibt sich",escape:"flieht",rage:"Raserei",corrode:"ätzt",poison:"vergiftet",ambush:"bereitet Hinterhalt vor",rescue:"rettet vor dem Tod",reflect:"reflektiert",counter:"kontert",nova:"Nova",absorb:"dämpft den Schaden"});
const MODE=f({melee:"Nahkampf",ranged:"Fernkampf",power:"Spezialangriff"});
const EVENT=f({sts:"Zustand",ign:"fängt Feuer",spr:"Feuer greift auf {} über",dst:"zerbricht",str:"wird getroffen",ovt:"kippt um",opr:"Mechanismus ausgelöst",ext:"Flammen an {} erlöschen",flr:"Stichflamme an {}",con:"Strom springt auf {} über",frz:"vereist",stm:"Dampf steigt auf",ovl:"arkane Entladung",fal:"stürzt herab",win:"Wind facht Feuer an",ert:"Erdwall entsteht",sab:"Maschine lahmgelegt",oil:"Öl läuft aus",lan:"Laterne zerbricht",run:"Rune aktiviert",abs:"absorbiert",mlt:"schmilzt",dry:"trocknet",thr:"Hitzereaktion",fin:"Kampfende",bph:"Bossphase",cho:"Entscheidung",sur:"Aufgabe",end:"Ende",fre:"freie Aktion"});
const el=v=>{const x=clean(v);return x&&x!=="phys"?" ("+x+")":""};
function actionText(a){
 const res=RESULT_LABEL[a.result]||RESULT[a.result]||clean(a.result),n=clean(a.name),t=clean(a.target),x=a.x>1?" ×"+Math.min(a.x,99):"";
 if(a.kind==="fall")return t+" stürzt ("+n+"): "+res;
 if(a.kind==="enemy")return n+" – "+(a.ability?clean(a.ability)+", ":"")+(MODE[a.mode]||"Angriff")+el(a.element)+(t?" → "+t:"")+": "+res+x;
 return "Held – "+n+(a.ability?" ["+clean(a.ability)+"]":"")+el(a.element)+(t?" → "+t:"")+": "+res+x;
}
function eventText(e,names={}){
 const label=EVENT[e.k];if(!label)return null;
 const who=clean(names[e.o]||names[e.t]||"");const st=e.k==="sts"&&e.s?" "+clean(e.s):"";
 if(label.includes("{}"))return who?label.replace("{}",who)+st:label.replace(/ (auf|an) \{\}/,"")+st;
 return (who?who+" ":"")+label+st;
}
function sequence({actions=[],environment=[],names={}}={}){
 const steps=[];
 (Array.isArray(actions)?actions:[]).forEach((a,i)=>{const s=a&&actionText(a);if(s)steps.push({r:Number.isInteger(a.r)?a.r:null,pos:Number.isInteger(a.at)?a.at-.5:null,i,s});});
 (Array.isArray(environment)?environment:[]).forEach((e,i)=>{const s=e&&eventText(e,names);if(s)steps.push({r:Number.isInteger(e.r)?e.r:null,pos:Number.isInteger(e.q)?e.q:null,i:1000+i,s});});
 if(!steps.length)return "";
 const key=v=>[v.r??Infinity,v.pos??Infinity,v.i];
 steps.sort((a,b)=>{const x=key(a),y=key(b);for(let k=0;k<3;k++)if(x[k]!==y[k])return x[k]-y[k];return 0;});
 const groups=[];for(const s of steps){const g=groups[groups.length-1];if(g&&g.r===s.r){if(g.items[g.items.length-1]!==s.s)g.items.push(s.s);}else groups.push({r:s.r,items:[s.s]});}
 return "Ablauf: "+groups.map(g=>(g.r!==null?"R"+g.r+": ":"")+g.items.join("; ")).join(" | ")+".";
}
return f({version:3,RESULT,MODE,EVENT,sequence,SEVERITY,FATAL,RESULT_LABEL,GROUND,severity,keywords,maxLevel:B?.elevation?.maxLevel??2});
});
