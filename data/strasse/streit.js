/* Nach dem Streit (Entscheidung 202): das Spiel zur sechsten Lehre der Straße. An Meister Branns Amboss schmiedet der Held eine Entschuldigung aus vier von zwölf
   Satzstücken. Was trägt, benennt die Tat, nimmt sie auf sich, sieht den anderen und macht etwas wieder gut. Ein „aber“ gibt einen Riss, Ausflüchte bleiben kalt, große
   Worte verbrennen. Reine Funktionen ohne Uhr; data/app/08v-lehren.js zeigt und bucht. */
(function(root){'use strict';
const F=Object.freeze,PLAETZE=4,SCHLAEGE=3;
/* je Fall: vier tragende Stücke (tat, schuld, folge, gut), dann je zwei mit Riss, kalt, zu heiß, leer. */
const ART=F(['tat','schuld','folge','gut','riss','riss','kalt','kalt','heiss','heiss','leer','leer']);
const FAELLE=F([
 F({wer:'Jonte',bild:'arch_dieb_m_2',lage:'Du wolltest Jonte gestern am Tor abholen und hast es vergessen. Er hat zwei Stunden im Regen gestanden.',s:F([
  '„Ich habe dich gestern am Tor stehen lassen.“','„Ich habe es vergessen. Das war allein mein Fehler.“','„Du hast dich auf mich verlassen und zwei Stunden im Regen gefroren.“','„Am Markttag hole ich dich als Erstes ab, und heute trockne ich deinen Mantel.“',
  '„Ich habe dich warten lassen, aber du hättest ja auch losgehen können.“','„Es tut mir leid, aber ich hatte viel um die Ohren.“','„Es tut mir leid, falls du dich geärgert hast.“','„Da ist gestern wohl etwas schiefgelaufen.“','„Ich bin der schlechteste Freund der ganzen Stadt.“','„Verzeih mir sofort, sonst halte ich das nicht aus.“','„Du weißt ja, wie ich bin.“','„Reden wir einfach nicht mehr davon.“'])}),
 F({wer:'Imke',bild:'arch_haendler_w_2',lage:'Imke hat dir anvertraut, dass sie nicht lesen kann. Beim Würfeln hast du es weitererzählt.',s:F([
  '„Ich habe weitererzählt, was du mir anvertraut hast.“','„Niemand hat mich dazu gebracht. Ich habe es gesagt.“','„Jetzt wissen es Leute, denen du es nie erzählt hättest.“','„Ich gehe heute zu jedem, der dabei war, und bitte ihn, es für sich zu behalten.“',
  '„Ich habe es verraten, aber da haben alle geredet.“','„Es war falsch, aber du könntest ja auch lesen lernen.“','„Schade, dass du das so aufnimmst.“','„Falls dich das verletzt hat, tut es mir leid.“','„Ich rede nie wieder ein Wort, mit niemandem.“','„Ich habe alles zerstört, was es je zwischen uns gab.“','„So schlimm ist das doch nicht.“','„Morgen hat das jeder vergessen.“'])}),
 F({wer:'Harm',bild:'arch_handwerker_m_4',lage:'Harm hat dir seinen besten Meißel geliehen. Du hast ihn verloren und eine Woche lang nichts gesagt. Er sucht ihn immer noch.',s:F([
  '„Ich habe deinen Meißel verloren und eine Woche geschwiegen.“','„Ich hatte Angst, es dir zu sagen. Das war feige von mir.“','„Du hast die ganze Woche umsonst danach gesucht.“','„Ich bezahle dir einen neuen, und bis dahin helfe ich dir jeden Morgen.“',
  '„Ich habe ihn verloren, aber du hast doch genug andere.“','„Ich hätte es gesagt, aber du wirst immer gleich laut.“','„Der Meißel ist irgendwie weggekommen.“','„Falls dir etwas fehlt, tut mir das leid.“','„Ich darf nie wieder ein Werkzeug anfassen.“','„Ohne dich bin ich nichts, das musst du mir glauben.“','„Werkzeug geht nun mal verloren.“','„Frag lieber nicht nach dem Meißel.“'])})]);
const URTEIL=F({tat:'hält: Du sagst, was du getan hast.',schuld:'hält: Du nimmst es auf dich.',folge:'hält: Du siehst, was es für den anderen war.',gut:'hält: Du machst etwas wieder gut.',riss:'reißt: Nach dem „aber“ bist du nicht mehr schuld.',kalt:'zu kalt: Das klingt, als hätte es niemand getan.',heiss:'verbrannt: Jetzt geht es nur noch um dich.',leer:'taub: Damit ist nichts gesagt.'});
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Runde ---- */
function runde(seed){const r=zufall('streit|'+seed),z=n=>Math.floor(r()*n),a=ART.map((_,i)=>i),nr=+(/:(\d+)$/.exec(String(seed))?.[1]??z(3));for(let i=a.length-1;i>0;i--){const j=z(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return{seed:String(seed),fall:nr%FAELLE.length,ord:a,liegt:[],fest:[],weg:{},schlag:0,status:'da',log:[]}}
const fall=g=>FAELLE[g.fall],satz=(g,i)=>fall(g).s[i],gut=i=>i<PLAETZE;
/** Put a piece on the anvil or take it back. What has held stays, what has broken is gone. */
function lege(g,i){if(g.status!=='da'||!Number.isInteger(i)||i<0||i>=ART.length||g.fest.includes(i)||Object.hasOwn(g.weg,i))return null;if(g.liegt.includes(i))return{...g,liegt:g.liegt.filter(x=>x!==i)};return g.fest.length+g.liegt.length<PLAETZE?{...g,liegt:[...g.liegt,i]}:null}
const voll=g=>g.fest.length+g.liegt.length===PLAETZE;
function schmiede(g){if(g.status!=='da'||!voll(g))return null;const neu=[...g.liegt],fest=[...g.fest,...neu.filter(gut)],weg={...g.weg,...Object.fromEntries(neu.filter(i=>!gut(i)).map(i=>[i,1]))},schlag=g.schlag+1;
 return{g:{...g,liegt:[],fest,weg,schlag,status:fest.length===PLAETZE?'gut':schlag>=SCHLAEGE?'kalt':'da',log:[...g.log,neu]},neu:neu.map(i=>({i,art:ART[i],ok:gut(i)}))}}
const gelungen=g=>g.status==='gut';
function spiel(g,log){for(const l of log){if(!Array.isArray(l))return null;for(const i of l){g=lege(g,i);if(!g)return null}const r=schmiede(g);if(!r)return null;g=r.g}return g}
function echt(g,seed){if(!g||!Array.isArray(g.log)||g.log.length>SCHLAEGE)return false;const a=spiel(runde(seed),g.log);return!!a&&gelungen(a)&&gelungen(g)&&a.fall===g.fall&&a.schlag===g.schlag}
const FRAGE='Ein Freund hat dir etwas Wichtiges verschwiegen. Er sagt, er wollte dich schützen.';
const WENDUNG=F({gut:()=>'Und wenn es nicht das erste Mal war?',reden:()=>'Und wenn es nicht das erste Mal war?',abstand:()=>'Und wenn du es ihm wirklich schwer gemacht hast, ehrlich zu sein?'});
const WISSEN=F({t:'Eine gute Entschuldigung',x:'Forscher haben verglichen, welche Entschuldigungen wirken. Am meisten zählt, die Schuld klar auf sich zu nehmen, danach das Angebot, etwas wiedergutzumachen. Die Bitte um Verzeihung zählt am wenigsten. Je mehr davon zusammenkommt, desto eher glaubt man ihr.'});
const T=F({n:'Nach dem Streit',lehrer:'Meister Brann',
 anfang:'Meister Brann legt den Hammer weg und sieht dich an. „Du hast Streit gehabt. Das sieht man auf drei Straßen.“ Er zieht einen Kasten mit Satzstücken unter dem Amboss hervor. „Eine Entschuldigung ist Schmiedearbeit. Vier Stücke. Und keines darf nachgeben.“',
 regeln:F(['Lies, was passiert ist. Dann lege vier Satzstücke auf den Amboss.','Vier Dinge braucht es: was du getan hast, dass du es warst, was es für den anderen war und wie du es wiedergutmachst.','Ein „aber“ gibt einen Riss. Ausflüchte bleiben kalt, große Worte verbrennen.','Nach dem Schlag bleibt liegen, was hält. Was bricht, ist weg.',`Du hast ${SCHLAEGE} Schläge.`]),
 geschafft:'Brann hebt das Stück ins Licht und dreht es um. „Das hält“, sagt er. „Sagen musst du es selbst. Heute noch.“',
 verfehlt:'Brann wirft die Stücke zurück in den Kasten. „Kalt geworden“, sagt er. „Macht nichts. Man darf es noch einmal versuchen, solange der andere noch zuhört.“',
 gleich:'„Dann weißt du, was dir ein Freund wert ist“, sagt Brann. „Sag es ihm ruhig genauso.“',
 anders:'„Einmal ist ein Fehler“, sagt Brann. „Zweimal ist eine Gewohnheit. Das wiegt anders, da hast du recht.“',
 erzaehlt:'An Meister Branns Amboss liegen Sätze statt Eisen. Du legst sie aneinander, schlägst zu und hörst, welche hohl klingen.',
 ende:'Brann drückt dir einen kleinen Eisenring in die Hand, an einer Stelle geschweißt. „Fass an“, sagt er. „Da, wo er gebrochen war, ist er jetzt am dicksten.“'});
const api={PLAETZE,SCHLAEGE,ART,FAELLE,URTEIL,WISSEN,T,WENDUNG,FRAGE,runde,fall,satz,gut,lege,voll,schmiede,gelungen,spiel,echt};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestStreit=api;
})(typeof globalThis!=='undefined'?globalThis:this);
