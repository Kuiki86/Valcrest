(function(root){'use strict';
// Proposed didactic register, NOT canonical lore/host authorization. Directed arrows
// express the labelled relation, not universal physical causality.
const groups={
 ARC:['Schwingung','Taktsiegel','Wellenschritt','Sphärenversatz','Inkursion','Potenz','Resonanz','Dämpfung'],
 MEC:['Masse','Erdzug','Kraft','Drehwucht','Hebelarm','Werk','Energie','Güte'],
 ELE:['Ätherladung','Ätherfluss','Sphärendruck','Inhibition','Hexstrom','Polaritätsfeld','Sphäreninduktion','Abschirmung'],
 OPT:['Licht','Reflexion','Brechung','Dispersion','Spektrum','Brennpunkt','Bild','Schatten'],
 ALC:['Teilchen','Gemisch','Lösung','Konzentration','Ionen','Redox','Katalyse','Stoffbilanz'],
 THE:['Feuer','Wärme','Temperatur','Frost','Zustand','Flüssigkeit','Dampf','Kondensation'],
 MAT:['Materie','Volumen','Dichte','Kristall','Bindung','Härte','Riss','Rekonstruktion'],
 VIT:['Lichtnahrung','Zelle','Wasseraufnahme','Osmose','Stofftransport','Atmung','Lebenskraft','Ökosystem']
};
const disciplines={ARC:'Arcana',MEC:'Mechanica',ELE:'Electrica',OPT:'Optica',ALC:'Alchemica',THE:'Thermica',MAT:'Materia',VIT:'Vitalis'};
const legacyAspects=Object.entries(groups).flatMap(([discipline,names])=>names.map((name,i)=>({id:discipline+(i+1),discipline,name,status:'proposal'})));
// [origin, destination, relation in the given direction, causal in stated lab context]
const rows=[
 ['ARC1','ARC2','wiederholte Schwingung besitzt einen Takt'],['ARC2','ARC3','bei fester Ausbreitungsdrift bestimmt der Takt den Wellenschritt'],['ARC3','ARC4','ein Wegunterschied bestimmt bei gleicher Wellenlänge den Versatz'],['ARC4','ARC5','der Versatz beeinflusst die Überlagerung',1],['ARC5','ARC6','Überlagerung verändert die resultierende Potenz',1],['ARC6','ARC7','Potenz wird bei Resonanz untersucht'],['ARC7','ARC8','Resonanzkurven werden durch Dämpfung begrenzt'],['ARC8','ARC6','Dämpfung senkt die Antwortpotenz bei gegebener Anregung',1],
 ['MEC1','MEC2','Masse koppelt an das Schwerefeld'],['MEC2','MEC3','Schwerefeld erzeugt bei gegebener Masse Gewichtskraft',1],['MEC3','MEC4','Kraft erzeugt bei gegebenem Hebelarm Drehwucht',1],['MEC4','MEC5','Drehwucht hängt vom Hebelarm ab'],['MEC5','MEC6','Hebelarm und Bewegung bestimmen den Arbeitsweg'],['MEC6','MEC7','Werk überträgt Energie'],['MEC7','MEC8','Energiebilanz ergibt die Güte'],['MEC3','MEC6','Kraft entlang eines Weges verrichtet Werk',1],
 ['ELE1','ELE2','bewegte Ladung bildet Ätherfluss'],['ELE2','ELE3','Strom wird mit Spannung verglichen'],['ELE3','ELE4','bei bekanntem Strom bestimmt das Verhältnis die Inhibition'],['ELE4','ELE5','Inhibition begrenzt bei fester Spannung den Strom und die Leistung',1],['ELE5','ELE6','stromführende Leiter erzeugen ein Polaritätsfeld',1],['ELE6','ELE7','ändernder magnetischer Fluss induziert Spannung',1],['ELE7','ELE8','Induktionswirkung wird bei Abschirmung untersucht'],['ELE3','ELE5','Spannung und Strom bestimmen elektrische Leistung'],
 ['OPT1','OPT2','Licht wird an Grenzflächen reflektiert'],['OPT2','OPT3','Reflexion und Brechung werden an Grenzflächen verglichen'],['OPT3','OPT4','wellenlängenabhängige Brechung erzeugt Dispersion',1],['OPT4','OPT5','Dispersion trennt das Spektrum',1],['OPT5','OPT6','Spektralanteile können unterschiedliche Brennpunkte haben'],['OPT6','OPT7','Brennpunkt und Gegenstandsabstand bestimmen die Bildlage'],['OPT7','OPT8','Bild und Schatten sind unterschiedliche Lichtmuster'],['OPT1','OPT8','ein Hindernis im Lichtweg erzeugt Schatten',1],
 ['ALC1','ALC2','verschiedene Teilchen bilden Gemische'],['ALC2','ALC3','eine homogene Mischung kann eine Lösung sein'],['ALC3','ALC4','eine Lösung besitzt eine Konzentration'],['ALC4','ALC5','Ionenkonzentration ist eine besondere Stoffmengenkonzentration'],['ALC5','ALC6','Ionen können an Redoxreaktionen beteiligt sein'],['ALC6','ALC7','Redoxreaktionen können katalysiert werden'],['ALC7','ALC8','Katalyse ändert die Stoffbilanz nicht'],['ALC2','ALC8','Stoffbilanz erfasst die Bestandteile'],
 ['THE1','THE2','Verbrennung kann Wärme übertragen',1],['THE2','THE3','Wärmezufuhr kann bei fehlendem Phasenwechsel Temperatur erhöhen',1],['THE3','THE4','niedrige Temperaturen kennzeichnen Frost'],['THE4','THE5','Frost kann mit Erstarrung verbunden sein'],['THE5','THE6','Flüssigkeit ist ein Aggregatzustand'],['THE6','THE7','Verdampfung wandelt Flüssigkeit in Dampf um',1],['THE7','THE8','Abkühlung kann Kondensation auslösen',1],['THE8','THE6','Kondensation führt zur Flüssigkeit zurück',1],['THE2','THE5','Wärmezufuhr kann den Aggregatzustand ändern',1],
 ['MAT1','MAT2','eine Materieprobe nimmt Volumen ein'],['MAT2','MAT3','Masse und Volumen bestimmen Dichte'],['MAT3','MAT4','Dichte hilft bei der Kristallcharakterisierung'],['MAT4','MAT5','Kristallstruktur hängt mit Bindung zusammen'],['MAT5','MAT6','Bindung beeinflusst Härte'],['MAT6','MAT7','Härte allein sagt Rissbeständigkeit nicht voraus'],['MAT7','MAT8','Rissbefund informiert die Rekonstruktion'],['MAT1','MAT8','Rekonstruktion bewahrt oder ergänzt Materie'],
 ['VIT1','VIT2','Lichtnahrung bezeichnet Photosynthese in geeigneten Zellen'],['VIT2','VIT3','Wurzelzellen nehmen Wasser auf'],['VIT3','VIT4','Osmose trägt zur Wasseraufnahme bei (Erklärungsbezug)'],['VIT4','VIT5','Osmose ist ein besonderer Stofftransport'],['VIT5','VIT6','Stofftransport stellt Substrate für Atmung bereit'],['VIT6','VIT7','Zellatmung liefert nutzbare chemische Energie',1],['VIT7','VIT8','Lebensprozesse sind in Ökosysteme eingebettet'],['VIT2','VIT6','Zellatmung findet in Zellen statt'],
 ['THE2','MAT1','Wärmeübertragung ändert den Energiezustand von Materie'],['MAT1','THE5','Materie kann verschiedene Zustände haben'],['THE5','THE4','Erstarrung von Wasser kann Frostbildung bewirken'],['THE3','THE5','Temperatur und Druck beeinflussen Zustände'],['THE2','MEC7','Wärme ist Energieübertragung'],['MEC7','THE2','mechanische Dissipation kann Wärme übertragen',1],['ELE5','THE2','elektrische Leistung kann Wärme übertragen',1],['OPT1','VIT1','Licht liefert Energie für Photosynthese',1],['ALC5','ELE1','Ionen tragen Ladung'],['MAT5','ALC1','Bindungen verbinden Teilchen'],['ARC5','OPT5','Interferenz kann spektral untersucht werden'],['MEC3','MAT7','Belastung kann bei gegebener Geometrie Risswachstum auslösen',1],['VIT3','THE6','Wasseraufnahme benötigt verfügbares flüssiges Wasser']
];
const legacyRelations=rows.map(([from,to,label,causal])=>({from,to,label,causal:!!causal}));
// Owner approved 19.12: five physics terms and eight contextual relations.
 // MEC1/MEC3 keep their original definitions. In the dynamics study only,
 // MEC3 is the resultant force for acceleration/impulse, or one partner's
 // interaction force for the explicitly noncausal Gegenkraft relation.
const dynamicsContext='mechanica-dynamics-v1';
const dynamicsNames=['Drift','Driftänderung','Trägheit','Schwungsiegel','Gegenkraft'];
const dynamicsAspects=dynamicsNames.map((name,i)=>({id:'MEC'+(9+i),discipline:'MEC',name,status:'approved-contextual'}));
groups.MEC.push(...dynamicsNames);
const dynamicsRelations=[
 ['MEC1','MEC11','Masse ist Maß der translatorischen Trägheit.'],
 ['MEC3','MEC10','Nur die resultierende Kraft bestimmt bei konstanter gegebener Masse die Driftänderung.',1],
 ['MEC11','MEC10','Bei gleicher resultierender Kraft führt größere Masse zu kleinerer Driftänderung.'],
 ['MEC10','MEC9','Driftänderung über eine Zeitspanne ändert die gerichtete Drift; bei a = 0 bleibt sie konstant.',1],
 ['MEC1','MEC12','Bei gegebener Drift ist das Schwungsiegel (Impuls) proportional zur Masse.'],
 ['MEC9','MEC12','Bei gegebener Masse bestimmt die gerichtete Drift das Schwungsiegel.'],
 ['MEC3','MEC12','Resultierende Kraft über eine Zeitspanne ändert das Schwungsiegel.',1],
 ['MEC3','MEC13','Wechselwirkungskräfte sind gleich groß, entgegengesetzt und wirken auf zwei verschiedene Körper.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:dynamicsContext}));
// Owner approved 21.12: the energy extension is a separate context so past
// Newton boards and their saved solutions remain exactly as generated.
const dynamicsEnergyContext='mechanica-dynamics-energy-v1';
const dynamicsEnergyEdge={from:'MEC12',to:'MEC7',label:'Bei gegebener konstanter Masse gilt für die translatorische kinetische Energie E = |p|²/(2m); die Energie ist ein Skalar, keine gerichtete Kraft.',causal:false,context:dynamicsEnergyContext};
const dynamicsEnergyRelations=[...dynamicsRelations.map(e=>({...e,context:dynamicsEnergyContext})),dynamicsEnergyEdge];
// Owner approved the separately scoped vertical load/balance model on 20.12.
// Reuse the two previously approved links needed to distinguish weight from
// inertia and acceleration from velocity, without changing any saved board
// in the original dynamics context or generic catalogue.
const loadContext='mechanica-load-v1';
const loadNames=['Gewichtssiegel','Stützkraft','Kraftbilanz'];
const loadAspects=loadNames.map((name,i)=>({id:'MEC'+(14+i),discipline:'MEC',name,status:'approved-contextual'}));
groups.MEC.push(...loadNames);
const loadAddedRelations=[
 ['MEC1','MEC14','Bei gegebenem Erdzug ist die Gewichtskraft proportional zur Masse.'],
 ['MEC2','MEC14','Der örtliche Erdzug (Fallbeschleunigung g) bestimmt bei gegebener Masse die Gewichtskraft m·g.',1],
 ['MEC14','MEC16','Die Gewichtskraft ist ein gerichteter Beitrag zur Kraftbilanz desselben Körpers.'],
 ['MEC15','MEC16','Die äußere Stützkraft ist ein gerichteter Beitrag zur Kraftbilanz desselben Körpers, nicht die Wechselwirkungskraft auf den anderen Körper.'],
 ['MEC16','MEC10','Die Summe aller Kräfte bestimmt bei konstanter Masse die Driftänderung; bei Null bleibt die Geschwindigkeit konstant, nicht zwingend der Ort.',1]
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:loadContext}));
const loadRelations=[...loadAddedRelations,...dynamicsRelations.filter(e=>e.from==='MEC1'&&e.to==='MEC11'||e.from==='MEC10'&&e.to==='MEC9').map(e=>({...e,context:loadContext}))];
// Owner approved field, capacitor and RC discharge as an isolated Electrica
// teaching context. Old boards retain precisely their former aspect domains.
const electricaContext='electrica-field-discharge-v1';
const electricaNames=['Feldmarke','Fasssiegel','Abklingmaß'];
const electricaAspects=electricaNames.map((name,i)=>({id:'ELE'+(9+i),discipline:'ELE',name,status:'approved-contextual'}));
groups.ELE.push(...electricaNames);
const electricaRelations=[
 ['ELE1','ELE9','Bei gleicher Entfernung erzeugt die Quellladung das elektrische Feld; Vorzeichen bestimmt seine Richtung.',1],
 ['ELE9','MEC3','Die Kraft F = qE auf eine gegebene Prüfladung folgt aus dem Feld; nicht die resultierende Kraft aller Einflüsse.',1],
 ['ELE10','ELE1','Bei gegebenem Sphärendruck U ist die gespeicherte Ladung Q = C·U proportional zur Kapazität.'],
 ['ELE3','ELE1','Bei gegebener Kapazität bestimmt die Spannung die gespeicherte Ladung Q = C·U.',1],
 ['ELE10','ELE11','Bei gegebener Inhibition R bestimmt die Kapazität das Abklingmaß τ = R·C.'],
 ['ELE4','ELE11','Bei gegebener Kapazität C bestimmt der Widerstand das Abklingmaß τ = R·C.'],
 ['ELE11','ELE3','Bei gleicher Anfangsspannung und verstrichener Zeit im idealen RC-Entladekreis bleibt gemäß U(t) = U₀·exp(−t/τ) umso mehr Spannung, je größer τ ist.',1],
 ['ELE3','ELE2','Bei gegebenem Widerstand im geschlossenen ohmschen Pfad bestimmt die Spannung den Strom I = U/R.',1],
 ['ELE2','ELE1','Der vorzeichenbehaftete Strom über eine Zeitspanne bestimmt die Ladungsänderung; bei Entladung sinkt die gespeicherte Ladung.',1]
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:electricaContext}));
// Owner approved signal recognition and conditional triggers (20.12).
// A detected wave/measurement is not an identity or an exact location.
// Detection and permission are joint conditions; no relation grants knowledge
// of a concealed unit, overrides a rune filter or defines new combat values.
const signalContext='arcana-signal-recognition-v1';
const signalNames=['Signatur','Empfangssignal','Schwellensiegel','Auslösebedingung'];
const signalAspects=signalNames.map((name,i)=>({id:'ARC'+(9+i),discipline:'ARC',name,status:'approved-contextual'}));
groups.ARC.push(...signalNames);
const signalAddedRelations=[
 ['ARC1','ARC10','Eine Schwingung kann bei geeigneter Kopplung und einem passenden Empfänger eine messbare Antwort erzeugen.',1],
 ['ARC6','ARC10','Die Potenz des ankommenden Signals beeinflusst bei unveränderter Kopplung und Empfindlichkeit die Messantwort.',1],
 ['ARC10','ARC9','Merkmale der Messantwort liegen dem Vergleich mit einer bereits bekannten Signatur zugrunde; der Vergleich muss nicht eindeutig sein.'],
 ['ARC10','ARC12','Eine Messantwort kann nur als Nachweis dienen, wenn sie das Schwellensiegel erreicht; ausgelöst wird erst bei zusätzlich erfülltem Filter.'],
 ['ARC11','ARC12','Das Schwellensiegel ist die festgelegte Nachweisgrenze. Es allein löst ohne passende Messantwort und gültigen Filter nichts aus.'],
 ['ARC9','ARC12','Falls eine Signaturbindung vorgeschrieben ist, muss der Vergleich mit der erlernten Signatur gelingen; weitere Berechtigungen und Filter bleiben erforderlich.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:signalContext}));
const signalRelations=[...signalAddedRelations,...legacyRelations.filter(e=>e.from==='ARC4'&&e.to==='ARC5'||e.from==='ARC5'&&e.to==='ARC6').map(e=>({...e,context:signalContext}))];
// Owner-approved fictional Valcrest curse model (20 Dec). This is an
// isolated teaching graph, not empirical physics or a ritual API.
// Native evidence: data/app/04-kampf.js, hitEnemy / enemyApplyControlAware.
const curseContext='arcana-curse-binding-v1';
const curseNames=['Fluchsiegel','Wirkpotenz','Rückfluss'];
const curseAspects=curseNames.map((name,i)=>({id:'ARC'+(13+i),discipline:'ARC',name,status:'approved-contextual'}));
groups.ARC.push(...curseNames);
const curseRelations=[
 ['ARC12','ARC13','Nur eine ausdrücklich registrierte Fluchwirkung kann nach der Schadensauflösung beim noch lebenden Ziel das Fluchsiegel setzen oder erneuern; das Siegel ist der Spielzustand cursed.'],
 ['ARC12','ARC14','Bei einem tatsächlich aufgelösten Treffer wird dessen Wirkpotenz als der Schadenswert vor Resistenz und Schild verstanden; sie ist weder Mana noch die endgültige LP-Abnahme.'],
 ['ARC14','ARC13','Die Schadensauflösung geht der ausdrücklich vorgesehenen Fluch-Zustandsanwendung voraus. Wirkpotenz allein setzt keinen Fluch; das Ziel muss noch leben.'],
 ['ARC13','ARC15','Nur wenn das getroffene Ziel bereits verflucht ist und das aufgelöste Element Blut ist, greift der vorhandene Heilrückfluss. Ein Fluchsiegel allein heilt nicht.'],
 ['ARC14','ARC15','Beim Bluttreffer auf ein bereits verfluchtes Ziel bestimmt der Schadenswert vor Resistenz und Schild mit den bestehenden Kombomodifikatoren die berechnete Heilmenge; nicht der tatsächliche LP-Verlust des Ziels.',1]
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:curseContext}));
// Owner-approved native effect models. Contexts are isolated so a teaching
// relation cannot turn into a new combat rule or change a saved old board.
const damageContext='arcana-native-damage-v1',coatContext='arcana-native-weapon-binding-v1',shieldContext='arcana-native-shield-v1';
const damageNames=['Elementprägung','Widerstandssiegel','Trefferlast','Restlast','Zustandsspur'],coatNames=['Waffenbindung','Bindungsrest'],shieldNames=['Schildreserve','Abfangwirkung','Elementkopplung'];
const contextual=(names,first)=>names.map((name,i)=>({id:'ARC'+(first+i),discipline:'ARC',name,status:'approved-contextual'}));
const damageAspects=contextual(damageNames,16),coatAspects=contextual(coatNames,21),shieldAspects=contextual(shieldNames,23);
groups.ARC.push(...damageNames,...coatNames,...shieldNames);
const damageAddedRelations=[
 ['ARC12','ARC16','Die tatsächlich aufgelöste Wirkung besitzt eine im Originalregister festgelegte Elementprägung; sie ist kein zusätzlicher Beschwörungs- oder Seeleneffekt.'],
 ['ARC16','ARC17','Die Elementprägung wählt den bestehenden elementspezifischen Widerstand des getroffenen Ziels; sie legt dessen Höhe nicht selbst fest.'],
 ['ARC14','ARC18','Bei unveränderten übrigen Modifikatoren bestimmt der Schadenswert vor Resistenz und Schild die ankommende Trefferlast nach der Widerstandsauflösung.',1],
 ['ARC17','ARC18','Bei gegebener Wirkpotenz und unveränderten übrigen Modifikatoren beeinflusst der native Widerstand die gerundete Trefferlast vor dem Schild.',1],
 ['ARC18','ARC19','Bei unverändertem Schutz bestimmt die Trefferlast die Restlast nach der tatsächlichen Abfangauflösung; sie muss nicht der tatsächlich verlorenen LP-Menge entsprechen.',1],
 ['ARC16','ARC20','Die Elementprägung bestimmt den möglichen registrierten Elementarzustand (ELCOND), nicht dessen sicheren Eintritt.'],
 ['ARC19','ARC20','Die Restlast wird vor der Zustandsprüfung verrechnet. Die Zustandschance verlangt ein noch lebendes Ziel; auch ein vollständig abgefangener Treffer kann einen Zustand auslösen. Keine Zustandswirkung aus Schaden allein ableiten.'],
 ['ARC12','ARC20','Nur bei vorgesehener Zustandswirkung, lebendem Ziel und erfüllter nativer Probe beziehungsweise ausdrücklich registrierter Statusanwendung kann die Zustandsspur entstehen.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:damageContext}));
const damageRelations=[...damageAddedRelations,...curseRelations.filter(e=>e.from==='ARC12'&&e.to==='ARC14').map(e=>({...e,context:damageContext}))];
const coatAddedRelations=[
 ['ARC21','ARC22','Die beiden registrierten Klingen-Grundkerne setzen eine Waffenbindung im Kampf mit einem verbleibenden Einsatz; kein dauerhaftes Waffen-Upgrade.'],
 ['ARC22','ARC14','Nur bei positiver Restbindung und einem qualifizierten Treffer ohne noDouble/Proc erhöht der bestehende Zusatzwürfel die Wirkpotenz und der Bindungsrest sinkt.'],
 ['ARC21','ARC14','Die tatsächlich vorhandene Waffenbindung liefert den in der Registry festgelegten Zusatzwürfel bei einem qualifizierten Waffentreffer; ohne zulässigen Treffer kein Verbrauch.'],
 ['ARC21','ARC16','Die Elementprägung der Bindung ersetzt das physische Waffenelement bei der Trefferauswertung nur, sofern kein explizites Angriffselement Vorrang hat. Kein zusätzliches zweites Element.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:coatContext}));
const coatRelations=[...coatAddedRelations,...damageRelations.map(e=>({...e,context:coatContext}))];
const shieldAddedRelations=[
 ['ARC18','ARC24','Die Abfangwirkung ist höchstens so groß wie die am betreffenden Schild ankommende Trefferlast.'],
 ['ARC23','ARC24','Die verfügbare Schildreserve begrenzt die Abfangwirkung: beim normalen Pool eins zu eins, bei einem gültigen Elementschild nach dem vorhandenen Umrechnungsfaktor.'],
 ['ARC24','ARC19','Die Restlast nach genau diesem Schild ist die Trefferlast abzüglich der tatsächlich abgefangenen Last.',1],
 ['ARC16','ARC25','Die Elementkopplung vergleicht die eingehende Elementprägung mit dem registrierten Schildprofil; die bestehenden Erdschild-/Windschild-Ausnahmen prüfen zusätzlich die Angriffsart.'],
 ['ARC25','ARC24','Der native Faktor bestimmt bei gegebener Reserve und gegebener Trefferlast die Abfanggrenze: floor(Reserve × Faktor), Verbrauch ceil(abgefangen / Faktor). Keine Änderung der Ränge, Schutzarten oder Werte.',1]
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:shieldContext}));
const shieldRelations=[...shieldAddedRelations,...damageRelations.filter(e=>!['ARC20'].includes(e.to)).map(e=>({...e,context:shieldContext}))];
// Owner-approved native infection and manifestation models. They describe
// the existing combat conditions; they do not simulate real infection or
// alter the original damage, state, duration or concentration rules.
const infectionContext='arcana-native-infection-v1',manifestationContext='arcana-native-manifestation-v1';
const infectionNames=['Fluchträger','Fluchdauer','Übertragungsprobe','Sekundärfluch'],manifestationNames=['Manifestation','Aufrechterhaltung','Wirkzeit','Befehlsbindung'];
const infectionAspects=contextual(infectionNames,26),manifestationAspects=contextual(manifestationNames,30);
groups.ARC.push(...infectionNames,...manifestationNames);
const infectionRelations=[
 ['ARC12','ARC26','Ein lebendes, nicht untotes Ziel wird nach gültiger Berührung und misslungener nativer Widerstandsprobe zum Fluchträger; Nullzone und Zeitstasis verhindern die Anwendung.'],
 ['ARC26','ARC27','Ein aktiver Fluchträger besitzt die registrierte verbleibende Fluchdauer. Die Dauer läuft auch bei Unterdrückung durch Nullzone oder Zeitstasis weiter.'],
 ['ARC26','ARC28','Nur ein lebender, nicht unterdrückter Träger kann ab der Folgerunde einmal pro Runde die Übertragung auf zulässige benachbarte Gegner prüfen.'],
 ['ARC27','ARC28','Eine noch laufende Fluchdauer ist Voraussetzung der Übertragungsprobe; bei Ablauf endet der Fluch. Keine zusätzliche Probe nach Ablauf.'],
 ['ARC28','ARC29','Nur bei bestandener registrierter Übertragungschance und misslungener Ziel-Widerstandsprobe entsteht der Sekundärfluch; ein bereits infiziertes, untotes oder unterdrücktes Ziel ist ausgeschlossen.',1],
 ['ARC29','ARC27','Der Sekundärfluch erhält die aufgerundete halbe ursprüngliche Dauer.',1],
 ['ARC29','ARC14','Beim Sekundärfluch ist der jeweilige ausgewürfelte Anfangs- und Folgeschaden abgerundet halbiert.',1],
 ['ARC26','ARC14','Die native Anfangs- und periodische Schattenschadensauflösung gehört zum Fluchträger; Nullzone und Stasis unterdrücken den periodischen Schaden, nicht den Zeitablauf.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:infectionContext}));
const manifestationRelations=[
 ['ARC12','ARC30','Eine Manifestation entsteht nur bei zulässigem Ziel-/Platzierungszustand, freiem Konzentrationsplatz und bezahlten nativen Zauberkosten; in der Nullzone entsteht sie nicht.'],
 ['ARC31','ARC30','Ein vorhandenes Konstrukt, eine Beschwörung, ein Impulsfeld oder ein Sphärenpeilnetz belegt den gemeinsamen Konzentrationsplatz: keine zweite Manifestation parallel.'],
 ['ARC30','ARC32','Die tatsächlich erzeugte Einheit besitzt ihre im Originalprofil und Rang registrierte Restwirkzeit; die Dauer ist keine neue einheitliche Zahl.'],
 ['ARC30','ARC33','Nur eine bestehende Manifestation kann die im jeweiligen Profil vorhandenen automatischen Aktionen ausführen oder zulässige Begleiterbefehle erhalten. Konstrukte sind keine frei befehlbaren Begleiter.'],
 ['ARC31','ARC33','Die bestehende Manifestation muss aktiv sein; Nullzone unterdrückt ihre Aktionen, ohne daraus einen neuen Konzentrations- oder Schadenswurf abzuleiten.'],
 ['ARC32','ARC33','Nur solange die Restwirkzeit und die tatsächliche Einheit bestehen, sind die registrierten Aktionen möglich. Die Restwirkzeit bestimmt nicht die Anzahl garantierter Angriffe.'],
 ['ARC32','ARC31','Bei Ablauf oder tatsächlichem Ende des Effekts wird der belegte Konzentrationsplatz nach den bestehenden Regeln frei.',1]
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:manifestationContext}));
// Owner-approved native control and turn timing (21.12). Isolated graphs
// describe actual gates and event order; none grants or changes a combat effect.
const controlContext='arcana-native-control-v1',turnContext='arcana-native-turn-v1';
const controlNames=['Bannraum','Unterdrückung','Effektstärke','Bannprüfung','Reaktionsbindung','Effektauflösung'];
const turnNames=['Zugfenster','Restzüge','Zugbindung','Zugauflösung'];
const controlAspects=contextual(controlNames,34),turnAspects=contextual(turnNames,40);
groups.ARC.push(...controlNames,...turnNames);
const controlRelations=[
 ['ARC12','ARC32','Der zulässige, bezahlte Nullzonen-Zauber setzt seine native Wirkzeit; eine vorbereitete Reaktion endet spätestens beim nächsten Heldenzug.'],
 ['ARC32','ARC34','Nur solange die Nullzone besteht, gilt ihr registrierter, nach Rang und Modus bestimmter Bannraum.'],
 ['ARC34','ARC35','In den tatsächlich erfassten Feldern wird Magie nach den nativen Nullzonenregeln unterdrückt; solange die Zone besteht, kann auch der Held nicht zaubern.',1],
 ['ARC35','ARC39','Unterdrückte Schilde und Schleier ruhen; Zeitstasis endet beim Eintritt. Nicht jede unterdrückte Wirkung wird gelöscht.'],
 ['ARC35','ARC37','In der Nullzone kann die erforderliche Reaktionsprüfung nicht stattfinden; Entfernung, Sicht und zulässige Wirkung bleiben weitere Bedingungen.'],
 ['ARC12','ARC36','Ein tatsächlich vorhandener zulässiger Banngegenstand oder ein auslösender gegnerischer Zauber hat seine native Effektstärke; diese wird nicht durch Erkennung erzeugt.'],
 ['ARC36','ARC37','Nur nach der registrierten Höchststärke Rang plus eins sowie gegebenenfalls Sicht und Reichweite ist die Bann- oder Gegenzauberprüfung zulässig. Selbstbann bleibt ohne Widerstandswurf.'],
 ['ARC37','ARC39','Ein erfolgreich bestandener Gegenzauber unterbricht, ein erfolgreicher gezielter Bann beendet genau den gewählten zulässigen Effekt; bei Widerstand bleibt der Effekt bestehen.',1],
 ['ARC12','ARC38','Die zulässige, bezahlte vorbereitete Reaktion bindet die ursprünglichen Fusionsmanakosten bis zum nächsten Heldenzug.'],
 ['ARC32','ARC38','Die Manabindung besteht bis zur tatsächlichen Reaktionsprüfung oder bis zum nächsten Heldenzug.'],
 ['ARC38','ARC36','Eine gebundene Reaktion untersucht erst bei einem geeigneten gegnerischen Ereignis dessen registrierte Stärke; keine automatische Unterbrechung.'],
 ['ARC38','ARC37','Nur eine bestehende passende Reaktion kann nach Reichweite, Sicht, Stärke und Nullzonengrenzen die native Gegenzauberprobe auslösen.'],
 ['ARC37','ARC38','Eine tatsächlich ausgeführte Gegenzauberprobe verbraucht die Bindung unabhängig vom Erfolg; ohne zulässige Probe bleibt sie bis zum Ablauf bestehen.',1],
 ['ARC38','ARC39','Wird die Reaktion nicht verwendet, erlischt sie am nächsten Heldenzug und das reservierte Mana kehrt nach der vorhandenen Begrenzung zurück.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:controlContext}));
const turnRelations=[
 ['ARC12','ARC37','Bei gültigem Ziel und zulässigem Zauber kommt die vorhandene Widerstandsprobe zur Anwendung.'],
 ['ARC37','ARC42','Nur bei misslungener Ziel-Widerstandsprobe und erfüllten Immunitäts- und Schutzregeln entsteht eine Stasis oder ein vorgemerkter Befehl.',1],
 ['ARC42','ARC40','Die Bindung wird beim tatsächlichen nächsten Zielzug aufgelöst; eine Stasis zählt betroffene Zielzüge und nicht zusätzliche globale Rundenschritte.'],
 ['ARC40','ARC43','Im tatsächlichen Zielzug greift die native Stasis oder der vorhandene Befehl mit seinen jeweiligen Rechtsfolgen.'],
 ['ARC42','ARC41','Nur die Zeitstasis besitzt die nach Rang vorgegebenen verbleibenden Zielzüge; ein Befehl erzeugt keine zusätzliche Stasismenge.'],
 ['ARC43','ARC41','Nach einem in Stasis ausgesetzten Zielzug sinken die Restzüge genau um eins; die registrierten magischen Zustände ticken weiter.',1],
 ['ARC41','ARC43','Bei erschöpfter Stasisdauer endet die Wirkung; ein vorgemerkter Befehl wird dagegen einmal nach seiner eigenen Regel aufgelöst.'],
 ['ARC35','ARC43','Bei tatsächlichem Eintritt in die Nullzone endet die Zeitstasis; keine pauschale Löschung sämtlicher vorgemerkter Befehle.'],
 ['ARC12','ARC42','Ein gültiger bestehender Zielauftrag benötigt eine erfolgreich angewandte Stasis oder einen tatsächlich vorgemerkten Befehl.']
].map(([from,to,label,causal])=>({from,to,label,causal:!!causal,context:turnContext}));
const controlCatalogue=[...legacyAspects,signalAspects.find(a=>a.id==='ARC12'),manifestationAspects.find(a=>a.id==='ARC32'),...controlAspects];
const turnCatalogue=[...legacyAspects,signalAspects.find(a=>a.id==='ARC12'),...controlAspects.filter(a=>['ARC35','ARC37'].includes(a.id)),...turnAspects];
const dynamicsCatalogue=[...legacyAspects,...dynamicsAspects];
const loadCatalogue=[...dynamicsCatalogue,...loadAspects],electricaCatalogue=[...legacyAspects,...electricaAspects];
const signalCatalogue=[...legacyAspects,...signalAspects],curseCatalogue=[...legacyAspects,signalAspects.find(a=>a.id==='ARC12'),...curseAspects];
const damageCatalogue=[...legacyAspects,signalAspects.find(a=>a.id==='ARC12'),curseAspects.find(a=>a.id==='ARC14'),...damageAspects],coatCatalogue=[...damageCatalogue,...coatAspects],shieldCatalogue=[...damageCatalogue.filter(a=>a.id!=='ARC20'),...shieldAspects];
const infectionCatalogue=[...damageCatalogue,...infectionAspects],manifestationCatalogue=[...legacyAspects,signalAspects.find(a=>a.id==='ARC12'),...manifestationAspects];
const aspects=[...loadCatalogue,...electricaAspects,...signalAspects,...curseAspects,...damageAspects,...coatAspects,...shieldAspects,...infectionAspects,...manifestationAspects,...controlAspects,...turnAspects],relations=[...legacyRelations,...dynamicsRelations,dynamicsEnergyEdge,...loadAddedRelations,...electricaRelations,...signalAddedRelations,...curseRelations,...damageAddedRelations,...coatAddedRelations,...shieldAddedRelations,...infectionRelations,...manifestationRelations,...controlRelations,...turnRelations];
const contexts=Object.freeze([dynamicsContext,dynamicsEnergyContext,loadContext,electricaContext,signalContext,curseContext,damageContext,coatContext,shieldContext,infectionContext,manifestationContext,controlContext,turnContext]);
const contextFor=ids=>ids.some(id=>turnAspects.some(a=>a.id===id))?turnContext:ids.some(id=>controlAspects.some(a=>a.id===id))?controlContext:ids.some((id,i)=>id==='MEC12'&&ids[i+1]==='MEC7')?dynamicsEnergyContext:ids.some(id=>manifestationAspects.some(a=>a.id===id))?manifestationContext:ids.some(id=>infectionAspects.some(a=>a.id===id))?infectionContext:ids.some(id=>shieldAspects.some(a=>a.id===id))?shieldContext:ids.some(id=>coatAspects.some(a=>a.id===id))?coatContext:ids.some(id=>damageAspects.some(a=>a.id===id))?damageContext:ids.some(id=>curseAspects.some(a=>a.id===id))?curseContext:ids.some(id=>signalAspects.some(a=>a.id===id))?signalContext:ids.some(id=>electricaAspects.some(a=>a.id===id))?electricaContext:ids.some(id=>loadAspects.some(a=>a.id===id))?loadContext:ids.some(id=>dynamicsAspects.some(a=>a.id===id))?dynamicsContext:undefined;
const relationsFor=context=>context===controlContext?controlRelations:context===turnContext?turnRelations:context===manifestationContext?manifestationRelations:context===infectionContext?infectionRelations:context===shieldContext?shieldRelations:context===coatContext?coatRelations:context===damageContext?damageRelations:context===curseContext?curseRelations:context===signalContext?signalRelations:context===electricaContext?electricaRelations:context===loadContext?loadRelations:context===dynamicsEnergyContext?dynamicsEnergyRelations:context===dynamicsContext?dynamicsRelations:context===undefined?legacyRelations:[];
const aspectsFor=context=>context===controlContext?controlCatalogue:context===turnContext?turnCatalogue:context===manifestationContext?manifestationCatalogue:context===infectionContext?infectionCatalogue:context===shieldContext?shieldCatalogue:context===coatContext?coatCatalogue:context===damageContext?damageCatalogue:context===curseContext?curseCatalogue:context===signalContext?signalCatalogue:context===electricaContext?electricaCatalogue:context===loadContext?loadCatalogue:context===dynamicsEnergyContext||context===dynamicsContext?dynamicsCatalogue:context===undefined?legacyAspects:[];
const fieldTypes={source:'Ursiegel',target:'Zielsiegel',free:'Leertafel',blocked:'Versiegelter Stein',fixed:'Gebundene Tafel',filter:'Fachschleuse',bridge:'Wegetafel',anchor:'Stabilitätsanker',fault:'Fehltafel',junction:'Knotensiegel'};
const types=['Wissenspfad','Wissensnetz','Aspektvervollständigung','Stabilisierung','Aspektbudget','Fehlerdiagnose','Kausalkette','Kreislauf','Runenkonstruktion','Meisterkonstruktion'];
const api={groups,disciplines,aspects,relations,legacyAspects,legacyRelations,dynamicsContext,dynamicsEnergyContext,loadContext,electricaContext,signalContext,curseContext,damageContext,coatContext,shieldContext,infectionContext,manifestationContext,controlContext,turnContext,contexts,contextFor,relationsFor,aspectsFor,fieldTypes,types};if(typeof module==='object')module.exports=api;else root.NexusCatalog=api;
})(globalThis);
