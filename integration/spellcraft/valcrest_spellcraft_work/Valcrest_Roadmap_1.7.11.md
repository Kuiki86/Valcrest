# Chroniken von Valcrest · Offene Arbeiten ab Spellcraft 1.7.11

Stand 12. Dezember 2026 · Lokale Entwicklungsplanung · Die Reihenfolge ist ein Vorschlag. Die Wellen sind keine zugesagten Releases.

**Als Erstes die Ätherische Hand und die Verständlichkeit der fünf Forschungsaufgaben bearbeiten.** Die Hand liefert einen überschaubaren Testfall für Zustandswechsel und Abbruch. Die fünf Aufgaben zeigen, ob die grafischen Regeln auch für neue Spielende verständlich sind. Beide Arbeiten können unabhängig voneinander beginnen.

## Ausgangslage

| Bestand | Belegt | Noch offen |
|---|---|---|
| 126 registrierte Profile | 81 lokal nachgewiesen, davon 77 direkte Ausführungen, zwei vorbereitete Reaktionen und zwei Ritualstarts | 35 ältere Kerne und zehn ältere Elementarfusionen am Host prüfen. Bei den 81 Rangabdeckung und Folgewirkungen ergänzen. |
| 76 zusätzliche Vorschläge | Eigene Liste in registry.json | Zuordnung, Überschneidungen und Freigabestatus klären. Nicht zu den 126 addieren, um einen Fertigstellungsgrad zu berechnen. |
| 20 Ideen für Knappe, Paladin und Jäger | Vier Wiederverwendungen, vier Altentwürfe, zwei Variantenprüfungen, zehn Rezeptentwürfe | Mit Register und Vorschlägen abgleichen. Doppelungen kennzeichnen. |
| 123 genehmigte Forschungsaufgaben | Fünf in der aktuellen Arkanum-Folge spielbar | Für die übrigen 118 vorhandene Prototypen und Nachweise einzeln prüfen. Eine Katalogzeile belegt kein fertiges Spiel. |
| 126 visuelle Effektprofile | Semantische Beschreibung vorhanden | Darstellung im gemeinsamen Renderer und Sichtprüfung im Spiel |
| Regression 1.7.11 | 1.220 dokumentierte Testgruppen, 2.631 Manabeobachtungen ohne Abweichung | Aussage gilt für die getesteten Pfade. Aufrufe enthalten verschachtelte Aufrufe und sind keine Anzahl eigenständiger Zauber. |

## Welle 1 · Sofort lokal beginnen

| ID | Aufgabe | Abgeschlossen, wenn … |
|---|---|---|
| A1 | Ätherische Hand um Griff, Befreiung und Manipulation ergänzen | gültige und gesperrte Ziele, misslungene Befreiung, Freigabe, Bann und Ablauf getestet sind und kein verwaister Griff bleibt. |
| A2 | Konstruktzeit für Hand und Späherauge vereinheitlichen | Wechsel zwischen Kampf und Welt, Pause, Speichern und Laden weder Zeit doppelt zählen noch Effekte verlängern. |
| A3 | Wächterrune, Mine und Siegel an persistente Objekte binden | Auslösen, Entschärfen und Verbrauch zusammen gespeichert werden. Zwei gleichzeitige Auslöser dürfen nur eine Wirkung erzeugen. |
| A4 | Imperativen Impuls an zulässige Zugfenster binden | ungültige, verspätete und wiederholte Befehle keine zusätzliche Aktion erzeugen. Echte Hostfenster in Welle 5 bestätigen. |
| F1 | Erstkontakt mit Glocke, Mondlicht, Schlüssel, Tor und Waage prüfen | neue Spielende ohne externe Erklärung Ziel, erste Handlung und Rückmeldung benennen. Missverständnisse je Aufgabe protokollieren und nach einer Korrektur erneut prüfen. |
| F2 | Touch, Tastatur und Lesbarkeit absichern | alle fünf Aufgaben ohne Maus und Ton mit sichtbarem Fokus, reduzierter Bewegung und ohne abgeschnittene Hinweise lösbar sind. |

**Prüffragen für F1** · Warum passt dieser Ring? Zeigen die beiden blauen Punkte einen Wert oder zwei? Was markieren die goldenen Kerben? Was verrät ein dunkles Kristallauge? Warum sinkt diese Schale? Erst beobachten, dann Hinweise anbieten. Automatisierte Tests können diese Beobachtung nicht ersetzen.

