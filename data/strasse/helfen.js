/* Einer muss anfangen (Entscheidung 201): das Spiel zur zweiten Lehre der Straße. Auf dem Lumpenmarkt bricht jemand zusammen, acht Leute stehen herum.
   Der Held sieht nach, spricht Einzelne an und gibt jedem genau eine Aufgabe. In die Menge zu rufen kostet nur Zeit. Dem Mann geschieht nie etwas Schlimmes.
   Reihenfolge wie in der Ersten Hilfe: ansprechen, Hilfe holen, Atem prüfen, auf die Seite drehen, warm halten. Reine Funktionen ohne Uhr; data/app/08v-lehren.js zeigt und bucht. */
(function(root){'use strict';
const F=Object.freeze,ZEIT=9,RUF=5;
const LEUTE=F([['handwerker_m_3','mit dem weißen Bart'],['handwerker_m_4','im hellen Mantel'],['handwerker_m_5','mit dem braunen Hut'],['dieb_m_3','mit den Locken'],['bettler_m_2','mit der grauen Kapuze'],['haendler_m_2','mit dem hohen Hut'],['dieb_m_2','mit der schwarzen Kapuze'],['haendler_w_2','mit den dunklen Haaren'],['druide_w','mit den roten Zöpfen'],['druide_w_2','mit dem Pelzkragen'],['druide_w_5','mit dem blauen Haar'],['wache_w_2','mit dem roten Haar']].map(([b,m])=>F({b:'arch_'+b,m})));
/* Je Aufgabe: wem man sie gibt und wer nur so aussieht. */
const AUFGABEN=F({
 holen:F({n:'Die Heilerin holen',ruf:'„Lauf zur Heilerin und bring sie her!“',ja:F(['Hat eine leere Botentasche um und kennt hier jede Gasse.','Kommt gerade vom Haus der Heilerin und ist gut zu Fuß.']),nein:F(['Hat eine Botentasche um und stützt sich auf eine Krücke.','Hat lange Beine und fragt jeden nach dem Weg.'])}),
 platz:F({n:'Platz schaffen',ruf:'„Schieb die Leute zurück, er braucht Luft!“',ja:F(['Ruft sonst Fische aus, quer über den ganzen Markt.','Treibt sonst Ochsen und hat eine Stimme wie ein Horn.']),nein:F(['Singt sonst auf dem Markt und bringt heute nur ein Krächzen heraus.','Flüstert und wird rot, sobald jemand herschaut.'])}),
 drehen:F({n:'Beim Drehen helfen',ruf:'„Hilf mir, ihn auf die Seite zu drehen!“',ja:F(['Trägt sonst Säcke, steht ganz ruhig da und hat die Hände frei.','Pflegt zu Hause seit Jahren jemanden, der nicht aufstehen kann.']),nein:F(['Sieht stark aus und trägt den Arm in einer Schlinge.','Hat breite Schultern, ist kreidebleich und hält sich am Karren fest.'])}),
 decke:F({n:'Etwas Warmes bringen',ruf:'„Gib mir etwas Warmes zum Zudecken!“',ja:F(['Steht neben einem Stapel Wolldecken.','Trägt zwei dicke Mäntel übereinander.']),nein:F(['Verkauft sonst Tuch, der Karren ist schon leer.','Zittert selbst in einem nassen Hemd.'])}),
 licht:F({n:'Der Heilerin leuchten',ruf:'„Stell dich mit dem Licht an die Ecke, damit sie uns findet!“',ja:F(['Trägt eine Lampe, die hell brennt.','Zündet sonst die Laternen an, die Stange glimmt noch.']),nein:F(['Verkauft Lampen, in keiner ist Öl.','Hält eine Laterne, die eben ausgegangen ist.'])})});
const IDS=F(Object.keys(AUFGABEN));
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Runde ---- */
/** Eight people: one who fits for every task, three who only look like it. */
function runde(seed){const r=zufall('helfen|'+seed),z=n=>Math.floor(r()*n),mix=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=z(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const wer=mix([...IDS.map(k=>[k,1,z(2)]),...mix(IDS).slice(0,3).map(k=>[k,0,z(2)])]),leute=mix(LEUTE.map((_,i)=>i)).slice(0,8);
 return{seed:String(seed),leute,wer,zeit:ZEIT,wach:false,atem:false,getan:{},ab:[],status:'da',log:[]}}
const person=(g,i)=>LEUTE[g.leute[i]],merkmal=(g,i)=>person(g,i).m,sieht=(g,i)=>{const [k,ja,v]=g.wer[i];return AUFGABEN[k][ja?'ja':'nein'][v]};
const offen=g=>IDS.filter(k=>!Object.hasOwn(g.getan,k));
const weiter=(g,o,x)=>{const n={...g,...o,zeit:g.zeit-1,log:[...g.log,x]};return{...n,status:n.wach&&n.atem&&!offen(n).length?'gut':n.zeit<1||n.zeit<RUF&&!Object.hasOwn(n.getan,'holen')?'spaet':'da'}};
/** What the hero does himself: talk to the man, watch his breath. */
function tu(g,was){if(g.status!=='da'||!['wach','atem'].includes(was)||g[was]||was==='atem'&&!g.wach)return null;return weiter(g,{[was]:true},['t',was])}
/** Shouting into the crowd: everyone looks at someone else. */
const rufe=g=>g.status==='da'?weiter(g,{},['r','']):null;
/** One person, one task. First someone has to have looked what is wrong; turning him over needs a look at his breath. */
function bitte(g,i,k){if(g.status!=='da'||!g.wach||!Number.isInteger(i)||!g.wer[i]||!IDS.includes(k)||Object.hasOwn(g.getan,k)||Object.values(g.getan).includes(i)||g.ab.includes(i)||k==='drehen'&&!g.atem)return null;
 const ok=g.wer[i][0]===k&&g.wer[i][1]===1;return{g:weiter(g,ok?{getan:{...g.getan,[k]:i}}:g.wer[i][1]?{}:{ab:[...g.ab,i]},['b',i,k]),ok}}
const gelungen=g=>g.status==='gut';
function spiel(g,log){for(const x of log){const r=x?.[0]==='t'?tu(g,x[1]):x?.[0]==='r'?rufe(g):x?.[0]==='b'?bitte(g,x[1],x[2])?.g:null;if(!r)return null;g=r}return g}
function echt(g,seed){if(!g||!Array.isArray(g.log)||g.log.length>ZEIT)return false;const a=spiel(runde(seed),g.log);return!!a&&gelungen(a)&&a.zeit===g.zeit}
const FRAGE='In einer leeren Gasse liegt ein verletzter Wachmann im Dreck. Gestern hat er deinen Nachbarn abgeführt.';
const WENDUNG=F({helfen:()=>'Und wenn er dich dabei erkennt und morgen auch dich abführt?',schicken:()=>'Und wenn heute Nacht niemand mehr kommt?',gehen:()=>'Und wenn du der Einzige bist, der hier noch vorbeikommt?'});
const WISSEN=F({t:'Sprich jemanden an',x:'In einer Menge wartet leicht jeder auf den anderen. Wer Hilfe braucht, spricht deshalb eine bestimmte Person an und gibt ihr eine klare Aufgabe. Reagiert jemand nicht: laut ansprechen, die 112 rufen, die Atmung prüfen. Atmet er normal, kommt er in die stabile Seitenlage und wird warm gehalten.'});
const T=F({n:'Einer muss anfangen',lehrer:'Mutter Ratte',
 anfang:'Auf dem Lumpenmarkt sackt ein Mann neben seinem Karren zusammen. Acht Leute bleiben stehen, und jeder sieht den anderen an. Mutter Ratte hält dich am Ärmel. „Die warten alle, dass einer anfängt“, sagt sie. „Also fang an.“',
 regeln:F(['Sieh zuerst selbst nach: Sprich den Mann an und prüfe später seinen Atem.','Tippe jemanden an und schau genau hin. Hinsehen kostet keine Zeit.','Gib jedem nur eine Aufgabe, und zwar dem, der sie jetzt auch schaffen kann.','Schick früh jemanden zur Heilerin, spätestens im fünften Augenblick.','In die Menge zu rufen kostet Zeit und hilft selten.','Du hast neun Augenblicke für zwei eigene Handgriffe und fünf Aufgaben.']),
 wach:'Du kniest dich hin und sprichst ihn laut an. Er antwortet nicht. Du brauchst Hilfe.',
 atem:'Du beugst dich über ihn und zählst mit. Seine Brust hebt und senkt sich. Er atmet.',
 ruf:'„Hilft denn keiner?“ Alle sehen sich um. Jeder meint, du meinst den Nebenmann.',
 ja:'Ein kurzes Nicken, und es passiert.',
 falsch:'„Ich? Dafür bin ich nicht der Richtige.“ Und schon ist ein Augenblick vorbei.',
 kannnicht:'„Das kann ich gerade nicht“, und du siehst selbst, warum.',
 geschafft:'Als die Heilerin kommt, liegt der Mann warm auf der Seite und schlägt die Augen auf. „Gut gemacht“, sagt sie, und sieht dabei fünf Leute an.',
 verfehlt:'Mutter Ratte schiebt dich sanft zur Seite, zeigt auf fünf Leute, und jeder rennt. Dem Mann geht es bald besser. „Noch mal“, sagt sie zu dir. „Du redest noch zu allen statt zu einem.“',
 gleich:'„Dann weißt du es jetzt schon“, sagt Mutter Ratte. „Im Dunkeln denkt man nicht mehr lange nach.“',
 anders:'„Ja“, sagt Mutter Ratte. „Helfen ist leicht, solange es nichts kostet. Darum üben wir es hier.“',
 erzaehlt:'Mitten auf dem Lumpenmarkt liegt ein Mann, und acht Leute sehen zu. Du zeigst auf einen nach dem anderen, bis jeder etwas zu tun hat.',
 ende:'Mutter Ratte klopft dir den Staub von den Knien. „Acht Leute“, sagt sie. „Und auf einmal waren es Nachbarn.“'});
const api={ZEIT,RUF,LEUTE,AUFGABEN,IDS,WISSEN,T,WENDUNG,FRAGE,runde,person,merkmal,sieht,offen,tu,rufe,bitte,gelungen,spiel,echt};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestHelfen=api;
})(typeof globalThis!=='undefined'?globalThis:this);
