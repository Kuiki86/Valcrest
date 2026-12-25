/* Die siebte Lampe (Nebengeschichte A06, Entscheidung 162): Regeln und Wortlaut. Das Spiel führt die Geschichte, der Spielleiter erzählt nur dazwischen.
   Reine Funktionen ohne Würfel und Uhr; data/app/08k-siebte-lampe.js würfelt, bucht und zeigt. Jede Funktion liefert den neuen Stand oder null. */
(function(root){'use strict';
const F=Object.freeze,hat=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),ganz=n=>Number.isInteger(n)&&n>=0;
const ID='A06',SAND=60,LAST=84,GRENZE=20,JE=12,MAELIS='Rektorin Maelis Sternwart',FENN='Prorektor Aurelius Fenn';
// Stationen: 0 Auftrag · 1 Warum · 2 Hand an der Tür · 3 Siegel · 4 Umgang · 5 Zellen · 6 Quelle · 7 siebte Lampe · 8 Erzählen
const QUELLEN=F({plan:F({name:'Den Bauplan im Messarchiv lesen',sk:'Nachforschung',frei:'novize'}),protokoll:F({name:'Das Ratsprotokoll jener Nacht prüfen',sk:'Geschichte',frei:'knappe'}),bericht:F({name:'In den Lehrtexten über Schutzmagie suchen',sk:'Arkanes Wissen',buch:'book-liber-prohibitus.09-die-nacht-der-zerbrochenen-siegel'}),kanalwart:F({name:'Den alten Kanalwart fragen',sk:null,frei:'gosse',nur:'gosse'})});
const ZEIT=F({quelle:60,siegel:30,umgang:5,akten:10,dinge:10,erinnerung:15,rest:15,spiegel:10,verhaengen:15,fehler:5,trennen:10}),SG=F({quelle:12,siegel:15,siegelMit:13,dinge:12,rest:13});
const ZELLEN=F({akten:F({name:'Die Zelle mit den Regalen'}),dinge:F({name:'Die Zelle mit der Steinplatte',last:1}),rest:F({name:'Die Zelle mit dem Bannkreis',last:1}),spiegel:F({name:'Die Zelle mit dem Spiegel',last:1})});
const TUER=F(['maelis','freund','fenn']),LAMPE=F(['klopfen','fragen','schreiben','gehen']),ENDEN=F(['vorgelesen','still','neu']);
function stand(o){o=o&&typeof o==='object'?o:{};const z={};for(const k of Object.keys(ZELLEN))if(o.zellen&&o.zellen[k]===1)z[k]=1;const t=o.tuer&&TUER.includes(o.tuer.art)?{art:o.tuer.art,name:String(o.tuer.name||'').slice(0,40)}:null;
 return{quellen:Array.isArray(o.quellen)?[...new Set(o.quellen.filter(q=>hat(QUELLEN,q)))]:[],tuer:t,kreise:ganz(o.kreise)?Math.min(5,o.kreise):0,rang:ganz(o.rang)?o.rang:0,offen:o.offen===1?1:0,sand:ganz(o.sand)?Math.min(SAND,o.sand):SAND,gezaehlt:o.gezaehlt===1?1:0,siegel:o.siegel===1?1:0,zellen:z,pferd:o.pferd===1?1:0,getrennt:o.getrennt===1?1:0,lampe:LAMPE.includes(o.lampe)?o.lampe:null,schrift:typeof o.schrift==='string'?o.schrift.slice(0,80):'',wahr:o.wahr===1?1:o.wahr===2?2:0,wir:o.wir===1?1:0}}
const mitMaelis=o=>stand(o).tuer?.art!=='maelis',ruhig=o=>Object.keys(stand(o).zellen).filter(k=>ZELLEN[k].last).length;
const quelle=(o,id,herkunft)=>{const s=stand(o),q=hat(QUELLEN,id)?QUELLEN[id]:null;return !q||s.quellen.includes(id)||q.nur&&q.nur!==herkunft?null:{...s,quellen:[...s.quellen,id]}};
const genug=o=>stand(o).quellen.length>=2;
const tuer=(o,art,name)=>{const s=stand(o);return s.tuer||!TUER.includes(art)||art==='freund'&&!String(name||'').trim()?null:{...s,tuer:{art,name:art==='maelis'?MAELIS:art==='fenn'?FENN:String(name).trim().slice(0,40)}}};
const oeffne=o=>{const s=stand(o);return s.tuer&&!s.offen?{...s,offen:1,sand:SAND-ZEIT.umgang}:null};
/** Every step below costs sand. Nobody is trapped: when it runs out, the way up is still just open. */
const sand=(o,min)=>{const s=stand(o);return{...s,sand:Math.max(0,s.sand-min)}},leer=o=>{const s=stand(o);return !!s.offen&&!s.getrennt&&s.sand<=0};
const zelle=(o,id)=>{const s=stand(o);return !s.offen||s.getrennt||!hat(ZELLEN,id)||s.zellen[id]?null:{...s,zellen:{...s.zellen,[id]:1}}};
/** Load on the lines: five still carry; a third one fails while the hero works. */
function last(o){const g=LAST-JE*ruhig(o),r=n=>Math.round(g/n*10)/10;return{gesamt:g,jetzt:r(5),danach:r(4),haelt:g/4<=GRENZE}}
const trenne=o=>{const s=stand(o);return s.offen&&!s.getrennt&&s.sand>0&&last(s).haelt?{...s,getrennt:1}:null};
const lampe=(o,wahl,text='')=>{const s=stand(o);return !s.getrennt||s.lampe||!LAMPE.includes(wahl)||wahl==='schreiben'&&!String(text).trim()?null:{...s,lampe:wahl,schrift:wahl==='schreiben'?String(text).replace(/\s+/g,' ').trim().slice(0,80):''}};
const andenken=o=>stand(o).getrennt===1&&ruhig(o)>=2,endeOk=(o,k)=>stand(o).getrennt===1&&ENDEN.includes(k);

/* ---- Wortlaut (Freigabe des Autors im Questentwurf vom 25.12.2026). m: Maelis ist mit unten. ---- */
const T={
 auftrag:`Rektorin Maelis Sternwart bietet dir Tee an. Er ist kalt. Sie trinkt ihren trotzdem.

„Früher habe ich Sterne gezählt“, sagt sie. „Das war leichter. Wenn einer fehlte, war es eine Wolke.“

Sie nimmt einen Schlüsselbund vom Haken. Es sind dreiundzwanzig Schlüssel. Du weißt das, weil sie im Gehen leise mitzählt.

Der Weg führt hinunter, an den Vorratskellern vorbei, bis in eine Kammer ohne Fenster. Den halben Boden nimmt ein Siegel ein, ein Stern mit sieben Spitzen. In jeder Spitze sitzt eine Fassung, kaum größer als ein Reiskorn.

„Zählt“, sagt Maelis.

Fünf leuchten.

„Unter uns liegt ein Gang mit sieben Lampen. Ich habe ihn nie gesehen. Niemand, der noch lebt, hat ihn gesehen. Vor einem Jahr haben alle sieben gebrannt.“

Sie zieht einen Brief aus dem Ärmel. An den Faltstellen ist das Papier so dünn, dass ihr Finger hindurchscheint.

„Den bekommt man am ersten Tag in diesem Amt. Er ist kurz.“

*Lasst es zu.*

„Keine Unterschrift“, sagt sie. „Kein Grund. Ich könnte gehorchen. Dann sitzen irgendwann zweihundert Schüler im Dunkeln, und ich habe alles richtig gemacht.“

Sie faltet den Brief wieder zusammen, genau in den alten Falten.

„Ich weiß nicht, was dort unten ist. Das sage ich Euch jetzt, damit Ihr es nicht später herausfinden müsst.“`,
 zusage:h=>`„Warum ich?“, fragst du.

${({novize:'„Ihr lernt an meiner Schule. Darum dürft Ihr Nein sagen, und ich werde es nicht vermerken.“',knappe:'„Ihr gehört nicht zur Akademie. Wenn ich lüge, müsst Ihr niemandem hier gefallen.“',gosse:'„Meine Magister wissen, wie man hineinkommt. Ich brauche jemanden, der weiß, wie man hinauskommt.“'})[h]||'„Weil Ihr gefragt habt.“'}

Du nickst.

„Gut“, sagt Maelis. „Dann fangen wir mit der Frage an, die vor mir niemand gestellt hat. Warum ist es zu?“`,
 quelle:{
  plan:`Der Bauplan ist älter als der Tisch, auf dem er liegt. Sieben Leitungen führen vom Kristall weg, sauber in Blau gezogen. Du fährst jeder mit dem Finger nach. Sechs enden an einer Tür. Die siebte endet in der Wand.

Dort steht, winzig, ein einziges Wort: *Hohlraum.*`,
  protokoll:`Das Protokoll ist kurz. *Gewöhnlicher Defekt der Schutzanlagen. Keine Verletzten. Keine weiteren Maßnahmen.*

Dann siehst du das Wachs. Zwei Siegel sitzen übereinander, und das untere war schon hart, als das obere kam. Der Rat hat zweimal unterschrieben, an zwei verschiedenen Tagen. Beim ersten Mal stand dort vielleicht etwas anderes.`,
  bericht:`Zwischen zwei Lehrtexten über Schutzmagie steckt ein Blatt in einer anderen Handschrift. *Untersucht zunächst, weshalb sie verschlossen wurde. Und erst danach, wie sie sich öffnen lässt.* Gezeichnet: Aurelia Nachtweber.

Darunter hat sie Kammern aufgelistet. Bei sechsen steht, was drinnen bleiben soll. Bei der siebten steht, was draußen bleiben soll, und dahinter ein Fragezeichen.`,
  buch:`Du erzählst Maelis, was in Aurelia Nachtwebers Buch steht: sieben Kammern an einer einzigen Versorgung. Sechs, die etwas drinnen halten, und eine, die etwas draußen halten soll.

Maelis schreibt nicht mit. Sie rückt nur ihre Tasse ein Stück von der Tischkante weg.`,
  kanalwart:`Der alte Kanalwart sitzt auf einem umgedrehten Eimer und schält einen Apfel in einem Stück.

„Mein Großvater hat unter der Akademie Rohre gelegt“, sagt er. „Sieben an einen Strang. Er hat gesagt, das hält, bis eins reißt. Dann reißen alle.“ Die Schale fällt in den Kanal. „Sieben eigene Stränge waren den Herren zu teuer.“`},
 nichts:`Eine Stunde später hast du staubige Hände und sonst nichts.`,
 warum:`„Also war die Anlage nie kaputt“, sagt Maelis. „Sie war zu billig.“

Sie zeichnet einen Kreis auf den Rand ihres Briefes und sieben Striche daran. Zwei streicht sie durch.

„Die anderen fünf tragen mit, was diese beiden nicht mehr tragen. Reißt die nächste, wird es für den Rest zu viel. Dann reißen alle.“

Sie steht auf.

„Jetzt wissen wir, warum es zu ist. Und warum es nicht so bleiben kann.“`,
 tuer:`„Einer muss hier oben bleiben“, sagt Maelis. „Und zumachen. Nach einer Stunde.“

Sie stellt eine Sanduhr auf den Rand des Siegels.

„Auch, wenn wir noch unten sind. Gerade dann.“`,
 bleibt:{maelis:()=>`„Dann bleibe ich“, sagt Maelis. Sie sagt es wie jemand, der eine Rechnung bezahlt.

„Ihr habt eine Stunde. Ich werde keine Minute dazugeben. Es tut mir jetzt schon leid.“`,
  freund:n=>`${n} tritt neben die Sanduhr und sieht sie sich an, als könnte sie beißen.

„Nach einer Stunde“, sagt ${n}. „Auch wenn ihr noch unten seid.“ Eine Pause. „Dann seid besser pünktlich.“`,
  fenn:()=>`Prorektor Fenn betrachtet die Sanduhr, dann das Siegel, dann dich.

„Und wenn etwas anderes heraufkommt als Ihr?“

„Dann macht Ihr früher zu“, sagt Maelis.

Er nickt und zieht sich einen Stuhl heran.`},
 siegelFehl:`Der Stern leuchtet auf, ein Kreis nach dem anderen, und erlischt wieder. Eine halbe Stunde ist vergangen.`,
 offen:m=>`Das Siegel gibt nach, Kreis für Kreis, von außen nach innen. Dann senkt sich der Stern in den Boden wie ein Fächer, den jemand zuklappt, und darunter beginnt eine Treppe. Die Luft, die heraufkommt, ist trocken und still.

Oben dreht jemand die Sanduhr um.

Unten läuft ein Gang im Kreis. Fünf Lampen brennen darin, ohne Öl und ohne Docht. Zwei sind dunkel. Außen liegen die Zellen. An zweien sitzen Siegel, die ihr nicht kennt, und sie sitzen fest.

In der Mitte steht eine Mauer ohne Fenster. Die einzige Tür darin trägt ein rotes Siegel, groß wie eine Handfläche. Durch den Spalt darunter siehst du Ketten, straff gespannt.

${m?'„Sieben“, sagt Maelis. Sie hat schon gezählt.':'Es sind sieben. Du hast angefangen zu zählen, ohne es zu merken.'}`.replace('die ihr nicht kennt',m?'die ihr nicht kennt':'die du nicht kennst'),
 zaehlen:m=>`Du gehst einmal herum. Vor jeder Zelle steht eine Lampe: eins, zwei, drei, vier, fünf, sechs. Dann bist du wieder an der Treppe. Und da ist noch eine.

Sie steht vor einer glatten Wand. Du bist beim Hereinkommen an ihr vorbeigegangen.${m?'\n\n„Ja“, sagt Maelis leise. „Das habe ich auch.“':''}`,
 rotes:m=>`Unter deiner Hand ist es kalt, kälter als der Stein ringsum. Nichts bewegt sich.

${m?'„Bitte“, sagt Maelis. „Nicht das.“':'Du nimmst die Hand wieder weg. Erst dann merkst du, dass du die Luft angehalten hast.'}`,
 akten:m=>`Der Ordner ist beschriftet: *Versorgung, Schriftwechsel, unerfreulich.* Obenauf liegt ein Blatt mit dem Siegel des Rats.

*Die beantragte Trennung der sieben Leitungen wird als zu kostspielig abgelehnt. Eine Gefahr ist nicht ersichtlich.*

Darunter steht in anderer Tinte ein einziges Wort: *Aufheben.*

${m?`Maelis liest es zweimal. Dann lacht sie, kurz und überrascht, wie jemand, der in einem leeren Haus eine Stimme hört.

„Sie wollte es ihm vorlesen“, sagt sie. „Eines Tages.“

Sie faltet das Blatt und steckt es in den Ärmel, zu dem anderen.`:`Jemand hat sich darauf gefreut, das eines Tages vorzulesen. Du faltest das Blatt zusammen und nimmst es mit nach oben.`}`,
 pferd:m=>`Auf der Steinplatte liegen elf Dinge, jedes mit einem Zettel. Am Holzpferd steht: *Von den Erben abgegeben. Er trug es sein Leben lang in der Manteltasche und konnte nicht sagen, warum.*

Es ist kühl und leichter, als es aussieht. An der Mähne hat jemand die Farbe abgekaut.

„Es hat einem Kind gehört“, sagst du.

Das Holz wird warm. Nicht heiß, nur so, als hätte es eben noch jemand in der Hand gehabt.

${m?'„Ich kenne seine Akte“, sagt Maelis nach einer Weile. „Er war nie verheiratet. Er hatte keine Kinder.“':'Du drehst den Zettel um. Auf der Rückseite steht: *Nie verheiratet. Keine Kinder.*'}

Das Pferd bleibt warm.`,
 erinnerung:`Auf der Platte wird eines nach dem anderen warm: der Fingerhut, der Schlüssel, das Holzpferd. Sie hören nicht zu, das können sie nicht. Es fühlt sich nur so an.

Als du fertig bist, brennt die Lampe vor der Zelle ruhiger.`,
 dingeFehl:`Du sagst etwas über das Holzpferd. Es bleibt kühl. Vielleicht war es das Falsche.`,
 pferdMit:`Du steckst das Holzpferd ein. Auf der Platte bleibt eine Stelle ohne Staub, mit vier kleinen Hufen.`,
 rest:m=>`Etwas steht im Kreis. Es hat Schultern, und es hält sich gerade. Wo ein Gesicht sein müsste, hat jemand mitten im Satz aufgehört.

„Bin ich fertig?“, fragt es.${m?'\n\nMaelis öffnet den Mund und schließt ihn wieder. Sie sieht dich an.':''}`,
 restWeg:{ja:`„Ja“, sagst du. „Du bist fertig.“`,ritus:`Du sprichst die Worte, mit denen man jemanden aus dem Dienst entlässt. Es hört bis zum Ende zu.`,kreis:`Du suchst die Stelle, an der jemand vor langer Zeit die Kreide abgesetzt hat, und löst den Kreis genau dort.`,wasser:`Ein paar Tropfen auf den Rand des Kreises genügen. Es zischt nicht. Die Linie wird nur blass.`},
 restEnde:`Es denkt darüber nach. Es scheint lange her zu sein, dass es über etwas nachdenken durfte. Dann setzt es sich auf den Boden, vorsichtig, wie jemand, der das noch nie getan hat, und ist fort.

Im Staub bleibt der Abdruck von zwei Händen.`,
 restFehl:`„Das war keine Antwort“, sagt es höflich und stellt sich wieder gerade hin.`,
 restKampf:`Es fällt nicht. Es hört auf, von den Rändern her. „Danke“, sagt es, und du weißt nicht, ob es dich meint.`,
 spiegel:`Der Spiegel steht frei im Kreis, mannshoch und ohne einen Fleck. Dein Spiegelbild hebt die Hand. Einen Herzschlag später hebst du sie auch.

Zwischen dir und dem Glas ragen fünf Hebel aus dem Boden. Dein Spiegelbild beugt sich vor und umfasst einen davon. Von dir aus gesehen ist es im Glas der zweite von links.`,
 spiegelGut:`Der Hebel gibt nach, und das Glas wird still. Dein Spiegelbild tut nur noch, was du tust.

Ein Spiegel vertauscht nicht links und rechts. Er vertauscht vorn und hinten. Was du im Glas links siehst, steht auch auf deiner linken Seite.`,
 spiegelFehl:`Der Hebel rührt sich nicht. Dein Spiegelbild schüttelt den Kopf, einen Herzschlag bevor du es tust.`,
 verhaengen:`Du hängst deinen Umhang über das Glas. Eine Weile zeichnet sich darunter noch eine Hand ab. Dann hängt der Stoff glatt.`,
 quelleRaum:m=>`Der Kristall steht in einem runden Raum. Sieben Leitungen laufen von ihm weg. Zwei sind schwarz, und die dritte flackert.${m?'\n\n„Jede bekommt ihren eigenen Strang“, sagt Maelis. „Wie sie es wollte. Aber während wir umhängen, trägt der Rest alles.“':'\n\nJede braucht ihren eigenen Strang. Aber während du umhängst, trägt der Rest alles.'}`,
 trennen:{1:`Die dritte Leitung wird schwarz. Die vier übrigen ächzen wie Eis auf einem See. Der Kristall verliert für einen Atemzug jede Farbe.

Dann greift die erste Trennung. Dann die nächste. Es hält, gerade so.`,
  2:`Die dritte Leitung wird schwarz. Die anderen nehmen ihre Last auf. Man kann es hören, ein tiefer Ton, der noch etwas tiefer wird.

Dann trennst du eine nach der anderen. Jede trägt nur noch sich selbst.`,
  3:`Die dritte Leitung wird schwarz, und nichts geschieht. Kein Ächzen, kein Flackern. Du trennst eine nach der anderen, in aller Ruhe, und jede trägt nur noch sich selbst.

So hätte es von Anfang an sein sollen.`},
 trennenM:`„Sie hatte recht“, sagt Maelis. „Die ganze Zeit.“`,
 riss:m=>`Die dritte Leitung wird schwarz. Dann die vierte. Dann alle gleichzeitig.

${m?'Maelis packt dich am Ärmel, und ihr rennt. Hinter euch gehen':'Du rennst. Hinter dir gehen'} die Lampen aus, eine nach der anderen, und sie sind schneller als ${m?'ihr':'du'}. Nur eine brennt noch, als du an der glatten Wand vorbeikommst.

Über ${m?'euch':'dir'} schließt sich der Stern.`,
 zuspaet:(m,wer)=>`Hier unten kann man es nicht hören, aber oben fällt das letzte Korn. ${wer} ist pünktlich.

${m?'Ihr seid':'Du bist'} schon auf der Treppe, als sich der Stern zu schließen beginnt. Der Spalt reicht gerade noch. Dann wird es unter ${m?'euch':'dir'} dunkel, und die Leitungen hängen noch immer aneinander.`,
 lampe:`Neben der Treppe brennt die Lampe, an der du vorhin vorbeigegangen bist. Sie ist heller geworden. Vor ihr ist nur Wand, glatt, ohne Fuge. Auf dem Boden liegt ein wenig Kreidestaub.

Es klopft.

Dreimal, höflich, wie man an einer Tür klopft, hinter der man jemanden beim Lesen vermutet.`,
 lampeWahl:{klopfen:()=>`Du klopfst zurück.

Eine Pause. Dann noch ein Klopfen, eines, leiser. Danach ist es still, und die Lampe flackert nicht mehr.`,
  fragen:()=>`„Wer ist da?“, fragst du.

Keine Antwort. Aber die Flamme steht einen Atemzug lang ganz gerade, als wäre jemand stehen geblieben.`,
  schreiben:t=>`Du hebst ein Stück Kreide vom Boden auf und schreibst an die Wand:

*${t}*

Es bleibt stehen. Nichts antwortet. Aber es klopft auch nicht mehr.`,
  gehen:m=>m?`Du gehst weiter. Maelis bleibt als Letzte stehen. Sie hebt die Hand und lässt sie wieder sinken.`:`Du gehst weiter. Auf der dritten Stufe drehst du dich doch noch um. Die Lampe brennt.`},
 wahr:m=>`Du erzählst ${m?'Maelis auf der Treppe':'Maelis oben am Siegel'}, was du vor dieser Wand gespürt hast, auch das, was albern klingt.

„Ich war schon einmal hier“, sagt sie. „Nur bis zum Siegel. In meinem ersten Winter. Ich habe geklopft, weil ich mir albern vorkam, es nicht zu tun.“

${m?'Ein paar Stufen lang hörst du nur eure Schritte.':'Sie dreht die leere Sanduhr zwischen den Fingern.'}

„Jemand hat zurückgeklopft. Ich habe mir gesagt, es seien die Rohre.“`,
 schweigen:m=>m?`Ihr geht schweigend hinauf. Auf der letzten Stufe dreht Maelis sich um, als hätte sie etwas vergessen. Dann schüttelt sie den Kopf.`:`„Alles getrennt“, sagst du oben. Mehr nicht. Maelis sieht dich einen Augenblick zu lange an und fragt nicht.`,
 rat:`Wieder im Rektorat. Maelis stellt zwei Tassen auf den Tisch und setzt sich nicht.

„Was erzählen wir ihnen?“, fragt sie.`,
 ende:{
  vorgelesen:s=>`Der Rat sitzt im Halbkreis. ${s.zellen.akten?'Maelis hält ein Blatt in der Hand und liest es vor, Wort für Wort, mit Datum.':'Maelis hat kein Papier in der Hand. Sie erzählt es aus dem Kopf: den Gang, die Lampen, die Leitungen, die zu teuer waren.'}

„Der Verantwortliche ist lange tot“, sagt sie. „${s.zellen.akten?'Ich lese':'Ich sage'} es trotzdem. Es war ihr wichtig.“

Niemand hustet. In der letzten Reihe sieht ein alter Archivar auf seine Hände, als hätte er darin etwas vergessen.`,
  still:s=>`„Dann wissen es ${s.tuer?.art==='maelis'?'zwei':'drei'}“, sagt Maelis.

Sie löst einen Schlüssel vom Bund und legt ihn vor dich hin.

„Zweiundzwanzig“, sagt sie. „Daran muss ich mich erst gewöhnen.“`,
  neu:()=>`Das Siegel schließt sich, Zacke für Zacke. Maelis lässt daneben eine Tafel anbringen. Darauf steht, was unten ist, wer es verschlossen hat und warum. Auch das, was niemand erklären kann, steht darauf:

*Siebte Lampe. Zweck unbekannt. Brennt.*`},
 brief:`Später sitzt Maelis am Schreibtisch. Der alte Brief liegt vor ihr, daneben ein leeres Blatt. Sie schreibt nicht lange.

*An die, die nach mir kommt:*

*Zählt die Lampen. Es sind sieben, und wir wissen nur von sechsen, wofür. Fragt zuerst, warum etwas verschlossen wurde. Danach dürft Ihr es öffnen.*

*M. Sternwart*

Sie unterschreibt, wartet, bis die Tinte trocken ist, und greift nach ihrer Tasse. Der Tee dampft noch. Sie sieht ihn an, als wäre auch das eine Zahl, die nicht stimmt.`,
 dunkel:`Vor dem Fenster des Rektorats ist der Westflügel schwarz.

„Zweihundert Schüler“, sagt Maelis. „Alle draußen, alle gezählt.“ Sie zündet eine Kerze an, eine gewöhnliche, mit Docht. „Wir haben es versucht. Das steht nicht in dem Brief, aber ich werde es dazuschreiben.“`};
F(T);

const QUEST={id:ID,story:ID,o:'alle',host:1,n:'Die siebte Lampe',lv:8,akt:2,loc:['arkanum'],d:'Unter der Akademie gehen Lampen aus, die niemand angezündet hat. Rektorin Maelis will wissen, warum das Geschoss darunter verschlossen wurde. Und erst danach, wie man es öffnet.',trig:'Nachts wird es im Westflügel für einen Atemzug dunkel. Am Morgen lässt die Rektorin dich rufen.',npc:['maelis','fenn_a'],
 st:[['Eine Zahl stimmt nicht','Maelis zuhören'],['Warum es zu ist','Zwei Quellen finden'],['Die Hand an der Tür','Entscheiden, wer oben bleibt'],['Das Siegel','Den siebenzackigen Stern öffnen'],['Der Umgang','Sich unten umsehen'],['Die Zellen','Die Anlage entlasten, ehe der Sand durch ist'],['Die Quelle','Die Leitungen trennen'],['Die siebte Lampe','Den Rückweg antreten'],['Was oben davon erzählt wird','Entscheiden, was die Akademie erfährt']].map(([n,z],i)=>({id:ID+'.'+(i+1),a:2,n,z})),
 kern:'Das Geschoss wurde nach einer Nacht vor langer Zeit vom Rat verschlossen. Alle Kammern hängen an einer einzigen Versorgung, weil getrennte Leitungen zu teuer waren. Fällt eine aus, tragen die anderen mit, bis alle reißen. Maelis will nichts holen, sie will das verhindern. Der Schacht in der Mitte, das rote Siegel, die zwei fest versiegelten Zellen und das Klopfen an der siebten Lampe sind NICHT erklärt und bleiben es.',
 regel:'Diese Geschichte führt das Spiel: Es zeigt die Schlüsselszenen selbst und meldet Quellen, Siegel, Sanduhr, Zellen, Leitungen und Ende. Setze dafür weder "stufe" noch "ende". Du erzählst nur, was der Held dazwischen frei tut, und wiederholst gezeigte Szenen nicht. NIE: den Schacht, die Ketten oder das rote Siegel öffnen, deuten oder mit einem Gott verbinden; auflösen, wer klopft; die zwei versiegelten Zellen öffnen oder ihren Inhalt andeuten; Fenn verdächtig oder unschuldig wirken lassen; einen Bücherdiebstahl vorwegnehmen. Maelis spricht kurz, trocken und höflich („Ihr“), sagt zuerst, was sie nicht weiß, und zählt, wenn sie nervös ist. Ihr Tee ist immer kalt.',
 en:[{k:'vorgelesen',n:'Vorgelesen',f:'Rektorin Maelis hat dem Rat die alte Absage vorgelesen; die Akademie spricht wieder über die Nacht der zerbrochenen Siegel. Die Leitungen unter der Akademie sind getrennt, bei einem Energieausfall bleibt ein Teil der Lichter an.',w:{akademie:1},r:{xp:190,rep:{Akademie:6,'Bürgerschaft':2}}},{k:'still',n:'Für sich behalten',f:'Nur der Held, Rektorin Maelis und wer oben an der Tür stand, wissen vom Geschoss unter der Akademie; der Held hat einen eigenen Schlüssel. Die Leitungen sind getrennt, bei einem Energieausfall bleibt ein Teil der Lichter an.',r:{xp:180,rep:{Akademie:4}}},{k:'neu',n:'Neu verschlossen',f:'Das Geschoss unter der Akademie ist wieder versiegelt, diesmal mit einer Tafel, die den Grund nennt. Die Leitungen sind getrennt, bei einem Energieausfall bleibt ein Teil der Lichter an.',r:{xp:170,rep:{Akademie:4}}},{k:'notschluss',n:'Notschluss',f:'Der Versuch unter der Akademie misslang; niemand kam zu Schaden, aber der Westflügel ist seitdem dunkel und das Geschoss wieder verschlossen.',r:{xp:90}}],
 x:{a:3,tage:10,f:'Rektorin Maelis hat zwei alte Leitungen unter der Akademie allein getrennt. Seitdem ist der Westflügel dunkel, und sie hält die Tasse mit der anderen Hand.'},link:['M10']};
const api={ID,SAND,LAST,GRENZE,JE,MAELIS,FENN,QUELLEN,ZEIT,SG,ZELLEN,TUER,LAMPE,ENDEN,T,QUEST,stand,mitMaelis,ruhig,quelle,genug,tuer,oeffne,sand,leer,zelle,last,trenne,lampe,andenken,endeOk};
if(root.VSQ&&!root.VSQ.q.some(q=>q.id===ID)){root.VSQ.q.push(QUEST);root.VSQ.npc.fenn_a=[FENN,'Prorektor (A06)']}
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestLampe=api;
})(typeof globalThis!=='undefined'?globalThis:this);