## Welle 2 · Kampf und Folgen

- [ ] **B1 · Arkane Waffenschöpfung.** Die elf Formen auf Sonderaktionen, Spaltungsrune und reale Ausrüstungsfolgen prüfen. Für jede Form Standardaktion und Sonderaktion getrennt belegen. Bestehende Standardpfade wiederverwenden.
- [ ] **B2 · Infektion und Heilung.** Zeitpunkte, Ansteckung, Immunität, Heilung und Bann prüfen. Gift, Krankheit und Seuchenfluch getrennt behandeln. Nach Heilung darf kein alter Zeitgeber den Zustand erneut auslösen.
- [ ] **B3 · Tiersprache.** Weltzeit, eindeutige Tieridentität und freigegebene Wahrnehmungen über die bestehende Verhaltenslogik beziehen. Verdecktes Wissen darf weder im Dialog noch im Erzähler erscheinen.
- [ ] **B4 · Brennauge.** Lokale Rangpfade beibehalten. Sichtlinie, Material, Wärme, Siegel, tatsächlichen Strukturverlust und LP-Verlust mit Hostdaten abgleichen. Beschädigung allein öffnet kein Schloss. Licht und Feuer müssen im Weltzustand nachweisbar sein.
- [ ] **B5 · Leichenexplosion und Totenweihe.** Gemeinsame Leichenverwaltung bei konkurrierenden Aktionen und nach dem Laden prüfen. Ein geschützter oder bereits verbrauchter Körper darf keine zweite Wirkung liefern.

**Durchgängiger Test für den Combat Narrator** · Für A1 bis B5 und alle folgenden Fusionen die bestätigten Ereignisse in Ausführungsreihenfolge mit dem Endzustand vergleichen. Testbeispiel mit zehn Punkten Eingangsschaden, vier Punkten Absorption und drei verbleibenden LP. Der Erzähler meldet drei verlorene LP. Vollständige Abwehr ergibt null. Heilung höchstens bis zum Maximum zählen. Mehrfachtreffer, Reaktionen und Folgeeffekte einzeln zuordnen. Wiederholte Zustellung erzeugt keinen zweiten Eintrag.

## Welle 3 · Fusionen und globale Engines

| ID | Arbeit | Nachweis |
|---|---|---|
| C1 | 76 Vorschläge und KPJ-01 bis KPJ-20 nach Kernpaar, Variante, bestehender ID und Entscheidung abgleichen | Für jede Zeile eine eindeutige Zuordnung oder einen konkreten offenen Entscheidungsgrund festhalten. Bereits genehmigte Regeln direkt umsetzen. |
| C2 | Aura Engine und heilige Kampfmechaniken für Paladin und Knappe vervollständigen | Eintritt, Austritt, Überlagerung, Tod der Quelle, Bann, Heilung und Schaden in mehreren Runden testen. |
| C3 | Freigegebene Jäger-, Projektil- und Ausrüstungsfusionen anschließen | Zielwechsel, Reichweite, Sicht, Treffer, Abbruch und Verbrauch über bestehende Engines prüfen. |
| C4 | Modifier für Formen, Runen und Eigenschaften kombinieren | Kosten, Konzentration, Nullzone und Immunität mit und ohne Modifikatoren reproduzierbar prüfen. |
| C5 | Alte Profile und registrierte Pfade prüfen | Für jeden der 45 Altbestände Host-ID und Ausführungsnachweis dokumentieren. Bei den 81 lokal belegten Profilen fehlende Ränge, Reaktionsauslösung und Ritualabschluss gesondert untersuchen. |

**Entscheidungsliste** · Methan- und Korrosionsvarianten der Leichenexplosion bleiben Vorschauen. Vor Aktivierung Detailregeln für Auslösung, Wirkung und Dauer klären, bei Korrosion zusätzlich Haltbarkeit und Rüstungsklasse. Totenbann bleibt Kandidat. Eine Idee im Katalog begründet keine neue Kernfreigabe. Bereits genehmigte Mechaniken benötigen keine erneute Einzelabnahme.

## Welle 4 · Forschung und Arkanum

Nach F1 und F2 unabhängig vom Kampf fortsetzen. Die folgende Auswahl ist eine empfohlene Lernfolge.

