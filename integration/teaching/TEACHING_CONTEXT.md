# Globale Lehrmeister-KI – Quellenbasierte Freitextfragen

Status: gemeinsamer Kern und erster nativer Liber-Disciplinae-Adapter, Draft; keine Veröffentlichung oder Abnahme. Qualitäts-Gate #207.

## Verbindliche Designentscheidung (17.12.2026)
Alle Ausbildungen verwenden denselben zentralen Unterrichtskontext. Freitextfragen zu Lehren werden nicht als Spielaktion behandelt. Der DM erklärt als jeweiliger Lehrmeister, auf Grundlage geprüfter Unterrichtsabschnitte, frei und bei Bedarf ausführlich. Das ersetzt keine fachliche Prüfung der Antworten.

Ein Katalog enthält Kurs, Lektion, freigegebene verwandte Lektionen, Quellenregister und eigenständig formulierte Belegabschnitte. Jeder Beleg führt Quellen-ID, genaue Seite/Abschnitt, Ausgabe oder stabile URL, Version, Prüfdatum, Freigabestatus und Wissensdomäne. Literaturhinweise oder Links allein sind keine überprüften Belege; unveröffentlichte Entwürfe dürfen nicht als geprüft markiert werden. Keine vollständigen urheberrechtlich geschützten Bücher in Prompts. Die Bücherbox hinter dem Reddit-Link bleibt ungeprüft.

Domänen: real (fachlich belegtes Wissen), historical (historische Praxis, nicht automatisch heute geeignet), canon (freigegebene Valcrest-Theorie/Regeln). Quellenregister und sichtbare Belegliste stammen aus dem Host; Modell darf keine Quelle hinzufügen. Modellantworten können trotz Beleg-ID fachlich falsch sein; stichprobenartige und sicherheitskritische fachliche Abnahme sowie ehrliche Grenzen bleiben nötig.

## Gemeinsame Schnittstelle
`teacher-context.mjs`: `buildTeachingPacket`, `teachingPrompt`, `createTeachingSession`.
- Host liefert Kurs-/Lektions-ID, erlaubte Lektions-IDs, Run, Slot, Revision und transienten Sitzungsbezeichner. Nie aus Freitext oder Modellantwort ableiten.
- Nur freigegebene aktuelle und ausdrücklich verwandte zugängliche Lehren; maximal acht Belege/10.000 Zeichen Belegdaten. Deterministische lokale Relevanzwahl; keine Websuche, kein Modellzugriff auf private Speicher oder ungeprüfte Dateien.
- Fehlende Belege: keine KI-Anfrage. Strukturiertes Ergebnis mit bekannten Beleg-IDs; unbekannte Quellen und Wirkungsfelder abweisen. Veraltete oder geschlossene Sitzung verwirft verspätete Antwort.
- Keine EP, Lernfreischaltung, Quest, Zauberausführung, Items, Spielzeit, Discovery-Observation, Lernregister- oder Save-Mutation. Keine zweite Persistenz.

## Native Anbindung – erster Adapter implementiert
Bestandsprüfung main 5296d129a46ca6e0620e5a4140ba98f7232123dd: `sendFree()` in data/app/08-oberflaeche.js prüft derzeit zuerst Zaubernamen und ruft anschließend den normalen DM auf. `dm()` in data/app/02-speicher-dm.js verarbeitet Antworten durch native Transaktionen und `applyEffects`; deshalb darf eine reine Unterrichtsfrage diesen Wirkungspfad nicht durchlaufen. Eine Textfrage nach einem Zauber darf nicht versehentlich dessen Ausführung auslösen.

