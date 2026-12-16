'use strict';
// Decision 46: delegated game-design assignments, not evidence of runtime access.
// One row per approved task ID, in the canonical catalogue order. The focus is
// a design learning goal, not an implemented solver or a mandatory spell unlock.
const blocks={
 ARC:[
 ['Wellenlänge, Frequenz und Schwingung', 'G-034'],
 ['Amplitude und Wellenenergie','G-034'],
 ['Elementbeziehungen und unterschiedliche Wirkprinzipien',''],
 ['Phasenverschiebung zweier Wellen',''],
 ['Konstruktive Interferenz und Verstärkung','pair:015:G-034'],
 ['Destruktive Interferenz und Auslöschung','pair:G-034:arkanschild'],
 ['Spektrale Unterscheidung von Signalen','ERK-01,ERK-02'],
 ['Resonanz und ätherische Harmonie','pair:ERK-01:ERK-03'],
 ['Stabilität und Grenzen optischer Täuschung','trugbild,001,007'],
 ['Bewusstsein und Trennung von Körper und Projektion','011'],
 ['Symbol, Auslöser und Berechtigung einer Rune','002,009,runenwall'],
 ['Elementkombination und Wechselwirkung','dampfstoss,feuersturm'],
 ['Funktionale Kombination von zwei Wirkprinzipien','pair:heiligeslicht:umlenkfeld,pair:arkanschild:runenwall'],
 ['Störung und Unterbrechung magischer Wirkungen','pair:004:ERK-02,004'],
 ['Räumliche Begrenzung und Unterdrückung von Magie','004'],
 ['Meisterprüfung: Sphärische Verbindung und Kostenoptimierung',''],
 ['Meisterprüfung: Brillanz und begrenzte Durchdringung',''],
 ['Meisterprüfung: Cataclym und Überschussschaden','']
 ],
 MEC:[
 ['Drehmoment und Gleichgewicht einer Waage',''],
 ['Hebelgesetz, Kraft und Hebelarm','kraftstoss,006'],
 ['Reibung, Bewegung und mechanische Arbeit',''],
 ['Flaschenzug, Last und Weg','006,kraftzug'],
 ['Last, Gewichtskraft und Tragfähigkeit','006,schwebefeld'],
 ['Zahnradübersetzung und Drehzahl','pair:006:016'],
 ['Freier Fall und Schwerebeschleunigung','schwerefeld'],
 ['Geschossbahn und Richtungsänderung','umlenkfeld'],
 ['Impulsübertragung und Rückstoß','kraftstoss,005'],
 ['Statische Lastverteilung und Stabilität','pair:arkanschild:runenwall'],
 ['Energieübertragung in mechanischen Ketten',''],
 ['Kraft, Reichweite und Präzision der Ätherischen Hand','006'],
 ['Kräftefelder und Überlagerung','pair:schwerefeld:umlenkfeld'],
 ['Maschinenelemente und Funktion einer Baugruppe','pair:006:016'],
 ['Meisterprojekt: effiziente und sichere Mechanik','']
 ],
 ELE:[
 ['Quelle, Potentialdifferenz und geschlossener Stromkreis',''],
 ['Spannung, Stromstärke und Widerstand',''],
 ['Ohmsches Modell und Gültigkeitsgrenzen',''],
 ['Strommessung und Ladungstransport',''],
 ['Reihenschaltung: gleicher Strom und Teilspannungen',''],
 ['Parallelschaltung: gleiche Spannung und Teilströme',''],
 ['Elektrische Leistung und Energieversorgung','pair:016:hexblitz:ALT-047'],
 ['Kurzschluss und Überlast im idealisierten Modell',''],
 ['Fehlerdiagnose durch unterscheidende Messungen','pair:016:hexblitz:ALT-047'],
 ['Feldlinien und Wirkung eines elektrischen Feldes','hexblitz'],
 ['Ladungsspeicherung und Entladung',''],
 ['Magnetische Polarität und Materialeigenschaften','pair:hexblitz:kraftzug'],
 ['Induktion und Änderung des magnetischen Flusses',''],
 ['Transformator und Spannungsübersetzung',''],
 ['Abschirmung und Feldgrenzen','pair:arkanschild:funkenkugel'],
 ['Meisterprojekt: Hextech-Energieversorgung und Fehlersicherheit','pair:016:hexblitz:ALT-047']
 ],
 OPT:[
 ['Reflexionsgesetz und Spiegelstellung','pair:heiligeslicht:umlenkfeld'],
 ['Lichtweg und Sichtbarkeit','008,pair:heiligeslicht:umlenkfeld'],
 ['Schattenbildung und mehrere Lichtquellen','trugbild,007'],
 ['Brechung beim Medienwechsel','pair:heiligeslicht:umlenkfeld'],
 ['Lichtfarbe und Spektrum',''],
 ['Dispersion und Prisma','pair:heiligeslicht:umlenkfeld'],
 ['Bündelung und Brennpunkt','pair:heiligeslicht:umlenkfeld,pair:008:heiligeslicht'],
 ['Vergrößerung und Bildentstehung',''],
 ['Fernsicht und Grenzen der Auflösung','008'],
 ['Strahlteilung und Energieerhaltung','pair:heiligeslicht:umlenkfeld'],
 ['Totalreflexion und Lichtführung','pair:heiligeslicht:umlenkfeld'],
 ['Interferenz von Lichtwellen',''],
 ['Illusionsschleier und Wahrnehmung','001,007'],
 ['Meisterprojekt: mehrstufige Lichtführung','pair:heiligeslicht:umlenkfeld']
 ],
 ALC:[
 ['Teilchenmodell und Stoffeigenschaften',''],
 ['Gemische und Trennverfahren',''],
 ['Massenerhaltung im geschlossenen System',''],
 ['Löslichkeit und Lösungsmittel',''],
 ['Stöchiometrische Bilanz',''],
 ['Stoffmengenkonzentration und Verdünnung',''],
 ['Kristallbildung aus einer Lösung','pair:016:steinhaut'],
 ['Verdampfung und Kondensation',''],
 ['Ionen und Ladungsausgleich',''],
 ['Oxidation und Reduktion',''],
 ['Galvanisches Prinzip und Materialrekonstruktion als Magieanwendung','pair:016:hexblitz:ALT-043'],
 ['Elektrolyse als erzwungene Redoxreaktion',''],
 ['Korrosion, Materialverlust und Schutz','pair:giftklinge:leichenexplosion'],
 ['Katalyse und Aktivierungsenergie',''],
 ['Reaktionsketten und Stoffbilanz',''],
 ['Reinheit und analytische Trennung','ERK-01'],
 ['Meisterprojekt: Stoffumwandlung und Erhaltungsgrößen','015,016'],
 ['Meisterprojekt: alchemistische Prozesskontrolle','']
 ],
 THE:[
 ['Unterschied zwischen Temperatur und Wärmeübertragung',''],
 ['Schmelzen und Phasenwechsel','frostsplitter'],
 ['Thermisches Gleichgewicht',''],
 ['Wärmeverluste und Isolierung',''],
 ['Thermische Ausdehnung von Festkörpern',''],
 ['Wärmeleitung und Materialabhängigkeit',''],
 ['Konvektion und Auftrieb','sturmruf'],
 ['Wärmestrahlung und Energieaufnahme','feuerball'],
 ['Verdampfung, Kondensation und Druck','dampfstoss'],
 ['Gegensätzliche Temperaturwirkungen und Phasenwechsel','funke,frostsplitter,dampfstoss'],
 ['Wärmetransport im gekoppelten System',''],
 ['Meisterprojekt: Wärmebilanz und Wirkungsgrad','']
 ],
 MAT:[
 ['Masse, Volumen und Dichte',''],
 ['Kristallgitter und Struktur','pair:016:steinhaut'],
 ['Härte, Zähigkeit und Sprödigkeit','steinhaut'],
 ['Materialbindung und strukturelle Integrität','016'],
 ['Spannung, Dehnung und Belastungsgrenzen',''],
 ['Sprödbruch und Kerbwirkung','pair:015:ERK-01:ALT-066'],
 ['Legierungen und Werkstoffeigenschaften','pair:016:funke'],
 ['Risse und strukturelle Schwachstellen','pair:015:ERK-01:ALT-066'],
 ['Reparatur, Materialersatz und Erhalt der Objektidentität','016'],
 ['Zerfall, Materialgrenzen und Energieeintrag','015'],
 ['Wärmebehandlung und Eigenschaftsänderung','pair:016:funke'],
 ['Verbundwerkstoff und Hextech-Instandsetzung','pair:016:hexblitz:ALT-047'],
 ['Kristallstruktur und Rekonstruktion','pair:016:steinhaut'],
 ['Meisterprojekt: Werkstoffauswahl, Prüfung und Reparatur','016,pair:006:016']
 ],
 VIT:[
 ['Pflanzenwirkstoffe und Heilpflanzenbestimmung',''],
 ['Licht und Lebensprozesse','heiligeslicht,019'],
 ['Wasseraufnahme und Wurzelfunktion','dornen'],
 ['Wachstumsbedingungen im Gewächshaus',''],
 ['Stoffkreisläufe und Ökosysteme',''],
 ['Diffusion, Osmose und Stofftransport',''],
 ['Zellstruktur und Abgrenzung lebender Materie',''],
 ['Atmung und Energieversorgung',''],
 ['Homöostase und Erholung','natur_heilung'],
 ['Signalübertragung in Nervenzellen',''],
 ['Muskelarbeit und Kraftentwicklung','012'],
 ['Neuronale Signale und Grenzen magischer Beeinflussung','018'],
 ['Pflanzengemeinschaften und Wechselwirkungen',''],
 ['Anpassung an Umweltstress','pair:019:natur_heilung'],
 ['Meisterprojekt: Pflanzenkultur und nachhaltige Ernte',''],
 ['Meisterprojekt: Vitalität, Heilung und Belastungsgrenzen','019']
 ]
};
const mentors={
 hervor:'npc_magistra-ilvane-sorrel',bann:'npc_magister-corvin-hale',illu:'npc_meisterin-liora-vane',
 verz:'npc_meisterin-liora-vane',nekro:'npc_magister-varek-dunmoor',beschw:'npc_magister-varek-dunmoor',
 erk:'npc_meisterin-liora-vane',verw:'npc_magister-corvin-hale',licht:'npc_alt-druide-hesper-moos',
 runen:'npc_magister-corvin-hale',hex:'npc_magistra-ilvane-sorrel',blut:'npc_magister-varek-dunmoor',
 dunkel:'npc_magister-varek-dunmoor',voodoo:'npc_alt-druide-hesper-moos',scham:'npc_alt-druide-hesper-moos',
 druide:'npc_alt-druide-hesper-moos',eldritch:'npc_magister-varek-dunmoor',chrono:'npc_hueterin-der-uhr',
 kraft:'npc_mutter-wispel'
};
const disciplines={
 Arcana:['npc_magister-corvin-hale','npc_meisterin-liora-vane'],
 Mechanica:['npc_mutter-wispel','npc_magister-corvin-hale'],
 Electrica:['npc_magistra-ilvane-sorrel','npc_magister-corvin-hale'],
 Optica:['npc_meisterin-liora-vane','npc_magistra-ilvane-sorrel'],
 Alchemica:['npc_magister-corvin-hale','npc_alt-druide-hesper-moos'],
 Thermica:['npc_magistra-ilvane-sorrel','npc_magister-corvin-hale'],
 Materia:['npc_magister-corvin-hale','npc_mutter-wispel'],
 Vitalis:['npc_alt-druide-hesper-moos','npc_magister-varek-dunmoor']
};
// For mixed schools use the dominant spell function when explicitly known,
// otherwise the first recipe core is lead; all remaining schools are secondary.
// Never replace a source-bound school. Only choose from source recipe choices.
const functionalLead={
 '003':'nekro','leichenexplosion':'nekro','G-023':'druide','G-026':'beschw',
 'V-027':'nekro','pair:ERK-02:G-034':'erk','pair:009:heiligeslicht':'licht',
 'pair:004:ERK-01':'bann','pair:004:ERK-02':'bann','pair:004:heiligeslicht':'bann',
 'pair:011:schwebefeld':'eldritch','pair:011:umlenkfeld':'eldritch',
 'pair:hexblitz:kraftzug':'hex','pair:heiligeslicht:umlenkfeld':'licht',
 'pair:015:ERK-01:ALT-066':'erk','pair:004:ERK-01:ALT-071':'erk',
 'pair:016:hexblitz:ALT-047':'hex','pair:016:hexblitz:ALT-043':'verw',
 'pair:008:heiligeslicht':'erk','pair:008:trugbild':'erk',
 'pair:009:todesgriff':'nekro','pair:feuerball:leichenexplosion':'nekro','pair:giftklinge:leichenexplosion':'nekro'
};
module.exports={blocks,mentors,disciplines,functionalLead,directorId:'npc_magistra-ilvane-sorrel'};