1. **MEC-002 · Der Hebel des Titanen.** Nach der gleicharmigen Waage unterschiedliche Hebelarme einführen. Abstand zum Drehpunkt durch zählbare Abschnitte zeigen. Vorhersage, Versuch und Erklärung vergleichen.
2. **OPT-001 · Der Spiegel des Lichts.** Einen Lichtpfad durch Spiegel lenken. Jede sichtbare Linie muss Richtung, Hindernis oder Ziel erklären. Vorhandene Optik auf Wiederverwendung prüfen.
3. **ELE-004 · Der verborgene Ätherfluss.** Eine Vermutung durch gezielte Beobachtung prüfen. Nur eindeutig belegte Befunde als Lösung anerkennen.
4. **Alle acht Disziplinen.** Arcana 18, Alchemica 18, Electrica 16, Vitalis 16, Mechanica 15, Materia 14, Optica 14, Thermica 12. Vor Neuentwicklung je ID den Bestand in Werkstatt und Hextech prüfen.
5. **Arcane Nexus und Liber Arcanum.** Zugang, Fortschritt, Wiederholung, Speichern und Freischaltungen verbinden. Ein gelöstes Rätsel darf nach erneutem Laden keine zweite Belohnung erzeugen.

**Abschluss je Aufgabe** · Geprüfte Fachquelle, Grenzen des Modells, dokumentierte Spielrecherche, Übersetzung in Valcrests Begriffe, Figurendialog und verständliche Fehlerreaktion liegen vor. Jede Grafik unterstützt eine Handlung oder Entscheidung. Anzeige und Lösung nutzen dieselben Daten. Lösbarkeit unabhängig testen. Fachbegriffe und Formeln im freiwilligen Liber erklären. Erstkontakt gesondert dokumentieren.

## Welle 5 · Darstellung und Integration

- [ ] **D1 · Lokal vorbereiten.** Für jedes Effektprofil Ursprung, Verlauf, Treffer, Abbruch und Ende festlegen, soweit anwendbar. Mit Brennauge beginnen. Den gemeinsamen Renderer nutzen. Ein Profil zählt erst nach Sichtprüfung als dargestellter Effekt.
- [ ] **D2 · Lokal absichern.** Alte Spielstände, Migration, konkurrierende Änderungen, Wiederholung nach Verbindungsabbruch und Schutz privater Informationen testen. Zustand und Chronik müssen nach Laden und Wiederholung übereinstimmen.
- [ ] **D3 · Mit dem Hauptspiel abgleichen.** Aktuellen Stand mit Claude abstimmen. Erst nach ausdrücklicher GitHub-Freigabe in einem separaten Branch arbeiten. Hostadapter für Zeit, Identitäten, Inventar, Umwelt, Kampf und Erzähler prüfen. Keine automatische Freigabe für Merge oder Veröffentlichung.
- [ ] **D4 · Gesamtabnahme.** Vollständige Regression, Browser- und Touchtests, visuelle Prüfung, Spieltests und Balancing durchführen. Abweichungen zwischen lokalem Modell und Hauptspiel einzeln protokollieren.

## Fortschritt führen

Die begleitende CSV enthält die Einzelpositionen. Die Kennungen der Ideen und Vorschläge können dieselbe Spielmechanik beschreiben. Bei Überschneidungen auf die bestehende Ziel-ID verweisen. Die fünf Arkanum-Aufgaben sind als lokal spielbar gekennzeichnet. Bei allen anderen Forschungsaufgaben bleibt der Bestand zu prüfen.

Je Welle vor Änderungen die Basis testen, anschließend neue Grenzfälle und Gesamtregression ausführen. Entscheidungen, Testprotokoll, verbleibende Hostgrenzen, Roadmap und Prüfsummen aktualisieren. Lokaler Nachweis, Verständlichkeitstest und Live-Nachweis bleiben getrennt.

**Projektbelege** · START_COWORK.md, Entscheidungsprotokolle, Entwicklungsverträge und Roadmaps bis 1.7.11, ZAUBERKATALOG_AUDIT_1.7.11.csv, registry.json, KPJ-Fusionsroadmap 1.7.1a, KATALOG.md, FORSCHUNG.md und Valcrest_Gestaltungsregeln.md aus dem Paket 1.7.11.