1. Gemeinsamer nativer Unterrichtsadapter: im aktiven Unterricht die Freitextfrage vor Spell-/Creative-/Story-/Discovery-Routing abfangen. Eindeutiger Frage-Modus im Unterricht und getrennte Aktion zum Ausführen einer Handlung. Außerhalb des Unterrichts gewöhnliche Story-Freitextfelder unverändert.
2. Bestehenden Providerzugang (`getSample`/DM-Konfiguration, Requestbudget, Fehlerbehandlung) wiederverwenden. Eigenes enges Antwortschema nur für Erklärung, niemals `applyEffects`. HTML sicher escapen, Quellen aus dem Host anzeigen; keine ungeprüften Links aus KI-Text.
3. Gesprächsverlauf nur transient und sitzungsgebunden. Der Kern hält maximal zwei gekürzte Frage-/Antwortpaare, nutzt vorherige Fragen als zusätzliche Relevanzsignale und behandelt frühere Antworten ausdrücklich nicht als Belege. Keine neue Save-Struktur. Beim Wechsel von Slot, Lektüre, Lehrmeister, Berechtigungen oder Revision wird der Verlauf verworfen; beim Schließen endet die Sitzung. Der UI-Adapter muss je Unterrichtssitzung eine Instanz erhalten.
4. Adapter je Ausbildung: Liber Naturalis / Liber Disciplinae, Liber Arkanum / Arcane Research, Spellcraft, kirchliche Lehren, Philosophie, Waffen/Handwerk und weitere native Lehrorte. Bestehende Zugangskontrollen verbindlich, kein Zugriff auf gesperrte Bücher, Rätsellösungen, geheime Story oder noch nicht freigegebene Zauberkataloge.
5. Native UI: freie Nachfrage, andere Erklärung, Vertiefung, Beispiel; Quellenliste mit Ausgabe/Seite/URL; deutlich getrennte Spielmechanik und echtes Wissen. Keine automatische Lernerfolgsmeldung.
6. Tests: echte Freitextfelder in Chromium/iPad-WebKit, gesperrte und nicht geprüfte Quellen, Folgefragen, Frage nach Zauber ohne Cast, Slotwechsel während Anfrage, Fehler/Offline, keine Spielzustandsänderung, Regression mit gewöhnlichen DM-Handlungen. Erst dann Freigabe nach #207.

## Lehrredaktion
Jede Lehreinheit erhält künftig überprüfte, eigenständig formulierte Belegabschnitte zusätzlich zum langen Lehrtext. Quellen müssen tatsächlich zugänglich sein und fachlich geprüft werden, bevor `status:approved` gesetzt wird. Die bisherigen Liber-Naturalis-Entwürfe sind keine freigegebenen Quellen. Testdaten dieses PR sind rein synthetisch und werden nicht ausgeliefert.

## Implementierungsstand
- Gemeinsamer Runtime-Kern liegt in data/teaching/ und wird mit dem bestehenden data-Verzeichnis veröffentlicht. Host und Freitextklassifikation sind im echten index.html registriert; SW enthält die vier Dateien.
- Liber Disciplinae hängt den Fragebereich nur an eine tatsächlich ausgewählte, zugängliche native Lektion. Drei Lektions-IDs WILD-L04/L05/L08 haben fünf redaktionell gegen die Originalseiten von CDC und NPS geprüfte Paraphrasen; noch kein externes Fachgutachten. Sonstige Lektionen liefern bei fehlenden Belegen eine feste Wissensgrenze ohne Provideraufruf. Keine pauschale Freigabe alter Entwurfstexte.
- Provideraufruf nutzt getSample und das vorhandene Requestbudget; Ausgabe wird als Text und Belegliste angezeigt, nicht als HTML oder Spielaktion. Maximal zwei kurze vorherige Frage-/Antwortpaare, acht sichtbare Gesprächsbeiträge.
- Der normale Freitext erkennt Zauber nur bei eindeutiger positiver Ausführungsformulierung und einem einzigen bekannten Zauber. Erwähnungen, Fragen, hypothetische/negative Formulierungen lösen keinen direkten Cast aus. Allgemeine NPC-Fragen außerhalb des Unterrichts bleiben Storyhandlungen; Fragen im Kampf verbrauchen keine kreative Aktion. Keine Änderung der expliziten Zauberbuchbuttons. Lehrfragen ohne aktiven Unterricht fordern zur Auswahl einer Lehre auf.
- Die UI für Forschungswerkstatt, Arcane Research/Spellcraft und weitere Ausbildungen ist noch anzubinden; der gemeinsame mount-Port steht bereit. Während einer laufenden Prüfung dürfen keine Solverlösungen oder versteckten Antworten abgerufen werden.
- Browserprüfung: echter gestagter Host, Chromium + iPad WebKit, native Lesson-Auswahl und Freitext-Routing; KI-Antworten sind Testdoubles. Keine Behauptung tatsächlicher Provider- oder Produktionsfreigabe.

