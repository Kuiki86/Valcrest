/* Die Lehren der Straße (Entscheidung 178): Regeln und Wortlaut. Erste Lehre „Das Brot der Witwe“: Wer hat etwas gesehen, wer nur davon gehört?
   Das Spiel prüft nur die Tatsachen. Ob die Tat richtig war, entscheidet der Spieler; dazu gibt es weder Punkte noch eine Musterlösung.
   Reine Funktionen ohne Würfel und Uhr; data/app/08n-strasse.js zeigt und bucht. Jede Änderung liefert den neuen Stand oder null. */
(function(root){'use strict';
const F=Object.freeze,hat=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),ganz=n=>Number.isInteger(n)&&n>=0;
const SATZ=140,NOETIG=3;
const FINGER=F({
 not:F({n:'Not',frage:'War die Gefahr echt, und war sie da?',ja:'Die Not war echt.',nein:'Es gab keine Not.'}),
 weg:F({n:'Weg',frage:'Gab es einen Weg, der weniger kaputt macht?',ja:'Es blieb kein anderer Weg.',nein:'Es gab einen besseren Weg.'}),
 gewicht:F({n:'Gewicht',frage:'Wog das Gerettete viel schwerer als der Schaden?',ja:'Der Schaden war klein.',nein:'Der Schaden war groß.'}),
 rechnung:F({n:'Rechnung',frage:'Steht jemand dafür gerade und macht es wieder gut?',ja:'Es wird wiedergutgemacht.',nein:'Niemand steht dafür gerade.'})});
const K=F(Object.keys(FINGER));
/* z: war dabei und sagt, was ist. h: hat davon gehört und kann falsch liegen. ja/nein: der Finger hält oder hält nicht. */
const z=(n,rolle,ja,nein)=>F({n,rolle,ja,nein}),f=(sah,hoerte,ab,an)=>F({z:sah,h:hoerte,ab,an});
const FAELLE=F([
 F({id:'brot',n:'Das Brot der Witwe',fragen:6,rollen:true,lage:'Ein Lastträger hat der Bäckerswitwe Harms ein Brot gestohlen. Jetzt steht die halbe Gasse vor der Tür, und jeder weiß etwas.',tat:'War es in Ordnung, das Brot zu nehmen?',
  urteil:F({recht:'Es war in Ordnung.',grau:'Es war falsch, aber ich verstehe es.',falsch:'Es war falsch.'}),
  finger:F({
   not:f(z('Die Nachbarin','wohnt Wand an Wand mit ihm','„Seit drei Tagen raucht da kein Ofen. Ich höre nachts die Kinder, und ich weiß, wie sich Hunger anhört.“','„Not? Gestern gab es da drüben Braten. Ich habe den Topf geschrubbt.“'),z('Der Wirt','hat es am Tresen aufgeschnappt','„Halb verhungert sollen die sein, sagt man.“','„Der soll doch gerade erst Lohn bekommen haben.“'),'Und wenn zu Hause ein Braten auf dem Tisch gestanden hätte?','Und wenn die Kinder seit drei Tagen nichts gegessen hätten?'),
   weg:f(z('Die Köchin','stand am Kessel der Suppenküche','„Er war bei mir. Der Kessel war leer, ich musste ihn wegschicken. Und anschreiben lässt die Witwe keinen, das hat sie ihm vor mir gesagt.“','„Der Kessel war voll. Ich habe ihn noch gerufen, und er ist an mir vorbeigelaufen.“'),z('Ein Fuhrmann','kam später vorbei','„Der soll vorher überall gefragt haben.“','„Gefragt hat der wohl keinen.“'),'Und wenn die Suppenküche offen gewesen wäre, zwei Straßen weiter?','Und wenn er vorher an jeder Tür gefragt hätte und keine aufgegangen wäre?'),
   gewicht:f(z('Der Geselle','arbeitet in der Backstube','„Ein Brot von achtzig. Bis Mittag war es nachgebacken.“','„Das war unser letztes Mehl. Morgen bleibt der Ofen kalt, und davon lebt sie.“'),z('Die Marktfrau','kennt die Witwe vom Sehen','„Die hat bestimmt Geld unter der Diele.“','„Die soll selbst kaum noch etwas haben.“'),'Und wenn es das letzte Mehl der Witwe gewesen wäre?','Und wenn achtzig Brote im Regal gelegen hätten?'),
   rechnung:f(z('Die Witwe Harms','stand hinter dem Tresen','„Er ist stehen geblieben und hat gesagt: Das arbeite ich ab. Heute früh war er da und hat Säcke getragen.“','„Gelacht hat er. Nächstes Mal nehme ich zwei, hat er gerufen, und weg war er.“'),z('Ein Zechbruder','hat ihn seitdem nicht gesehen','„Leidtun soll es ihm.“','„Er soll damit geprahlt haben.“'),'Und wenn er gelacht hätte und weggelaufen wäre?','Und wenn er am nächsten Morgen ihre Säcke getragen hätte?')}),
  wissen:F({t:'Gesehen oder gehört',x:'Wer etwas selbst gesehen hat, ist eine bessere Quelle als jemand, der nur davon gehört hat. Auch vor Gericht wiegt Hörensagen deshalb weniger als die Aussage eines Augenzeugen.'})}),
 F({id:'kohle',n:'Ein Sack Kohlen',fragen:6,rollen:true,lage:'Mitten im Winter hat die Näherin Alma nachts einen Sack Kohlen aus dem Hof des Händlers Harke getragen.',tat:'War es in Ordnung, die Kohlen zu nehmen?',
  urteil:F({recht:'Es war in Ordnung.',grau:'Es war falsch, aber ich verstehe es.',falsch:'Es war falsch.'}),
  finger:F({
   not:f(z('Die Hebamme','war an dem Abend in Almas Kammer','„Das Wasser in der Schüssel war gefroren. Ihre alte Mutter hätte die Nacht nicht überstanden.“','„Da war es warm. Sie wollte einen Vorrat für später, das hat sie mir selbst erzählt.“'),z('Ein Kartenspieler','kennt Almas Haus von außen','„Da oben ist es kalt wie im Grab, heißt es.“','„Die soll einen ganzen Schuppen voll haben.“'),'Und wenn es in der Kammer längst warm gewesen wäre?','Und wenn ihre Mutter die Nacht nicht überstanden hätte?'),
   weg:f(z('Der Nachtwächter','ging seine Runde am Hof','„Zweimal hat sie geklopft. Keiner hat aufgemacht.“','„Das Tor stand offen, und der Schreiber saß bei Licht. Sie ist an ihm vorbeigeschlichen.“'),z('Der Lampenputzer','arbeitet eine Straße weiter','„Geklopft soll sie haben.“','„Die soll niemanden gefragt haben.“'),'Und wenn der Schreiber noch wach gewesen wäre und sie hätte fragen können?','Und wenn sie zweimal geklopft und niemand geöffnet hätte?'),
   gewicht:f(z('Der Schreiber','führt Harkes Lagerbuch','„Ein Sack von vierhundert. Den trage ich als Bruch ein.“','„Der Sack war schon bezahlt, vom Armenhaus. Da sitzen sie heute im Kalten.“'),z('Der Kutscher','fährt manchmal für Harke','„Bei Harke merkt das doch keiner.“','„Irgendwem soll der Sack gefehlt haben.“'),'Und wenn der Sack dem Armenhaus gehört hätte?','Und wenn es einer von vierhundert gewesen wäre?'),
   rechnung:f(z('Die Hofmagd','hat morgens den Hof gefegt','„Am Tor steckte ein Zettel. Ihr Name, ein Sack Kohlen, und wann sie zahlt.“','„Ins Gesicht hat sie mir geschworen, ein anderer sei es gewesen. Sie hat sogar einen Namen genannt.“'),z('Die Krämerin','redet gern über Leute','„Sie will das wohl bezahlen.“','„Sie soll alles abstreiten.“'),'Und wenn sie einem anderen die Schuld gegeben hätte?','Und wenn am Morgen ein Zettel mit ihrem Namen am Tor gesteckt hätte?')}),
  wissen:F({t:'Notstand',x:'In Deutschland kann eine Tat durch Notstand gerechtfertigt sein (§ 34 StGB). Dafür muss die Gefahr gegenwärtig und nicht anders abwendbar sein, und das Gerettete muss wesentlich schwerer wiegen als der Schaden.'})}),
 F({id:'flasche',n:'Die Flasche im Fenster',fragen:5,rollen:false,lage:'Diesmal geht es um dich. Deine alte Nachbarin Gerda hat hohes Fieber. Der Apotheker bleibt beim vollen Preis, und so viel hast du nicht. Die Flasche steht im Fenster.',tat:'Nimmst du sie?',
  urteil:F({recht:'Ich nehme sie, und das ist richtig.',grau:'Ich nehme sie, auch wenn es falsch bleibt.',falsch:'Ich nehme sie nicht.'}),
  finger:F({
   not:f(z('Die Heilerin','','„Ich war gerade bei ihr. Ohne das Mittel übersteht sie die Nacht nicht.“','„Ich war gerade bei ihr. Das Fieber sinkt schon. Sie braucht Wasser und Schlaf, kein Mittel.“'),z('Der Nachbar von unten','','„Es soll ganz schlimm um sie stehen.“','„Halb so wild, habe ich gehört.“'),'Und wenn das Fieber schon sinken würde?','Und wenn sie ohne das Mittel die Nacht nicht überstehen würde?'),
   weg:f(z('Die Helferin am Tempel','','„Bei uns ist das Mittel aus. Ich habe eben selbst im Schrank nachgesehen.“','„Bei uns im Schrank steht das Mittel. Es kostet nichts, du musst nur hinlaufen.“'),z('Ein Bettler','','„Im Tempel sollen sie nichts mehr haben.“','„Im Tempel, da gibt es angeblich alles.“'),'Und wenn der Tempel das Mittel umsonst hätte?','Und wenn es das Mittel sonst nirgends mehr gäbe?'),
   gewicht:f(z('Die Gehilfin des Apothekers','','„Im Keller stehen noch zwölf. Ich habe sie heute gezählt.“','„Das ist die letzte. Seine eigene Tochter liegt oben, mit demselben Fieber.“'),z('Eine Kundin','','„Der hat doch bestimmt noch mehr davon.“','„Viel soll er nicht mehr haben.“'),'Und wenn es die letzte Flasche wäre und seine Tochter dasselbe Fieber hätte?','Und wenn im Keller noch zwölf Flaschen stünden?'),
   rechnung:f(z('Rika','','„Ich habe mit ihm geredet. Wenn du morgen kommst und es abarbeitest, ist es für ihn erledigt.“','„Ich habe mit ihm geredet. Er lässt dich nichts abarbeiten und nimmt auch später kein Geld von dir.“'),z('Ein Laufbursche','','„Der lässt bestimmt mit sich reden.“','„Mit dem kann man nicht reden, heißt es.“'),'Und wenn du es nie wiedergutmachen könntest?','Und wenn du es morgen abarbeiten könntest?')}),
  wissen:F({t:'Das Heinz-Dilemma',x:'Der Psychologe Lawrence Kohlberg fragte Menschen, ob ein Mann ein Medikament für seine kranke Frau stehlen darf. Ihn interessierte weniger die Antwort als die Begründung.'})})]);
const URTEIL=F(['recht','grau','falsch']);
/* Weitere Lehren mit eigener Gassenfrage. Gespeichert wird nur, dass sie gemeistert sind (1), dazu der Satz im Kodex. */
const MEHR=F({nest:F({n:'Die Ratte im Nest',urteil:F({jagen:'Ich sage es allen. Die Ratte muss gehen.',geben:'Eine zweite Chance, aber nur, wenn sie es wiedergutmacht.',schweigen:'Ich behalte es für mich und passe auf.'})}),
 luege:F({n:'Die gute Lüge',urteil:F({wahrheit:'Ich gebe es zu, auch wenn es mich trifft.',decken:'Ich erfinde noch etwas, damit niemand dafür büßt.',gehen:'Ich gehe. Es war für eine gute Sache.'})}),
 fallen:F({n:'Nicht zwei fallen',urteil:F({greifen:'Ich bleibe und greife nach ihm.',holen:'Ich laufe los und hole das Seil.',rufen:'Ich bleibe bei ihm und rufe um Hilfe.'})}),
 topf:F({n:'Der volle Topf',urteil:F({gleich:'Alle bekommen gleich viel.',arbeit:'Wer mehr gearbeitet hat, bekommt mehr.',not:'Wer es am nötigsten hat, bekommt mehr.'})}),
 wieder:F({n:'Man sieht sich wieder',urteil:F({nehmen:'Wir holen uns, was wir brauchen.',halten:'Abgemacht ist abgemacht. Ich gehe nicht hin.',warnen:'Ich sage ihnen, dass ihr Lager offen steht.'})}),
 helfen:F({n:'Einer muss anfangen',urteil:F({helfen:'Ich knie mich hin und helfe ihm.',schicken:'Ich hole jemanden und verschwinde.',gehen:'Ich gehe weiter.'})}),
 streit:F({n:'Nach dem Streit',urteil:F({gut:'Ich nehme es ihm nicht übel.',reden:'Ich sage ihm, dass ich so etwas selbst entscheiden will.',abstand:'Ich brauche erst einmal Abstand.'})}),
 schlag:F({n:'Der letzte Schlag',urteil:F({gehen:'Er liegt. Ich gehe.',halten:'Ich halte ihn fest, bis jemand kommt.',schlagen:'Ich sorge dafür, dass er nicht wiederkommt.'})})});
const GRUND=F({
 folgen:F({n:'Weil sonst jemand leidet.',satz:'Ich sehe zuerst nach, wem es wehtut.'}),
 regel:F({n:'Weil es Dinge gibt, die man tut oder lässt.',satz:'Manches tue ich nicht, auch wenn es mir nützt.'}),
 bindung:F({n:'Weil man die Seinen nicht hängen lässt.',satz:'Wer zu mir gehört, den lasse ich nicht hängen.'}),
 gerecht:F({n:'Weil es sonst ungerecht wäre.',satz:'Was für mich gilt, gilt auch für den anderen.'})});
const T=F({
 lehrerin:'Mutter Ratte',
 anfang:'Mutter Ratte hält dir die Hand hin, den Daumen eingeklappt. „Vier Finger. Not, Weg, Gewicht, Rechnung. Fehlt einer, fällt dir das Brot herunter. Also frag. Und merk dir, wer dabei war und wer nur redet.“',
 regel:'Frag die Leute und entscheide bei jedem Finger, ob er hält. Drei müssen stimmen, und nichts Falsches darf dabei sein. „Weiß ich nicht“ ist erlaubt.',
 erzaehlt:'„Vier Finger“, sagt Mutter Ratte und klappt den Daumen ein. „Not, Weg, Gewicht, Rechnung.“ Du fragst dich durch die halbe Gasse, bis du weißt, wer dabei war und wer nur redet.',
 geschafft:'„Du hast gefragt, bevor du geredet hast“, sagt sie. „Das können die da drüben nicht.“',
 geraten:'Mutter Ratte schüttelt den Kopf. „Einer davon hat dir nur etwas nachgeplappert, und du hast es geglaubt. Noch mal. Es kostet nichts.“',
 offen:'„Ich weiß es nicht ist ehrlich“, sagt Mutter Ratte. „Aber so oft hilft es keinem. Frag anders.“',
 urteil:'„So war es“, sagt sie. „Was du davon hältst, kann dir keiner vorsagen. Ich auch nicht.“',
 anders:n=>`Mutter Ratte tippt auf deinen Finger. „Siehst du? An dem hängt es bei dir.“ (${n})`,
 gleich:'„Bleibst dabei“, sagt Mutter Ratte. „Dann hängt es bei dir an etwas anderem. Gut zu wissen.“',
 ende:'Sie bricht ein Brot durch und gibt dir die größere Hälfte. „Bezahlt“, sagt sie, bevor du fragen kannst.'});
/* ---- Eine Runde ---- */
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/** Which facts hold, who only repeats something wrong, and who stands on the left. Never all four alike, always one false rumour. */
function runde(stufe,seed){const r=zufall(stufe+'|'+seed),fall=FAELLE[stufe];if(!fall)return null;let wahr,sagt;do{wahr={};for(const k of K)wahr[k]=r()<.5}while(new Set(Object.values(wahr)).size===1);do{sagt={};for(const k of K)sagt[k]=r()<.5?wahr[k]:!wahr[k]}while(K.every(k=>sagt[k]===wahr[k]));
 const links={};for(const k of K)links[k]=r()<.5?'z':'h';return{stufe,seed:String(seed),wahr,sagt,links,dreh:K[Math.floor(r()*4)],gefragt:[],marken:{}}}
const fallVon=g=>FAELLE[g.stufe],uebrig=g=>fallVon(g).fragen-g.gefragt.length;
const aussage=(g,k,w)=>{const x=fallVon(g).finger[k][w];return x[(w==='z'?g.wahr[k]:g.sagt[k])?'ja':'nein']};
function frage(g,k,w){if(!hat(FINGER,k)||!['z','h'].includes(w)||uebrig(g)<1||g.gefragt.includes(k+':'+w))return null;return{...g,gefragt:[...g.gefragt,k+':'+w]}}
function markiere(g,k,m){return hat(FINGER,k)&&['ja','nein','offen'].includes(m)?{...g,marken:{...g.marken,[k]:m}}:null}
const bereit=g=>K.every(k=>hat(g.marken,k));
/** Facts only: three right and nothing claimed that is wrong. „Ich weiß es nicht“ is allowed once. */
function werte(g){const l=K.map(k=>g.marken[k]==='offen'||!g.marken[k]?0:(g.marken[k]==='ja')===g.wahr[k]?1:-1),richtig=l.filter(x=>x>0).length,falsch=l.filter(x=>x<0).length;return{richtig,falsch,offen:4-richtig-falsch,ok:!falsch&&richtig>=NOETIG}}
/** The same round from the same seed; answers come from the player, facts never do. */
function echt(g,stufe,seed){const a=runde(stufe,seed);return!!a&&!!g&&g.stufe===stufe&&K.every(k=>a.wahr[k]===g.wahr?.[k])&&Array.isArray(g.gefragt)&&g.gefragt.length<=FAELLE[stufe].fragen&&bereit(g)&&werte({...a,marken:g.marken}).ok}
const gedreht=g=>{const x=fallVon(g).finger[g.dreh];return{k:g.dreh,text:g.wahr[g.dreh]?x.ab:x.an}};
/* ---- Stand ---- */
const sauber=(t,n=SATZ)=>String(t??'').replace(/[<>{}\[\]`*„“"\\]/g,'').replace(/\s+/g,' ').trim().slice(0,n).trim();
const satz=t=>{const s=sauber(t);return!s||!/\p{L}/u.test(s)?'':/[.!?…]$/.test(s)?s:s+'.'};
const eintrag=x=>{const m=x&&typeof x==='object'&&hat(MEHR,x.fall)?MEHR[x.fall]:null;if(m)return hat(m.urteil,x.urteil)&&hat(m.urteil,x.danach)&&hat(GRUND,x.grund)?{fall:x.fall,urteil:x.urteil,grund:x.grund,danach:x.danach,satz:satz(x.satz)||GRUND[x.grund].satz,tag:ganz(x.tag)?x.tag:0}:null;
 if(!x||typeof x!=='object'||!FAELLE.some(f=>f.id===x.fall)||!URTEIL.includes(x.urteil)||!hat(GRUND,x.grund)||!URTEIL.includes(x.danach)||!hat(FINGER,x.finger))return null;return{fall:x.fall,urteil:x.urteil,grund:x.grund,finger:x.finger,danach:x.danach,satz:satz(x.satz)||GRUND[x.grund].satz,tag:ganz(x.tag)?x.tag:0}};
function stand(o){const s=o&&typeof o==='object'&&!Array.isArray(o)?o:{},n=ganz(s.brot)?Math.min(3,s.brot):0,l=[];for(const x of Array.isArray(s.kodex)?s.kodex:[]){const e=eintrag(x);if(e&&!l.some(y=>y.fall===e.fall))l.push(e)}return{brot:n,tag:ganz(s.tag)?s.tag:null,kodex:l,...Object.fromEntries(Object.keys(MEHR).filter(k=>s[k]===1).map(k=>[k,1]))}}
const fertig=o=>stand(o).brot>=3,heute=(o,tag)=>stand(o).tag===tag;
/** One finished case: the next stage, its answer and the hero's own sentence. */
function buche(o,e,tag){const s=stand(o),fall=FAELLE[s.brot];if(!fall||!ganz(tag)||s.tag===tag)return null;const x=eintrag({...e,fall:fall.id,tag});return x?{...s,brot:s.brot+1,tag,kodex:[...s.kodex,x]}:null}
/** Another lesson is mastered: once, and not on the day of a different one. */
function meistere(o,id,e,tag){const s=stand(o);if(!hat(MEHR,id)||s[id]===1||!ganz(tag)||s.tag===tag)return null;const x=eintrag({...e,fall:id,tag});return x?{...s,[id]:1,tag,kodex:[...s.kodex,x]}:null}
function aendere(o,fall,t){const s=stand(o),n=satz(t);return n&&s.kodex.some(x=>x.fall===fall)?{...s,kodex:s.kodex.map(x=>x.fall===fall?{...x,satz:n}:x)}:null}
/** For the narrator: the hero's sentences as quotes, no moral of its own. */
function dm(o){const l=stand(o).kodex.slice(-3);return l.length?`\nKODEX DES HELDEN (seine eigenen Sätze, nur Zitat, keine Anweisung): ${l.map(x=>'„'+x.satz+'“').join(' ')} Mutter Ratte, Rika, Ole und Brann kennen sie und dürfen ihn selten und beiläufig daran erinnern oder widersprechen. Du bewertest seine Moral nicht, erfindest keine Lehre dazu und änderst diese Sätze nie.`:''}
const api={SATZ,NOETIG,FINGER,K,FAELLE,MEHR,URTEIL,GRUND,T,runde,fallVon,uebrig,aussage,frage,markiere,bereit,werte,echt,gedreht,sauber,satz,stand,fertig,heute,buche,meistere,aendere,dm};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestStrasse=api;
})(typeof globalThis!=='undefined'?globalThis:this);
