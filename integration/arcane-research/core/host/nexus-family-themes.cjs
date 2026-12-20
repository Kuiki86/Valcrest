'use strict';
// Reviewed source mechanism determines which *proposal* may be generated.
// A family template is not an approval and cannot enter the runtime registry.
// All relations, geometries, required lessons, task counts and tiers originate
// in existing catalogues. Missing semantics remain explicit rather than filled
// with arbitrary discipline overlap.
const C=require('../nexus2/catalog');
const {candidates,allAspects}=require('./nexus-themed-candidate-audit.cjs');
const byAspect=new Map(C.aspects.map(a=>[a.id,a]));
// One context-aware data template for motion/force/impulse profiles. The
// underlying direction, duration, resistance and damage remain native data.
const motionSpecs=Object.freeze({
 '0:1':{chain:['MEC3','MEC10','MEC9']},
 '0:2':{chain:['MEC3','MEC10','MEC9','MEC12']},
 '0:3':{chain:['MEC1','MEC11','MEC10','MEC9','MEC12']},
 '2:1':{chain:['MEC3','MEC10','MEC9']},
 '2:2':{chain:['MEC1','MEC11','MEC10']},
 '2:3':{chain:['MEC3','MEC10','MEC9']},
 '5:2':{chain:['MEC3','MEC10','MEC9','MEC12']},
 '5:3':{chain:['MEC1','MEC11','MEC10','MEC9','MEC12']},
 '6:3':{chain:['MEC3','MEC10','MEC9']},
 '1:3':{chain:['MEC3','MEC10','MEC9','MEC12'],branch:'MEC13'}
});
const motion={id:'mechanica-dynamics',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.family==='impulse'||m.definition?.kraft&&(m.definition.push||m.definition.pull||m.definition.k==='deflect'||m.definition.implode)),discipline:'MEC',anchor:'MEC3',lessons:['MEC-002','MEC-004','MEC-008','MEC-009'],goal:'Gerichtete Drift, resultierende Kraft, Trägheit, Impulsänderung und Wechselwirkung am Lehrmodell unterscheiden.',limit:'Idealisierte Newton-Lehrbahn; nicht Radius, Stoßdistanz, Fall-/Widerstandswürfe oder Schadenswerte des Zaubers.'};
// Wind damage uses the same idealized transfer model; no actual knockback,
// wind velocity, convection or extra damage is inferred from these lessons.
const airflow={id:'mechanica-airflow',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.el==='wind'&&!m.definition.kraft),discipline:'MEC',anchor:'MEC3',lessons:['MEC-008','MEC-009','MEC-013'],goal:'Gerichtete Drift, Beschleunigung und Impulsübertragung bewegter Luft im idealisierten Mechanica-Modell unterscheiden.',limit:'Keine neue Stoß-, Verschiebungs-, Druck- oder Schadensregel; Konvektion bleibt Gegenstand von THE-007.'};
const loadSpecs=Object.freeze({
 '0:2':{chain:['MEC15','MEC16','MEC10','MEC9']},
 '2:3':{chain:['MEC15','MEC16','MEC10']},
 '1:3':{chain:['MEC1','MEC14','MEC16','MEC10'],branch:'MEC11'},
 '5:3':{chain:['MEC2','MEC14','MEC16','MEC10','MEC9']}
});
const electricalSpecs=Object.freeze({
 '0:2':{chain:['ELE10','ELE11','ELE3','ELE2']},
 '0:3':{chain:['ELE4','ELE11','ELE3','ELE2','ELE1']},
 '2:1':{chain:['ELE10','ELE11','ELE3']},
 '2:2':{chain:['ELE10','ELE11','ELE3']},
 '2:3':{chain:['ELE10','ELE11','ELE3']},
 '6:2':{chain:['ELE11','ELE3','ELE2']},
 '6:3':{chain:['ELE1','ELE9','MEC3']},
 '1:3':{chain:['ELE10','ELE1','ELE9','MEC3'],branch:'ELE11'}
});
const electrical={id:'electrica-field-discharge',matches:r=>r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.el==='blitz'&&(r.kind==='core'&&m.definition.sc==='Hextech'||r.kind==='classic'&&m.definition.sc==='Schamanismus'&&r.roles.includes('blitz')&&r.roles.includes('wind'))),discipline:'ELE',anchor:'ELE9',lessons:['ELE-001','ELE-010','ELE-011'],goal:'Quellladung, Feldkraft auf eine Prüfladung, Kapazität und RC-Abklingen im idealisierten Lehrmodell unterscheiden.',limit:'Keine Annahme eines Leiters, Kondensators oder Magnetfelds im Kampfzauber; keine zusätzlichen Kampfwerte oder Statuseffekte.'};
// Distinct material/mixture mechanisms, selected from native source
// definitions and element pairs. The lesson models explain mechanisms,
// never new status effects or magical damage formulas.
const thermalMatter={id:'thermica-material-phase',matches:r=>r.kind==='classic'&&r.roles.includes('feuer')&&r.roles.includes('erde')&&r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.el==='feuer'&&m.definition.cond==='slowed'),discipline:'THE',anchor:'THE5',lessons:['THE-002','THE-006','MAT-011'],goal:'Wärmezufuhr, Energiezustand der Materie und mögliche Phasenänderung anhand eines thermischen Lehrmodells unterscheiden.',limit:'Feuer als beispielhafte Wärmequelle; kein neuer Schmelzpunkt von Gestein, keine Lava-Simulation oder Verlangsamungsregel.'};
const concentration={id:'alchemica-mixture-dispersion',matches:r=>r.kind==='classic'&&r.roles.includes('natur')&&r.roles.includes('wind')&&r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.cond==='poisoned'),discipline:'ALC',anchor:'ALC4',lessons:['ALC-006','ALC-008','THE-007'],goal:'Gemisch, Lösung und Konzentration von Phasenwechseln unterscheiden; Kondensation als eigenes Tröpfchenmodell.',limit:'Keine Gleichsetzung von Nebel, Lösung und Gift; keine Angaben über reale Giftwirkung, Dosierung oder zusätzliche Spielwerte.'};
const materialShield={id:'materia-structure-shield',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.k==='shield'&&m.definition.el==='erde'&&m.definition.sc==='Verwandlung'),discipline:'MAT',anchor:'MAT6',lessons:['MAT-002','MAT-003','MAT-005'],goal:'Kristallstruktur, Bindung, Härte und Rissbeständigkeit unterscheiden; Härte allein bestimmt nicht die Belastbarkeit.',limit:'Materialmodell; keine neue Rüstung, Schildhaltbarkeit, Beschichtung oder Absorptionsformel.'};
const plantTransport={id:'vitalis-plant-transport',matches:r=>[...r.directLessons,...r.proposedLessons].some(l=>l.id==='VIT-003')&&r.mechanics.some(m=>m.definition?.k==='dmg'&&(r.kind==='core'&&m.definition.el==='natur'&&m.definition.sc==='Druidentum'||r.kind==='classic'&&r.roles.includes('blut')&&r.roles.includes('natur')&&m.definition.cond==='bleeding')),discipline:'VIT',anchor:'VIT3',lessons:['VIT-003','VIT-004','VIT-006','VIT-013'],goal:'Wasseraufnahme, Osmose und Stofftransport in Pflanzen als Grundlagenmodell untersuchen; Zellatmung und Photosynthese davon unterscheiden.',limit:'Pflanzenphysiologie des Rankenanteils; kein Modell von Blutmagie, Blut als Pflanzennahrung, Wunden oder zusätzlichen Blutungseffekten.'};
const hasLesson=(r,id)=>[...r.directLessons,...r.proposedLessons].some(l=>l.id===id);
const insight=r=>r.kind==='core'&&r.mechanics.some(m=>m.family==='insight');
const spectrumAnalysis={id:'insight-spectrum-analysis',matches:r=>insight(r)&&hasLesson(r,'OPT-005'),discipline:'OPT',anchor:'OPT5',lessons:['ARC-007','ALC-016','OPT-005'],goal:'Dispersion, Spektrum und spektrale Unterscheidung von Signalen am optischen Lehrmodell erklären.',limit:'Keine chemische Identifikation oder automatische Enthüllung aus dem Modell; die tatsächliche arkane Analyse bleibt native Magie.'};
const fieldSensor={id:'insight-field-sensor',matches:r=>insight(r)&&hasLesson(r,'ELE-010'),discipline:'ARC',anchor:'ARC5',lessons:['ARC-007','ARC-008','ELE-010'],goal:'Elektrisches Feld und Prüfladung als Feldmodell, spektrale Signalunterscheidung sowie Dämpfung einer Resonanzantwort untersuchen.',limit:'Elektrisches Feld ist kein magisches Signal; weder unbekannte Gegner noch Wahrnehmungsradius oder Alarm werden aus dem Modell abgeleitet.'};
const tracking={id:'insight-tracking',matches:r=>insight(r)&&hasLesson(r,'OPT-009'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-007','ARC-008','OPT-009'],goal:'Bildentstehung, spektrale Signalunterscheidung und begrenzte Resonanzantwort im Lehrmodell unterscheiden.',limit:'Keine Positions- oder Signaturerkennung außerhalb der vorhandenen Sphärenortungsregeln.'};
const observation={id:'optica-observation',matches:r=>r.kind==='core'&&hasLesson(r,'OPT-002')&&hasLesson(r,'OPT-009')&&r.mechanics.some(m=>m.family==='constructs'||m.definition?.sc==='Erkenntnis'&&m.definition.k==='dmg'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-007','OPT-002','OPT-008','OPT-009'],goal:'Lichtwege, Sichtbarkeit, Brennpunkt, Bildentstehung und Grenzen optischer Beobachtung unterscheiden.',limit:'Optisches Grundlagenmodell, keine zusätzliche Sichtweite, Angriffswirkung, Markierung oder Ortung.'};
const opticalIllusion={id:'optica-illusion-foundation',matches:r=>r.kind==='core'&&hasLesson(r,'ARC-009')&&r.mechanics.some(m=>m.definition?.sc==='Illusion'&&m.definition.cond==='blinded'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-009','OPT-002','OPT-003'],goal:'Lichtweg, Bildentstehung und Schatten als unterschiedliche optische Muster untersuchen und die Grenzen optischer Täuschung verstehen.',limit:'Keine neue Blindheits-, Sichtlinien- oder Illusionsmechanik; tatsächliches Trugbild bleibt der vorhandene Zauber.'};
const wardRecognition={id:'arcana-ward-recognition',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.family==='ward')&&hasLesson(r,'ARC-011'),discipline:'ARC',anchor:'ARC12',lessons:['ARC-011','ARC-013','ELE-009'],goal:'Messantwort, Nachweisschwelle und gültiger Runenfilter als getrennte notwendige Bedingungen einer Auslösung.',limit:'Keine Magieerkennung jeder Wächterrune; das Messmodell erklärt die abstrakte Prüfung. Objekt, Auslöser, Filter und Fernaktivierung bleiben die nativen Regeln.'};
const warningRecognition={id:'arcana-warning-recognition',matches:r=>r.kind==='fusion'&&r.mechanics.some(m=>m.family==='signal'&&m.definition.kind==='warning')&&hasLesson(r,'ARC-007'),discipline:'ARC',anchor:'ARC10',lessons:['ARC-007','ARC-011','ARC-013','ELE-009'],goal:'Aktive magische Träger und neu entstehende Magie durch unterscheidende Messantworten und gültige Alarmbedingungen untersuchen.',limit:'Kein Alarm für gewöhnliche Träger ohne aktiven magischen Effekt; keine neue Reichweite, Sensorgenauigkeit oder Warnwirkung.'};
const trackingRecognition={id:'arcana-tracking-recognition',matches:r=>r.kind==='fusion'&&r.mechanics.some(m=>m.family==='signal'&&m.definition.kind==='network')&&hasLesson(r,'ARC-007'),discipline:'ARC',anchor:'ARC9',lessons:['ARC-007','ARC-011','ARC-013','ELE-009'],goal:'Erlernte Signatur mit einer empfangenen Antwort vergleichen, eine Nachweisschwelle einhalten und eine berechtigte Peilung von unbekannten Signalen unterscheiden.',limit:'Keine automatische Erkennung unbekannter Gegner, exakt bestimmte Position, neue Signaturen oder Änderung der nativen Konzentrationsregel.'};
const insightFusion=(r,e)=>r.kind==='fusion'&&r.mechanics.some(m=>m.family==='insight'&&m.definition?.effect===e);
const spectrumFusion={id:'insight-fusion-spectrum',matches:r=>insightFusion(r,'spectrum')&&hasLesson(r,'OPT-005')&&hasLesson(r,'OPT-006'),discipline:'OPT',anchor:'OPT5',lessons:['ARC-007','ARC-013','OPT-005','OPT-006'],goal:'Lichtfarbe, wellenlängenabhängige Brechung und Dispersion unterscheiden; ein Spektrum kann unterschiedliche Signalanteile trennen, deren Überlagerung und Intensität im Grundlagenmodell untersucht werden.',limit:'Keine automatische Identifikation magischer Quellen oder neue Erkennungs-, Reichweiten- oder Schadenswerte; die native Spektralanalyse bleibt unverändert.'};
const outlineFusion={id:'insight-fusion-outline',matches:r=>insightFusion(r,'outline')&&hasLesson(r,'ARC-007')&&hasLesson(r,'ARC-008'),discipline:'ARC',anchor:'ARC5',lessons:['ARC-007','ARC-008','ARC-013'],goal:'Wegunterschied, Überlagerung, Resonanz und Dämpfung zur Unterscheidung empfangener Signale im idealisierten Wellenmodell untersuchen.',limit:'Keine physikalische Radarortung oder garantierte Identifikation verborgener Einheiten; nur die vorhandene native Konturenerkennung, Zielzahl und Reichweite gelten.'};
const structureFusion={id:'insight-fusion-material-fatigue',matches:r=>insightFusion(r,'fatigue')&&hasLesson(r,'MAT-002')&&hasLesson(r,'MAT-008'),discipline:'MAT',anchor:'MAT7',lessons:['ARC-013','MAT-002','MAT-008'],goal:'Gitterstruktur, Bindung und Härte von Rissbefund unterscheiden; strukturelle Schwachstellen werden untersucht, ein Rissbefund kann die spätere Rekonstruktion informieren.',limit:'Härte sagt Ermüdungs- oder Rissbeständigkeit nicht allein voraus. Die Struktursicht repariert oder beschädigt nichts und verändert keine native Wirkung.'};
const illusionFusion={id:'insight-fusion-optical-illusion',matches:r=>insightFusion(r,'illusion')&&hasLesson(r,'OPT-013')&&hasLesson(r,'ARC-009'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-009','ARC-013','OPT-013'],goal:'Bild und Schatten als unterscheidbare Sichtmuster, Reflexion und Brechung am Lichtweg sowie die Grenzen optischer Täuschung untersuchen.',limit:'Optisches Grundlagenmodell, keine automatische Enttarnung; die tatsächliche Illusionsanalyse richtet sich ausschließlich nach dem nativen Effekt.'};
const veilFusion={id:'insight-fusion-veil-trace',matches:r=>insightFusion(r,'veilTrace')&&hasLesson(r,'OPT-013')&&hasLesson(r,'ARC-007'),discipline:'OPT',anchor:'OPT5',lessons:['ARC-007','ARC-013','OPT-013'],goal:'Spektrum und Lichtwege anhand unterscheidbarer optischer Signale untersuchen; Abweichungen zwischen Bild und Schatten als getrennte Befunde bewerten.',limit:'Keine neue Sicht durch Wände oder Enttarnung unbekannter Gegner; nachweisbare Schleierspuren bleiben die native Magieregel.'};
const microFusion={id:'insight-fusion-microstructure',matches:r=>insightFusion(r,'microstructure')&&hasLesson(r,'OPT-007')&&hasLesson(r,'OPT-008'),discipline:'OPT',anchor:'OPT6',lessons:['ARC-013','OPT-007','OPT-008'],goal:'Brennpunkt und Bildentstehung beim Vergrößern unterscheiden; Reflexion, Brechung und Dispersion als Eigenschaften des Lichtwegs untersuchen.',limit:'Optisches Grundlagenmodell, keine quantitative Auflösung oder automatische Stoffidentifikation. Sphärenmikroskopie bleibt der native Erzählzauber.'};
const hexSensorFusion={id:'insight-fusion-hextech-sensor',matches:r=>insightFusion(r,'hextech')&&hasLesson(r,'ELE-009')&&hasLesson(r,'ELE-010'),discipline:'ELE',anchor:'ELE9',lessons:['ARC-007','ARC-013','ELE-009','ELE-010'],goal:'Quellladung, elektrisches Feld und Kraft auf eine Prüfladung unterscheiden; eine Feldwirkung ist ein Messmodell, nicht der Nachweis jedes Geräts. Unterschiedliche elektrische Messantworten als Fehlerdiagnose vergleichen.',limit:'Keine neue Gerätesuche, Ortung, Identifikation oder zusätzliche Kampfwerte; Hextech-Sensorik bleibt der native Erzählzauber.'};
const constructEffect=(r,e)=>r.kind==='fusion'&&r.mechanics.some(m=>m.family==='constructs'&&m.definition?.effect===e);
const luminousEye={id:'construct-optical-light',matches:r=>constructEffect(r,'luminousEye')&&hasLesson(r,'OPT-007')&&hasLesson(r,'OPT-008'),discipline:'OPT',anchor:'OPT6',lessons:['OPT-007','ARC-013','OPT-008'],goal:'Lichtwege, Brennpunkt und Bildentstehung beim Bündeln von Licht unterscheiden. Die optische Untersuchung erklärt Licht als Wahrnehmungsreiz, nicht den Kampfzustand Blendung.',limit:'Keine zusätzliche Blendung, Lichtstärke oder Distanz; das Brennauge nutzt nur die vorhandenen Konstruktregeln.'};
const veiledEye={id:'construct-optical-veil',matches:r=>constructEffect(r,'veiledEye')&&hasLesson(r,'OPT-013')&&hasLesson(r,'OPT-009'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-013','OPT-009','OPT-013'],goal:'Bild und Schatten als unterschiedliche Wahrnehmungsmuster vergleichen, Grenzen optischer Auflösung und Sichtbarkeit untersuchen.',limit:'Kein neuer Unsichtbarkeitsgrad oder Aufdeckungsradius; das native verborgene Späherauge bleibt maßgeblich.'};
const decoyBlade={id:'construct-optical-decoy',matches:r=>constructEffect(r,'decoy')&&hasLesson(r,'OPT-013')&&hasLesson(r,'MAT-005'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-013','OPT-013','MAT-005'],goal:'Optische Erscheinung und materielle Struktur unterscheiden: Ein Bild oder Schatten beweist keine materielle Klinge; Materialbindung und Härtung als separates Strukturmodell.',limit:'Kein zusätzliches Trugbild, keine Schadens- oder Haltbarkeitsregel, keine reale Materialwirkung einer Attrappe.'};
const shadowForm={id:'transformation-optical-camouflage',matches:r=>r.kind==='fusion'&&r.mechanics.some(m=>m.family==='transformation'&&m.definition==='shadow')&&hasLesson(r,'OPT-013')&&hasLesson(r,'VIT-007'),discipline:'OPT',anchor:'OPT7',lessons:['ARC-013','OPT-013','VIT-007','VIT-011'],goal:'Lichtwege, Bild und Schatten als Grundlagen der Sichtbarkeit und Tarnung untersuchen; optische Tarnung von der biologischen Gestalt und den vorhandenen Gestaltregeln unterscheiden.',limit:'Keine neue Unsichtbarkeit, Tieranatomie, Verwandlungs- oder Bewegungsregel.'};
const boostEffect=(r,e)=>r.kind==='fusion'&&r.mechanics.some(m=>m.family==='strengthening'&&m.definition===e);
const strengthBoost={id:'strengthening-material-muscle',matches:r=>boostEffect(r,'STR')&&hasLesson(r,'MAT-005')&&hasLesson(r,'VIT-011'),discipline:'MAT',anchor:'MAT6',lessons:['ARC-013','MAT-005','VIT-011'],goal:'Materialbindung, Härte und Rissbefund als Belastungsmodell untersuchen; davon getrennt Stofftransport und Zellatmung als Voraussetzungen der Muskelarbeit betrachten.',limit:'Härte ist nicht Muskelkraft. Kein neues Kraftmaß, keine zusätzliche Rüstung oder Heilung und keine Änderung des nativen Stärke-Bonus.'};
const agilityBoost={id:'strengthening-directed-motion',matches:r=>boostEffect(r,'GES')&&hasLesson(r,'MEC-008')&&hasLesson(r,'VIT-011'),discipline:'MEC',anchor:'MEC10',lessons:['ARC-013','MEC-008','THE-007','VIT-011'],goal:'Gerichtete Drift, Driftänderung, Trägheit, Impuls und Wechselwirkung am Mechanica-Modell unterscheiden; Richtungsänderung nicht mit hoher Geschwindigkeit gleichsetzen.',limit:'Ein idealisiertes Bewegungsmodell, keine Gleichsetzung von Geschicklichkeit und Geschwindigkeit und keine neuen Bewegungs- oder Ausweichwerte.'};
const classicEffect=(r,el,condition,roles)=>r.kind==='classic'&&roles.every(x=>r.roles.includes(x))&&r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.el===el&&m.definition.cond===condition);
const soulFrost={id:'classic-thermal-frost-component',matches:r=>classicEffect(r,'frost','feared',['frost','schatten'])&&hasLesson(r,'THE-010'),discipline:'THE',anchor:'THE4',lessons:['ARC-012','THE-002','THE-010'],goal:'Temperatur, Frost und Aggregatzustand unterscheiden; Wärmeaufnahme kann je nach Randbedingungen Temperatur oder Phase verändern. Fehlerdiagnose ersetzt eine nicht belegte gerichtete Abkühlungskette auf gleicher Stufe.',limit:'Nur thermische Grundlagen des Frostanteils; keine naturwissenschaftliche Deutung von Seelen, Furcht oder Nekromantie, keine neue Schadenswirkung.'};
const holyFire={id:'classic-optical-thermal-fire-component',matches:r=>classicEffect(r,'licht','burning',['licht','feuer'])&&hasLesson(r,'THE-008')&&hasLesson(r,'OPT-002'),discipline:'THE',anchor:'THE2',lessons:['ARC-012','OPT-002','THE-008'],goal:'Lichtwege, Reflexion und Brechung getrennt von Wärmeübertragung und Zustandsänderung am Beispiel einer Flamme betrachten; Wärmezufuhr muss nicht zwingend die Temperatur erhöhen.',limit:'Optische und thermische Grundlagen der vorhandenen Elementkombination, keine naturwissenschaftliche Erklärung heiliger Magie oder neue Brandwirkung.'};
const voidLightning={id:'classic-electrical-field-component',matches:r=>classicEffect(r,'leere','stunned',['leere','blitz'])&&hasLesson(r,'ELE-010')&&hasLesson(r,'ELE-011'),discipline:'ELE',anchor:'ELE9',lessons:['ARC-012','ARC-015','ELE-010','ELE-011'],goal:'Quellladung, Feldwirkung, Prüfladung, Ladungsspeicherung und RC-Abklingen am Electrica-Modell unterscheiden; die Feldwirkung hängt von der Prüfladung ab.',limit:'Elektrische Grundlagen des Blitzanteils; keine Identifikation von Leere mit einem elektrischen Feld, keine Erklärung der nativen Betäubung und keine veränderten Kampfwerte.'};
const signalNetwork={chain:['ARC2','ARC3','ARC4','ARC5','ARC6'],branch:'OPT5'};
const dampedResponse={aspects:['ARC7','ARC8','ARC6']};
// Shared optical curriculum shapes, selected by native effect and lesson
// evidence above; each theme retains its own mechanism-specific boundaries.
const opticalNetwork={chain:['OPT1','OPT2','OPT3','OPT4'],branch:'OPT8'};
const opticalImageSpecs={'0:2':{chain:['OPT4','OPT5','OPT6','OPT7']},'4:3':{chain:['OPT3','OPT4','OPT5','OPT6','OPT7']},'1:3':opticalNetwork,'2:3':{chain:['OPT5','OPT6','OPT7']}};
const opticalVeilSpecs={'2:2':{chain:['OPT6','OPT7','OPT8']},'5:3':{chain:['OPT4','OPT5','OPT6','OPT7','OPT8']},'1:3':opticalNetwork,'4:3':{chain:['OPT4','OPT5','OPT6','OPT7','OPT8']}};
const opticalShadowSpecs={'0:2':{chain:['OPT5','OPT6','OPT7','OPT8']},'5:3':opticalVeilSpecs['5:3'],'1:3':opticalNetwork,'4:3':opticalVeilSpecs['4:3']};
const specificShapes=new Map([
 [strengthBoost,{'0:2':{chain:['MAT4','MAT5','MAT6','MAT7']},'4:3':{chain:['MAT3','MAT4','MAT5','MAT6','MAT7']},'1:3':{chain:['MAT5','MAT6','MAT7','MAT8'],branch:'ALC1'},'2:3':{chain:['VIT5','VIT6','VIT7']}}],
 [agilityBoost,{'2:2':{chain:['MEC3','MEC10','MEC9']},'4:3':{chain:['MEC1','MEC11','MEC10','MEC9','MEC12']},'1:3':motionSpecs['1:3'],'0:3':{chain:['MEC1','MEC11','MEC10','MEC9','MEC12']}}],
 [soulFrost,{'0:2':{chain:['THE3','THE4','THE5','THE6']},'1:3':{chain:['THE2','THE5','THE6','THE7'],branch:'THE3'},'2:3':{chain:['THE3','THE4','THE5']}}],
 [holyFire,{'2:2':{chain:['OPT1','OPT2','OPT3']},'6:3':{chain:['THE1','THE2','THE3']},'1:3':opticalNetwork,'0:3':{chain:['THE1','THE2','THE5','THE6','THE7']}}],
 [voidLightning,{'0:2':electricalSpecs['0:2'],'6:3':electricalSpecs['6:3'],'1:3':electricalSpecs['1:3'],'2:3':electricalSpecs['2:3']}],
 [luminousEye,opticalImageSpecs],
 [veiledEye,opticalVeilSpecs],
 [decoyBlade,{...opticalShadowSpecs,'4:3':{chain:['MAT3','MAT4','MAT5','MAT6','MAT7']}}],
 [shadowForm,opticalShadowSpecs],
 [microFusion,opticalImageSpecs],
 [hexSensorFusion,{'2:2':{chain:['ELE1','ELE9','MEC3']},'6:3':{chain:['ELE1','ELE9','MEC3']},'1:3':{chain:['ELE10','ELE1','ELE9','MEC3'],branch:'ELE11'},'5:3':{chain:['ELE4','ELE11','ELE3','ELE2','ELE1']}}],
 [illusionFusion,opticalVeilSpecs],
 [veilFusion,{...opticalShadowSpecs,'5:3':opticalImageSpecs['4:3'],'4:3':opticalImageSpecs['4:3']}],
 [spectrumFusion,{'0:2':{chain:['OPT2','OPT3','OPT4','OPT5']},'6:3':{chain:['OPT3','OPT4','OPT5']},'1:3':signalNetwork,'5:3':{chain:['OPT2','OPT3','OPT4','OPT5','OPT6']}}],
 [outlineFusion,{'2:2':{chain:['ARC4','ARC5','ARC6']},'3:3':dampedResponse,'1:3':signalNetwork,'5:3':{chain:['ARC2','ARC3','ARC4','ARC5','ARC6']}}],
 [structureFusion,{'2:2':{chain:['MAT5','MAT6','MAT7']},'5:3':{chain:['MAT3','MAT4','MAT5','MAT6','MAT7']},'1:3':{chain:['MAT5','MAT6','MAT7','MAT8'],branch:'ALC1'},'4:3':{chain:['MAT3','MAT4','MAT5','MAT6','MAT7']}}],
 [wardRecognition,{'0:1':{chain:['ARC10','ARC9','ARC12']},'8:2':{aspects:['ARC10','ARC11','ARC12']},'5:2':{chain:['ARC1','ARC10','ARC9','ARC12']}}],
 [warningRecognition,{'2:2':{chain:['ARC10','ARC9','ARC12']},'8:3':{aspects:['ARC10','ARC11','ARC12']},'1:3':{chain:['ARC4','ARC5','ARC6','ARC10','ARC9'],branch:'ARC12'},'5:3':{chain:['ARC5','ARC6','ARC10','ARC9','ARC12']}}],
 [trackingRecognition,{'0:2':{chain:['ARC1','ARC10','ARC9','ARC12']},'8:3':{aspects:['ARC9','ARC11','ARC12']},'1:3':{chain:['ARC4','ARC5','ARC6','ARC10','ARC12'],branch:'ARC9'},'5:3':{chain:['ARC5','ARC6','ARC10','ARC9','ARC12']}}],

 [spectrumAnalysis,{'0:1':{chain:['OPT3','OPT4','OPT5']},'5:2':{chain:['OPT2','OPT3','OPT4','OPT5']},'2:2':{chain:['ARC5','OPT5','OPT6']}}],
 [fieldSensor,{'2:2':{chain:['ELE1','ELE9','MEC3']},'6:3':{chain:['ELE1','ELE9','MEC3']},'1:3':signalNetwork,'3:3':dampedResponse}],
 [tracking,{'0:2':{chain:['OPT4','OPT5','OPT6','OPT7']},'3:3':dampedResponse,'1:3':signalNetwork,'5:3':{chain:['OPT3','OPT4','OPT5','OPT6','OPT7']}}],
 [observation,{'0:1':{chain:['OPT5','OPT6','OPT7']},'0:2':{chain:['OPT4','OPT5','OPT6','OPT7']},'2:2':{chain:['OPT5','OPT6','OPT7']},'2:3':{chain:['OPT5','OPT6','OPT7']},'1:3':{chain:['OPT1','OPT2','OPT3','OPT4'],branch:'OPT8'},'5:2':{chain:['OPT4','OPT5','OPT6','OPT7']},'5:3':{chain:['OPT3','OPT4','OPT5','OPT6','OPT7']}}],
 [opticalIllusion,{'2:1':{chain:['OPT6','OPT7','OPT8']},'0:2':{chain:['OPT4','OPT5','OPT6','OPT7']},'5:2':{chain:['OPT5','OPT6','OPT7','OPT8']}}],
 [thermalMatter,{ '2:2':{chain:['THE2','MAT1','THE5']},'6:3':{chain:['THE1','THE2','THE5']},'1:3':{chain:['THE2','MAT1','THE5','THE6'],branch:'THE3'},'0:3':{chain:['THE1','THE2','MAT1','THE5','THE6']} }],
 [concentration,{ '0:1':{chain:['ALC2','ALC3','ALC4']},'2:2':{chain:['THE7','THE8','THE6']},'5:2':{chain:['ALC1','ALC2','ALC3','ALC4']} }],
 [plantTransport,{ '0:2':{chain:['VIT2','VIT3','VIT4','VIT5']},'2:3':{chain:['VIT2','VIT3','VIT4']},'1:3':{chain:['VIT2','VIT3','VIT4','VIT5'],branch:'VIT6'},'5:3':{chain:['VIT1','VIT2','VIT3','VIT4','VIT5']},'2:1':{chain:['VIT2','VIT3','VIT4']},'5:2':{chain:['VIT2','VIT3','VIT4','VIT5']} }],
 [materialShield,{ '2:1':{chain:['MAT5','MAT6','MAT7']},'0:2':{chain:['MAT4','MAT5','MAT6','MAT7']},'5:2':{chain:['MAT4','MAT5','MAT6','MAT7']} }]
]);
const rules=[motion,airflow,electrical,thermalMatter,concentration,materialShield,plantTransport,soulFrost,holyFire,voidLightning,strengthBoost,agilityBoost,wardRecognition,warningRecognition,trackingRecognition,spectrumFusion,outlineFusion,structureFusion,illusionFusion,veilFusion,microFusion,hexSensorFusion,luminousEye,veiledEye,decoyBlade,shadowForm,spectrumAnalysis,fieldSensor,tracking,observation,opticalIllusion,
 {id:'thermal-heat',matches:r=>r.mechanics.some(m=>m.family.startsWith('legacy:dmg:Hervorrufung:feuer:')&&(r.kind==='core'||r.kind==='classic'&&r.roles.includes('feuer')&&r.roles.includes('wind')&&m.definition?.cond==='burning')),discipline:'THE',anchor:'THE1',lessons:['THE-001','THE-007','THE-008'],goal:'Feuer, Wärmeübertragung, Temperatur und mögliche Zustandsänderung unterscheiden.',limit:'Thermica-Grundlagen; keine zusätzliche Brand-, Schmelz- oder Explosionswirkung.'},
 {id:'thermal-phase-cycle',matches:r=>r.kind==='classic'&&r.roles.includes('feuer')&&r.roles.includes('frost')&&r.mechanics.some(m=>m.definition?.cond==='blinded'),discipline:'THE',anchor:'THE7',lessons:['THE-009','THE-010','THE-002'],goal:'Verdampfung und Kondensation als Zustandswechsel und Stoffkreislauf verstehen.',limit:'Thermisches Grundlagenmodell; weder Druck- noch Blindheitswert aus dem Nexus ableiten.'},
 {id:'mechanics-force',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.kraft&&(m.definition.push||m.definition.pull)),discipline:'MEC',anchor:'MEC3',lessons:['MEC-002','MEC-004','MEC-009'],goal:'Kraft, Hebelarm und Arbeit als mechanische Grundlagen einer Kraftübertragung unterscheiden.',limit:'Keine Impuls-, Bewegungsdistanz- oder Stoßschadensregel; Impuls und Rückstoß benötigen eigene belegte Aspekte.'},
 {id:'mechanics-load',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.kraft&&(m.definition.heavy||m.definition.k==='levit')),discipline:'MEC',anchor:'MEC2',lessons:['MEC-005','MEC-007','MEC-013'],goal:'Gewichtskraft, Stützkraft und gerichtete Kräftebilanz desselben Körpers unterscheiden; Nullbilanz bedeutet konstante Drift, nicht automatisch Ruhe.',limit:'Idealisierte Last- und Fallmodelle: keine Simulation des Hebezaubers, keine neue Fall-, Gewichts-, Schadens- oder Verlangsamungsregel.'}
];
function matched(row){return rules.find(r=>r.matches(row))??null;}
function proposals(row,task,position){
 const rule=matched(row);if(!rule)return [];
 const lessonIds=rule.lessons.filter(id=>[...row.directLessons,...row.proposedLessons].some(l=>l.id===id));if(!lessonIds.length)return [];
 const type=C.types.indexOf(task.type);
 // There is no approved causal cooling chain. Keep the original tier but
 // replace that single position with the already-authorized fault diagnosis.
 if(rule===soulFrost&&type===6&&task.tier===3)return [{position,spec:{type:5,tier:3,chain:['THE3','THE4','THE5','THE6','THE7']},lessonIds,learningGoal:rule.goal,limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}];
 // Phase-change branches are the two distinct possible thermal outcomes,
 // not an invented path from vapor back to combustion.
 if(rule.id==='thermal-phase-cycle'&&type===1&&task.tier===3)return [{position,spec:{type,tier:3,chain:['THE2','THE5','THE6','THE7'],branch:'THE3'},lessonIds,learningGoal:rule.goal+' Wärmeübertragung kann je nach Randbedingungen Temperatur oder Aggregatzustand ändern.',limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}];
 if(rule===motion||rule===airflow||rule===electrical||rule.id==='mechanics-load'||specificShapes.has(rule)){
  const shapes=specificShapes.get(rule)??(rule===electrical?electricalSpecs:rule===motion||rule===airflow?motionSpecs:loadSpecs);
  let shape=shapes[type+':'+task.tier];
  // The actual heavy effect examines the local field first; the levitation
  // effect examines the external supporting force first.
  if(rule.id==='mechanics-load'&&type===0&&row.mechanics.some(m=>m.definition?.heavy))shape={chain:['MEC2','MEC14','MEC16','MEC10']};
  if(shape)return [{position,spec:{type,tier:task.tier,...structuredClone(shape)},lessonIds,learningGoal:rule.goal,limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}];
 }
 return candidates(type,task.tier).filter(spec=>{
  const ids=allAspects(spec);return ids.includes(rule.anchor)&&ids.every(id=>byAspect.get(id)?.discipline===rule.discipline);
 }).slice(0,32).map(spec=>({position,spec,lessonIds,learningGoal:rule.goal,limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}));
}
module.exports=Object.freeze({matched,proposals});