## Zweiter nativer Adapter: Forschungswerkstatt
Nur die vom bestehenden Workshop-Host als verfügbar projizierten freien Studien ohne laufende Prüfung erhalten eine Frageoption vor dem Öffnen des Versuchs. Die Identität wird bei jeder Anfrage über die native Zeile und Revision erneut geprüft; keine Aufgabenparameter oder Solverwerte im Prompt. Beim Start einer Prüfung, Schließen oder Neuzeichnen wird die Frageinstanz beendet. Erstes Quellenpaket: MEC-001, OPT-001, ELE-006 mit vier eigenen Sachzusammenfassungen zu Drehmoment, Gleichgewicht, Reflexion und Knotenregel (NASA, DOE). Keine neuen Freischaltungen oder Änderung der Forschungskosten. Alle anderen Forschungsaufgaben melden fehlende Belege; Inhalte und weitere Lehrorte schrittweise ergänzen.


## 18.12.2026 – aktuelle Werkstatt und Kanon
Die Lehrmeister-Frage steht vor Versuchsbeginn auch an zugänglichen Discovery-Aufträgen zur Verfügung. Beim Wechsel in die ursprüngliche Vorlesung oder Prüfung endet die Frage-Sitzung. Der Pages-Stager erzeugt aus derselben exakt gepinnten Lehrquelle für alle 123 Forschungseinheiten einen Lesekatalog aus ausschließlich Theorie und Modellgrenze; keine Übungsparameter, Lösungen, Hilfen oder Spielstände. Der Status published-canon wird als veröffentlichter Valcrest-Lehrtext ohne externe Fachabnahme angezeigt. Bereits geprüfte reale Belege bleiben getrennt. Der echte jeweilige Lehrmeister wird aus der autorisierten Werkstatt-Zeile übernommen. Externe Fachbelege und fachliche Abnahme für die restlichen Lehren bleiben offene redaktionelle Arbeit; Test-Antworten sind keine echte Provider-Abnahme.


## Nächster geprüfter Belegumfang – Jäger und Paladin (18.12.2026)
Der vorhandene native Liber-Disciplinae-Katalog bietet 56 Einheiten: 10 Natur-/Wildnislehren, 16 kirchliche Grundwissen-Lehren, 18 philosophische Lesestudien und 12 praktische Übungen. Die acht kirchlichen Meisterschaftsentwürfe sind nicht zugänglich. Die Lehrtexte selbst sind weiterhin als Entwurf gekennzeichnet; die nachstehenden externen Sachabschnitte ändern diesen Status nicht.

Zusätzlich zu WILD-L04/L05/L08 enthält der gemeinsame Fragekatalog jetzt neun vorhandene, über die Original-ID abgeglichene Lehren (ohne neue Unterrichtsaufgabe oder Mechanik):
- Jäger/Waldläufer: WILD-L01 Spurenbefund (ICWDM), WILD-L02 Beobachtung von Tieren (NPS), WILD-L09 Wetterprognose/Unsicherheit (NWS).
- Paladin/kirchliches Grundwissen: CH-theology-1 physikalische Beobachtung von Licht (NASA, ausdrücklich keine theologische/magische Wirkaussage), CH-philosophy-2 Tapferkeit als historische ethische Position (Aristoteles).
- Paladin/Philosophie: PH-justice-1 Rawls, PH-courage-1 Aristoteles, PH-steadfastness-1 Epiktet, PH-wisdom-1 praktische Klugheit nach Aristoteles; der Bezug wurde mit den vorhandenen Philosophie-Literaturverweisen abgeglichen.

Stand: 12 von 56 nativen Einheiten mit 14 abgegrenzten Belegabschnitten und 10 Quellenregistern (6/10 Wildnis, 2/16 Kirche, 4/18 Philosophie, 0/12 praktische Prüfungen; externe Quellen sind redaktionell geprüft, kein Fachgutachten). Nur die neuen paraphrasierten Abschnitte stehen als Beleg bereit; kein Handlungsweg im Versuch, keine Lösung, keine Spielmechanik, keine freigegebene göttliche Kanonlehre. Die übrigen Einheiten bleiben fail-closed. Die neuen Browser-Checks testen alle neun realen nativen Auswahlen, unveränderte Spielstände, gesperrte Meisterschaft, fehlende Belege und unveränderte ursprüngliche Freitext-Routen. Provider-Antworten bleiben kontrollierte Testfixtures. Weitere Fachquellen, alle restlichen Lehren und die reale Provider-Qualität bleiben offen.
