/* Man sieht sich wieder (Entscheidung 199): das Spiel zur vierten Lehre der Straße. An jedem Markttag tauscht der Held mit drei Banden zugleich eine Kiste.
   Beide Seiten packen verdeckt: voll oder leer. Eine Bande macht es wie er, eine vergisst lange nichts, eine probiert, was sie sich erlauben kann. Einmal geht
   eine Kiste aus Versehen kaputt. Wie viele Markttage es gibt, weiß niemand. Reine Funktionen ohne Uhr; data/app/08v-lehren.js zeigt und bucht. */
(function(root){'use strict';
const F=Object.freeze,BANDEN=F(['kraehen','zaehne','nebel']),ARTEN=F(['spiegel','lang','probiert']),MIN=6,MAX=9,JE=7;
/* eigene Kiste / fremde Kiste: true ist voll. */
const LOHN=(ich,du)=>ich?du?3:0:du?5:1;
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Runde ---- */
function runde(seed){const r=zufall('tausch|'+seed),z=n=>Math.floor(r()*n),a=[...ARTEN];for(let i=2;i>0;i--){const j=z(i+1);[a[i],a[j]]=[a[j],a[i]]}let tage=MIN;while(tage<MAX&&r()<.6)tage++;
 return{seed:String(seed),art:Object.fromEntries(BANDEN.map((b,i)=>[b,a[i]])),tage,pech:1+z(3),i:0,summe:0,zug:[],status:'da'}}
/** Does this band pack honestly today? h: the hero's earlier crates for it, e: its own; true is full. */
function packt(art,h,e){const n=h.length;if(!n)return true;
 if(art==='spiegel')return h[n-1];
 if(art==='lang'){const l=h.lastIndexOf(false);return l<0||n-1-l>=3}
 /* „probiert“: friendly once, then empty crates until someone answers one of them. After that it plays fair, takes a deserved answer and returns an undeserved one. */
 if(!h.some((x,i)=>i&&!x&&!e[i-1]))return false;return h[n-1]||e[n-2]===false}
/** One market day. wahl: per band true for a full crate. */
function handle(g,wahl){if(g.status!=='da'||!wahl||BANDEN.some(b=>typeof wahl[b]!=='boolean'))return null;const du={},lohn={},pech={};
 for(const b of BANDEN){const will=packt(g.art[b],g.zug.map(z=>z.ich[b]),g.zug.map(z=>z.du[b]));pech[b]=will&&g.art[b]==='spiegel'&&g.i===g.pech;du[b]=will&&!pech[b];lohn[b]=LOHN(wahl[b],du[b])}
 const plus=BANDEN.reduce((s,b)=>s+lohn[b],0),i=g.i+1;return{g:{...g,i,summe:g.summe+plus,zug:[...g.zug,{ich:Object.fromEntries(BANDEN.map(b=>[b,wahl[b]])),du}],status:i>=g.tage?'aus':'da'},du,lohn,plus,pech}}
const ziel=g=>JE*g.tage,gelungen=g=>g.status==='aus'&&g.summe>=ziel(g);
const spiel=(g,zuege)=>{for(const z of zuege){const r=handle(g,z?.ich);if(!r)return null;g=r.g}return g};
/** Played again from the seed, the same crates must lead to the same store. */
function echt(g,seed){if(!g||!Array.isArray(g.zug)||g.zug.length>MAX)return false;const a=spiel(runde(seed),g.zug);return!!a&&gelungen(a)&&a.summe===g.summe}
const FRAGE='Die Hafenkrähen haben sich an jede Abmachung gehalten. Jetzt erfährst du, dass die halbe Bande mit Fieber liegt. Ihr Lager steht heute Nacht so gut wie offen.';
const WENDUNG=F({nehmen:()=>'Und wenn sie wieder gesund sind und euch nächste Woche gegenüberstehen?',halten:()=>'Und wenn sie euch letzten Monat betrogen haben?',warnen:()=>'Und wenn sie euch letzten Monat betrogen haben?'});
const WISSEN=F({t:'Wie du mir, so ich dir',x:'Um 1980 ließ der Forscher Robert Axelrod Computerprogramme in einem solchen Spiel gegeneinander antreten. Zweimal gewann ein sehr einfaches: freundlich anfangen und dann tun, was der andere zuletzt tat. Passieren Versehen, fährt besser, wer ab und zu einfach verzeiht.'});
const ARTTEXT=F({spiegel:'hat es immer so gemacht wie du am Markttag davor',lang:'hat einen Betrug lange nicht vergessen',probiert:'hat probiert, was sie sich bei dir erlauben kann'});
const T=F({n:'Man sieht sich wieder',lehrer:'Ole Kettenbrecher',
 anfang:'Ole stellt drei Kisten vor dich hin. „Eine für jede Bande“, sagt er. „Du packst, sie packen, aufgemacht wird erst zu Hause. Du kannst sie leer lassen. Können die auch.“ Er zieht den Riemen fest. „Aber nächste Woche stehen sie wieder da.“',
 regeln:F(['An jedem Markttag tauschst du mit allen drei Banden je eine Kiste. Voll oder leer, das sieht man erst danach.','Beide voll: 3 Vorräte für dich. Deine leer, ihre voll: 5. Beide leer: 1. Deine voll, ihre leer: nichts.','Jede Bande hat ihre eigene Art. Welche, siehst du nur an dem, was sie tut.','Manchmal geht wirklich etwas schief. Die Ausrede klingt aber immer gleich.','Wann der letzte Markttag ist, weiß niemand.',`Geschafft ist es, wenn du im Schnitt ${JE} Vorräte je Markttag nach Hause bringst.`]),
 ausrede:'„Uns ist die Kiste ins Wasser gefallen.“',
 geschafft:'Ole hebt das Regal an, um zu sehen, wie schwer es ist. „Voll“, sagt er. „Und grüßen tun sie dich auch noch alle.“',
 verfehlt:'Ole schaut ins halb leere Regal. „Entweder haben sie dich ausgenommen, oder keiner traut dir mehr. Fang noch mal an. Freundlich.“',
 gleich:'„Gut“, sagt Ole. „Dann wissen sie, woran sie bei dir sind. Das ist mehr wert als eine Kiste.“',
 anders:'„Hm“, sagt Ole. „Gestern zählt bei dir also auch. Pass auf, dass es nicht ewig zählt.“',
 erzaehlt:'Woche für Woche trägst du Kisten zum Markt, zu den Hafenkrähen, den Eisenzähnen und den Nebelkindern. Jedes Mal musst du neu entscheiden, was darin ist.',
 ende:'Ole reicht dir eine Kiste. Sie ist voll. „Nächste Woche bist du dran“, sagt er.'});
const api={BANDEN,ARTEN,MIN,MAX,JE,LOHN,WISSEN,T,WENDUNG,FRAGE,ARTTEXT,runde,packt,handle,ziel,gelungen,spiel,echt};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestTausch=api;
})(typeof globalThis!=='undefined'?globalThis:this);
