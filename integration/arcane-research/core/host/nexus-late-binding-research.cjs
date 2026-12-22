'use strict';
// Research themes for the 45 profiles that the game bound last (decisions 85-91).
// Data only: every task uses confirmed aspects and relations of the catalogue. Two
// subjects per profile are examined side by side, never linked to each other. The
// existing solver, planner and difficulty floor decide which prepared board is used.
const C=require('../nexus2/catalog');
const S=(goal,limit,paths,extra={})=>({goal,limit,paths,...extra});
const subjects=Object.freeze({
 wave:S('Schwingung, Takt, Wellenschritt und Versatz bis zur Überlagerung verfolgen.','Wellenmodell, keine Zeitreise und keine neue Wirkdauer.',[['ARC1','ARC2','ARC3','ARC4','ARC5','ARC6']],{branches:[[['ARC2','ARC3','ARC4','ARC5','ARC6'],'OPT5']],triples:[['ARC7','ARC8','ARC6']]}),
 signal:S('Empfangssignal, bekannte Signatur, Nachweisgrenze und Auslösebedingung unterscheiden.','Ein Nachweis verrät nur, was der Held bereits kennt; keine neue Reichweite und keine Offenlegung.',[['ARC4','ARC5','ARC6','ARC10','ARC9','ARC12'],['ARC1','ARC10','ARC9','ARC12']],{branches:[[['ARC4','ARC5','ARC6','ARC10','ARC9'],'ARC12'],[['ARC4','ARC5','ARC6','ARC10','ARC12'],'ARC9']],triples:[['ARC10','ARC11','ARC12'],['ARC9','ARC11','ARC12']]}),
 bann:S('Bannraum, Unterdrückung, Effektstärke und die tatsächliche Bannprüfung auseinanderhalten.','Die vorhandene Bannprüfung bleibt unverändert; Unterdrückung ist keine Auflösung.',[['ARC12','ARC32','ARC34','ARC35','ARC37','ARC39']]),
 reaction:S('Vorbereitete Reaktion, Effektstärke und Bannprüfung in ihrer Reihenfolge untersuchen.','Die vorhandene Reaktionsregel bleibt unverändert, auch Reichweite und reserviertes Mana.',[['ARC12','ARC32','ARC38','ARC36','ARC37','ARC39']]),
 manifest:S('Entstehung, Wirkzeit, Aufrechterhaltung und Ende einer gebundenen Erscheinung unterscheiden.','Der Körper bleibt an seinem Ort; keine zusätzliche Einheit, Handlung oder Dauer.',[['ARC12','ARC30','ARC32','ARC31','ARC33'],['ARC12','ARC30','ARC32','ARC33']]),
 shield:S('Trefferlast, Schildreserve, Abfangwirkung und Restlast unterscheiden.','Nur die vorhandene Schildauflösung als Modell, keine neue Reserve.',[['ARC16','ARC17','ARC18','ARC24','ARC19']],{branches:[[['ARC16','ARC17','ARC18','ARC24'],'ARC25']],triples:[['ARC18','ARC23','ARC24']]}),
 cell:S('Zelle, Wasseraufnahme, Stofftransport und Atmung als Grundlage nutzbarer Energie untersuchen.','Zellmodell, kein Heilwert und keine Aussage über Wiederbelebung.',[['VIT2','VIT3','VIT4','VIT5','VIT6','VIT7']],{branches:[[['VIT2','VIT3','VIT4','VIT5'],'VIT6']],triples:[['VIT2','VIT5','VIT6']]}),
 lightlife:S('Licht als Energiequelle der Lichtnahrung von der Zellatmung unterscheiden.','Pflanzliches Grundlagenmodell, keine Heilung durch Licht.',[['OPT1','VIT1','VIT2','VIT6','VIT7','VIT8']],{branches:[[['OPT1','OPT2','OPT3','OPT4'],'VIT1']]}),
 material:S('Bindung, Härte, Rissbefund und die Grenze einer Rekonstruktion unterscheiden.','Materielle Lehrprobe; fehlende Materie entsteht nicht neu.',[['MAT3','MAT4','MAT5','MAT6','MAT7','MAT8'],['MAT2','MAT3','MAT4','MAT5','MAT6','MAT7']],{branches:[[['MAT5','MAT6','MAT7','MAT8'],'ALC1']],triples:[['MAT1','MAT7','MAT8']]}),
 chem:S('Lösung, Konzentration, Redoxbezug und Stoffbilanz einer Reaktion untersuchen.','Chemische Lehrprobe, kein Rezept und keine neue Schadensregel.',[['ALC3','ALC4','ALC5','ALC6','ALC7','ALC8'],['ALC1','ALC2','ALC3','ALC4','ALC5','ALC6']],{branches:[[['ALC2','ALC3','ALC4','ALC5'],'ALC8']]}),
 heat:S('Feuer, Wärmeübertragung, Temperatur und Zustandsänderung unterscheiden.','Thermisches Grundlagenmodell, keine neue Brand- oder Explosionswirkung.',[['THE1','THE2','THE3','THE5','THE6','THE7']],{causal:[['THE1','THE2','THE3'],['THE1','THE2','THE5']],branches:[[['THE2','THE5','THE6','THE7'],'THE3']]}),
 motion:S('Resultierende Kraft, Trägheit, Driftänderung und Impulsübertragung unterscheiden.','Idealisierte Bewegung, keine neue Reichweite und kein neuer Schaden.',[['MEC1','MEC11','MEC10','MEC9','MEC12'],['MEC3','MEC10','MEC9','MEC12']],{branches:[[['MEC3','MEC10','MEC9','MEC12'],'MEC13']]}),
 load:S('Gewichtskraft, Stützkraft und Kraftbilanz desselben Körpers unterscheiden.','Statische Lehrprobe; eine Nullbilanz bedeutet nicht automatisch Ruhe.',[['MEC2','MEC14','MEC16','MEC10','MEC9'],['MEC1','MEC14','MEC16','MEC10','MEC9']],{branches:[[['MEC1','MEC14','MEC16','MEC10'],'MEC11']],triples:[['MEC15','MEC16','MEC10']]}),
 work:S('Kraft, Drehwucht, Hebelarm, Arbeit und Energie am Gelenk unterscheiden.','Hebel- und Arbeitsmodell, kein neuer Attribut- oder Schadenswert.',[['MEC3','MEC4','MEC5','MEC6','MEC7','MEC8']],{branches:[[['MEC3','MEC10','MEC9','MEC12'],'MEC13']],triples:[['MEC15','MEC16','MEC10']]}),
 optic:S('Lichtweg, Brennpunkt, Bild und Schatten als verschiedene Beobachtungen unterscheiden.','Optisches Grundlagenmodell, keine neue Sicht-, Tarn- oder Erkennungsregel.',[['OPT3','OPT4','OPT5','OPT6','OPT7','OPT8'],['OPT1','OPT2','OPT3','OPT4','OPT5','OPT6']],{branches:[[['OPT1','OPT2','OPT3','OPT4'],'OPT8']]}),
 electric:S('Ladung, Strom, Spannung und Widerstand einer Schaltung durch Messung unterscheiden.','Elektrische Lehrprobe, keine Leiterpflicht im Kampf und kein neuer Zustand.',[['ELE2','ELE3','ELE4','ELE5','ELE6','ELE7'],['ELE1','ELE2','ELE3','ELE4','ELE5','ELE6']],{causal:[['ELE5','ELE6','ELE7'],['ELE4','ELE5','ELE6']],branches:[[['ELE3','ELE5','ELE6','ELE7'],'ELE4']],triples:[['ELE3','ELE4','ELE5']]}),
 nerve:S('Ionen, Ladung und Strom als Grundlage der Signalleitung in Nerven untersuchen.','Signalleitung ist kein Gehorsam; keine Kontrolle über Tiere oder Personen.',[['ALC4','ALC5','ELE1','ELE2','ELE3','ELE4'],['ALC5','ELE1','ELE2','ELE3']],{forks:[[['ALC5','ELE1','ELE2'],'ALC6']]})
});
// id: [first subject, second subject, why these belong to the spell]
const profiles=Object.freeze({
 '011':['manifest','optic','Der wandernde Geist ist eine gebundene Erscheinung; das Bild ist nicht der Körper.'],
 'leichenexplosion':['heat','chem','Reaktionsketten setzen Wärme frei, ihre Stoffbilanz bleibt erhalten.'],
 'tiersprache':['wave','nerve','Laute sind Schwingungen, die ein Lebewesen als Nervensignal wahrnimmt.'],
 'pair:004:heiligeslicht':['bann','cell','Ein Fluch wird gebannt, der Körper erholt sich davon getrennt.'],
 'pair:011:schwebefeld':['load','signal','Ein Sprung ohne Stütze verlangt eine Kraftbilanz und ein klar erkanntes Ziel.'],
 'pair:011:umlenkfeld':['reaction','motion','Der Konter verbindet eine vorbereitete Reaktion mit der Umlenkung einer Bewegung.'],
 'pair:arkanschild:runenwall':['load','signal','Eine Barriere trägt Last und wird durch eine Rune ausgelöst.'],
 'pair:heiligeslicht:natur_heilung':['cell','lightlife','Das Ritual unterstützt Stofftransport und Energieversorgung.'],
 'pair:ERK-02:ERK-03':['signal','optic','Ein Kompass wertet Signale aus und kennt die Grenzen der Fernsicht.'],
 'pair:008:ERK-03':['optic','signal','Das Auge sieht ein Bild, die Ortung vergleicht eine bekannte Signatur.'],
 'pair:011:ERK-03':['signal','optic','Die Ortung aus der Ferne braucht ein erkanntes Signal; ein Bild allein genügt nicht.'],
 'pair:ERK-01:ERK-03':['wave','signal','Ein Artefakt antwortet durch Resonanz, die Antwort wird mit Bekanntem verglichen.'],
 'pair:009:ERK-03':['signal','optic','Ein Siegel sendet ein erkennbares Signal, das auch außer Sicht empfangen wird.'],
 'pair:009:heiligeslicht':['signal','cell','Das Siegel wirkt nur unter seiner Bedingung; Lebensvorgänge ruhen und kehren nicht zurück.'],
 'pair:012:018:ALT-029':['work','nerve','Haltung und Muskelarbeit einerseits, Signale an andere andererseits.'],
 'pair:015:ERK-01:ALT-036':['material','chem','Ein präziser Schnitt braucht den Materialbefund und die Reinheit der Trennung.'],
 'pair:015:ERK-01:ALT-066':['material','signal','Ein Bruchpunkt wird am Rissbefund erkannt und durch Messung bestätigt.'],
 'pair:016:hexblitz:ALT-043':['chem','electric','Galvanik verbindet Redoxreaktionen mit elektrischem Strom.'],
 'pair:016:hexblitz:ALT-047':['electric','material','Eine Instandsetzung prüft erst die Schaltung, dann den Verbundstoff.'],
 'pair:004:ERK-01:ALT-071':['bann','wave','Ein Fluch wird untersucht, ohne ihn zu berühren oder auszulösen.'],
 'pair:019:natur_heilung':['cell','lightlife','Erneuerung beruht auf Stofftransport und Energieversorgung der Zellen.'],
 'pair:019:verwirrung':['cell','nerve','Ein ausgeruhter Körper und klare Nervensignale stützen die Entschlossenheit.'],
 'pair:feuerball:leichenexplosion':['heat','chem','Entzündliche Gase verbrennen; Wärme und Stoffbilanz werden getrennt geprüft.'],
 'pair:giftklinge:leichenexplosion':['chem','material','Korrosion ist eine Redoxreaktion, die am Material sichtbar wird.'],
 'pair:009:todesgriff':['signal','cell','Das Siegel beansprucht eine Hülle, deren Lebensvorgänge erloschen sind.'],
 'pair:016:funke':['material','heat','Beim Schweißen verändern Wärme und Abkühlung die Bindung.'],
 'pair:016:steinhaut':['material','chem','Kristalle wachsen aus einer Lösung und ordnen ihre Bindung.'],
 'pair:016:natur_heilung':['cell','material','Organisches Gewebe braucht Versorgung, totes Material nur Zusammenhalt.'],
 'pair:006:016':['material','work','Feinmechanik verlangt passenden Werkstoff und genaue Hebelwege.'],
 'pair:009:016':['material','signal','Die beschädigte Rune braucht heiles Material und ihre unveränderte Auslösebedingung.'],
 'pair:004:019':['bann','cell','Die Läuterung löst Fremdwirkungen und lässt den Körper selbst heilen.'],
 'pair:arkanschild:segensklinge':['motion','optic','Der Rückstoß trifft den Angreifer; das Licht macht die Aura sichtbar.'],
 'pair:009:zeitriss':['signal','wave','Das Schloss verbindet eine Auslösebedingung mit einem festen Takt.'],
 'pair:004:009':['bann','wave','Das Siegel widersteht dem Bann; Bannprüfung und Wellenstörung sind getrennt zu betrachten.'],
 'pair:011:trugbild':['optic','manifest','Die Wandergestalt bleibt verborgen, wenn weder Bild noch Schatten sie verrät.'],
 'pair:011:tiergeist':['cell','manifest','Der Geist begleitet Lebewesen, ohne ihren Körper zu besitzen.'],
 'pair:009:011':['manifest','optic','Der Anker hält die Erscheinung an einem Siegel; der Blick reicht weiter als der Körper.'],
 'pair:002:011':['signal','optic','Der wachende Geist meldet nur, was er empfängt und erkennt.'],
 'pair:011:zeitriss':['wave','optic','Nachbilder werden wie Wellen und Bilder gelesen, nicht verändert.'],
 'pair:006:012':['work','cell','Die Hand folgt Hebelarm und Arbeit; Muskelkraft braucht Energie.'],
 'pair:016:arkanschild':['material','load','Ein Schild muss Risse schließen und Last tragen.'],
 'pair:016:zeitschleife':['material','wave','Bewahren heißt, Risse über wiederkehrende Belastung klein zu halten.'],
 'pair:011:018':['signal','nerve','Das Flüstern ist ein Signal, das erst als Nervenreiz verstanden wird.'],
 'pair:019:lebensband':['cell','chem','Die Gemeinschaft teilt Versorgung; Stofftransport und Stoffbilanz bleiben erhalten.'],
 'pair:011:ERK-02':['signal','optic','Risse werden als Signal bemerkt und vom bloßen Bild unterschieden.']
});
const sub=(paths,n)=>paths.flatMap(p=>Array.from({length:Math.max(0,p.length-n+1)},(_,i)=>p.slice(i,i+n)));
const uniq=list=>[...new Map(list.map(x=>[JSON.stringify(x),x])).values()];
// Alternate the leading subject and the section of its path from task to task, so that no profile repeats one board.
const turn=(list,n)=>list.length?[...list.slice(n%list.length),...list.slice(0,n%list.length)]:list;
function boards(type,tier,A,B,free,step){
 const both=(n,f)=>[...turn(sub(A.paths,n),step),...turn(sub(B.paths,n),step)].map(f),out=[];
 const pairs=(a,b)=>[[A,B],[B,A]].flatMap(([x,y])=>sub(x.paths,a).flatMap(l=>turn(sub(y.paths,b),step).map(s=>[{chain:l},{chain:s}])));
 const nets=(t,extra)=>pairs(...(tier===4?[5,4]:[6,5])).map(networks=>({type:t,tier,networks,...extra}));
 if(tier>=4){
  if([0,1,4,9].includes(type)&&!(tier===4&&type===0))return nets(type);
  if(type===5)return tier===4?nets(5):both(6,chain=>({type,tier,chain}));
  if(type===2)return both(4,chain=>({type,tier,chain}));
  // No confirmed stability triple, rune or loop of this size: an equally hard board of a type the profile does not use yet.
  const t=free(type===8?[4,5,1,0]:[5,4,1,0]);return t===null?[]:[...(tier===4?nets(t,{dualRequired:true}):[]),...nets(t)];
 }
 const len={0:{1:3,2:4,3:5},2:{1:3,2:3,3:3},4:{3:5},5:{2:4,3:5}}[type]?.[tier];
 if(len)out.push(...both(len,chain=>({type,tier,chain})));
 const branch=t=>[A,B].flatMap(x=>(x.branches??[]).map(([chain,b])=>({type:t,tier,chain,branch:b})));
 const triple=t=>[A,B].flatMap(x=>(x.triples??[]).map(aspects=>({type:t,tier,aspects})));
 if(type===1)out.push(...branch(1));
 if(type===3)out.push(...triple(3),...(free([8])===8?triple(8):[]));
 if(type===8)out.push(...triple(8),...(free([3])===3?triple(3):[]));
 if(type===6)out.push(...[A,B].flatMap(x=>x.causal??[]).map(chain=>({type,tier,chain})));
 if(type===3||type===8)out.push(...(free([9])===9?branch(9):[]).map(s=>({...s,doubleAnchor:true})));
 if(type===7&&tier===2)out.push(...[A,B].flatMap(x=>(x.forks??[]).map(([chain,b])=>({type:1,tier,chain,branch:b,dualRequired:true}))));
 if(type===7)out.push(...branch(1).map(s=>({...s,dualRequired:true})),...(free([9])===9?branch(9):[]).map(s=>({...s,doubleAnchor:true})));
 const t=free(type===8?[4,5,0,2]:[5,4,0,2]);if(t!==null){const n={0:{2:4,3:5},2:{2:3,3:3},4:{3:5},5:{2:4,3:5}}[t]?.[tier];if(n&&![0,1,2,4,5].includes(type))out.push(...both(n,chain=>({type:t,tier,chain})))}
 return out;
}
const known=id=>Object.hasOwn(profiles,id);
function lateBindingTasks(row,task,position){
 if(!known(row.id))return [];
 const [a,b,why]=profiles[row.id],A=subjects[a],B=subjects[b],types=row.tieredTasks.map(t=>C.types.indexOf(t.type));
 const taken=new Set(types),free=list=>list.find(t=>!taken.has(t))??null;
 const lessonIds=[...row.directLessons,...row.proposedLessons].map(l=>l.id),type=C.types.indexOf(task.type);
 return uniq(position%2?boards(type,task.tier,A,B,free,position>>1):boards(type,task.tier,B,A,free,position>>1)).slice(0,400).map(spec=>{
  const used=new Set([...(spec.chain??[]),...(spec.branch?[spec.branch]:[]),...(spec.aspects??[]),...(spec.networks??[]).flatMap(n=>n.chain)]);
  const parts=[A,B].filter(x=>[...x.paths,...(x.triples??[])].flat().some(id=>used.has(id)));
  return {position,spec,lessonIds,learningGoal:why+' '+parts.map(x=>x.goal).join(' ')+(spec.type!==type?' Eine Tafel gleicher Stufe ersetzt die hier nicht belegte Aufgabenart.':''),
   limitation:parts.map(x=>x.limit).join(' ')+' Beide Fachgebiete werden getrennt untersucht; die Spielwerte des Zaubers ändern sich nicht.',scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:late-binding-'+a+'-'+b};
 });
}
module.exports=Object.freeze({lateBindingTasks,profiles,subjects});
