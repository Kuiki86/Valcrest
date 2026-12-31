# Valcrest · Entscheidungsprotokoll ab 1.7.12

> Neue Entscheidungen stehen ab Nummer 259 einzeln in `docs/entscheidungen/`. Hier bitte nichts mehr anhängen.

## 01/25 · Zauberdauer beim Wechsel zwischen Kampf und Spielwelt

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Für alle zeitlich begrenzten Zauber, die im Kampf und außerhalb wirken, bleibt der prozentuale Anteil der Restdauer beim Wechsel erhalten. Grundlage ist die jeweilige Gesamtdauer für Zauber, Rang und Modus. Nur die Anzeige rundet angebrochene Kampfrunden auf. Intern bleibt der genaue Restanteil erhalten. Der Wechsel selbst verbraucht keine Zeit und erneuert den Zauber nicht.

Prüfbeispiel für die Ätherische Hand I mit vier Runden oder fünf Spielminuten Gesamtdauer. Nach einer verbrauchten Runde bleiben 75 Prozent, also 3 Minuten und 45 Sekunden. Ein sofortiger Rückwechsel ergibt genau drei Runden. Auch bei mehrfachen Wechseln darf kein Zeitgewinn entstehen.

Der Beschluss gilt systemweit. Die vollständige Umsetzung und Prüfung aller betroffenen Zauber steht noch aus.

## 02/25 · Befreiung aus dem Griff der Ätherischen Hand

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Das festgehaltene Wesen setzt eine Aktion ein und legt über die globale Probenmechanik eine Stärkeprobe gegen den regulären Zauber-Schwierigkeitsgrad des wirkenden Magiers ab. Bei Erfolg endet der Griff. Bei Misserfolg bleibt der Griff bestehen und das Wesen erleidet 1W4−1 Schaden (0 bis 3). Für den Combat Narrator zählt der tatsächlich eingetretene LP-Verlust.

Die technische Umsetzung und die Prüfung des Schadens bei Misserfolg stehen noch aus.

## 03/25 · Handlungsfreiheit im Griff der Ätherischen Hand

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Der Griff verhindert die freiwillige Fortbewegung. Nah- und Fernkampfangriffe, Zauber mit Gesten, mentale Zauber und die Benutzung von Gegenständen bleiben möglich, soweit das Wesen die jeweilige Handlung ausführen kann. Der Griff selbst verursacht keine zusätzliche Erschwernis. Befreiungsversuche richten sich nach Entscheidung 02.

## 04/25 · Bann einer Wächterrune

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Beim Bann der Wächterrune erlischt die magische Bindung. Der verbundene Hextech-Gegenstand bleibt erhalten. Ist er unbeschädigt, kann er wieder ins Inventar aufgenommen werden. Der Bann selbst verursacht keinen Haltbarkeitsverlust.

## 05/25 · Imperativer Impuls und Ablauf des Befehls

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Das Ziel führt den Befehl bei der nächsten regulären Gelegenheit in seinem nächsten regulären Zug aus. Mit der Ausführung endet der Befehl. Bleibt er unausgeführt, verfällt er spätestens am Ende dieses Zuges, auch wenn das Ziel etwa wegen Betäubung nicht handeln konnte. Ein bloßer Rundenwechsel beendet den Befehl nicht. Der Zauber gewährt keine zusätzliche Aktion.

## 06/25 · Sonderattacken der Arkanen Waffenschöpfung

**Verbindlich beschlossen am 12.12.2026 · Variante D**

Jede waffenspezifische Sonderattacke kostet eine reguläre Aktion und kein zusätzliches Mana. Die Abklingzeit beträgt auf Meisterschaft IV zwei Runden und auf Meisterschaft V eine Runde. Auf Meisterschaft V teilen sich beide beschworenen Waffen den Aktionsvorrat. Die Manakosten der Beschwörung bleiben unverändert.

## 07/25 · Korrosion

**Verbindlich beschlossen am 12.12.2026 · Variante D mit einfacher Materialabhängigkeit**

Korrosion wirkt drei Runden. Je Stufe verliert der Gegenstand pro Runde 2 % seiner maximalen Haltbarkeit, aufgerundet auf ganze Punkte. Die Rüstungsklasse sinkt vorübergehend um einen Punkt je Stufe. Erneute Anwendung erhöht die Stufe bis höchstens V. Nach Ablauf entfällt der temporäre Abzug. Der Haltbarkeitsverlust bleibt bis zur Reparatur bestehen. Bei null Haltbarkeit bleibt der Gegenstand erhalten und ist unbrauchbar.

Die Materialabhängigkeit bleibt einfach. Material, Verzauberungen und Schutzzauber können die Wirkung abschwächen. Zauber, Alchemie, Gegnerfähigkeiten und Umwelt nutzen dafür dieselbe globale Ausrüstungs- und Statuslogik. Der Combat Narrator erhält den tatsächlichen Haltbarkeitsverlust.

Umsetzungsvorschlag für das Materialmerkmal sind zwei Kategorien (normal und korrosionsresistent). Konkrete Reduktionswerte sind noch nicht festgelegt.

## 08/25 · Behandlung negativer Zustände

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Vergiftungen werden grundsätzlich mit Gegengiften behandelt, Krankheiten mit Heilmitteln, Flüche mit Fluchbrechung und magische Infektionen mit Läuterung. Höhere Meisterschaften und spezialisierte Fusionen können mehrere Zustandsarten zugleich behandeln, sofern das jeweilige Wirkungsprofil dies vorsieht. Mächtige Flüche erfordern weiterhin eine entsprechende Fluchbrechung. Reine LP-Heilung entfernt keine negativen Zustände automatisch.

Eine gemeinsame Läuterung von Krankheit und Vergiftung ist ein Anwendungsbeispiel. Konkrete Rezepte und Meisterschaftsstufen legt dieser Beschluss nicht fest.

## 09/25 · Überlagerung von Auren

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Pro Ziel und Aurentyp wirkt ausschließlich die stärkste verfügbare Aura. Gleichartige Boni werden nicht addiert. Schwächere Quellen bleiben im Hintergrund aktiv. Sobald die stärkste Aura für das Ziel ausfällt, übernimmt sofort die nächststärkere noch wirksame Quelle. Unterschiedliche Aurentypen können gleichzeitig wirken.

Prüfbeispiel mit zwei Schutzauren von +2 und +4 RK. Im gemeinsamen Bereich gilt +4 RK. Verlässt das Ziel nur den Bereich der stärkeren Aura, gilt unmittelbar +2 RK.

## 10/25 · Ausarbeitung der elf arkanen Sonderattacken

**Verbindlich beschlossen am 12.12.2026 · Variante A**

Alle elf Sonderattacken werden nach einem gemeinsamen Balancingmodell für Schaden und Zusatzeffekte eigenständig ausgearbeitet. Eine Einzelabnahme entfällt. Jede Waffenform erhält eine eigene Wirkung und ein individuelles visuelles Effektprofil. Die Umsetzung nutzt die vorhandenen globalen Engines und übernimmt die Aktionskosten und Abklingzeiten aus Entscheidung 06.

Alle Werte werden zentral konfigurierbar gehalten und vollständig dokumentiert. Automatisierte Balance- und Regressionstests gehören zur Umsetzung.

## 11/25 · Mehrere Fusionen aus demselben Kernpaar

**Beschluss vom 12.12.2026 · A und B**

Dasselbe Kernpaar darf mehrere Wirkungen hervorbringen. Jede wird separat erforscht, trägt einen eigenen Namen und erhält ein eigenes Wirkungs- und Effektprofil. Beim Wirken wählt der Spieler die freigeschaltete Wirkung aus.

**Offene Auslegung der Meisterschaft.** Vorschlag für die Kombination von A und B: Eng verwandte Varianten teilen die Fusionsmeisterschaft. Spielmechanisch eigenständige Fusionen desselben Kernpaars werden getrennt trainiert. Alternativ könnte jede Wirkung sowohl eine gemeinsame Grundmeisterschaft als auch eine eigene Spezialisierung erhalten. Die Zuordnung ist noch zu klären.

## 12/25 · Autoritätsmagie

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Arkane Stärkung (012) und Imperativer Impuls (018) ergeben zwei eigenständige Fusionen. Beide werden separat erforscht und trainiert. Jede besitzt eine eigene Fusionsmeisterschaft und ein eigenes Effektprofil.

- **Aura der Autorität (ALT-029)** unterstützt Einschüchterung und Überzeugung durch magische Präsenz und kann mehrere Personen beeinflussen. Sie gewährt keine dauerhafte Gedankenkontrolle.
- **Stimme der Autorität (ALT-051)** verstärkt einen gesprochenen Befehl gegenüber einer einzelnen Person. Das Ziel erhält eine Widerstandsprobe. Seine Persönlichkeit bleibt dauerhaft unverändert.

Diese Entscheidung klärt die Meisterschaft für dieses Kernpaar. Die Zuordnung anderer Paare bleibt davon unabhängig.

## 13/25 · Arkane Präzision und Bruchpunktanalyse

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Arkane Desintegration (015) und Arkane Analyse (ERK-01) ergeben zwei eigenständige Fusionen. Beide werden separat erforscht und trainiert. Jede besitzt eine eigene Fusionsmeisterschaft und ein eigenes Effektprofil. Beide sind unabhängig einsetzbar.

- **Arkane Präzision (ALT-036)** löst gezielt einzelne Bestandteile eines Gegenstands auf und schont umliegendes Material. Die Genauigkeit hängt von der Meisterschaft ab.
- **Bruchpunktanalyse (ALT-066)** erkennt Materialschwächen, macht Schäden sichtbar und kann Schwachstellen für Verbündete markieren. Sie verursacht selbst keinen Schaden.

Optionaler Vorschlag ohne Beschluss: Eine vorherige Bruchpunktanalyse könnte die Wirkung der Arkanen Präzision verbessern.

## 14/25 · Magische Instandsetzung

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Arkane Rekonstruktion (016) und Hextech-Blitz (hexblitz) ergeben zwei eigenständige Fusionen. Beide werden separat erforscht und trainiert. Jede besitzt eine eigene Fusionsmeisterschaft und ein eigenes Effektprofil.

- **Galvanische Rekonstruktion (ALT-043)** repariert metallische Gegenstände, Rüstungen und mechanische Bauteile. Die Wirksamkeit hängt vom Material ab.
- **Hextech-Instandsetzung (ALT-047)** repariert Hextech-Schaltkreise, Ätherleitungen, Hextech-Konstrukte und beschädigte Energieverbindungen.

Für beide gelten die bestehenden Rekonstruktionsregeln. Fehlende Materie erfordert Ersatzmaterial. Verlorene Verzauberungen werden nicht automatisch wiederhergestellt.

## 15/25 · Sichere Fluchanalyse

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Die Sichere Fluchanalyse (ALT-071) entsteht aus Arkaner Analyse (ERK-01) und Arkaner Nullzone (004). Sie wird unabhängig vom Gezielten Bann (F-020) erforscht und trainiert und erhält eine eigene Fusionsmeisterschaft und ein eigenes Effektprofil.

Die arkane Abschirmung schützt während der Untersuchung vor versehentlicher Aktivierung. Die Analyse untersucht Wirkungsweise und Auslöser eines Fluchs und gibt Hinweise auf Gegenmaßnahmen. Sie entfernt den Fluch nicht. Für die Erkennung verborgener Flüche bleibt Arkane Analyse auf Meisterschaft V erforderlich. Die Untersuchung übernimmt den vorhandenen Fluchzustand ohne erneuten Zufallswurf.

## 16/25 · Elementare Leichenexplosionen

**Verbindlich beschlossen am 12.12.2026 · Variante C**

Beide Fusionen behalten Vergiftung und Krankheit mit jeweils der Hälfte der entsprechenden Auslösewahrscheinlichkeit des Grundzaubers. Beispiel: Aus 40 % werden 20 %. Die Halbierung betrifft weder Stärke noch Dauer der Zustände. Die gewöhnliche Leichenexplosion bleibt unverändert.

- **Methanexplosion** aus Leichenexplosion und Feuerball verursacht zusätzlichen Feuerschaden, kann Brennen auslösen und verstärkt die magische Druckwelle. Die Umweltengine berücksichtigt brennbare Objekte.
- **Korrosionsexplosion** aus Leichenexplosion und Giftklinge verursacht zusätzlichen Naturschaden und nutzt die globale Korrosionsregel aus Entscheidung 07.

Beide Fusionen erhalten eigene Forschung, Fusionsmeisterschaft und individuelle visuelle Effektprofile. Ein geeigneter Leichnam wird bei erfolgreicher Anwendung einmalig verbraucht. Aktive Totenweihe verhindert die Anwendung und den Verbrauch. Verbündete können getroffen werden. Der Combat Narrator erhält die tatsächlich eingetretenen, sichtbaren Folgen in zeitlicher Reihenfolge.

## 17/25 · Totenbann

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Der Totenbann aus Arkaner Siegelrune (009) und Todesgriff ist ein exklusives Besitzsiegel. Solange es wirkt, darf nur der ursprüngliche Zaubernde den Leichnam nekromantisch nutzen. Andere können ihn weder erwecken noch durch Leichenexplosion oder ihre Varianten magisch verbrauchen.

Der ursprüngliche Zaubernde kann das Siegel freiwillig aufheben. Gegner können versuchen, es zu brechen. Die übrigen Schutz- und Verbrauchsregeln der globalen Leichenverwaltung gelten weiter. Insbesondere gewährt der Totenbann keine Ausnahme von einer wirksamen Totenweihe.

## 18/25 · Selbstständige Umsetzung der Fusionsentwürfe

**Verbindlich beschlossen am 12.12.2026 · Variante C**

Die verbleibenden 69 Altentwürfe und 20 klassenbezogenen Ideen werden eigenständig geprüft und bei Eignung umgesetzt. Die 89 Einträge können sich überschneiden. Doppelungen zusammenführen, Varianten und eigenständige Fusionen sinnvoll unterscheiden und bestehende Einzelentscheidungen beachten. Bereits genehmigte Mechaniken erfordern keine erneute Abnahme.

Die Freigabe umfasst Balancing, Meisterschaften, die Erweiterung vorhandener globaler Engines, individuelle Effektprofile, automatisierte Tests und die Dokumentation der Entscheidungen. Rückfragen sind auf grundlegende neue Spielmechaniken, neue Zauberkerne und echte Regelkonflikte beschränkt. Änderungen an GitHub bedürfen weiterhin einer gesonderten ausdrücklichen Freigabe.

## 19/25 · Forschungsbelohnungen

**Verbindlich beschlossen am 12.12.2026 · A, B und C gemeinsam**

Erfolgreiche Forschungsaufgaben können je nach Inhalt Belohnungen aus allen drei Bereichen gewähren.

- **A · Akademischer Fortschritt.** Forschungs-XP der jeweiligen Disziplin, Wissenseinträge im Liber Arcanum und weitere Forschungsaufgaben.
- **B · Praktischer Fortschritt.** Fusionsrezepte, Zaubervarianten, Runenbaupläne, alchemistische Rezepturen und Hextech-Konstruktionspläne.
- **C · Weiterführende Forschung und Anerkennung.** Optimierungsmöglichkeiten für bestehende Zauber, disziplinübergreifende und exklusive Forschungsprojekte, Meisterprüfungen, Ruf bei passenden Akademien und Gilden sowie seltene Titel und Errungenschaften.

Zusätzliche materielle Belohnungen aus D sind nicht vorgesehen. Forschungs-XP werden nur einmal je Aufgabe vergeben. Wiederholungen erlauben keine unbegrenzten Belohnungen. Forschungsqualität, Harmonie und Zaubermeisterschaft bleiben getrennt. Bereits erlernte Fähigkeiten bleiben verfügbar.

## 20/25 · Fehlgeschlagene Forschungen

**Verbindlich beschlossen am 12.12.2026 · Variante E**

Bei einem ausdrücklich gestarteten, fehlgeschlagenen Forschungsversuch verstreicht die volle angesetzte Spielzeit. Der Ressourcenverbrauch richtet sich nach dem Experiment.

| Forschungstyp | Verbrauch bei Fehlschlag zusätzlich zur Spielzeit |
|---|---|
| Theoretisches Rätsel oder magische Simulation | Keiner |
| Alchemistisches Experiment | Eingesetzte Zutaten |
| Hextech-Konstruktion | Teil der eingesetzten Materialien |
| Runenexperiment | Verwendete Runentinte |
| Zauberoptimierung | Eingesetzte Magieressourcen |

Lernen, Üben und Änderungen in der Planung bleiben kostenlos. Die Materialkosten werden vor dem Start angezeigt. Erst der ausdrücklich gestartete Versuch kann Ressourcen verbrauchen. Bereits gewonnenes Wissen bleibt erhalten. Die genaue Verlustquote bei Hextech-Konstruktionen ist noch nicht festgelegt.

## 21/25 · Hilfesystem der Forschungsminispiele

**Verbindlich beschlossen am 12.12.2026 · Variante B**

Jedes Forschungsminispiel bietet drei freiwillig abrufbare, aufeinander aufbauende Hilfestufen als Figurendialog an.

1. **Denkanstoß** – Die Figur lenkt die Aufmerksamkeit auf eine wichtige Beobachtung.
2. **Erkenntnis** – Die Figur erklärt den Zusammenhang zwischen Handlung und Wirkung.
3. **Lösungsweg** – Die Figur beschreibt, wie sich die Lösung herleiten lässt, ohne das Ergebnis vorzugeben.

Die Spielenden finden die endgültige Lösung selbst. Es gibt keine vierte, geführte Lösungsstufe und keine automatische Anpassung an wiederkehrende Fehler. Ziel, Bedienung und Bedeutung der grafischen Elemente müssen bereits ohne Hilfen verständlich sein.

## 22/25 · Forschungs-XP und Hilfestufen

**Verbindlich beschlossen am 12.12.2026 · Variante C**

Beim ersten erfolgreichen Abschluss richtet sich die einmalige Vergabe der Forschungs-XP nach der höchsten genutzten Hilfestufe.

| Höchste genutzte Hilfe | Anteil der regulären Forschungs-XP |
|---|---:|
| Keine | 120 % |
| I · Denkanstoß | 110 % |
| II · Erkenntnis | 105 % |
| III · Lösungsweg | 100 % |

Die Hilfen beeinflussen weder Rezepte und Freischaltungen noch Forschungsqualität oder spätere Zauberstärke. Wiederholungen gewähren keine weiteren Forschungs-XP. Zusätzliche Auszeichnungen für das Lösen ohne Hilfe aus Variante D sind nicht Teil dieses Beschlusses.

## 23/25 · Wiederholbarkeit der Forschungsminispiele

**Verbindlich beschlossen am 12.12.2026 · Variante C**

Bei einem neuen Versuch wird das Rätsel innerhalb festgelegter Regeln prozedural erzeugt. Anordnung, Ausgangslage, Gegenstände, Werte und Zielbedingungen können variieren. Das Lernziel bleibt gleich. Jede erzeugte Aufgabe muss automatisch auf Lösbarkeit geprüft werden.

Ein gespeicherter Seed macht die Aufgabe reproduzierbar. Beim Laden eines laufenden Versuchs bleiben Aufgabe und Bearbeitungsstand erhalten. Fehlversuche setzen die höchste bereits genutzte Hilfestufe für den XP-Bonus aus Entscheidung 22 nicht zurück. Wiederholungen gewähren keine weiteren regulären Forschungs-XP. Der Übungsmodus bleibt kostenlos. Ein zusätzlicher Herausforderungsmodus ist nicht Teil dieses Beschlusses.

## 24/25 · Forschungsleitung und Lehrfiguren im Arkanum

**Verbindlich beschlossen am 13.12.2026 · Variante C mit bestehendem Lehrkollegium**

Der noch fehlende Schulleiter des Arkanums übernimmt zugleich die Rolle des Forschungsmeisters. Die bestehenden Zaubermeister begleiten die acht Forschungsdisziplinen entsprechend ihrer Fachgebiete. Für diese Aufgabe werden keine acht zusätzlichen Meisterfiguren angelegt.

Persönlichkeiten, Hintergrundgeschichten, Dialoge und Lehrmethoden bauen auf den vorhandenen Figurenprofilen und den globalen Personality- und Behavior-Engines auf. Assistenten, Novizen, Gastgelehrte und Bewohner Kronstadts können praktische Aufträge und fachübergreifende Projekte beisteuern. Jorin und Mira können als wiederkehrende Fachfiguren auftreten.

Nachtrag 24.12.2026: Die Leitung hat Rektorin Maelis Sternwart, siehe 145.

Name und Profil des Schulleiters sowie die genaue Zuordnung der bestehenden Zaubermeister zu den Disziplinen bleiben in diesem Beschluss offen.

## 25/25 · Umfang der Forschungsminispiele

**Verbindlich beschlossen am 13.12.2026 · Varianten C und D in zwei Ausbaustufen**

### C · Interaktive Forschungswerkstätten

Alle acht Disziplinen erhalten interaktive Werkstätten. Mehrere Aufgaben nutzen dieselben globalen Engines. Die folgenden Beispiele veranschaulichen die Schwerpunkte.

| Disziplin | Spielhandlungen |
|---|---|
| Arcana | Magische Netzwerke knüpfen und Runen verknüpfen |
| Mechanica | Konstruktionen mit Hebeln und Zahnrädern erproben |
| Electrica | Hextech-Schaltungen frei aufbauen und prüfen |
| Optica | Licht mit Spiegeln, Linsen und Prismen lenken |
| Alchemica | Moleküle zusammensetzen und Reaktionsrätsel lösen |
| Thermica | Wärme übertragen und Zustandsänderungen beobachten |
| Materia | Materialeigenschaften vergleichen und Legierungen untersuchen |
| Vitalis | Pflanzenwachstum und Wechselwirkungen in Ökosystemen erforschen |

### D · Vollständige Forschungssimulation

Langfristig lassen sich die Werkstätten frei kombinieren. Spielende entwerfen eigene Konstruktionen und Versuchsanordnungen, führen disziplinübergreifende Experimente durch und speichern selbst entwickelte Lösungen. Forschungsaufträge ermöglichen mehrere gültige Lösungswege. Erfolgreiche Erkenntnisse fließen in Zauber, Herstellung und Spielwelt ein.

Für beide Ausbaustufen gelten die Entscheidungen 19 bis 24 sowie die verbindlichen Gestaltungsregeln. Jedes grafische Element erfüllt eine erkennbare spielmechanische Funktion. Die Figuren vermitteln fachlich geprüftes Wissen in der Sprache Valcrests.

## 26 · Widerruf persönlicher Entdeckungen

Am 13.12.2026 wurde Variante C gewählt. Jeder Widerruf sperrt neue Einsätze. Bereits aktive Wirkungen laufen regulär aus. Bei Exploits, kritischen Fehlern oder Sicherheitsrisiken enden die betroffenen Wirkungen sofort. Es gibt keine Rückerstattung. Beiträge anderer Quellen bleiben erhalten.

Die wirkungsabhängigen Simulationspflichten aus 26a und der Hostvertrag für D04 sind im [Schnittstellenvertrag](ports/CONTRACT.md) beschrieben.

## 27 · Offizielle Übernahme und persönliche Meisterschaftsreserve

Am 13.12.2026 wurden A und C gemeinsam bestätigt. Das entspricht D05/A der Discovery-Übergabe. Rang IV wird bei einem offiziellen Limit von III als III aktiv. Der vierte Rang bleibt der Figur und derselben Fähigkeit zugeordnet und kann nach einer kompatiblen, bestätigten Erweiterung wieder aktiv werden. Ränge werden nie addiert. Bei geänderter Wirkung ist eine geprüfte Zuordnung erforderlich. Ist keine Stufe kompatibel, bleibt die Quelle erhalten. Aufgezeichnete XP werden unverändert archiviert. Es gibt keine zusätzlichen Belohnungen.

## 28 · Kontrollschutz und Schulzuordnung · 13.12.2026

**Vom Nutzer gewählt, Variante A.** Aktiver Kontrollschutz verhindert erneute Betäubung bei allen Gegnerstufen. Gewitter, Leerenblitz und Nass plus Blitz verursachen weiterhin Schaden. Keine dauerhafte Bossimmunität.

**Umsetzung in 1.7.24.** Die native Kontrollregel bleibt allein in Discovery #143 (D06/C). Spellcraft berücksichtigt denselben Schutz bei Betäubung und Einfrieren im isolierten Kampf. Die Dauer kommt aus dem Spielhost. Es ist kein Durchbrechen des Schutzes zugelassen. Bei einem blockierten Effekt meldet die Beschwörung einen Widerstand.

**Vorläufige Entscheidungen zur Nachprüfung.** Bei eindeutiger gemeinsamer Schule übernehmen Formen, Varianten und Fusionen diese Schule. 019 folgt dem Konzept 1.5 (Lichtmagie), G-034 dem genehmigten Entwurf (Kraftwirken). Bei unterschiedlichen Schulen schlägt der Katalog die Schule des ersten Kerns als Hauptschule vor. Weitere Schulen folgen in Rollenreihenfolge ohne Dopplungen. Kosten und Meisterschaft bleiben unverändert.

- ERK-01 bis ERK-03 erhalten Erkenntnis als Vorschlag, G-026 Beschwörung und Tiersprache Druidentum.
- G-023 erhält Druidentum vor Verwandlung. Für 003 und Leichenexplosion steht Nekromantie vor Voodoo.
- V-024 folgt 001. Bei V-027 bleiben Wesenbeschwörung und Todesgriff getrennte Quellen.

Die Vorschläge sind in ports/catalog.js zentral änderbar. Sie ersetzen keine verifizierte Schule und schalten nichts frei. Eine Änderung erzeugt eine neue Katalogrevision und verlangt neue Belege.

**Technische Abgrenzung.** Die 35 nativen Grundzauber und zehn Elementfusionen liefern zusätzlich ihre tatsächlichen Hostparameter. Daraus entsteht keine neue persönliche Zauberberechtigung. Der bisherige Spielpfad bleibt zuständig für Kosten, Würfel und Zustände.

## 29 · Vorläufige Entscheidungen zu 22 weiteren Profilen · 13.12.2026

1. Erkenntnis im Kampf beschränkt sich zunächst auf bestätigte Figuren im aktuellen Kampfzustand. Bereits rechtmäßig gewonnene Erkenntnisse bleiben bei einem Widerruf bestehen. Die persönliche Freigabe endet. Der DM erhält keine privaten Befunde.
2. Stärkung darf auf die eigene Figur oder mit bestätigter Berührung und Zustimmung auf andere Figuren wirken. Kein automatischer Wechsel einer gleich starken anderen Stärkung. Griffkraft bleibt bis zum Nachweis einer aktiven Ätherischen Hand außerhalb dieses Adapters.
3. Direkte Strukturwirkungen betreffen eine Struktur pro Auftrag. Strukturpunkte und Lebenspunkte werden getrennt bewertet. Die verzögerte Rune, Konservierung und Flächenformen brauchen eigene Nachweise für Folgeeffekte oder Budgetaufteilung und bleiben gesperrt.

Diese Begrenzungen betreffen ausschließlich die Discovery-Schnittstelle. Bestehende Zauber, Kosten und Meisterschaftsregeln bleiben erhalten.

## 30 · Wellen 12 und 13a · Vorläufige Entscheidungen vom 14.12.2026

- Dauerhafte Siegel bleiben bei einem gewöhnlichen Widerruf zur Prüfung erhalten. Nur die betroffene Herkunft wird bei kritischen Gründen entfernt. Der Anker einer Projektion verleiht keine zusätzlichen Zugriffsrechte.
- Die Bestätigung einer Befehlsoption erlaubt ausschließlich die geprüfte Auswahl. Für Bossgegner fehlen verbindliche Hostdaten zur Willens- und Widerstandsprobe. Keine neue Immunität oder frei erfundene Erfolgsquote.
- Die Entdeckungsprüfung beschränkt sich auf Rang I bis IV, eine Platzierung je Konstruktaufruf und die vorhandenen Kernvoraussetzungen. Bestehende Rang-V-Regeln im Spiel bleiben bestehen.
- Bei verzögerter Strukturwirkung gilt der Schutz im Zeitpunkt der Auslösung. Ein Widerruf entfernt nur ausstehende Beiträge. Die beiden Flächenformen teilen ihr Budget über alle bestätigten Ziele.
- Die in Entscheidung 29 zurückgestellten Fälle für Griffkraft, verzögerte Rune, Konservierung und Flächenformen sind nun für die isolierten Kampfprüfungen angebunden.

## 31 · Welle 13b · Vorläufige Entscheidungen vom 14.12.2026

- Die [85 Spezialprofile](ports/SPEZIALPROFILE.md) dürfen isoliert mit Originaldaten aus den Tests geprüft werden. Der Vorschauvergleich nutzt auch historisch belegte höhere Ränge. Die Beschränkung für persönliche Kampfprüfungen bleibt I bis IV.
- Für 15 Beschwörungen gilt eine Platzierung je persönlicher Prüfung aus dem vorhandenen Kreaturenkatalog. Fünf Gestaltwandlungen erfordern Platz für Gestalt und Rückkehr sowie die bestehenden Questregeln. Kritischer Widerruf beendet nur die zugehörige Wirkung.
- Für 65 weitere Profile bleibt der persönliche Einsatz gesperrt. Eine vorbereitete Reaktion reserviert Mana. Ein Ritualbeginn belegt keinen Abschluss. Keine zusätzlichen Boss- oder Wetterregeln.

## 32 · Wellen 13c–e und 14–16 · Vorläufige Entscheidungen (14.12.2026)

- Persönliche Reaktionen: Reservierung nur einmal. Gewöhnlicher Abbruch und Ablauf behalten die vorhandene Rückgabe. Kritische Beendigung durch D04 mit eindeutiger Herkunft gibt keine Reservierung zurück. Keine zusätzliche Spielaktion. Offizielle Reaktionen bleiben erhalten.
- Weltrituale: Material, Zeit, Konzentration und Zielzustand aus treatment_engine. Die isolierte Ritualprojektion ist kein zweiter Weltspielstand. Vor persönlicher Freigabe den echten Weltzustand und D04 in dieselbe authentifizierte native Transaktion einbinden.
- Analyse, Magiesinn und Ortung: geliehener persönlicher Rang nur in der isolierten Ausführung; keine Änderung der Meisterschaft oder erlernten Zauber. Rechtmäßig gewonnene Analysekenntnisse bleiben erhalten; laufende Wahrnehmung endet herkunftsgebunden. Private Befunde und Rohquittungen niemals ungefiltert an DM oder GitHub übergeben.
- Schallweben und Echolot bleiben unmittelbare Wirkungen. Stillefeld und akustische Benommenheit werden mit genauer Herkunft erfasst. Eine experimentelle Benommenheit darf vorläufig keinen vorhandenen Status auffrischen (ACOUSTIC_OVERLAP_REVIEW). Die gemeinsame Maximaldauer kann Beiträge nicht trennen; auch spätere offizielle Auffrischung ist vor Freigabe zu prüfen. Keine Änderung der bisherigen Standardwirkung, Kosten oder Würfel.
- Welle 14: 35 native Kerne sind strukturell klassifiziert. Rang I–XX bleibt native Regel; die Zuordnung persönlicher Discovery-Ränge ist offen. Ausschließlich spellStats/payCost/cast im vertrauenswürdigen nativen Host verwenden. Strukturelle Modifierprüfung allein ist keine Ausführungsberechtigung.
- Welle 15: 135 Schulvorschläge einschließlich drei vorläufiger Korrekturen bleiben Vorschläge, 72 Zuordnungen sind quellengebunden. Acht Forschungsdisziplinen und 123 bestehende Aufgaben werden erfasst. Keine erfundenen Direktoren, Lehrmeister, Lernziele, Zugriffsrechte oder Freischaltungen.
- Welle 16: Drei bestehende Werkstattmodelle (Runenwaage, Lichtlenkung, Hextech-Knoten) über denselben Solver und einen injizierten authentifizierten Commit-Port anbinden. Client übermittelt nur Auftragskennung, Anfragekennung und Antwort; ungeklärte Quittung verlangt Neuladen statt blindem Wiederholen. Persistente Wiederholungsquittungen, Kosten und native Transaktion bleiben Hostpflichten.
- Alle 65 Vorschauprofile bleiben gesperrt. Elf besitzen zusätzliche isolierte persönliche Lebenszyklusnachweise, 54 warten auf diese Prüfungen. Die 35 nativen Kerne sind keine neuen typisierten Discovery-Wirkungen. live=false und complete=false bleiben bestehen. Keine produktive Aktivierung, kein Merge.

## 33 · Welle 13f–g · Tiersprache und Signal/Ortung (14.12.2026)

- Tiersprache nutzt die gemeinsame absolute Spielminute; Tiergeist II bleibt Voraussetzung. Persönliche Ausführung darf eine noch laufende Tiersprache nicht überschreiben. D04 beendet die exakt gebundene laufende Wirkung ohne Manaerstattung; kein Löschen bereits rechtmäßig erlangter Kenntnisse. Weltmodus und dauerhafter Moduswechsel bleiben Host-Gates.
- Alle neun vorhandenen Signal-/Ortungsfusionen (warning, tag, network, trail, compass, path, eye, cross, artifact) benutzen signal_fusion_engine. Keine neue Ortungsengine, keine exakten Koordinaten jenseits der bestehenden Rangregeln. Private Messwerte nur an den berechtigten Eigentümer; Rohquittungen niemals öffentlich. Voraussetzungen wie bekannter Anker, Stationsplatzierung, analysiertes Material und Zugang zur Ebene bleiben bindend. Widerstand gegen Markierung verbraucht regulär Mana, erzeugt aber keinen Effekt. Kein zweiter Effekt desselben Eigentümers/Zaubers durch persönliche Auffrischung; SIGNAL_OVERLAP_REVIEW. Offizielle spätere Auffrischung und Moduswechsel vor Freigabe prüfen.
- Lokaler Prüflauf verify.sh (Node 22): 233/233 Porttests, darunter 155 Lebenszyklus-/Sperrprüfungen. Separat 84/84 D04-Tests mit Originalmodulen von #143, davon 40 neue Fälle für aktiven/unterbrochenen Kampf, gewöhnlichen/kritischen Widerruf und Replay. Keine echte Backend-CAS- oder native Hostabnahme.
- 21 der 65 Vorschauprofile besitzen jetzt zusätzliche isolierte persönliche Lebenszyklusnachweise; 44 weitere warten darauf. Alle 65 bleiben previewOnly, keine Freigabe. W14–16 unverändert. Nächste Familie: Illusion.

## 34 · Welle 13h · Illusionen (14.12.2026)

- Trugzwilling (001), Sphärentrug (007) und Schleier (V-024) benutzen unverändert illusion_engine und effect_engine. Herkunft wird pro konkreter Effektinstanz gebunden; D04 entfernt ausschließlich die zugehörigen Instanzen, auch bei unterbrochenem Kampf. Unabhängige Szenen desselben Eigentümers bleiben erhalten.
- V-024 ist keine neue Kernfreigabe. Rang I bleibt gesperrt; für jeden persönlichen Einsatz muss der Trugzwilling bereits auf mindestens dem ausgeführten Rang beherrscht werden. Keine temporäre Leihe des Elternkerns für diese Variante. Das ist eine konservative Integrationsentscheidung bis zur nativen Discovery-Prüfung. Trugbild III/IV als Voraussetzungen der jeweiligen Kerne bleiben unverändert.
- Sichtbarkeit und Antimagie werden durch die Originalengine bestimmt; keine zusätzlichen Darstellungs- oder Wahrnehmungsregister. Aktive Handlung beendet Schleier gemäß bestehender Regel; Konzentrationssperren unverändert. Kein Eingriff in native Weltillusionen.
- verify.sh lokal ohne CHROME: 245/245 Porttests (12 neu, einschließlich negativer Rangprüfung); historische PASS-Gruppen 1250/35/20. Separat 96/96 D04-Tests mit den zwei Original-Discovery-Modulen (12 neu). Vier hochgeladene Quell-/Testdateien per Git-Blob-SHA mit lokaler getesteter Version identisch. Keine vollständige native Hostabnahme.
- 24/65 Vorschauprofile mit isolierter Lebenszyklusprüfung, 41 offen. Alle bleiben previewOnly. Rang V und native Weltprojektion sind nicht Teil dieser persönlichen I–IV-Prüfung. Nächste Familie: Runen/Siegel.

## 35 · Welle 13i · Runen und Siegel (14.12.2026)

- Wächterrune 002 und Arkane Siegelrune 009 nutzen rune_permission unverändert; Runenwall II bleibt Voraussetzung für 009. Herkunft an konkreter Rune mit Eigentümerprüfung. Keine zweite Rechteverwaltung.
- Runen sind unbefristet, auch wenn sie einmalig auslösen können. Gewöhnlicher D04-Widerruf ergibt review-required, nicht eine erfundene Ablaufdauer. Kritischer Widerruf entfernt ausschließlich die zugehörigen Runen über die bestehende remove-Operation, ohne Manaerstattung; unabhängige Runen bleiben erhalten.
- Persönliche Minenbindungen bleiben gesperrt (PERSONAL_MINE_REVIEW), bis native Objekt-/Inventartransaktion und Entschärfung atomar geprüft sind. Offizielle Minenregeln unverändert. Keine Freigabe der Welt-/Standortprojektion. Native Sperre und Objektberechtigung sind weiterhin zwingend.
- Lokal verify.sh ohne CHROME: 253/253 Porttests; separat 104/104 D04-Tests mit Original-Discovery-Modulen. Je acht neue Fälle. Git-Blob-SHAs aller vier geänderten Dateien entsprechen den lokal getesteten Dateien. Kein nativer Gesamtprüflauf.
- 26/65 isolierte persönliche Lebenszyklusnachweise, 39 offen. Alle bleiben previewOnly. Nächste Familie: Auren.

## 36 · Welle 13j · Auren (14.12.2026)

- Fünf Aurafusionen nutzen fusion_effects und aura_engine unverändert in Reichweite, Dauer, Kategorien und Stärke. Herkunft pro konkreter Aura, Eigentümerprüfung und D04-Inventar für combat/suspendedCombat. Kein zweiter Timer.
- Gemeinsames endAura entfernt nur die betreffende Quelle und ihre zwischengespeicherten Zugehörigkeiten bei Ablauf oder kritischem Widerruf. Bereits verwendete Tick-Schlüssel und Kampfhistorie bleiben erhalten. Unabhängige Quellen derselben Kategorie bleiben bestehen, der vorhandene Projektor wählt beim nächsten Abruf den stärksten verbleibenden Kandidaten. Keine Rückabwicklung abgeschlossener Wirkungen.
- Persönlicher Staging-Zugang für fusion_effects ist ausdrücklich auf target=aura beschränkt. Struktur-/Reparaturprofile weiterhin gesperrt. Segen der Vitalität 019 ist eine separate Lebenszyklusprüfung (Vitalitätsbeiträge), nicht eine der fünf Aurafusionen. Native Vergeltungs-/Statusereignisse, Kampfabschluss mit Host-Cache und Weltprojektion vor Freigabe prüfen.
- Lokales verify.sh ohne CHROME: 273/273 Porttests, separat 124/124 D04-Tests mit Original-Discovery-Modulen, jeweils 20 neue Fälle. Fünf geänderte Dateien anhand Git-Blob-SHA exakt abgeglichen. Rangtests prüfen Projektion, Antimagie, Entfernung, Fallback, Heilung und Tick-Replay; kein neuer Nachweis eines vollständigen nativen Vergeltungstreffers.
- 31/65 isolierte persönliche Lebenszyklusnachweise, 34 offen. Alle bleiben previewOnly. Nächste Familie: räumliche Magie, Vitalität 019 gesondert einplanen.

## 37 · Welle 13k · Räumliche Magie (14.12.2026)

- Sphärenwanderung 011 und Sphärensprung pair:011:schwebefeld verwenden die bestehende spatial_engine. Persönliche Projektion bindet die Herkunft an die konkrete Astralinstanz. Eigentümerprüfung im D04-Inventar; kritischer Widerruf beendet nur diese Instanz über die gemeinsame Effektengine. Körperposition, LP, Mana, Aktionen und fremde Projektionen bleiben erhalten.
- Sphärensprung ist eine abgeschlossene Zustandsänderung, kein laufender Effekt. Bei Widerruf keine rückwirkende Teleportation; bei Unterbrechung bzw. nach Beginn ungültigem Ziel regulärer Manaverbrauch ohne Bewegung. Bestehende Host-Prä-/Postchecks, Kollisionen und Schutzfelder unverändert.
- Leerenblick V und Charakterlevel 10 bleiben Voraussetzungen der Sphärenwanderung. Fusionseignung unverändert. Astrale Spezialaktionen, Weltkartenwechsel, vertikale und native Weltprojektion werden durch diesen flachen lokalen Test nicht freigegeben.
- verify.sh lokal ohne CHROME: 281/281 Porttests; historische PASS-Gruppen 1250/35/20. Separat 132/132 D04-Tests mit zwei vorhandenen Original-Discovery-Modulen, jeweils acht neue Fälle. Git-Blob-SHAs aller vier geänderten Dateien exakt mit lokal getesteten Dateien abgeglichen. Kein nativer Gesamtprüflauf.
- 33/65 isolierte persönliche Lebenszyklusnachweise, 32 offen, alle previewOnly. Nächste Familie: Zeit, Gravitation, Magnetismus.

## 38 · Welle 13l · Zeit, Gravitation, Magnetismus (14.12.2026)

- Stasis, Gravitationsfeld und Polaritätsfeld verwenden bestehende Engine-Instanzen. Herkunft pro konkretem Feld, Eigentümerprüfung und D04-Inventar für combat/suspendedCombat. Widerstand gegen Stasis verbraucht Mana, erzeugt aber keinen aktiven Effekt und keinen erfolgreichen Stasis-Eintrag.
- Kritischer Widerruf entfernt nur laufende Instanzen über effect_engine.end. Bereits abgeschlossene Bewegungen und Stasis-Verbrauch bleiben erhalten; gravityTicks bleiben unverändert. Keine Erstattung, keine Rückabwicklung oder neue Kraftengine. Gewöhnlicher Widerruf lässt zeitlich begrenzte Effekte auslaufen.
- Bestehende Regeln unverändert: Stasis zählt Zielzüge statt globaler Runden; einmalige erfolgreiche Stasis je Ziel/Kampf. Gravitationsfelder verwenden das vorhandene Kräftebudget; kreuzachsige Auflösung bleibt bis zur Hostregel gesperrt. Polaritätsfelder verwenden Material-, Massen- und Rundenregeln der Originalengine. Entwaffnungs-/Wurf-, vertikale Bewegung und native Scheduler-Anbindung benötigen gesonderte Integrationsnachweise.
- Lokales verify.sh ohne CHROME: 293/293 Porttests; separat 144/144 D04-Tests mit Original-Discovery-Modulen, jeweils 12 neue Fälle. Vier Git-Blob-SHAs exakt abgeglichen. Der Gravitations-Test berücksichtigt das Wegfallen undefinierter optionaler Ereignisfelder im JSON-Spielstand. Keine vollständige native Hostabnahme.
- 36/65 isolierte persönliche Lebenszyklusnachweise, 29 offen, alle previewOnly. Nächste Familie: Optik und Strukturwirkungen.

## 39 · Welle 13m · Optik und Struktur (14.12.2026)

- 14 zusätzliche Vorschauprofile erhalten einen isolierten persönlichen Staging-Pfad: Lichtlenkung, Arkane Desintegration/Rekonstruktion, Resonanzbruch, Arkane Präzision, Bruchpunktanalyse, Galvanische Rekonstruktion, Hextech-Instandsetzung, Sichere Fluchanalyse, Arkane Schweißung, Kristallrekonstruktion, Organische Regeneration, Arkane Feinmechanik, Runenrekonstruktion. Alle bleiben previewOnly.
- Nur das laufende optische Feld wird mit exakter Herkunft versehen und durch D04 beendet. Abgeschlossene Schäden, Reparaturen und rechtmäßig erworbene Erkenntnisse bleiben erhalten. Keine neue Optik-, Struktur- oder Wissensengine. Ersatzmaterial-Reparatur im persönlichen Pfad gesperrt (PERSONAL_REPLACEMENT_REVIEW), bis native Inventar- und Objekttransaktionen atomar verbunden sind; offizielle Regeln unverändert.
- Bugfix in fusion_effects: Arkane Präzision verwendet den tatsächlich nach Strukturschutz verbleibenden Schaden für Bauteil und Quittung. Vorher wurde das Bauteil unabhängig vom absorbierten Schaden vollständig auf null gesetzt. Keine neuen Balancing-Werte.
- Tatsächlich ausgeführter lokaler Prüflauf: Originalquellpaket 1.7.27 mit isolierter Erweiterung der beiden Portadapter und neuer Testdatei, nicht vollständiger aktueller PR-Checkout. 59/59 neue Tests (56 Rangfälle und 3 Strukturschutzfälle); 42 Optik/Projektil-, 24 Struktur-, 25 Umwelt-/Kosten- und 31 Wave15-Testfälle bestanden im lokalen Aufbau. Die unveränderten Dateien optical_cast.js, optics_engine.js und structure_engine.js sind per Blob-SHA mit dem Branch identisch. Neue helper-/Testdateien ebenfalls SHA-identisch (7c8275068c881c0c2c4fe2f4597524759ffeb151, 8486beaeee0ef339f5d0a77292013df021a47185). Aktuelle kumulative Branch-Regression und 16 neue D04-Hostfälle nicht ausgeführt; Discovery-Originalmodule nicht lokal vorhanden. Keine neue Gesamt-Erfolgsquote behaupten.
- 50/65 Profile mit vorbereiteten isolierten Nachweisen (36 bisherige laut W13l, 14 neu im lokalen Aufbau), 15 verbleibende Profile. Vollständige erneute Branch- und D04-Prüfung aller betroffenen Profile vor Freigabe. Weiter mit Vitalität und verbleibenden Spezialprofilen.

## 40 · Welle 13n · Vitalität und Attributstärkung (14.12.2026)

- Segen der Vitalität 019 und Arkane Stärkung 012 nutzen die vorhandenen vitality_engine, strengthening_engine und attribute_engine. Persönliche Herkunft bei Vitalität wird serverseitig aus der Bindung über die bestehende contributions-Schnittstelle gesetzt; fremde originKey-Eingabe abgewiesen. Attributstärkung erhält Herkunft an der konkreten Instanz. D04-Inventar prüft den tatsächlichen Quellen-Eigentümer.
- Persönliche Anwendung auf ein Ziel mit bereits laufender Vitalität bzw. Stärkung wird bis zur vollständigen gemischten Quellen-/Ablaufprüfung abgewiesen (PERSONAL_VITALITY_OVERLAP, PERSONAL_STRENGTHENING_OVERLAP). Keine neue Stapelregel, keine Änderung der offiziellen Zauber. Spätere offizielle Auffrischung, gemischte Beitragslaufzeiten und native Weltprojektion sind weiterhin Freigabegates.
- Bestehende Werte unverändert. Vitalität auf mehreren bestätigten Zielen, keine Wiederbelebung durch Effektende; Stärkung aller sechs Attribute, Einwilligung und Berührung bei fremdem Ziel, keine Änderung der Basisattribute. Antimagie, Ablauf und herkunftsgebundenes Ende auf lokaler Engine-Ebene geprüft.
- Tatsächlich ausgeführt: 28/28 neue Fälle (4 Vitalität, 24 Stärkung), 87/87 kombiniert mit W13m, 30/30 historische Vitalitätstests und 8/8 historische Stärkungsgruppen. Beide Engine-Dateien und neue Helper-/Testdateien per Git-Blob-SHA abgeglichen. Lokaler Aufbau auf Basis des Quellpakets 1.7.27 mit isolierten Port-Erweiterungen, nicht der vollständige aktuelle PR. Acht neue D04-Hostfälle in revoke.test.cjs hinzugefügt, noch nicht ausgeführt; die kumulative Branch-Regression und 16 W13m-D04-Fälle bleiben ebenfalls offen. Keine vollständige Discovery-Abnahme behaupten.
- 52/65 Profile mit isolierten Nachweisen unterschiedlicher Prüftiefe, 13 verbleibend, alle previewOnly. Rest: 003 Seuchenfluch, 004 Nullzone, 005 Impuls, 018 Imperativer Impuls, V-027 Totenhebung, Leichenexplosion, gezielter Bann, arkane Barriere, Totenweihe, Stimme der Autorität, Methan-/Korrosionsexplosion und Totenbann. Nächste Familie Nullzone/Bann/Barriere/Impuls, dann Befehle und Leichenmagie.

## 41 · Welle 13o · Nullzone, Bann, Barriere, Impuls (14.12.2026)

- Vier Vorschauprofile 004, pair:004:ERK-01, pair:arkanschild:runenwall und 005 verwenden die vorhandenen control_engine, cast_engine, impulse_field und effect_engine. Keine neue Kampfmechanik. Persönliche Herkunft bindet die konkret erzeugte Nullzone, Barriere oder das Impulsfeld; D04-Inventar prüft den Eigentümer. Ein gezielter Bann ist abgeschlossen, nicht rückgängig zu machen; Widerstand erzeugt keinen persistenten Effekt. Vorhandene Impulsticks und bereits ausgeführte Ortsänderungen bleiben erhalten.
- Bestehende Regeln unverändert: stationäre Nullzone ab III, Konzentration, Manakosten, gerade verbundene Barrieresegmente mit Fluchtwegprüfung; globale Kraftauflösung, keine doppelte Impulsbewegung je Runde. Keine native Vertikal- oder Weltfreigabe.
- Katalogrevision: adapterDigest enthält jetzt auch structure-lifecycle.js, attribute-lifecycle.js und control-lifecycle.js. Änderungen dieser Dateien dürfen nicht unbemerkt an früheren Entdeckungs-/Forschungsbindungen vorbeigehen. Discovery-Sollwerte beim späteren gemeinsamen Integrationslauf neu berechnen; keine Änderung an #143.
- Tatsächlich ausgeführt: 16/16 neue Rangtests im lokalen Quellpaket 1.7.27 mit isolierter Port-Erweiterung, 34/34 historische Cast-Tests, 24/24 Effect-Tests, 8/8 historische Impuls-Testgruppen. control_engine.js, impulse_field.js und cast_engine.js sind Git-Blob-identisch zum Branch; neue control-lifecycle.js und control-lifecycle.contract.cjs sind ebenfalls exakt abgeglichen. Der erste lokale Versuch scheiterte bei 12 Inventarprüfungen, weil die Patch-Stelle der älteren revocation.js abwich; nach Anpassung der lokalen Inventarprojektion 16/16 bestanden. Kein vollständiger aktueller PR-Checkout, kein neuer kumulativer Testnachweis.
- 16 zusätzliche D04-Hostfälle im Branch hinterlegt, noch nicht ausgeführt; zusammen mit 24 Fällen aus W13m/n sind 40 neue Hostfälle ausstehend. Die vollständige Branch-Regression und native Host-/Discovery-Abnahme bleiben Pflicht. 56/65 Profile mit isolierten Nachweisen unterschiedlicher Prüftiefe laut bisherigem Protokoll und aktuellem lokalen Aufbau, neun verbleibend, alle previewOnly. Rest: 018, pair:012:018:ALT-051, 003, V-027, pair:009:heiligeslicht, pair:009:todesgriff, leichenexplosion, pair:feuerball:leichenexplosion, pair:giftklinge:leichenexplosion. Weiter mit Imperativ und Seuchenfluch, danach Leichenmagie.

## 42 · Wellen 13p–q · Befehle, Infektion und Leichenmagie (14.12.2026)

- Neun letzte Vorschauprofile 018, pair:012:018:ALT-051, 003, V-027, pair:009:heiligeslicht, pair:009:todesgriff, leichenexplosion, pair:feuerball:leichenexplosion, pair:giftklinge:leichenexplosion nutzen die vorhandenen Engines. Keine zusätzliche Spielmechanik, keine neue Schadens-, Status-, Leichen- oder Verhaltenstabelle.
- Imperativ: Herkunft bei erfolgreicher Anwendung an der Instanz. Widerstand/Immunität erzeugen keinen Effekt, bestehende Immunität und nachgewiesene Aktionen werden nicht zurückgesetzt. Native Scheduler-/Befehlsprüfung bleibt erforderlich. Seuchenfluch: sekundäre Infektionen erben die exakte Herkunft der Primärinfektion; D04 entfernt alle zugehörigen aktiven Status, nicht bereits erlittenen Schaden oder Verbrauchsschlüssel.
- V-027 verlangt bereits vorhandene Meisterschaft der Elternfusion auf mindestens ausgeführtem Rang, keine persönliche Leihe der Elternfusion. Herkunft auf der tatsächlich erzeugten Beschwörungsgruppe, bestehender Summon-Lifecycle gibt dieselbe verbrauchte Leiche zurück, keine neue Beute oder Belohnung.
- Totenweihe und Totenbann: unbefristete Bindungen, gewöhnlicher Widerruf review-required; kritische Entfernung nur der zugehörigen Bindung, ohne Leichenstatus, Lootmarker oder bereits verbrauchte Weiheaktionen zurückzusetzen. Native Welt-/Standortprojektion bleibt gesondertes Gate.
- Leichenexplosionen: bereits verbrauchter Körper, Schaden, Bewegungen und Verbrauchssperren bleiben bestehen. Zugehörige Status erhalten Herkunft, Korrosion nutzt die vorhandene contributions-Schnittstelle. Persönliche Methanexplosion mit nativer Umweltarena bzw. überlappendem Brand bleibt bis zur gemeinsamen Umwelt-/Quellenprüfung gesperrt. Offizielle Umweltregeln unverändert. Keine clientseitige originKey-Überschreibung.
- Tatsächlich ausgeführt: 36/36 neue Rangtests und 36/36 neue D04-Tests mit Original-Discovery-Modulen aus #143 bei c50e080d1b454d60d44f9fddda33ebd55771da47 (beide Blob-SHAs exakt abgeglichen). 118/118 kombinierter lokal verfügbarer Teiltestlauf inklusive Kontrollprofile und älterer D04-Fälle; 1250 historische PASS-Gruppen in run_tests.sh. Neue final-lifecycle.js, final-lifecycle.contract.cjs, final-revoke.contract.cjs, drei geänderte Originalengine-Dateien sowie host.js/fixtures.cjs per Blob-SHA abgeglichen. Der lokale Aufbau basiert auf Quellpaket 1.7.27 und Teilpatches, nicht vollständigem aktuellem #142-Checkout. 40 zusätzliche frühere D04-Fälle W13m–o und kumulative PR-Regression bleiben offen; keine falsche kumulative Erfolgsquote.
- 65/65 Vorschauprofile besitzen jetzt einen isolierten Staging-Pfad. Statischer Abgleich gegen SPEZIALPROFILE.md: 65 eindeutige Vorschauzeilen, keine fehlende Route. Neuer ausführbarer wave13-coverage.contract.cjs in verify.sh prüft genau diese Abdeckung plus weiterhin fehlende Runtime-Berechtigung; im vollständigen Branch noch auszuführen. final-lifecycle.js ist in adapterDigest aufgenommen. Explizite Flags SPELLCRAFT_REQUIRE_DISCOVERY=1 und SPELLCRAFT_REQUIRE_HOST=1 machen fehlende Checkouts zum Fehler. Keine persönliche Freigabe; alle 65 bleiben previewOnly.

## 43 · Gemeinsame Integrationsprüfung und W14-Nativadapter (14.12.2026)

- Neuer PR-Workflow .github/workflows/spellcraft-integration.yml: exakter Head-Checkout für alle isolierten Tests; separater wegwerfbarer Merge aus Spellcraft, tatsächlichem PR-Basiskommit und festem Discovery-SHA c50e080d1b454d60d44f9fddda33ebd55771da47. Nur lesende Repository-Berechtigung, kein Push oder Main-Merge. Node 24, Chromium und strikte Host-/Discovery-Anforderung.
- Erster Lauf 49276328531 (e8be895e): 433/433 Port- und 220/220 D04-Tests bestanden; strikte kombinierte Spellcraft-Qualifikation bestanden; 573/573 Discovery-Einzeltests; genau ein veralteter Discovery-Hosttest erwartete 25 typisierte statt tatsächlich 172 Profile (untypisiert 182 statt 35). Keine Fehlerunterdrückung: in ausschließlich temporärem Checkout wird nach Prüfung des originalen Git-Blob-SHA d6c5a10ad03b918de2a2d8debdd5933858bdcadd genau die alte Zählwertassertion ersetzt. Kein Produktivcode und keine Sicherheitsassertion geändert, #143 bleibt unverändert. Diff im CI-Log. Der neue Lauf 49276866349 (97bde21d) ist vollständig erfolgreich.
- W14: native-preview.contract.cjs prüft alle 35 bisherigen nativen Vorschauadapter auf dem tatsächlichen, deterministisch geladenen Host in einer wegwerfbaren Kopie des nativen Spielstands: echte Kosten und tatsächliche Wirkung über spellStats/payCost/cast, Speichern, unveränderter Ausgangsspielstand, fehlende Ressourcen und veraltete Revision. In verify.sh eingebunden. Lauf 49277128142 (df7b8d86) protokolliert 35/35 bestanden sowie 433/433 Ports, 220/220 D04, 47/47 gemeinsame Verträge, 573/573 Discovery-Modultests, 25/25 native Discovery-Hosttests, 45 native Standardzauber, 101 vollständige Szenarioprofile und 6 weiterhin unvollständige Befehlsprofile; 18 Boss- und 16 Wetterchecks ausschließlich bei erforderlicher Anwendbarkeit. 1250 historische Engine-Prüfgruppen und 35 Forschungs-/20 Hextech-Prüfgruppen bestanden. Chromium-Ansichten bei 385/1280 px bestanden.
- Gemeinsamer Katalogaudit: 207/207 Quellidentitäten, 876 reale Kostenabfragen, 172 typisierte Discovery-Profile, 35 native Vorschauprofile ohne Discovery-Ausführung, 135 Schulzuordnungen nicht verifiziert, 34 Prototype-Fähigkeiten, 0 live, 0 implemented. SourceRevision dd4e6436bb8049e801459948e5f548e8611e67f7e4cc79b823c9e38a0e29848f. JSON-Audit als CI-Artefakt.
- **Freigabestatus:** Die zuvor ausstehende kumulative Regression inklusive aller 40 D04-Fälle ist bestanden. W13 hat weiterhin keinen produktiven persönlichen Runtime-Zugang für die 65 Vorschauprofile; sechs Befehlsprofile bleiben im Szenarioplan unvollständig. W14 direkte native Adapter-Vorschau verifiziert, persönliche Rangabbildung (native I–XX vs. persönliche I–IV) bleibt null; konkrete Modifier-Wirkung und autorisierte Integration nicht nachgewiesen. W15 135 Schul-/Mentorentscheidungen und echte Aufgabenzuordnung offen, W16 produktive Modal-/Save-Anbindung samt Replay/CAS offen. Keine globale Live-Freigabe oder Main-/Discovery-Änderung.

## 44 · Welle 16 · Persistierte Antwortquittung (14.12.2026)

- Bestehendes createSubmission in ports/workshop.js erweitert, keine neue Versuchsdatenbank, kein zweiter Solver und keine zweite XP-Abrechnung. loadAttempt muss nach Authentifizierung die originale, verifizierte persistierte priorReceipt für den exakten Request liefern (nicht einfach die letzte Quittung); Versuch und aktueller vertrauenswürdiger Kontext müssen auch nach Abschluss lesbar sein. Spieler, Run, Epoch, Discovery-/Forschungskatalog und Spellcraft-Katalogrevision, Versuch, Request-ID, Antwort und Save-Revision werden abgeglichen. Der Replay-Pfad führt keine neue Zahlung, keinen Solver und keine Zustandsänderung aus. Ein regulärer falscher Versuch kann danach mit einer neuen Request-ID fortgesetzt werden.
- commitSubmission muss im vorhandenen atomaren Host-CAS Request-Eindeutigkeit, aktuelle Berechtigung und Versuchszustand erneut prüfen; die Quittung zusammen mit der Wirkung speichern. Neue Quittung bindet auch Antwort und Katalogrevision; erneute Verwendung mit geänderten Daten wird abgewiesen. Ungewisser Response wird nicht automatisch als Fehler oder Erfolg gewertet. UI bleibt bei unklarem Status auf Neu-Laden; keine ungesicherte Wiederholung.
- Vier zusätzliche Regressionstests mit synthetischem CAS: Antwortverlust nach Commit/Reload, falsche Antwort und legitimer neuer Versuch, zwei gleichzeitige Aufrufe mit nur einem Commit, manipulierte Antwort-/Katalog-/Request-Quittung. Alle bestanden auf exaktem GitHub-Branch edbbf71fa7b8e750189f6264dad9257d80bf40c7, CI Run 49279914900: 437/437 Porttests, 220/220 D04, historische Engine 1250/35/20; alle fachlichen Schritte des gemeinsamen Jobs (strict verify, Discovery unit, native Discovery) erfolgreich. Kein echter Backend-CAS oder produktiver Modalanschluss behauptet.
- Die vorhandene Discovery-Schnittstelle createResearchCompletionService bleibt unverändert. Gemeinsamer produktiver Anschluss muss beide Verträge auf denselben authentifizierten Versuch und dieselbe native Quittung abbilden, nicht zwei Transaktionen auslösen. Keine Änderung an #143 oder Main. 65 Spezialprofile weiter previewOnly; Rangmapping W14 und bestätigte Schulen/Lehrmeister W15 weiterhin offen.

## 45 · Welle 14a · Native Meisterschaft und Modifikatorabfrage (14.12.2026)

- Quellbefund: data/app/01-basis.js MGCURVE, coreXP, coreLv, coreRank; 03-fortschritt-welt.js spellRank; 04-kampf.js spellStats. Kernlevel 1–20 sind nicht 20 Meisterschaftsränge. Die vorhandenen Ränge 0/I/II/III/IV werden bei XP 0/10/30/75/150 bzw. Kernlevel 1/5/10/15/20 erreicht. Kein neues Balancing. Kern-XP umfasst vorhandenes coreXp und uses der Zauber desselben Kerns. Native spellStats bleibt Kosten-/Wirkungsautorität.
- ports/native-standard.js: gemeinsamer Kontextvalidator für native Preview und neue inspectExisting-Abfrage. Letztere akzeptiert ausschließlich einen bestätigten, vorhandenen, erlernten nativen Zauber in der gebundenen Kampf-/Save-/Katalogrevision; liest coreLv/coreRank/coreXP/spellRank und spellStats direkt. Gibt nur eingefrorenen Nachweis inkl. vorhandener Form/Runen/Traits/Amplifikation und Kosten-/Würfel-/Multiplikator-/Zielquote zurück. Keine XP-Vergabe, Mutation, Rang-Leihe, zweite Formel oder Live-Ausführung. Persönliche Rank-Mapping-Regel bleibt null: Die Übereinstimmung der vier Rangbezeichnungen ist kein genehmigter XP-Transfer aus Discovery. D05-Reserve und echte native Kern-XP sind weiter getrennt.
- 35 neue echte native Host-Testfälle, je neun XP-Grenzwerte und zwei Runen (Echo, Blutzoll) auf vorhandenem Zauber, zusätzlich stale/unauthenticated und Zustandsunveränderlichkeit. 315 Grenzwertabfragen + 70 Runenabfragen; 70/70 native Preview-/Abfragefälle insgesamt. Native Modifier-Abfrage belegt nur vorhandene Kosten-/Stats-Delegation; nicht alle Runen-/Trait-Kombinationen und ihre tatsächliche Wirkung oder Berechtigung. Neue Modifikatorauswahl, Host-Freigabe und persönlicher XP-Transfer bleiben Gates.
- Exakter Code-Commit a52cbc41417cd5a615f31b49aca76892e609e5c0, CI Run 49285916820: 437/437 Porttests, 220/220 D04, 70/70 native Adapterfälle, 45 native Standardzauber, 47/47 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery; 207/207 Quellidentitäten und 876 Kostenquoten. Keine produktive Ausführung. 65 Staging-Profile weiter previewOnly. Main und #143 nicht geändert.
- W15: 135 Schulvorschläge, 123 katalogisierte Aufgaben und fehlende Mentor-/Zugangsentscheidungen bleiben offen; keine implizite Genehmigung aus den Kandidaten.

## 45 · W14a / W15a · Native Meisterschaft und Forschungsreview (14.12.2026)

- Native Quelle data/app/01-basis.js: MGCURVE und coreLv/coreRank; data/app/03-fortschritt-welt.js: spellRank; data/app/04-kampf.js: spellStats. Kernlevel 1–4 Rang 0, ab 5/10/15/20 Rang I/II/III/IV (Kern-XP-Schwellen 10/30/75/150). Bereits vorhandene Wirkung +5% je Rang, −1 Mana ab II, zusätzlicher Würfel ab III, weiterer −1 Mana ab IV. Keine neue Kurve.
- inspectExisting im bestehenden native-standard-Adapter liest nur legitim erlernten nativen Zauber auf bestätigtem Save/Run/Turn; delegiert Kern-XP, Level, Rang und Quote an vorhandenen Host, prüft unveränderten Zustand. 35 zusätzliche reale Hosttests mit neun XP-Grenzfällen je Profil sowie Echo-/Blutzoll-Kosten und Stale-/Auth-Abweisung. 70/70 native Adaptertests insgesamt; Standardzauber 45/45. Keine Umwandlung persönlicher Discovery-Ränge in Kern-XP, keine Rang-/Runenverleihung. Andere Modifikatorwirkungen und Ausführung persönlicher Zauber bleiben nicht freigegeben.
- W15a reviewBacklog() ist nicht autorisierende, eingefrorene Prüfliste. 19 Magieschulen; vorhandene host.json-Kandidaten für 14, kein Lehrmeisterkandidat für Bannmagie, Beschwörung, Erkenntnis, Dunkle Künste, Voodoo. Keine neuen NPCs. 72 quellengebundene und 135 vorgeschlagene Schulzuordnungen bleiben getrennt. 123 genehmigte Aufgaben laut KATALOG.md; 19 explizite thematische Vorschläge mit echten Zauber-IDs und Begründung, 104 ohne Vorschlag; kein neues Lernziel, keine bestätigte Zuordnung oder Freischaltung. Das bisherige reviewSnapshot bleibt unverändert. CI erzeugt die vollständige JSON-Prüfliste spellcraft-research-review als Artefakt.
- Nachweis: exakter Code-Stand e0e744dc4fb398c5006943987e656de9157037c3, Run 49287294881, beide Jobs erfolgreich. 438/438 Porttests, 70/70 native Adapter, 45 native Standardzauber, 220/220 D04, 47/47 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. W15-Review bestätigt 19 Schulen/5 fehlende Mentor-Kandidaten/123 Aufgaben/19 Vorschläge/104 offen/0 bestätigte Aufgabenbindungen. Keine Main- oder #143-Änderung.
- Nächste Schritte: weitere fachlich begründete Aufgaben-/Schulvorschläge und tatsächliche Lehrmeisterzuständigkeiten aus genehmigten Quellen prüfen; gemeinsame produktive Werkstatt-Completion und natives Save/Auth/CAS vorbereiten. 65 Spezialprofile bleiben previewOnly.

## 46 · W15b · Abschließende Forschungs-, Schul- und Lehrmeisterzuordnungen (14.12.2026)

Auf ausdrücklichen Auftrag des Nutzers werden die zuvor offenen Zuordnungen eigenständig als endgültige **Designentscheidungen** getroffen. Alle 207 Zauber-/Form-/Fusionsprofile, 19 Magieschulen, acht Forschungsdisziplinen und 123 Aufgaben sind zugeordnet. Keine weitere fachliche Zuordnungsentscheidung ist für diese Bestände offen.

- 72 quellengebundene Schulzuordnungen bleiben unverändert. Die 135 übrigen erhalten eine verbindliche Design-Hauptschule aus ihren vorhandenen Rezept-/Kernschulen. Explizite funktionale Ausnahmen stehen in `ports/research-decisions.js` (functionalLead); im übrigen führt die zuerst benannte Rezept-/Kernschule. Weitere Rezeptschulen bleiben sekundär. Das zur Hauptschule vorhandene Grafik-Asset wird übernommen. Keine neue Schule oder Grafik-ID.
- 19 Schulverantwortliche, acht Disziplinleitungen und acht Stellvertretungen sind festgelegt. Forschungsdirektion: Magistra Ilvane Sorrel (Entscheidung 46, zusätzliche Designzuständigkeit, keine Behauptung bestehender Amtsfunktion). Bestehende NPC-IDs werden wiederverwendet; kein neuer NPC.
- Die 123 genehmigten Aufgaben erhalten die unten aufgeführten Lernziele, einen verantwortlichen Lehrmeister und eine Stellvertretung aus ihrer Disziplin. 70 Aufgaben haben thematisch konkrete Zauberbezüge; 53 sind Grundlagen oder Meisterprojekte ohne erzwungenen Zauberbezug. Die Zuordnung ist kein automatischer Freischaltbaum: keine Retro-Gates, keine erfundenen Kosten, Belohnungen, XP, Lösungen, Versuche oder Zugriffsberechtigungen.
- Maschinell verbindliches Designregister: [research-decisions.js](ports/research-decisions.js) und [research-index.js](ports/research-index.js) (`designSnapshot()`). CI-Artefakt `spellcraft-research-design` enthält den vollständigen aufgelösten Stand einschließlich aller 207 einzelnen Schul- und Grafikzuordnungen. `designComplete:true` ist strikt von `complete:false`, `verified:false`, `accessVerified:false` getrennt. Bestehende Source-Fakten und Runtime-Sicherheitsgates bleiben erhalten; Discovery darf die Designzuordnung nicht als tatsächliche Berechtigung behandeln.
- CI-Nachweis: Code-Stand 8c934d6b84ded594c7e25fb314d4032e96451ba6, [Run 49290496514](https://github.com/Kuiki86/Valcrest/actions/runs/49290496514), beide Jobs erfolgreich. 439/439 Porttests, 70/70 native Adapter, 45 native Standardzauber, 220/220 D04, 47/47 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. 0 nicht zugeordnete Aufgaben, 0 verifizierte Runtime-Zuweisungen (bewusst gesperrt). Main und PR #143 unverändert.

### Schulverantwortung

| Schule | Leitung | Entscheidung |
|---|---|---|
| Hervorrufung | Ilvane Sorrel | bestehend |
| Bannmagie | Corvin Hale | neu: Runen, Schutz und Aufhebung |
| Illusion | Liora Vane | bestehend |
| Verzauberung | Liora Vane | bestehend |
| Nekromantie | Varek Dunmoor | bestehend |
| Beschwörung | Varek Dunmoor | neu: Wesen- und Sphärenbindung |
| Erkenntnis | Liora Vane | neu: Wahrnehmung und Analyse |
| Verwandlung | Corvin Hale | bestehend |
| Lichtmagie | Hesper Moos | bestehend |
| Runenmagie | Corvin Hale | bestehend |
| Hextech | Ilvane Sorrel | bestehend |
| Blutmagie | Varek Dunmoor | bestehend |
| Dunkle Künste | Varek Dunmoor | neu: Schatten und Flüche |
| Voodoo | Hesper Moos | neu: Geist, Natur und Ritual; eigenständige Schule |
| Schamanismus | Hesper Moos | aus bestehenden Kandidaten; Ilvane bleibt Kandidatin |
| Druidentum | Hesper Moos | bestehend |
| Eldritch | Varek Dunmoor | bestehend |
| Chronomantie | Hüterin der Uhr | bestehend |
| Kraftwirken | Mutter Wispel | bestehend |

### Forschungsdisziplinen

| Disziplin | Leitung | Stellvertretung |
|---|---|---|
| Arcana | Corvin Hale | Liora Vane |
| Mechanica | Mutter Wispel | Corvin Hale |
| Electrica | Ilvane Sorrel | Corvin Hale |
| Optica | Liora Vane | Ilvane Sorrel |
| Alchemica | Corvin Hale | Hesper Moos |
| Thermica | Ilvane Sorrel | Corvin Hale |
| Materia | Corvin Hale | Mutter Wispel |
| Vitalis | Hesper Moos | Varek Dunmoor |

### Vollständige Aufgabenentscheidungen (123/123)

Die Lehrmeister jeder Aufgabe ergeben sich eindeutig aus der obigen Disziplin. Die folgenden IDs sind thematische Bezüge, keine Freischaltbedingungen.

| ID | Genehmigte Aufgabe | Festgelegtes Lernziel | Zugeordnete Zauber-ID(s) |
|---|---|---|---|
| ARC-001 | Die erste Sphärenwelle | Wellenlänge, Frequenz und Schwingung | `G-034` |
| ARC-002 | Arkane Potenz | Amplitude und Wellenenergie | `G-034` |
| ARC-003 | Das Netzwerk der Elemente | Elementbeziehungen und unterschiedliche Wirkprinzipien | Grundlage/Projekt |
| ARC-004 | Sphärenverschiebung | Phasenverschiebung zweier Wellen | Grundlage/Projekt |
| ARC-005 | Konstruktive Inkursion | Konstruktive Interferenz und Verstärkung | `pair:015:G-034` |
| ARC-006 | Destruktive Inkursion | Destruktive Interferenz und Auslöschung | `pair:G-034:arkanschild` |
| ARC-007 | Sphärenspektroskopie | Spektrale Unterscheidung von Signalen | `ERK-01`, `ERK-02` |
| ARC-008 | Ätherische Harmonie | Resonanz und ätherische Harmonie | `pair:ERK-01:ERK-03` |
| ARC-009 | Das stabile Trugbild | Stabilität und Grenzen optischer Täuschung | `trugbild`, `001`, `007` |
| ARC-010 | Das wandernde Bewusstsein | Bewusstsein und Trennung von Körper und Projektion | `011` |
| ARC-011 | Die Sprache der Runen | Symbol, Auslöser und Berechtigung einer Rune | `002`, `009`, `runenwall` |
| ARC-012 | Elementare Verschmelzung | Elementkombination und Wechselwirkung | `dampfstoss`, `feuersturm` |
| ARC-013 | Funktionsfusion | Funktionale Kombination von zwei Wirkprinzipien | `pair:heiligeslicht:umlenkfeld`, `pair:arkanschild:runenwall` |
| ARC-014 | Störung des Äthers | Störung und Unterbrechung magischer Wirkungen | `pair:004:ERK-02`, `004` |
| ARC-015 | Die perfekte Nullzone | Räumliche Begrenzung und Unterdrückung von Magie | `004` |
| ARC-016 | Meisterprüfung der Verbindung | Meisterprüfung: Sphärische Verbindung und Kostenoptimierung | Grundlage/Projekt |
| ARC-017 | Meisterprüfung der Brillanz | Meisterprüfung: Brillanz und begrenzte Durchdringung | Grundlage/Projekt |
| ARC-018 | Meisterprüfung des Cataclym | Meisterprüfung: Cataclym und Überschussschaden | Grundlage/Projekt |
| MEC-001 | Die Waage des Händlers | Drehmoment und Gleichgewicht einer Waage | Grundlage/Projekt |
| MEC-002 | Der Hebel des Titanen | Hebelgesetz, Kraft und Hebelarm | `kraftstoss`, `006` |
| MEC-003 | Der Weg des geringsten Widerstands | Reibung, Bewegung und mechanische Arbeit | Grundlage/Projekt |
| MEC-004 | Der Hafenkran | Flaschenzug, Last und Weg | `006`, `kraftzug` |
| MEC-005 | Die Last des Riesen | Last, Gewichtskraft und Tragfähigkeit | `006`, `schwebefeld` |
| MEC-006 | Die Zahnräder des Uhrmachers | Zahnradübersetzung und Drehzahl | `pair:006:016` |
| MEC-007 | Der fallende Stein | Freier Fall und Schwerebeschleunigung | `schwerefeld` |
| MEC-008 | Die Flugbahn des Geschosses | Geschossbahn und Richtungsänderung | `umlenkfeld` |
| MEC-009 | Der Stoß des Titanen | Impulsübertragung und Rückstoß | `kraftstoss`, `005` |
| MEC-010 | Die Brücke der Ingenieure | Statische Lastverteilung und Stabilität | `pair:arkanschild:runenwall` |
| MEC-011 | Mechanische Kettenreaktion | Energieübertragung in mechanischen Ketten | Grundlage/Projekt |
| MEC-012 | Die Ätherische Hand | Kraft, Reichweite und Präzision der Ätherischen Hand | `006` |
| MEC-013 | Das Gravitationsfeld | Kräftefelder und Überlagerung | `pair:schwerefeld:umlenkfeld` |
| MEC-014 | Die Maschine der Gilden | Maschinenelemente und Funktion einer Baugruppe | `pair:006:016` |
| MEC-015 | Das mechanische Meisterwerk | Meisterprojekt: effiziente und sichere Mechanik | Grundlage/Projekt |
| ELE-001 | Die erste Ätherzelle | Quelle, Potentialdifferenz und geschlossener Stromkreis | Grundlage/Projekt |
| ELE-002 | Das Gesetz des Sphärendrucks | Spannung, Stromstärke und Widerstand | Grundlage/Projekt |
| ELE-003 | Der Inhibitor | Ohmsches Modell und Gültigkeitsgrenzen | Grundlage/Projekt |
| ELE-004 | Der verborgene Ätherfluss | Strommessung und Ladungstransport | Grundlage/Projekt |
| ELE-005 | Die Reihenschaltung | Reihenschaltung: gleicher Strom und Teilspannungen | Grundlage/Projekt |
| ELE-006 | Die Parallelschaltung | Parallelschaltung: gleiche Spannung und Teilströme | Grundlage/Projekt |
| ELE-007 | Das Herz des Messingwächters | Elektrische Leistung und Energieversorgung | `pair:016:hexblitz:ALT-047` |
| ELE-008 | Die Rückkopplung | Kurzschluss und Überlast im idealisierten Modell | Grundlage/Projekt |
| ELE-009 | Die Suche nach dem Fehler | Fehlerdiagnose durch unterscheidende Messungen | `pair:016:hexblitz:ALT-047` |
| ELE-010 | Das unsichtbare Hexfeld | Feldlinien und Wirkung eines elektrischen Feldes | `hexblitz` |
| ELE-011 | Der gespeicherte Hexstrom | Ladungsspeicherung und Entladung | Grundlage/Projekt |
| ELE-012 | Die Kraft der Polarität | Magnetische Polarität und Materialeigenschaften | `pair:hexblitz:kraftzug` |
| ELE-013 | Sphäreninduktion | Induktion und Änderung des magnetischen Flusses | Grundlage/Projekt |
| ELE-014 | Der Sphärenwandler | Transformator und Spannungsübersetzung | Grundlage/Projekt |
| ELE-015 | Das abgeschirmte Sphärenfeld | Abschirmung und Feldgrenzen | `pair:arkanschild:funkenkugel` |
| ELE-016 | Der perfekte Hextech-Kern | Meisterprojekt: Hextech-Energieversorgung und Fehlersicherheit | `pair:016:hexblitz:ALT-047` |
| OPT-001 | Der Spiegel des Lichts | Reflexionsgesetz und Spiegelstellung | `pair:heiligeslicht:umlenkfeld` |
| OPT-002 | Die verborgene Lichtkammer | Lichtweg und Sichtbarkeit | `008`, `pair:heiligeslicht:umlenkfeld` |
| OPT-003 | Schatten und Halbschatten | Schattenbildung und mehrere Lichtquellen | `trugbild`, `007` |
| OPT-004 | Der gebrochene Lichtstrahl | Brechung beim Medienwechsel | `pair:heiligeslicht:umlenkfeld` |
| OPT-005 | Das Auge der Farben | Lichtfarbe und Spektrum | Grundlage/Projekt |
| OPT-006 | Das Prisma des Arkanums | Dispersion und Prisma | `pair:heiligeslicht:umlenkfeld` |
| OPT-007 | Der Brennpunkt | Bündelung und Brennpunkt | `pair:heiligeslicht:umlenkfeld`, `pair:008:heiligeslicht` |
| OPT-008 | Das vergrößerte Geheimnis | Vergrößerung und Bildentstehung | Grundlage/Projekt |
| OPT-009 | Der Blick in die Ferne | Fernsicht und Grenzen der Auflösung | `008` |
| OPT-010 | Der geteilte Lichtstrahl | Strahlteilung und Energieerhaltung | `pair:heiligeslicht:umlenkfeld` |
| OPT-011 | Das Labyrinth der Totalreflexion | Totalreflexion und Lichtführung | `pair:heiligeslicht:umlenkfeld` |
| OPT-012 | Das Licht der Inkursion | Interferenz von Lichtwellen | Grundlage/Projekt |
| OPT-013 | Der Schleier der Illusion | Illusionsschleier und Wahrnehmung | `001`, `007` |
| OPT-014 | Die vollkommene Lichtkammer | Meisterprojekt: mehrstufige Lichtführung | `pair:heiligeslicht:umlenkfeld` |
| ALC-001 | Die Bausteine der Materie | Teilchenmodell und Stoffeigenschaften | Grundlage/Projekt |
| ALC-002 | Das Gemisch der Alchemistin | Gemische und Trennverfahren | Grundlage/Projekt |
| ALC-003 | Das Gesetz der Materie | Massenerhaltung im geschlossenen System | Grundlage/Projekt |
| ALC-004 | Die geheime Lösung | Löslichkeit und Lösungsmittel | Grundlage/Projekt |
| ALC-005 | Alchemistische Balance | Stöchiometrische Bilanz | Grundlage/Projekt |
| ALC-006 | Die Kraft der Konzentration | Stoffmengenkonzentration und Verdünnung | Grundlage/Projekt |
| ALC-007 | Das Kristallgefäß | Kristallbildung aus einer Lösung | `pair:016:steinhaut` |
| ALC-008 | Die flüchtige Essenz | Verdampfung und Kondensation | Grundlage/Projekt |
| ALC-009 | Die Sprache der Ionen | Ionen und Ladungsausgleich | Grundlage/Projekt |
| ALC-010 | Der Austausch der Elektronen | Oxidation und Reduktion | Grundlage/Projekt |
| ALC-011 | Das galvanische Geheimnis | Galvanisches Prinzip und Materialrekonstruktion als Magieanwendung | `pair:016:hexblitz:ALT-043` |
| ALC-012 | Arkane Elektrolyse | Elektrolyse als erzwungene Redoxreaktion | Grundlage/Projekt |
| ALC-013 | Die Korrosion des Messings | Korrosion, Materialverlust und Schutz | `pair:giftklinge:leichenexplosion` |
| ALC-014 | Der alchemistische Katalysator | Katalyse und Aktivierungsenergie | Grundlage/Projekt |
| ALC-015 | Die Kette der Reaktionen | Reaktionsketten und Stoffbilanz | Grundlage/Projekt |
| ALC-016 | Die Reinheit der Essenz | Reinheit und analytische Trennung | `ERK-01` |
| ALC-017 | Die vollkommene Transmutation | Meisterprojekt: Stoffumwandlung und Erhaltungsgrößen | `015`, `016` |
| ALC-018 | Das Meisterwerk der Alchemistin | Meisterprojekt: alchemistische Prozesskontrolle | Grundlage/Projekt |
| THE-001 | Wärme oder Temperatur? | Unterschied zwischen Temperatur und Wärmeübertragung | Grundlage/Projekt |
| THE-002 | Die schmelzende Eisrune | Schmelzen und Phasenwechsel | `frostsplitter` |
| THE-003 | Thermische Balance | Thermisches Gleichgewicht | Grundlage/Projekt |
| THE-004 | Die verlorene Wärme | Wärmeverluste und Isolierung | Grundlage/Projekt |
| THE-005 | Die wachsende Metallstange | Thermische Ausdehnung von Festkörpern | Grundlage/Projekt |
| THE-006 | Der Strom der Wärme | Wärmeleitung und Materialabhängigkeit | Grundlage/Projekt |
| THE-007 | Die tanzende Luft | Konvektion und Auftrieb | `sturmruf` |
| THE-008 | Das Feuer ohne Berührung | Wärmestrahlung und Energieaufnahme | `feuerball` |
| THE-009 | Die Kunst des Dampfes | Verdampfung, Kondensation und Druck | `dampfstoss` |
| THE-010 | Feuer und Frost | Gegensätzliche Temperaturwirkungen und Phasenwechsel | `funke`, `frostsplitter`, `dampfstoss` |
| THE-011 | Das alchemistische Wärmenetz | Wärmetransport im gekoppelten System | Grundlage/Projekt |
| THE-012 | Die thermische Meistermaschine | Meisterprojekt: Wärmebilanz und Wirkungsgrad | Grundlage/Projekt |
| MAT-001 | Das Gewicht der Materie | Masse, Volumen und Dichte | Grundlage/Projekt |
| MAT-002 | Die Ordnung der Kristalle | Kristallgitter und Struktur | `pair:016:steinhaut` |
| MAT-003 | Hart oder zäh? | Härte, Zähigkeit und Sprödigkeit | `steinhaut` |
| MAT-004 | Die Bindung der Materie | Materialbindung und strukturelle Integrität | `016` |
| MAT-005 | Die Belastung des Stahls | Spannung, Dehnung und Belastungsgrenzen | Grundlage/Projekt |
| MAT-006 | Das spröde Glas | Sprödbruch und Kerbwirkung | `pair:015:ERK-01:ALT-066` |
| MAT-007 | Die Legierung des Schmieds | Legierungen und Werkstoffeigenschaften | `pair:016:funke` |
| MAT-008 | Der innere Riss | Risse und strukturelle Schwachstellen | `pair:015:ERK-01:ALT-066` |
| MAT-009 | Die Arkane Rekonstruktion | Reparatur, Materialersatz und Erhalt der Objektidentität | `016` |
| MAT-010 | Arkane Desintegration | Zerfall, Materialgrenzen und Energieeintrag | `015` |
| MAT-011 | Thermische Werkstoffbehandlung | Wärmebehandlung und Eigenschaftsänderung | `pair:016:funke` |
| MAT-012 | Der Hextech-Verbundstoff | Verbundwerkstoff und Hextech-Instandsetzung | `pair:016:hexblitz:ALT-047` |
| MAT-013 | Die perfekte Kristallstruktur | Kristallstruktur und Rekonstruktion | `pair:016:steinhaut` |
| MAT-014 | Das Werkstoffmeisterstück | Meisterprojekt: Werkstoffauswahl, Prüfung und Reparatur | `016`, `pair:006:016` |
| VIT-001 | Die erste Heilpflanze | Pflanzenwirkstoffe und Heilpflanzenbestimmung | Grundlage/Projekt |
| VIT-002 | Das Licht des Lebens | Licht und Lebensprozesse | `heiligeslicht`, `019` |
| VIT-003 | Die Wurzeln der Erde | Wasseraufnahme und Wurzelfunktion | `dornen` |
| VIT-004 | Das Gewächshauslabor | Wachstumsbedingungen im Gewächshaus | Grundlage/Projekt |
| VIT-005 | Der Kreislauf der Natur | Stoffkreisläufe und Ökosysteme | Grundlage/Projekt |
| VIT-006 | Der unsichtbare Stofftransport | Diffusion, Osmose und Stofftransport | Grundlage/Projekt |
| VIT-007 | Die Zelle des Lebens | Zellstruktur und Abgrenzung lebender Materie | Grundlage/Projekt |
| VIT-008 | Der Atem der Lebenskraft | Atmung und Energieversorgung | Grundlage/Projekt |
| VIT-009 | Das Gleichgewicht des Körpers | Homöostase und Erholung | `natur_heilung` |
| VIT-010 | Die Sprache der Nerven | Signalübertragung in Nervenzellen | Grundlage/Projekt |
| VIT-011 | Die Kraft der Muskeln | Muskelarbeit und Kraftentwicklung | `012` |
| VIT-012 | Neuroätherische Inkursion | Neuronale Signale und Grenzen magischer Beeinflussung | `018` |
| VIT-013 | Das Netzwerk der Heilpflanzen | Pflanzengemeinschaften und Wechselwirkungen | Grundlage/Projekt |
| VIT-014 | Die widerstandsfähige Pflanze | Anpassung an Umweltstress | `pair:019:natur_heilung` |
| VIT-015 | Der Garten der Alchemistin | Meisterprojekt: Pflanzenkultur und nachhaltige Ernte | Grundlage/Projekt |
| VIT-016 | Die ätherische Vitalität | Meisterprojekt: Vitalität, Heilung und Belastungsgrenzen | `019` |

**Technische Restarbeit:** produktive Anbindung des Designregisters an Discovery/Host, native NPC-Erreichbarkeit, Aufgabenimplementierung und autoritative Versuchs-/Quittungsbindung. Das fachliche Zuordnungsdesign selbst ist abgeschlossen.

## 47 · W15c/W16b · Forschungsregister und gemeinsamer Werkstattabschluss (14.12.2026)

- `ports/research-source.js` projiziert Entscheidung 46 in das unveränderte Discovery-Forschungsformat. Alle 123 Aufgaben und acht Disziplinen erhalten stabile Lernziel-IDs (Aufgaben-ID + `-goal`). Designrevision, Spellcraft-Katalogrevision und Installationsrevision sind gebunden; der Adapter ist im Katalogdigest enthalten. Der Katalog ist nicht vollständig im Sinne der Runtime-Autorisierung, auch wenn seine Designabdeckung vollständig ist.
- Nur drei bereits vorhandene Solver sind an echte Aufgaben-IDs gebunden: MEC-001 Runenwaage → weigh; OPT-001 Lichtlenkung → mirror; ELE-006 Parallelschaltung → nodeRead. Bei nachgewiesener Installation werden ausschließlich diese Aufgaben als implemented projiziert; ohne Nachweis sind sie prototype. Die übrigen 120 bleiben catalogued. Die Waage verwendet 006 (Ätherische Hand) und die Parallelschaltung hexblitz als Vergleichszauber für Prinzipienforschung, nicht als Freischaltbedingung. Lichtlenkung behält ihren Design-Zauberbezug. Grundlagen ohne belegten Zauberbezug erhalten keine erfundene Effekt-ID.
- `createResearchSource` bindet Installationsnachweis an Spieler, Run, Epoch und aktuelle Katalog-/Designrevision. Aufgaben-ID, Lernziel, Effekt, Modell, Stage und Seed werden gegen autoritative Hostdaten geprüft. Die im Test injizierten Installationsnachweise sind keine produktive Installationsbestätigung.
- `createDesignWorkshop` in workshop.js kombiniert den vorhandenen createWorkshop-Start mit dem originalen Discovery createResearchCompletionService und Spellcraft researchEvidence/trials. Kein zweiter Solver, keine zweite XP-Abrechnung, kein paralleles Versuchsregister. Derselbe vorhandene Host-CAS muss die scoped Quittung und Wirkung atomar speichern. Quittung ist zusätzlich an Epoch, Discovery-/Katalog-/Forschungsrevision, Plan, Aufgabe, Lernziel und Effekt gebunden; identische Wiederholung nach Antwortverlust bleibt read-only. Bei veralteten Bindungen oder falschem Spieler/Modell keine neue Abrechnung. Die produktive Hostimplementierung muss weiterhin Authentifizierung, tatsächliche Berechtigungen, NPC-Erreichbarkeit, Kosten und Persistierung durchsetzen.
- Zwei neue isolierte Porttests und zwei gemeinsame Verträge (je drei tatsächliche Aufgaben mit originalen Discovery-Modulen): Startprüfung, nicht erreichbarer/unsichtbarer Mentor, falscher Spieler, Aufgabe-/Solver-Substitution, falsche Antwort, identische Quittungswiederholung, Antwortverlust nach Commit, Wiederaufnahme mit neuem Service und abweichende Epoch/Antwort. Tests nutzen einen injizierten, transaktionsähnlichen Speicherport, keinen produktiven Backend-CAS.
- CI-Nachweis: exakter Code-Stand 679a1b63e6b297d2e66bd7bad273b3a41a5e9716, [Run 49294437245](https://github.com/Kuiki86/Valcrest/actions/runs/49294437245), beide Jobs vollständig grün. 441/441 Porttests, 70/70 native Adapter, 45 native Standardzauber, 220/220 D04, 49/49 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. Originale Discovery-Module aus #143 unverändert.
- Keine Freischaltung der 65 persönlichen Vorschauprofile und keine neue Speicherstruktur. Nächster Schritt: produktiven gemeinsamen Host-/Modalanschluss mit vorhandener Save-Transaktion herstellen, tatsächliche NPC-Zugriffe nachweisen und weitere 120 Aufgaben implementieren. Main und #143 nicht geändert.

## 48 · Technisches Fundament zuerst, Arcane Research 2.0 danach (14.12.2026)

Nutzerentscheidung: Zuerst Spellcraft und Discovery technisch abschließen; Arcane Research 2.0 (W17a–h, alle 123 Lehreinheiten, Professorentexte und Minispiele) anschließend im neuen Chat. Bei neuen grundlegenden Spiel-/Designentscheidungen Nutzer fragen; rein technische Entscheidungen selbstständig umsetzen und dokumentieren.

Verbindlicher Arbeitsplan: [TECHNISCHE_ABSCHLUSSROADMAP_1.7.28.md](TECHNISCHE_ABSCHLUSSROADMAP_1.7.28.md), T0–T7. T0: aktuelle PR-Heads, vorhandene Schnittstellen, Entscheidung 46/47 und letzten tatsächlich grünen gemeinsamen CI-Lauf 49294437245 geprüft. T1 als nächstes: gemeinsamer nativer autoritativer Save-/Auth-/CAS-Vertrag, keine zweite Datenbank, kein blindes Freigeben. Die drei angebundenen Referenzmodelle genügen für die technische Forschungsabnahme, weitere 120 Aufgabenmodelle bleiben absichtlich catalogued bis Research 2.0. Fehlende produktive Backend-/Deployment-Nachweise sind echte Blocker und werden nicht durch synthetische Tests ersetzt. D01–D06 weiterhin bindend. Kein Main-Merge und keine Aktivierung ohne Nutzerfreigabe. Bei tatsächlichem Abschluss vollständiges neues Übergabepaket mit Startdatei, exaktem Quellstand, Tests, Entscheidungen und Research-2.0-Roadmap erstellen. In diesem Schritt nur Planung/Bestandsaudit, keine neue Runtime-Implementierung.

## 49 · T1a – Gemeinsamer nativer Transaktionsvertrag (14.12.2026)

- Bestandsprüfung: `data/app/02-speicher-dm.js` nutzt localStorage, Web Locks und optional `window.claude`/DB.doc(...).set. Diese Wege belegen weder atomaren serverseitigen CAS über Geräte hinweg noch serverseitige Principal-/Owner-/Epoch-Autorisierung. Bei der Prüfung des Repository-Stands wurde kein bereitgestellter autoritativer Save-CAS-Endpunkt nachgewiesen. Keine neue Datenbank oder Serverbereitstellung ohne Entscheidung.
- `ports/native-commit.js:createCommitBoundary` überprüft authentifizierte Principal-/Owner-Gleichheit (Spielerpfad, kein Admin-Ersatz), verifizierten Run/Save/Revision/Epoch, native Ledger-Revision, autorisierte genaue Schreibbindung und atomaren CAS-Port. Nach positivem CAS erneutes Laden und Vergleich der vollständigen gespeicherten Fassung. Unklare Antwort oder zwischenzeitliche Änderung: kein automatisches Wiederholen. Backend muss Autorisierung/Revisionsvergleich/NextEpoch/Unique-Key in derselben Transaktion durchsetzen.
- `native.js:createVerifiedNativeProgression` umschließt den vorhandenen D03/D05-Transaktionspfad mit diesem Vertrag, keine zweite Progressionsengine. `createVerifiedWorldRevocation` verbindet Original-D04 und vorhandene native Ledger-Transaktion für den eng begrenzten Fall ohne laufende Effekte und ohne aktiven/suspendierten Kampf. Erfordert vollständigen verifizierten World-Inventarnachweis; fehlende oder nicht leere Inventare werden abgewiesen. Der tatsächliche native Welt-/Kampfprojektionsadapter bleibt offen. Quittung an Owner/Run/Request/Epoch, Entdeckung/Profil/Revision und Widerrufsentscheidung gebunden; unmittelbarer Replay prüft Marker und Inventar erneut. Keine zweite Mutation, keine zusätzlichen XP. Katalog-Fingerprint enthält den neuen Adapter.
- Testnachweis Code-Stand 4752978e440fb662b60c7c066dce2669426a4715: [CI 49305597631](https://github.com/Kuiki86/Valcrest/actions/runs/49305597631), isolierter und kombinierter Job erfolgreich. Sechs zusätzliche reale native Ledger-Verträge mit injiziertem Backend-CAS und World-Inventarport: Routine/Exploit/Kritisch ohne Effekte, fehlende oder falsche Abdeckung, Antwortverlust/Replays, D03/D05 native Progression, konkurrierende D04-Aufrufe; Marker-Manipulation, Auth-/Run-/Epoch-Fehler, CAS-Verweigerung. 441/441 Porttests, 70/70 native Adapter, 220/220 D04, **55/55** gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery; 101 vollständige/6 offene Befehlsprofile innerhalb der bestehenden Matrix. Kein produktiver CAS-, Auth- oder World-Inventarnachweis.
- T1 bleibt teilweise offen: produktiver autoritativer Backend-Vertrag, aktive native Effektprojektion und gemeinsamer Workshop-Speicheranschluss. T2–T7 nicht als erledigt erklären. Grundlegende Hosting-/Speicherarchitekturentscheidung beim Nutzer einholen, bevor eine neue Infrastruktur gewählt wird. Die technische Arbeit an bestehenden Schnittstellen kann ohne neue Spielregel fortgesetzt werden. Arcane Research 2.0 weiterhin zurückgestellt. Main und #143 unverändert.

## 50 · Architekturentscheidung B – bestehende Speicherung erweitern (14.12.2026)

Nutzerfreigabe wörtlich: „B – Bestehendes Speichersystem beibehalten und um eine autoritative Serverschnittstelle erweitern, sofern technisch möglich.“

Bestehende native Saves, Slots, Ledger und Fortschrittsfelder erhalten. Autoritative Serverschnittstelle für authentifizierten Owner/Run, Revision/Epoch und atomaren CAS an den bestehenden Speicherweg anbinden, sofern dessen tatsächliche Infrastruktur dies ermöglicht. Kein zweiter Fortschrittsstore, keine neue XP-Engine, kein blindes Überschreiben neuerer Saves. Browser-localStorage, Web Locks und DB.set allein nicht als serverseitigen CAS behandeln. Zuerst konkrete Backend-Fähigkeiten und Autorisierung nachweisen; bei fehlender Unterstützung eine begründete Alternative zur Freigabe vorlegen. Keine eigenmächtige Infrastrukturwahl oder Bereitstellung. Technische Arbeiten an T1b/T1c und weiteren unabhängigen Gates fortsetzen. Neue grundlegende Spiel-/Designentscheidungen beim Nutzer erfragen. T1a zuletzt getestet auf 4752978e (CI 49305597631); Phase 1 nicht abgeschlossen. Arcane Research 2.0 erst nach tatsächlichem technischen Abschluss. In diesem Schritt nur Nutzerentscheidung und Übergabe dokumentiert.

### Technischer Nachtrag zu 50 – native Transaktionsgrenze

- 8e2f97cc: Reload verlangt verifizierten Principal und Owner-Gleichheit; Commit validiert Run-ID, Revision und Epoch.
- 978fc3c8: Vor Schreibautorisierung autoritativen Basissave erneut lesen und bei abweichender Revision, Epoch oder Save-Inhalt ohne Retry ablehnen. Der atomare Backend-CAS bleibt zwingend; zusätzlicher Read ersetzt ihn nicht.
- CI-Abfrage für 978fc3c8: RC11 incremental release checks: in_progress/offen; R9.5 latest-main reconciliation gated regression: in_progress/offen; Admin map regression: completed/success; Spellcraft integration qualification: in_progress/offen; Release stamp regression: completed/success.
- Keine neue Spielregel. T1b aktive Effektprojektion, T1c Workshop-Persistenz, produktiver CAS und T2/T3 bleiben offen. Keine Freischaltung oder Merge.

## 51 · Architekturwechsel A – bestehende Browserspeicherung (14.12.2026)

Nutzerentscheidung: „Auf A umschwenken“. Ersetzt Entscheidung 50 bezüglich verpflichtender autoritativer Serveranbindung. Bestehende Saves, Slots, native tx, Ledger und Fortschrittsfelder erhalten; keine zusätzliche Infrastruktur. Lokale Transaktions-, Replay-, Kosten- und XP-Prüfungen im vorhandenen Speicherweg implementieren und testen. Keine geräteübergreifende CAS-/Auth-Garantie behaupten. Vorhandene Serveradapter optional und deaktiviert behalten. Produktiver Server-CAS ist für den lokalen Umfang nicht mehr Pflicht, serverabhängige Funktionen bleiben gesperrt. T1b/T1c und T2–T7 weiterhin nach tatsächlicher Implementierung und lokalen Abnahmen bewerten; keine pauschale Freigabe. Main und #143 nicht ändern. Research 2.0 erst nach technischer Abnahme.

## 52 · Präzisierung zu Entscheidung 51 – bestehendes Speichersystem unverändert nutzen (14.12.2026)

Nutzerentscheidung wörtlich: „Beim Speichern bleiben wir beim alten Speichersystem da alles andere aktuell zu aufwendddig wäre, dies kann man später noch weiter ausbauen“.

- Für die aktuelle technische Abnahme T1–T7 ausschließlich den vorhandenen Spielstand-, Slot-, Lade- und Speicherpfad mit nativer `tx`, Ledger, `save()` und `flush()` weiterverwenden. Vorhandenes Verhalten einschließlich optionaler bestehender Synchronisierung nicht eigenmächtig umbauen.
- Keine neue Speicherarchitektur, keine zusätzliche Transaktionsstrecke als Pflicht, keine neue Datenbank, kein Server-CAS/Auth, keine neue Epoch-Rekonstruktion als Voraussetzung für bestehende Saves. Die bereits erarbeiteten optionalen Adapter (einschließlich `ports/local-save.mjs`) und ihre Tests bleiben als Entwicklungsstand für später erhalten, werden aktuell weder produktiv angeschlossen noch als Freigabepflicht behandelt.
- Neue Spellcraft-/Discovery-/Werkstatt-Fortschritte, Quittungen und notwendige Herkunftsbindungen im bestehenden Spielstand ablegen. Vorhandene native Transaktionen nutzen; nur notwendige kompatible Felder ergänzen, alte Saves lesbar halten. Kosten, XP, Wiederholungen, Widerrufe, Abbruch, Reload und Schutz gegen doppelte Spielwirkungen weiterhin fachlich prüfen. Keine Garantien behaupten, die das alte Speichersystem nicht bietet.
- T1a: Speicherarchitekturentscheidung abgeschlossen; zusätzliche Speicherentwicklung zurückgestellt, bestehende Speicherintegration der neuen Funktionen und ihre Nachweise weiterhin erforderlich. T1b/T1c, T2–T7 nach tatsächlicher Implementierung im vereinfachten Umfang abnehmen. Serverabhängige Funktionen bleiben deaktiviert. Main und #143 nicht verändern; keine Merges oder Aktivierungen ohne Freigabe.
- Dieser Beschluss ändert den Arbeitsumfang, nicht die Spielregeln. Keine neue Runtime-Implementierung in diesem Dokumentationscommit.

## Nachtrag – D04-Epoch, Referenzregeln, Hilfe und Browser-Paket (15.12.2026)

- 56223a6: derselbe persistente Widerrufsepoch aus gebundenen D04-Quittungen für nativen Kampf und Welttransport. Allgemeine Forschungsrevision verändert ihn nicht. 14/14 Workflows grün (kombiniert 49576530298). Alte ungebundene Widerrufsquittungen bleiben migrationspflichtig; keine automatische Rekonstruktion aus einer allgemeinen Revision.
- 9dfcc1a: Regelregister mit 123 kanonischen Aufgaben, native Zeitverarbeitung innerhalb der bestehenden Starttransaktion, keine erneute Zeit oder Zahlung bei Reload/Replay. 14/14 Workflows grün (kombiniert 49577500557). Drei Referenzen ausführbar; 120 weitere Einträge sind ausdrücklich geplant, nicht installiert. Balancingannahme: Level 1/2/3/4/5 = 30/45/60/90/120 Spielminuten, Basis-Forschungs-XP 10/20/30/45/60. MEC-001, OPT-001, ELE-006 sind nichtverbrauchende Mess-/Simulationsversuche (0 Mana, keine Materialien), gesamte Zeit beim ausdrücklichen Start, kein Helden-XP. Die Werte sind eigenständig gesetzte, überprüfbare Balancingdefaults, keine neue vom Nutzer bestätigte Grundsatzentscheidung. Material-/Verlustregeln der übrigen 120 Aufgaben bleiben offen, insbesondere Hextech-Konstruktionen; keine erfundene Freigabe.
- 8d216a9: drei aufeinander aufbauende Lehrerhinweise, natives Ledger, persistierter höchster Hilfestand über Fehlversuch/Reload, keine vierte Stufe, keine zusätzliche Zeit/Belohnung, keine vorgegebene numerische Lösung. Kombinierte CI 49585850706 grün. 1a7a5d1: zugängliche Hilfeschaltflächen und Chromium-Vertrag; kombinierte CI 49586100163 grün.
- 467dccb: vorgelagerte D04-Welt-/UI-Sperren. Kombinierter Erstlauf scheiterte am DM-Mergekonflikt mit #143; eigenständiger DM-Shadowtest erwartete die unveränderte Busy-Guard-Zeile. 127f9e7 bewahrt die originale DM-Funktion mit ihrem bisherigen Guard und legt die Review-Prüfung separat davor; Discovery-Hooks nicht kopiert. Erneute CI erforderlich.
- c718f37/127f9e7: deterministischer statischer Browser-Build aus den bestehenden Werkstattmodulen, originalen Research-Evidence- und Reflect-Funktionen; nur erlaubte statische Importe, kein eval oder neuer Solver. Expliziter nativer Installationsport, standardmäßig deaktiviert. Reales mobiles Chromium-Qualifikationsszenario mit nativer Modalbedienung, Originalslot 2, Zeit, Hilfe, XP und Reload; nur Installations-/Aufgabenautorität als Testfixture. Noch kein Freigabenachweis, keine Pages-Veröffentlichung und kein automatisches Einschalten.
- #170 wurde separat gemergt (Main aaac2b0). c29a543 synchronisiert #142 mit diesem Main; Adapterblob identisch, ursprünglicher eigenständiger Test und Workflow übernommen, keine Doppelung. #143 bleibt dbc5b77.
- Offen bleiben produktive Zuordnungs-/Installationsautorität im Browser, öffentliche Staging-/Release-Integration, vollständige Herkunft realer erlaubter Folgeeffekte und kanonische Ritualverwaltung, Materialregeln für spätere Aufgaben, abschließende T1–T7-Qualifikation. ReleaseReady=false; persönliche Grants und D04-Produktivaktivierung bleiben gesperrt.


## 53 · Forschungsressourcen – ausgewogenes Balancing B (15.12.2026)

**Verbindlich bestätigt durch den Nutzer: „B“.** Konkretisiert Entscheidung 20; Speicherentscheidung 52 und Entscheidungen 19/21/22/23 bleiben unverändert.

| Forschungstyp | Erfolg | Fehlschlag / Abbruch |
|---|---:|---:|
| Theoretische Forschung | 0 % | 0 % |
| Magische Simulation | 0 % | 0 % |
| Mechanischer Messversuch | 0 % | 0 % |
| Alchemistisches Experiment | 100 % | 100 % |
| Hextech-Konstruktion | 100 % | 30 % |
| Materia-Werkstoffexperiment | 100 % | 25 % |
| Praktisches Runenexperiment | 100 % | 50 % |
| Praktische Zauberoptimierung | 100 % | 100 % |
| Reine Planung / Übung | 0 % | 0 % |

- Die volle angesetzte Spielzeit fällt beim ausdrücklich bestätigten Start an, unabhängig von Erfolg oder Fehlschlag. Lernen, Planung und Übung bleiben kostenlos. Stufen 1–5: 30/45/60/90/120 Minuten; Basis-Forschungs-XP 10/20/30/45/60; einmalige Vergabe und Hilfeboni unverändert. Kein Helden-XP.
- Vor Start vollständige konkrete Kosten und die Verlustquote anzeigen; Ressourcen des verbindlichen Versuchs reservieren. Beim verbindlichen Abschluss Verbrauch nach Ergebnis berechnen, Rest der Reservierung freigeben. Bei Abbruch gelten dieselben Quoten wie bei Fehlschlag. Erfolgreich eingesetzte Konstruktionsmaterialien gehen gegebenenfalls in das tatsächlich hergestellte Werkstück über; kein automatischer zusätzlicher Materialreward.
- Unteilbare Materialeinheiten abrunden (beispielsweise 3 Hextech-Teile × 30 % = 0 Teile). Technische Konkretisierung: auch ganzzahlige Manaeinheiten werden ohne Bruchteile berechnet. Keine Mindestverlustregel zusätzlich eingeführt.
- Die Quoten beziehen sich auf die für genau diesen Versuch reservierte Rezeptmenge, nicht auf den gesamten Rucksack. Fehlereingaben ohne endgültigen Versuchsabschluss, erneutes Öffnen, Reload oder Replay lösen keine zusätzliche Abrechnung aus. Persistierte Reservierung, Abschluss und Freigabe müssen dieselbe bestehende native Transaktionsgrenze verwenden; keine zusätzliche Speicherarchitektur.
- Die konkreten Rezeptmengen, Material-IDs und Einstufungen der weiteren Aufgaben müssen aus ihren tatsächlichen #163-Modellen und den kanonischen vorhandenen Rezepten abgeleitet und geprüft werden. Keine pauschale Zuordnung nach Disziplin, keine automatische Freischaltung von 120 Aufgaben durch diese Entscheidung.
- Implementiert: zentrale, versionsgebundene Quoten- und Abrechnungsberechnung in `ports/research-rules.js` mit Tests. Noch nicht produktiv angeschlossen: Reservierungsverwaltung im nativen Spielstand, individuelle Rezepte und materialverbrauchende Versuche. Die bereits qualifizierten kostenfreien Referenzen bleiben unverändert.

### Technischer Nachtrag zu 53 – Ressourcenmatrix

- Alle 123 Original-Lehreinheiten aus #163 (8187d369fb033b9bbe06f6e5c77f4600357364e5) einzeln auf die tatsächliche Modellgrenze geprüft. Die vorhandenen Lehrmodelle arbeiten mit Lehrtafeln, virtuellen Versuchsgrößen oder wiederverwendbaren Messstationen; ihre modellinternen Ressourcen sind keine native Inventarwährung. Kostenfrei gemäß Entscheidung 53 bedeutet ohne Mana-/Materialverbrauch, nicht ohne Forschungszeit.
- `ports/research-resource-design.json`: 123 individuelle Zuordnungen (Theorie/Messung/Simulation), Quellpfad und Original-Modellgrenze; 37 eigenständig entworfene praktische Anschlussrezepte als **nicht installierte Balancingvorschläge**. Die Mengen stammen nicht aus den Lehrmodellen. Keine neuen Produkte, Rezeptfreischaltungen oder tatsächlichen Effekte abgeleitet.

- Native Reservierung in bestehendem Versuch und Startquittung; die reservierte Menge wird beim Start aus den spendierbaren Ressourcen entfernt, Rückgabe erfolgt über den vorhandenen addMat-Writer beim verbindlichen Abschluss. Volle Zeit am Start. Erfolg, gültiger Fehlversuch und Abbruch beenden einen ressourcenverbrauchenden Versuch; neuer Versuch benötigt neuen Start. Ungültige Eingaben, Reload und Replay verbrauchen nichts zusätzlich. Kostenfreie Versuche behalten bisherigen Wiederholungsmodus.
- Teilverluste für Materialien werden gemäß 53 pro Material abgerundet. Teilweise Mana-Rückgabe ist bis zur Klärung von Regeneration und maximalem Mana gesperrt; Mana bei praktischer Optimierung wird vollständig verbraucht. Dies ist eine technische Schutzmaßnahme, keine neue Verlustquote.
- Die praktische Installation bleibt gesperrt, bis reales Experiment, Kostenanzeige und Wiederherstellung veralteter Reservierungen (z. B. Katalogwechsel/Widerruf) abgenommen sind. Keine automatische Produktivfreischaltung.

- CI 49636885730: isoliert und kombiniert grün; Arcane-Content 145/148. Drei Rückgabefälle scheiterten am absichtlich nur negative Materialänderungen erlaubenden nativen Draft-Writer. Separater positiver `releaseMat`-Port mit Material-, Ganzzahl- und Überlaufprüfung ergänzt; der bisherige Abzugsport bleibt unverändert. Nur der gebundene Settlement-Pfad verwendet Rückgaben; erneute CI erforderlich.

- Native Auswahl zeigt vor Start die tatsächliche installierte Referenzregel (Mana, Material, Zeit, Fehlschlag-/Abbruchquote und Basis-XP), beim Fortsetzen keine erneute Startzahlung. Veraltete Forschungs-Katalogstempel werden in der Referenzliste übersprungen; keine automatische Wiederzuordnung. Praktische Vorschläge werden nicht als verbindliche Preise angezeigt. Die UI für strukturierte/praktische Modelle und ihre tatsächliche Installation bleiben offen.

- Veraltete Reservierungen: eigener, explizit bestätigter Abbruch mit bereits genehmigter Abbruchquote, nicht automatisch beim Laden. Der lokale Host prüft Slot/Owner/Run, tatsächliche D04-Epoch bzw. Inhaltsrevision/Katalog oder beendeten Forschungszustand, originale Startquittung und Reservierungsdigest; temporär unerreichbarer Mentor oder ein fehlendes Modell genügt nicht. Rückgabe/Status/Quittung in derselben nativen tx, keine XP oder neue Zuordnung. Fehlende/korrupt gebundene Daten bleiben gesperrt. Browser zeigt Abrechnung vor Bestätigung. Neue Tests noch nicht abgenommen.

### Abgleich 37 praktische Anschlussversuche mit #163

- CI 49639473037: 149/149 Arcane-Content-Verträge, isolierte und kombinierte Integration grün; PWA-Workflow 49639472980 scheiterte beim Browserpaket-Download (HTTP 403), kein App-Testresultat.
- Originale #163 (8187d369fb033b9bbe06f6e5c77f4600357364e5), insbesondere `core/qualification/INTEGRATION.md` und `MODELLGRENZEN.md`, weisen die Lehreinheiten als virtuelle, nicht autorisierende Modelle aus. W18.6 enthält 123 bedienbare Lehrbanken, u. a. 30 diskrete Baukästen. Materialkosten sind nicht Teil dieser Modelle. Entscheidung 53 gilt nur für die spätere tatsächlich materialverbrauchende Ausführung; die vorhandenen Lehrmodelle werden nicht nachträglich kostenpflichtig gemacht.
- `ports/arcane-practical-review.json`: alle 37 konkret abgeglichen, Quellrevision/Lernziel/Effektbezug, Modellgrenze, vorgeschlagener Prüfaufbau und individueller nativer Rest. Kandidaten-Engines sind Hinweise, keine Freigabe. ARC-015: konstante 3×3-Lehrzone vs. native 5×5 ab Rang 4. ARC-011: acht Lehr-Wahrheitstabellenfälle sind nicht identisch mit tatsächlichen Rune-Permission-Ereignissen. ARC-016: Vergleich mit bestehendem fusionMana, keine neue Kostenformel. Tests für die tatsächlichen Original-Modelle und diese Vergleichspunkte ergänzt. Keine native praktische Freigabe durch bloße Modellantwort oder Ressourcenabzug.

- Originale #163-Laboroberfläche: Review-Adapter `hosted-arcane-presenter.js` übernimmt unverändert die Originalregler, Messwerte, Visualisierungen und Deep-Lab-Interaktionen für einen fest gebundenen Versuch. Lokale Seed-/Übungswechsel und lokale Abschluss-/Hilfebewertung deaktiviert; nur Antwort/Attempt/Request an separaten Host-Callback. Browser-Qualifikation für 37 Modelle × 2 Auflösungen mit originalem serverseitig getrenntem Modellcheck im CI ergänzt. Dies ist ein isolierter Anbindungsnachweis, kein produktiver Native-Save- oder praktischer Materialversuch. Kein neuer Solver, keine Änderung an #163.


## 54 · Vorläufige Freigabe der 37 praktischen Rezepte (15.12.2026)

Nutzer: „Dan los, übernehme deine rezeptrezeptvorschläge erst einmal“.

- Alle 37 konkreten Rezeptmengen und Material-IDs aus der abgeglichenen Ressourcenmatrix sind als vorläufige Balancingwerte genehmigt. Zentraler unveränderter Snapshot: `ports/approved-practical-recipes.json`. Entscheidung 53 B, Rundung, Zeit und Forschungs-XP bleiben verbindlich.
- Die Genehmigung betrifft die Kosten, nicht pauschal neue Zauber, Wirkungen, Produkte oder technische Installationen. Originale #163-Lehrversuche bleiben ressourcenfrei. Praktische Varianten benötigen getrennte nachgewiesene Ausführung und einen gebundenen Prüfaufbau; keine automatische Freigabe durch den Rezeptkatalog.
- Der Preisport kann die genehmigten Rezepte lesen; eine native praktische Regel verlangt einen tatsächlich installierten, versionsgebundenen praktischen Katalogeintrag. Der Browser-Referenzmodus bleibt unverändert.
- CI 49643467683: alle drei Integrationsjobs erfolgreich; 74/74 Original-Laboransichten mit gebundener Modellprüfung bei 385/1280 px bestanden. Dies ist weiterhin keine praktische Welt-/Materialqualifikation.

- OPT-007 Pilot: eigenständiger instrumentierter Prüfstand mit zwei metered Lehrstrahlen, Original-OPT-007-Reglern, ursprünglicher Modellprüfung plus kanonischem `optics_engine.plan` (Pfad, Empfänger und Energiebilanz). Fester Geräte-Rang IV, keine verliehene Zaubermeisterschaft. Keine echte Linsensimulation durch die globale Engine behauptet, keine Kampf-/Weltmutation, keine Fusion freigeschaltet. Praktische Installation explizit getrennt gestempelt, Kosten nur über Entscheidung 54 und bestehende Reservierung/Native-tx; standardmäßiger Browserhost bleibt unverändert. Technische Ausgestaltung des Prüfgeräts eigenständig gewählt; vollständige Browser-/Spielabnahme noch offen.

- CI 49652270190: 192/192 Arcane-Content, kombiniert und isoliert grün, einschließlich veralteter Reservierungen. Combat-2 browser-lighting 49652270496 scheitert an überdecktem Bewegungsfeld (Header/Gegner-Token); separat prüfen, kein globaler Release-Status grün. Main 275fe89 enthält ausschließlich neue Squire-Module/Workflows gegenüber 720be0c; CI-Pin aktualisiert.
- OPT-014: zweiter ausdrücklich gebundener praktischer Prüfstand, Originalregler und Originalprüfung plus kanonische optische Ausführung jeder Spiegelstation, Leistungsteiler und Fokussierung. Modular metrierte Stationen, keine überlange globale F-036-Ausführung oder neue Linsenphysik. Ausgestaltung eigenständig gewählt; weder produktiv aktiviert noch als vollständige native Browserabnahme gewertet. Neue CI erforderlich.

- CI 49658174258: OPT-014 akzeptiert; Arcane-Content 193/193 und isoliert/kombiniert grün. ARC-011: instrumentierter Lehrlaternen-Prüfstand mit originaler Wahrheitstafel, nativer Rang-V-Inschrift und acht echten Ward-Trigger-Transaktionen. UND/ODER sind bewusst nur Signale des Prüfgeräts; Berechtigungsklassen werden nur im isolierten Prüfstand als friendly/hostile geführt, keine neue NPC-/Runenberechtigung. Entscheidung 54: zwei Runentinte, 50 % Verlust bei Fehlversuch/Abbruch. Separat gestempelte Installation; keine Produktivfreigabe. ARC-015: tatsächliche native Nullzonen-Ausführung mit unveränderter Geometrie zum Abgleich, weiterhin nicht kostenpflichtig installierbar, da Lehrgeometrie und native Rangregel divergieren. Neue CI steht aus.

- CI 49659592833: ARC-011 Wahrheitstafel grün; ARC-015 Prüfgerät fehlte der kanonische Kern `arkanschild` Rang V als Voraussetzung. Korrigiert ausschließlich im isolierten Prüfgerät. Keine Änderung der Spieler-Voraussetzungen. ELE-007, ELE-009, ELE-016: drei getrennte praktische Prüfstände mit dem vorhandenen Hextech-Circuit-/Diagnosekern aus Spellcraft Research 1.5, unabhängig von den #163-Lehrreferenzkopien. Reale Modellmessung, Strom-/Leistungsbilanz, Messpfad und Reparatur bzw. Fehlerfallprüfung; keine Erzeugung eines handelbaren Produkts oder Wächters. Rezeptbindung Entscheidung 54 und Verlust 30 %. Keine Freigabe von ELE-011/014: RC/AC benötigen eigene Ausführung jenseits der historischen Lehrformeln. Technisch isolierte Prüfrequisiten, produktive Browserinstallation weiterhin gesperrt. Neue CI erforderlich.

- Alchemica/Materia: ausführbare Vergleichsprüfstände für ALC-013 (native Korrosion mit realen Equipment-Ticks/Schutzreduktion statt Lehrdickenraten) und MAT-009 (native Strukturreparatur, Originalidentität, Schutz und fehlende Materie). Beide ausdrücklich nicht kostenpflichtig installierbar: ALC-013 braucht verbindliche Stoff-/Expositionszuordnung, MAT-009 nativen Ersatzmaterialadapter. Keine Materialklasse aus Lehrkarten abgeleitet und kein Host-Gate umgangen. Neue Tests noch nicht abgenommen.

- CI 49660516292: 201/201 Arcane-Content, isoliert/kombiniert bestanden; Combat-2 einschließlich browser-lighting und iPad-WebKit (49660516083) ebenfalls grün. MAT-009: eigener kontrollierter Rekonstruktionsprüfstand, festes natives Prüfsubstrat, nummerierte kompatible Einlagen (Lehrmarken, keine globale Materialklassifizierung), Original-ID und Qualität bleiben. Erst nach vollständigem Ersatz- und Bindungsnachweis wird eine isolierte Kopie an die vorhandene Strukturengine gegeben; kein Eingriff in native Weltobjekte. Tatsächlicher Materialabzug ausschließlich bestehende Werkstattreservierung (54: 4 Erz + 4 Arkanstaub, 53: 25 % Verlust je Material). Der Prüfstand verwendet fest instrumentierte Rang-III-Proben und keine Spielermeisterschaft. Die generische Reparatur fehlender Materie an Welt-/Kampfobjekten bleibt gesperrt, bis deren tatsächliche Materialbilanzen und atomarer Objekt-/Inventaradapter qualifiziert sind. Tests eingereicht, kein produktiver Browserzugang.

- Meisterrunen ARC-016/017/018: ausführbare Vergleichsprüfung mit kanonischer Kostenformel (`fusionMana`, -25 % Endkosten, aufrunden), Brillanz mit tatsächlichen Reaktionsfenstern (25/100, genau einmal, Meisterschaftsgrenze) und Cataclym mit tatsächlicher Primär-Überkill-Quittung sowie getrennten Empfänger-Messungen. Original-#163-Lernwerte bleiben maßgeblich; Brillanz-Resistenzdurchdringung/Nullfeld sowie Cataclym-Weiterleitung und Rundung sind noch keine native Meisterrunenfreigabe. Kein Bonus auf bereits finalen Lehrschaden, keine Rekursion, kein Verbündetenschaden, keine Inschrift oder dauerhafte Freischaltung. ARC-016/017/018 bleiben kostenpflichtig gesperrt. Hextech-Tests prüfen weiterhin alle Seeds und alle Antworten je unterschiedlicher Spezifikation, vermeiden lediglich redundante Wiederholung identischer Fehlerlagen (vorher Diagnose 465 s). Neue CI erforderlich.


## 55 · Vereinfachte praktische Forschung (15.12.2026)

**Genehmigt: „machen wir so“.** Präzisiert 53/54, ohne Zeiten, XP, Rezepte, Quoten oder ursprüngliche Lehrmodelle zu ändern.

- Praktischer Lehrversuch: Original-#163-Modell und Solver sind die verbindliche Forschungsprüfung; echte genehmigte Verbrauchskosten und Zeit über die vorhandene native Werkstattreservierung. Keine zweite Physik-/Chemie-/Werkstoffsimulation erforderlich. Lehrmarken bleiben Lehrmarken. Kein hergestellter Gegenstand, kein echter Zauber, kein Gartenwachstum, keine permanente Rune und kein persönlicher Grant aus einem Lehrversuch.
- Magischer Anwendungsversuch: ursprüngliche Prüfung plus passende kanonische Engine-Ausführung; vorhandene sieben Prüfstände bleiben erhalten. Keine Umdeutung eines Lehrmodells zu einer Zauberfreigabe.
- Produktionsversuch: nur bei einem tatsächlich hergestellten Gegenstand oder echter Produktion ist das native Herstellungs-/Gartensystem zusätzlich nötig. Keines der hier als Lehrversuch klassifizierten Originalmodelle liefert einen solchen Output. Eventuelle spätere Produktionsaufträge werden separat gebunden.
- Technisch eigenständig gewählte Zuordnung: 22 Lehrversuche (ALC-004, ALC-006, ALC-007, ALC-008, ALC-013, ALC-015, ALC-016, ALC-018, MAT-005, MAT-006, MAT-007, MAT-011, MAT-012, MAT-013, MAT-014, MEC-014, MEC-015, ELE-011, ELE-014, THE-012, VIT-013, VIT-015); sieben bereits implementierte Anwendungsprüfstände (OPT-007, OPT-014, ARC-011, ELE-007, ELE-009, ELE-016, MAT-009); acht weitere Anwendungsprüfungen (ARC-009, ARC-014, ARC-015, ARC-016, ARC-017, ARC-018, ALC-017, THE-010). MAT-014, ALC-013/016, ELE-011/014 und VIT-015 sind ausdrücklich Lehrproben und keine echte Weltreparatur, Korrosion, Essenzanalyse, Manaquelle oder Gartenproduktion.
- Implementiert: separate versionsgebundene Lehrversuchsinstallation in bestehendem Structured-Adapter, echter Preis über 54, bestehendes Discovery-/Werkstatt-/XP-/Save-System. Keine pauschale Aktivierung. Originaloberflächen bleiben erhalten; produktive Browserkomposition und gespeicherte Zuordnung noch offen. Tests eingereicht. Vorherige CI 49663888105: 206/206 grün, kombiniert/isoliert bestanden.

- CI 49665527478: 229/230, alle 22 Lehrmodellverträge bestanden, isoliert/kombiniert grün. ALC-004 End-to-End-Test hatte die reguläre native Initialisierung der abgeleiteten Inventargeometrie (`capacity`, `cols`) nicht berücksichtigt. Assertion prüft jetzt die vollständige Inventaridentität inklusive dieser erwarteten Metadaten; keine Änderung am nativen Writer. ARC-016: als bezahlter Prüfstand der kanonischen Fusionskostenformel qualifizierbar, Originalmodell und eigener `fusionMana`-Nachweis; 4 Runentinte, 50 % Fehlverlust unverändert. Keine Meisterruneninschrift, keine permanente Rune, kein Grant. Acht Engine-Prüfstände, 22 Lehrversuche und sieben verbleibende Anwendungsexperimente. Neue CI erforderlich.

- ARC-009/014: zwei weitere isolierte native Anwendungsprüfstände. Trugbild nutzt die Original-Sichtmarken als Prüfstation (Tiefe ist kein nativer Zauberparameter), tatsächliche Illusionsprojektion, Erkennung, Sichtfilter, Nullzonenunterdrückung und Nichtmaterialität. Gegenwelle nutzt die Original-Frequenz/Phase/Potenzprüfung und zusätzlich zwei registrierte native Cast-Fenster; nur der gewählte Störkanal darf unterbrochen werden. Keine Gleichsetzung physikalischer Lehrwelle mit Zauberlogik, kein Spielerzauber oder Grant. Beide verwenden unveränderte Entscheidung-54-Kosten. Technische Stationenzuordnung eigenständig; Tests eingereicht. 22 Lehrversuche + zehn Anwendungsprüfstände implementiert; fünf verbleibend, keine produktive Browserfreigabe.

- Letzte fünf Anwendungsprüfstände (Claude, 16.12.2026): ARC-015, ARC-017, ARC-018, ALC-017 und THE-010 sind als isolierte Prüfstände umgesetzt (`practical-arcana-masters.js`, `practical-thermal.js`, `practical-transmutation.js`). Damit sind alle 37 praktischen Rezepte belegt: 22 Lehrversuche und 15 Anwendungsprüfstände, keine ausstehende Anwendung. Wie bei den bisherigen Prüfständen bleibt das Original-#163-Modell die vollständige Lehrbewertung; Erfolg verlangt zusätzlich die kanonische Engine-Ausführung. Kosten nur über Entscheidung 54 und die bestehende native Werkstattreservierung. Keine Spielermeisterschaft, Meisterrune, Inschrift, kein Gegenstand, kein Zauber und kein Grant.
- Technisch eigenständig gewählt: ARC-015 betreibt die native Nullzone mit festem Prüfgerät-Rang III (niedrigster stationärer Rang). Dessen 3×3-Feld ist mit dem Lehrfeld identisch; die Lehrstufe und die Siegel-/Fallenregel bewertet ausschließlich das Originalmodell, die Lehrstufe wird nicht in einen nativen Rang übersetzt. ARC-017 misst den Brillanz-Schutz über alle 100 Würfe mit der tatsächlichen Reaktions-Engine (25/100), inklusive Meisterschaftssperre und keinem Verbrauch bei misslungenem Gegenzauber. ARC-018 nimmt den Primär-Überschuss aus der echten Schadensquittung und misst sichere Empfänger einzeln; Rundungsunterschiede werden nur protokolliert, die Lehrsumme bleibt maßgeblich. THE-010: 24 instrumentierte Zellen je Wärmemarke im Combat-2.0-Elementkern über den kanonischen Umweltadapter; Feuer schmilzt Eis, Wärme über 24 Marken verdampft Wasser, Frost gefriert Wasser. Zellen sind Prüfstationen, keine Schadens-, Status- oder Temperaturwerte. ALC-017: Die Reaktionsbilanz bewertet nur das Originalmodell (Lehrgruppen sind kein Transmutationsrezept); die getrennte Reparaturprüfung läuft mit der kanonischen Rekonstruktion (016) am Prüfstück mit festem Rang III, die Objektidentität muss erhalten bleiben.
- Tests: `practical-applications-final.contract.cjs`, 12 Verträge, davon fünf bezahlte native Versuche über bestehenden Spielstand und Original-Discovery (Reservierung, Fehlschlagquote, Erfolg, Replay, Speichern/Laden). Lokal im kombinierten Stand Main 275fe89 + #143 1aedb40 + #163 8187d36: Arcane-Content 245/245; strenge kombinierte Qualifikation mit #163 d62b649 grün. Keine produktive Browserfreigabe durch diesen Schritt.

## 56 · Produktive Integration, Welle 1 – alle 123 Aufgaben in der Werkstatt (16.12.2026, technisch)

Keine neue Spielregel; Umsetzung der Entscheidungen 19–23, 46, 53 B, 54 und 55 im lokalen Werkstatt-Host.
- 83 virtuelle Original-Lehrmodelle (Theorie, Messung, Simulation laut bestehender Ressourcenmatrix) sind installierbar: nur Forschungszeit nach Stufe, keine Mana- oder Materialkosten, Forschungs-XP nach Entscheidung 22. Zusammen mit den 37 praktischen Varianten (54/55) und den drei Skalarreferenzen sind alle 123 Aufgaben ausführbar. Die bisherige Pilotgrenze (nur ARC-004 ohne Lektionsdaten) bleibt als Standard erhalten.
- Aufgabentext: das spezifische Ziel des Originalmodells, wo es eines hat, sonst der Übungstext der #163-Lektion. Hilfen sind die drei Original-Hilfetexte der Lektion über die bestehende native Hilfetransaktion. Demo, Theorie und Vorlesungslösungen gelangen nicht in einen Versuch.
- Browser-Paket: `build-workshop-browser.cjs` sammelt mit gesetztem `ARCANE_RESEARCH_SHA` den statischen Abhängigkeitsgraphen der 15 Prüfstände und der #163-Modelle (nur literale relative Imports; JSON als Daten; dokumentierte statische Ersetzung der Modultabelle in `spell_time.js`; `node:crypto` nur als SHA-256-Ersatz, gegen Node geprüft). Vollständige kanonische Optik statt Reflexions-Auszug, da die Optik-Prüfstände `plan()` brauchen. Seeds im Browser ausschließlich aus `crypto.getRandomValues`.
- `createNativeReferenceWorkshop` erhält optional strukturierte Aufgaben, deren Regeln und Lektionsdaten; ohne sie unverändert. Die Auswahl zeigt exakt die Regel, die der Host abrechnet (Rezept nach 54 bzw. 53 B, Verlustquoten, Zeit, Basis-XP), mit Spielnamen der Materialien.
- Tests: `structured-virtual.contract.cjs` (alle 83 Regeln und Prompts, native Versuche in mehreren Disziplinen), `native-research-workshop.contract.mjs` (erzeugtes Browser-Paket gegen das echte Spiel: Installation 123/123, Kostenanzeige, virtueller Versuch, bezahlter Prüfstand, bezahlter Lehrversuch mit Fehlschlag, Replay, Speichern). Bestehender mobiler Werkstatt-Browsertest mit dem neuen Paket grün.
- Offen: Spieleroberfläche für strukturierte Versuche (Original-Laboransicht), öffentliches Staging im Pages-Release, Zugang zu Forschungsaufträgen (Nutzerentscheidung zu Discovery/Studium ausstehend).

### Nachtrag 56 – Welle 2: Spieleroberfläche und öffentliches Staging (16.12.2026, technisch)
- Strukturierte Versuche öffnen in der Forschungswerkstatt die Original-#163-Laboransicht (`integration/arcane-research/core/index.html`, gleiche Herkunft, eingebettet) mit dem bestehenden Adapter `hosted-arcane-presenter.js`. Seed und Modellrevision stammen aus dem gespeicherten Versuch; die Ansicht übergibt nur Antwort und Hilfeanfrage an den nativen Host. Skalarreferenzen behalten ihre bisherige Ansicht. Die Werkstatt nutzt den Forschungsmodus automatisch, wenn das Laufzeitpaket ihn enthält.
- `stage-research-runtime.cjs` erzeugt für den Pages-Release das Laufzeitpaket und kopiert genau den ES-Modulgraphen, den das Spiel lädt (Laufzeitimporte, wörtliche dynamische Importe der App-Dateien), den Hosted-Adapter und die Original-Laborseite mit Skripten und Grafiken. Tests, Berichte, Qualifikationsdaten und serverseitige Module werden verweigert. Pin der #163-Quelle in `ports/ARCANE_RESEARCH_PIN` (gleich dem CI-Pin, per Vertrag geprüft). `pages-release.yml` holt dafür die volle Historie und staged nur, wenn das Skript vorhanden ist.
- Nachweise: echter mobiler Chromium-Spieltest (bestehender Werkstatttest erweitert): Referenzaufgabe wie bisher, danach ELE-001 über die Original-Laboransicht mit gebundenem Seed, Original-Hilfetext, nativem Abschluss und 11 Forschungs-XP. Gestagte Seite: Laufzeitpaket, Module und Laborseite ohne Fehlanfragen.

### Nachtrag 56 – Zusammenführung der drei Module (16.12.2026, technisch)
- In den Spellcraft-Branch (#142) eingeführt: Arcane Research #163 @198b904, Discovery #143 @940fb16 und Main @275fe89, jeweils konfliktfrei per Merge-Commit. Beide Module bauten bereits auf Spellcraft 3a1f63d auf (#163 `host/native-research.cjs` komponiert ausschließlich die kanonischen Spellcraft-Funktionen; #143 leitet Liber Inventorum an die native Werkstatt weiter).
- Freigegebene #163-Quelle bleibt 8187d36 (Rezept- und Modellprüfung). Die Byte-Gleichheit wird jetzt zentral (`arcane-source-pin.cjs`) für Modelle, Lektionen, Szenendaten, Curriculum, Skalarkern, Laborseite und jedes von ihr geladene Skript verlangt; Grafiken, Dokumentation und #163-Hostadapter dürfen ohne erneute Freigabe fortschreiten – dieselbe Regel wie in #163s eigener CI. Ein geänderter Modelldatei-Inhalt wird per Vertrag abgewiesen.
- Nachweise auf dem zusammengeführten Stand: Discovery 580/580 und 30/30 modulübergreifende Hosttests, Liber-Inventorum-Übergabe ans Original-Labor (Chromium), Arcane-Research-Kern-verify und Host-/Realverträge, Arcane-Content 255/255, strenge kombinierte Qualifikation inklusive mobilem Werkstatt- und Labortest, 74/74 gehostete Laboransichten.
- Weiterhin offen (Nutzerentscheidung): produktive Auftragsvergabe an Spieler und Auswahlkatalog der Discovery-Spielerfragen. Persönliche Grants bleiben gesperrt.

## 57 · Forschungszugang Variante B und Discovery-Fragenkatalog (16.12.2026, Freigabe des Autors)

Vom Autor freigegeben (16.12.2026, 08:14/08:16): Variante **B** – freies Studium plus Discovery – und für den Discovery-Fragenkatalog Weg **1** – Auswahl nur aus Bausteinen, die bestehende Zauber bereits verwenden und die die Engine ausführt.

### Teil 1 – freies Studium (umgesetzt)
- Beim anwesenden Lehrmeister in einer Werkstatt sind die Lektionen des Original-#163-Curriculums studierbar, die er als Haupt- oder Stellvertreter unterrichtet. Reihenfolge: je Disziplin nur die nächste noch nicht gelöste Lektion in Curriculum-Reihenfolge; „gelöst“ heißt ein erfolgreicher Werkstattabschluss (Forschungs-XP-Vergabe nach Entscheidung 22). Kosten, Zeit, Hilfen, Verlustquoten und XP unverändert nach 22, 53 B, 54 und 55.
- Technisch: je Lehrmeister und Lektion ein schreibgeschützter Studieneintrag (`study.<Lehrmeister>.<Aufgabe>`), aus dem Spielstand abgeleitet, mit stabilem Plan. Nichts wird in Discovery gespeichert; Liber Inventorum bleibt unberührt. Ein Spielstand ohne Discovery-Daten nutzt die lokale Besitzerkennung wie Discovery selbst. Reihenfolge und „ein offener Versuch je Lektion“ werden beim Start erneut geprüft. Eine Lektion, die bereits in einem Discovery-Auftrag steht, erscheint nur einmal (als Auftrag). Karten des freien Studiums tragen in der Werkstatt den Zusatz „Freies Studium“.
- Spielbuch: Die Schaltfläche „Forschungswerkstatt“ erscheint zusätzlich, wenn ein Lektions-Lehrmeister in einer Werkstatt anwesend ist; die Werkstatt prüft alles Weitere selbst.
- Korrektur im Browser-Paket: Im Forschungsmodus enthält das Paket die echte `modular_transaction.js` statt des Primitiv-Ersatzes; sonst fehlte Prüfständen mit echtem Zauberablauf (z. B. ARC-009) `transact`. Neuer Test führt alle 15 Anwendungsprüfstände im Paket aus.
- Tests: `native-study.contract.mjs` (Paket gegen echtes Spiel ohne Discovery: Liste, Reihenfolge, Hilfe, XP, Replay, Speichern, bezahlte Lektion mit Fehlschlag und neuem Versuch) und `native-study-browser.contract.py` (echter mobiler Spieltest: Spielbuch → Werkstatt → Studienkarte → Original-Labor → Abschluss → nächste Lektion → Neuladen).

### Teil 2 – Discovery im Spiel (umgesetzt)
- **Fragenkatalog (Weg 1):** Antworten nur aus Bausteinen getypter Katalogprofile (getypt ⇔ lokaler Ausführer, geprüft in `catalog-source.host.mjs`) von Zaubern, die der Held kennt (Kerne, gelernte Fusionen, Zauberbuch, Meisterschaft). Auswahl: Hauptschule (nur Schulen bereits getroffener oder anwesender Lehrmeister), Auslöser, Ziel, Wirkung (eine bestehende Operation ohne Parameterprofil), Spielmodus, Gegenmaßnahmen (bekannte Zauber mit bestehender Gegen-, Bann-, Schutz- oder Siegeloperation), Kernpaare (geordnet) und Ausgangsfähigkeit. Nach der Schulwahl nur Bausteine von Zaubern dieser Schule (Fusionen über ihre Kerne). Beschriftungen nennen nur bekannte Zauber; unbekannte erscheinen nie. Höchstens 8 Zeilen und 128 Auswahlen je Zeile (Bridge-Grenzen). Modul `discovery-question-catalog.js`, Vertrag `discovery-question-catalog.contract.mjs`.
- **Forschungsauftrag:** Lektionen des Original-Curriculums, die ein Lehrmeister der Hauptschule (Haupt- oder Stellvertreter) unterrichtet und deren registrierte Wirkungen eine verwandte Wirkung enthalten (Zauber, aus denen die gewählten Bausteine stammen, Ausgangsfähigkeit, Kernpaar); höchstens drei in Curriculum-Reihenfolge. Sonst die nächste ungelöste Grundlagenlektion dieser Lehrmeister. Bereits gelöste Lektionen zählen: Sie bleiben im Plan, aber nicht verpflichtend. Zugang ist die echte Szenen-/Lehrmeisterprojektion; der Start prüft wie bei jedem Auftrag erneut. Kosten, Zeit, XP unverändert nach 22, 53 B, 54, 55.
- **Lokaler Host:** `local-discovery-host.js` setzt das bestehende `createLocalDiscovery` (alter Spielstand, Entscheidung 52) zusammen. Erlaubt: anlegen, überarbeiten, beantworten, einordnen, Forschung beginnen. Im Spiel wird er nur installiert, wenn die Forschungslaufzeit ausgeliefert ist (verzögerte Prüfung im Zauberbuch); ein ausdrücklich installierter Host wird nie ersetzt. `createSealer`/`installer` unverändert nach `native-sealer.js` verschoben, damit der Browser die Kampflaufzeit nicht laden muss.
- **Offene Gates (ehrlich):** „Forschungsabschlüsse prüfen“ und alle späteren Stufen bleiben gesperrt. Der Forschungsabschluss verlangt `registry.complete`, der Katalog ist unvollständig (35 ungetypte Einträge). Balancing, Simulation, Review, Vorschlagsversand und persönliche Freischaltung brauchen Host-Nachweise, die lokal nicht existieren. Ein Held ohne bekannten ausführbaren Zauber (z. B. Startkerne, alle ungetypt) erhält außer der Schule keine Bausteine.
- Tests: `native-discovery-host.contract.mjs` (Paket gegen echtes Spiel: Ablauf, Auftrag ARC-011 zu Wächterrune, Werkstattlauf mit Kosten und Forschungs-XP, Replay, veralteter Stand, gesperrte Stufen, keine Spoiler, Lücke ohne bekannten Zauber) und `native-discovery-browser.contract.py` (echter mobiler Spieltest bis zur Werkstattkarte und Neuladen).

## 58 · Alte Kernzauber überführt, Unterricht beginnt mit dem einfachsten Kern (16.12.2026, Freigabe des Autors)

Vom Autor freigegeben (16.12.2026, 09:22/09:29): die alten Zauber überführen; im Unterricht zuerst ein einfacher Kern; Unterrichtsdauer unverändert.

- **Überführung:** Die 35 ursprünglichen Spielkerne (Funke, Frostsplitter, Arkanschild …) erhalten ein getyptes Katalogprofil, abgeleitet ausschließlich aus ihren Spieldaten (native-standard.js: Art, Ziel, Element, Zustand; beim Wirken; Kampf). Ausführer ist der bestehende native Zauberweg (spellStats, payCost, cast) – wie bei den 10 klassischen Element-Fusionen. Keine neuen Werte, keine Balanceänderung. Katalog: 207/207 getypt.
- **Unverändert gesperrt:** Die Spellcraft-Laufzeit und die Szenariomatrix führen diese Kerne nicht aus (UNSUPPORTED_OPERATION / UNKNOWN_SCENARIO_REQUIREMENTS bleiben geprüft). Persönliche Freigaben bleiben previewOnly ohne Rangabbildung (Entscheidung 45). Der Katalog bleibt `complete:false`, bis Rangabbildung und Ausführungsnachweis über den echten Host vorliegen. Damit bleibt auch der Discovery-Forschungsabschluss gesperrt.
- **Folge für Discovery:** Ein neuer Held erhält Bausteine aus seinen Startkernen (Entscheidung 57, Weg 1). Schutz- und Ablenkungskerne (shield, deflect) zählen als Gegenmaßnahmen.
- **Unterricht:** Jedes Fach lehrt zuerst den einfachsten Kern (geringste Manakosten laut Spieldaten, bei Gleichstand bisherige Reihenfolge). Elementarmagie: Klingensturm, Hexblitz, Sturmruf, Feuerball. Natur: Tiergeist, Heiliges Licht, Dornen. Verbotene Künste: Blutpakt, Todesgriff, Leerenblick. Übrige Fächer unverändert. Dauer unverändert (3 erfolgreiche Stunden à 2 Spielstunden).
- **Zusatzunterricht bei den Professoren** (Autor 16.12.2026, 09:35): ab Akademie-Ruf **35** („soll herausfordernd bleiben“), für jede Herkunft, im Arkanum zu den Unterrichtszeiten; zählt gemeinsam mit dem Unterricht (höchstens zwei Stunden am Tag), Ablauf wie der Unterricht (Probe Arkanes Wissen SG 12, 3 Lernpunkte je Durchbruch). Zuordnung der Schulen zu den Lehrkräften wie im Forschungsentwurf (Entscheidung 46), also Runenmagie bei Magister Corvin Hale. 17 Schulen; Belohnung der einfachste noch unbekannte native Kern der Schule (geringste Manakosten), danach vertieftes Verständnis wie beim Unterricht. Chronomantie und Kraftwirken behalten ihre eigenen Zugänge. Die Tabelle im Spielcode wird per Vertrag gegen Entwurf und Spieldaten geprüft.
- Tests: Zähltests auf 207 getypt aktualisiert, native Kerne weiterhin von Laufzeit und Szenarien abgewiesen (auch in den Matrixverträgen ausgenommen, da eigener Ausführer); `lesson-order.contract.cjs` (echter Unterrichtscode: Reihenfolge, Professorentabelle gegen Entwurf, Zugang ab Ruf 35, Belohnung); Discovery-Verträge um Startkerne erweitert.

## 59 · Rang alter Kerne, vollständiger Katalog, Wiederentdeckung (16.12.2026, Freigabe des Autors)

Vom Autor freigegeben (16.12.2026, 09:51–10:22): persönlicher Rang alter Kerne = vorhandene Meisterschaft, mindestens I; nach gelösten Forschungslektionen eine experimentelle, widerrufbare Fassung; sie ist der passende bestehende Zauber, den der Held noch nicht kennt; Katalog nach bestandenen Tests vollständig.

- **Schritt 1 (#202):** native-standard `personalRank` (Meisterschaft 0–IV aus Kern-XP nach Entscheidung 45, mindestens I), an allen Schwellen für alle 35 Kerne im echten Spiel geprüft. Katalog `complete:true`, beim Aufbau erzwungen (alle Einträge getypt mit Ausführer, alle nativen Kerne mit Rangabbildung).
- **Forschungsabschluss lokal:** Der lokale Host bietet „Forschungsabschlüsse prüfen“ nur, wenn alle verpflichtenden Lektionen dieses Eintrags und Plans abgeschlossen sind. Jeder Abschluss wird mit dem Original-Lösungsadapter erneut geprüft (keine vom Aufrufer gelieferten Ergebnisse). Discovery-Aufträge enthalten nur noch strukturierte Lektionen (die drei skalaren Referenzversuche liefern keinen Discovery-Abschlussnachweis).
- **Wiederentdeckung:** Nach dem Forschungsabschluss vergleicht der Host den Mechanismus des Entwurfs (Discovery-Fingerabdruck) mit den nativen Kernen. Gibt es einen passenden Kern, den der Held nicht kennt, kann er ihn „wiederentdecken“; bei mehreren der einfachste (geringste Manakosten, dann Katalogreihenfolge, wie Entscheidung 58). Der Kern kommt zu den Kernen des Helden, der fertige Zauber ins Zauberbuch (wie beim Unterricht, höchstens 6 Zauber), markiert als „experimentell“. Eintrag `spellcraft.rediscoveries` im bestehenden Spielstand, eine native Transaktion; nur hierfür darf die Grenze des bestehenden Spielstands zusätzlich `spells` ändern.
- **Widerruf:** Wird die Entdeckung überarbeitet oder neu beantwortet, verschwindet der Eintrag, oder ändert sich das Profil des Kerns im Katalog, wird genau das Hinzugefügte entfernt (Kern nur, wenn er durch die Wiederentdeckung kam; nur der erzeugte Zauber).
- **Kein Treffer:** Die Entdeckung gilt als erforscht. Ein Entwicklervorschlag ist lokal nicht möglich (Versand braucht den Server); bleibt offen.
- **Unverändert gesperrt:** persönliche Freigaben über `grantExperiment` (Capabilities bleiben Prototyp; die Wiederentdeckung nutzt den normalen nativen Kernweg, nicht den persönlichen Berechtigungsweg). Balancing, Simulation, Review und Versand.
- Tests: `native-rediscovery.contract.mjs` (Paket gegen echtes Spiel: Abschluss erst nach allen Lektionen, Wiederentdeckung Feuerball aus Funke, Replay, Speichern, Widerruf bei Überarbeitung, kein Treffer bei bekannten Kernen) und `native-rediscovery-browser.contract.py` (echter mobiler Spieltest: Liber Inventorum → Wiederentdecken → experimenteller Zauber im Zauberbuch → Neuladen).

### Nachtrag 59 – offene Punkte (vom Autor delegiert, 16.12.2026, 10:59)

- **Kein Treffer → kein lokaler Entwicklervorschlag.** Der Vorschlagsversand braucht Server, Prüfnachweise und öffentliche Redaktion (Entscheidungen zum Outbox-/Gateway-Weg). Lokal bleibt die Entdeckung „erforscht“ im Liber Inventorum; der Spieler kann sie überarbeiten und erneut erforschen. Kein Platzhalter-Vorschlag im Spielstand.
- **Wiederentdeckung nur für die 35 nativen Kerne.** Die klassischen Element-Fusionen bleiben beim Fusionsweg des Spiels (Akademie, Materialien, Erfolgschance); eine Wiederentdeckung würde diese Kosten umgehen. Die übrigen Spellcraft-Profile (65 persönliche Profile) bleiben previewOnly, bis ihr persönlicher Lebenszyklus je Familie im echten Spiel nachgewiesen ist; erst dann wird die Wiederentdeckung je Engine erweitert. Capabilities bleiben Prototyp.

## 60 · Persönliche Spellcraft-Zauber im echten Kampf, Familie 1: Elementschilde (16.12.2026, Freigabe des Autors)

Vom Autor freigegeben (16.12.2026, 11:31/12:13): mit den Spellcraft-Familien beginnen, „richtig integrieren“, jede bestandene Familie mergen und live schalten.

- **Engine im Browser:** `data/spellcraft-combat-engines.js` wird von `ports/build-combat-engines.cjs` deterministisch aus dem unveränderten `shield_engine.js` (mit Abhängigkeiten) erzeugt und als klassisches Skript geladen, weil der Schadensweg synchron ist. Manapreise je Profil und Rang stammen beim Bau aus dem Original-`fusion_engine.quote` (Harmonie 50 wie bei jeder nativen Fusion). `--check` in verify verhindert eine veraltete Datei.
- **Zugang:** Eine Fusions-Entdeckung mit genau zwei Kernen ergibt nach dem Forschungsabschluss die bestehende Fusion genau dieser zwei Kerne (ungeordnet), wenn sie zu einer im Kampf ausführbaren Familie gehört und der Held sie noch nicht hat. Rang = vorhandene Fusionsmeisterschaft, mindestens I (Entscheidung 59). Eintrag `spellcraft.personal` im bestehenden Spielstand; kein nativer Kern, kein Zauberbuch-Eintrag des alten Systems. Für Kernpaare bietet der Fragenkatalog alle bekannten Kerne an (Fusionen verbinden Schulen), nie unbekannte.
- **Kampf:** Im Zaubermenü erscheint der persönliche Zauber als „experimentell“. Wirken kostet den Originalpreis über `payCost`, erzeugt den Schild mit `shield_engine.make` (Punkte 10/14/18/22, Dauer Rang+1 Heldenzüge) in `combat.spellcraftShield` mit Herkunft. Eingehender Schaden wird zuerst über `shield_engine.absorb` (Elementfaktor, Erde gegen Nahkampf, Wind gegen Fernkampf) abgefangen, danach greift der native Schild wie bisher. Ein Wiederwirken ersetzt den eigenen Schild.
- **Widerruf:** wie Entscheidung 59; da Discovery-Schritte nur außerhalb des Kampfs möglich sind, gibt es dabei keinen aktiven Schild.
- **Nicht freigeschaltet:** alle übrigen Familien; `grantExperiment`; Capabilities bleiben Prototyp.
- Tests: `personal-combat.contract.cjs` (echter Kampfcode: Preise und Schilde gegen die Original-Engine für alle 10 Profile, Absorption und Dauer, Reihenfolge vor dem nativen Schild, Fehlerfälle, Speicherform), `native-rediscovery.contract.mjs` (Fusion Arkanschild + Funke → Flammenschild, Widerruf) und `native-personal-browser.contract.py` (echter mobiler Spieltest: Zauberbuch, Kampf, Wirken, Absorption, Neuladen im Kampf).

## 61 · Spellcraft-Familie 2: Arkane Stärkung (16.12.2026, Freigabe des Autors „alle Familien durchziehen“)

- **Befund:** Von den Spellcraft-Fusionen sind nur 17 aus Spielkernen bildbar; alle übrigen brauchen einen der 24 Spellcraft-Kerne, die bisher nicht lernbar waren. Deshalb gehört zu jeder Familie (1) die Ausführung im echten Kampf und (2) die Lernbarkeit ihres Kerns im Zusatzunterricht der zuständigen Professorin bzw. des Professors (Entscheidung 58, Zuordnung aus Entscheidung 46; einfachster Kern zuerst nach Manakosten). Ein Spellcraft-Kern wird erst lehrbar, wenn seine Familie im Kampf getestet ist.
- **Arkane Stärkung (012)** wird bei Meisterin Liora Vane (Verzauberung) nach Verwirrung gelehrt und als persönlicher Spellcraft-Zauber gespeichert (`spellcraft.personal`, Quelle Unterricht, nicht experimentell, Rang I, von Discovery nie entzogen). Im Kampf wählt der Held das Attribut (die sechs Varianten der Engine).
- **Fusionen:** Titanengestalt (Stärke), Schnelligkeit des Sturms (Geschick), Segen der Lebenskraft (Konstitution mit Regeneration des Rangs je Heldenzug) und Arkane Erleuchtung (Intelligenz), erreichbar über eine Fusions-Entdeckung aus Arkaner Stärkung und dem zweiten Kern. Titanenhand bleibt gesperrt (verlangt eine Ätherische Hand, ein Konstrukt).
- **Regeln aus der Engine:** Bonus und Dauer je Rang aus `strengthening_engine.rules` (2/2/4/4/6, 2/3/3/4/5 Runden), Preise aus `fusion_engine.quote` bzw. `spellcraft.inspect`; stärkere Wirkung ersetzt, gleich starke wird erneuert (eigene neue Wahl gilt als Wechselwunsch), schwächere ändert nichts, Mana wird wie in der Engine trotzdem bezahlt. Der Bonus wirkt nur im laufenden Kampf über die Funktion der effektiven Attribute des Spiels (Proben, Angriffe); Grundwerte und Lebenspunkte-Maximum bleiben unverändert („keine Grundwert-Mutation“ der Engine).
- Bekannte Kerne für Discovery schließen persönliche Spellcraft-Kerne ein.
- Tests: Regeltabellen gegen die Engine, alle vier Fusionen auf Rang I und IV (Kosten, Bonus, Dauer, Regeneration), Kern mit Attributwahl und Stapelregeln, Unterricht (Reihenfolge und Speicherung), Wiederentdeckung Titanengestalt, Browser-Kampftest mit Attributwahl.

## 62 · Spellcraft-Kerne gelegentlich käuflich (16.12.2026, Vorgabe des Autors, Details delegiert)

Vorgabe des Autors (13:08): „Zauberkerne sollte man auch ab und zu erwerben können.“ Native Kerne sind im Arkanum schon dauerhaft käuflich; neu sind die Spellcraft-Kerne.
- Im Arkanum erscheint unter „Heute im Angebot: Spellcraft-Kerne“ jeder Spellcraft-Kern, dessen Familie im Kampf läuft und den der Held noch nicht hat, an etwa jedem dritten Tag. Das Angebot ist je Spieldurchlauf und Tag fest (Neuladen würfelt nicht neu).
- Preis wie bei nativen Kernen: Manakosten des Kerns × 1250, für Nicht-Novizen doppelt (Arkane Stärkung: 3 Mana → 3750 bzw. 7500 Kupfer).
- Gekaufte Kerne sind persönliche Spellcraft-Zauber (Quelle Laden, nicht experimentell, Rang I), wie im Unterricht gelernte; Discovery entzieht nur eigene Wiederentdeckungen.
- Tests: Häufigkeit über 300 Tage, Stabilität je Tag, Preis, Kauf und Speicherung, kein Angebot bei bekanntem Kern.

## 63 · Spellcraft-Familie 3: Segen der Vitalität und Lebensbastion (16.12.2026)

- **Segen der Vitalität (019)** wird bei Alt-Druide Hesper Moos (Lichtmagie) nach Segensklinge und Heiligem Licht gelehrt und gelegentlich im Arkanum angeboten (Entscheidung 62). Im Kampf: Maximum und aktuelle Lebenspunkte steigen um den Bonus der Engine (5/8/12/16/20), Dauer 5/6/7/8/10 Heldenzüge. Ein stärkerer neuer Segen derselben Art erhöht den Bonus (ohne neue Lebenspunkte), die Dauer wird auf das Maximum gesetzt; ein anderer Segen ist blockiert (kein Manaverbrauch). Ende nach Ablauf oder mit dem Kampf, gleich auf welchem Weg er endet: Die zusätzlichen Lebenspunkte verfallen, mindestens 1 LP bleibt (`vitality_engine.end`).
- **Lebensbastion** (Fusion mit Arkanschild, über Discovery): zusätzlich ein Bastionsvorrat von ⌊Maximum/4⌋ (`bastionBudget`).
- **Schadensreihenfolge wie `damage_engine`:** Widerstand → Fusionsschutz (`fusion_rules.absorb`: Titanengestalt fängt bis zu ihrem Rang ab, dann die Bastion) → Elementschild → nativer Schild. Damit wirkt Titanengestalt jetzt wie in der Engine auch als Schadensminderung (Nachtrag zu 61).
- **Gesperrt:** Segen der Standfestigkeit (Betäubungs-/Stoßresistenz), Segen des Lichts (Kontakt mit Untoten) und Gemeinschaft des Lebens (braucht Partner) — die Engine liefert hierfür nur Modifikatoren für Host-Ereignisse, die der native Kampf nicht definiert; ebenso die Bewegungs- und Denkproben-Modifikatoren von Schnelligkeit des Sturms und Arkaner Erleuchtung (ihr Attributbonus wirkt).
- Tests: Regeltabellen, Segen auf Rang I und V inklusive Ablauf und Kampfende, Erneuerung, Bastion vor Elementschild, Titanengestalt-Abzug, Unterricht und Angebot, Wiederentdeckung Lebensbastion, Browsertest bis Kampfende.

## 64 · Wirkung der Segens- und Stärkungsmodifikatoren (16.12.2026, gemeinsam mit dem Autor geklärt, 15:11)

- **Befund (Korrektur zu 63):** Die Ereignisse gibt es im nativen Kampf: Der Held kann betäubt und verschoben werden (je mit Prozentwiderstand), Gegner sind als untot markiert, der Held hat ein Bewegungsbudget. `fusion_rules.modifiers` liefert jeweils nur eine Stärke in Höhe des Rangs; deren Bedeutung im Spiel war offen und ist eine Regelentscheidung des Autors.
- **Segen der Standhaftigkeit** (Vitalität + Steinhaut): +10 % je Rang auf den vorhandenen Widerstand gegen Betäuben und gegen erzwungene Bewegung, solange der Segen wirkt.
- **Segen des Lichts** (Vitalität + Heiliges Licht): Berührung in beide Richtungen. Trifft ein Untoter den Helden im Nahkampf oder trifft der Held einen Untoten im Nahkampf, erleidet der Untote Lichtschaden in Höhe des Rangs (über `hitEnemy`, Resistenzen gelten).
- **Schnelligkeit des Sturms:** zusätzlich zum GES-Bonus +1 Bewegungsfeld, ab Rang III +2.
- **Arkane Erleuchtung:** bleibt beim INT-Bonus; der Denkproben-Zusatz wirkt erst, wenn es Denkproben im Kampf gibt.
- **Weiter gesperrt:** Gemeinschaft des Lebens (der Begleiter hat im Kampf keine Lebenspunkte, auf die Schaden verteilt werden könnte) und Titanenhand (braucht die beschworene Hand, Kern 006). Beide hängen an späteren Familien, nicht an einer Regelfrage.
- Tests: `personal-combat.contract.cjs` (Widerstand gegen Betäuben und Verschieben je Rang, Lichtkontakt im echten Gegnerzug und beim eigenen Nahkampftreffer, nur Untote, Bewegungsbudget Rang I–IV, Erleuchtung ohne Bewegungsbonus).


## 65 · Kernrang durch Anwenden und Spellcraft-Familie 4: Gestaltwandlung (16.12.2026, gemeinsam mit dem Autor geklärt)

- **Kernrang (Autor: „Durch Anwenden, wie native Kerne“):** Gelernte und gekaufte Spellcraft-Kerne (Arkane Stärkung, Segen der Vitalität, Gestaltwandlung) steigen wie native Kerne. Jedes erfolgreiche Wirken des Kerns gibt einen Punkt Kern-Erfahrung im nativen Speicher (`hero.coreXp`); Rang = native Meisterschaft 0–IV aus `coreRank`, mindestens I (`native-mastery-min-1`, Entscheidung 58). Rang V bleibt vorerst aus. Gilt rückwirkend für die Familien 2 und 3.
- **Gestaltwandlung (G-023)** wird bei Alt-Druide Hesper Moos (Druidentum, laut Forschungsentwurf vor Verwandlung) nach Naturheilung und Dornen gelehrt und gelegentlich im Arkanum angeboten, jeweils erst wenn die Engine-Voraussetzungen erfüllt sind: Tiergeist III und Steinhaut II (native Meisterschaft, mindestens I).
- **Aus der Engine:** Gestalten Katze, Wolf, Rabe, Bär mit ihren Werten; verfügbar, wenn Gestaltrang ≤ Kernrang; Fusionen brauchen Kernrang ≥ Fusionsrang + 1; Sturmflügel nur in fliegender Gestalt. Dauer 3/4/5/6 Heldenzüge, Preise aus `spellcraft.inspect` bzw. `fusion_engine.quote`. Keine zweite Lebensleiste. In Tiergestalt keine Waffen, Zauber, Gegenstände und kein Sprechen (Verhandeln, Gesprächspause); Herkunftsfähigkeiten ruhen ebenfalls, weil sie Waffen- oder Zauberangriffe sind. Gepanzerte Tiergestalt: Panzervorrat 10/14/18/22 nach dem Elementschild, vor dem nativen Schild. Wildnisgestalt: Regeneration in Höhe des Rangs je Heldenzug. Die Verwandlung endet nach ihrer Dauer, bei 0 LP oder mit dem Kampf.
- **Vom Autor festgelegt (Rasterkampf):** Bewegung = Hälfte des Engine-Werts, aufgerundet (Katze 3, Wolf 3, Rabe 4, Bär 2 Felder). Natürlicher Angriff wie eine Nahkampfwaffe: W20 + besserer Modifikator aus Stärke/Geschick der Gestalt + Übungsbonus gegen RK, Schaden nur die Würfel der Gestalt (bei natürlicher 20 doppelt). Getragene Rüstung und passive Gegenstandsboni wirken weiter. Schattenpelz: Der erste Gegnerangriff jeder Gegnerrunde hat Nachteil. Flug ignoriert Geländekosten, Höhen und Hindernisse unterwegs; Landen nur auf freien Feldern, Einheiten blockieren weiter.
- **Nicht umgesetzt:** Gestaltwechsel auf Rang V (Rang V gibt es noch nicht), Verwandlung außerhalb des Kampfs (Weltminuten), Heimlichkeit und Wahrnehmung der Gestalten (keine Kampfwirkung).
- Tests: `personal-combat.contract.cjs` (Tabellen gegen die Engine, Kernrang aus Kern-Erfahrung, Gestalten je Rang, Attribute, Bewegung je Gestalt, Dauer, Sperren, natürlicher Angriff inkl. Krit und Patzer, Fusionsrang, Panzer nach Elementschild, Flug über Deckung, Regeneration, Tarnung je Gegnerrunde), `lesson-order.contract.cjs` (Druidentum, Voraussetzungen für Unterricht und Laden), `native-rediscovery.contract.mjs` (Gestaltwandlung + Trugbild → Schattenpelz), Browsertest (Wolf über das Menü, Waffen gesperrt, natürlicher Angriff).

## 66 · Offene Fragen nach Familie 4 und Vorgaben für die Erkenntnis-Familie (16.12.2026, gemeinsam mit dem Autor geklärt, 17:13)

- **Herkunftsfähigkeiten in Tiergestalt:** Reine Haltungen bleiben erlaubt (Schildwall, Kampfrausch, Bärengeist, Kriegsbanner, Riposte-Haltung); alle anderen ruhen. Die Riposte trifft in Tiergestalt mit den Würfeln der Gestalt; Waffenkonter von Gegenständen (Meisterduellant) lösen in Tiergestalt nicht aus. *Umgesetzt.*
- **Rang V:** bleibt vorerst gesperrt, bis der Autor ihn gestaltet.
- **Gestaltwandlung in der Geschichte:** erlaubt, mit DM-Unterstützung. Dauer in Weltminuten aus der Engine (10/20/30/45 je Rang). Heimlichkeit und Wahrnehmung der Gestalt sind Probenboni (Katze +5/+2, Wolf +2/+4, Rabe +3/+5, Bär −4/+2), Stärke und Geschick wie im Kampf; keine Sprache, keine Gegenstände. *Noch umzusetzen.*
- **Erkenntnis-Familie: im Kampf und in der Geschichte.**
  - Im Kampf zeigen die Zauber echte Spielwerte: Spektralanalyse Element, Resistenzen und Schwächen; Struktursicht Rüstungsklasse und Schild; Vitalanalyse LP und Zustände; Illusionsanalyse und Blick durch den Schleier Schleier und Trugbilder; Lebenssinn lebend oder untot und grobe LP; Sphärenradar Stufe und Rolle aller Gegner in Reichweite. Reichweite und Zielzahl aus `fusion_rules.insightLimits`.
  - Nur in der Geschichte: Entschlüsselung, Sphärenmikroskopie, Hextech-Sensorik, Sphärenblick, Ruf des Lebens.
  - **Spoiler-Grenze:** Der DM enthüllt nur, was in der aktuellen Szene schon angelegt ist (Personen, Gegenstände, Spuren), nie künftige Ereignisse, Pläne oder Wendungen.
  - **Arkane Analyse (ERK-01):** Material, Element und Verzauberungen je Rang; Flüche bleiben der meisterhaften Analyse vorbehalten.
  - **Sphärensensorik (ERK-02):** im Kampf alle Gegner im Sensorradius samt Schleiern sichtbar. **Sphärenortung (ERK-03):** nur in der Geschichte, Richtung zu einem bekannten Ort oder einer bekannten Person, spoilerfrei.
  - *Noch umzusetzen.*
- **Gemeinschaft des Lebens:** bleibt gesperrt, bis Begleiter eigene Lebenspunkte haben.

## 67 · Spellcraft-Familie 5, Teil 1: Erkenntnis im Kampf (16.12.2026, nach Entscheidung 66)

- **Kerne:** Meisterin Liora Vane (Erkenntnis, Forschungsentwurf) lehrt nach dem Jägermal Arkane Analyse (ERK-01), Sphärensensorik (ERK-02, verlangt Arkane Analyse) und Sphärenortung (ERK-03, verlangt Sphärensensorik II); Voraussetzungen und Preise aus der Engine, Laden wie Entscheidung 62. Spellcraft-Kerne als Voraussetzung zählen über den persönlichen Eintrag und ihre Kern-Erfahrung.
- **Im Kampf (Vorgabe 66):** Spektralanalyse, Struktursicht, Vitalanalyse, Illusionsanalyse (ein Ziel direkt nebenan in Sicht) sowie Blick durch den Schleier, Lebenssinn und Sphärenradar (Rang+1 nächste Gegner in 2+Rang Feldern Sicht) aus `fusion_rules.insightLimits`. Die Ergebnisse stehen im Kampflog; erkannte Schleier zeigen Art und Stufe am Gegner. Sphärensensorik: Sensorradius und Dauer aus `perception_engine.rules`, deckt in jedem Heldenzug die Schleier aller Gegner im Radius auf. Ein Zauber ohne gültiges Ziel kostet nichts.
- „Trugbilder“ als eigene Gegnerart gibt es im nativen Kampf nicht; die Illusionszauber zeigen den Schleier.
- **Noch nicht im Kampf wirkbar (Teil 2, Geschichte):** Arkane Analyse, Sphärenortung, Entschlüsselung, Sphärenmikroskopie, Hextech-Sensorik, Sphärenblick, Ruf des Lebens. Sie stehen im Zauberbuch mit „außerhalb des Kampfes“.
- Nebenbei korrigiert: Das Zauberbuch beschreibt jede Familie richtig (vorher hießen Standhaftigkeit und Licht „Segen mit Bastion“, die Gestaltwandlung „Verstärkung nach Wahl“) und zeigt den Rang aus der Kern-Erfahrung.
- Tests: `personal-combat.contract.cjs` (Tabellen gegen die Engine, Einzelziel mit Reichweite und echten Werten, Flächenziele exakt nach Reichweite/Zielzahl, Sensorik mit Rang aus Kern-Erfahrung und Dauer, Zauberbuch), `lesson-order.contract.cjs` (Reihenfolge und Voraussetzungskette), `native-rediscovery.contract.mjs` (Arkane Analyse + Heiliges Licht → Spektralanalyse), Browsertest (Sensorik über das Menü, Schleier-Chip, Zauberbuch).

## 68 · Spellcraft-Familie 5, Teil 2: Spellcraft außerhalb des Kampfes (16.12.2026, Umsetzung von 66)

- **Ort:** Das bestehende Menü „Zauber wirken“ der unteren Leiste (wie Funke außerhalb des Kampfes, Hinweis des Autors 19:24) bekommt einen Abschnitt „Spellcraft“ mit allen Erkenntnissen, Arkane Analyse, Sphärenortung und der Gestaltwandlung samt Fusionen. Das Feld „Worauf oder wie?“ gilt auch hier. Kampf-Familien (Schilde, Stärkung, Segen, Sensorik) bleiben im Kampf.
- **Erkenntnisse und Sphärenortung:** Kosten wie im Kampf, Rang aus Kern-Erfahrung, Reichweite aus `insightLimits` als Szenenangabe. Der DM bekommt eine verbindliche **Spoiler-Grenze** (Entscheidung 66): nur was in der Szene schon angelegt ist; nie künftige Ereignisse, Pläne, Absichten, Geheimnisse der Handlung, Wendungen oder verdeckte Flüche; bei unbekanntem Ziel, leerer Szene oder drohendem Spoiler bleibt der Zauber ohne klares Ergebnis. Ortung und Ruf des Lebens: nur Richtung bzw. Lebenszeichen, keine Entfernung, kein Weg, kein Ort.
- **Arkane Analyse:** vom Spiel selbst aufgelöst, ohne DM, 10 Minuten. Rang I Material und Grundwirkung, II Elemente und Affinitäten, III Struktur (Fassungen, Verstärkung), IV Verzauberungen. Flüche werden nie gezeigt und nicht aufgedeckt.
- **Gestaltwandlung in der Geschichte:** Gestalten wie im Kampf, Dauer in Weltminuten aus der Engine (10/20/30/45 je Rang). Heimlichkeit und Wahrnehmung der Gestalt als Probenbonus „Tiergestalt“, Stärke und Geschick wie im Kampf. Gesperrt: Zaubern (Menü, freie Eingabe, Enthüllung) und Gegenstände benutzen; der DM erhält solange den Hinweis „kann nicht sprechen, keine Gegenstände, nicht zaubern“. Die Gestalt endet nach Ablauf der Zeit.
- **Selbst entschieden (Autor: offene Punkte selbst entscheiden):** Ist die Gestalt beim Kampfbeginn noch aktiv, geht der Held in dieser Gestalt in den Kampf, mit der Kampfdauer seines Rangs (die Engine kennt dieselbe Wirkung mit Runden- und Weltminutendauer).
- Tests: `story-spells.contract.cjs` (Menüauswahl, Kosten, DM-Anfrage mit Wirkung, Reichweite und Spoiler-Grenze bis in den Prompt, Ortung, Analyse je Rang ohne Fluch, Story-Gestalt mit Proben, Sperren, DM-Kontext, Ende und Übergang in den Kampf), Browsertest (Menü „Zauber wirken“ mit Sphärenortung und Gestaltwandlung).

## 69 · Kampf-Familien erzählerisch außerhalb des Kampfes (16.12.2026, Vorgabe des Autors 19:58)

- Elementschilde, Arkane Stärkung und ihre Fusionen, Segen der Vitalität und seine Fusionen sowie Sphärensensorik stehen im Menü „Zauber wirken“ und wirken dort **erzählerisch wie ein nativer Zauber** (`castOutside`): Kosten werden bezahlt (Rang aus Kern-Erfahrung), der DM erzählt, keine Spielwerte, keine dauerhaften Folgen, keine Kern-Erfahrung (wie native Zauber außerhalb des Kampfes).
- Tests: `story-spells.contract.cjs` (Menü, Kosten, DM-Anfrage, kein Segen und kein Schild außerhalb des Kampfes).

## 70 · Spellcraft-Familie 6: Imperativer Impuls (16.12.2026, gemeinsam mit dem Autor geklärt, ab 19:58)

- **Lernen:** Meisterin Liora Vane (Verzauberung, Forschungsentwurf) lehrt Imperativer Impuls (018) nach Verwirrung und Arkaner Stärkung, sobald Verwirrung Rang II erreicht (Engine-Voraussetzung); Laden wie Entscheidung 62. Rang durch Anwenden.
- **Aus der Engine:** Ein Befehl bestimmt den nächsten Zug des Ziels. Reichweite Rang+2 Felder; Befehle je Rang (I Halt, Komm; II Flieh, Knie; III Lass fallen, Schweig; IV Öffne, Schließe, Sieh weg; V Schlaf); derselbe Befehl 2 Runden nicht erneut auf dasselbe Ziel; je Ziel ein Befehl. Fusionen: Stimme der Autorität (Widerstand um den Rang erschwert), Flüsterbefehl, Schreckensbefehl (nur Flieh, Halt, Knie), Zeitgebot, Instinktbefehl (nur Flieh, Halt, Komm); Imperative Wächterrune und Sphärenflüstern nur in der Geschichte.
- **Vom Autor festgelegt:** Widerstand W20 + Gegnerstufe (+2 Elite) gegen SG 10 + Rang + Charisma-Modifikator des Helden; Bosse und Untote immun (Untote ohne eigenen Willen). Mana wird auch bei Widerstand verbraucht. Im Rasterkampf: Halt = bleibt stehen, kein Angriff; Komm = kommt heran, kein Angriff; Flieh = entfernt sich so weit wie möglich; Knie = verliert den Zug, der nächste Angriff gegen ihn hat Vorteil; Lass fallen = kein Angriff in diesem Zug; Schweig = keine Spezialfähigkeit, normaler Angriff erlaubt; Schlaf = verliert den Zug, wacht bei Schaden auf.
- **In der Geschichte (Autor: „Mit Probe, DM erzählt“):** über das Menü „Zauber wirken“; das Spiel würfelt den Widerstand (Zielstufe = Heldenstufe, wie bei Gegnern ohne Stufe), der DM erzählt. Verbindlich: Hauptfiguren der Handlung, Untote und willenlose Wesen sind immun; der Befehl bestimmt nur die nächste Handlung, nie etwas Selbstgefährdendes oder Verbotenes; Spoiler-Grenze aus Entscheidung 68.
- Schlaf (Rang V) bleibt mit Rang V gesperrt.
- Tests: `personal-combat.contract.cjs` (Tabellen gegen die Engine, Reichweite, Kosten, Widerstand an der SG-Grenze, Elite, Wiederholungsschutz, ein Befehl je Ziel, Boss/Untote, Stimme der Autorität, alle Kampfbefehle im echten Gegnerzug, Schlaf endet bei Schaden), `story-spells.contract.cjs` (Probe und DM-Grenzen, Wächterrune, Schreckensbefehl-Grenzen), `lesson-order.contract.cjs`, `native-rediscovery.contract.mjs` (Schreckensbefehl), Browsertest (Halt über das Kampfmenü).

## 71 · Spellcraft-Familie 7: Illusionen (16.12.2026, gemeinsam mit dem Autor geklärt, ab 22:14)

- **Lernen:** Illusion (Forschungsentwurf: Trugbild, 001, 007, V-024): Trugzwilling (001) ab Trugbild III, Sphärentrug (007) ab Trugbild IV (Engine-Voraussetzungen, native Meisterschaft); Laden wie Entscheidung 62; Rang durch Anwenden. Unsichtbarkeit/Schleier (V-024) ist eine Variante des Trugzwillings (gleicher Kern, ab Rang II, Wahl beim Wirken).
- **Aus der Engine:** Trugzwilling 1 Doppelgänger (Rang V: 2), 3 Runden; Schleier 3 Runden, optische Heimlichkeit +Rang, eigene aktive Handlung beendet ihn; Sphärentrug Quadrat 3/3/5/5/7 Felder, Zentrum bis 6 Felder entfernt, 5 Runden, ohne materielle Wirkung; Weltdauer 10 bzw. 60 Minuten (Rang V: ein Tag), Sinneskanäle je Rang.
- **Vom Autor festgelegt (Rasterkampf):** Ein Doppelgänger fängt einen Gegnerangriff ab wie die vorhandenen Trugbilder und verschwindet ungenutzt nach 3 Runden (eigene Doppelgänger zuerst). Schleier: Fernkämpfer können den Helden nicht anvisieren, Nahkampfangriffe mit Nachteil; eigener Angriff oder Zauber beendet ihn. Sphärentrug: Gegner betreten die Fläche nicht freiwillig (Vorrücken und Ausweichen); wer beim Erscheinen darin steht, ist frei.
- **Selbst entschieden (Platzierung):** Die Fläche liegt auf der Linie zum gewählten Ziel und endet direkt davor, so dass das Ziel draußen bleibt.
- **In der Geschichte (Autor):** Schleier als Probenbonus Heimlichkeit +Rang für die Weltdauer; endet mit dem nächsten Zauber oder einem Kampf. Trugzwilling und Sphärentrug erzählt der DM mit den Sinneskanälen der Engine, ohne materielle Wirkung, mit der Spoiler-Grenze.
- **Nicht umgesetzt:** Unsichtbare Klinge (braucht Konstrukte); Bewegen, Sprechen und Sinnesrelay der Doppelgänger (Rang II–IV der Engine) im Rasterkampf ohne Wirkung.
- Tests: `personal-combat.contract.cjs` (Tabellen, Doppelgänger fängt Angriff, eigene zuerst, Ablauf; Schleier ab Rang II, Fernkampf unmöglich, Nahkampf mit Nachteil, endet beim eigenen Angriff; Sphärentrug-Fläche, Gegner betreten sie nicht, Innenstehende frei, Ablauf), `story-spells.contract.cjs`, `lesson-order.contract.cjs`, Browsertest (Schleier über das Kampfmenü).

## 72 · Spellcraft-Familie 8: Zeitstasis (16.12.2026, gemeinsam mit dem Autor geklärt, 23:10)

- **Zugang:** Zeitstasis ist die Fusion der nativen Chronomantie-Kerne Zeitriss und Zeitschleife; sie entsteht über Discovery (Chronomantie behält ihren eigenen Zugang, kein neuer Kern).
- **Aus der Engine:** Reichweite Rang+2 Felder in Sicht; nicht gegen Elite, Bosse oder geschützte Ziele (im Spiel: Kontrollschutz); jeder Gegner höchstens einmal pro Kampf in Stase (ein widerstandener Versuch zählt nicht); eine Stase des Helden zugleich; das Ziel setzt 1 Zug aus, ab Rang III 2 Züge; in Stase kein Handeln, keine Bewegung (auch kein Wegstoßen), kein Schaden; körperliche Zustände pausieren, magische laufen weiter.
- **Vom Autor festgelegt:** Widerstand W20 + Gegnerstufe gegen 10 + Rang + Intelligenz-Modifikator des Helden. Das Mana wird auch bei Widerstand verbraucht.
- **Selbst festgelegt (Zuordnung):** Als magische Zustände laufen Verflucht, Markiert, Verängstigt und Wahnsinn weiter; alle anderen pausieren.
- Außerhalb des Kampfes erzählerisch wie Entscheidung 69.
- Tests: `personal-combat.contract.cjs` (Tabelle gegen die Engine, Elite/Kontrollschutz, Widerstand an der SG-Grenze, Kosten, ausgesetzte Züge, kein Schaden, pausierter Brand, Dauer Rang III, einmal pro Kampf), `native-rediscovery.contract.mjs` (Zeitriss + Zeitschleife → Zeitstasis), `story-spells.contract.cjs`, Browsertest.

## 73 · Spellcraft-Familie 9: Arkane Nullzone und Gezielter Bann (17.12.2026, gemeinsam mit dem Autor geklärt, ab 06:40)

- **Zugang (Autor):** Die Engine verlangt für die Nullzone (004) Arkanschild V und Charakterstufe 10; da native Kerne bei Rang IV enden, genügt Arkanschild IV, dazu Stufe 10. Unterricht in Bannmagie, Laden wie Entscheidung 62, Rang durch Anwenden. Gezielter Bann (004 + Arkane Analyse) über Discovery.
- **Nullzone aus der Engine:** Quadrat mit Radius 1 (Rang IV: 2) um den Helden, ab Rang III wahlweise ortsfest; 3 Runden (ab Rang II: 4); 8 Mana; solange sie besteht, kann der Held nicht zaubern; Illusionen in ihr ruhen; eine Zeitstasis in ihr endet bzw. kann dort nicht entstehen.
- **Nullzone vom Autor:** Gegner in der Zone wirken keine Zauber (Heilen, Beschwören), nutzen keine Spezialfähigkeiten, greifen körperlich an; ihre Schleier und Schilde ruhen dort.
- **Gezielter Bann aus der Engine:** ein magischer Effekt in Rang+2 Feldern, Stärke höchstens Rang+1.
- **Gezielter Bann vom Autor:** gegen Gegner-Schleier, magische Gegnerschilde, Gegner-Verstärkungen und eigene magische Zustände (ohne Wurf); dazu Siegel, Runen und magische Fallen. Widerstand W20 + Stufe gegen 10 + Rang + INT-Mod.
- **Selbst festgelegt:** Stärke eines Schilds = Gegnerstufe (gewöhnlich 1, Elite 3, Boss 5); Stärke eines Schleiers = seine Stufe; magische Zustände wie Entscheidung 72 (Verflucht, Markiert, Verängstigt, Wahnsinn). Verstärkungen tragen Gegner im Spiel derzeit nicht; der Bann greift, sobald es welche gibt. Siegel, Runen und magische Fallen kommen nur in der Geschichte vor: über „Zauber wirken“ mit Wurf des Spiels (Heldenstufe) und DM-Erzählung; nur gewöhnliche Schutz-, Schließ- und Fallenzauber bis Stärke Rang+1, Siegel der Haupthandlung immun, Spoiler-Grenze.
- Nullzone außerhalb des Kampfes erzählerisch (Entscheidung 69).
- Tests: `personal-combat.contract.cjs` (Nullzone: Größe, Dauer, Zauberverbot, Gegnerzauber erstickt, körperlicher Angriff, Schild ruht, Rang IV ortsfest, Stase endet; Bann: Stärkegrenzen, eigene Zustände ohne Wurf, Widerstand an der SG-Grenze), `lesson-order.contract.cjs`, `story-spells.contract.cjs`, `native-rediscovery.contract.mjs`, Browsertest.

## 74 · Spellcraft-Familie 10: Gegenzauber und Sphärenkonter (17.12.2026, gemeinsam mit dem Autor geklärt, ab 07:55)

- **Zugang:** Gegenzauber (Nullzone + Sphärensensorik) über Discovery. Sphärenkonter (011 + Umlenkfeld) ist umgesetzt, aber erst erreichbar, wenn Kern 011 mit der Raum-Familie lernbar wird.
- **Aus der Engine:** Vorbereiten kostet den Zug und bindet den Fusionspreis bis zum nächsten eigenen Zug (ungenutzt: Rückgabe); ein Versuch, Erfolg wie Misserfolg verbraucht ihn; Reichweite Rang+2, Sicht, keiner in einer Nullzone, Zielstärke höchstens Rang+1; Probe W20 + Bonus + (Rang−1) gegen 10 + Stärke + Intelligenz-Mod der Quelle (natürliche 20 gelingt, 1 misslingt). Sphärenkonter nur gegen magische, nicht körperliche Angriffe; der Angriff trifft den Angreifer.
- **Vom Autor festgelegt:** Stärke nach Gegnertyp (gewöhnlich 1, Elite 3, Boss 5), Intelligenz-Mod der Quelle = Gegnerstufe / 4 (abgerundet); Bonus des Helden = Probenbonus Arkanes Wissen. Gegenzauber unterbricht Gegnerzauber (Heilen, Beschwören) und Element-Angriffe; Sphärenkonter wirkt nur auf Element-Fernangriffe.
- **Selbst festgelegt:** Kein Gegnerzauber gilt als „brillant“ (25 % Schutz der Engine), weil das Spiel keine kennt. Ist die Quelle zu stark oder außer Reichweite, wird die Reaktion nicht verbraucht.
- Außerhalb des Kampfes erzählerisch (Entscheidung 69).
- Tests: `personal-combat.contract.cjs` (Tabelle, Bindung und Rückgabe, Gegenzauber gegen Heilerin an der SG-Grenze, natürliche 1, gegen Feuerangriff im Gegnerzug, Elite über der Grenze, körperlicher Angriff zählt nicht; Sphärenkonter lenkt Blitz-Fernangriff zurück, Nahkampf nicht), `native-rediscovery.contract.mjs`, `story-spells.contract.cjs`, Browsertest.

## 75 · Spellcraft-Familie 11: Seuchenfluch (17.12.2026, gemeinsam mit dem Autor geklärt, ab 09:33)

- **Lernen:** Nekromantie (Forschungsentwurf: vor Voodoo) nach Todesgriff III (Engine-Voraussetzung); Laden wie Entscheidung 62; Rang durch Anwenden. Keine Fusionen.
- **Aus der Engine:** Berührung (direkt nebenan); Anfangsschaden, dann Schaden in jedem Zug des Trägers (Schatten), 5–8 Runden; jede Runde springt die Seuche mit 20–40 % auf berührende Nachbarn über (halber Schaden, halbe Dauer); Untote immun; keine Infektion in eine Nullzone oder während einer Zeitstasis; in Stase kein Schaden.
- **Vom Autor festgelegt:** Widerstand W20 + Gegnerstufe + Konstitutionsbonus nach Typ (gewöhnlich 0, Elite +2, Boss +4) gegen 10 + Rang + INT-Mod des Helden (Konstitution als Widerstandskraft). Die Seuche springt nur auf Gegner über, nie auf den Helden.
- **Selbst festgelegt:** Eine frisch übergesprungene Seuche wirkt erst ab der nächsten Runde (kein doppelter Schaden im selben Gegnerzug).
- **Korrosion** (015 + Giftklinge) folgt mit der Strukturen-Familie, weil Kern 015 (Arkane Desintegration) ein Strukturzauber ist.
- Außerhalb des Kampfes erzählerisch (Entscheidung 69).
- Tests: `personal-combat.contract.cjs` (Tabelle, nur Berührung, Widerstand an der SG-Grenze, Elite +2, Untote immun, Anfangs- und Rundenschaden, Übersprung nur auf Gegner mit halber Dauer, Ende), `lesson-order.contract.cjs`, `story-spells.contract.cjs`, Browsertest.

## 76 · Spellcraft-Familie 12: Konstrukte (17.12.2026, gemeinsam mit dem Autor geklärt, ab 11:18)

- **Lernen:** Arkane Waffenschöpfung (010) in Beschwörung nach Rattenschwarm (keine Voraussetzung); Ätherisches Späherauge (008) in Erkenntnis nach Jägermal II, nach Manakosten zwischen Arkaner Analyse und Sphärensensorik; Ätherische Hand (006) gehört zum Kraftwirken und wird nur bei Mutter Wispel (Hängende Werkstatt) gelehrt, nach den nativen Kraftwirken-Kernen und Kraftstoß III + Kraftzug III; nicht im Arkanum-Laden. Rang durch Anwenden (native Ränge enden bei IV; Rang V mit zweitem Konstrukt wird nicht erreicht).
- **Aus der Engine:** Hand 15–40 LP, Schlag 3–5 W8, Bewegung 3–6, Lenkweite 5–10 Felder, 4–6 Runden; Auge Bewegung 4, Sichtradius 5, 5 Runden (Geschichte: 25–500 m, 15–60 Minuten); Klinge 2W8 bis 4W8, Bewegung 3–5, Reichweite Rang + 5, 3–5 Runden. Ein Konstrukt je Held; in einer Nullzone untätig.
- **Vom Autor festgelegt:** Konstrukte handeln automatisch am Ende des Heldenzugs (auf das Ziel zu, dann handeln). Hand: Griff und Schlag; gehaltene Gegner bewegen sich nicht; Gegner greifen die Hand an. Auge in Kampf (deckt Schleier im Radius auf; Brennauge blendet; Verschleiertes Auge verborgen) und Geschichte (Erkundung über den DM mit Spoiler-Grenze). Klingen: Element-Hybride treffen mit ihrem Element, Zeitklinge verlangsamt, Bannklinge löst Schleier und Schild wie der Gezielte Bann, Trugklingen fangen einen Angriff ab, Wächterklinge schlägt herantretende Gegner, Unsichtbare Klinge ohne Zusatzwirkung.
- **Selbst festgelegt:** Griff-Widerstand wie beim Seuchenfluch (W20 + Stufe + Konstitution nach Typ gegen 10 + Rang + INT); Bosse werden nicht gegriffen, nur geschlagen; der Befreiungsversuch kommt im Zug des Gehaltenen (misslingt er: W4 − 1 Schaden, Engine). Die Hand hat RK 10; ein Gegner greift sie an, wenn sie ihn hält oder wenn er neben ihr steht, den Helden nicht erreicht und keinen Weg findet. Gegner laufen nicht durch Konstrukte. Brennauge blendet ein Ziel je Runde (Widerstand wie oben). Wächterklinge schlägt einmal je Runde. Außerhalb des Kampfes wirken Hand und Klingen erzählerisch (Entscheidung 69).
- Tests: `personal-combat.contract.cjs` (Tabellen, ein Konstrukt, Griff mit SG-Grenze, gehaltene Gegner bleiben stehen, Bosse, Befreiung, Angriff auf die Hand, Auge, Brennauge, Klingen-Wirkungen, Dauer, Nullzone), `lesson-order.contract.cjs`, `story-spells.contract.cjs`, `native-rediscovery.contract.mjs` (Feuerklinge), Browsertest.

## 77 · Spellcraft-Familie 13, Teil 1: Wesenbeschwörung (17.12.2026, gemeinsam mit dem Autor geklärt, ab 13:07)

- **Lernen:** Beschwörung nach Arkaner Waffenschöpfung (Manakosten 6), Voraussetzung Rattenschwarm III (Engine); Laden wie Entscheidung 62; Rang durch Anwenden.
- **Aus der Engine:** Ratte ab Rang I, Wolf II, Riesenspinne III, Bär IV; ein Tier (Rang V: zwei, mit den nativen Rängen nicht erreicht); 3/4/5/6/8 Runden; Platz neben dem Helden; Werte = Originalwert × (50 + 10 × Rang) %, Schadenswurf einmal skaliert; Befehle Angreifen, Schützen, Folgen, Halten, ein Wechsel kostet die Aktion; Konzentration (kein Konstrukt gleichzeitig); in einer Nullzone untätig.
- **Vom Autor festgelegt:** Originalwerte aus der Gegnerformel auf Heldenstufe, Bär als Elite, die anderen gewöhnlich, Unterschied über Größe und Bewegung. Automatisch am Ende des Heldenzugs plus Befehle. Gegner greifen das Tier an wie die Ätherische Hand. Fähigkeiten ab III / ab IV: Ratte Gift / Krankheit (verlangsamt); Wolf Heulen (+2 Angriff für sich selbst und später weitere Wölfe) / Tollwut (Blutung + verlangsamt); Spinne Gift / Netz (festgehalten wie im Griff der Hand); Bär Umwerfen (1 Runde betäubt, Widerstand) / Raserei (2 Angriffe pro Runde).
- **Selbst festgelegt:** Bewegung im Original Ratte 4, Wolf 5, Spinne 4, Bär 3 (skaliert); jedes Tier belegt ein Feld; Zustandsbisse brauchen einen Treffer; Umwerfen und Netz mit Widerstand wie beim Seuchenfluch, Bosse werden nicht eingesponnen; Netz und Raserei einmal je Beschwörung, Raserei 2 Runden; Folgen = kein Angriff, Schützen = nur Gegner neben dem Helden, Halten = bleibt stehen und greift Nachbarn an; Heulen wirkt ab dem Erscheinen.
- **Teil 2 offen:** Elementare und die Sondergefährten (Geistergefährte, Knochenwächter, Lebenshüter) als Fusionen.
- Außerhalb des Kampfes erzählerisch (Entscheidung 69).
- Tests: `personal-combat.contract.cjs` (Tabellen, Tierwahl nach Rang, Werte, Konzentration, automatischer Biss, Befehle, Angriff auf das Tier, Dauer, alle Fähigkeiten), `lesson-order.contract.cjs`, `story-spells.contract.cjs`, Browsertest.

## 78 · Spellcraft-Familie 13, Teil 2: Elementare und Sondergefährten; Korrektur der Tierwerte (17.12.2026, gemeinsam mit dem Autor geklärt, ab 16:13)

- **Korrektur zu 77:** Die Frage nach den Tierwerten ging fälschlich davon aus, dass es keine festen Werte gibt. Das genehmigte Konzept (ZAUBER_026_ENTWURF, 12.12.2026) legt sie fest. Der Autor hat entschieden: Konzeptwerte gelten (Ratte 10 LP 1W4 Bewegung 4, Wolf 20 LP 2W6 5, Riesenspinne 35 LP 2W6 4, Bär 50 LP 3W6 3), skaliert mit 60–100 %; die Fähigkeiten aus 77 bleiben. Angriff und Rüstung weiter aus der Gegnerformel auf Heldenstufe (Bär +1), selbst festgelegt, weil das Konzept sie offen lässt.
- **Fusionen (Rang I–IV, gemeinsame Konzentration, Befehle und Gegner-KI wie 77):** elf Elementare, Geistergefährte, Knochenwächter, Lebenshüter; Wiederentdeckung über die Forschung.
- **Vom Autor festgelegt:**
  - Werte nach Element: 20 LP, 2W6 im eigenen Element, Bewegung 5; Erde wie der Bär; Wind Bewegung 6.
  - Feuer setzt in Brand (2 Runden, ab IV); Blut verursacht Blutung (ab III) und heilt dich um den halben Schaden (ab IV).
  - Frost friert fest, Natur verwurzelt: 1 Runde keine Bewegung, Widerstand, einmal je Runde (ab IV); Natur regeneriert 3 LP je Runde (ab IV).
  - Kettenblitz statt Biss: 2 Ziele, ab Rang III 3, ab Rang V 5 (nicht erreicht); jeder Sprung halbiert den Schaden.
  - Erde: Schild 5 auf dich, dreimal je Kampf (ab IV).
  - Wind und Arkan: 2 Felder Rückstoß statt Biss, Widerstand (ab IV).
  - Licht: Aura Radius = Rang, 20/30/40/50 % Blendung für 2 Runden, ein Versuch je Gegner und Runde (ab III).
  - Schatten: Aura Radius = Rang; Gegner darin greifen mit −2 an, schießen mit Nachteil, und Licht wird aufgehoben (ab III; mit nur einer Beschwörung gleichzeitig bleibt das Aufheben derzeit ohne Gegenstück).
  - Leere: löst jede Runde statt Biss einen gegnerischen Schild oder Schleier, Widerstand (ab IV).
  - Geistergefährte: 2W6 Natur, Waffen treffen ihn halb, Gegner neben ihm greifen mit Nachteil an, deckt Schleier auf wie das Späherauge; für Gegner verborgen, nach eigenem Angriff eine Runde angreifbar; ab IV gleitet er durch Hindernisse (Engine).
  - Knochenwächter wie der Bär mit Schattenschaden; immun gegen Gift, Furcht, Seuche; Licht trifft ihn doppelt.
  - Lebenshüter heilt dich jede Runde um 1W8 (skaliert), greift nicht an.
- **Selbst festgelegt:** Kettensprünge bis 3 Felder; Rückstoß prallt an Wänden und Akteuren (1W6); der Erdschild kommt, wenn du keinen Schild hast; der Lebenshüter heilt ab Rang I und nur, wenn du verletzt bist; Gleiten = Sprung auf ein freies Feld neben dem Ziel innerhalb der Bewegung; Fähigkeiten der Fusionen richten sich nach dem Fusionsrang; Bosse werden nicht festgehalten oder gestoßen; Beschwörungen nehmen keine Zustände an, daher wirken die Immunitäten des Knochenwächters derzeit nur als Regelstand.
- Tests: `personal-combat.contract.cjs` (65), `native-rediscovery.contract.mjs` (Feuerelementar), `story-spells.contract.cjs`, Browsertest.

## 79 · Zustände für Beschwörungen (17.12.2026, Autor: „Beschwörungen müssen auch brennen und so können zustände verbinden“)

- Beschworene Wesen nehmen Zustände an wie der Held: Wuchtschlag von Eliten betäubt, Giftzahn vergiftet, Elementtreffer mit den Chancen des Helden (Feuer brennt, Natur vergiftet, Blut lässt bluten, Blitz betäubt, Frost nässt, Erde verlangsamt, Licht blendet, Schatten ängstigt); dazu Umweltgefahren unter ihrem Feld.
- Brennen 1W6, Gift und Blutung 1W4 zu Beginn ihrer Aktion; betäubt oder eingefroren: keine Aktion; verängstigt: kein Angriff; geblendet: Angriff mit Nachteil; verlangsamt: halbe Bewegung.
- Verbindungen wie bei Gegnern: Blitz auf Nass ×1,5 und betäubt, Erde oder Wuchtschlag auf Eingefroren ×2 (zerschmettert), Feuer taut auf, Wind facht Brennen an (+2 Runden).
- Selbst festgelegt: Elementare sind gegen den Zustand ihres eigenen Elements immun (Feuer gegen Brennen, Frost gegen Nass und Eingefroren); die Immunitäten des Knochenwächters (Gift, Furcht, Seuche) aus 78 wirken jetzt; Waffen verursachen beim Geistergefährten keine Zustände; die Dauer läuft bei der Aktion des Wesens ab; die Zustände stehen in der Statuszeile.
- Tests: `personal-combat.contract.cjs` (67).


## 80 · Spellcraft-Familie 14: Ätherischer Impuls (005), Vorbereitung der nativen Anbindung (18.12.2026)

- **Autorisierte Arbeitsaufteilung:** Verbleibende Magiefamilien nach bestehendem Claude-Verfahren in separaten Entwurfs-PRs; keine konkurrierende Arbeit an denselben Kampfdateien. Keine neue Grundkern-ID.
- **Originalengine:** Mana 4, Verwirrung III; Rangregeln 1–5 unverändert (native Meisterschaft bis IV). Radius 2/2/3/3/4, Reichweite Rang+4, Bewegungsbudget 1/1/2/2/3, Dauer 4/4/5/5/6. Anziehen oder Abstoßen, einmal je Ziel/Runde, gerichtete Maxima statt unbegrenzter Addition, Gegenvektoren heben sich auf. Zentrum nur im zulässigen Bereich und mit Sicht; bei Rang IV einmal pro Runde ein Feld verstellbar, Moduswechsel erst V. Die Originalengine behält Validierung, Kosten, Lebensdauer, Transaktion, Kollisionsevidenz und Antimagie.
- **Vom Autor bestätigt:** Nur Gegner bewegen; Bosse, mehrfeldrige und geschützte Einheiten sind immun. Bei Erzeugung sofort auflösen, anschließend zu Beginn des Gegnerzugs, insgesamt höchstens einmal je Gegner und Runde. W20 + Gegnerstufe + Stärke-Typbonus (Normal +0, Elite +2) gegen 10 + Kernrang + INT-Mod des Helden. Der Held ist kein Feldziel. Bestehende native Stoßfolgen übernehmen: Wand/Deckung 1W6 + Betäubung, Einheit 1W4, Fässer und Gelände wie bestehender Kampf. Rang-IV-Zentrumsverstellung als freie Aktion einmal je Runde, ohne Richtungswechsel.
- **Konzentration:** Der Autor bestätigte gemeinsame Grenze mit Wesenbeschwörung/Konstrukten, ausdrücklich darf Gestaltwandlung neben einem bereits bestehenden Impulsfeld weiterlaufen. Keine neue Impuls-Erzeugung in Tiergestalt (bestehendes Zauberverbot); Ausnahme ist nur native Parallelhaltung bei bestehendem Impuls. Die genaue Wechselwirkung mit den übrigen ursprünglichen Konzentrationseffekten wurde zur Abnahme gestellt; keine stillschweigende Erweiterung oder Abschwächung.
- **Technischer erster Schritt (Entwurf, kein Unterricht / keine Aktivierung):** Die reine Geometrie `impulse_geometry.js` wird sowohl von `impulse_field.js` als auch vom generierten `ValcrestSpellcraftCombat.impulse` verwendet. Originalregeln, Achsenmaxima und Stufenwerte bleiben damit eine einzige Quelle. Das Build-Skript verpackt die gemeinsame Geometrie deterministisch nach bestehendem Muster. Neu: `impulse-geometry.contract.cjs` vergleicht Original- und Browserfunktion bei allen Rängen, beiden Richtungen, Feldgrenzen, Zentrum, Vektoraufhebung und Diagonalen; im bestehenden Verify-Pfad.
- **Noch nicht umgesetzt:** Native Cast-/Zielwahl, Mana/Aktionszahlung und XP, Widerstand/Bewegungs- und Kollisionsbindung an bestehende Stoßfunktion, Tick und Konzentrationssperren, Reload/Herkunft/Widerruf, Lehrbarkeit, Story-/Discovery-Schnittstelle, VFX/Anzeige und reale Browser-Kampfregressionen. Keine neue Fähigkeit im Spiel bis diese Familie vollständig nachgewiesen ist.

### 80a · Autorentscheidungen und native Spielanbindung (18.–19.12.2026)

- Parallel zum Impuls: vorbereitete Reaktion, Zeitstasis, Doppelgänger/Schleier, Trugszene. Die ursprüngliche Schleierregel (neuer Zauber/Angriff zerreißt ihn) bleibt bestehen. Nullzone unterdrückt das Feld bei normal fortlaufender Dauer. In Tiergestalt kein Verstellen des bestehenden Feldes (ausdrücklich bestätigt).
- Native Anbindung in `data/app/04-kampf.js`: gemeinsame existierende Stoßfolge als `gForceStep`; Casting über `spellcraftPersonalCast`, Kosten und Kern-EP wie vorherige Familien, Zielprüfung und W20, sofortige Auflösung, Start jedes Gegnerzugs, Sperre pro Runde, Dauer beim Heldenzug. Das Feld ist Teil des bestehenden Kampfzustands; keine neue Speicherschnittstelle.
- Verzauberungsunterricht bei Liora Vane (005 nach Verwirrung III), Mana 4 und bestehendes Lehr-/Kaufverfahren. In der Spieloberfläche Modus, reales Arena-Zentrum, Feldfläche und Restdauer; am Rang IV freie Verschiebung. Keine künstliche Entdeckung oder automatische Implementierung weiterer Fusionen.
- Abnahme erfordert Claudes reale Host-Verträge `personal-combat.contract.cjs`, `lesson-order.contract.cjs` und `native-personal-browser.contract.py` (Unterricht, Klicken, Bewegung, sichtbares Feld, freie Aktion, Reload); dieser Entwurf bleibt ungeprüft bis CI auf genau diesem neuen Commit läuft. Noch keine Freigabe auf main/live.

## 81 · Ein Kampfsystem: Verbündete als Akteure der Engine (21.12.2026, Autor: „Ich will nicht zwei parallele Systeme, sondern sauber ein System“)

- Beschworene Wesen und Konstrukte sind Kampfteilnehmer der Engine (`c.allies`): Position, LP (Auge und Klinge: keine, nicht angreifbar), RK, Zustände. Die Zauber halten nur noch ihren eigenen Zustand (Rang, Befehl, Dauer, `allyId`).
- Für alle gleich: Belegung (`gUnitAt`/`gFree` – niemand, auch der Held, betritt ein belegtes Feld), Zielwahl der Gegner (`allyTargetFor`), Angriff auf Verbündete (`allyAttacked`, dieselben Würfe und Zustandschancen wie gegen den Helden), Schaden und Zustände (`allyHurt`, `allyCond`), Umweltgefahren, Festhalten (`heldBy` für Griff und Netz).
- Kombinationen: eine Funktion `elementCombo` für Gegner und Verbündete (vorher im Gegnertreffer eingebaut und für Beschwörungen nachgebaut). Folge: „Wind facht das Feuer an“ setzt jetzt wie bei Gegnern die ganze Seite in Brand (2 Runden) statt nur +2 Runden auf das getroffene Wesen (Abweichung von 79, dort selbst festgelegt).
- Zustandsablauf eines Verbündeten wie im Gegnerzug: Dauer, Brennen/Gift/Blutung, Gefahren, betäubt/gefroren setzt aus, verängstigt setzt mit 50 % aus, Wahn, Blutung bei Bewegung. Gilt jetzt auch für die Ätherische Hand. Abweichung von 79 (dort selbst festgelegt: verängstigt = kein Angriff).
- Festgehalten (Hand, Spinnennetz) und verwurzelt/festgefroren: Verwurzeln endet jetzt am Rundenende statt schon zu Beginn des Gegnerzugs; vorher hatte „1 Runde nicht bewegen“ keine Wirkung (Fehler behoben).
- Alte Spielstände mitten im Kampf werden beim Laden übernommen (Entscheidung 52).
- Tests: `personal-combat.contract.cjs` (92, davon ein neuer Test für Belegung, Zustände der Hand und Übernahme alter Stände), Browsertest.

## 82 · Ein Kampfsystem, Schritt 2: Spellcraft als Module der Kampfengine (21.12.2026)

- Der Spellcraft-Kampfcode steht nicht mehr verstreut in `data/app/04-kampf.js`, sondern in drei Modulen, die direkt nach der Kampfengine laden: `04a-spellcraft-grundlagen.js` (Host-Grenzen, Familien 1–9, Signale, Strukturen, Schall), `04b-spellcraft-familien.js` (Befehl, Illusion, Stasis, Nullzone, Gegenzauber, Seuche, Konstrukte, Beschwörung, Impuls) und `04c-spellcraft-geschichte.js` (Zauber außerhalb des Kampfes). `04-kampf.js` enthält nur noch die Engine (Raster, Akteure, Verbündete, Treffer, Gegnerzug).
- Reine Verschiebung: kein Zeichen der Regeln geändert, gleicher globaler Gültigkeitsbereich, gleiche Ladereihenfolge vor 05–09; Seite, Service Worker und Dateiliste stimmen überein (`tests/app-files.cjs`), die Freigabe stempelt alle Dateien.
- Nächster Schritt: feste Andockpunkte der Engine (Zug beginnt, Angriff, Bewegung, Runde endet) statt einzelner Aufrufe aus der Engine in die Module.

## 83 · Ein Kampfsystem, Schritt 3: feste Andockpunkte der Kampfengine (21.12.2026)

- Die Engine hat feste Andockpunkte (`COMBAT_HOOKS` in `04-kampf.js`): Kampf beginnt, Heldenzug beginnt, neue Runde, Gegnerphase beginnt, ein Gegner beginnt seinen Zug. Die Engine kennt dort keine einzelnen Zauber mehr; die Spellcraft-Module melden sich in einer Andockliste am Ende von `04c-spellcraft-geschichte.js` an, deren Reihenfolge die Aufrufreihenfolge ist (Elementschild, Stärkung, Gestalt, Sensorik, Illusionen, Nullzone, Gegenzauber, Konstrukt, Beschwörung, Impuls, Vitalität; Tarnung, Verbündete; Impuls, Seuche, Festhalten, Stasis).
- Keine Regeländerung; einzig das Ende des Verwurzelns läuft jetzt nach allen Rundenwirkungen statt zwischen Beschwörung und Impuls (ohne Auswirkung).
- Abfragen der Engine an Zauberwirkungen (Nullzone, Trugbilder, Szenen, Tarnung, Auren) bleiben benannte Modulfunktionen.

## 84 · Ein Kampfsystem, Schritt 4: alte Engine im Kampf abgelöst (21.12.2026, Autor: „Ablösen“)

- `data/spellcraft-combat-engines.js` ist Spielcode: einmal aus den Original-Engines übernommen, wird nicht mehr aus dem Spellcraft-Arbeitsordner gebaut. Das Bauskript `build-combat-engines.cjs` und seine Aktualitätsprüfung entfallen; der Code nennt den Arbeitsordner nicht mehr.
- Die Kampftests vergleichen gegen übernommene Referenzwerte (`integration/spellcraft/ports/combat-reference.json`, über `combat-reference.cjs`) statt gegen den Arbeitsordner. Die Werte sind genau die, die die Tests vorher von den Engines erhielten (einmal aufgezeichnet, gleiche Prüfungen). Neu aufgezeichnet wird nur bei einer bewussten, vom Autor freigegebenen Regeländerung.
- Kampf und Kampftests laufen ohne den Arbeitsordner. Ihn braucht weiterhin nur die Forschungswerkstatt (Forschung, Wiederentdeckung, Katalog) sowie der eine Test, der die Wiederentdeckung der Signalfusionen über die Werkstatt prüft.
- Neue Zauber und Regeländerungen entstehen ab jetzt direkt im Spiel (Module 04a–04c), nicht mehr über den Arbeitsordner.

## 85 · Strukturfusionen, Korrosion, Haltbarkeit; Nachrüstung 015 (21.12.2026, Autor: Antworten vom 17.12. und 21.12.)

Vom Autor festgelegt:
- Arkane Desintegration (015) trifft auch Gegner: Zauberangriff W20 + INT-Modifikator + Übung gegen die halbe RK, Schaden mit den Würfeln der Engine, arkan. Eine 20 trifft immer, eine 1 verfehlt immer. Ziel in Reichweite und Sichtlinie, nicht in einer Nullzone.
- Ab Rang II zerstört 015 frei stehenden Stein: Säule 30, Statue 25 Strukturpunkte. Mauern und Felsen bleiben unzerstörbar; geschützte, Quest-, Artefakt- und Kulissenobjekte sind nie Ziel.
- Arkane Rekonstruktion (016) repariert Arena-Objekte, im Abenteuer erzählerisch und eigene Ausrüstung.
- Korrosion (Giftklinge): RK und Waffenschaden des Gegners −1 je Stufe. Der Ätzschleim des Schleims ist Korrosion: Er zersetzt jetzt zusätzlich die getragene Rüstung.
- Haltbarkeit jetzt eingeführt, schmal: nur Rüstung und Schild, von 100 abwärts; bei 0 unbrauchbar bis zur Reparatur. Anzeige „Haltbarkeit x/100“.
- Strukturfusionen wirken nur auf Objekte. Materialien (Vorschlag angenommen): Thermolyse Holz/Stroh/Stoff, Kryofraktur Glas/Kristall/Stein, Elektrolyse Metall, Materieentkopplung Hextech, Beschleunigter Verfall Holz/Stroh/Stoff.

Aus der Engine übernommen (`fusion_structure`, `equipment_engine`, Fusionspreise):
- Strukturbonus je Rang: Hitze 2, Kälte 3, Elektrolyse 2, Entkopplung 1, Verfall 1, zusätzlich zum Wurf von 015. Mana: Thermolyse und Kryofraktur 10, Elektrolyse, Entkopplung und Verfall 11 (Rang IV 10), Regenerierender Schild 4, Bewahrende Rekonstruktion 5, Korrosion 9.
- Regenerierender Schild: der eigene Elementschild +2 je Rang bis zu seinem Höchstwert.
- Bewahrende Rekonstruktion: Reparatur wie 016, danach fängt das Objekt Rang+1 Runden lang je Treffer Rang Punkte Strukturschaden ab.
- Korrosion: +1 Stufe je Wirken bis V, 3 Runden, Reichweite Rang + 2; Rüstungsverlust 2 % je Stufe und Runde.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Materieentkopplung erreicht Hextech schon ab Rang I, obwohl Hextech sonst Materialrang V verlangt; sonst wäre der Zauber bei Rang I–IV ohne Ziel.
- Haltbarkeit: Höchstwert 100 für jede Rüstung; der Ätzschleim setzt die Korrosionsstufe auf seine RK-Stufe (bis 3) für 3 Runden; die Reparatur gibt den 016-Wurf des Rangs als Haltbarkeit zurück. Auch der Schild zählt als Rüstung.
- Rekonstruktion von Ausrüstung außerhalb des Kampfes gibt Kern-XP (wie Schallweben, eine echte Spielwirkung); die erzählerische Reparatur in der Szene gibt keine.
- Teilschaden an Säulen und Statuen bleibt nur im laufenden Kampf; nach Verlassen des Ortes gilt die Steinsäule wieder als ganz. Zerstört bleibt zerstört (bestehende Ortsspeicherung).

Zurückgestellt (brauchen andere Familien oder Regelfragen): Siegelbrecher und Zerfallsrune (Runen/Siegel 009), Resonanzbruch, die Formen Erosionsfeld und Rekonstruktionsfeld, die Materialfusionen von 016 (Schweißung, Kristall, Organisch, Feinmechanik, Runen, Galvanisch, Hextech).

Tests: `personal-combat.contract.cjs` (+6), `story-spells.contract.cjs` (+1), `tests/spellbook-ui.cjs` (neue Familien in den Zauberbuchzeilen). Neue Fusionspreise sind als Referenzwerte aufgezeichnet.

## 86 · Arkane Siegelrune, Siegelvarianten, Siegelbrecher, Zerfallsrune (21.12.2026, Autor: „Kampf + Abenteuer“, „Wie die Engine“, „Ja, wie Vorschlag“)

Vom Autor festgelegt:
- Die Arkane Siegelrune (009) wirkt im Kampf und im Abenteuer. Sie wird im Runenmagie-Unterricht nach der Wächterrune gelehrt, sobald Runenwall Rang II erreicht (Registervoraussetzung); Mana 3.
- Die Siegelvarianten wirken wie in der Engine (`rune_permission`, `fusion_rules.seal`/`observeSeal`):
  - Wächtersiegel: Alarm beim Antasten.
  - Verborgenes Siegel: unsichtbar, bis Magie es aufspürt.
  - Zeitschloss: bis zur gesetzten Zeit öffnet nur der Held; höchstens Rang Tage.
  - Bannsiegel: Bannen ist um den Rang erschwert.
  - Erkennungssiegel: der Held erfährt, wer es geöffnet hat.
  - Mana laut Fusionspreis: 5, 4, 6, 9 und 6 (Rang IV beim Zeit- und Erkennungssiegel 5).
- Siegelbrecher zerstört nur Zaubersiegel, nie Siegel der Haupthandlung. Die Zerfallsrune legt den Desintegrationsschaden auf ein Objekt; er löst am Ende der Runde aus.

Aus der Engine übernommen:
- Berührung, ein Siegel je Objekt, nicht in einer Nullzone.
- Struktur +10 % je Rang.
- Berechtigte: Personen ab Rang II, Gruppen ab Rang III. Der Eigentümer öffnet immer und hebt sein Siegel kostenlos auf.
- Siegelbrecher (14 Mana) und Zerfallsrune (11 Mana, Rang IV 10) mit den Würfeln von 015 und dem Materialrang.

Umsetzung:
- Im Kampf versiegelt der Held ein Objekt neben sich.
- Im Abenteuer nennt der Spieler den Gegenstand (Tür, Truhe …) und die Berechtigten. Das Spiel speichert das Siegel am Ort und gibt es dem Spielleiter dort als verbindliche Regel mit; der Spielleiter erzählt Alarm, Öffner und Unsichtbarkeit.
- Den Ablauf des Zeitschlosses rechnet das Spiel.
- Siegelbrecher im Abenteuer: eigenes Siegel (das Spiel entfernt es) oder ein fremdes gewöhnliches Zaubersiegel bis Stärke Rang+1, das der Spielleiter erzählt.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Höchstens 32 Siegel gleichzeitig.
- Siegel auf Objekten einer Arena ohne festen Ort enden mit dem nächsten Kampf; an festen Orten bleiben sie gespeichert. Zusatzstruktur über dem Grundwert geht beim Verlassen des Ortes verloren, das Siegel selbst bleibt.
- Berechtigte sind Namen, die der Spieler einträgt (bis 8); ab Rang III darf ein Name auch eine Gruppe sein.
- Die Siegelrune gibt im Abenteuer Kern-XP (echte gespeicherte Wirkung).
- Sperrzeiten zur Auswahl: 1 und 8 Stunden, 1 bis 4 Tage (bis Rang Tage).

Zurückgestellt (andere Familien): Totenweihe und Totenbann (Leichen), Sphärenanker (Raum 011), Runenrekonstruktion (Materialfusionen 016), Ätherischer Peilsender (Signale).

Tests: `personal-combat.contract.cjs` (+3), `story-spells.contract.cjs` (+1), `lesson-order.contract.cjs` (+1), `tests/spellbook-ui.cjs`.

## 87 · Sphärenwanderung und Sphärensprung (21.12.2026, Autor: „Abenteuer + Kampf“, „Rang IV + Stufe 10“, „Ja, Kampf + Abenteuer erzählt“, „Erzählerisch“)

Vom Autor festgelegt:
- Sphärenwanderung (011, Eldritch nach Leerenblick) wirkt im Abenteuer und im Kampf.
  - Im Abenteuer erkundet der Geist über den Spielleiter mit Spoilergrenze, wie beim Späherauge.
  - Im Kampf wandert der Geist 5 Runden; der Körper kann nicht handeln, bleibt aber angreifbar.
- Voraussetzung: Leerenblick Rang IV statt V (die Spielränge enden bei IV, wie bei der Nullzone) und Stufe 10.
- Sphärensprung springt im Kampf 2/3/4/5 Felder mit freier Sicht auf ein freies Feld; im Abenteuer wird er erzählt.
- Schleier-, Seelen-, Wächter- und Zeitwanderung sowie der Sphärenanker sind erzählte Wanderungen mit festen Grenzen und dem Preis aus der Fusionsformel.

Aus der Engine (`spatial_engine`):
- Mana 8, Sprung 11.
- Reichweite 100/200/500/1000/2000 m, 30 Minuten (Rang V 120).
- Ab Rang II durch Metall und zu Geistern; ab Rang III zaubern aus der Wanderung; ab Rang IV Spuren und Risse.
- Die Wanderung endet bei Niederlage, in einer Nullzone oder nach ihrer Zeit.
- Kein Sprung in oder durch eine Nullzone, nicht wenn betäubt, gefroren oder verwurzelt.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Im Kampf wird die Sicht des Geistes erzählt; die Arena kennt keine verborgenen Gegner.
- Zauber ab Rang III wirken vom Feld des Körpers aus.
- Zurückrufen ist eine freie Aktion.
- Die Wanderung ist eine Konzentrationswirkung: nicht zusammen mit Impuls, Beschwörung, Konstrukt oder Signal.
- Der Sphärenanker verlangt mindestens ein eigenes Siegel.
- Die erzählten Wanderungen erscheinen nicht im Kampfmenü.
- Die Zeit im Abenteuer läuft wie beim Späherauge nicht automatisch weiter.

Tests: `personal-combat.contract.cjs` (+2), `story-spells.contract.cjs` (+1), `lesson-order.contract.cjs` (+1), `tests/spellbook-ui.cjs`.

## 88 · Leichenzauber (22.12.2026, Autor: „Ja“, „Ja, wie Engine“, „Ja, wie Vorschlag“, „Hebung als Verbündeter“)

Vom Autor festgelegt:
- Besiegte Gegner hinterlassen bis zum Kampfende eine Leiche auf ihrem Feld (☠). Sie ist kein Hindernis und nur für Leichenzauber da. Bosse, Elite und Questwesen hinterlassen nie eine.
- Leichenexplosion (Nekromantie, ab Todesgriff III, 3 Mana) wie die Engine: Reichweite Rang + 3, Radius 1/1/2/2, Schaden 1/1/2/2 W8 + Rang, dazu Gift und Krankheit für 2 Runden. Sie trifft auch den Helden und Verbündete.
- Methanexplosion (6 Mana): Feuerschaden und Brennen für 2 Runden statt Gift. Korrosionsexplosion (4 Mana): Naturschaden und eine Stufe Korrosion (Entscheidung 85).
- Totenhebung (V-027): Der Knochenwächter kann statt des Skeletts eine Leiche im Umkreis von 3 Feldern erheben, höchstens 20/35/50/70 LP je Rang. Sie kämpft mit ihren eigenen, nach Rang verkleinerten Werten als untoter Verbündeter. Preis des Knochenwächters.
- Totenweihe (5 Mana) sperrt eine Leiche für jeden Leichenzauber. Totenbann (6 Mana, Rang IV 5) beansprucht sie für den Helden. Beide wirken durch Berührung.
- Im Abenteuer sind alle Leichenzauber erzählerisch.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Krankheit bedeutet verlangsamt (wie bei der Riesenratte).
- Gegner widerstehen Gift, Krankheit und Brennen wie beim Seuchenfluch; Untote und Konstrukte sind gegen Gift und Krankheit immun. Die Korrosion der Korrosionsexplosion wirkt ohne Widerstandswurf, wie die Korrosion aus 85.
- Konstrukte, Geister, Elementare und von einem Boss gerufene Wesen hinterlassen keine Leiche.
- Korrosion am Helden zählt wie eine Stufe Ätzschleim (höchstens III).
- Der Totenbann hat im Kampf noch keinen Gegenspieler, weil kein Gegner Leichenzauber wirkt.

Tests: `personal-combat.contract.cjs` (+3), `story-spells.contract.cjs` (+1), `lesson-order.contract.cjs` (Reihenfolge Nekromantie), `tests/spellbook-ui.cjs`; Klicktest in Chromium.

## 89 · Kraftfelder, Schall und Barriere (22.12.2026, Autor: „Beide wie Engine“, „Alle wie Engine“)

Vom Autor festgelegt, Werte aus der Engine (Rang I/II/III/IV):
- Gravitationsfeld (6 Mana, Rang IV 5): Quadrat mit Kantenlänge Rang, bis 5 Felder entfernt, Rang + 1 Runden. Es schiebt jeden Gegner darin einmal je Runde bis zu Rang Felder in die gewählte Richtung.
- Polaritätsfeld (5 Mana): Reichweite Rang + 2, Rang + 1 Runden. Es zieht Metallträger und lose Metallobjekte 1/2/2/3 Felder an oder stößt sie ab.
- Stillefeld (5 Mana): Radius Rang, Rang + 1 Runden. Es dämpft Schall um 25/50/75/100 %. Gegner darin zaubern nicht, nutzen keine Spezialfähigkeiten und rufen keine Verstärkung (wie beim Befehl „Schweig“ und in der Nullzone).
- Echolot (6 Mana, Rang IV 5): ortet Gegner im Umkreis Rang + 2 und meldet ihre Schleier.
- Sonic Boom (5 Mana): Kegel in eine von vier Richtungen, Reichweite Rang + 1, 2/3/4/5 W6 Schaden, Rückstoß 1/2/2/3 Felder. Hörende Gegner, die nicht widerstehen, sind 1/1/2/2 Runden desorientiert (−2 auf Angriffe).
- Arkane Barriere (4 Mana): gerade Wand aus Rang Feldern, höchstens 4 Felder entfernt, 12/18/24/30 gemeinsame Stabilität, 2/3/4/5 Runden. Sie blockiert Weg und Sicht für alle; versperrte Gegner greifen sie an.
- Widerstand wie beim Ätherischen Impuls, Bosse werden nicht bewegt. Gravitation, Polarität, Stille und Barriere sind Konzentrationswirkungen. Im Abenteuer sind alle erzählerisch.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Die Felder bewegen keine großen Gegner (mehrere Felder) und wirken nur auf Gegner, wie der Impuls.
- Metallträger erkennt das Spiel am Namen (Wache, Ritter, Soldat, Söldner, Golem, Hextech …) sowie an der Art Konstrukt. Unzerstörbare, geschützte und versiegelte Objekte bleiben stehen.
- Im Stillefeld kann der Held weiter zaubern, nur Sonic Boom und Echolot gelingen dort nicht.
- Im Kampf gegen eine Barriere zählt jeder Treffer einmal gegen die gemeinsame Stabilität; Zustände wirken nicht auf sie.

Umsetzung: neues Modul `data/app/04d-spellcraft-felder.js`; die Barriere nutzt das Verbündetenmodell (Entscheidung 81).

Tests: `personal-combat.contract.cjs` (+6), `story-spells.contract.cjs` (+1), `tests/spellbook-ui.cjs`; Klicktest in Chromium.

## 90 · Rituale und Einzelzauber (22.12.2026, Autor: „Ja, das Spiel rechnet“, „Vorschlag“)

Vom Autor festgelegt, Werte aus der Engine (Rang I/II/III/IV):
- Fluchbrechung (10 Mana, 30/20/10/5 Minuten): löst einen bekannten Fluch auf der eigenen Ausrüstung bis Stärke Rang + 1. Probe gegen 12 + doppelte Fluchstärke, mit Rang − 1 Bonus. Nach einem Fehlschlag ist dieser Fluch 24 Stunden gesperrt.
- Heilritual (4 Mana, Rang Kräuter, 60/45/30/15 Minuten): lindert die Krankheit des Helden um 1/2/3/5 Stufen oder eine Verletzung um Rang Tage. Probe gegen 12 + Krankheitsstufe oder 12 + Dauer der Verletzung.
- An anderen Personen oder fremden Gegenständen erzählt der Spielleiter das Ritual.
- Tiersprache (2 Mana, Druidentum ab Tiergeist II, 5/10/20/30 Minuten) und Lichtlenkung (5 Mana, Rang IV 4) erzählt der Spielleiter mit festen Grenzen.
- Titanenhand (7 Mana): Die Ätherische Hand erhält + Rang auf Griff und Schaden, solange sie besteht.
- Gemeinschaft des Lebens (6 Mana): Beschwörung oder Ätherische Hand trägt einen Teil des Schadens am Helden.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Proben: Arkanes Wissen für die Fluchbrechung, Medizin für das Heilritual.
- Fluchstärke nach Seltenheit des Gegenstands: ungewöhnlich 1, selten 2, darüber 3. Unbekannte Flüche zeigt das Ritual nie an.
- Ausrüstung mit festem Fluch, die der Tempel reinigen kann, wird durch die Fluchbrechung genauso gereinigt; ihre Kraft bleibt.
- Gemeinschaft des Lebens: 20/30/40/50 % des Schadens für 3/4/5/6 Runden, vor allen Schilden, ohne weitere Umleitung.
- Rituale, Tiersprache und Lichtlenkung erscheinen nicht im Kampfmenü.

Umsetzung: neues Modul `data/app/04e-spellcraft-rituale.js`.

Damit bleiben von den Familien: die Signalfusionen, die Materialfusionen von 016, Resonanzbruch, Erosionsfeld und Rekonstruktionsfeld sowie die Segen- und Aura-Fusionen von 004, 012 und 019. Die zehn klassischen Fusionen (Feuersturm, Seelenfrost …) sind im Spiel schon vorhanden.

Tests: `personal-combat.contract.cjs` (+2), `story-spells.contract.cjs` (+3), `lesson-order.contract.cjs` (Druidentum), `tests/spellbook-ui.cjs`.

## 91 · Auren, Materialfusionen, Strukturfelder, Ortung (22.12.2026, Autor: viermal „wie Vorschlag“) – Familien vollständig

Vom Autor festgelegt:
- Auren (Engine: Umkreis Rang + 1, Rang + 2 Runden, keine Konzentration) wirken auf den Helden und Verbündete, immer nur eine gleichzeitig:
  - Autorität (6 Mana, Rang IV 5): Gegner im Umkreis −Rang auf Angriffe.
  - Vergeltung (3): Nahkämpfer, die treffen, erleiden Rang Schaden.
  - Läuterung (10): 10 % je Rang gegen Zustände.
  - Erneuerung (6): Rang LP je Runde.
  - Entschlossenheit (6): 15 % je Rang gegen Furcht und Wahnsinn.
- Materialfusionen von 016 reparieren nur ihr Material, dafür ohne Rangsperre und mit +2 je Rang: Schweißung und Galvanische Rekonstruktion Metall (auch Rüstung und Schild), Kristallrekonstruktion Kristall, Glas und Stein, Organische Regeneration Holz, Stroh und Stoff, Feinmechanik Metall, Hextech-Instandsetzung Hextech. Runenrekonstruktion frischt ein eigenes Siegel auf ihren Rang auf.
- Resonanzbruch (9): Desintegration gegen Glas, Kristall und Stein durch Schall.
- Erosionsfeld (8) und Rekonstruktionsfeld (2): ein Wurf, verteilt auf bis zu Rang + 1 Objekte.
- Bruchpunktanalyse (10): Der nächste Strukturangriff auf das Objekt macht 50 % mehr Schaden.
- Arkane Präzision (10) ist erzählerisch, weil Objekte im Spiel keine Bauteile haben.
- Sichere Fluchanalyse (10, 10 Minuten) zeigt gefahrlos auch verborgene Flüche der eigenen Ausrüstung.
- Alle Ortungsfusionen erzählt der Spielleiter mit Spoilergrenze; Richtungsgenauigkeit und Spurenalter nennt das Spiel nach den Engine-Regeln des Rangs.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Eine neue Aura ersetzt die alte. Der Vergeltungsschaden ist Licht.
- Resonanzbruch hat keine Rangsperre für Stein und Kristall; er gelingt nicht in einem Stillefeld.
- Strukturfelder treffen zuerst das gewählte Objekt, dann die nächsten in Reichweite.
- Peilsender: höchstens Rang Peilzeichen für Rang Tage, gesetzt durch Berührung; das Spiel speichert sie.
- Artefaktresonanz braucht einen eigenen Gegenstand als Muster.

Stand der Familien: Jede Fusion und Form des Katalogs hat jetzt eine Bindung im Spiel. Ohne eigene Bindung bleiben nur die Einträge, die das Spiel schon anders führt: Schleier (Trugzwilling), Totenhebung (Knochenwächter, 88) und die zehn klassischen Fusionen.

Umsetzung: neues Modul `data/app/04f-spellcraft-auren.js`. Tests: `personal-combat.contract.cjs` (+3), `story-spells.contract.cjs` (+3), `tests/spellbook-ui.cjs`; Klicktest in Chromium.

## 92 · Discovery für alle Familien (22.12.2026, Autor: „Gelöste Lektion wiederholen“, „Kleine Belohnung“, „Durch Benutzung wie Kerne“)

Vom Autor festgelegt:
- Hat ein Lehrmeister keine passende neue Lektion mehr, stellt er eine gelöste mit neuen Werten noch einmal. Material kostet wie sonst, Forschungs-EP gibt es je Lektion weiterhin nur einmal.
- Zwei Kerne ohne gemeinsame Fusion: klare Meldung („Diese Verbindung trägt nicht“) und eine kleine Belohnung; die Entdeckung bleibt als Notiz und kann überarbeitet werden.
- Entdeckte Fusionen und Formen steigen durch Benutzung wie Kerne: Rang II, III und IV ab 30, 75 und 150 Einsätzen.

Behobene Fehler:
- Die Auswahl der Kernpaare war bei 128 Einträgen abgeschnitten. Ab 12 bekannten Kernen fehlten Paare, bei allen 59 Kernen fast alle. Jetzt gibt es jedes Paar; der Spieler wählt nacheinander „Erster Kern“ und „Zweiter Kern“.
- Erosionsfeld und Rekonstruktionsfeld konnten nicht entdeckt werden, weil sie nur einen Kern haben.
- Die Schule Chronomantie wurde angeboten, obwohl ihre Lehrmeisterin keine Lektionen hat; die Forschung blieb dort stecken.
- Die Kampfliste zeigte Fusionskosten immer für den Grundrang.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Erosionsfeld und Rekonstruktionsfeld entstehen aus einer Entdeckung der Art „Variante“ von Desintegration oder Rekonstruktion.
- Die Belohnung ist 3 Arkanstaub, je Kernpaar einmal.
- Zauber ohne Kampfeinsatz (Rituale, Ortung, Fluchanalyse, erzählte Wanderungen, Lichtlenkung, Präzision, erzählte Erkenntnisse) sammeln ihre Einsätze im Abenteuer. Erzählerische Einsätze von Kampfzaubern zählen nicht.
- Gestaltfusionen steigen höchstens bis einen Rang unter die Gestaltwandlung, weil die Engine das verlangt.

Tests: `native-rediscovery.contract.mjs` (+5, davon einer für alle Fusionen und Formen), `personal-combat.contract.cjs` (+1), `story-spells.contract.cjs` (+1).

## 93 · Rang V für Kerne (22.12.2026, Autor: „Werkstatt + Wurf“, „Alle Kerne, Fusionen bis IV“, „+1 Würfel, Stufen bis 25“, „Rang IV + Stufe 10 bleibt“)

Vom Autor festgelegt:
- Kerne steigen bis Stufe 25 (255 Einsätze). Stufe 25 allein ändert nichts; Rang V gibt erst die Meisterprüfung dieses Kerns.
- Meisterprüfung: eine passende gelöste Forschungsaufgabe, danach eine Probe auf Arkanes Wissen beim Lehrmeister der Schule. Bei Misserfolg frühestens am nächsten Spieltag wieder.
- Rang V gilt für alle Kerne. Fusionen, auch die alten Grundfusionen, enden bei Stufe 20 und Rang IV.
- Grundkerne erhalten auf Rang V +25 % Wirkung (statt 20 %) und einen weiteren Würfel. Der Bonus zählt wie bisher je Rang, nicht je Stufe.
- Die Sphärenwanderung bleibt bei Leerenblick IV und Heldenstufe 10. Damit ist die ältere Festlegung aus PR #272 (Leerenblick V) überholt; ebenso gilt für Desintegration und Tiersprache Entscheidung 85 und 90.

Rang-V-Werte der Kerne aus den Original-Engines:
- Desintegration 8W10 × 2, Reichweite 10. Rekonstruktion 6W8.
- Wesenbeschwörung: zwei Tiere, 100 % der Werte. Ätherische Hand, Späherauge und Waffenschöpfung: je zwei zugleich.
- Gestaltwandlung: einmal je Verwandlung die Gestalt wechseln, kostet die Aktion. Ätherischer Impuls: Richtung umkehren.
- Wächterrune: bis zu 7 Tage später scharf. Siegelrune: +50 % Struktur, Berechtigte dürfen andere zulassen.
- Arkane Analyse: findet auch verborgene Flüche. Tiersprache: 60 Minuten, auch magische Tierwesen. Sphärenwanderung: 120 Minuten, 2000 m, ein williger Begleiter.
- Trugzwilling zwei Doppelgänger, Sphärentrug 7 × 7, Imperativer Impuls mit „Schlaf“, Nullzone für 6 Mana; die übrigen Kerne nach ihrer Werttabelle.

Behobener Fehler aus Entscheidung 92: Messstationen (Frühwarnsystem, Peilnetz) verschwanden, sobald die Fusion durch Benutzung über ihren Grundrang gestiegen war.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Die Probe hat SG 16 und dauert eine Stunde. Weitere Belohnungen gibt es nicht.
- Jede gelöste Aufgabe zählt für genau einen Kern, auch wenn sie vor Stufe 25 gelöst wurde. Nach einem Misserfolg bleibt sie für den Kern erhalten.
- Aufgaben je Lehrmeister: Hale Arcana, Alchemica, Materia; Sorrel Electrica, Thermica; Vane Optica; Moos Vitalis; Wispel Mechanica. Dunmoor und die Hüterin der Uhr haben keine Aufgaben; für ihre Kerne zählt jede.
- Wispel und die Hüterin prüfen dort, wo sie anwesend sind, die anderen nur in einer Zauberwerkstatt.
- Zwei Tiere oder Konstrukte teilen Konzentration, Dauer und Befehl. Fällt das erste, bleibt das zweite. Das Heulen zweier Wölfe addiert sich nicht. Zwei Hände greifen nicht denselben Gegner.
- Der Rang heißt „Gemeistert“.

Die freien Auslösebedingungen der Wächterrune auf Rang V hat der Autor mit 94 festgelegt. Die Arkane Nullzone verlangt weiterhin Arkanschild IV (Entscheidung 73).

Tests: `rank-v.contract.cjs` (14), `personal-combat.contract.cjs` (+1), `tests/spellbook-ui.cjs` (Kerne bis Rang V).

## 94 · Bedingungen der Wächterrune und Figuren auf dem Kampffeld (22.12.2026, Autor: „Nur bei Nacht“, „Nur Untote oder Konstrukte“)

Vom Autor festgelegt: Eine Wächterrune auf Rang V kann ihren Alarm auf eine Tageszeit (nachts oder tagsüber) und auf eine Wesensart (Untote oder Konstrukte) beschränken. Der offene Punkt aus §93 ist damit geschlossen.

Behobene Lücke: Beschwörungen und Konstrukte standen bisher nur in der Statuszeile. Jetzt erscheinen sie als Figuren mit violettem Rand und LP-Leiste auf dem Kampffeld, auch während der abgespielten Züge.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Nacht ist von 22 bis 6 Uhr, wie die Tagesphasen des Spiels. Tageszeit und Wesensart lassen sich verbinden.
- Die Bedingungen gelten nur für das eigene Auslösen der Rune, nicht für die Fernauslösung durch den Helden.
- Eigene Konstrukte und der Knochenwächter zählen zu ihrer Wesensart; der Freund-Feind-Filter schließt sie bei Bedarf aus.
- Die Figuren nutzen vorhandene Bilder: Gegnerbilder für Tiere, Geist und Knochenwächter (Bär: Bestie), sonst das Symbol des Zauberkerns; Ätherische Hand Kraftzug, Späherauge Jägermal, Klinge Segensklinge.

Tests: `personal-combat.contract.cjs` (+1), `rank-v.contract.cjs` (+1).

## 95 · Arcane Nexus (22.12.2026, Autor: „Ja, alle 33“, „Nexus zuerst live, dann Themen“, „Ja, beides gilt“)

Vom Autor festgelegt (am 18.–21.12. im Entwurf #264, am 22.12. bestätigt):
- Das Nexus steht in der Zauberwerkstatt des Arkanums. Einmal je Spieltag wertet es aus: 25 % Kern, 40 % Fusion, 25 % Kern-EP (+5), 10 % nichts oder eine eigene Entdeckung. Ohne passenden Zauber gibt es drei zufällige Tafeln I–III und 50 Charakter-EP.
- Ein Zauberauftrag besteht aus 3 bis 5 Runentafeln und den vorhandenen Lehren; danach wird der Zauber gelernt, mit den bestehenden Voraussetzungen, Orten und Preisen. Jede neue Rune kostet 1 Arkanstaub, Tafeln ab III einmalig einen Zusatz. Nichts wird erstattet.
- Klassische Elementfusionen entstehen nur noch durch einen abgeschlossenen Nexus-Auftrag, dann ohne Würfelrisiko.
- Der Lehrmeister schickt den Helden zuerst zum Nexus. Freies Studium geht nach der Auswertung des Tages oder bei einer offenen Lehre.
- Freigegeben sind 158 Zauber: 125 aus dem Entwurf und 33 neue. 45 Zauber ohne passende Rätselthemen würfelt das Nexus nicht aus, bis ihre Themen abgenommen sind. Unterricht, Wispel, Kauf und Entdeckung bleiben für sie offen.

Beim Zusammenführen mit Main angepasst:
- Die Kern-EP aus dem Nexus enden an der Grenze des Kerns (255, Grundfusionen 150, Entscheidung 93).
- Die Bestandsprüfung erkennt die Familien aus Entscheidung 85–91 im laufenden Spiel. Alle 203 Profile sind angebunden.
- Der Ort „Werkstätten der Magierakademie“, an den „Werkstatt aufsuchen“ führt, zählt als Nexus-Ort. Sonst hätte der Lehrmeister dort auf ein unerreichbares Nexus verwiesen.

Behobener Fehler: Befehlsfusionen ohne Kampfeinsatz (Imperative Wächterrune, Sphärenflüstern) fehlten im Zauberbuch, obwohl sie im Abenteuer wirkten.

Offen: Der Versand eigener Entdeckungen an die Entwickler ist nicht eingerichtet; sie bleiben lokal als „ausstehend“ gespeichert.

Tests: `native-study.contract.mjs` (jeder freigegebene Zauber mit drei Aufgabenvarianten), `nexus-native-save.test.cjs`, `native-nexus-story-browser.cjs` (Chromium und WebKit).

## 96 · Rätselthemen für die übrigen 45 Nexus-Zauber (22.12.2026, vom Autor freigegeben)

- Für die 45 Zauber aus Entscheidung 95, denen Rätselthemen fehlten, gibt es jetzt Themen: je Zauber zwei Fachgebiete mit einem Satz, warum sie dazugehören (`nexus-late-binding-research.cjs`). Zahl der Tafeln, Stufen und Lehren bleiben gleich.
- Benutzt werden nur bestätigte Runen und Verbindungen des vorhandenen Katalogs. Jedes Lernziel nennt seine Grenze; Spielwerte ändern sich nicht.
- Wo es für eine Aufgabenart keine bestätigten Verbindungen gibt, tritt eine Tafel gleicher Stufe an ihre Stelle. Das steht im Lernziel.
- Bei Sphärenkonter und Seelenwanderung haben zwei Tafeln der Stufe V denselben Inhalt in verschiedener Aufgabenart, weil längere bestätigte Wege fehlen.
- Freigegeben am 22.12.2026. Damit kann das Nexus alle 203 Zauber auswürfeln.

Tests: `nexus-late-binding-research.test.cjs` und `native-study.contract.mjs` (jeder Zauber mit drei Aufgabenvarianten).

## 97 · Der Lehrmeister und der Magische Zirkel (22.12.2026, Autor: „Lehrmeister fragen lassen, ob der neu entdeckte Zauber zur Prüfung an den Magischen Zirkel geschickt werden soll“)

- Ist eine eigene Entdeckung fertig erforscht und führt sie zu keinem bestehenden Zauber, fragt der Lehrmeister beim nächsten Besuch der Forschungswerkstatt, ob er sie dem Magischen Zirkel zur Prüfung schicken soll. Nach einem Nexus-Auftrag geht das auch direkt über „Dem Lehrmeister davon berichten“.
- „Ja“ öffnet den fertigen Brief als vorausgefülltes GitHub-Formular. Der Spieler sendet ihn mit seinem eigenen Konto ab und bestätigt das im Spiel. Das Spiel selbst sendet nichts und enthält keinen Zugangsschlüssel.
- Der Brief enthält nur Name, Art, Schule, Kerne und Wirkungsidee der Entdeckung. Der Spieler kann ihn vorher lesen.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- „Noch nicht“ heißt: Der Lehrmeister fragt an einem anderen Spieltag wieder. Nach dem Absenden fragt er nur erneut, wenn die Entdeckung überarbeitet wurde.
- Auch zwei Kerne ohne gemeinsame Fusion dürfen vorgelegt werden; die kleine Belohnung aus Entscheidung 92 bleibt.
- Es gibt dafür weder Belohnung noch Kosten.

Behobener Fehler: Wer Bindungsessenz besaß, konnte das Zauberbuch nicht öffnen.

Tests: `magic-circle.contract.mjs`.

## 98 · Oculus Venatoris: Wimmelbild-Prüfung für Jäger (22.12.2026, Autor: „Wimmelbild, dann Bogen“, „Du übernimmst alles“, Belohnung „Beides“)

- Die Entwürfe #221 und #230 gehen darin auf. Eingang bleibt: Silberne Lanze, Liber Disciplinae, Natur- und Überlebenskunde.
- Statt 16 einzelner Figuren gibt es neun gemalte Suchbilder (je drei zu Lichtung, Herbstwald und Nebel), dazu gespiegelt, mit acht Tieren und fünf Pflanzen.
- Stufe I nennt fünf Funde beim Namen, Stufe II beschreibt die Pflanzen, Stufe III beschreibt alle sieben Funde. Prüfungszeit 90, 90 und 100 Sekunden, erlaubt sind 4, 3 und 3 Fehlgriffe. Üben geht ohne Zeit und mit Hinweisen.
- Belohnung nur beim ersten Bestehen: 30, 60 und 100 EP und je 2 Ehre. Stufe III schaltet das „Auge des Jägers“ frei: Wahrnehmung und Überleben dauerhaft +1.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Zeiten, Fehlgriffe, EP, Ehre und der Bonus. Eine Prüfung kostet keine Spielzeit und kann beliebig oft wiederholt werden.

Tests: `oculus-venatoris.test.mjs`, `squire-oculus-browser.cjs` (Chromium am Desktop und Handy, WebKit am iPad).

## 99 · Meisterschuss: die Bogenprüfung (22.12.2026, Autor: „eine Angry-Birds-mäßige Prüfung“, Belohnung „Beides“, „nur Lehren über die Meister“)

- Das Arcane Nexus ist der Weg des Magiers. Jäger, Krieger und Paladine lernen bei ihren Meistern und haben eigene Prüfungen ohne Runentafeln. Den Meisterschuss und das Suchbild stellt Kira Falkenaug, die Meisterschützin der Lanze.
- Neun Aufgaben in drei Stufen mit eigener Physik: Flugbahn, kippende Stapel, Seile, Pulverfässer, rollende Fässer, Wind. Vier Pfeilarten: Pfeil, schwerer Pfeil, Brandpfeil, Dreifachpfeil.
- Gezielt wird wie mit einer Schleuder: Sehne mit dem Finger zurückziehen und loslassen (Autor: „nicht über Slider, sondern wie bei Angry Birds“). Mit Tastatur gehen Pfeiltasten und Eingabe. Eine Prüfung besteht aus den drei Aufgaben einer Stufe; ein Fehlversuch ist erlaubt.
- Belohnung nur beim ersten Bestehen: 30, 60 und 100 EP, 10, 15 und 20 Punkte Meisterschaft mit Bogen und Armbrust, je 2 Ehre.
- Freigeschaltete Techniken, zusätzlich zu den bestehenden Rängen: Stufe II „Doppelschuss auf zwei Ziele“ (zwei Gegner, je −2 Treffer, nicht in zwei Zügen hintereinander), Stufe III „Pfeilregen“ (statt Angriff, einmal pro Kampf, 1W6 auf bis zu vier Gegner).

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): EP, Meisterschaft, Ehre und die Werte der beiden Techniken. Vorhandene Techniken und der Doppelschuss des Waldläufers bleiben unverändert.

Tests: `bogenpruefung.test.mjs` (jede Aufgabe steht von selbst und ist lösbar), `bogentechnik.test.cjs`, `squire-bow-browser.cjs`.

## 100 · Jägerhandwerk: Feuer, Reaktion, Waldlauf (22.12.2026, Autor: „Feuermachen durch Hin- und Herreiben, Reaktionsschießen auf Scheiben, die aufploppen, ein Subway-Surfers-artiges Spiel zum Ausweichen“)

- **Feuerbohren:** Hin- und Herreiben in gleichmäßigem Tempo erhitzt das Holz, zu schnell rutscht die Spindel durch. Danach die Glut anpusten und die Flamme im hellen Bereich halten. Feuchtes Holz und Böen erschweren die Stufen II und III.
- **Reaktionsschießen:** Strohpuppen tauchen kurz hinter Deckungen auf. Kameraden mit blauem Schild dürfen nicht getroffen werden; drei solche Treffer beenden die Prüfung.
- **Waldlauf:** drei Wege, wischen zum Ausweichen, Springen und Rutschen. Drei Stürze beenden die Prüfung. Jede Strecke ist passierbar.
- Belohnung nur beim ersten Bestehen: 20, 40 und 60 EP und je 1 Ehre. Stufe III gibt dauerhaft Überleben +1 (Feuer), Initiative +1 (Reaktion) oder Athletik +1 (Lauf).

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): EP, Ehre, die drei Boni und die Schwierigkeit.

Tests: `jagdspiele.test.mjs` (alle Strecken und Folgen sind schaffbar), `squire-hunt-browser.cjs`.

## 101 · Das Nexus gehört den Magiern (22.12.2026, Autor: „Arkaner Nexus ist der Weg des Magiers“, „nur Lehren über die Meister“, bestätigt mit „Ja top so“)

- Das Arcane Nexus steht nur Novizen offen und Helden, die einen Pfad der Novizen gelernt haben. Alle anderen lernen bei ihren Meistern; dort entfällt auch der Verweis ans Nexus.
- Gelerntes bleibt. Wer schon einen Nexus-Auftrag laufen hat, darf ihn beenden.
- Klassische Elementfusionen verlangten schon bisher die Akademie, daran ändert sich nichts.

Tests: `nexus-native-save.test.cjs` (Zugang), `native-study.contract.mjs`, `native-nexus-story-browser.cjs`.

## 102 · Waffengang: Zweikampf mit den Meistern (22.12.2026, Autor: Vorschlag bestätigt mit „Ja top so“)

- Krieger und Ritter treten gegen Ser Aldric Morn, Brakk Eisenhauer und Hauptmann Theron Ash an. Die Haltung der Waffe verrät die Richtung; der Spieler wischt im letzten Augenblick dagegen und tippt dann auf die Blöße.
- Aldric schlägt klar. Brakks rot glühende Hiebe lassen sich nicht halten, dort hilft nur Zurückweichen. Theron täuscht an und schlägt bis zu dreimal hintereinander. Drei Treffer beenden die Prüfung.
- Wer besonders spät und richtig pariert, bekommt zwei Blößen statt einer.
- Belohnung nur beim ersten Bestehen: 30, 60 und 100 EP, 10/15/20 Punkte Meisterschaft mit Klinge, Wucht und Schild, je 2 Ehre.
- Neue Techniken für alle Nahkampfwaffen, zusätzlich zu den Rängen: Stufe II „Binden und Stoßen“ (−1 Treffer; bei Treffer +2 RK gegen den nächsten Nahkampfangriff und 35 % Verlangsamt), Stufe III „Meisterhieb“ (einmal pro Kampf, +2W6 physisch).

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): EP, Meisterschaft, Ehre, Techniken und Schwierigkeit.

Tests: `waffengang.test.mjs`, `bogentechnik.test.cjs`, `squire-duel-browser.cjs`.

## 103 · Touch-Bedienung für alle Lehrbänke, Oberfläche für Handy und Tablet (22.12.2026, Autor)

Wunsch: „Arc003 muss auf touch steuerung umgebaut werden teile über Leiste per drag and drop reinziehbar“ und „Generell ui prüfen und auf touch umstellen und auf handy und tablet anpassen“.

- **ARC-003:** Die Tafeln liegen in einer Leiste und werden mit dem Finger auf die freien Plätze gezogen oder angetippt. Zwischen passenden Nachbarn erscheint ein goldener Faden, zwischen unpassenden ein roter.
- **Alle 120 Lehrbänke:** Jede Größe hat nur noch eine Bedienung statt drei (Auswahlliste, Pfeile, Schieber). Wenige Werte sind Felder zum Antippen, lange Zahlenreihen ein Rad zum Wischen, gleichartige Bauteile für mehrere Plätze eine Leiste zum Ziehen. Verschlüsselte Zahlen wie „0=rau, 1=geölt“ erscheinen als Wörter.
- Vorhersage, Messreihen und Rückgängig bleiben vollständig erhalten und liegen in „Weitere Experimente und Messreihen“.
- Das Schaubild füllt die Handybreite. Ab 720 px Breite stehen Bedienung und Schaubild nebeneinander.
- **Hauptansichten:** Auf Touchgeräten sind aufklappbare Zeilen, Auswahlknöpfe und kleine Knöpfe mindestens 44 px hoch; LP, Mana und EP sind besser lesbar.

Technik: Die gesicherten Laborquellen, Modelle, Aufgaben und Prüfungen sind unverändert. Die Touch-Schicht liegt in `hosted-arcane-presenter.js` über den originalen Auswahlfeldern, die weiter die einzige Quelle der Antwort sind und für Tastatur und Vorlesehilfe erhalten bleiben.

Offen: Der Bauteilwähler der Baukammer (nur Admin-Ansicht) ist noch eine Auswahlliste.

Tests: `hosted-arcane-browser.contract.py` löst alle 120 Lehrbänke über die Touch-Bedienung; `touch-ui-browser.cjs`; `admin-research-browser.cjs`.

## 104 · Fährte lesen und Sammelkorb (22.12.2026, Autor: „für die Lehren ohne Minigames … passende und spaßige Minigames recherchieren und bauen“)

- Beide Spiele gehören zum Jägerhandwerk (jetzt 15 Prüfungen) und decken die Lehren „Die Sprache der Spuren“, „Das Revier des Tieres“, „Die Speisekammer der Natur“ und „Die verborgene Gefahr“ ab.
- **Fährte lesen:** Mit dem Finger einer Spur folgen, während das Licht nur wenig zeigt und andere Tiere kreuzen. Am Ende das Tier an Abdruck und Zeichen bestimmen: Hirsch, Wildschwein, Hase, Fuchs, Wolf, Rabe. Stufe III hat ähnliche Fährten und Stellen ohne Abdruck.
- **Sammelkorb:** Funde nach rechts in den Korb oder nach links wischen. Stufe II bringt Doppelgänger (Heidelbeere/Tollkirsche, Steinpilz/Fliegenpilz, Bärlauch/Maiglöckchen), Stufe III verdorbene Funde. Drei gefährliche Funde im Korb beenden die Prüfung.
- Jede Rückmeldung nennt das Merkmal, an dem man Tier oder Pflanze erkennt.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Belohnung wie bei den anderen Jägerspielen (20/40/60 EP, je 1 Ehre); Stufe III gibt Tierkunde +1 bzw. Natur +1.

Tests: `jagdspiele.test.mjs`, `squire-hunt-browser.cjs`.

## 105 · Nachtwache (22.12.2026, Autor: Vorschlag bestätigt mit „Ja top so“)

- Prüfung im kirchlichen Teil des Liber Disciplinae. Der Knappe hält am Altar das Licht: mit dem Finger lenken, loslassen sammelt neue Kraft. Schatten löschen Kerzen, Seelen dürfen nicht verbrannt werden und stärken das Licht, wenn sie ankommen.
- Der Raum ist eine selbst gemalte Kapelle (`tools/wimmelbild/kapelle.py`): nachts dunkel, das Licht deckt das Gold auf, am Morgen erstrahlt sie ganz.
- Stufe II bringt huschende Schatten, Stufe III Masken: Schatten mit dem Gesicht einer Seele, die sich erst im Licht verraten.
- Zwischen den Wellen steht je eine von fünf Gewissensfragen. Jede Antwort nennt ihren Preis, keine gilt als richtig oder falsch.
- Die Antworten einer bestandenen Prüfung werden vermerkt, damit die spätere Eid- und Krisenregel für Paladine darauf aufbauen kann. Bis dahin wirken sie nur innerhalb der Wache.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): die fünf Fragen und ihre Texte, 30/60/100 EP, je 2 Ehre, Stufe III Religion +1.

Tests: `nachtwache.test.mjs`, `squire-vigil-browser.cjs`.

## 106 · Die erste Sphärenwelle: Ringe legen (23.12.2026, Autor)

Wunsch des Autors: Die Ausgangswelle zieht einmal langsam über den Tisch, Lichtblitze zeigen die Plätze, dann erscheinen Ringe von unten. Die eigene Welle darf einmal getestet werden, beim zweiten Mal müssen die Ringe stimmen. Falsche Ringe lassen sie wie einen Blitz zerreißen, richtige führen beide Wellen in Resonanz: Berge und Täler wachsen, die Farben vermischen sich.

- Umgesetzt für ARC-001. Die Lehre erzählt bereits von silbernen Ringen auf dem Tisch.
- In der Prüfung läuft die Beispielwelle einmal, ein Probelauf ist frei, der zweite Lauf ist „Verbindlich prüfen“. In Unterricht und Übung sind beide unbegrenzt.
- Am Ende nennt das Spiel die Zahlen hinter der Welle (Schwingungen je Sekunde · Meter von Berg zu Berg = Drift).
- **Farbrunen** (Autor: „Später könnten verschiedenfarbige Runenringe …“): schwierigere Variante mit drei Farben und Zeichen. Vorerst freiwillig in Unterricht und Übung.

Technik: Die Ringe werden in Frequenz und Wellenlänge übersetzt und über die originalen Auswahlfelder an die unveränderte Prüfung gegeben. Per Tastatur und Vorlesehilfe bleiben die Felder direkt bedienbar. Die beiden Messkurven liegen in „Weitere Experimente und Messreihen“.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): 6 bis 8 Ringe je nach Welle, Genauigkeit beim Ablegen, Tempo.

Tests: `hosted-arcane-browser.contract.py` legt die Ringe wirklich, `native-research-story-browser.cjs`, `admin-research-browser.cjs`.

## 107 · Die Hextech-Maschine: Impulsrätsel (23.12.2026, Autor: „so etwas wie the incredible machine, nur mit Hextech-Objekten: Schwebefeld, Antigravitation, große und kleine, leichte und schwere Kugeln“)

- Zwölf Rätsel in drei Kammern für Magier in der Werkstatt, neben der Forschungswerkstatt und im Zauberbuch. Teile aus der Kiste ziehen, antippen dreht, Start lässt die Maschine laufen.
- Teile: Messingschiene, Prallkristall, Schwebefeld, Antigravitation, Kraftrune, Runentor. Kugeln: Silber, Blei, Kork und eine große, aber leichte Glaskugel. Dazu Druckplatten mit Türen und Kugeln an Halterunen.
- Eigene kleine Physik: gleiche Kraft beschleunigt leichte Kugeln stärker, Stöße erhalten den Impuls, Felder ohne Schwerkraft lassen Kugeln geradeaus fliegen. „Schwung zeigen“ blendet Impulspfeile ein.
- Scheitern kostet nichts. Die Leuchtspur zeigt, wo es hakt; nach zwei Fehlversuchen gibt es einen Rat.
- Belohnung einmal je Rätsel: 10/15/25 EP je Kammer. Alle zwölf: Arkanes Wissen +1. Das Spiel rechnet jede gelöste Maschine vor der Belohnung noch einmal nach.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Rätsel, Namen, Belohnung, Zugang nur für Magier. Die Prüfung MEC-009 bleibt unverändert.

Tests: `hextech-maschine.test.mjs` (jede Lösung nachgerechnet, mit Spielraum), `hextech-maschine-browser.cjs`.

## 108 · Lichtkammer für Optica (23.12.2026, Autor: „die Optica-Versuche sollten auch durch Partikeleffekte für das Licht aufgehübscht werden und insgesamt hübscher und magischer“)

- Alle 14 Optica-Lehren haben jetzt eine gemeinsame Lichtkammer mit glühenden Strahlen und wandernden Lichtpartikeln: Spiegelweg, Schatten, Brechung, Farbmischung, Prisma, Linsen, Fernrohr, Strahlteiler, Lichtleiter, Überlagerung, Sichtfenster.
- Jeder Strahl wird aus den Messwerten der unveränderten Lehre gezeichnet. Wo die Zeichnung etwas vergrößert (Aufspaltung im Prisma), steht es dabei.
- Spiegel, Lampen und Linsen lassen sich im Bild antippen, Lichtquelle, Linse und Schirm ziehen. Die Felder darunter bleiben als zweite Bedienung. Auf dem Handy bleibt das Bild beim Scrollen oben stehen.
- Die alten Schaltzeichnungen liegen in „Weitere Experimente und Messreihen“.

Tests: `hosted-arcane-browser.contract.py`.

## 109 · Lanzenstechen (23.12.2026, Autor: „mach mit dem Update für Jäger, Paladin und Ritter selbstständig weiter“)

- Neue Ritterprüfung bei Dame Ysolde Varr, aus dem Sattel gesehen. Drei Stufen: Quintana (Strohfigur), Dorian Kael, Ysolde selbst. Je drei Anritte.
- Ein Anritt hat drei Teile: im Takt der Hufe die Sporen geben (Tempo), die schwere Lanze mit dem Finger auf den Gegner halten, im rechten Augenblick loslassen (Stoß).
- Helm 3, Schild 2, Leib 1 Punkt. Bricht die Lanze (Tempo und Stoß gut), ein Punkt mehr. Wer das Ross trifft, verliert einen Punkt.
- Üben ist frei und zeigt die Trefferflächen. Die Prüfung gibt einmal je Stufe 30/60/100 EP, Meisterschaft Stange 10/15/20, 5 Pferdebindung und 2 Ehre. Stufe III: Tierkunde +1.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): nötige Punkte 5/7/8, Belohnungen, Tierkunde als Dauerbonus, Dorian als Gegner der zweiten Stufe. Der Turniertag (Würfelproben) bleibt unverändert.

Tests: `integration/squire/tjost.test.mjs`, `tests/squire-tilt-browser.cjs`.

## 110 · Prüfungen der Kirche: Bannsiegel, Reliquien, Gericht (23.12.2026, Autor: „mach mit dem Update für Jäger, Paladin und Ritter selbstständig weiter“)

- **Bannsiegel** (Untotenkunde, Liturgie, Ritualkunde): Untote steigen aus der Gruft, über ihnen leuchten Siegel. Wer das Siegel mit dem Finger nachzeichnet, löst sie; ein Siegel trifft alle, die es gerade tragen. Sechs Gebannte laden den Schutzkreis, der alle zurückwirft. Stufe III: der gebundene Fürst der Gruft mit zwölf Siegeln.
  - **Schwierigkeit** (Autor, 23.12.2026: „in dem die zeit geringer wird wo das muster zu sehen ist und eine gewisse genauigkeit erreicht werden muss“): Stufe I zeigt die Siegel dauerhaft und wertet die Genauigkeit nicht. Stufe II: 2,6 s sichtbar, 2,4 s verdeckt, mindestens 50 % genau. Stufe III: 1,5 s sichtbar, 2,6 s verdeckt, mindestens 62 % genau. Ein Ring zeigt die Restzeit, ein verdecktes Siegel ein „?“; es kehrt immer wieder und darf auch aus dem Gedächtnis gezeichnet werden. Nach jedem Strich steht die erreichte Prozentzahl da. Ein zu ungenaues Siegel wirkt nicht und kostet nur Zeit.
- **Echt oder falsch** (Reliquienkunde): Stück mit Lupe, Waage und Weihlicht prüfen und mit dem Kirchenregister vergleichen. Die Zeile antippen, die nicht stimmt, oder das Stück für echt erklären.
- **Gericht halten** (Philosophie): Fälle ohne eindeutig richtiges Urteil als Karten nach links oder rechts schieben. Vier Schalen (Recht, Gnade, Frieden, Vertrauen) dürfen weder leer noch voll werden. Die Größe der Folge wird gezeigt, nicht die Richtung.
- Die Urteile werden wie bei der Nachtwache nur in `S.lanze.kirche` vermerkt und ändern außerhalb des Spiels nichts.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Arkanes Wissen, Nachforschung oder Einblick +1.
- Alle Prüfungen beginnen auf dem Handy jetzt oben im Bild.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): die 18 Gerichtsfälle mit namenlosen Figuren, Namen der Siegel, Meisterzeichen und Jahreszahlen im Register, Belohnungen, Sichtzeiten und Prozentwerte der Bannsiegel. Auf der Tastatur (Zifferntasten) gilt jedes Siegel als genau gezeichnet.

Tests: `integration/squire/kirchenspiele.test.mjs`, `tests/squire-church-browser.cjs`.

## 111 · Prüfungen der Wildnis: Unterschlupf, Tiergefährte, Pfeile (23.12.2026, Autor: „mach mit dem Update für Jäger, Paladin und Ritter selbstständig weiter“)

- **Vor dem Sturm** (WILD-L08/L09): Platz nach dem Boden wählen, Äste von Punkt zu Punkt ziehen, mit Laub decken. Danach fällt echter Regen; der Wind steht schräg und dreht in Stufe III. Bett und Feuer müssen durchhalten. Lose Äste fallen, flache Dächer tropfen.
- **Tiergefährte** (WML-03/04): Halten schleicht an, Loslassen, sobald das Tier den Kopf hebt. Nach dem Futter vier Zeichen als Gesten: Folgen, Warten, Bewachen, Unterstützen, passend zur Lage.
- **Der richtige Pfeil** (WML-05/06): Spitze, Zusatz und Feder passend zum Ziel zusammensetzen. In Stufe III nur noch nach dem Aussehen.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Überleben, Tierkunde oder Wahrnehmung +1.
- Das gezähmte Tier ist eine Übung. Es entsteht kein neuer Begleiter im Spielstand, das bestehende Begleitersystem bleibt unverändert.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Plätze, Lagen und Ziele, Zuordnung der Pfeilteile, Belohnungen. Ein echter Tiergefährte kommt später (144).

Tests: `integration/squire/wildnisspiele.test.mjs`, `tests/squire-wild-browser.cjs`. Die neueren Prüfungen laufen in einem eigenen CI-Auftrag („exams“).

## 112 · Alchemistenlabor: Molekülgitter und Laborwache (23.12.2026, Autor: „chemhex … wäre ein gutes Spiel zu Molekülbindungen“, „Chemistry survival, ein weiteres Minispiel für Chemistry“)

- Für Magier in der Werkstatt, neben der Hextech-Maschine und im Zauberbuch.
- **Molekülgitter** (eigenes Spiel auf Sechseckfeldern, 15 Rätsel in drei Kammern): Atome aus der Schale ziehen. Jedes Element hat so viele Arme, wie es Bindungen eingeht (H 1, O 2, N 3, C 4). Bindungen entstehen selbst, auch doppelte und dreifache. Offene Arme kreisen als Funken um das Atom. Von Wasserstoff über Ethanol und Dimethylether (gleiche Atome, anderer Stoff) bis zum Benzolring.
- **Laborwache** (Überlebensspiel, drei Stufen): Säureschlamm, Laugenschlamm, Glutling, Fettteufel, Rostkäfer und Weißbrenner kriechen auf den Versuch zu. Lauge, Säure, Wasser oder Sand wirken wie in der Wirklichkeit; Wasser auf brennendes Fett oder Magnesium macht es schlimmer. Zwischen den Wellen eine von drei Hilfen wählen.
- Rätsel einmal 10/15/25 EP je Kammer, alle fünfzehn: Natur +1. Wache einmal 20/40/60 EP je Stufe, Stufe III: Medizin +1. Jedes Molekül wird vor der Belohnung nachgerechnet.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Auswahl der Moleküle, Namen der Wesen, Tempo, Belohnungen, Zugang nur für Magier. Die Alchemica-Lehren bleiben unverändert.

Tests: `integration/spellcraft/ports/alchemie.test.mjs`, `tests/alchemie-browser.cjs`.

## 113 · Die Versuchung: vierte Nachtwache (23.12.2026, Autor: Paladin „und gefallener Paladin“, „Nach und nach, letzte Wahl beim Spieler“)

- Nach den drei Wachen öffnet sich eine vierte. Zwischendurch erscheint eine rote Glut, und eine Stimme bietet Macht an. Wer sie antippt, hat sieben Sekunden lang ein breiteres, unerschöpfliches Licht. Jedes Mal schwindet ein Drittel des Eides.
- Ohne die Macht ist die Wache schwer, aber gut zu schaffen. Mit ihr gelingt sie fast immer. Beides besteht.
- Wer etwas genommen hat, entscheidet am Morgen selbst: die Macht ablegen oder behalten.
- Wie in PALADIN_CRISIS.md und FALLEN_PATHS.md festgelegt, lässt nichts davon den Helden fallen. Anzahl der Gaben und letzte Wahl werden nur in `S.lanze.wache` vermerkt. Der Weg des Gefallenen selbst folgte mit 136 und 140.
- Belohnung einmal 100 EP und 2 Ehre, unabhängig von der Wahl.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Worte der Stimme, Dauer und Preis der Macht, gleiche Belohnung für beide Wege.

Tests: `integration/squire/nachtwache.test.mjs`, `tests/squire-vigil-browser.cjs`.

## 114 · Funkenkammer für Electrica (23.12.2026, Autor: „schaue dir alle Spiele nochmal an, vom Magier, sie sollen Spaß machen, das UI funktional und überschaubar“)

- Alle 16 Electrica-Lehren bekommen wie Optica (108) eine gemeinsame Bühne: Ätherzellen, leuchtende Leitungen mit fließenden Funken, glühende Hemmsteine, Lampen, Magnete, Spulen, Wandler, Lehrvogel und Wächterherz.
- Alle Ströme, Spannungen und Kräfte stammen aus den Messwerten der unveränderten Lehren. Je größer der Strom, desto dichter und schneller die Funken.
- Bauteile lassen sich im Bild antippen, die Prüfladung und die Ladungsmarke ziehen. Die Felder darunter bleiben als zweite Bedienung.
- Die alten Schaltpläne liegen in „Weitere Experimente und Messreihen“.

Technik: `hosted-light-chamber.js` nimmt jetzt Szenen weiterer Fächer auf, `hosted-spark-chamber.js` liefert die für Electrica.

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 115 · Glutkammer für Thermica (23.12.2026, wie 108 und 114)

- Alle 12 Thermica-Lehren auf einer gemeinsamen Bühne: Feuer und Thermometer, schmelzendes Eis, Mischgefäße, Haus mit sichtbaren Wärmeverlusten, dehnende Stange, Dämmplatten, kreisende Luft, Strahlung mit Schirm, Dampfkreislauf, Feuer und Frost, Wärmenetz und Wärmemaschine.
- Wärme fließt als glühende Funken: je größer die Leistung, desto mehr und schneller. Alle Zahlen kommen aus den unveränderten Lehren.
- Antippen und Ziehen im Bild, Felder darunter als zweite Bedienung, alte Zeichnungen in „Weitere Experimente und Messreihen“.

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 116 · Braukammer für Alchemica (23.12.2026, wie 108, 114 und 115)

- Alle 18 Alchemica-Lehren auf einer gemeinsamen Bühne: Teilchen in Bewegung, Sieb, Magnet und Abdampfen, Waage, Lösen und Kristalle, ausgeglichene Gleichungen mit gezählten Atomen, Verdünnen, Destillieren, Ionen, Elektronenaustausch, galvanische Zelle, Elektrolyse, Rost, Katalysator als niedrigerer Berg, Reaktionskette, Trennspuren und Reinheit.
- Mengen werden mit Minus und Plus direkt im Bild gestellt. Alle Zahlen kommen aus den unveränderten Lehren.
- Die Spiele aus Entscheidung 112 (Molekülgitter, Laborwache) bleiben davon getrennt und freiwillig.

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 117 · Schmiedekammer für Materia (23.12.2026, wie 108, 114 bis 116)

- Alle 14 Materia-Lehren auf einer gemeinsamen Bühne: Waage und Dichte, Kristallmuster, Hammer auf Oberfläche und Halterung, Lastfäden, Seil unter Zug, Kerbe im Glas, Legierungstiegel, Risse, Gefäß mit Ersatzteilen, Bindungen lösen, Wärmebehandlung, Verbundschichten, Ionengitter und die Hextech-Brücke als Meisterstück.
- Alle Zahlen kommen aus den unveränderten Lehren, Bauteile lassen sich im Bild antippen.

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 118 · Gartenkammer für Vitalis (23.12.2026, wie 108, 114 bis 117)

- Alle 16 Vitalis-Lehren auf einer gemeinsamen Bühne: Pflanzen, die sichtbar wachsen oder welken, Bestimmungskarten, Wurzeln, Gewächshaus, Stoffkreislauf, Osmose, Zellbaukasten, Zellatmung, Gleichgewicht, Nervenleitung, Beuger und Strecker, Nachbarpflanzen, Schutzphasen und Gartenjahre.
- Alle Zahlen kommen aus den unveränderten Lehren, Teile und Mengen lassen sich im Bild stellen.

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 119 · Hextech-Maschine: Schwungwerk (23.12.2026, Autor: „Beschleunigungsringe, trampolinartige Maschinen, Kugeln mit viel oder wenig Masse, die abprallen, Wippen oder Räder, wo Kugeln reinpassen, wie beim Spiel Slotter“)

- Vierte Kammer mit sechs Rätseln, offen nach drei gelösten Rätseln der Schwungkammer. Die zwölf bisherigen Rätsel bleiben unverändert.
- **Beschleunigungsring:** Wer hindurchfliegt, wird im gleichen Verhältnis schneller (Faktor 1,7), die Richtung bleibt.
- **Federtrampolin:** gibt jeder Kugel gleich viel Energie. Kork springt am höchsten, dann Glas, dann Silber. Blei drückt die Federn platt.
- **Wippe:** Fällt Schweres auf die eine Seite, fliegt Leichtes auf der anderen davon.
- **Kerbenrad:** Kugeln fallen in Kerben und drehen das Rad mit ihrem Gewicht in Pfeilrichtung. Kork ist allein zu leicht für die Reibung, die große Glaskugel passt nicht hinein, stößt das Rad aber an.
- Belohnung einmal je Rätsel 30 EP. „Arkanes Wissen +1“ gibt es weiterhin nach zwölf gelösten Rätseln, alte Spielstände behalten es.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Zahlenwerte der Teile, die sechs Rätsel, 30 EP, Freischaltung nach Kammer II.

Tests: `hextech-maschine.test.mjs` (Lösungen mit Spielraum, Gesetze der neuen Teile), `hextech-maschine-browser.cjs`.

## 120 · Lichtkammer: Drehschalter und Zufallskammern (23.12.2026, Autor: „kleinere Knöpfe mit Zeiger-Drehschalter in 45°-Winkeln … alle 4 in einer Reihe“, „Für verborgene Kammer Zufallsrätsel?“)

- Die Spiegel in „Die verborgene Lichtkammer“ und „Die vollkommene Lichtkammer“ haben je einen kleinen Drehschalter. Der Zeiger steht 45° nach links oder rechts oben, genau wie der Spiegel. Alle vier stehen in einer Reihe, Antippen legt um.
- **Zufallskammer** (Knopf unter der Lichtkammer): freies Spiel mit immer neuen Kammern. Der Lichtweg entsteht zuerst, danach werden die Spiegel verdreht; jede Kammer ist damit lösbar.
- Es kommen nacheinander dazu: ab 2 Kristalle, ab 3 Mauern und unnötige Spiegel, ab 4 gekoppelte Spiegel, ab 5 ein zweiter Strahl, danach größere Felder.
- Keine Belohnung, nichts wird gespeichert. Aufgabe und Prüfung der Lehre bleiben unverändert.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Reihenfolge der Neuerungen, Größe der Felder, keine Belohnung.

Tests: `spiegelkammer.test.cjs` (14 Stufen mit je 200 Kammern), `hosted-arcane-browser.contract.py`.

## 121 · Hextech-Maschine: Blitzwerk (23.12.2026, Autor: „Laser, die einen Impuls verursachen, oder Hextech-Teslakristalle, die einen Blitzeffekt haben und metallische Kugeln per Blitz in ihre Richtung ziehen“)

- Fünfte Kammer mit sechs Rätseln, offen nach drei gelösten Rätseln des Schwungwerks. Die 18 bisherigen Rätsel bleiben unverändert.
- **Hextech-Laser:** gibt jeder Kugel im Strahl einmal je Durchgang denselben Schwung; Kork wird dadurch sehr schnell, Blei kaum. Prallkristalle spiegeln den Strahl, Schienen und geschlossene Türen halten ihn auf. Die Glaskugel lässt das Licht durch und bekommt keinen Stoß.
- **Teslakristall:** seine Blitze ziehen Silber und Blei an, solange sie im gestrichelten Kreis sind. Blei ist träge, Kork und Glas spüren nichts. Der Zug ist schwächer als die Schwerkraft, der Kristall lenkt ab und hält nichts fest.
- Belohnung einmal je Rätsel 30 EP.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Zahlenwerte, die sechs Rätsel, 30 EP, Freischaltung nach Kammer IV.

Tests: `hextech-maschine.test.mjs`, `hextech-maschine-browser.cjs`.

## 122 · Wuchtkammer für Mechanica (23.12.2026, wie 108, 114 bis 118; Autor: „für die Lehren ohne Minigames passende und spaßige Minigames“)

- Alle 15 Mechanica-Lehren auf einer gemeinsamen Bühne: Waage und Hebel zum Ziehen, drei Zugwege, Kran und Hydraulik, Auflagedruck und Tauchtiefe, Zahnräder, Fallturm, Zielschuss, vier Stoßbahnen, Brücke, Kettenreaktion, Ätherische Hand, Schwerefeld, Gildenmaschine, Meisterwerk.
- Beim Zielschuss und am Hebel stellt ein einziger Zug mit dem Finger zwei Werte zugleich.
- Alle Zahlen kommen aus den unveränderten Lehren; Aufgabe und Prüfung bleiben gleich.

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 123 · Sphärenkammer für Arcana (23.12.2026, wie 122; Autor außerdem am 23.12.: farbige Runenringe)

- 17 Arcana-Lehren auf einer gemeinsamen Bühne: Potenz, Beziehungsnetz, Versatz, Verstärkung und Auslöschung mit Zeigern, Spektrum, Resonanz, Trugbild, wanderndes Bewusstsein, Runenlaternen, Verdampfung, Funktionsplatten, Gegenrune, Nullzone und die drei Meisterprüfungen. „Die erste Sphärenwelle“ behält ihr Ringspiel (105).
- Farbe bedeutet Takt: Im Spektrum und bei der Gegenrune gehört zu jeder Frequenz dieselbe Runenfarbe.
- Viele Lehren lassen sich mit einem einzigen Zug lösen, der zwei Werte zugleich stellt (Zeigerspitze, Farbrune, Trugbild).
- Alle Zahlen kommen aus den unveränderten Lehren; Aufgabe und Prüfung bleiben gleich. Damit hat jede Lehre der Magier eine Kammer oder ein Spiel.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): die vier Runenfarben (1 Hz rot, 2 Hz gold, 3 Hz grün, 4 Hz blau).

Tests: `hosted-arcane-browser.contract.py`, `native-research-story-browser.cjs`.

## 124 · Mana-Labyrinth für die Inhibitoren (23.12.2026, Autor: „ein Feld mit Gängen, die wie ein Labyrinth wirken … verschiedene Inhibitorkristalle … um den richtigen Widerstand herzustellen“)

- Freies Spiel neben den Lehren ELE-002, 003, 005 und 007: Inhibitorkristalle in die Fassungen der Gänge ziehen, dann Start. Immer neue Labyrinthe, jedes nachweislich lösbar.
- **Passt der Widerstand:** Das Mana füllt den Gang türkis und das Herz erwacht. **Zu klein:** Das Mana wird weiß und zerstäubt in Partikel. **Zu groß:** Es wird rot, und der Strahl wird umso schmaler, je größer der Widerstand ist.
- Hintereinander zählen die Kristalle zusammen, nebeneinander teilen sich die Gänge das Mana. Ein leerer Seitengang ist nur selbst versperrt. Blinde Gänge führen ins Leere.
- Labyrinth 1 und 2 nennen den gesuchten Widerstand. Ab 3 stehen nur Druck (V) und Bedarf (A) da, der Widerstand ist selbst zu bestimmen; nach zwei Fehlversuchen gibt es einen Rat.
- Keine Belohnung, nichts wird gespeichert. Die Lehren ELE-002 und ELE-005 zeigen ihren Stromkreis jetzt ebenfalls als Gang mit denselben Farben; Aufgabe und Prüfung bleiben unverändert.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Kristallwerte 1, 2, 3, 4, 6, 8 und 12 Ω mit ihren Farben, Reihenfolge der Stufen.

Tests: `mana-labyrinth.test.cjs` (14 Stufen mit je 200 Labyrinthen), `hosted-arcane-browser.contract.py`.

## 128 · Fusionszauber mit eigenen Formen (23.12.2026, Autor: „beim Drachen könnte der Drache in einem X-Pattern Dive Bombs machen und in seiner Flugbahn alles in Brand setzen, Hauptschaden bleibt x Mittelpunkt“, „an den Ideen orientieren, dass besondere Fusionskerne auch noch Besonderheiten bekommen“)

- Jeder der zehn Fusionskerne hinterlässt ein eigenes Bodenfeld (Brandspur, Weihefeuer, Lava, Blitzfeld, Giftschwaden, Seelenreif, Dampfschwaden, Leerenriss, Blutranken, Sternsplitter). Einfache Kerne bleiben unverändert.
- **Form bestimmt den Ort:** Geschoss und Berührung am Ziel, Strahl auf der ganzen Bahn und ein Feld weiter, Kegel im Kegel, Fläche auf fünf Feldern, Falle beim Opfer, Wirbelsturm unter dem Ziel, Schlange auf ihrer Spur.
- **Drache:** fliegt je Kern ein festes Muster durch das Ziel. Feuersturm und Leerenblitz im X, Heiliges Feuer im Kreuz (je zwei Sturzflüge), Gewitter zweimal im Zickzack, Sternenfall dreimal im Stern, Lavastrom und Blutdornen im Ring, Giftnebel über neun Felder, Seelenfrost und Dampfstoß durch die dichteste Reihe. Der Hauptschaden im Mittelpunkt bleibt in der Summe gleich und verteilt sich auf die Sturzflüge.
- **Besonderheiten:** Weihefeuer heilt den Helden in der Nähe, Blutranken heilen je Opfer, der Leerenriss zieht Gegner zur Mitte, Dampfstoß stößt sie zurück.
- Felder treffen nur Gegner, einmal zu Beginn der Gegnerphase. Brennbare und leitende Gegenstände auf den Feldern reagieren nach den vorhandenen Arenaregeln.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): 1W4 bis 1W8 je Runde plus ein Viertel der Stufe, 1 bis 3 Runden Dauer, halber Schaden auf der Strahlbahn, 55 % auf der Flugbahn des Drachen, die Muster der neun übrigen Kerne.

Tests: `combat-fusionszauber-browser.cjs`, `combat-kampfeffekte-browser.cjs`.

## 125 · Der wahre Name, das Rosenfenster, das reine Wasser (23.12.2026, aus den Vorschlägen für Lehren ohne eigenes Spiel)

- **Der wahre Name** (Dämonologie, Exorzismus): Zeugnisse lesen, daraus den Namen des Schattens aus Silben legen und aussprechen. Genau ein Name passt zu allen Zeugnissen, keines ist überflüssig. Ein falscher Name löscht eine von drei Kerzen und verrät, wie viele Silben richtig sitzen. Später verdeckt der Schatten Zeugnisse (antippen wischt ihn fort) und vertauscht Silben. Ziel ist, den Menschen zu befreien, nicht ihn zu bekämpfen.
- **Das Rosenfenster** (Theologie): Fensterringe mit dem Finger drehen, bis das Sonnenlicht durch alle Öffnungen auf den Altar fällt. Manche Ringe ziehen andere mit, in Stufe III wandert die Sonne. Jedes Fenster ist lösbar.
- **Das reine Wasser** (Überleben, WILD-L05): die Quelle an ihren Zeichen beurteilen, den Filter von grob nach fein schichten, dann abkochen und die Hitze im richtigen Bereich halten. Vergiftetes Wasser ist weder durch Filter noch durch Feuer zu retten.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Religion, Einblick oder Medizin +1. Gespeichert unter `S.lanze.proben`, alte Spielstände laden unverändert.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Silben, Zeugen, Zeiten, Zahl der Kerzen und Versuche, Belohnungen, der zwölfstrahlige Stern auf dem Altar.

Tests: `glaubensproben.test.mjs` (Eindeutigkeit der Namen, Lösbarkeit aller Fenster, Filterregeln), `squire-trials-browser.cjs`.

## 126 · Botenritt und das verborgene Echo (23.12.2026, Autor: „Als Ritter muss man auch Botengänge machen, vielleicht eine Art Rennspiel in Steinbezirk, Kronhügel, Gildenring und Messingviertel … Sackgassen … ein Echo in irgendeiner Map verstecken, das mit Bewegung und Geschwindigkeit zu tun hat, für andere, Gossenkind und Novize, als Elite-Drop extrem selten“)

- Vier Viertel von oben als Labyrinth aus Straßen, schmalen Gassen, Hinterhöfen und Sackgassen. Der Finger lenkt das Pferd, zwei Knöpfe: Absteigen (oder Pferd rufen) und „Platz da!“.
- Sendungen abholen und zum Ring in derselben Farbe bringen. In Gassen und Höfe passt nur, wer absteigt. Pfeile am Rand zeigen die Richtung, nicht den Weg; der kleine Plan zeigt nur gesehene Straßen.
- Leute, Tiere, Karren, Kutschen und Hextech-Wagen sind unterwegs, im Messingviertel blasen Rohre Dampf über die Straße. Ein Zusammenstoß verletzt niemanden: Das Pferd scheut, zwei oder drei Sekunden sind verloren.
- Die Viertel sind immer gleich gebaut, die Sendungen wechseln. Die Zeit richtet sich nach dem kürzesten Weg für genau diese Sendungen. Bestzeiten werden gespeichert (`S.lanze.boten`), alte Spielstände laden unverändert.
- Je Viertel einmal 25/40/60/90 EP, 1 Ehre, 3 Bindung zum Pferd; nach dem vierten Gassenwissen +1.
- **Lehre:** Das Spiel gehört zur vorhandenen Lehre „Die Pflicht im Sturm“ (Liber Constantiae): nach einem Fehlschlag weitermachen, aber mit Maß. Eine Lehre „Gehorsam“ gibt es nicht. Elf weitere Leselehren mit passendem Spiel öffnen es nun ebenfalls direkt.
- **Verborgenes Echo „Windross“** (Legende, Wind und Körper): +2 Initiative, 5 % Ausweichen, +1 Bewegungsfeld je Zug, der erste Treffer nach einer Bewegung je Runde +1W6 Wind. Es liegt nicht im gewöhnlichen Beutetopf.
  - Knappen: In einem der vier Viertel (je Spielstand fest, aber verschieden) dreht sich in einer Sackgasse welkes Laub. Nur im vollen Galopp reißt der Wind aus; wer ihm dreimal durch die Straßen folgt, behält ihn. Das Spiel verrät den Ort nicht. Es zählt auch in der Übung.
  - Alle anderen: 0,4 % je besiegtem Elite- oder Bossgegner, verändert durch die vorhandenen Echo-Boni.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Zeiten, Belohnungen, Name und Werte des Echos, 0,4 %, die Zuordnung der Lehren zu Spielen.

Tests: `botenritt.test.mjs` (Labyrinthe, Ortskundige und Fremde, Pferd nie in Gassen, Echo), `squire-ride-browser.cjs`.

## 127 · Waffentechniken der drei Wege: Ritter, Paladin, Jäger (23.12.2026, Autor: „müssen noch für die unterschiedlichen Waffen Spezialtechniken entworfen werden, plus Cooldowns oder Bedingungen zum Auslösen, wenn dies noch nicht geschehen ist“)

Vorhanden waren 24 Klassentechniken, 17 Signaturen und vier Prüfungstechniken, für alle Helden gleich. Neu ist je Weg des Knappen eine eigene Technik für jede der acht Waffenarten, zusammen 24. Die alten bleiben unverändert.

- Der Weg folgt der Wahl des Helden: Subklasse Paladin → Paladin, Pfad Jagd → Jäger, sonst Ritter. Freigeschaltet ab Rang „Vertraut“ mit der Waffenart.
- Jede hat eine Pause in eigenen Zügen, 19 zusätzlich eine Bedingung. Ohne sie ist die Technik gesperrt und kostet nichts; der Knopf nennt den Grund.

| Waffe | Ritter | Paladin | Jäger |
|---|---|---|---|
| Klingen | Riposte (Gegner hat dich verfehlt; 1) | Eidklinge (2) | Waidmesser (Ziel geschwächt; 2) |
| Äxte, Hämmer | Rüstungsbrecher (je Ziel einmal; 3) | Richthammer (3) | Fallenschlag (3) |
| Stangen | Ansturm (zwei Felder bewegt; 2) | Lichtlanze (Ziel zwei Felder entfernt; 2) | Saufeder (Ziel kam heran; 2) |
| Bogen, Armbrust | Eröffnungsschuss (niemand neben dir; 3) | Geweihter Pfeil (nicht bewegt; 2) | Blattschuss (Ziel markiert oder verlangsamt, nicht bewegt; 3) |
| Feuerwaffen | Warnschuss (zwei Gegner; 3) | Läuternde Kugel (untot, verflucht oder unter halben LP; 3) | Großwildschuss (Elite oder Boss, nicht bewegt; 3) |
| Stäbe | Stabparade (Gegner neben dir; 2) | Fürbitte (LP unter drei Vierteln; 3) | Wurzelgriff (3) |
| Peitschen | Entwaffnen (je Ziel einmal; 3) | Lichtkette (3) | Schlinge (Ziel nicht verlangsamt; 2) |
| Schild | Schildmauer (zwei Gegner; 2) | Heilige Zuflucht (LP unter der Hälfte; 4) | Im Dickicht (niemand neben dir; 2) |

Die Zahl ist die Pause in eigenen Zügen. Übersicht mit Wirkung und Rang: Seite „Held“ und Liber Disciplinae.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): alle Namen, Werte, Bedingungen und Pausen, der Rang „Vertraut“, Ritter als Weg aller übrigen Knappen.

Tests: `wegtechniken.test.cjs` (jede Technik gesperrt ohne Bedingung, wirksam mit ihr, danach Pause).

## 128b · Übungen der Tugend (23.12.2026, Autor: „für die Lehren ohne Minigames … passende und spaßige Minigames recherchieren und bauen“, „Haben alle Lehren von Paladin, Ritter oder Jäger Minispiele?“)

- **Die offene Hand** (Mitgefühl, Opfer): Menschen kommen an die Tempeltür. Ihr Anblick passt immer zu zwei Nöten, erst Nachfragen macht sicher. Brot, Decke, Salbe, Wasser hinüberziehen oder zuhören; ein Helfer holt Nachschub.
- **Was weiß ich wirklich?** (Weisheit): Jeder Zeuge sagt etwas, eine bekannte Zahl lügt. Genau ein Schluss passt zu allem. Eine Aussage je Fall darf nachgeprüft werden. Die Fälle entstehen immer neu, mit Berufen statt Namen.
- **Die Eskorte** (Mut): Pilger durch den Wald führen und sich zwischen Wolf und Pilger stellen. Wer die Wölfe jagt, lässt die Pilger allein und verliert. Hilfe rufen ist erlaubt.
- **Der Anker im Sturm** (Standhaftigkeit): Wind und Wellen lassen sich nicht ändern, nur das Steuer. Bug in die Welle drehen, in der Ruhe schöpfen.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Überzeugen, Nachforschung, Einschüchtern oder Konzentration +1. Gespeichert unter `S.lanze.proben`.
- 16 der 18 Tugendlehren öffnen jetzt ein passendes Spiel. Offen: „Mut zum Widerspruch“ und „Die Kraft des Nicht-Erzwingens“ (erledigt mit 131 und 132).
- Die langen Browserprüfungen der Knappen laufen auf GitHub in vier Aufgaben nebeneinander statt in zwei. Es ist keine Prüfung weggefallen.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Regeln, Zeiten, Texte, Belohnungen und die Zuordnung der Lehren.

Tests: `tugendspiele.test.mjs` (gute und schlechte Spielweisen, Eindeutigkeit jedes Falls), `squire-virtue-browser.cjs`.

## 129 · Proben des Jägers und die Schulen der Waffe (23.12.2026, wie 128)

- **Ein Zeichen, vier Befehle:** neun Wege als Rätsel. Der Wolf folgt, wartet auf der Trittplatte, hält einen Räuber in Schach oder hilft, einen Stamm als Brücke ins Wasser zu schieben. Jeder Weg ist nachweislich lösbar und braucht genau die Zeichen, die er lehrt.
- **Die Zeichen des Himmels:** Schwalben, Morgenrot, Tau, Ring um die Sonne, Wolkentürme und andere echte Wetterzeichen deuten, dann gehen, rasten oder den Umweg nehmen. Einzelne Zeichen können täuschen. Ein Tippen zeigt die Regel dahinter.
- **Die Schwachstelle der Bestie:** ausweichen, dann eine Stelle prüfen. Das Buch nennt die Stelle der Art, dieses Tier kann abweichen. In Stufe III schützt es die Stelle nach drei Treffern.
- **Die acht Schulen der Waffe:** Gegner kommen näher, jeder verlangt eine andere Waffenart. Zweimal dasselbe hintereinander kommt nie vor.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Tierkunde, Überleben, Natur oder Athletik +1. Gespeichert unter `S.lanze.proben`.
- Ohne passendes Spiel blieben damals „Die Beute des Waldes“, „Die große Feldprüfung“, zwei Tugendlehren und etwa die Hälfte der Kirchenlehren (alle erledigt mit 130 bis 133).

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Regeln, Zeiten, Wegkarten, Belohnungen und die Zuordnung der Lehren.

Tests: `meisterproben.test.mjs` (Lösbarkeit, kluge und blinde Spielweisen), `squire-master-browser.cjs`.

## 130 · Proben der Kirche (23.12.2026, wie 128)

- **Echo oder Geist** (Seele, Echos und Erinnerungen): eine blasse Gestalt beobachten. Ein Echo wiederholt Worte und Schritte genau, ein Geist wählt neue Worte und nimmt den Helden wahr, der Wind bewegt nur den Vorhang. Wenige Proben helfen: ansprechen, in den Weg treten, Fenster schließen. In Stufe III sind manche Geister scheu.
- **Der Schutz der anderen** (Segen und Schutz, Gebet, Mut und Besonnenheit): Das Licht der Priesterin weitet sich nur in der Ruhe. Zu den Pilgern gehen, stehen bleiben, das herabfallende Dunkel auffangen. Schweres Dunkel hält nur die Mitte.
- **Die Weihe des Wassers** (Aufbau eines Rituals, Wasserweihe): aus Hinweisen die einzig mögliche Folge der Schritte erschließen und sie dann mit dem Finger ausführen: wischen, streuen, rühren, zeichnen, stillhalten, läuten.
- **Die verborgene Schrift** (Folianten): Kerze, Streiflicht und Mondglas zeigen je andere Tinten. Danach die Randnotiz finden, die von derselben Hand stammt wie die Seite.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Einblick, Medizin, Religion oder Geschichte +1. Gespeichert unter `S.lanze.proben`.
- Damit öffnen alle 16 sichtbaren Kirchenlehren ein passendes Spiel. Insgesamt sind es 52 von 56 Lehren; offen waren „Die Beute des Waldes“, „Die große Feldprüfung“, „Mut zum Widerspruch“ und „Die Kraft des Nicht-Erzwingens“ (erledigt mit 131 bis 133).
- Die Schritte der Wasserweihe sind reine Spielübung und keine festgelegte Liturgie der Zwölf.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Regeln, Zeiten, Texte, Ritualschritte, Belohnungen und die Zuordnung der Lehren.

Tests: `kirchenproben.test.mjs` (Eindeutigkeit der Folgen und Hände, gute und schlechte Spielweisen), `squire-rites-browser.cjs`.

## 131 · Beute des Waldes und Mut zum Widerspruch (23.12.2026, Wunsch des Autors 16:44)

- **Die Beute des Waldes** (Jägerlehre „Die Beute des Waldes“): Funde vom Tisch an den passenden Ort ziehen: räuchern, spannen, trocknen, Truhe oder Grube. Frisches verdirbt, Verdorbenes steckt den Rest an. Ab Stufe II liegt Giftiges dazwischen, die Eibe ist dann immer dabei, in Stufe III auch Doppelgänger wie Knollenblätterpilz neben Champignon. Antippen nennt nur die Merkmale, nicht das Urteil. Gift am falschen Ort kostet ein Leben und verdirbt, was dort hängt.
- **Mut zum Widerspruch** (gleichnamige Tugendlehre): Waffenmeister Brakk behauptet mit voller Überzeugung etwas Falsches. Der Held baut seine Antwort aus seinen Fertigkeiten. Eine Fertigkeit stärkt die nächste, zum Beispiel Etikette vor Geschichte oder Einblick vor Überzeugen. Brakk soll zur Einsicht kommen, ohne sein Gesicht zu verlieren. Schreien allein führt nie zum Ziel.
- Die eigenen Fertigkeitswerte des Helden stärken die jeweiligen Worte. Alle Stufen sind auch ohne sie zu schaffen.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Überleben oder Überzeugen +1. Gespeichert unter `S.lanze.proben`.
- Damit haben 54 von 56 Lehren ein Spiel. Offen waren „Die große Feldprüfung“ und „Die Kraft des Nicht-Erzwingens“ (erledigt mit 132 und 133).
- Die Merkmale der Pflanzen sind Spielwissen und kein Bestimmungsbuch.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Regeln, Zeiten, Brakks Behauptungen und Antworten, Stärke der Verbindungen, Belohnungen.

Tests: `beutewort.test.mjs` (gute und schlechte Spielweisen, Gift, Vorschau gleich Ergebnis), `squire-courage-browser.cjs`.

## 132 · Die leere Hand (23.12.2026, Wahl des Autors 18:00: Idee A)

- Fünftes Spiel der Tugendübungen, zur Lehre „Die Kraft des Nicht-Erzwingens“. Der Held schlägt niemanden. Ist ein Angreifer im Ring, wird die Zeit langsamer, und ein Wisch in seine eigene Laufrichtung führt ihn weiter. Ein wenig lässt sich die Richtung ändern: ins Heu oder in die Tränke.
- Gegen seine Richtung zu wischen kostet ein Leben, quer dazu bringt nichts, ins Leere zu greifen kostet einen Moment. Wer im Sand landet, steht wieder auf.
- Ab Stufe II stehen Brunnen und Eierkorb im Weg. Dazu kommen Leute, die man in Ruhe lässt: Der Bote bringt einen Brief (und ein verlorenes Leben zurück), das Großmaul zieht von selbst ab. Schmiedelehrlinge haben so viel Schwung, dass man sie nur wenig lenken kann. Ein Weitergeleiteter kann andere mitreißen.
- Nichtstun genügt nicht: Wer einen Angreifer nicht weiterleitet, wird umgerannt (Hinweis der Lehre: Nicht-Handeln ist keine Untätigkeit).
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Akrobatik +1. Gespeichert unter `S.lanze.proben`.
- Damit haben 55 von 56 Lehren ein Spiel. Offen war „Die große Feldprüfung“ (erledigt mit 133).

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Regeln, Zeiten, Figuren, Sprüche und Belohnungen.

Tests: `leerehand.test.mjs` (gute und schlechte Spielweisen, jeder Angreifer lässt sich weich lenken), `squire-virtue-browser.cjs`.

## 133 · Die große Feldprüfung (23.12.2026, Freigabe des Autors 19:14)

- Drei Tage allein im Tal, zur Jägerlehre „Die große Feldprüfung“. Auf einer Karte mit zehn Orten reicht das Tageslicht für vier Aufgaben (in Stufe III am zweiten Tag für drei, am letzten Tag immer für zwei).
- Fährte, Sammeln, Feuer, Schießen und Heimweg spielen kurze Fassungen des Jägerhandwerks (Entscheidungen 100 und 104). Wasser, Himmel, Lager und Vorratsprüfung kosten nur Licht.
- **Folgen:** Wasser ist erst abgekocht oder oberhalb der Quelle geschöpft sicher. Giftiges im Korb schlägt nachts zu, wenn man den Vorrat nicht prüft. Die Mulde läuft bei Regen voll, der alte Baum bricht im Sturm, das Dach braucht für den Sturm eine zweite Lage. Nachts kommt ein Tier: Gegen Fuchs und Wildschwein hilft es, den Vorrat hochzuhängen, gegen den Wolf das Feuer.
- Unter 50 Kraft zittern die Hände, und die kurzen Spiele werden schwerer.
- **Der Bericht:** Am Ende fragt die Meisterin nach fünf Gefahren. Gelöste zählen am meisten, eine ehrliche Antwort zählt immer, Prahlen kostet einen Punkt.
- Je Stufe einmal 20/40/60 EP und 1 Ehre. Stufe III: Überleben +1. Gespeichert unter `S.lanze.proben`.
- Damit haben alle 56 Lehren ein Spiel.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): Karte, Orte, Zahlen, Folgen, Texte und Belohnungen.

Tests: `feldpruefung.test.mjs` (mit Plan, planlos, untätig, prahlend; jede kurze Fassung ist auch müde lösbar), `squire-field-browser.cjs` (ganze Reise über die sichtbaren Knöpfe).

## 134 · Gelebte Tugend (23.12.2026, Auftrag „Gelebte Tugend und der gefallene Paladin“, Teil A, Freigabe des Autors 19:59)

- Gilt für alle Knappen, auch Ritter und Jäger. Sechs Tugenden von 0 bis 100, Start 50, kein Verfall. Grundlage ist der vorhandene Planer `virtue-projection.mjs`; `virtue-deeds.mjs` ergänzt die feste Liste von 19 Taten.
- Kleine Tat +3, große Tat +6, kleiner Bruch −4, schwerer Bruch −10. Je Tugend und Tag höchstens 6 Punkte, außer bei schweren Brüchen.
- Der DM nennt nur eine Tat aus der Liste. Unbekannte Taten und Zahlen werden verworfen. Jede Tat gehört zu einem gebuchten Zug und zählt auch nach Laden und erneutem Versuch einmal.
- **Vorwarnung:** Eine senkende Option trägt „Das widerspricht deinem Eid“. Bei Freitext fragt das Spiel nach. Optionen ohne Kennzeichnung und verlorene Proben senken nie.
- **Heilige Magie (Wunsch des Autors 19:59):** Der Durchschnitt aller sechs Tugenden stärkt Lichtschaden und Heilung durch Licht: ab 60 um 5 %, ab 70 um 10 %, ab 80 um 15 %.
- Ab 75 begegnen Figuren dem Helden respektvoller, bis 25 misstrauisch. Tugend gibt keine EP und keine Ehre.
- Karte unter Held → Welt, Erklärung über den i-Knopf. `admin_dev` kann die Werte dort setzen.
- Gespeichert unter `S.lanze.tugend`. Alte Spielstände starten mit 50.
- **Für Teil B entschieden:** In der Krise zählt der Durchschnitt der drei niedrigsten Tugenden statt aller sechs, weil die Schwellen des Auftrags sonst erst nach 5, 10 und 15 schweren Brüchen greifen.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): die Stufen des Bonus; welche Tat klein, groß oder schwer ist. Abweichung vom Auftrag: Je Szene zählen höchstens eine gute Tat und ein Bruch statt nur einer Tat. Sonst könnte eine kleine gute Tat einen schweren Bruch in derselben Szene verdecken.

Tests: `virtue-deeds.test.mjs` (Grenzen, Wiederholung, Bonus), `squire-tugend-browser.cjs` (echte Züge mit ersetztem Modell, 320 und 390 Pixel).

## 135 · Die Krise des Paladins (23.12.2026, Auftrag Teil B, Freigabe des Autors 21:00)

- Nur für aktive Paladine. Grundlage ist der vorhandene Planer `paladin-crisis.mjs`; `oath-crisis.mjs` ergänzt Schwellen, Verlauf und den Weg zurück.
- Gezählt werden bestätigte Brüche der letzten 30 Spieltage: 2, 4, 6 und 8. Zusätzlich muss der Durchschnitt der **drei niedrigsten** Tugenden unter 50, 42, 34 oder 26 liegen (Entscheidung 134). Höchstens eine Phase je Tag, in beide Richtungen.
- **Zweifel** und **Zwiespalt** wirken nur in der Geschichte. **Schwindendes Licht:** heilige Magie −15 %. **Gebrochener Eid:** −30 %. Der Tugendbonus ruht in diesen beiden Phasen. Zauber, Kerne und Wissen bleiben vollständig.
- Die Stimme der vierten Nachtwache kehrt in Phase 4 zurück und weiß, wie oft der Held ihre Macht genommen und ob er sie behalten hat. Die Nachtwache selbst zählt nicht als Bruch.
- **Weg zurück:** Der Spieler wählt einen seiner echten Brüche. Nur eine große Tat derselben Tugend steht dafür ein, ab Phase 3 zwei an verschiedenen Tagen. Danach wird die Krise um eine Phase leichter, und der Bruch zählt nicht mehr. Einmal am Tag kann er eine passende Szene suchen.
- Phase 4 bleibt, solange der Spieler nichts wählt. Phase 5 kann erst mit Teil C entstehen. Verborgene Wege stehen weder im Prompt noch in der Anzeige. Solange der Eid hält, deutet nichts auf die Krise hin.
- Gespeichert unter `S.lanze.krise`. Alte Spielstände starten ruhig, frühere Brüche vor dem Paladin zählen nicht. `admin_dev` kann die Phasen 0 bis 4 setzen.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): alle Texte, die Worte der Stimme, das Wappen mit den Rissen, Namen und Bedingungen der vier Wege zurück, eine Tat bis Phase 2 und zwei ab Phase 3.

Tests: `oath-crisis.test.mjs`, `squire-eid-browser.cjs` (echte Züge mit ersetztem Modell, 320 und 390 Pixel).

## 136 · Der Scheideweg (23.12.2026, Auftrag Teil C, Freigabe des Autors 23:07)

- Wer den Eid gebrochen hat (Phase 4), kann ihn selbst niederlegen. Das geht nur über eine eigene, bestätigte Wahl. Weder der DM noch das Spiel können jemanden fallen lassen. `scheideweg.mjs` setzt auf die vorhandenen Planer `paladin-crisis`, `fallen-paths` und `fallen-transitions` auf.
- **Ohne Eid:** Zauber, Kerne, Wissen und Waffentechniken bleiben. Die heilige Magie bleibt um 30 % geschwächt.
- **Der Büßer** ist immer offen. Drei Stationen: Bekenntnis für einen echten Bruch, Dienst ohne Abzeichen an drei verschiedenen Tagen, dann die dritte oder vierte Nachtwache, ohne der Stimme etwas zu nehmen. Ein neuer Bruch nimmt einen Diensttag zurück. Danach spricht er den Eid noch einmal und ist wieder Paladin in Phase 4 mit offenem Rückweg.
- **Der Eidlose** erscheint erst, wenn der Held mindestens einmal aus eigener Überzeugung gegen einen Befehl gehandelt hat (neue wertfreie Tat `befehl`). Er formuliert drei eigene Grundsätze und bindet jeden an eine Tugend. Leben diese drei im Schnitt ab 60, 70 oder 80, gibt es +1, +2 oder +3 Waffenschaden.
- **Wechsel:** Der Eidlose kann mit einem Bekenntnis Büßer werden. Der Büßer kann eidlos werden, wenn er in der Buße erneut nach eigener Überzeugung handelt.
- Verborgene Wege stehen weder im Prompt noch in der Anzeige. Schattenpaladin, Blutritter und Ritter der Leere bleiben unerwähnt, bis Teil D freigegeben ist.
- Gespeichert unter `S.lanze.weg`. `admin_dev` kann den eigenen Weg als entdeckt setzen; fallen muss auch er selbst.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): alle Texte, das Bild vom Scheideweg, drei Diensttage, welche Taten als Dienst zählen, der Waffenschaden des Eidlosen, die Vorschläge für die Grundsätze und die Bedingungen für den Wechsel.

Tests: `scheideweg.test.mjs`, `squire-scheideweg-browser.cjs` (echte Züge mit ersetztem Modell, 320 und 390 Pixel).

## 137 · Die sechs Wege des Vermächtnisses (23.12.2026, Wunsch des Autors 21:57)

„Dieses Item braucht mehr Liebe, Fortschrittsbalken und Infos zu dem Pfad, den man gerade trainiert.“ Das Unvollendete Vermächtnis (`IX-D10`) hatte bisher nur einen Text und keine Wirkung.

- **Grundlage:** die Tabelle im Zusatzregister (`integration/item-expansion/canonical/Zusatzregister.md`) mit sechs Wegen und 20, 60 und 150 Übungen. Gerechnet wird mit der vorhandenen Meisterschafts-Engine (`data/engine/mastery-engine.js`).
- Ein Weg wirkt und übt nur, wenn seine drei Dinge direkt daneben liegen. Ein Gegenstand erfüllt immer nur eine Anforderung. Wechseln geht jederzeit außer im Kampf, der Fortschritt bleibt erhalten.
- Die Karte zeigt Rang, Balken, Zahl der Übungen, fehlende Dinge mit Beispielen, wie man übt, und was jeder Rang gibt.
- Sind alle sechs Wege gemeistert, gibt es +2 auf alle Attribute und einen zweiten aktiven Weg. Vorher steht davon nichts auf der Karte.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144):
- Höchstens eine Übung je Kampfrunde und sechs je Kampf, außerhalb eine je halber Stunde Spielzeit. Gelungenes Herstellen zählt immer, weil es Material kostet.
- Was als Übung zählt: Krieger Waffentreffer; Magier eigene Zauber; Ingenieur ausgelöste Module und Bauen als Hextech-Feinmechaniker; Alchemist hilfreiche Tränke, geworfenes Gift und Brauen; Wanderer gelungene Proben auf Überleben, Natur, Wahrnehmung, Nachforschung, Tierkunde und Sammeln; Schatten gelungene Proben auf Heimlichkeit, Täuschung, Fingerfertigkeit und Treffer gegen Vergiftete oder Geblendete.
- Welche Gegenstände als alchemistisches Werkzeug, Erkundungswerkzeug und Illusionsitem gelten (Liste `VERM` in `07-systeme-klang.js`).
- „+2 Erkundung“ heißt +2 Wahrnehmung und Nachforschung. „+2 Hextech- und Reparaturproben“ heißt +2 beim Bauen als Hextech-Feinmechaniker, weil es keine Reparaturprobe gibt.
- „Aus der Heimlichkeit“ heißt: verschleiert, mit Hinterhalt-Fähigkeit oder höchstens 30 Minuten nach einer gelungenen Heimlichkeitsprobe.

Tests: `mastery-regression.cjs`, `unvollendetes-vermaechtnis-browser.cjs` (echte Angriffe, Zauber, Tränke und Proben, Speichern und Laden, 320 und 390 Pixel, iPad).

## 138 · Das Nexus als ganze Seite (23.12.2026, Wunsch des Autors 23:42)

„Zu viel Text am Anfang … das Spielfeld muss wichtigstes Element und groß im Bild sein. Was zu tun ist, sollte erst als Flüsterstimme im Kopf sein.“

- Das Nexus öffnet als ganze Seite statt als Fenster. Während der Prüfung gibt es nichts zu scrollen.
- **Spielfeld zuerst:** Der Ausschnitt richtet sich auf die spielbaren Felder. Ein Knopf wechselt zum ganzen Feld, Zoomen und Schieben bleiben. Versiegelte Steine sind blasser.
- **Flüstern:** Zu jeder Prüfungsart gibt es einen kurzen Gedanken über dem Feld. Er verblasst nach acht Sekunden oder beim ersten Tippen und lässt sich noch einmal hören. Er sperrt nichts.
- Der genaue Auftrag und die Beziehungen stehen im Buch, einem Blatt von unten.
- **Vorräte als Symbole:** Arkanstaub violett, Bindungsessenz gold, Runentinte blau, Arkankristall türkis, jeweils mit dem Bestand. Fehlt etwas, ist das Symbol rot. Das Flüstern und ein Antippen sagen, wo es das gibt.
- Kleine Knöpfe mit Symbol, nur „Prüfen“ ist hervorgehoben. „Aufgeben“ steht klein oben rechts.
- Rätsel, Kosten, Prüfung, Belohnung und Speicherung sind unverändert. Die Vorschau im Admin-Labor behält ihre Ansicht.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): die zehn Flüstertexte, der kurze Text vor dem Befragen, Farben und Symbole.

Tests: `nexus-vollbild-browser.cjs` (320 und 390 Pixel, Querformat, Rechner, iPad), `native-nexus-story-browser.cjs`, `browser_nexus_gestures.py`, `arcane-source-pin.contract.cjs`.

## 139 · Alle 123 Lehren als ganze Seite (24.12.2026, Wunsch des Autors 00:33)

„Nach diesem Vorgehen bitte alle Lehren des Magiers einmal korrigieren und durchgucken, UI anpassen.“

- Forschungswerkstatt, Übung, Vorlesung und Prüfung füllen die ganze Seite. Das Bild steht oben, „Prüfen“ ist immer sichtbar. Nur die Regler darunter scrollen, wenn eine Lehre viele davon hat.
- **Flüstern:** Die Aufgabe erscheint kurz als Gedanke über dem Bild und bleibt als kurzer Auftrag darunter stehen.
- **Klare Aufgaben:** Fast alle Aufgabentexte sind neu geschrieben, mit denselben Zahlen und Bedingungen. Der ursprüngliche Wortlaut steht in der Prüfung unter „Buch“. Werte, die im Bild stehen, wiederholt der Text nicht immer.
- Zahlen erscheinen mit Komma und gerundet, Schalter heißen „nein/ja“ statt „0/1“, ausgewählte Knöpfe sind lesbar. Beschriftungen in den Bildern sind auf dem Handy größer.
- Eine Lehre beginnt mit der Übung. Die Vorlesung ist eine eigene Leseseite hinter „Lesen“. Den Rat des Lehrmeisters gibt es weiterhin in drei Stufen, hinter „Rat“.
- **Werkstattliste:** Zeit, Mana, Material, Erfahrung und Verlust stehen als farbige Zeichen auf der Karte. Der vollständige Text bleibt für Vorleseprogramme erhalten.
- Aufgaben, Lösungen, Kosten, Prüfung, Belohnung und Speicherung sind unverändert. Der Lehrkern ist nicht angefasst. Das Admin-Labor behält seine Ansicht.

Selbst festgelegt (durchgesehen am 24.12.2026, siehe 144): alle neu formulierten Aufgabentexte, der Start mit der Übung statt der Vorlesung, Farben und Zeichen der Kosten.

Tests: `lehren-vollbild-browser.cjs` (123 Aufgabentexte in je 40 Varianten; 123 Lehren bei 390 und 320 Pixel und im Querformat; der echte Weg durch das Spiel auf Handy, Rechner und iPad), `hosted-arcane-browser.contract.py`, `admin-research-browser.cjs`.

## 144 · Durchsicht aller selbst festgelegten Punkte (24.12.2026, Autor: „den Katalog mit KI-Entscheidungen durchgehen, von der neusten bis zur ältesten, mit Überprüfung, ob es noch aktuell ist“)

Alle 46 Einträge mit „Selbst festgelegt“ von 85 bis 140 wurden mit dem Code verglichen und dem Autor vorgelegt. Bei 140 steht der Vermerk nur hier. Nicht aufgeführte Einträge bleiben, wie sie sind; der Autor hatte dazu keine Einwände.

**Geändert**
- **139:** Eine neue Lehre beginnt beim ersten Mal mit der Vorlesung, danach immer mit der Übung. Gemerkt wird das je Gerät und Spielstand (`localStorage`), nicht im Spielstand.
- **136:** Der Büßer dient sieben statt drei Tage. Der Eidlose bekommt +2, +4 und +6 statt +1, +2 und +3 Waffenschaden.
- **98 bis 133:** Die EP aller Prüfungsspiele der Knappen sind halbiert, von rund 4.900 auf rund 2.450. Die Ehre bleibt. Schon erhaltene EP bleiben.
- **98 bis 133:** Dauerboni aus diesen Spielen zählen je Fertigkeit höchstens +2. Vorher waren bis zu +6 Überleben und +4 Tierkunde möglich. Initiative, Rettungswürfe und die Boni der Magier sind nicht betroffen.
- **126:** Windross fällt mit 1 % statt 0,4 %.
- **85:** Schmiede in Gildenring, Kronhügel, Steinbezirk und Gosse bessern Rüstung und Schild gegen Geld aus, zu finden beim Händler. Preis: 30 % des Kaufpreises, anteilig nach Schaden, mindestens 25 Kupfer. Bisher ging das nur mit einem Zauber.

**Bestätigt**
- 138 Flüstertexte, 137 Tempo des Vermächtnisses, 135 Texte der Krise, 134 Tempo der Tugend, 128 Stärke der Bodenfelder, 127 Waffentechniken, 113 gleiche Belohnung für beide Wege, 97 nur GitHub, 93 Probe gegen 16.
- **140:** Die dunklen Wege sind absichtlich schneller als das Licht.
- **110 und 105:** Urteile und Gewissensfragen bleiben Übung und ändern keine Tugend.

**Für später**
- **111:** Der Waldläufer bekommt nach Prüfung III einen echten Tierbegleiter. Seine Beschreibung verspricht ihn schon. Eigener Auftrag nach dem Feinschliff.
- **88:** Ein Nekromant als Gegenspieler zu Totenweihe und Totenbann, wichtig ab dem dritten Akt. Konzept: `docs/KONZEPT_NEKROMANT.md`.

Selbst festgelegt: Preis und Orte der Schmiede; welche Boni unter die Grenze fallen. Der Eintrag „Übungen der Tugend“ heißt jetzt 128b, weil die Nummer 128 doppelt war.

Tests: `katalog-entscheidungen-browser.cjs` (Schmied, Grenze der Boni), `lehren-vollbild-browser.cjs` (Vorlesung nur beim ersten Mal), `scheideweg.test.mjs` und die Browser-Tests der Prüfungsspiele.

## 155 · Truhen, Türen und Schränke an festen Orten (25.12.2026, Autor: Dietriche brechen „Ja“, Beute „nein aber 2ep“, Fehler „Lärm“, „Fallen könnten bei magischen Schlössern sein aber dm entscheidun“)

- **Orte:** 27 Schlösser an Orten aus dem Ortsverzeichnis, in allen zehn Bezirken, Rang I bis V. Sie erscheinen in der Geschichte als Karte „Verschlossen“, sobald der Schauplatz stimmt. Nicht im Prolog.
- **Zustand:** Das Spiel kennt ihn, der Spielleiter erzählt ihn nur. Solange ein Schloss zu ist, zählen weder Inhalt noch Beute noch eine offene Tür aus der Erzählung.
- **Beute:** Das Schloss selbst gibt keine. Der Inhalt kommt wie bisher über den Truhenvertrag vom Ort.
- **EP:** 2 EP für jedes echte Schloss, das der Spieler selbst öffnet, auch für Resonanzverschlüsse und fremde Siegel. Nicht für Übungsschlösser und nicht, wenn der Siegelbrecher allein öffnet.
- **Dietriche:** Für Stifte braucht es einen. Jeder Fehler an einem Stift kann ihn brechen. Ist der letzte weg, endet der Versuch.
- **Lärm:** Jeder Fehler ist Lärm. Beim dritten kommt verbindlich jemand nachsehen und das Schloss ruht bis zum nächsten Tag, auch wenn das Fenster nur geschlossen wird. Bei weniger Lärm entscheidet der Spielleiter, ob es jemand bemerkt.
- **Fallen:** Nur an magischen Siegeln. Das Spiel meldet, wie oft das Siegel den Helden zurückgeworfen hat, der Spielleiter entscheidet über Falle und Folgen.

Selbst festgelegt (bitte prüfen): die Liste der Orte mit Rang und Besitz (`SCHLOSS_WELT`); Bruchgefahr je Fehler 12, 16, 20, 25, 30 % (Rang I bis V), bis zur Hälfte weniger durch Fingerfertigkeit und 20 % weniger je Seltenheitsstufe des Dietrichs, der schlechteste wird zuerst benutzt; Josts Trick „Schlossknacker“ erlaubt einen Fehler mehr; ein Versuch mit Folgen dauert 10 Minuten; gelöste Kreise bleiben, Stifte fallen zurück; mit Schlossgespür III bemerkt der Held eine Falle vorher.

## 152 · Fertigkeiten, Talente und Zauber wirken auf Schlösser (25.12.2026, Autor: Fragen zu Fertigkeiten, Runenschreiber, Chronomantie und Siegelbrecher, Freigabe des Vorschlags)

- **Fingerfertigkeit, Arkanes Wissen:** wie bisher, Zeitfenster und Zielbereich bis 30 % größer.
- **Schlossgespür:** I zeigt die Federart jedes Stifts, II die Stelle, an der eine falsche Kerbe hält, III die Hilfsklammern auch ab Rang III.
- **Runenlesen:** I zeigt alle Kreise vorab, II kündigt Tor, Lauerer und Farbwechsel früher an, III zeigt die nächste Farbe im Stein.
- **Runenschreiber:** Ab Stufe 4 zählt ein magisches Siegel einen Rang niedriger, mit der Meisterschaft „Siegelmeister“ zwei, nie unter Rang I.
- **Zeitschleife:** Wer sie kennt, dehnt für 4 Mana 6 Sekunden lang die Zeit. Alles läuft halb so schnell, nur Dietrich und eigener Kristall nicht. Beliebig oft, solange das Mana reicht.
- **Siegelbrecher (ändert 86):** Reicht der Rang des Zaubers an das Siegel heran, bricht es sofort. Liegt er darunter, bricht er so viele äußere Kreise, wie er Ränge hat, die übrigen löst der Spieler. Das gilt für die Resonanzverschlüsse und für fremde Zaubersiegel in der Geschichte. Bisher zerbrach alles bis Rang + 1 erzählerisch.

Selbst festgelegt (bitte prüfen):
- Die Stärke fremder Siegel legt das Spiel je Ort fest: 1 plus ein Rang je vier Stufen des Helden, um höchstens einen Rang gestreut, höchstens V. Sie bleibt, bis das Siegel bricht. Gelöste Kreise bleiben bei einem zweiten Versuch gelöst.
- Bricht der Spieler ab, ist das Mana verbraucht und das Siegel hält.
- 4 Mana, 6 Sekunden und halbes Tempo der Zeitschleife.
- Ändert sich der Rang des Runenschreibers während eines angefangenen Siegels, beginnt dieses neu.

## 151 · Schlösser Rang IV und V (24.12.2026, Autor: Ideen für höhere Schwierigkeit, Freigabe „Ja“)

- **Allgemein:** Mit dem Rang steigt das Tempo, der Zielbereich wird schmaler (0,30 und 0,27 rad statt 0,34), bleibt auf dem Handy aber breiter als eine Fingerkuppe. Rang IV hat vier, Rang V fünf Kreise. Gelöste Kreise wandern als goldene Bänder an den Rand.
- **Farbwechsel:** Der Stein wechselt die Farbe (IV zwei, V drei Farben), der Kristall muss binnen einer Sekunde folgen, ohne den Zielbereich zu verlassen. Tippen auf den Stein, zweiter Finger oder Leertaste. Jede Farbe hat ein eigenes Zeichen.
- **Lauerer (Wächterbahn):** Außen kreisende Augen (IV eins, V zwei) zielen 1,2 Sekunden auf eine Bucht, sie glüht rot, dann feuern sie 2 Sekunden hinein. Wer bleibt, verliert ein Drittel des Siegels und fällt in die nächste sichere Bucht davor zurück. Die Startbucht ist nie Ziel.
- **Schlick (Wächterbahn, Labyrinth):** Violette Abschnitte gehen im Takt an und aus und bremsen auf 45 %. Sie flackern kurz, bevor sie angehen.
- **Labyrinth (immer letzter Kreis):** Drei Bahnen, dazwischen drehende Ringe mit je einer Lücke, Riegel quer über die Bahnen. Das Siegel brennt dabei ab (38 und 36 Sekunden). Auf den Bahnen patrouillieren Wächter (IV einer, V zwei), Lauerer (IV einer, V zwei) schießen angekündigt quer durch alle Bahnen. Ein Treffer wirft eine Bahn zurück und kostet 4 Sekunden.
- **Mechanisch IV und V:** Fünf Stifte wie Rang III, engere Scherlinie, schneller, zwei falsche Kerben.
- **Lösbar:** Jede Wächterbahn und jedes Labyrinth wird beim Erzeugen in vier Tempi durchgespielt. Ränge I bis III erzeugen unverändert dieselben Schlösser (Prüfsumme im Test).
- **Behoben:** Ein Finger, der gerade einen Kreis gelöst hat, steuert nicht mehr schon im nächsten.

Selbst festgelegt (bitte prüfen): die genauen Zahlen oben, die Namen „Meisterlich“ und „Legendär“, Reihenfolge der Kreise. Kein Schloss der Spielwelt nutzt IV oder V bisher, nur das Testfeld von `admin_dev`.

## 149 · Mechanische Schlösser als gerendertes Metallschloss (24.12.2026, Autor: „optisch soll es mehr so aussehen“, „magisches Siegel muss am Ende des Schließzylinders noch erkennbar sein“)

- **Aussehen:** schweres, graviertes Metallschloss vor einer alten Eichentür, eigener Entwurf für Valcrest, in 3D modelliert. Stimmung nach dem Vorbild des Autors, Form, Ornamente und Zeichen sind eigene.
- **Fünf Kammern:** Schlösser mit weniger Stiften haben Blindstücke in den übrigen.
- **Scherlinie:** Messingeinlage quer durch das Schloss, leuchtet, sobald ein Stift richtig steht. Klammern zeigen wie bisher auf Rang I und II den Spielraum.
- **Siegel:** Hat das Schloss auch Runenkreise, sitzt der gesprungene blaue Stein in Goldfassung am Ende des Zylinders, darunter ein Licht je gelöstem Kreis. Er liegt immer auf der obersten Ebene.
- **Regeln unverändert:** Alle beweglichen Teile zeigen den echten Zustand der Runde.

## 148 · Runenkreise, Schritt 2: Wächterbahn, Sphärensprung, Gegenpol (24.12.2026, Autor: „das ausweich spiel und der spährensprung war nicht im video“)

- **Wächterbahn:** Der Kristall läuft nur in Pfeilrichtung, einmal herum. Wächter kommen entgegen, in Buchten am Außenrand ist er sicher. Ein Treffer kostet ein Drittel des Siegels und führt zur letzten Bucht zurück, beim dritten beginnt der Kreis neu. Jede erzeugte Bahn wird vorher durchgespielt, sie ist immer ohne Treffer zu schaffen.
- **Sphärensprung:** Die Rune wechselt zwischen zwei Bahnen. Ein violettes Tor zeigt 1,2 Sekunden vorher, wo sie landet. Der Kristall muss mit.
- **Gegenpol:** Der Kristall bleibt der Rune genau gegenüber.
- **Verteilung:** Rang I Gleichlauf. Rang II Gleichlauf, dann Spiegel oder Gegenpol. Rang III Sphärensprung, Wächterbahn, dann Spiegel oder Gegenpol. Welcher von beiden es ist, folgt fest aus der Schloss-ID.

Selbst festgelegt (bitte prüfen): Tempo, Zahl der Buchten (5) und Wächter (2) auf Rang III; drei Treffer bis zum Neustart; welche Kreise auf welchem Rang liegen.

## 147 · Schlösser und Siegel, Schritt 1 (24.12.2026, Auftrag „Lock & Seal Engine“, Freigabe des Autors 15:25)

Jedes Schloss hat zwei unabhängige Schwierigkeiten: **mechanisch** (Stifte) und **magisch** (Runenkreise). Es entsteht fest aus seiner ID, Laden würfelt nichts neu. Geöffnet ist es erst, wenn alle Sicherungen gelöst sind, erst die Kreise, dann die Stifte. Konzept und offene Punkte: `docs/KONZEPT_SCHLOSS_UND_SIEGEL.md`.

- **Mechanisch:** Kammer gedrückt halten, der Stift steigt gegen seine Feder. Loslassen, wenn die Fuge auf der Scherlinie liegt. Rang I hat 2 bis 3 Stifte, II 4, III 5. Federn: weich, hart, zäh, zitternd, falsche Kerbe. Die Mechanik ist erfunden und vereinfacht.
- **Magisch:** Den Kristall auf der Kreisbahn ziehen. Gleichlauf (auf der Rune bleiben) und Spiegel (das Spiegelbild liegt auf der Rune). Rang I bis III haben 1 bis 3 Kreise. In der Mitte sitzt ein blauer Edelstein in Goldfassung (Wunsch des Autors, eigene Zeichnung): Er wird mit jedem Kreis heller und bricht beim Öffnen auf.
- **Zinken-Jost:** Das Übungsschloss ist ein zweiter Weg für die Lektion „Schlossknacker“. Zeit, ein Trick am Tag, drei Lektionen und 40 EP bleiben. Vier Fehler, dann klemmt es und man fängt neu an, ohne Kosten. Wer den Trick kann, darf ohne Belohnung weiterüben.
- **Resonanzverschlüsse:** Der Resonanzschlüssel gibt wie bisher den Zugang. Statt der Probe kann der Held die Kreise lösen: Prüfstand der Prothesenmacher Rang II, Hextech-Werkstatt Rang III. Gelöste Kreise bleiben auch nach dem Laden gelöst.
- **Würfeln** bleibt überall möglich. Dietriche gehen nicht kaputt.
- `admin_dev` hat ein Testfeld für alle Kombinationen, ohne Speichern.

Selbst festgelegt (bitte prüfen): Zeitfenster und Tempo; die Hilfe durch Können (Fingerfertigkeit oder Arkanes Wissen weitet die Fenster um höchstens 30 %); die Ränge der beiden Verschlüsse; Josts drei Sprüche.

Tests: `data/schloss/schloss.test.mjs`, `tests/schloss-browser.cjs`.

## 140 · Die drei dunklen Wege (24.12.2026, Auftrag Teil D, Freigabe des Autors 06:59)

Teil D des Auftrags „Gelebte Tugend und gefallener Paladin“ (K-E08 bis K-E11). Die Synergie „Blutritter“ heißt jetzt „Blutwacht“, damit der Name dem Weg gehört; ihre Kennung und Wirkung sind unverändert.

- **Entdeckt, nicht gewählt.** Schattenpaladin: der Stimme in der vierten Nachtwache mindestens zweimal etwas genommen. Blutritter: einen Kampf gewonnen, in dem man eigene LP gegeben hat, während ein Begleiter oder andere Menschen dabei waren. Ritter der Leere: alle sechs Tugenden tief und am nächsten Tag trotzdem weitergegangen. Vor dem niedergelegten Eid erscheint kein Name, weder in der Oberfläche noch im Prompt.
- **Kraft.** Jeder Weg lehrt vorhandene Kerne und stärkt sein Element in drei Stufen um 5, 10 und 15 %, so wie die Tugend das Licht. Schatten: Fluchnadel, Loa-Fluch, Todesgriff. Blut: Blutpakt, Lebensband, Blutdornen. Leere: Leerenblick, Leerenblitz. Heilige Magie bleibt um 30 % geschwächt.
- **Preis.** Schatten: Überzeugen −1 je Stufe, dafür Einschüchtern +1, und Figuren fürchten den Helden. Blut: Blutzauber kosten 2 LP je Mana statt Mana (vorhandene Regel der Rune Blutzoll, nie doppelt, nie tödlich). Leere: Der Spieler gibt je Stufe eine selbst gewählte Erinnerung her. Gespeichert bleibt sie, nur der Held weiß sie nicht mehr.
- **Rückkehr.** Von jedem Weg führt ein Bekenntnis zum Büßer. Gelerntes bleibt, Bonus und Preis enden. Erinnerungen kommen erst mit dem neuen Eid zurück.
- Regelkern: `integration/squire/scheideweg.mjs`, Zustand unter `S.lanze.weg`. Alte Stände laden unverändert.

Selbst festgelegt (bitte prüfen): Stufen bei 0/6/15 besiegten Verfluchten, 0/40/120 gegebenen LP und 1/2/3 Erinnerungen; mindestens 20 % der maximalen LP im Kampf für die Entdeckung des Blutritters; „tief“ heißt 35 oder weniger; drei Tage zwischen zwei Erinnerungen. Blutdornen und Leerenblitz sind Fusionskerne und kommen hier ohne Auftrag im Arkanen Nexus. Ein Wechsel vom Eidlosen auf einen dunklen Weg ist nicht vorgesehen.

## 141 · Feinschliff der Oberfläche, Teil 1 (24.12.2026, Freigabe des Autors 09:46)

Vorbereitung auf den Test mit Kollegen. Grundlage ist die Durchsicht mit einem frischen Helden (Punkte 1 bis 7).

- **Startseite:** Der Entwicklertext ist weg. Fehlt eine KI, steht oben „Dir fehlt noch ein Erzähler“ mit einem deutlichen Knopf, ebenso im Spiel.
- **Prisma der Wahl:** eigenes Zeichen statt des Sterns, der Text bleibt in den Knöpfen.
- **Eine Knopfsprache:** Verziert sind nur Hauptaktion, Kampfbefehle und Aktionskacheln. Alles andere ist schlicht, Gewähltes leuchtet türkis. „Annehmen“ am Auftragsbrett ist jetzt Hauptaktion.
- **Eine Fläche:** Karten in Fenstern und die Attribute haben denselben dunklen Grund mit Goldrand.
- **Schließen** steht in jedem Fenster oben links neben dem Titel, wie beim Nexus, und bleibt beim Scrollen da. Fragen wie „Abbrechen“ oder „Später“ behalten ihre Knöpfe unten.
- **Kampf:** Lebens- und Manatafeln sind dunkel. Verdeckt eine Figur eine andere, ist sie weniger durchsichtig (72 statt 55 %).

Selbst festgelegt (bitte prüfen): die Texte zum Erzähler, das Prisma-Zeichen, das Schließen links.

Test: `feinschliff-browser.cjs`. Teil 2 folgt: Karte, Handwerk, Tempel, Arena, Chronik, Kopfbereich.

## 142 · Feinschliff der Oberfläche, Teil 2 (24.12.2026, Freigabe des Autors 09:46)

- **Stadtkarte:** Die Freigabe für alle kam zeitgleich mit #380. Hier kommen größere Bedienflächen und die Prüfung dazu, dass Spieler auf keiner Ebene, in keinem Gebäude und in der Suche etwas Unentdecktes sehen.
- **Kopfbereich:** Außerhalb der Geschichte ist er deutlich niedriger. Das Datum steht nur noch in der Geschichte und im ausgeklappten Kopf.
- **Tempel und Arena:** Jeder Gott und jede Waffenart hat ein eigenes Zeichen, die Arena zeigt den Fortschritt als Balken.
- **Handwerk:** Zu teure Zeilen bleiben lesbar, der Preis ist rot. Der Materialbeutel ist kürzer und klar beschrieben.
- **Chronik:** Technische Szenennummern sieht nur `admin_dev`, ein leeres Beweisbrett erscheint nicht.

Selbst festgelegt (bitte prüfen): Zeichen und Farben der zwölf Götter, das Datum nur in der Geschichte.

Tests: `feinschliff-browser.cjs`, `karte-erkundung-admin-browser.cjs` (Spielersicht ohne Verrat). Symbole: game-icons.net, CC BY 3.0.

## 143 · Der Pakt (24.12.2026, Wunsch des Autors 08:55 und 08:59)

Der vollständige Verfall am Ende eines dunklen Weges. Auftrag des Autors: ein Pakt mit einem Dämon, der Held verliert seine heiligen Zauber und bekommt Eldritch-Zauber, dazu je Weg eine neue Aura.

- **Der Dämon** ist die namenlose Stimme aus der Nachtwache. Er bekommt keinen Namen und keine Herkunft; der Dungeonmaster darf beides nicht erfinden. Er steuert den Helden nie.
- **Angebot** erst auf Stufe III eines dunklen Weges und ab 75 Korruption. Der Vertrag steht im Wortlaut auf dem Blatt. Wer „Der wahre Name“ bestanden hat, sieht die beiden Fallen. Unterschrieben wird nur mit doppelter Bestätigung.
- **Gewinn:** Element +25 % statt +15 %, Leerenblick und der neue Kern Ruf des Abgrunds, nach zwei Diensten Die namenlose Hand; einmal je Kampf für drei Runden eine Dämonengestalt. Verbotene Magie verpufft nicht mehr durch Korruption.
- **Preis:** Korruption 100, keine Läuterung. Alle heiligen Zauber und Kerne verstummen. Sie liegen unverändert im Vertrag und kommen mit dem neu gesprochenen Eid zurück. Alle paar Tage ein Dienst; wer ablehnt, verliert der Reihe nach ein Viertel der LP (nie tödlich), eine Erinnerung oder die Gunst einer Figur.
- **Auren der Wege** (schon ohne Pakt, Rang gleich Stufe, mit Pakt einer mehr): Aura des Grabes (Nekromantie) verflucht, Aura des Blutdursts entzieht LP und heilt, Aura der Leere treibt in den Wahnsinn. Es gelten die Regeln der vorhandenen Auren aus Entscheidung 91.
- **Rückweg:** drei Zeugen an drei Tagen, dann die Prüfung „Der Namenlose“ aus dem Spiel „Der wahre Name“. Danach wie bei jedem dunklen Weg Bekenntnis, Buße, Weihe und Eid.
- Regelkern `integration/squire/daemonenpakt.mjs`, Zustand unter `S.lanze.pakt`.

Selbst festgelegt (bitte prüfen): alle Zahlen oben; Auren kosten 4 Mana (Blutritter 8 LP) mit 15 % Verflucht, 1 LP und 10 % Wahnsinn je Rang; drei Tage Pause und Frist je Dienst; auf einem dunklen Weg gibt Magie des eigenen Elements 2 statt 1 Korruption, beim Schattenpaladin auch Voodoo. Als heilig gelten Lichtmagie, Licht-Kerne, der Segen der Vitalität und ihre Verbindungen. Waffentechniken bleiben.

## 145 · Schulleitung und Siegel im Arkanum (24.12.2026, Autor)

- **Rektorin Maelis Sternwart** leitet die Magierakademie und ist damit auch die Forschungsmeisterin aus Beschluss 24. Aurelius Fenn ist nicht mehr Rektor.
- **Versiegeltes Geschoss (−2, `ARK-108`):** Eine spätere Quest mit der Rektorin bricht das Siegel. Sie steht allen Herkünften offen. Bis dahin bleibt es für Spieler zu. Die Zellen darunter sind Platz für spätere Geheimnisse.
- **Hinweis für die Quest:** Der Knopf −2 erscheint erst, wenn die Siegelkammer (`ARK-036`) bekannt ist. Hinweise darauf geben bisher nur Szenen für Novizen (HN07-S03) und Knappen (HK18-S02). Die Rektorin sollte die Kammer deshalb zu Beginn selbst zeigen.

Selbst festgelegt (bitte prüfen): Fenn bleibt als **Prorektor** ein möglicher Drahtzieher der Novizen-Geschichte, ältere Spielstände ziehen nach. Die Spielleitung kennt die Rektorin als vertrauenswürdig.

Test: `schulleitung.cjs`.

## 146 · Weihwasser (24.12.2026, Autor: „starte mit weihwasser“)

Schließt HOLY-02a an das Spiel an. Grundlage ist die Vorgabe des Autors vom 15.12.: Weihwasser verbrennt Untote, Säure senkt die Rüstung oder einen Widerstand.

- **Gewinnen:** Wer als Knappe „Die Weihe des Wassers“ bestanden hat, weiht einmal am Tag Wasser: eine Phiole je bestandener Stufe, höchstens drei. Kosten: 3 Mana, 30 Minuten und ein Glas je Phiole. Alle Herkünfte können es im Kirchenbezirk kaufen, dort liegen immer zwei Phiolen.
- **Untote:** 2W6 + halbe Stufe Licht, zwei Runden Brennend und eine Stufe der vorhandenen Korrosion (RK und Waffenschaden −1, drei Runden). Hat der Untote einen natürlichen Widerstand, sinkt stattdessen der stärkste um 20 Prozentpunkte und kommt nach drei Runden zurück.
- **Lebende** werden nur nass.
- **In der Geschichte:** einen Ort oder ein Grab segnen oder jemanden prüfen. Der Dungeonmaster darf niemanden nachträglich zum Untoten machen und verrät keine Geheimnisse der Haupthandlung.
- **Gelebte Tugend** stärkt es wie alle heilige Magie. Nach einem Pakt (143) wird das Glas glühend heiß und ist bis zum neuen Eid nicht benutzbar.
- **Behoben:** Die Wächterprüfung der Gegner setzte die Rüstung jede Runde auf den Startwert. Dadurch senkte Korrosion (85) nur den Waffenschaden. Jetzt sinkt auch die Rüstung.
- Regelkern `integration/squire/holy-water.mjs`; das Bild ist der umgefärbte Manatrank (`tools/wimmelbild/weihwasser.py`).

Selbst festgelegt (bitte prüfen): alle Zahlen oben; Dämonen brennen ebenfalls, aber ohne Säure; der Preis entspricht der Giftphiole.

## 186 · Gemalte Bewegungen für Ausweichrolle und Dächer (29.12.2026, Autor 01:35: „schöne animationsgrafiktn für den ausweichrolle pder deine dachspünge“)

Bisher bog das Spiel ein einziges stehendes Bild. Jetzt hat jede der vier Figuren 18 gemalte Haltungen des Autors.

- **Bilder:** `assets/bewegung/<m|w|w2|w3>_<rolle|sprung|balken>.webp`, sechs Zellen zu 512, tiefster Punkt auf Zeile 470, stehend 380 hoch. Geladen werden nur die Blätter der eigenen Figur.
- **Übungskleidung:** In beiden Übungen tragen alle ein Lederwams. Gemalte Bewegungen für jede Rüstung wären Hunderte Bilder. Die eigene Rüstung zählt im Kampf unverändert.
- **Ablauf:** Eine kleine Drehung verbindet die Haltungen, mit „Bewegung verringern“ entfällt sie. Für links wird das Bild gespiegelt.
- **Nach der Lektion** (29.12.2026, Autor 18:33: „soll sie wie beim magier mit dem unterricht verschwinden bis zum nächsten tag“): Das Angebot der Ausweichrolle steht nicht mehr mit „heute schon geübt“ da, sondern ist bis zum nächsten Tag weg. Eine gescheiterte Lektion lässt es stehen.
- **Unverändert:** Regeln, Zeiten, Treffer, Belohnungen und Kampf. Fehlt ein Bild, biegt das Spiel wie bisher das stehende (`figur.mjs`). „Nicht zwei fallen“ behält die alte Darstellung.

Werkzeug: `tools/bewegung/packen.py`. Prüfung: `data/rolle/rolle.test.mjs`, `tests/ausweichrolle-browser.cjs`, `tests/daecher-browser.cjs`.

## 184 · Unterwäsche der blonden Heldin vollständig (27.12.2026, Autor 08:17: „Für blonede die unterwäsche“)

Aus den gemalten Bildern des Autors. Bisher fehlten ihr 13 von 24 Sets und alle Rückansichten.

- **Alle 24 Sets** von vorn und hinten, dazu die Rückansicht des Grundbilds. Die Läden bieten ihr damit dieselben an wie den beiden anderen Heldinnen.
- **Drei Bilder korrigiert** (Autor 09:32: „Kannst du die falschen korrigieren?“): Nachtblau hinten, Weinrot hinten und das Pfotenset vorn zeigten andere Kleidung als die Gegenseite. Neu zusammengesetzt aus Bildern des Autors: Haut und Stoff aus ihren anderen Sets, Schnitt vom selben Set der Brünetten (`tools/figuren/waesche_korrektur/`).
- **Format:** 1024×1536 WebP mit Transparenz, je höchstens 260 KB. Rückansichten sind auf die Größe der Vorderansichten gebracht. Bei Elfenbein-Gold ist hinten der schwarze Rand am Haar entfernt, vorn blieb das saubere Bild aus dem Spiel.
- **Eine Hautfarbe** (Autor 09:54: „Hautfarbe noch angleichen“): Alle Wäschebilder haben vorn und hinten den Ton des Grundbilds, den auch ihre Rüstungen, Roben und Festkleider haben. Stoff und Schmuck bleiben, wie sie gemalt sind.
- **Unverändert:** Kennungen, Namen, Preise, Freischaltung und die Bilder der beiden anderen Heldinnen.

Werkzeug: `tools/figuren/waesche.py`. Prüfung: `tests/waesche-dritte-heldin-browser.cjs`.

## 150 · Beschädigte Unterwäschebilder (24.12.2026, Autor: „Nochmal zur korrektur der beschädigten unterwäsche“)

Beim Freistellen vor schwarzem Hintergrund gingen Teile dunkler Kleidung verloren. Aus den unbeschädigten Originalen des Autors:

- **Repariert (12 Bilder):** Saphir und Schnallengewand (beide Figuren), Schwarz-goldenes Schleiergewand (Rückansicht, beide Figuren), Schwarz-Gold und Elfenbein-Gold (Figur 1), Crop (Rückansicht, beide Figuren).
- **Neu (2 Bilder):** das Riemchenset für Figur 2, vorn und hinten. Damit gibt es alle 24 Sets für beide Figuren in beiden Ansichten.
- **Unverändert:** Kennungen, Namen, Preise, Freischaltung und alle übrigen Bilder.

Werkzeug: `tools/figuren-stoff-ergaenzen.py`. Prüfung: `tests/figur-stoff-vollstaendig-browser.cjs`.

## 149 · Der Tierbegleiter des Waldläufers (24.12.2026, Freigabe des Autors 18:36)

Löst das Versprechen der Subklasse und den Auftrag aus 111 und 144 ein.

- **Bund:** Nach Prüfung III von „Tiergefährte“ folgt dem Waldläufer etwas. Er wählt Wolf, Bär oder Falke und gibt ihm einen Namen. Es bleibt bei einem Tier. Er kann es ziehen lassen; nach sieben Tagen kommt ein neues.
- **Im Kampf** ist es ein eigener Verbündeter mit den Werten der beschworenen Tiere (77/78), ohne Konzentration und ohne Dauer. Vier Zeichen: Angreifen, Schützen, Folgen, Halten. Sie kosten keine Aktion. In Duellen, Übungskämpfen und Visionen kämpft der Held allein.
- **Wolf:** greift mit an, heult später und lässt Gegner bluten. **Bär:** neben dem Helden Rüstung +1, später +2, und er wirft Gegner um. **Falke:** wird nie angegriffen, durchschaut Schleier, markiert das Ziel und blendet später.
- **Es stirbt nie.** Bei 0 LP ist es verletzt bis zum nächsten Schlaf oder bis der Held es mit Kräutern versorgt.
- **Bindung** 0 bis 100: einmal am Tag Zeit miteinander, einmal am Tag ein gemeinsam gewonnener Kampf. Alle 25 Punkte steigt der Rang. Außerhalb des Kampfes hilft es ab 25 bei Überleben, Einschüchtern oder Wahrnehmung.
- Der Dungeonmaster darf es auftauchen lassen, aber nicht sterben, entführen oder sprechen lassen.
- Regelkern `integration/squire/tierbegleiter.mjs` auf dem geprüften Planer `wild-companions.mjs`, Zustand unter `S.lanze.tier`. Die drei Porträts in `assets/begleiter` sind Ausschnitte aus Bildern des Autors (24.12., 20:16).

Selbst festgelegt (bitte prüfen): Bindung 10 zu Beginn, +5 bis +8 durch Pflege, +2 durch einen Sieg; der Bär schlägt mit 2W6 statt 3W6, weil er schützt; der Falke hat 10 LP und 1W4 und markiert jede dritte, ab Bindung 50 jede zweite Runde; die Schwellen der Fähigkeiten.

## 151b · Mehr Gesichter für Leute und Gegner (24.12.2026, Autor 20:32: „Hier noch ein paar poraits für dien encounter oder personen von Valcrest“)

Benannte Figuren haben fast alle ein eigenes Porträt. Die vom Autor gelieferten Bilder sind deshalb weitere Gesichter für Rollen, die sich bisher ein Bild teilten (`img/<bild>_2.webp`, `_3.webp`, 384 × 384, auf den Kopf zugeschnitten).

- **Leute:** Adel (Frau), Wache (Mann, zwei neue), Priester, Dieb und Seemann. Der Name entscheidet, wer welches Gesicht bekommt; es bleibt danach gleich.
- **Alte Spielstände:** Wer dort schon bekannt ist, behält sein bisheriges Gesicht. Nur neu kennengelernte Leute nutzen die neuen Bilder.
- **Gegner:** Dieb, Söldnerin und Hexe bekommen das Bild, das zu ihrem Geschlecht passt. Räuber, Schläger und Meuchler wechseln sich in der Gruppe ab.
- Herkunft laut Autor (24.12., 22:49): Midjourney.
- Vier weitere Bilder tragen eine Künstlersignatur und sind bis zur Klärung der Nutzungsrechte nicht im Repository.

Selbst festgelegt (bitte prüfen): welches Bild zu welcher Rolle gehört.

## 152b · Mehr Gesichter, zweite Runde (24.12.2026, Autor 23:06: „Wieder ein paar portraits … für gegner und charaktere von valcrest“)

Dreiundvierzig weitere Bilder (14 von 23:06, 16 von 23:14, 13 von 23:21 aus NightCafe) nach dem Muster von 151; laut Autor mit KI erzeugt.

- **Männer:** Jäger, fünf Handwerker, Händler, Priester, Dieb, Assassine, drei Adlige, vier Wachen, Seemann und Bettler.
- **Frauen:** Adlige, Jägerin, drei Druidinnen, Priesterin, Diebin, Assassinin, Magierin, zwei Händlerinnen, Wache und Seefrau.
- **Gegner:** Magier, zwei Söldner, Söldnerin, Wache, zwei Meuchler, Vampir und drei Untote. Skelette behalten das gepanzerte Skelett, Zombies, Ghule und Wiedergänger bekommen die neuen Bilder.
- In einer Gruppe wechseln sich die Bilder ab. Womit ein Kampf beginnt, wechselt von Kampf zu Kampf, bleibt innerhalb des Kampfes aber gleich.
- Das Gesicht einer Person wird beim ersten Anzeigen gespeichert (`face`). Kommen später Bilder dazu, ändert sich niemand.
- Neun gelieferte Bilder sind bis zur Klärung der Nutzungsrechte nicht im Repository (drei signiert, ein Verkaufsfoto eines Drucks, fünf wirken wie gemalte Künstlerbilder).

Selbst festgelegt (bitte prüfen): welches Bild zu welcher Rolle gehört.

## 153 · Der Weg des Lichts (24.12.2026, Autor 23:24: „Paladin ist insgesamt ein sehr besonderer Gang mit spezieller Weiterentwicklung“, Freigabe 23:52, Höhepunkt „Göttliche Reinkarnation“)

Bisher war nur der Fall des Paladins ausgebaut (135, 136, 140, 143). Jetzt hat auch der treue Paladin einen eigenen Weg.

- **Die Eidnacht:** Wer auf Stufe 5 Paladin wählt, wacht zuerst drei Stunden in der Kapelle. Die Antworten schlagen nur einen Eid vor; den Eid wählt und spricht der Spieler. Bestehende Paladine behalten alles und können die Nacht nachholen.
- **Drei Eide:** Schutz (Mut, Standhaftigkeit), Gerechtigkeit (Gerechtigkeit, Weisheit), Gnade (Mitgefühl, Opfer). Jeder hat eine eigene Aura und eine Kraft, die einmal je Kampf wirkt.
- **Vier Stufen:** Das erste Licht · Die geweihte Waffe · Der Bann · Göttliche Reinkarnation. Ab Stufe II zählen gelebte Tugend und eine bestandene Prüfung in der Geschichte.
- **Der Exorzismus** ist die Prüfung der dritten Stufe. Er folgt dem bisher ungenutzten Regelkern `exorcism.mjs`: Hinsehen, Vorbereiten (kostet ein Weihwasser), Standhalten, beim Namen rufen und Versiegeln (die beiden vorhandenen Kirchenspiele, mittlere Stufe), Bleiben (an einem anderen Tag).
- **Göttliche Reinkarnation:** Fällt der Held, steht er einmal je Tag wieder auf. Das Licht trifft Gegner in der Nähe, und drei Runden trägt er die Lichtgestalt.
- **Nach der Umkehr:** Wer seinen Eid niedergelegt hatte und als Büßer zurückkam, beginnt mit einer neuen Eidnacht. Er wird mit seinen Narben wiedergeboren, der Gezeichneten Gestalt.
- Ab Phase 3 der Krise ruht der ganze Weg. Wer den Eid niederlegt, verliert ihn. Der Spielleiter vergibt weder Stufen noch Kräfte.
- **Behoben:** Der Blutritter fand beim Kampf für andere nie Zeugen, weil die Anwesenden unter einem anderen Namen gespeichert sind.
- Regelkern `integration/squire/lichtweg.mjs`, Spielteil `data/app/08g-lichtweg.js`, gespeichert unter `S.lanze.licht`. `admin_dev` kann die Stufe setzen.

Selbst festgelegt (bitte prüfen):
- Schwellen: Durchschnitt der beiden Eid-Tugenden 60, 70 und 80; für Stufe IV zusätzlich alle sechs Tugenden im Schnitt 70.
- Heilige Magie +5 % je Stufe ab II; geweihte Waffe +1W4, +1W6, +1W8 Licht.
- Auren (4 Mana, Radius Stufe + 1): Schutz −1 je Stufe auf Angriffe der Gegner, Gerechtigkeit 15 % je Stufe Markiert, Gnade 1 LP je Stufe und Runde.
- Kräfte: „Bis hierher“ 10 + 5 je Stufe Schild und Zurückdrängen; „Das Urteil“ (2 + Stufe)W8 Licht, gegen Untote, Verfluchte und Markierte die Hälfte mehr; „Handauflegen“ 8 + 6 je Stufe LP und ein Zustand endet.
- Reinkarnation: 50 % LP, 4W8 Licht in drei Feldern, Geblendet; Lichtgestalt +3 Waffenschaden und 40 % gegen Zustände. Gezeichnet: 35 % LP, +5 Waffenschaden, 3 LP je Treffer.
- Alle Texte.

Tests: `lichtweg.test.mjs`, `squire-lichtweg-browser.cjs` (echte Züge mit ersetztem Modell, 320 und 390 Pixel, iPad).

## 156 · Blickrichtung und Anschleichen (24.12.2026, Autor 23:41 und 23:48)

- **Pfeil am Boden:** Jeder Kämpfer zeigt, wohin er schaut (rot Gegner, gelb ahnungslose Gegner, türkis der Held, grün Verbündete).
- **Blickrichtung des Helden:** Er schaut in Laufrichtung. Feld gedrückt halten (auch Rechtsklick oder Umschalt+Eingabe) öffnet eine Richtungsrose; auf dem eigenen Feld dreht er sich nur um.
- **Von hinten** (gerade oder schräg): Vorteil auf Waffenangriffe. Ein Nahkämpfer im Rücken des Helden trifft mit +2, nicht zusätzlich zum Flankieren.
- **Wer sieht, dreht sich mit.** Den Rücken zeigen nur ahnungslose, betäubte, gefrorene, geblendete oder mit einem Verbündeten beschäftigte Gegner.
- **Unentdeckt in den Kampf:** unsichtbar (Schleierzauber) oder getarnt (letzte Probe war eine gelungene Heimlichkeitsprobe). Der Held läuft dann ohne Grenze. Auf jedem Feld neben einem Gegner würfelt dieser auf Wahrnehmung; bemerkt er etwas, beginnt der Kampf mit Initiative. Ein Angriff beginnt ihn ebenfalls, danach sind die Gegner am Zug.
- **Schwierigkeit der Wahrnehmung:** 10 + Heimlichkeit, getarnt +3, unsichtbar +5 + Rang, Dunkelheit +2. Im Rücken oder geblendet würfelt der Gegner mit Nachteil.

Vom Umsetzer gewählt, bitte prüfen: alle Zahlen; +1W6 für den unentdeckten Stich in den Rücken; Tränke verraten den Helden nicht; „Davonschleichen“ ohne Probe, wenn niemand daneben steht.

## 157 · Taschendiebstahl (24.12.2026, Autor 23:41: „wie bei Kingdom Come: Deliverance 2“)

- **Zwei Teile:** Gedrückt halten sammelt Zeit, das Opfer wird dabei misstrauisch. Danach Dinge von der Scheibe holen und vor Ablauf der Zeit durch die Öffnung hinaus.
- **Verzahnung wie beim Schlösserknacken:** Fingerfertigkeit greift schneller, Heimlichkeit hält das Opfer länger arglos, Wahrnehmung zeigt Nachbarplätze. Federgriff, Schattengang und Falsches Spiel (eine Ausrede) wirken mit.
- **Talente und Zauber wie bei den Schlössern (152):** Schlossgespür ertastet je Rang mehr Plätze (III kennt alle), Schattenschritt hält je Rang ruhiger, Straßenzunge kennt eine weitere Ausrede. Die Zeitschleife (4 Mana, 6 Sekunden) dehnt die Zeit, der Schleierzauber hält das Opfer 35 % länger arglos.
- **Mutter Rattes Glöckchenpuppe** zählt als Lektion „Federgriff“; gewürfelt werden darf weiterhin.
- **Echter Griff:** einmal am Tag in Gosse, Hafen und Messingviertel, drei Schwierigkeiten. Erwischt: Fahndung +5, +8 oder +12, keine Beute.

Fehler behoben: Gassenschule, Gelegenheitsjob, Dächerrennen, Grube, Würfeln und Tagesangebote wurden beim Schlafen nie zurückgesetzt und gingen nur einmal im ganzen Spiel.

Vom Umsetzer gewählt, bitte prüfen: Beutewerte, Fahndung, ein Versuch am Tag, Beute wird bei Hehler Nix sofort zu Kupfer.

## 171 · Erst die Stifte, dann das Siegel; Beutel und Siegel in 3D (25.12.2026, Autor 22:20: „immer erst das mechanische schloss … das stehlen muss grafisch aufgewertet werden“)

- **Reihenfolge:** Hat ein Schloss beides, kommt jetzt zuerst der mechanische Teil. Der Zylinder dreht, dann erwacht das Siegel. Das kehrt die Reihenfolge aus 147 um. Rein magische Siegel bleiben ohne Stifte.
- **Zwischenstand:** Ein gedrehter Zylinder bleibt an festen Orten gedreht (`S.schloss.welt[id].m`), wie bisher schon gelöste Kreise. Der Siegelbrecher nimmt weiterhin nur dem Siegel Kreise.
- **Stehlen, Schritt 1:** Statt eines Rings sieht man den Beutel am Gürtel. Beim Halten hebt sich die Klappe, und die Hand schiebt sich hinein. Links zeigt ein Auge, was das Opfer merkt; rechts zeigt eine Sanduhr die gewonnene Zeit in Sekunden.
- **Stehlen, Schritt 2:** Blick in den Beutel mit gerenderten Fächern, Beute und Hand. Regeln, Zeiten und Chancen aus 157 sind unverändert.
- **Siegel:** Platte, Steinfassung, Kristall, Wächter, Linse, Buchten, Riegel und die acht Lampen (Kraft des Siegels, jetzt im Fuß des Rahmens) sind gerendert. Bahnen und gelöste Kreise leuchten weich statt als flache Bänder. Der blaue Stein bleibt. Lädt ein Bild nicht, wird das Siegel wie bisher gezeichnet (Autor 23:15: „sauber überarbeiten das es auch stimmiger wird“).
- Quellen: `tools/tasche-3d/`, `tools/siegel-3d/`.

Tests: `data/schloss/schloss.test.mjs`, `schloss-browser.cjs`, `schloss-welt.cjs`, `taschendiebstahl-browser.cjs`.

## 179 · Anbieter und Modell des 18+-Erzählers sieht nur admin_dev (26.12.2026, Autor 18:00: „das nur beim admin anzeigen für normalle spieler nicht“)

- **Geschichte:** Die Zeilen „18+ · AI Horde“ über und Anbieter, Modell und Erzählweise unter der Szene erscheinen nur bei admin_dev, auch in alten Spielständen. Das bordeauxrote Feld bleibt.
- **Einstellungen und Meldungen:** Modellauswahl, Tokenlänge und Modellvergleich nur bei admin_dev. Alle anderen sehen, ob der Erzähler bereit ist, und lesen „Erzähldienst“.
- **Fehlt ein früher gewähltes Modell**, wählt das Spiel bei Spielern selbst eines, weil sie die Auswahl nicht sehen.
- **Datenschutzhinweis:** Er nennt weiterhin allen, dass fremde Rechner der AI Horde den Text verarbeiten.

Tests: `fsk-ai-horde.cjs`, `fsk-ai-horde-browser.cjs`.

## 180 · Keine geschenkte Rüstungsklasse mehr (26.12.2026, Autor 18:36: „die grundd rüstungsklasse von 10? entfernen, mann muss schon besseres finden und jede Rüstung hat je nach Art redduktion von schaden“)

Ändert die Zahlen aus 176, der Aufbau bleibt.

- **Rüstungsklasse:** Der Grundwert 10 entfällt. RK = Geschick + bester Schild + Stufe + weitere Boni, höchstens 13 + ein Punkt je 3 Stufen.
- **Gegner:** Ihr Angriff zählt gegen den Helden 3 weniger, damit schon der zweite Punkt RK etwas nützt. Ohne RK trifft ein Gegner zu 95 %, jeder weitere Punkt senkt das um 5 Prozentpunkte. Gegen Begleiter bleibt alles gleich.
- **Schutz:** 10 % je Punkt, höchstens 70 %. Jede Rüstung hat mindestens 1: einfache Kleidung und Roben 1, Meisterroben, Ornate, Gambeson, Jäger- und Schattenleder 2, seltenes Leder 3, Kette und Brigantine 3, Schuppen und schwere Panzer 4, Platte 5.
- **Ausweichrolle:** Stoff zählt einen Punkt weniger als sein Schutz, damit Roben die Rolle nicht stärker behindern als bisher.
- **Folge:** Kämpfe werden spürbar härter. Auf Stufe 1 nimmt ein Novize je Angriff etwa 2,0 statt 1,4 Schaden.

Zahlen: `hero` in `data/combat-balance.js`. Test: `ausweichrolle-browser.cjs`.

## 176 · Rüstung schützt, statt unverwundbar zu machen (26.12.2026, Autor 12:56 und 13:05: „wir sollten niedrieger sein und dafür physical dmg reduction … damit stärkere rüstung schaden verhindert aber ein treffer nicht unmögich macht“)

- **Schutz:** Der Wert einer Rüstung zählt nicht mehr zur Rüstungsklasse. Er ist jetzt Schutz: je Punkt 7 % weniger körperlicher Schaden durch Gegner, höchstens 60 %. Bruchteile entscheidet der Zufall, ein Treffer macht mindestens 1 Schaden. Elementschaden, Stürze und Kosten in Lebenspunkten bleiben ungemindert. Vorhandene Widerstände wirken davor und getrennt.
- **Rüstungsklasse:** 10 + Geschick + bester Schild + Stufe + weitere Boni, höchstens 16 + ein Punkt je 3 Stufen. Damit trifft ein normaler Gegner gleicher Stufe zu mindestens 35 %. Jeder Punkt über der Grenze wird zu einem Punkt Schutz. Kurzzeitige Boni im Kampf (Deckung, Haltungen) dürfen über die Grenze.
- **Seltene Rüstungen:** 23 Stücke (IX-B02 bis B24) hatten keinen Wert. Neu: schwere Panzer 4 (Bergwächter 3, Eiserne Unsterblichkeit 5), Kristallsymbiont 3, Leder 2, Stoff 1.
- **Anzeige:** Rüstungen nennen ihren Schutz, Schilde ihre RK, auch bei 0; Verstärkungen stehen getrennt. Held und Rucksack zeigen, woraus sich RK und Schutz zusammensetzen.
- **Ausweichrolle:** unverändert −2 % je Punkt der getragenen Rüstung, jetzt „Schutz“ genannt.
- Zahlen: `hero` in `data/combat-balance.js`. Gegner und ihre RK bleiben, wie sie sind.

Test: `ausweichrolle-browser.cjs`.

## 158 · Treppen, Rampen und Leitern in der Schrägsicht des Felds (25.12.2026, Autor 00:05 und 06:57)

- 20 eigene Bilder (Treppe, Rampe, Leiter), in Blender modelliert und mit genau der Projektion des Kampffelds gerendert. Farbe und Kontrast sind an die Podeste angeglichen.
- Die flache Treppe (eine Ebene) ist nur eine halbe Kachel lang. Rampen und die Treppe über zwei Ebenen füllen eine Kachel.
- Leitern stehen nur noch an hohen Kanten, also bei zwei Ebenen Unterschied. Wo bisher eine Leiter eine Ebene überbrückte, steht jetzt eine Treppe.
- Aufgänge werden in der Tiefenreihenfolge der Kacheln gezeichnet: Was weiter hinten steht, wird von vorderen Podesten und Treppen verdeckt.
- Die Leiter beendet weiterhin die Bewegung. Podeste bleiben unverändert.

Vom Umsetzer gewählt, bitte prüfen: neue hohe Kanten mit Leiter in Frachtstapel, Wehrgang, Fabrik mit Laufsteg und Baustelle; keine Leiter mehr an Kaimauer, Terrassen und Sackgasse, weil es dort keine freie hohe Kante gibt.

Werkzeug: `tools/aufgaenge-3d`.

## 154 · Jägerhandwerk (25.12.2026, Freigabe des Autors 24.12., 23:52 und 23:59: „die 15 durchgehen … Wie du vorgeschlagen hast“)

Von 15 ungenutzten Regeldateien des Knappenmoduls werden elf genutzt und vier gelöscht. Dieses Paket schließt fünf an; `exorcism.mjs` steckt schon in 153. Alles gilt nur für Knappen auf dem Pfad der Jagd.

- **Beute** (`wild-hunting`): Erlegte Tiere lassen sich am selben Tag einmal zerlegen, für Leder, Wildfleisch, Horn und Sehnen. Untote, Konstrukte, Geister und Menschen nie.
- **Fährten** (`tracking-planner`): Einmal am Tag suchen. Der Wurf entscheidet, ob man nur die Richtung oder auch das Tier erkennt. Fährten verblassen nach sechs Stunden. Am Ende kann man das Tier beobachten, jagen oder ziehen lassen.
- **Lager** (`survival-planner`): Im Hain ein Lager bauen und dort sicher schlafen. Abgekochtes Wasser erlaubt eine zweite kurze Rast, geprüftes Wildfleisch wird zur Feldration. Es gibt keinen Hunger- oder Durstbalken.
- **Kreaturenkunde** (`bestiary-learning`): Wer ein Tier beobachtet hat, trifft solche Tiere 10 % härter. Wesen des Bestiariums kann der Jäger jetzt auch ohne die Rüstung B17 untersuchen (Art 5 %, Schwachstelle 10 %; nicht zusätzlich zur Rüstung).
- **Spezialpfeile** (`bow-special`): Gift, Säure, Fessel und Bann. Schnitzen am Feuer, im Kampf als freie Aktion auflegen. Der Pfeil ist mit dem Schuss verbraucht und wirkt nur bei einem Treffer.
- **Gelöscht:** `martial-attacks`, `martial-mastery`, `practical-exams-preview`, `reading-skill`.
- **Offen:** `bow-volley` bleibt vorerst ungenutzt. Pfeilregen und Doppelschuss auf zwei Ziele gibt es im Spiel schon (103, `WMP`).
- Spielteil `data/app/08h-jaegerhandwerk.js`, gespeichert unter `S.lanze.jagd`.

Selbst festgelegt (bitte prüfen): alle Zahlen oben, die Schwierigkeitsgrade (9 bis 17), Kosten der Pfeile (je drei Stück, höchstens neun je Sorte), Preise von Wildfleisch und Horn, welche Tiere in welchem Bezirk leben, alle Texte.

Tests: `jaegerhandwerk.test.mjs`, `squire-jaegerhandwerk-browser.cjs`.

## 159 · Das Bücherpaket (25.12.2026, Freigabe des Autors 24.12., 23:59: „Wie du vorgeschlagen hast“, 25.12.: „Ok“)

Der zweite Teil der bisher ungenutzten Regeldateien. Gilt für alle Helden, nicht nur für Knappen.

- **Sechs verbotene Folianten** aus dem vorhandenen Entwurf (`forbidden-folio-content.json`), Wort für Wort: Liber Umbrae, Codex Sanguinis und Liber Nihilum im entdeckten Verbotenen Bücherturm, Codex Apostatae, Liber Poenitentiae und Liber Libertatis im Haus der Abschriften.
- **Verborgene Stellen** (`book-investigation`): Einmal am Tag untersuchen, mit Wahrnehmung, Arkanem Wissen oder Religion. Was gefunden ist, steht danach als Randnotiz im Buch.
- **Verfluchte Bücher** (`book-curse-triggers`): Die ersten drei tragen einen Fluch, der erst durch eine bestimmte Handlung erwacht (Siegel brechen, Rune berühren, Seite aufschlagen). Wer vorher genau hinsieht, wird gewarnt. Ein Schutzkreis hält ihn auf, Weihwasser reinigt das Buch, sonst vergeht er nach drei Tagen.
- **Geheimnisse je nach Zustand** (`book-state-secrets`): Eine Stelle zeigt sich nur, solange der Fluch wirkt, eine andere nur im gereinigten Buch. Wer alle drei Stellen kennt, erhält einmalig das Echo des Buches.
- **Verbotenes Wissen** (`forbidden-study`): Lesen ist immer folgenlos. Die Formel auszusprechen gibt bis Mitternacht einen Vorteil, weckt aber den Fluch wieder und zählt für Knappen als „Wider besseres Wissen Unheil ausgelöst“. Davor steht eine Warnung mit Rückfrage.
- **Drei alte Abschriften** nach dem Konzept vom 23.12.: „Die Magierin, die niemals siegte“ (Fechthalle), „Bestiae Silvestres“ (Alter Jagdpavillon), „Die Kathedrale ohne Gott“ (Kapelle der Verlorenen).
- **Gelöscht:** `bow-volley`, weil Pfeilregen und Doppelschuss im Spiel schon vorhanden sind.
- Der Spielleiter nennt nur Titel und Reihe. Er kennt weder Fluch noch verborgene Stellen; wirkt ein Fluch, darf er ihn höchstens andeuten.
- Regelkern `integration/squire/folianten.mjs`, Spielteil `data/app/08j-folianten.js`, gespeichert unter `S.folio`.
- Die Nummern 151 und 152 waren doppelt vergeben; die beiden Einträge zu den Gesichtern heißen jetzt 151b und 152b.

Selbst festgelegt (bitte prüfen):
- Flüche: „Fremder Blick“ Initiative −2, Heimlichkeit −3; „Roter Durst“ höchste LP −5; „Endlose Seiten“ Konzentration −3, Initiative −1. Dauer drei Tage.
- Formeln bis Mitternacht: 10 % Ausweichen; 3 LP je Waffentreffer; Zauberschaden +3.
- Echos: Schattengang (Umbrae), Seelenernte (Sanguinis), Eiserner Fokus (Nihilum). Je verborgene Stelle 30 EP. Schwierigkeit 13, Schutzkreis 4 Mana.
- Echos der Abschriften: siehe `special-editions.json`. Alle neuen Texte rund um die Bücher, die drei Nachworte und die sechs Einbände.

Tests: `folianten.test.mjs`, `folianten-browser.cjs`, `sonderausgaben-browser.cjs`.

## 160 · Kartenprüfung, admin_dev ohne Nebel (25.12.2026, Autor 07:15: „Karten Auditieren … admin_dev hat kein fog of war“)

Beschlossen: `admin_dev` sieht alle Karten und Ebenen von Anfang an ohne Nebel. Ohne Haken bei „Nebel lüften“ zeigt die Karte die Sicht der Spielenden.

Geprüft wurden alle 505 Orte, Straßen, Tore, Türen, Treppen und Gänge. Berichtigt:

- **Tore:** Osttor, Westtor und Hainpforte haben innen Anschluss an das Straßennetz und außen eine Landstraße.
- **Kanäle:** Die Kanalzugänge (GOS-028) liegen jetzt am gezeichneten Kanaltor. Vom Tor und von KRH-008, STE-110 und GOS-031 führt je ein Schacht in die Kanalisation.
- **Ebenen:** Treppen verbinden −1 mit −2 (drei) und −2 mit −3 (zwei), auf beiden Karten an derselben Stelle.
- **Innenpläne:** Seitenflügel und Reliquienkammer des Tempels haben offene Türen; Krypta, Schlosskeller und Torhaus der Akademie haben ihre Treppe auch im Erdgeschoss.
- **Gezeichnet statt leer:** Schwimmender Markt, Ankerboje, Versunkene Abtei, Übungswald.
- **ARK-074** lag auf dem Duellhof und ist verschoben.

Ohne festen Punkt bleiben GIL-019 (Verteiltes Informationsarchiv) und HAF-027 (Schiff ohne Morgen).

Tests: `stadtkarte.cjs`, `karte-erkundung-admin-browser.cjs`.

## 161 · Der erste Akt des Novizen folgt dem Lageplan der Akademie (25.12.2026, Autor 13:14: „du entwickelst die Änderungen an der Story/den Texten“)

Die Szenentexte HN01 bis HN08 nennen Stockwerke nach einem alten Bauplan. Zwölf Räume lagen dort auf einer anderen Ebene als auf der Stadtkarte, zum Beispiel die Siegelkammer auf −3 statt im Keller.

- **Es gilt die Karte.** Die Texte des Autors bleiben unverändert. Der Spielleiter bekommt zu 27 Szenen die Ebene aus dem Lageplan dazu, verbindlich vor der alten Zahl. Verschiebt die Karte einen Raum, zieht die Angabe von selbst nach.
- **Weg im Keller:** Altes Archiv, Siegelschleuse, Versiegelte Vorhalle, inneres Tor, Siegelkammer. Das innere Tor aus HN06-S04 ist die Tür, die in HN07-S03 aufgebrochen ist.
- **Sternwarte:** eigenes Gebäude auf dem Akademiegelände, kein Stockwerk.
- Was unter der Siegelkammer liegt, erwähnt der Spielleiter in diesen Szenen nicht.

Selbst festgelegt (bitte prüfen): Ebenen für Stellen ohne eigenen Raum (Versorgungsgang, Vorhalle und Versorgungsausgang im Keller; Untersuchungszimmer, dunkler Unterrichtsflur und Protokollzimmer im ersten Stock); der Archivschalter ist die Öffentliche Archivstelle.

Test: `akademie-stockwerke.cjs`.

## 162 · Die siebte Lampe (25.12.2026, Freigabe des Autors 12:21 „Ja“ zum Entwurf und 14:32 „Ja“ zum Einbau; Schächte 14:34)

Nebengeschichte A06 mit Rektorin Maelis: Sie öffnet mit dem Helden das versiegelte Geschoss −2 (145). Freiwillig, für alle Herkünfte, ab Stufe 8.

- **Das Spiel führt die Geschichte.** Schlüsselszenen erscheinen im Wortlaut des Entwurfs, die Schritte stehen als Karte unter der Geschichte. Der Spielleiter erzählt nur, was der Held dazwischen frei tut; er kann sie weder starten noch weiterschalten noch beenden.
- **Ablauf:** Auftrag, zwei Quellen zum Warum (je Herkunft eine sichere), wer oben an der Tür bleibt, das Siegel (Runenkreise oder Probe), der Umgang, vier Zellen, der Kristall, das Klopfen, drei Enden. Reicht der Sand nicht oder ist die Anlage nicht entlastet, folgt der Notschluss; alle kommen heraus.
- **Last am Kristall:** 84 Teile, höchstens 20 je Leitung, jede beruhigte Zelle nimmt 12 weg. Der Spieler sieht vorher, ob es hält.
- **Spiegelrätsel:** echte Optik. Ein Spiegel vertauscht vorn und hinten, nicht links und rechts.
- **Unerklärt bleiben** im Spiel der Schacht, das rote Siegel, zwei Zellen und wer klopft.
- **Karte:** Der Auftrag macht die Siegelkammer bekannt, das offene Siegel das Geschoss −2. Bei „Neu verschlossen“ und „Notschluss“ ist es danach gesperrt.
- **Für später (Autor 14:34):** Der Schacht ist eine der neun Anschlussstellen aus H33 und H38, je Bezirk eine. Vom Autor genannt: Lebensbaum im Hain, Palast, Hextech-Kraftwerk. Liste und Vorschläge im Questentwurf.
- Regeln und Texte `data/lampe/lampe.js`, Spielteil `data/app/08k-siebte-lampe.js`, gespeichert unter `S.sq.q.A06.h`. `admin_dev` kann sie von vorn starten.

Selbst festgelegt (bitte prüfen): alle Minuten und Schwierigkeiten (12 bis 15), Belohnung 170 bis 190 EP und Ansehen 4 bis 6, „Aurelias Absage“ (+1 Konzentration) ab zwei beruhigten Zellen; vertraut ist, wer mindestens 30 Beziehung hat und erwachsen ist; Fehlversuche kosten fünf Minuten; ältere Helden im dritten Akt haben zehn Tage, bevor Maelis allein handelt; alle Texte.

Tests: `data/lampe/lampe.test.cjs`, `siebte-lampe-browser.cjs`.

## 163 · Ausweichen gegen Kraftangriffe (25.12.2026, Autor 11:45: „Bei Kraft angriffen soll sie wirken“)

- Die Ausweichchance (höchstens 35 %) gilt jetzt auch für den **angekündigten Kraftangriff** der Bosse. Reihenfolge wie beim normalen Angriff: Trugbild, Trefferwurf gegen RK, dann Ausweichen. Gelingt es, gibt es keinen Schaden, die Ladung ist verbraucht, und Wirkungen „nach dem ersten Ausweichen“ lösen aus.
- Scheitert schon der Trefferwurf, heißt es nun „verfehlt“ statt „du weichst knapp aus“, im Kampfprotokoll und in der Meldung an den Dungeonmaster.
- Beide Angriffsarten nutzen dieselbe Funktion `heldWeichtAus`.
- **Unverändert:** Gelegenheitsangriffe, feste Bossfähigkeiten (Schattenstich, Sturmfrucht, Kanonensalve), angekündigte Bodenfelder und Explosionen kennen keine Ausweichchance.

Test: `tests/combat-ausweichen-browser.cjs`.

## 164 · Ausweichrolle (25.12.2026, Autor 11:51: „das Talent ausweichrolle das vor ausweichen wirken kann wenn links oder rechts ein freies feld ist“)

- **Wirkung:** Trifft ein Fernangriff oder Magie aus der Ferne, wird zuerst die Rolle geprüft, danach das normale Ausweichen (163). Gelingt sie, geht der Angriff ins Leere und die Figur springt ein Feld quer zur Schusslinie. Ist links und rechts kein Feld frei, gibt es keinen Wurf.
- **Chance:** 15, 25 und 40 %, jeweils − 2 × RK der getragenen Rüstung. Schild, Schmuck, Geschick, Echos und andere RK-Boni zählen nicht. Der Wert der Rüstung enthält ihren eigenen Seltenheitsbonus.
- **Lernen:** nur beim Lehrer, mit Zeit und dem Ausweichspiel. Knappe und Novize lernen bei Kira Falkenaug am Kronhügel, das Gossenkind bei Krähe Lin in der Gosse. Grübeln, Stufenaufstieg, Entdeckungen und der Dungeonmaster können das Talent nicht vergeben oder erhöhen.
- **Ausweichspiel** (`data/rolle`): Zwei Armbrüste und eine Hextech-Linse zielen mit, bis sie schießen. Erst dann steht die Bahn fest, und man rollt nach links oder rechts. Stufe II bringt Magie auf zwei Bahnen, Finten und Zangenangriffe, Stufe III Doppelschüsse. Es gibt immer einen Ausweg.
- **Zangenangriff** (Autor 13:18: „doppelangriffe … das man eine bestimme wählen muss“): Beide Armbrüste schießen zugleich, eine auf den Helden, eine auf die Nachbarbahn. Nur die andere Seite ist richtig; die Ziellinien zeigen es vorher.
- **Kisten und Fässer** (Autor 13:18): Kisten zersplittern beim ersten Treffer, Fässer beim zweiten. Danach ist die Bahn frei.
- **Hof am Kronhügel:** Eine Fichte und Büsche hinter der Mauer verdecken den halben Ritter aus dem Bezirksbild (Autor 13:33). Die Figur steht mit normalen, nicht gespreizten Beinen (Autor 13:34).
- **Grafik** (Autor 13:11: „dem design von Valcrest anpassen und beim Ausweichen das charakter modell tatsächlich ausweichen“): Der Hof liegt im gemalten Bezirksbild, Geschütze, Kisten und Fässer sind eigene 3D-Modelle (`tools/rolle-3d`). Gegenüber steht die eigene Figur in der getragenen Rüstung und rollt sich ab (`figur.mjs`). Weil alle Figuren dieselbe Haltung haben, passt ein Skelett für jede Rüstung. Ohne Rüstung trägt der Held im Spiel die Kleidung seiner Herkunft.
- Im Kampf bleibt es beim Portrait (Autor 13:31: „nicht die figur da soll das portrait bischen hüpfen und sich 360° drehen“): Es hüpft und dreht sich einmal, bei der Ausweichrolle auf dem Weg zum nächsten Feld, beim normalen Ausweichen auf der Stelle.

Selbst festgelegt (bitte prüfen):
- 1, 2 und 3 Lektionen für Rang I, II und III; eine am Tag, je zwei Stunden, 10, 20 und 30 EP. Ein Fehlversuch kostet nichts.
- Als Fernkampf und Magie zählen: jeder Angriff eines Fernkämpfers (auch mit Element und als Kraftangriff), Sturmfrucht, Kanonensalve, Glutwurf und Zeitstich. Nahkampf mit Element zählt nicht.
- Brennende oder angekündigte Bodenfelder gelten nicht als frei. Sind beide Seiten frei, rollt der Held vom nächsten Nahkämpfer weg. Die Rolle löst keinen Gelegenheitsangriff aus und verbraucht keine Bewegung. Betäubt oder gefroren geht sie nicht.
- Eine gelungene Rolle zählt für Wirkungen „nach dem ersten Ausweichen“.

Spielteil `data/app/08l-ausweichrolle.js`. Tests: `rolle.test.mjs`, `ausweichrolle-browser.cjs`.

## 165 · Die Akademie-Karte folgt den Novizen-Szenen HN01 bis HN09 (25.12.2026, Auftrag des Autors 13:36)

Die Stockwerke der Karte gelten. Kein vorhandener Raum ist umgezogen. Die Story-Seite gehört zu Entscheidung 161 (PR #406).

- **Neuer Raum `ARK-109` Versiegelte Vorhalle** (−1, HN06-S04): Umgang um die Siegelkammer mit 13 verwitterten Zeichen und sechs Nischen mit erloschenen Lampen. Der Weg ist Schleuse, Vorhalle, inneres Tor, Siegelkammer. Einen direkten Weg gibt es nicht mehr. Die Zeichen sind Zufallsstriche und werden nirgends erklärt.
- **Siegelkammer:** leerer Buchsockel vor dem Kristall (HN07-S03).
- **Abgang nach −2:** eine geschlossene Platte an einer der sieben Spitzen des Siegels, ohne Beschriftung. Auf −2 zeigt eine gestrichelte Linie dieselbe Stelle. Von dort führt eine Treppe in der Mauer in den Umgang, also vor das rote Siegel. Der alte Treppenraum im Süden, unter dem Notquartier, entfällt.
- **−2 unverändert:** 7 Lampen, 6 Zellen, 7 Leitungen, 7 Ketten, rotes Siegel. Die siebte Zelle fehlt mit Absicht. Freigabe weiter über `ARK-108`, Hinweis über `ARK-036`.
- **Szenen berichtigt:** HK18-S02 (Siegel der Krone) gehört zum Hofarchiv `KRH-019` statt zur Siegelkammer der Akademie. HN18-S01 spielt auf der Reise vor der Heimkehr und hängt nicht mehr an der Botenstube der Gosse `GOS-021`.
- **Szenen ergänzt:** HN02-S04 `ARK-020`, HN04-S01 `ARK-026`, HN05-S04 und HN08-S04 `ARK-039`, HN06-S05 und HN07-S02 `ARK-017`, HN08-S01 `ARK-038`, HN09-S01 `ARK-011`, HN09-S02 `ARK-021`. Ein Ort wird erst zum Gerücht, wenn seine Szene abgeschlossen ist.
- **Folge für Entscheidung 145:** Auf die Siegelkammer weist nur noch HN07-S03 hin. Den anderen Herkünften zeigt sie die Rektorin im Auftrag der siebten Lampe (162).

Selbst festgelegt (bitte prüfen): Hofarchiv als Ort der Kronsiegel-Register; Lage der Siegelplatte; Treppe in der Mauer; die Schleuse ist ein Stück größer gezeichnet, damit ihre drei Räder zu sehen sind.

HN18-S02 bis S04 spielen ebenfalls auf der Reise und hängen nicht mehr an `HAF-018`, `HAF-019` und `HAF-020` (Autor 17:23: „Ja“). Die drei Orte bleiben auf der Karte.

Versorgungsgang, Versorgungsausgang, Untersuchungszimmer und Protokollzimmer: siehe Entscheidung 167.

Tests: `stadtkarte.cjs`, `akademie-stockwerke.cjs`.

## 166 · Innenpläne für Kaserne und Gericht (25.12.2026, Freigabe des Autors 08:26: „Ja“)

- **Kaserne der Silbernen Lanze** (KRH-004): Keller, Erdgeschoss, Obergeschoss. Eigene Räume: Kasernenhof, Wachstube, Arrestzellen, Waffenkammer, Zahlkammer, Soldatenquartiere.
- **Gerichtsgebäude** (KIR-006): Erdgeschoss, Obergeschoss. Eigene Räume: Vorhalle, Gerichtssaal, zwei Beratungsräume über der Straße.
- Form nach der Stadtkarte, Einrichtung nach den Szenen HK01, HK03, HK14 und HK17 (Waschtröge, Kohlebecken, Diensttafel, Gitter der Vorhalle, Zeugenplatz unter der Richterbank).
- Der alte Gang unter der Kaserne (KRH-008) ist geheim und steht nicht im Plan. Im Kellerflur ist nur ein zugemauerter Bogen zu sehen.

Selbst festgelegt (bitte prüfen): Küche, Speisesaal, Rüstwerkstatt, Hauptmannszimmer und Kartenraum der Kaserne; Archiv, Schreibstube und Verwahrraum des Gerichts. Sie haben keine eigenen Namen auf der Karte.

Tests: `stadtkarte.cjs`, `karte-erkundung-admin-browser.cjs`.

## 167 · Vier Räume der Akademie für den Novizen-Akt (25.12.2026, Freigabe des Autors 17:23: „Ja“)

Vier gezeichnete Räume ohne eigene Aufgabe haben jetzt Namen, Einrichtung und ihre Szene. Kein Raum ist umgezogen.

- **`ARK-110` Versorgungsgang** (−1, HN02-S02), vorher Fassraum am Verteilerraum: Leitungen mit blauem Licht, Nischen, Pfützen, Laufzettel und Werkzeug.
- **`ARK-111` Versorgungsausgang** (−1, HN07-S04), vorher Vorratsraum im Westen: Gitter und Gang nach draußen, Karrenspuren, Abschalthebel.
- **`ARK-112` Untersuchungszimmer** (+1, HN02-S03), vorher Raum im Norden: zwei Liegen mit Sichtschutz, Kräuter, Waschschale.
- **`ARK-113` Protokollzimmer** (+1, HN05-S05), vorher zweiter Seminarraum: Messstreifen, Regale mit Kopien, zwei Uhren. Der Seminarraum im Westen bleibt `ARK-027`.

Alle vier sind im Nebel, bis die Szene gespielt oder der Raum entdeckt ist.

Selbst festgelegt (bitte prüfen): der Gang hinter dem Gitter und wohin er führt; das Wachkonstrukt aus HN07-S04 steht nicht auf der Karte.

Test: `stadtkarte.cjs`.

## 168 · Die neuen Akademie-Räume gelten auch im Erzählen (25.12.2026, Auftrag des Autors 20:12)

Fünf Szenen des ersten Novizen-Akts nennen dem Spielleiter jetzt ihren eigenen Raum statt einer bloßen Ebene (161, 165, 167). Die Stockwerke ändern sich dadurch nicht.

- HN02-S02 Versorgungsgang `ARK-110`, HN02-S03 Untersuchungszimmer `ARK-112`, HN05-S05 Protokollzimmer `ARK-113`, HN06-S04 Versiegelte Vorhalle `ARK-109`, HN07-S04 Versorgungsausgang `ARK-111`. Der dunkle Unterrichtsflur (HN05-S02) hat keinen Raum und bleibt im ersten Stock.
- **Einrichtung wie auf der Karte:** Zu diesen fünf Szenen und zur Siegelkammer (HN07-S03) bekommt der Spielleiter in einem Satz, was dort zu sehen ist. Die Szenentexte bleiben unverändert.
- **Verschwiegen bleibt:** die Bedeutung der dreizehn Zeichen und alles unter der Siegelkammer. Das Wachkonstrukt steht nur im Szenentext.

Test: `akademie-stockwerke.cjs`.

## 169 · Der Vertrag mit der Tiefe (25.12.2026, Freigabe des Autors 17:23 „Ja“ zum Entwurf und 17:40 „Ok“ zum Einbau)

Die Subklasse Eldritch-Paktierer bekommt den Pakt, der ihr den Namen gibt. Anders als beim Dämonenpakt des Knappen (143) schreibt der Held den Vertrag selbst.

- **Drei Wesen zur Wahl:** die Lauschende, der Zähler, die Schwelle. Keines lügt, droht oder verlangt etwas, das nicht im Vertrag steht. Keines dient dem Schläfer. Die Stimme im Spiegel (Begegnung „Das Flüstern hinter dem Spiegel“) ist ein anderes Wesen; beides bleibt getrennt.
- **Drei Klauseln:** was der Held gibt (Blut, eine Erinnerung, einen Sinn), was er bekommt (hängt am Wesen), wann es endet (Frist, auf sein Wort, ohne Ende). Der Baustein bestimmt die Regel, der Spieler schreibt den Satz. Alle Folgen stehen vor der Unterschrift offen auf dem Blatt.
- **Der Name** kommt vom Spieler. Erst mit ihm gilt der Vertrag; bis dahin kann das Blatt zerrissen werden.
- **Vier Stufen** (5, 8, 11, 14): Vor den Nachträgen stellt das Wesen eine Frage, der Spieler antwortet in eigenen Worten, das Wesen lernt daraus. Schweigen ist erlaubt. Am Ende schreibt es selbst einen vierten Satz; annehmen, lassen oder beenden.
- **Ausstieg** folgt der dritten Klausel. Ohne Ende geht es nur, indem der Held dem Wesen den Namen nimmt. Was gegeben wurde, kommt zurück. Leere +20 % und Ruf der Tiefe bleiben immer.
- **Vareks linke Hand** bleibt eine Andeutung; der Spielleiter erklärt sie nicht.
- **Der Spielleiter** kann den Vertrag weder schließen noch ändern noch beenden. Er bekommt den Stand und feste Regeln: höchstens einmal je Szene, höchstens zwei Sätze, keine Herkunft, keine Verbindung zu Göttern.
- Alte Paktierer laden unverändert und spielen ohne Vertrag wie bisher. Varek lässt sie einmal rufen.
- Regeln und Texte `data/vertrag/vertrag.js`, Spielteil `data/app/08m-vertrag.js`, gespeichert unter `S.vertrag`. `admin_dev` kann ihn als Novize von vorn beginnen.

Selbst festgelegt (bitte prüfen): alle Zahlen (2W6 LP, Wahrnehmung −1 je Stufe, 30 Tage, +5 auf eine Probe am Tag, Sprung bis 3 Felder, +5 Korruption); mindestens drei Tage zwischen zwei Fragen; die Gaben von Zähler und Lauschender wirken von selbst beim ersten passenden Wurf; nach einem beendeten Vertrag gibt es keinen zweiten; Götternamen und „Schläfer“ sind als Namen gesperrt; ruht der Vertrag nach der Frist, ruhen Preis und Gabe; die Szene mit dem Handschuh (Stufe 11) und alle Antworten der Wesen.

Tests: `data/vertrag/vertrag.test.cjs`, `vertrag-browser.cjs`.

## 178 · Die Lehren der Straße, Schritt 1: Das Brot der Witwe (26.12.2026, Autor 13:02: „Geb jeder Richtung nochmal nen coolen namen und dann sollten wir an den Lehren der Straße arbeiten … Altruismus und Zusammenhalt/Freundschaft mit moralischen Dilemmern“, 13:22: „1 ja 2 ja vll den einen oder anderen passenden echo? 3 ja 4 gute idee“)

- **Namen:** Die fünf Pfade des Gossenkinds heißen jetzt Messers Schneide, Rauch und Blei, Samt und Dietrich, Mitternachtsblut und Knochengeflüster. Die zehn Subklassen behalten ihren Namen und bekommen einen Beinamen (`BEINAME`). Gespeichert wird weiter die Nummer, alte Spielstände laden unverändert.
- **Lehre:** Drei Fälle bei Mutter Ratte, einer am Tag, je eine Stunde. Vier Finger: Not, Weg, Gewicht, Rechnung. Zu jedem Finger gibt es jemanden, der dabei war, und jemanden, der nur davon gehört hat. Die Fragen sind begrenzt.
- **Das Spiel prüft nur Tatsachen.** Drei Finger müssen stimmen, keiner darf falsch sein, „weiß ich nicht“ ist erlaubt. Ein Fehlversuch kostet nichts.
- **Gassenfrage:** Danach urteilt der Spieler frei und nennt seinen Grund. Dann wird eine Tatsache umgedreht: „Bleibst du dabei?“ Es gibt dafür weder Punkte noch eine Musterlösung.
- **Kodex:** Je Fall ein eigener Satz, später änderbar (Gassenschule und Seite „Held“). Der Spielleiter bekommt die letzten drei als Zitat. Er bewertet die Moral nicht und ändert die Sätze nie.
- **Belohnung:** einmalig Einblick +1 nach dem dritten Fall, dazu je Fall ein echter Eintrag unter „Wissen“. Kein Aufruf der KI in der ganzen Lehre.
- Gespeichert unter `S.gasse.lehren`; ohne diesen Eintrag beginnt die Lehre neu.

Selbst festgelegt (bitte prüfen): alle Texte, Fälle und Namen (Witwe Harms, Näherin Alma, Händler Harke, Nachbarin Gerda); 6, 6 und 5 Fragen; Einblick als Fertigkeit.

Freigegeben, aber noch nicht gebaut: der Höhepunkt „Wer für dich kommt“ im dritten Akt; Freunde streiten, ein endgültiger Bruch kommt nur bei schwerem Verrat.

Test: `strasse.test.cjs`, `strasse-browser.cjs`.

## 170 · admin_dev wählt seine Stufe (25.12.2026, Autor 21:52: „Ja genau so“)

- „Testaufgabe: Stufe wählen“ hebt den Testhelden um 1, um 5 oder auf eine Wunschstufe. Andere Helden sehen sie nicht, und die Funktion tut bei ihnen nichts.
- Es ist der echte Stufenaufstieg: Attributpunkte, Kerne, Pfad und Subklasse kommen mit und warten auf der Heldenseite.
- Nur aufwärts, weil sich vergebene Punkte nicht sauber zurücknehmen lassen. Nicht im Kampf und nicht in einer offenen Szene.
- Die Testaufgaben „Die siebte Lampe“ und „Der Vertrag mit der Tiefe“ steigen auf demselben Weg auf, statt nur die Zahl zu setzen.

Selbst festgelegt (bitte prüfen): höchstens Stufe 30.

Test: `admin-stufe-browser.cjs`.

## 173 · Großer Wald im Nordwesten, Gebirge im Nordosten (26.12.2026, Autor 10:20: „oben beim Hain hinter der Mauer sollte ein großer Wald sein nicht nur der kleine und felder“, 10:28: „rechts oben sollte es gebirgig weiter gehen“)

- **Wald:** Vor der Hainmauer liegt jetzt ein dichter Wald bis zum Kartenrand im Westen und Norden. Er ersetzt dort die Felder und schließt das Übungswäldchen (HAI-104) ein. Das passt zur Feldübung der Knappen, drei Tage „im Wald vor der Hainmauer“. Die Landstraße an der Hainpforte bleibt frei.
- **Gebirge:** Hinter dem Akademiefelsen beginnen hohe Berge mit Schnee. Entlang der Ostmauer werden sie niedriger und laufen vor der östlichen Landstraße in Hügel mit Tannen aus.
- Kein Ort ist umgezogen, die Stadt selbst ist unverändert.

Selbst festgelegt (bitte prüfen): Der Wald endet im Osten kurz vor dem Kronhügel und im Süden an der Grenze zum Steinbezirk; zwei kleine Lichtungen. Das Gebirge reicht vom Fluss bis zur östlichen Landstraße. Beide haben keinen Namen und sind keine neuen Orte. Die Höhenlinien zeigen das Gebirge nicht.

Test: `stadtkarte.cjs`.

## 172 · Die Karte folgt den Quests (26.12.2026, Auftrag des Autors 07:38, Freigabe 07:52: „Setze die md um“; Antworten der Quest-Seite eingearbeitet, Autor 10:17)

- Der Verladehof (HAF-011) liegt am Gildenring am Fluss, mit Waage unter dem Vordach und zwei Kränen. Er gehört jetzt zum Stadtteil Gildenring; die Kennung bleibt. Das Rattennest (GOS-001) liegt unter der Kupferbrücke.
- Vier geheime Orte stehen nach ihrer eigenen gespielten Szene auf der Karte, vorher nicht: GOS-012, TIE-007, GOS-023, TIE-004. Das gilt auch für alte Spielstände.
- 25 Quest-Auslöser und 68 Szenen sind mit ihren Orten verknüpft, gleich in `registry.json` und `map-reveal.js`.
- Neu ist ein Auslöser je Questabschnitt (`questStepCandidates`, `qs`): MES-010 ab M06.11, TIE-012 ab A01.3, TIE-014 ab A01.8, ARK-044 ab M07.5, ARK-042 ab M01.4, KRH-008 ab K01.2, MES-012 ab M04.5, STE-010 ab G10.4, KRH-031 ab K04.4. Die Freie Kampfschule (KRH-031) steht deshalb nicht mehr von Anfang an auf der Karte. Ein Abschnitt, der noch auf seinen Akt wartet, verrät nichts.
- Die Szene HK26-S02 (Siegelkammer) ist mit keinem Ort verknüpft, bis der Autor über den Raum entscheidet. HG24-S01 beginnt an den Kanalzugängen (GOS-028).
- Weitere Namen: Steinbrücke, Speisesaal, Hextech-Zentrale, Bestiarium.

Selbst festgelegt (bitte prüfen): Schäden an Questorten bleiben nach einem Kampf bestehen, wie bisher schon bei anderen Questorten; das gilt jetzt auch für die neu verknüpften Orte.

Tests: `stadtkarte.cjs`, `verborgene-orte.cjs`.

## 174 · Zwölf fehlende Orte der Geschichte sind eingezeichnet (26.12.2026, Freigabe des Autors 10:56: „1 ja“)

- Schloss Valcrest: Ratssaal, Anhörungssaal der Krone und Siegelkammer der Krone neben dem Hofarchiv (Kronturm), Königlicher Nebenraum neben dem Festsaal und Arkadengang über dem Hof (Obergeschoss), Dienstbotengang mit Küche und Waschküche (Keller). KRH-106 bis KRH-111.
- Akademie: Anhörungssaal am Demonstrationshof im Erdgeschoss, mit Fenstern nach Norden (ARK-114). Die Grabungsstelle mit Bauzaun und Seilwinde liegt auf dem Gelände (ARK-115).
- Unter den Kanalzugängen (GOS-028) gibt es einen eigenen Plan: Vorhalle, Netzkammer, Halle des Rattenkönigs, Urteilshof (GOS-110 bis GOS-113). Jeder Raum erscheint nach seiner eigenen Szene HG24-S02 bis S05. Vorher taucht der Plan nirgends auf, auch nicht in der Auswahl oder als Hinweis auf unentdeckte Räume.
- Die Szene HK26-S02 hat damit ihren Ort. HK18-S02 zeigt Siegelkammer und Hofarchiv, HN11-S01 Grabungsstelle und Grabungszugang.

Selbst festgelegt (bitte prüfen): Ratssaal und Anhörungssaal der Krone liegen im zweiten Obergeschoss des Schlosses; die Grabungsstelle steht auf dem Rasen vor der Halle Tiefenquell.

Test: `stadtkarte.cjs`.

## 175 · Die Stadtkarte zeigt den Bürgerkrieg (26.12.2026, Entwurf gezeigt 11:20, Freigabe des Autors 13:22: „Ja“)

- Vier durchsichtige Schichten liegen über der Stadtkarte: Bürgerkrieg, „Die Stadt brennt“, Spuren des Krieges, Spuren des großen Brandes. Das Stadtbild selbst bleibt gleich.
- Der Krieg erscheint mit dem Aufbruch in den dritten Akt oder wenn der große Handlungsbogen dort ankommt. „Die Stadt brennt“ folgt der Entscheidung der Geschichte (`flags.stadtbrand`). Ab Akt IV bleiben Spuren: Ruinen, Neubauten mit Gerüst, geräumte Plätze.
- Im Krieg: Barrikaden an Brücken, Toren und in der Gosse, Brände, Wachposten, vernagelte Läden, Zelte am Kai. In der Übersicht sind die Zeichen größer, beim Heranzoomen in wahrer Größe.
- Ein Häkchen blendet die Schicht aus. admin_dev kann jede Kriegslage ansehen. Im Spielstand steht davon nichts.

Selbst festgelegt (bitte prüfen): Die Karte sperrt durch den Krieg keine weiteren Orte und ändert keine Wege; bisher sind es GOS-043 und TIE-027. Welche Häuser brennen, ist für alle Helden gleich.

Tests: `kriegskarte.cjs`, `stadtkarte.cjs`, `karte-erkundung-admin-browser.cjs`.

## 177 · Die Schneiderin im Samtenen Schleier (26.12.2026, Auftrag des Autors 15:33, Platzhalterbilder freigegeben 15:38)

- Wer den Samtenen Schleier im Tempelviertel gefunden hat, trifft dort nachts eine Schneiderin. Sie gibt einer Magierrobe ein zweites Aussehen, den Schleier-Schnitt. Das gilt für Novizengewand, Magierrobe, alle Schulroben und die Ornate der Erzmagier.
- Alle Eigenschaften bleiben: Werte, Sockel, Zauber, Rang, Name und Verkaufspreis. Gespeichert wird nur das Merkmal `schnitt` am Gegenstand (1 sichtbar, 0 verborgen). Alte Spielstände haben es nicht und bleiben unverändert.
- Im Inventar wechselt man jederzeit kostenlos zwischen beiden Aussehen.
- Das Haus, die Schneiderin und der Schnitt erscheinen nur im reifen Modus (18+). Ohne ihn sieht jeder das Original, auch im Spielstandbild. Die Altersfilter sind unberührt.
- Bilder: `img/char_schleier_<Robe>_<Figur>.webp`, Robe `robe_n`, `robe_a`, `robe_m`, `erzmagier`, Figur `w`, `w2`, `w3`, `m`. Die 16 vorhandenen sind Platzhalter; der Autor ersetzt sie unter demselben Namen. Ein Bild für eine einzelne Schule, etwa `char_schleier_robe_blut_m_w`, geht dem allgemeinen vor.

Selbst festgelegt (bitte prüfen): der Name Odile Nachtsaum, der Preis von 1 Gold, die Dauer von einer Stunde und dass bei ihr kein Eintritt anfällt. Die Kampfmagier-Harnische näht sie nicht um, weil sie aus Metall sind.

Test: `schneiderin-browser.cjs`.

## 183 · Schleier-Schnitt: 19 Gewänder für die rothaarige Heldin (27.12.2026, Bilder des Autors, Verteilung von ihm bestätigt 01:42)

- Jede der 19 Zauberschulen hat im Schleier-Schnitt ihr eigenes Gewand. Novizen-, Adepten- und Meisterrobe einer Schule teilen sich das Bild.
- Verteilt wurde nach Farbe und Zeichen der Schule, nicht nach dem Dateinamen der Lieferung. Welche Datei wohin gehört, steht in `SCHNITTE` in `tools/figuren/schleier.py`. Eldritch zeigt die neue Fassung von 01:44.
- Gesicht und Haar kommen aus dem Grundbild `char_basis_w`; bei Hextech (Barett) und Nekromantie (Kapuze) nur das Gesicht. Körper und Haut bleiben gemalt, weil das Grundbild dort Unterwäsche trägt. Dazu das Kantenlicht der übrigen Figuren.
- Bilder: `img/char_schleier_robe_<Schule>_w.webp`. Vorrang: Schule und Rang, dann Schule, dann allgemein.
- Der Spielleiter bekommt je Schule eine knappe Beschreibung des Gewands. Alles nur im reifen Modus, wie in 177.
- **Zweite Heldin (brünett, 27.12.2026, 06:54 und 07:38):** 19 eigene Gewänder in derselben Verteilung. Perlenschmuck an Stirn und Ohren bleibt, die Gesichtszüge zwischen Brauen und Kinn kommen aus `char_basis_w2`, die Figur ist auf deren Größe gebracht.
- Offen: Mann und dritte Heldin sowie Novizengewand, Magierrobe und Erzmagier-Ornate zeigen weiter die Platzhalter.

Test: `schneiderin-browser.cjs`.

## 179 · Die Lehren der Straße, Schritt 2: Die Ratte im Nest (26.12.2026, Autor 15:16: „Minigames sollten social deduction games beinhalten“, 19:13: „perfekt diese bauen, dabei gleich darauf achten, ddas ddie grafiken im valcrest stil sind“)

- **Spiel:** Zinken-Jost hat fünf Leute am Feuer gefragt, wo sie in drei Nächten waren. Eine Person ist die Ratte und lügt jede Nacht. Eine irrt sich ehrlich in genau einer Nacht. Die anderen sagen die Wahrheit.
- Wer zwei Sätze antippt, die nicht beide stimmen können, spannt einen roten Faden. Drei Fehlgriffe je Nacht sind frei. Einmal je Nacht darf man nachfragen: Wer sich geirrt hat, gibt den Zweifel zu, die Ratte nie.
- **Immer lösbar:** Jede Runde wird durchgerechnet, genau ein Paar aus Ratte und Irrendem passt. Ein zweiter, unabhängiger Löser prüft das im Test an 250 Runden. Nach zwei Nächten bleiben noch mindestens zwei Verdächtige.
- Verlangt werden beide Namen. Ein Fehlversuch kostet nichts, danach sitzen andere am Feuer. Nach der Lösung steht für jeden Unschuldigen da, warum er es nicht sein kann.
- **Gassenfrage:** Die Ratte nennt ihren Grund. Verraten, zweite Chance oder schweigen? Danach wird eine Tatsache gewendet, und der Spieler schreibt seinen Satz in den Kodex. Kein Urteil des Spiels.
- **Belohnung:** einmalig Gassenwissen +1 (Freigabe des Autors 20:49; Nachforschung +1 gibt es schon beim Knappen für „Was weiß ich wirklich?“) und „Beweis durch Widerspruch“ unter „Wissen“. Danach neue Runden ohne Belohnung. Kein Aufruf der KI.
- **Bilder:** nur vorhandene aus dem Spiel, nämlich zwölf Porträts im Laternenlicht, die Kupferbrücke aus HG01-S01, das Feuer aus den Kampfzuständen und die Rahmen der Oberfläche.
- Rika, Ole, Fips, Brann und die Lehrer sind nie verdächtig.
- Gespeichert als `S.gasse.lehren.nest` und ein Satz im Kodex. Alte Spielstände laden unverändert. Eine Lehre am Tag, zusammen mit dem Brot der Witwe.

Selbst festgelegt (bitte prüfen): die zwölf Namen der Mitesser, alle Texte, die drei Gründe der Ratte, die Zeit am Abend zwischen 17 und 23 Uhr (in der Gassenschule jederzeit).

Test: `nest.test.cjs`, `nest-browser.cjs`.

## 180 · Die Lehren der Straße, Schritt 3: Die gute Lüge (26.12.2026, Vorschlag 19:55, Autor 20:49: „Ja und weiter“)

- **Spiel:** Diesmal bluffst du. Rika schickt den Helden mit falschem Namen zu den Hafenkrähen. Er soll herausfinden, wann, wo und wie sie einen Schuppen ausräumen, in dem Leute schlafen.
- Neun Fragen: vier offene, vier auf Umwegen und ein Ruf mit dem echten Namen. Jede Antwort wird Teil der Geschichte. Zwischen Behauptung und Nachfrage liegen mindestens zwei andere Fragen.
- Jeder am Feuer kennt sich mit etwas aus, das steht vorher da. Eine Behauptung dazu weckt bei dieser Person starkes Misstrauen. Ein Widerspruch fällt allen auf. Bei drei Punkten Misstrauen fliegt der Held auf.
- Hilfen: zweimal ausweichen, einmal still die eigene Geschichte durchgehen, ab zwei erfahrenen Stücken jederzeit gehen.
- **Immer schaffbar:** Der Test spielt 300 Abende ohne ein einziges Misstrauen. Wer vorsichtig wählt, übersteht einen Fehler. Blindes Raten gelingt in weniger als 4 von 100 Fällen.
- **Gassenfrage:** Wer dem Helden am meisten geglaubt hat, gerät unter Verdacht. Zugeben, weiterlügen oder gehen? Danach die Wendung und der eigene Satz im Kodex, ohne Urteil des Spiels.
- **Belohnung:** einmalig Täuschung +1 und „Wie man Lügen erkennt“ unter „Wissen“ (Bond und DePaulo 2006: 54 Prozent Trefferquote). Kein Aufruf der KI.
- **Bilder:** nur vorhandene: acht andere Porträts als in „Die Ratte im Nest“, der Kai aus HG03-S05, dasselbe Feuer.
- Auffliegen kostet nichts und hat keine Folgen für das Verhältnis zu den Hafenkrähen. Gespeichert als `S.gasse.lehren.luege`. In der Geschichte wird die Lehre nach der Ratte im Nest angeboten, in der Gassenschule jederzeit.

Selbst festgelegt (bitte prüfen): alle Texte und die acht Namen (Tjark, Enno, Merle, Knut, Utz, Silka, Adda, Levin), die Zahlen für das Misstrauen, Täuschung als Fertigkeit.

Test: `luege.test.cjs`, `luege-browser.cjs`.

## 181 · Schattengang: das Schleichspiel bei Krähe Lin (26.12.2026, Autor 15:16: „geschicklichkeit und schleichen(thief oder splinter cell oder metal gear recherchieren)“, 22:27: „ja“)

- **Spiel:** Drei Räume in der schrägen Sicht der Kampfkarte. Der Finger zieht die Figur: kurz heißt schleichen, weit heißt gehen. Am Rechner schleichen die Pfeiltasten, mit der Umschalttaste geht die Figur.
- **Raum I, Laternenhof:** nur Licht. Kisten werfen echte Schatten; der kräftige Teil des Sichtkegels zeigt, wo die Wache den Helden sehen würde. **Raum II, dunkler Kai:** nur Geräusche. Stroh ist leise, Bohlen knarren, Schutt ist laut; ein Kreis zeigt vorher, wie weit der Schritt zu hören ist, und der Schmiedehammer deckt ihn. **Raum III, Lagerhaus:** beides. Der Held bringt einer Frau mit Fieber Medizin.
- **Entdeckt heißt nicht verloren:** Die Wache stutzt, sucht dort, wo sie zuletzt etwas bemerkt hat, und geht wieder auf ihre Runde. Erst wenn sie den Helden erreicht, beginnt der Raum neu. Niemand wird niedergeschlagen.
- **Hilfen:** Überblick mit angehaltener Zeit und den Wegen der Wachen, zwei Steine zum Ablenken, nach dem zweiten Fehlversuch zeichnet Lin einen Weg vor. Wer nicht spielen will, würfelt wie bisher.
- **Immer schaffbar:** Ein Löser findet in jedem Raum, auch gespiegelt, einen Weg ganz ohne Verdacht; der Test geht ihn mit denselben Regeln ab. Kein Zufall im Raum.
- **Belohnung** wie bei der gewürfelten Lektion: eine am Tag, 90 Minuten, drei Lektionen bringen den Trick (Heimlichkeit +2) und 40 EP. Dazu je Raum ein Eintrag unter „Wissen“: Nachtsehen, Lärm überdeckt Lärm, Schall und Abstand. Danach Üben ohne Belohnung.
- **Bilder:** nur vorhandene: Böden und Gegenstände der Kampfkarte, Fass und Kiste der Ausweichrolle, die Porträts der Wache und die eigene Figur. Stroh, Licht und Schatten zeichnet das Spiel.

Selbst festgelegt (bitte prüfen): die drei Räume und ihre Texte, Geschwindigkeiten und Hörweiten, zwei Steine, der Weg nach dem zweiten Fehlversuch.

Test: `schatten.test.mjs`, `schatten-browser.cjs`.

## 182 · Über die Dächer: das Geschicklichkeitsspiel bei Krähe Lin (27.12.2026, Autor 26.12. 15:16: „geschicklichkeit“, 27.12. 00:39: „ja“)

- **Spiel:** Drei Strecken über die gemalten Häuser der Kampfkarte. Links und rechts halten das Gleichgewicht und bringen den Helden voran, Loslassen heißt stehen bleiben, Ducken macht ihn ruhiger und langsamer.
- **Strecke I, Balken und Risse:** Von mehreren Balken hält genau einer. Ein Riss quer zur Faser bricht, einer längs der Faser ist harmlos. **Strecke II, Wäscheleinen im Wind:** Leinen schwanken stärker, Böen kündigen sich fast eine Sekunde vorher an. **Strecke III, bis zum Hafen:** alles zusammen, dazu zwei Sprünge, bei denen der Held sich im richtigen Augenblick abrollt.
- **Drei Halt:** Ein Sturz oder ein harter Aufprall kostet einen. Eine Wäscheleine fängt den Helden auf, niemand wird verletzt. Sind alle weg, beginnt die Strecke neu.
- **Hilfen:** Auf einem Balken steht sicher, wer loslässt. Nach dem zweiten Fehlversuch gibt Lin eine Balancierstange, damit kippt der Held langsamer. Wer nicht spielen will, würfelt wie bisher.
- **Immer schaffbar:** Der Test läuft jede Strecke 120-mal ohne einen Fehltritt, auch mit träger Reaktion auf der ersten. Wer sich im Wind nicht duckt, kommt fast nie an.
- **Belohnung** wie bei der gewürfelten Lektion: eine am Tag, 90 Minuten, drei Lektionen bringen den Trick „Dachläufer“ und 40 EP. Dazu je Strecke ein Eintrag unter „Wissen“: Holz lesen, Tiefer Schwerpunkt, Abrollen.
- **Bilder:** sechs Häuser der Kampfkarte und die eigene Figur. Sie bekommt drei neue Bewegungen (Gehen, Balancieren, Ducken) aus demselben Bild; die Ausweichrolle bleibt unverändert. Auf Wunsch des Autors (27.12. 01:38: „bitte passe die materialien der Hindernisse em stil von valcrest an, generiere notfalls einen eigenen Hintergrund der perspektivisch passt“) sind Balken, Pfosten, Wäsche und der Hintergrund in `assets/daecher` aus gemalten Gegenständen der Kampfkarte zusammengesetzt, der Hintergrund in derselben Sicht von schräg oben.

Selbst festgelegt (bitte prüfen): die drei Strecken und ihre Texte, Kippgeschwindigkeit und Wind, drei Halt, die Balancierstange nach dem zweiten Fehlversuch. Das Dächerrennen gegen die Hafenkrähen wird weiter gewürfelt.

Test: `daecher.test.mjs`, `daecher-browser.cjs`.

## 211 · Gemalte Tafeln für das Herbarium, Bände I und VI (29.12.2026, Autor 19:23: „Das sind die Bilder fürs Herbarium“)

- **Herbarium I und VI:** Alle 32 Pflanzen haben eine Tafel des Autors statt der historischen Zeichnung von Wikimedia Commons. Sie liegen im Spiel (`assets/herbarium/`). Texte und Reihenfolge der Bände sind unverändert.
- **Sechs weitere Bilder** zeigen Saatgut, Glutkraut, Blutkraut, Nachtkraut, Giftkraut und Dämmerblüte. Sie stehen in keinem Band und ersetzen die einfarbigen Symbole bei Materialien, Experimenten und im Hexengarten.
- **Bände II bis V und VII bis X** (29.12.2026, Autor 23:35): Die übrigen 128 Tafeln sind ebenfalls da. Damit ist das ganze Herbarium gemalt und lädt nichts mehr von Wikimedia Commons.

Werkzeug: `tools/herbarium/schneiden.py`. Prüfung: `tests/herbarium-browser.cjs`.

## 216 · Bestiarium Valcrestis I bis VIII (30.12.2026, Autor 07:28: „Die bücher zum integrieren“)

- **Acht Bände, 128 Wesen, 128 Tafeln des Autors.** Band I behält seinen Text und bekommt die neuen Kohlezeichnungen, II bis VIII sind neu. Die Bilder liegen im Spiel (`assets/bestiarium/`); kein Buch lädt mehr etwas von Wikimedia Commons.
- **Die gewöhnlichen Ausgaben sind nur zum Lesen:** keine Kreatur, kein Material, kein Echo, kein Talent. Belohnungen geben allein die alten Abschriften (Band I: Echo Wachsamkeit; weitere in Nr. 219). Die Hinweise für die Spielleitung stehen nicht im Buch, sondern im Wortlaut in `docs/buecher/BESTIARIUM_SPIELLEITUNG.md`.
- **Wortlaut:** Reste aus der Spielleitung im Spielertext („Loot-Vorschlag“, „DM-Freigabe“, „kein Boss“) sind sinngleich umformuliert. Der Eintrag „Perlengeweihwesen“ (Band VI) verriet das Geheimnis der Quest M02; Steinbogen, fremde Räume und Bindung sind dort entfernt. Jede Änderung steht in `tools/bestiarium/einbauen.py` (`WORTE`).

Selbst festgelegt (bitte prüfen): Alle Bände gibt es in der Gasse der Buchhändler, dazu je einen passenden Ort: II Pilzhöhlen und Pilzwald, III Kartenhaus und Seemannsgilde, IV Falknerei, V Haus der Entdecker, VI Menagerie, VII Gildenmuseum, VIII Auktionshaus der Kuriositäten und Kaiserliches Museum. Auch die Cover und Einbände von II bis VIII sind neu gewählt.

Werkzeug: `tools/bestiarium/einbauen.py`. Prüfung: `tests/bestiarium-browser.cjs`.

## 219 · Acht neue alte Abschriften, erstmals mit Beute (30.12.2026, Autor 09:57: „Verteile bücher mit beute echoes und so selbstständig ein paar“)

Bisher gab es sechs alte Abschriften, alle mit einem Echo. Dazu kommen:

| Alte Abschrift | Fundort | Gibt |
|---|---|---|
| Bestiarium II | Ruinen der Alten (TIE-011) | Echo Steinhaut |
| Bestiarium IV | Sternwarte (ARK-037) | Echo Jagdinstinkt |
| Chronica Magorum VII | Auktionshaus der Kuriositäten (GIL-017) | Echo Goldnase |
| Chronica Magorum V | Erfinderfriedhof (MES-032) | Echo Erster Funke |
| Bestiarium III | Alter Leuchtturm (HAF-028) | 3 Glas, 2 Essenz: Frost |
| Bestiarium VII | Schrottkathedrale (MES-015) | 2 Hextech-Feinteile, 4 Eisenerz |
| Bestiarium VI | Magisches Kuriositätenkabinett (ARK-065) | 3 Arkanstaub, 1 Essenz: Licht |
| Herbarium X | Garten der Jahreszeiten (HAI-010) | 4 Saatgut, 2 Nachtkraut, 3 Kräuter |

- **Ablauf wie bisher:** Zuerst die gewöhnliche Ausgabe öffnen (sie nennt das Gerücht), dann die Abschrift am Fundort ganz lesen. Einmal je Spielstand, auch nach Laden.
- **Beute:** Sie liegt laut Nachwort zwischen den Seiten und stammt nie von einem Wesen des Bestiariums. Der Wert liegt bei 3 bis 6 Silber, also unter einem Seelensplitter.
- **Keine Freischaltung:** kein Skill, kein Rezept, keine Kreatur.

Auswahl, Orte, Mengen und Nachworte sind selbst festgelegt (bitte prüfen). Prüfung: `tests/sonderausgaben-browser.cjs`.

## 233 · Reiseführer, Gildenbücher und Tierzeichnungen (30.12.2026, Autor 18:58: „Kannst du die buch pr's von chatty ins spiel integrieren“)

- **Nur Inhalte übernommen.** Aus #489, #503 und #514 kommen Texte und Bilder. Der dortige zweite Buchleser (`10-bibliotheca-runtime.js`) bleibt draußen: Er startet wegen eines Syntaxfehlers nicht und würde neben dem vorhandenen Regal laufen.
- **Zwölf Bände, zusammen jetzt 60.** „Wege und Orte Valcrestis“ I bis X und „Gilden, Handwerk und Handel Valcrestis“ I und II, je an einem passenden Ort (`DM_FUNDORTE.md`).
- **Bilder am Eintrag.** Die Sammeltafeln sind in 100 Einzelbilder geschnitten. Die Tafeln III bis IX waren beschädigt und sind wiederhergestellt. Schrottkathedrale (V) und Jahrmarktplatz (VI) haben auf den Tafeln kein Bild; je eine Unterrichtsszene passte zu keinem Eintrag und fehlt.
- **Texte bereinigt.** Redaktionelle Notizen, technische Bezeichnungen und die Namen der Geheimrezepte sind heraus.
- **Karte.** Ein gelesener Reiseführer macht seine Orte als Hörensagen bekannt. Geheime Orte und solche, die erst ein Questabschnitt verrät, bleiben ausgenommen.
- **Samtener Schleier.** Der Eintrag erscheint nur im Erwachsenenmodus; der Ort bleibt geheim.
- **Titelseiten.** Die 41 Kohlezeichnungen aus #489 stehen auf den Titelseiten der Bände, denen sie zugeordnet waren. Bestiarium II bis VIII haben keine.
- **Offen.** Der vorgeschlagene Hafenpreis und „Gassenwissen +1“ für Band I sind nicht eingebaut; Letzteres widerspricht der Regel, dass Lesen keinen Skill gibt. Die fünf Sonderausgaben mit Rätsel: siehe 234.

## 234 · Fünf Beilagen mit Rätsel (30.12.2026, Autor 19:47: „dann die Rätsel einbauen, haben wir in der story nicht schon Rätselmodule“)

Die Entwürfe aus #503 sind eingebaut, ohne neue Rätselmechanik: Sie laufen im zentralen Rätselfenster der Nebengeschichten (Reihenfolge, Folge, Lösungswort), mit denselben Hinweisen, Proben und EP.

| Beilage | Fundort | Abschluss | Echo |
|---|---|---|---|
| Die siebte Glocke (I) | Bibliothek der Glaubenslehren (KIR-023) | Der Samtene Schleier (KIR-002) | Legende: Seherblick |
| Das Fenster ohne Wappen (II) | Königliches Museum (KRH-050) | ebenda | Instinkt: Nachforschung |
| Die Sternenkarte mit fehlendem Punkt (III) | Turmbibliothek (ARK-013) | ebenda | Runengedächtnis |
| Die Karte, die bei Ebbe endet (VII) | Kartenhaus der Kapitäne (HAF-034) | Taverne zum Ertrunkenen König (HAF-035) | Schatzsinn |
| Die Schicht unter der Schicht (X) | Archiv der Alten (TIE-030) | ebenda | Instinkt: Geschichte |

- **Ablauf:** gewöhnlichen Band lesen (nennt das Gerücht), Beilage am Fundort suchen, lesen, Rätsel lösen. Erst dann öffnet sich das letzte Kapitel, bei zwei Beilagen nur am zweiten Ort. Zu Ende gelesen gibt es das Echo, genau einmal.
- **Kein „Umweg“** im Fenster, dafür nennt der dritte Hinweis wie immer die Lösung. Niemand bleibt hängen.
- **Die siebte Glocke** gibt es nur im Erwachsenenmodus. Die Lösung setzt den Samtenen Schleier auf die Karte, gewährt aber keinen Zutritt.
- **Texte:** aus den Entwürfen; Spielbegriffe und Wirkungszahlen sind nach dem Konzept der alten Abschriften erzählt statt genannt. Für die Schicht unter der Schicht fehlten die vier letzten Zeilen, aus denen das Lösungswort entsteht; sie sind neu geschrieben.

## 238 · Gildenbücher III bis VI (30.12.2026, Autor 22:12: „ja korrigiere gleich mit und die anderen bände dann“)

- **Vier Bände aus #514**, damit ist die Reihe mit sechs Bänden vollständig, zusammen 64 Bücher: III Die Waage am Gildenring (GIL-021), IV Auftrag, Rezept und Meisterstück (GIL-025), V Was Stadt und Land hergeben (GIL-032), VI Essenz, Tinte und Zahnrad (GIL-041).
- **Geheimrezepte bleiben geheim.** Band IV nannte alle Namen, Band VI auch Zutaten und Stufen. Band VI erklärt jetzt die offenen Rezepte und deutet das Verborgene nur an.
- **Zahlen** zu Preisen, Feilschen, Aufträgen und Sammelgebieten sind mit dem Code verglichen und in Alltagssprache gebracht. Aus Magister Fen wurde Magister Fenwick, wie im Spiel.

## 185 · Die Lehren der Straße, Schritt 4: Nicht zwei fallen (27.12.2026, Vorschlag 27.12., Autor 11:31: „Ja“)

- **Spiel:** Jemand hängt an der Dachkante. Wer hinrennt und zupackt, hängt daneben. Der Held baut eine Sicherung: etwas suchen, das hält, das Seil herumlegen, eine Blechkante mit der Jacke polstern, sich selbst am Eisenring anbinden, die Schlinge im richtigen Augenblick werfen und das Seil langsam durch die Hände laufen lassen.
- **Drei Runden mit Krähe Lin:** I ein Sandsack, II ein Mensch und lose Ziegel, III Regen. Ein nasses Seil rutscht mehr und braucht mehr Umdrehungen.
- **Echte Reibung:** Jede Umdrehung vervielfacht, was die Hand hält (Seilreibung nach Euler und Eytelwein). Zu wenig, und das Seil rauscht durch. Zu viel, und nichts bewegt sich; dann lässt sich eine halbe Umdrehung lösen. Das Seil ist begrenzt, deshalb hilft der festeste Schornstein nichts, wenn er zu weit weg steht.
- **Ansehen und rütteln:** Risse, schiefe Kamine, Ofenrohre und Pilze am Holz sind im Bild zu sehen. Rütteln gibt Gewissheit und kostet Zeit.
- **Immer schaffbar:** In jeder Runde führt genau ein Halt zum Ziel. Der Test spielt je Runde 300 Dächer, auch mit sechs Sekunden Bedenkzeit vor jedem Handgriff. Wer sich auf losen Ziegeln nicht anbindet, scheitert immer.
- **Hilfen:** Unten liegt Heu, niemand wird verletzt. Nach zwei Fehlversuchen hält Lin die Zeit an.
- **Gassenfrage:** „Die morsche Kante“ aus dem Entwurf vom 26.12.: greifen, das Seil holen oder rufen? Danach die Wendung und der eigene Satz im Kodex, ohne Urteil des Spiels.
- **Belohnung:** einmalig Athletik +1 und „Eigenschutz“ unter „Wissen“. Kein Aufruf der KI. Gespeichert als `S.gasse.lehren.fallen`. In der Geschichte abends, sobald Lin dem Helden die erste Dächer-Lektion gegeben hat, in der Gassenschule jederzeit.
- **Bilder:** `assets/sicherung`, zusammengesetzt aus den gemalten Häusern der Kampfkarte, dazu der Pfosten und die Stadt aus `assets/daecher`. Die Figur bekommt zwei neue Haltungen (hängen, bremsen). Dort hängt nie das Gesicht des Helden: Jaro, bei einem Helden Tove.

Selbst festgelegt (bitte prüfen): alle Texte, die Namen Jaro und Tove, Gewichte, Seillängen und Zeiten, Athletik als Fertigkeit.

Test: `sicherung.test.mjs`, `sicherung-browser.cjs`.

## 188 · Knopf „Szene (18+)“ nur für admin_dev (29.12.2026, Autor 08:03)

- Der Knopf „Szene (18+)“ im Bereich Geschichte erscheint nur noch beim Helden `admin_dev`. Reifer Modus und eingeschalteter Erzähler bleiben zusätzlich nötig. Auch der Auslöser dahinter ist für andere Helden gesperrt.
- Unverändert: die Einstellungen im Menü „Held“, die Übergabe aus Antwortknöpfen und freiem Text, laufende Szenen und alle Schutzfilter.

Test: `fsk-ai-horde-browser.cjs`.

## 187 · Gegenstandsbilder im Rucksack 15 % kleiner (29.12.2026, Autor 08:19)

- Die Bilder der Gegenstände sind im Rucksack 15 % kleiner: im Gitter, auf dem Boden und beim Ziehen, im feinen wie im alten Kleid. Felder, Goldrahmen, Formen und Bedienung bleiben gleich groß.
- Der gemalte Hintergrund der Bilder läuft am Rand weich aus, damit im Rahmen kein zweites Kästchen zu sehen ist (selbst festgelegt, bitte prüfen).

Test: `rucksack-browser.cjs`.

## 189 · Autorentscheidungen 28.12.2026 – NPC Encounter / Equipment #454 (Korrektur)
- Einheitliche Handregel bei alten/neuen Zweihandwaffen, Held und NPC, Kriegshammer eingeschlossen; alte Spielstände behalten alle Gegenstände. Bei Konflikt verständlicher Ablegehinweis.
- Echo Kriegstitan: mindestens Stärke 18, darunter ruht es; nur Zweihand-Nahkampfwaffen können einhändig mit Schild geführt werden. Native Echo-Struktur, Fundort/Seltenheit/Bild offen, kein Beutedrop.
- Nur Spezialgeschosse zählen beim Helden. Gewöhnliche Pfeile, Bolzen, Runenkugeln wie bisher endlos, gewöhnliche Beute ohne units. NPC zählen intern, Jäger-Köcher unverändert. Autolader zunächst NPC-exklusiv; Held ohne Nachladen.
- Normale Gegner: höchstens ein tatsächlich getragenes Ausrüstungsteil mit 35 % (Vorschlag), gleichverteilt; Rest verfällt. Geld, Erfahrung, Schlüssel, Echo-Chancen, unverschossene Spezialmunition und geborgene Fallen getrennt. Kein Duplikat nach Laden.
- Keine neue Welle ohne grüne Regressionen, kein Merge ohne Autorfreigabe. Eigene Itemgrafiken; bis Sichtprüfung Händler/Rezepte gesperrt. NPC-Code in eigenem App-Skript.

### Nachtrag – Arena (28.12.2026, Autor)
- Kriegstitan wird ausschließlich als Champion eines mehrstufigen Arenaturniers mit abschließendem Titelkampf erworben. Eigenständiges Arena-Modul und Echo-Ausarbeitung im separaten PR, Waffen/Gegner zuerst. Kein Echo-Drop und keine Freischaltung in #454; Handregel bleibt kompatibler technischer Anschluss. Seltenheit, Bild und Turnierdetails noch abnehmen.

### Nachtrag – Wurfwaffen (28.12.2026, Autor)
- „Ja“ zur ersten Option: Wurfmesser (1W4 GES / 3 Felder), Wurfaxt (1W6 STR / 3), Wurfspeer (1W8 STR / 4) nutzbar durch Held und NPC, auch im Nahkampf. Geworfene echte Instanz verlässt Inventar und kann bei Treffer oder Fehlwurf geborgen werden. Weitere technische Detailentscheidungen zur Abnahme in RUNTIME_WAVE15.md. Keine Händler-/Rezeptfreigabe oder neue Spawngewichte.

## 190 · Normalgegner mit eigener Ausrüstung und Kampfweise: 28 Familien (29.12.2026, Autor 10:04: „fertig entwickeln und live schalten“)

- **Wer:** 12 Nahkämpfer (#452), 6 Fernkämpfer (#453), 10 Zauberkundige samt Inquisitor (#466), zusammen 112 Varianten. Werte, Gewichte und Chancen stehen wörtlich wie abgenommen in `04k-npc-familien.js`; `tests/npc-familien.cjs` vergleicht sie mit den Entwürfen.
- **Wann:** Nennt der Spielleiter einen gewöhnlichen Gegner („Bandit“, „Stadtwache“, „Hexenmeister“), tritt ein Mitglied dieser Familie auf. Er bekommt dafür je Bezirk passende Bezeichnungen, keine Werte. Duelle, Übungskämpfe, Bosse, Elite und Untote bleiben, wie sie sind.
- **Rüstungsklasse:** dieselbe Regel wie beim Helden. RK aus Geschick, Schild und Stufe, Rüstung mindert nur körperlichen Schaden (10 % je Punkt, höchstens 70 %). Den Ausgleich von −11 rechnet allein `attackTargetCheck`.
- **Kampfweise:** Fähigkeiten mit Abklingzeit, Reaktionen (Riposte, Abwehrstoß, Deckungsschuss, Gegenzauber), Tränke, Fallen, Munition, Flucht und Aufgabe. Zauber kosten eigenes Mana; Gegenzauber, Nullzone und Stille des Helden wirken.
- **Beute:** 35 % auf genau ein getragenes Stück, unverschossene Spezialmunition extra, 3 % passendes vorhandenes Echo. Gestohlenes Geld gibt es beim Sieg zurück.
- **Zustände des Helden:** Geblendet, Verängstigt und Markiert waren bisher ohne Wirkung und liefen nie ab. Jetzt: geblendet der schlechtere von zwei Würfen, verängstigt −2 auf Angriffe, markiert −2 auf die eigene RK. Nach dem Kampf sind sie weg.

Selbst festgelegt (bitte prüfen):

- **Gruppen:** Ein ausgebildeter Gegner ist etwa doppelt so stark wie ein bisheriger. Einzeln tritt jeder voll auf, in Gruppen nur so viele, wie der Held verträgt; der Rest sind Mitläufer mit den bisherigen Werten (`npcSpielraum`). Grundlage sind Probekämpfe im Spiel mit einem einfachen Spielautomaten.
- **Mindeststufen der Zauberkundigen:** Nekromant und Illusionist 2, Kampf-, Runen-, Bannmagier, Hexenmeister und Druide 3, Elementarmagier 4, Schamane 5, Blutmagier 6. Große Zauber ab Stufe 4 oder 12. Kettenhemd ab Stufe 2, Platte ab Stufe 5.
- **Zahl der Fähigkeiten:** eine auf Stufe 1, alle zwei Stufen eine mehr. Verstärkung durch den Wachruf erst ab Stufe 3 und als Mitläufer.
- **Genauere Wirkungen, wo der Entwurf nur den Namen nennt:** Entwaffnen −4 auf Waffenangriffe im nächsten Zug, Tarnung +3 RK bis zum nächsten Schlag, Rauchbombe blendet und verschafft zwei Felder Abstand, Säurepfeil RK −1 für drei Runden, Kampfrune 2W6 auf drei mal drei Feldern nach einem Zug Vorwarnung, Gegenzauber gegen 13 + ein Drittel der Stufe + Zaubermodifikator.
- **Gegenstände:** Magier- und Holzstab sind der Lehrlingsstab, das Einhandschwert das Kurzschwert, der Ritualdolch der Dolch. Flasche, Blendpulver, Rauchbombe, Rum, Bolzen, Enterhaken und Autolader zeigen vorläufig verwandte Bilder.

Noch nicht gebaut: Überhitzung der Hextech-Pistolen beim Helden, Elementwechsel, Bestechung und Auftragsbriefe der Söldner, Festnahme durch die Wache statt Kampf, Stadtschlüssel, Luchs und Jagdhund, erlernbare Techniken (#457), Kochendes Blut als Forschung des Helden, eigene Bilder je Variante. Neue Waffen gibt es nur als Beute, nicht im Handel.

Tests: `npc-familien.cjs`, `npc-gegner-browser.cjs`, die Verträge unter `integration/npc-encounter`.

## 191 · Antworten zur Roadmap (29.12.2026, Autor 12:18–12:27)

- **Reihenfolge:** Nach den Normalgegnern kommen zuerst die lernbaren Techniken und die Reste der Normalgegner aus 190.
- **Techniken der Gegner lernen (#457):** Der Held lernt sie beim Lehrmeister mit Prüfung, durch Waffenmeisterschaft oder, bei manchen, nachdem er sie hundertmal beim Gegner gesehen hat. Welche Technik welchen Weg nimmt, steht in 193.
- **Echos zu den Lehren der Straße:** „Geteiltes Brot“ und „Notwehr“ kommen, „Rücken an Rücken“ nicht.
- **18+:** Nur der Knopf „Szene (18+)“ bleibt admin_dev vorbehalten (188). Antworten, Freitext und Menü bleiben für volljährige Spieler, wie sie sind.

## 192 · Neue Waffen im Handel, mit Affixen und eigenen Rucksacksynergien (29.12.2026, Autor 13:00: „Schmiede und Händler sollen sie auch verkaufen sie sollen für boni an dass pre und suffix modul angeschlossen sein vll besondere rucksacksynergien dadurch bekommen“)

- **Handel:** Die neuen Waffen aus 189 und 190 stehen jetzt in den Läden, je nach Stufe des Helden (`WSHOP` in `04m-waffen-synergien.js`). Die Stufen sind die aus #454. Damit entfällt die Händlersperre aus 189; Rezepte bleiben gesperrt.
- **Affixe:** Gekaufte Stücke bekommen Güte, Affixe, Element und Zufallssynergie wie jede Ware. Beute von Normalgegnern war bisher immer schlicht; jetzt gilt für das eine erbeutete Stück die gewöhnliche Seltenheit der Beute.
- **Rucksacksynergien:** Jede der 20 Waffen hat eine eigene Eigenschaft, die nur neben einem passenden Stück wirkt, zum Beispiel „Fechterpaar“ beim Rapier neben einer Klinge oder „Nagelkeule“ beim Holzknüppel neben Metall. Die Gegenstandskarte nennt sie mit „aktiv“ oder „inaktiv“.

Selbst festgelegt (bitte prüfen): Namen, Nachbarn und Werte der 20 Synergien (höchstens +1W6 einmal im Kampf oder +1 je Runde, wie bei den alten Waffen), welcher Laden was führt und wie viele Stücke (Waffenladen drei, Rüstungsladen und Gosse zwei, Hafen, Hain und Steinbezirk eines), Stufen für Wurfwaffen (1), Parierdolch (2) und Handarmbrust (3). Improvisierte Waffe und Krafttrank gibt es nicht zu kaufen.

Tests: `waffen-handel-browser.cjs`, dazu die Verträge unter `integration/npc-encounter/equipment`.

## 193 · Der Held lernt Techniken seiner Gegner (29.12.2026, Autor 13:00: Aufteilung „passt perfekt“, Zählweise „Gute idee“)

- **Abgeschaut, nach hundertmal Sehen:** Sandwurf, Dreckiger Tritt, Schmutziger Trick, Einschüchtern, Kriegsschrei, Gewandter Rückzug. Trifft der Kniff den Helden selbst, zählt er doppelt. Der Stand steht im Heldenbogen unter „Welt“, etwa „Sandwurf · 37/100 gesehen“.
- **Beim Lehrmeister, mit Prüfungskampf:** Meisterparade, Ausfallschritt, Doppelfinte, Schildwall, Festnageln, Durchdringender Schuss. Der Lehrmeister ficht mit der Ausrüstung und Kampfweise der Familie, die diese Technik beherrscht. Es ist eine Übung, niemand stirbt.
- **Mit der Waffenmeisterschaft:** Wuchtschlag, Beinschnitt, Durchbohren, Beinschuss ab „Vertraut“; Blutender Schnitt, Rundschlag, Schnellladen ab „Meisterhaft“.
- Riposte, Entwaffnen und Rüstungsbrecher bleiben dem Ritter.
- Technisch eine weitere Kategorie der vorhandenen Waffentechniken (`04n-techniken.js`), keine zweite Regelmaschine. Gespeichert wird nur `h.tech`; alte Spielstände bleiben, wie sie sind.

Selbst festgelegt (bitte prüfen):

- **Orte und Kosten:** Arena am Hafen (fünf Trainingsgebühren), für Knappen auch der Übungsplatz der Silbernen Lanze (kostenlos). Ein Versuch am Tag, er zählt als Training. Voraussetzung ist Rang „Vertraut“ mit der passenden Waffenart und die Mindeststufe der Gegnerfamilie.
- **Stärke der Prüfer:** 70 % ihrer LP, der Ritter 45 %, die Schützen 120 %. Ein Spielautomat, der nur zuschlägt, besteht damit auf Stufe 5 bis 12 knapp die Hälfte der Nahkampfprüfungen; bei den Schützen fast alle.
- **Wirkung beim Helden:** Chancen (40 bis 75 %) statt der Proben, die der Held gegen die Gegner würfelt. Pausen von zwei bis vier Zügen nach den Abklingzeiten der Gegner. „Schmutziger Trick“ ist ein Waffenangriff mit 50 % Geblendet, damit er sich vom Sandwurf unterscheidet. „Schnellladen“ sind zwei Schüsse mit je drei Vierteln des Schadens, weil der Held nicht nachladen muss (189). „Durchdringender Schuss“ umgeht die Rüstung und verletzt einen zweiten Gegner.

Test: `techniken-browser.cjs`.

## 194 · Festnahme, Bestechung und heiße Pistolen (29.12.2026, Autor 13:50: „Bei einem Tag Kerker verliert man auch 20 Kupfer bei direkt bezahlen je nach verbrechen 5 silber aufwärts. 2 genau so 3 ja so“)

- **Strafe:** ab 5 Silber, nach Schwere. **Kerker:** ein Tag und 20 Kupfer, danach ist die Fahndung gelöscht; die Ausrüstung bekommt der Held zurück. Ab Fahndung 40 bleibt es beim Gericht mit mehreren Tagen, ebenfalls 20 Kupfer je Tag; der Galgen ab 80 bleibt.
- **Festnahme statt Tod:** Wer sich der Stadtwache ergibt oder von ihr besiegt wird, ist festgenommen. Er wird weder ausgeraubt noch getötet und wählt zwischen Strafe und Kerker. Das gilt nur, wenn ausschließlich Wachen gegen ihn stehen.
- **Bestechung:** Banditen, Söldner und Piraten nehmen Geld, die Stadtwache manchmal. Der Preis steigt mit der Stufe, eine gelungene Probe auf Überzeugen senkt ihn. Knopf unter „Taktik“.
- **Hitze:** Pistole und Revolver überhitzen beim Helden nach fünf Schüssen in Folge. Ab dem vierten trifft er schlechter; zwei Runden ohne Schuss kühlen sie wieder ab.
- **Jagdtiere:** Neben Falke und Wolf begleiten den Jäger jetzt auch Jagdhund und Luchs.

Selbst festgelegt (bitte prüfen): Staffel der Strafe (5, 15, 30, 50, 75, 100, 125, 150, 175, 200 Silber je zehn Punkte Fahndung; vorher 2 Silber je Punkt), Festnahme setzt die Fahndung mindestens auf 10, Bestechungspreis (40 + 30 je Stufe in Kupfer und Gegner, Wache doppelt, Elite dreifach, 30 % Nachlass), 35 % der Wachen nehmen an, sonst Fahndung +10, ein Versuch je Kampf, ein Viertel der Erfahrung. Hitze 20 je Schuss, −40 je Runde Ruhe, −1 ab 50, −2 ab 75. Häufigkeit und Werte von Jagdhund und Luchs.

Weiter offen aus 190: Elementwechsel der Hextech-Schützen, Auftragsbriefe der Söldner, Stadtschlüssel, Kochendes Blut als Forschung, eigene Bilder je Variante.

Test: `wache-hitze-browser.cjs`.

## 195 · Neue Fertigkeit „Betören“ (29.12.2026, Autor 14:07 und 15:01: „Fertigkeit“, „Knappe (Ritterpfad) und Gossenkind“)

- **Fertigkeit** auf Charisma, bei der Erstellung wählbar. Gossenkind und Knappe auf dem Weg des Ritters sind von Anfang an geübt, auch in alten Spielständen. Wie bei den Waffentechniken gilt der Knappe als Ritter, bis er Jagd oder Paladin wählt.
- **Im Gespräch:** Knopf „Betören“, einmal am Tag je Person. Erfolg +5 Beziehung (+8 bei einer 20), Misserfolg −2. Nur bei Erwachsenen und nie bei Familie; darüber entscheiden die vorhandenen Regeln für Minderjährige, die unverändert bleiben. Etwa jede vierte Figur hat kein Interesse an mehr als Freundschaft (+2), und das bleibt so. Ohne den 18+-Modus bleibt es bei zarten Gefühlen.
- **Taschendiebstahl:** Vorher ablenken ist freiwillig. Gelingt es, bleibt das Opfer ein Viertel länger arglos, sonst ein Viertel kürzer.
- **Adel:** In Kronhügel springt Betören für Überzeugen ein, wenn es besser ist. Nicht bei Richtern, Priestern und ähnlich Strengen.

- **Kleidung** (Autor 15:16: „Ja einfluss der kleidung bitte integrieren“): Sichtbare Festkleidung zählt mit derselben Tabelle wie bei der Etikette, −2 bis +3 je nach Bezirk: Kronhügel Hof, Hafen Hafen, Arkanum Akademie, Kirchenbezirk Tempel, Gildenring und Messingviertel Gilde, sonst Volksfest. Eine Robe im Schleier-Schnitt bringt im 18+-Modus einen Punkt, zusammen höchstens 3. Nennt der Spielleiter einen anderen Anlass, etwa einen Hofball, gilt dieser; dann springt Betören auch außerhalb von Kronhügel ein.
- **Fehler behoben:** Der Anlass, den der Spielleiter an einer Probe nennt, ging beim Einlesen verloren. Festkleidung hatte deshalb auch bei Etikette nie gewirkt.

Selbst festgelegt (bitte prüfen): alle Zahlen, die Schwierigkeiten (12 bis 17 im Gespräch, +3 bei Strengen; 11, 13, 15 beim Ablenken) und dass das Einspringen beim Adel von selbst geschieht.

Test: `betoeren-browser.cjs`; das Kennungsregister der Fertigkeiten hat einen Eintrag mehr.

## 196 · Der Spielleiter kennt die Orte auch dort, wo Karte und Szenentext sich widersprechen (29.12.2026, Autor 15:48: „alles der roadmap nach abarbeiten“, Paket 3)

- Die Werkstatt der Runenmeister (HN02-S01) und die Nachtbibliothek (HN07-S01) stehen auf der Karte als eigene Gebäude. Die Szenentexte nennen noch alte Stockwerksnummern; der Spielleiter bekommt jetzt die Lage nach der Karte.
- Das Treppenpodest (HN03-S04) liegt zwischen Erdgeschoss und Erstem Stock des Hauptgebäudes.
- Der Empfang im Schloss (HK01-S03 und HK01-S04, HK09-S01 bis S05): Vorhalle, Bankettsaal und Arkadengang im Obergeschoss, Wintergarten im Erdgeschoss, Dienstbotengang im Keller, jeweils nach dem Plan von Schloss Valcrest.
- Die Szenentexte bleiben unverändert.

Selbst festgelegt (bitte prüfen): Die Vorhalle hat auf der Karte keinen eigenen Raum; sie liegt laut Szene direkt vor dem Bankettsaal und deshalb auf derselben Ebene.

Test: `akademie-stockwerke.cjs`.

## 197 · Elementwechsel des Kryoschützen (29.12.2026, Autor 15:48: „alles der roadmap nach abarbeiten“, Rest aus 190)

- Der Kryoschütze führt neben seinen Frostkugeln eine zweite Sorte Runenkugeln (Blitz, Schatten oder Feuer) und beherrscht den Elementwechsel, wie im abgenommenen Entwurf: ohne eigenen Zug, zwei Runden Abklingzeit.
- Er wechselt sofort, wenn der Held dem geladenen Element widersteht. Er wechselt nie in ein Element, dem der Held widersteht, solange das geladene besser ist. Sonst wechselt er ab der zweiten Runde gelegentlich.
- Beide Sorten sind gezählte Munition. Der Wechsel erzeugt und verbraucht keine Kugel.

Selbst festgelegt (bitte prüfen): 3 bis 6 Kugeln der zweiten Sorte, 35 % Neigung zum Wechsel ohne Anlass.

Test: `npc-gegner-browser.cjs`.

## 198 · Die Lehren der Straße, Schritt 5: Der volle Topf (29.12.2026, Entwurf vom 26.12., Autor 15:48: „alles der roadmap nach abarbeiten“)

- **Das Spiel:** Der Held und drei Leute sitzen sechs Abende um Rikas Topf. Jeder hat am Abend 5 Kupfer und legt verdeckt 0 bis 5 hinein. Rika legt die Hälfte drauf, dann bekommen alle gleich viel. Geschafft ist es, wenn am Ende jeder der vier 35 Kupfer für eine Decke hat.
- **Einer knausert** von Anfang an. Die anderen geben ungefähr so viel, wie sie von den übrigen erwarten. Nach jedem Abend darf der Held eine Sache tun: jemanden die Hand öffnen lassen oder mit jemandem reden. Ein Wort an den Richtigen hilft, ein ungerechter Vorwurf kränkt.
- **Schwierigkeit:** Erst nachsehen, dann reden gelingt in jeder Runde, auch wenn der Held nur 3 Kupfer gibt. Stilles Geben gelingt nie, blindes Beschuldigen in etwa einer von drei Runden.
- **Gassenfrage** wie im Entwurf: Ole hat doppelt gearbeitet, die Neue lag krank. Danach dreht Rika eine Tatsache um. Keine Punkte, keine Musterlösung, ein eigener Satz im Kodex.
- **Belohnung:** einmalig Überzeugen +1 und ein echter Eintrag unter „Wissen“. Kein Aufruf der KI.
- Regeln und Texte `data/strasse/topf.js`, Spielteil `data/app/08v-lehren.js`. Der Rahmen dort trägt auch die vier Lehren, die noch fehlen. Gespeichert unter `S.gasse.lehren.topf`.

Selbst festgelegt (bitte prüfen): Ziel 35 statt des vollen Ertrags von 45 Kupfer; Überzeugen als Fertigkeit; Zeit 17 bis 23 Uhr nach „Das Brot der Witwe“; die acht Namen am Topf; die eigene Wendung zur Antwort „Wer mehr gearbeitet hat“. Der Topf ist gezeichnet und nur ein Platzhalter.

Quelle zum Wissen: Fischbacher, Gächter und Fehr 2001, dort etwa die Hälfte bedingt Gebende und ein Drittel Trittbrettfahrer.

Test: `topf.test.cjs`, `lehren-browser.cjs`.

## 199 · Die Lehren der Straße, Schritt 6: Man sieht sich wieder (29.12.2026, Entwurf vom 26.12., Autor 15:48: „alles der roadmap nach abarbeiten“)

- **Das Spiel:** Bei Ole packt der Held an jedem Markttag drei Kisten, je eine für Hafenkrähen, Eisenzähne und Nebelkinder. Beide Seiten packen verdeckt voll oder leer. Beide voll bringt 3 Vorräte, nur die eigene leer 5, beide leer 1, nur die fremde leer nichts.
- **Drei Arten**, in jeder Runde neu verteilt: Eine Bande macht nach, was der Held zuletzt tat. Eine vergisst einen Betrug lange nicht. Eine probiert, was sie sich erlauben kann, und lenkt nach einer Antwort ein. Einmal geht eine ehrliche Kiste wirklich kaputt; die Ausrede klingt immer gleich.
- **Das Ende ist offen:** sechs bis neun Markttage, niemand sagt vorher, wie viele.
- **Schwierigkeit:** Freundlich anfangen, antworten und verzeihen gelingt in jeder Runde. Immer volle und immer leere Kisten gelingen nie, blindes Raten in etwa einer von sechs Runden.
- **Gassenfrage** wie im Entwurf: „Die schwachen Krähen“.
- **Belohnung:** einmalig Wahrnehmung +1 und ein echter Eintrag unter „Wissen“. Kein Aufruf der KI.
- Regeln und Texte `data/strasse/tausch.js`, Spielteil in `data/app/08v-lehren.js`. Gespeichert unter `S.gasse.lehren.wieder`.

Selbst festgelegt (bitte prüfen): im Schnitt 7 Vorräte je Markttag als Ziel; Wahrnehmung als Fertigkeit; Zeit 8 bis 19 Uhr nach „Das Brot der Witwe“; die eigene Wendung zur Antwort „Wir holen uns, was wir brauchen“. Die Art der Bande gilt nur in diesem Spiel und sagt nichts über die Banden in der Geschichte. Die drei Bandenzeichen sind gezeichnet und nur Platzhalter.

Quelle zum Wissen: Robert Axelrods Computerturniere um 1980, Sieger „Tit for Tat“; bei Versehen schneiden großzügigere Programme besser ab.

Test: `tausch.test.cjs`, `lehren-browser.cjs`.

## 200 · Antworten zu Schmieden, Auftragsbriefen, Stadtschlüsseln und Kochendem Blut (29.12.2026, Autor 17:13: „1. Episch und legendäre Meistertücke nur mit spiel, jede Waffe muss einmal mit dem spiel geschmiedet werden 2. Ja 3. Ja 4. Ja“)

- **Waffen schmieden:** Würfeln bleibt als zweiter Weg. Jede Waffe muss zuerst einmal im Schmiedespiel gelungen sein, erst danach darf man sie auch würfeln. Epische und legendäre Meisterstücke gibt es nur im Spiel.
- **Auftragsbriefe:** Besiegte Söldner tragen manchmal einen Brief mit Auftraggeber, Ziel und Lohn. Der Spielleiter legt den Auftraggeber einmal fest, danach bleibt er. Nur eine Spur, keine Pflichtquest.
- **Stadtschlüssel:** Eine besiegte Wache hat selten einen Schlüssel für genau eine Tür oder Truhe der Stadt. Wer ihn vor Zeugen benutzt, dessen Fahndung steigt.
- **Kochendes Blut:** Magier erforschen es im Nexus aus Blutpakt und Funke, mit drei Aufgaben zu Wärme und Blutkreislauf.

Noch nicht gebaut. Reihenfolge: zuerst die drei fehlenden Lehren der Straße mit den Echos, dann diese Reste.

## 201 · Die Lehren der Straße, Schritt 7: Einer muss anfangen (29.12.2026, Entwurf vom 26.12., Autor 17:13: „dann die lehrn“)

- **Das Spiel:** Auf dem Lumpenmarkt bricht ein Mann zusammen, acht Leute stehen herum. Der Held spricht ihn an, prüft den Atem und gibt fünf Leuten je eine klare Aufgabe: Heilerin holen, Platz schaffen, beim Drehen helfen, etwas Warmes bringen, der Heilerin leuchten.
- Zu jeder Aufgabe passt genau eine Person. Drei sehen nur so aus. Hinsehen kostet nichts, jede Handlung einen von neun Augenblicken. In die Menge zu rufen kostet nur Zeit.
- Dem Mann geschieht nie etwas Schlimmes. Schafft es der Held nicht, übernimmt Mutter Ratte.
- Die Reihenfolge folgt der heutigen Ersten Hilfe: ansprechen, Hilfe holen, Atmung prüfen, Seitenlage, warm halten.
- **Belohnung:** Medizin +1, ein Eintrag unter „Wissen“, die Gassenfrage „Der Wächter in der Gasse“.

Selbst festgelegt (bitte prüfen): neun Augenblicke, Heilerin spätestens im fünften; Medizin als Fertigkeit; Zeit 8 bis 19 Uhr; die eigene Wendung zu „Ich gehe weiter“ und „Ich hole jemanden“.

Quellen zum Wissen: DGUV Information 204-036, gesund.bund.de (Erste Hilfe).

## 202 · Die Lehren der Straße, Schritt 8: Nach dem Streit (29.12.2026, wie 201)

- **Das Spiel:** An Meister Branns Amboss legt der Held vier von zwölf Satzstücken zusammen. Gebraucht werden die Tat, die eigene Schuld, der Blick auf den anderen und die Wiedergutmachung. Ein „aber“ gibt einen Riss, Ausflüchte bleiben kalt, große Worte verbrennen. Drei Schläge; was hält, bleibt liegen.
- Drei Fälle mit erfundenen Leuten, bei jedem neuen Versuch ein anderer.
- **Belohnung:** Auftreten +1, ein Eintrag unter „Wissen“, die Gassenfrage „Zu deinem Besten“.

Selbst festgelegt (bitte prüfen): Im Entwurf stand die Lehre bei den Geschicklichkeitsspielen. Hier zählt die Wortwahl, nicht die schnelle Hand; das Hämmern im Takt kommt mit dem Schmiedespiel. Dazu Auftreten als Fertigkeit, Zeit 10 bis 21 Uhr, alle Sätze.

Quelle zum Wissen: Lewicki, Polin und Lount 2016.

## 203 · Die Lehren der Straße, Schritt 9: Der letzte Schlag (29.12.2026, wie 201)

- **Das Spiel:** In Dargs Grube wehrt der Held Fäuste von links, rechts und oben ab, bei drei Gegnern nacheinander und jedes Mal schneller. Es zählen nur die Hände: Zwei Fäuste vor der Brust sind nur eine Pause, zwei offene Hände das Ende. Was gerufen wird, führt absichtlich in die Irre.
- Wer nach dem Ende noch zuschlägt, hat sich gerächt; Darg bricht sofort ab. Drei Fehler je Gegner sind zu viel.
- **Tempo „Ruhiger“** gibt 70 % mehr Zeit und zählt genauso. Schließt man das Fenster, hält der Kampf an.
- **Belohnung:** Akrobatik +1, ein Eintrag unter „Wissen“, die Gassenfrage „Er kommt wieder“.

Selbst festgelegt (bitte prüfen): 1,7 / 1,4 / 1,15 Sekunden je Schlag; Akrobatik als Fertigkeit; Zeit 18 bis 23:30 Uhr; die Namen der drei Gegner; die eigene Wendung zu „Ich sorge dafür, dass er nicht wiederkommt“. Die Hände sind gezeichnet und nur Platzhalter.

Quelle zum Wissen: § 32 StGB.

## 204 · Echos „Geteiltes Brot“ und „Notwehr“ (29.12.2026, Autor 12:27, Wirkung nach dem Entwurf vom 26.12.)

- **Geteiltes Brot:** kommt, sobald „Der volle Topf“, „Einer muss anfangen“ und „Nicht zwei fallen“ gemeistert sind. Heilt sich der Held im Kampf, heilt der am schwersten verletzte Verbündete die Hälfte mit. Es zählt, was der Held wirklich zurückbekommt.
- **Notwehr:** kommt, sobald „Das Brot der Witwe“, „Die gute Lüge“ und „Der letzte Schlag“ gemeistert sind. +20 % Schaden mit eigenen Angriffen und Zaubern gegen Gegner, die den Helden in diesem Kampf schon angegriffen haben, auch wenn sie verfehlten.
- Beide liegen nie in der Beute. Wer die Lehren schon hat, bekommt das Echo nach der nächsten abgeschlossenen Lehre.
- Das zweite Kapitel hat kein Echo (191).

Test für 201 bis 204: `helfen.test.cjs`, `streit.test.cjs`, `schlag.test.cjs`, `lehren-rest-browser.cjs`.

## 205 · Antworten zu Höhepunkt, Arena, Schmieden und Bossen (29.12.2026, Autor 17:35: „1. Ja 2. Schwierigkeit steigt mit jeder runde, runden müssen nicht sirekt hintereinander gespielt werden, es könnten auch runden gegen bestien sein 4. Natürlich nur der Beruf 5. Bosse machen wir beide“)

- **Wer für dich kommt:** ein Kampf im dritten Akt. Jede gemeisterte Lehre bringt einen Helfer, höchstens drei stehen gleichzeitig auf dem Feld.
- **Arena:** am Hafen, drei Ränge mit je drei Kämpfen, danach der Titelkampf. Niemand stirbt, verlieren kostet das Startgeld. Jede Runde ist schwerer als die vorige. Zwischen den Runden darf beliebig viel Zeit liegen. Manche Runden gehen gegen Bestien.
- **Waffen schmieden:** nur der Beruf Schmied.
- **Bosse:** Der Autor und Claude entwerfen sie gemeinsam.

- **Echo Kriegstitan** ist legendär, und alle Herkünfte dürfen in der Arena antreten (Autor 18:30: „Ja kriegstitan ist legendär und ja alle dürfen antreten“).

## 206 · Auftragsbriefe und Stadtschlüssel (29.12.2026, Autor 17:13: „2. Ja 3. Ja“)

- **Auftragsbrief:** Ein getöteter Söldner trägt manchmal einen Brief bei sich. Der Held liest ihn auf der Seite „Held“ unter „Welt“. Dabei legt der Spielleiter einmal fest, wer bezahlt hat und wofür; den Lohn nennt das Spiel. Danach ändert sich nichts mehr, und der Spielleiter bekommt die letzten drei gelesenen Briefe als feste Angabe.
- Der Auftraggeber ist eine Randfigur. Das Spiel weist Götter, den Schläfer und den Drahtzieher der Akademie ab. Meldet der Spielleiter zweimal nichts Brauchbares, bleibt nur ein verwischtes Siegel.
- Der Brief ist eine Spur: keine Quest, keine Pflicht, keine Frist.
- **Stadtschlüssel:** Eine getötete Wache trägt selten einen Schlüssel. Er passt zu genau einem der festen Schlösser der Stadt (155), zuerst im Bezirk des Kampfes. Er öffnet das mechanische Schloss leise und ohne Dietrich; ein magisches Siegel bleibt. Danach ist er verbraucht.
- Sieht eine anwesende Figur zu, steigt die Fahndung um 10. Begleiter zählen nicht als Zeugen.
- Wer flieht, aufgibt oder den Helden festnimmt, lässt nichts zurück. Beide Funde brauchen keinen Platz im Rucksack.
- Gespeichert unter `S.funde`; alte Spielstände laden unverändert. Spielteil `data/app/08w-beutefunde.js`. `admin_dev` kann beides zum Testen bekommen.

Selbst festgelegt (bitte prüfen): 20 % für den Brief, höchstens ein ungelesener, mindestens drei Tage Abstand; 12 % für den Schlüssel; nur Schlösser bis Rang III, also keine Bank und keine Münzprägerei; Lohn nach Stufe.

Test: `beutefunde-browser.cjs`.

## 207 · Kochendes Blut als Forschung (29.12.2026, Autor 17:13: „4. Ja“, Wirkung aus dem abgenommenen Entwurf NPC-027)

- **Fusion aus Blut und Feuer** (Blutpakt und Funke): 9 Mana, 2W8 + 4 Blutschaden, ein Feld langsamer, dazu 10 % Chance, dass der Gegner bis zum Ende seines nächsten Zuges keine besonderen Techniken einsetzt. Angriffe und Zauber bleiben ihm. Bosse sammeln in dieser Zeit keinen Kraftangriff.
- **Erlernen** wie die zehn bisherigen Fusionen: Akademie, Stufe 4, beide Elementkerne auf Stufe 5, Auftrag im Nexus, übliche Materialien und Kosten, Korruption wie bei jeder verbotenen Schule.
- **Drei Aufgaben:** was Blut zu den Zellen bringt (Aspektvervollständigung, Stufe II), Wärme und Temperatur (Wissenspfad, Stufe II), Ursache und Wirkung der Wärme (Kausalkette, Stufe III). Lehren: ARC-012, THE-006, VIT-009. Der Zauber bleibt erfunden und sagt nichts über den menschlichen Körper.
- **Technik:** Der abgeschlossene Katalog der 203 Forschungsprofile bleibt samt Zahlen und Nachweisen unverändert. Neue Profile stehen in `NEXUS_ADDED_PROFILES.json`; der Nexus zieht aus beiden (`nexus-playable-catalog.cjs`).
- Eigener Kampfeffekt und eigenes Bodenfeld wie bei jeder Fusion (128).

Selbst festgelegt (bitte prüfen): das Bodenfeld „Brodelndes Blut“ mit 1W6 für zwei Runden, der Drache fliegt damit im Kreuz; die Auswahl der drei Aufgaben; die Verlangsamung hält so lange wie bei anderen Zaubern.

Test: `kochendes-blut-browser.cjs`, `nexus-playable-catalog.test.cjs`, `native-study.contract.mjs` (Startwerte 0, 7, 23).

## 208 · Wer für dich kommt (29.12.2026, Autor 17:35: „1. Ja“, Entwurf in 178 und 205)

- **Wann:** im dritten Akt des Gossenkinds, in der Gosse, zwischen 20 und 4 Uhr. Der Kampf beginnt nur, wenn der Spieler „Schritte in der Gasse“ antippt und stehen bleibt. Er ist keine Pflicht.
- **Der Kampf:** drei Gruppen Plünderer hintereinander (3, 4 und 4, zuletzt mit ihrem Anführer). In der ersten Runde steht der Held allein.
- **Wer kommt:** Jede gemeisterte Lehre bringt genau einen Menschen. Höchstens drei stehen gleichzeitig auf dem Feld. Warten noch andere, macht nach drei Runden der Nächste Platz. Offene Lehren bringen niemanden. Ohne gemeisterte Lehre bleibt der Held allein.
- **Fips** holt die Helfer und kämpft nie. Ihm passiert nichts.
- **Niemand stirbt auf der Seite des Helden:** Ein Helfer mit 0 LP wird in einen Hauseingang gezogen. Unterliegt der Held, wacht er mit halben LP auf, verliert nichts und kann es an einem anderen Tag wieder versuchen.
- Nach dem Sieg ist die Szene erledigt. Der Spielleiter weiß, wer gekommen ist.

| Lehre | Es kommt | Beim Eintreffen |
| --- | --- | --- |
| Das Brot der Witwe | Mutter Ratte | nächster Gegner verlangsamt |
| Die gute Lüge | Rika Zwirn | alle Gegner eine Runde verängstigt |
| Man sieht sich wieder | Ole Kettenbrecher | Schild 8 + Stufe |
| Die Ratte im Nest | Zinken-Jost | Ziel drei Runden markiert |
| Nicht zwei fallen | Krähe Lin | 2W6 + halbe Stufe Schaden |
| Der volle Topf | Einer vom Topf | heilt 2W8 + halbe Stufe |
| Einer muss anfangen | Der Mann vom Karren | trifft bis zu drei Gegner |
| Nach dem Streit | Meister Brann | Schaden und eine Runde betäubt |
| Der letzte Schlag | Grubenwolf Darg | greift jede Runde zweimal an |

Selbst festgelegt (bitte prüfen): Plünderer als Gegner; alle Zahlen und die Wirkungen beim Eintreffen; wer zu welcher Lehre gehört; alle Texte; Ansehen in der Gosse +10 als einzige besondere Belohnung; Bilder der Helfer aus dem vorhandenen Bestand, wo es kein eigenes gibt.

Tests: `kommt.test.cjs`, `kommt-browser.cjs`.

## 209 · Die Arena am Hafen (29.12.2026, Autor 17:35 und 18:30, Entwurf in 205)

- **Aufbau:** drei Ränge (Sand, Eisen, Löwe) mit je drei Kämpfen, danach der Titelkampf. Alle Herkünfte dürfen antreten, der Held immer allein.
- **Zeit:** Zwischen den Kämpfen darf beliebig viel Zeit liegen. Die Arena ist von 10 bis 23 Uhr offen, jeder Kampf dauert eine Stunde.
- **Schwierigkeit:** Jeder Kampf ist schwerer als der vorige. Die Gegner wachsen mit der Stufe des Helden mit.
- **Bestien:** in jedem Rang ein Kampf (Wölfe, Bär, Spinnen).
- **Niemand stirbt.** Der Einsatz wird vorher bezahlt. Ein Sieg bringt ihn doppelt zurück, eine Niederlage kostet ihn, und der nächste Versuch ist am nächsten Tag möglich.
- **Titel:** Der Titan der Arena führt einen Zweihänder in einer Hand und in der anderen einen Schild. Wer ihn besiegt, ist Champion und bekommt das legendäre Echo Kriegstitan. Das Echo gibt es nur hier. Unter Stärke 18 ruht es (189).
- Der Titan steht auf einem Feld statt auf vier. Sonst versperren ihm auf dem kleinen Kampffeld oft Kisten den Weg.

| Rang | ab Stufe | Einsatz | Kämpfe |
| --- | --- | --- | --- |
| Sand | 1 | 2 Silber | Raufbold, zwei Wölfe, Speerkämpfer |
| Eisen | 5 | 5 Silber | Duellant, Bär, Söldner und Armbrustschütze |
| Löwe | 10 | 1 Gold | Berserker, drei Spinnen, Ritter mit Speerkämpfer und Bogenschütze |
| Titel | 15 | 2 Gold | Titan der Arena |

Selbst festgelegt (bitte prüfen): alle Werte der Tabelle, Öffnungszeiten, Erfahrung (15 je Kampf und Schritt), eine Niederlage am Tag, Namen und Texte, der Titan als Gegner des Titelkampfs.

Tests: `arena.test.cjs`, `arena-browser.cjs`. Die Reihenfolge der Schwierigkeit ist mit je 60 simulierten Kämpfen auf den Stufen 5, 10, 15 und 20 gemessen. Ab der Stufe, die der jeweilige Rang verlangt, steigt sie bis auf kleine Schwankungen an.

## 210 · Große Gegner finden den Weg (29.12.2026, Fehlerbehebung, keine neue Regel)

- Gegner auf vier Feldern (Bosse) kamen auf dem kleinen Kampffeld oft nicht zum Helden, weil Kisten, Fässer oder Wasser den Weg versperrten. In 80 Probekämpfen je Bezirk war das am Hafen 55-mal so, im Tempel 28-mal, im Hain 26-mal.
- Beim Aufbau des Kampffelds fallen jetzt so wenige Hindernisse wie möglich weg, zuerst Kisten und Fässer, dann Wasser. Reicht das nicht, bleibt der Kampf eben. Felder mit freiem Weg ändern sich nicht.
- Ein Gegner, dem vor tiefem Wasser die Bewegung ausgeht, bleibt stehen und geht im nächsten Zug weiter. Vorher lief er wieder zurück.

Test: `boss-weg-browser.cjs`.

## 213 · Update auf dem iPad (29.12.2026, Autor 20:39: „danach bitte das ipad update korrigieren und ein update irgendwie erzwingen?“)

- **Ursache:** Vor dem Neuladen fragt die Seite den neuen Hintergrunddienst nach seiner Version. WebKit weckt einen schlafenden Dienst für eine solche Nachricht nicht. Er antwortete nie, und nach 45 Sekunden blieb die alte Version. Außerdem verwarf eine einzige fehlgeschlagene Datei die ganze Installation.
- **Jetzt laden** weckt den Dienst und lädt nach der Frist trotzdem neu. Seiten, Skripte und Daten kommen immer zuerst aus dem Netz.
- **Von selbst:** Öffnet man das Spiel mit einer alten Version und hat auf dem Titelbild noch nichts berührt, lädt es die neue Version sofort, je Version einmal.
- **Erzwingen:** ein Knopf in der Leiste, wenn das Update nicht durchkommt, und immer unter „Held“, „Einstellungen“. Er meldet den Hintergrunddienst ab, leert den Vorrat der App und lädt alles neu. Vorher prüft er die Verbindung und speichert. Lässt sich das Speichern nicht bestätigen, fragt er ein zweites Mal. Spielstände und der Bildspeicher werden nie gelöscht.
- Unter „Einstellungen“ steht jetzt auch die Version und „Nach Update suchen“.
- Der Vorrat wird mit acht Dateien gleichzeitig und bis zu drei Versuchen je Datei geladen.

Tests: `pwa-force-browser.cjs`, dazu unverändert `pwa-update-browser.cjs` und `pwa-service-worker.cjs`.

## 212 · 18+-Erzähler ab der Altersbestätigung an (29.12.2026, Autor 20:54)

- Wer beim Erstellen des Helden den reifen Modus wählt und bestätigt, volljährig zu sein, hat den 18+-Erzähler sofort eingeschaltet. Dasselbe gilt für „Ich bin volljährig, einschalten“ im Menü „Held“.
- Der Hinweis, dass der Text auf dem Rechner einer freiwilligen Person der AI Horde entsteht, steht jetzt direkt bei der Bestätigung. Gesendet wird erst etwas, wenn eine Szene beginnt.
- **Optionen:** eigener Schlüssel, Erzählweise, Stilprobe, persönliche Grenzen. Verbindung, Wartezeit, Datenschutz und das Ausschalten stehen eingeklappt darunter.
- Wer nur „reif“ wählt und das Alter nicht bestätigt, kann nicht beginnen (wie bisher). Bestehende Helden behalten ihre Einstellung.
- Die Regeln für Minderjährige sind unverändert.

Tests: `fsk-einschalten-browser.cjs`, dazu unverändert `fsk-ai-horde.cjs`, `fsk-ai-horde-browser.cjs`, `fsk18-szenenmodell.cjs`.

## 214 · Funde aus dem Magier-Testlauf (29.12.2026, Fehlerbehebung, keine neue Regel)

Grundlage: 20 Züge als Novize im echten Spiel, vom Autor zur Behebung freigegeben.

- **Nach Kämpfen bleibt die Geschichte erhalten.** Bisher übernahm das Spiel nur Text und Optionen. Jetzt bleiben auch Ort, Anwesende, Erinnerung, feste Fakten und Notizen zu Figuren, dazu die Proben an den Optionen. Beute, Geld, Erfahrung, Lebenspunkte, Mana, Zeit, Ortswechsel, Aufträge und neue Kämpfe entscheidet dabei weiter nur das Spiel.
- **Der Rivale zählt.** Ein gewonnener oder verlorener Kampf gegen ihn steht sofort in der Bilanz. Meldet der Dungeonmaster dasselbe Ergebnis am selben Tag noch einmal, zählt es nicht doppelt.
- **Schlafen per Option:** „Ich lege mich schlafen“ lässt die Nacht vergehen, wenn der Schlafplatz passt. Nur eindeutige Sätze zählen, „Ich tue so, als ob ich schlafe“ nicht.
- **Zusagen:** „Ich nehme die Wette an“ und „Ich nehme die Herausforderung an“ gelten als Ja.
- **Zauber als Option** kosten dasselbe wie über „Zaubern“ und „Enthüllen“. Das gilt für Optionen ohne Probe.
- **Warten auf den Dungeonmaster:** Schließt sich vorher ein Fenster, holt es nicht mehr die alte Leseposition zurück.

Selbst festgelegt (bitte prüfen): Nach einem Kampf ändert sich eine Beziehung höchstens um 5. Aufgeben und bewusstlos werden zählen als Niederlage gegen den Rivalen, Flucht und Verhandeln zählen nicht.

Test: `kampfabschluss-geschichte-browser.cjs`.

## 215 · Normalgegner 029 bis 031 und Schallschaden (29.12.2026, Entwürfe #470, #471 und #485 von ChatGPT)

- **NPC-029 Priester der Zwölf** (vier Varianten, Kirchliches Einsatzkommando), **NPC-030 Alchemist** (vier Varianten, Infizierter, Fanatischer) und **NPC-031 Barde** (Minnesänger, Kriegstrommler, Klagensänger, Narr) sind auf einem Stand mit Arena, Höhepunkt und Kochendem Blut zusammengeführt.
- **Schall** ist die 13. Schadensart. Er geht an magischen Schilden vorbei, physische Resistenz wirkt, Rüstung fängt nichts ab. Das Stillefeld und die Nullzone dämpfen ihn. Benutzt wird er vom Barden und vom Zauber Sonic Boom.
- **Ätherische Hand** (Autor 30.12., 00:26: „die hand muss sich zum spieler bewegen bevor sie klauen kann“): Sie erscheint neben Dieb oder Barde und tut in dieser Runde nichts. Danach schwebt sie sichtbar zum Helden, erst dann kann sie greifen. Der Held kann sie vorher zerstören (15 LP) oder ausweichen. Der Dieb selbst stiehlt nur, wenn er neben dem Helden steht.
- **Fanatischer Bombenmeister** bleibt wie entworfen (Autor 19:51: „Nein so lassen, seine mechanikist gut das man ihr ausweichen kann da es ein bomberman pattern mit ankündigung ist“).
- Beim Zusammenführen ergänzt: Wer im Kampf „Wer für dich kommt“ unterliegt, bekommt von Dieben Gestohlenes zurück, denn dort verliert der Held nichts. Ein Gegner mit dem Element Schall ohne eigenes Bild bekommt das allgemeine Gegnerbild.

Auslegungen von ChatGPT, bitte prüfen: `integration/npc-encounter/group-d|e|f/CLAUDE_START.md`, vor allem Spott (−2 auf Angriff für einen Zug), die Ätherische Hand für Diebe und Gossenkinder und die Instrumente als Beute (Wert 15).

Tests: `npc-familien`, `npc-alchemist`, `npc-fanatisch`, `npc-infiziert`, `npc-schall`, `npc-barde`, `npc-barde-synergie`, `npc-gegner-browser`.

## 217 · Stadtkarte: eigener Standort und Ziel für den DM (30.12.2026, Autor: „fehlt noch ein tracker wo man selbst ist und der übergabe an den dm für eine szenenbeschreibung“)

- **Standort:** Eine rote Nadel zeigt, wo der Held ist: im Raum auf dem Plan des Hauses, sonst am Ort auf der Stadtkarte oder unter der Stadt, sonst am Stadtteil. Der runde Knopf unten rechts führt dorthin, die Zeile unter der Karte nennt den Ort. Grundlage ist allein der Ort der laufenden Szene (`S.scene.ort`); im Spielstand kommt nichts dazu.
- **Nichts wird verraten:** Die Nadel steht nur an Orten, die schon auf der Karte sind. Nennt der DM einen unbekannten Ort, bleibt sie beim Stadtteil.
- **Ziel antippen:** Jeder bekannte Ort hat „Hingehen“ (bei Hinweisen „Hinweis nachgehen“), auch im selben Stadtteil (5 bis 20 Minuten nach Entfernung). Am eigenen Standort steht „Umsehen“. Gesperrte Orte haben keinen Knopf, im Kampf gibt es keinen, im Gespräch kein „Umsehen“.
- **Übergabe an den DM:** Er bekommt Ort, Art, Gebäude, Stadtteil, bekannte Nachbarn und den Stand des Bürgerkriegs und beschreibt zuerst die Szene. Die Karte öffnet keine Türen: Wachen, Szenenregeln und Geheimnisse gelten weiter. In jeder anderen Runde bekommt er eine Zeile mit dem Standort.
- Legt der DM nach der Reise keine Szene an, gilt der gewählte Ort. Ein bloßer Hinweis wird erst zum besuchten Ort, wenn der DM die Ankunft bestätigt.

Tests: `karte-standort`, `karte-erkundung-admin-browser`.

## 218 · Niedrigere Startwerte, Attributpunkt alle 5 Stufen (30.12.2026, Autor 07:00: „alles niedriger ansetzen und alle 5 level nen attributspunkt verteilen“, 07:16: „Ja“)

- **Startwerte:** Jede Herkunft ist passend vorbelegt, Hauptwert 15 nach dem Bonus. 16 statt 27 Punkte, vor dem Bonus höchstens 13 statt 15. Eigene Änderungen bleiben beim Wechsel der Herkunft erhalten, „Empfohlene Werte“ stellt den Vorschlag wieder her.
- **Stufenaufstieg:** ein Attributpunkt auf Stufe 5, 10, 15 und so weiter. Talentpunkte gibt es getrennt, weiter alle 2 Stufen. Bisher zahlte derselbe Punkt beides.
- **Bestehende Helden** behalten ihre Werte. Ihre offenen Punkte gelten weiter wahlweise für Attribut oder Talent.
- **Unverändert:** +1 auf den Zauberwert durch die Subklasse sowie die Boni aus Berufen und Bindungen.

Simulierte Siege in Prozent (1.000 Kämpfe je Feld, gleiche Stufe, einfache Ausrüstung passend zur Stufe, Hauptwert gesteigert, ohne Talente, Echos, Tränke und Begleiter). Vorher heißt: 27 Punkte gut verteilt, alle Punkte im Hauptwert.

| Stufe | Gossenkind Elite | Boss | Knappe Elite | Boss | Magier Elite | Boss |
|---|---|---|---|---|---|---|
| 1 | 91 → 81 | 29 → 11 | 87 → 76 | 38 → 22 | 93 → 90 | 63 → 54 |
| 5 | 99 → 96 | 44 → 19 | 100 → 98 | 79 → 55 | 98 → 96 | 78 → 59 |
| 10 | 100 → 90 | 76 → 17 | 99 → 93 | 89 → 40 | 98 → 89 | 66 → 42 |
| 15 | 99 → 91 | 84 → 30 | 100 → 96 | 88 → 41 | 98 → 89 | 72 → 34 |
| 20 | 100 → 96 | 98 → 61 | 100 → 100 | 100 → 91 | 99 → 98 | 97 → 79 |

Gegen einen oder zwei normale Gegner bleiben alle über 90 %.

Test: `startwerte-browser.cjs`.

## 221 · Restpunkte aus dem Magier-Testlauf (30.12.2026, vom Autor um 11:14 beauftragt)

- **Verabredete Duelle** aus der Geschichte, etwa gegen Cassian, laufen nach Regeln: Niemand stirbt, es gibt weder Geld noch Beute noch Material. Der Ausgang zählt in der Rivalenbilanz. Erfahrung wie im Übungsduell (20 oder 8), einmal am Tag. Überfälle, Bosse, Fremde und Kämpfe auf Leben und Tod bleiben echte Kämpfe.
- **Aufgeben in einem Duell** kostet kein Geld mehr, auch in Übungs- und Turnierduellen.
- **Mitschüler** zeigen im Kampf und in der Geschichte ein menschliches Gesicht aus den vorhandenen Magierbildern statt eines Elementwesens, bis eigene Bilder da sind. Nachtrag 30.12.2026: Alle 15 und Cassian Vorel haben jetzt eigene Porträts (Bilder vom Autor, 4 Blätter zu je 4); das Magierbild bleibt nur Ersatz.
- **Runentest:** Der Saal der Kräfte stellt nur noch Mechanik- und Lichträtsel (P009, P010, P012, P015, P016, P057, P059, P062). Beim Siegel des Prüfers wird immer eine Runenfolge oder Resonanzkette gelegt (P017, P020), ohne Zahnräder.
- **Zauber in Optionen mit Probe** kosten jetzt dasselbe wie sonst. Bezahlt wird vor dem Wurf, auch wenn er misslingt. Reicht das Mana nicht, passiert nichts.

Selbst festgelegt (bitte prüfen): ob ein Kampf als Duell gilt, entscheiden Wörter wie „Duell“ oder „Zweikampf“ in der Handlung, ein Ort wie der Duellsaal oder der Duellbeginn im Erzähltext; dazu muss es genau ein bekannter Gegner sein. In einem Duell zählen Aufgeben und Flucht als Niederlage.

Test: `magier-restpunkte-browser.cjs`.

## 228 · Funde aus 50 Zügen als Magier, mehr EP, Akt 2 ohne Stufengrenze (30.12.2026, vom Autor um 14:56 und 14:57 beauftragt)

- **Akt 2** beginnt für alle drei Herkünfte, sobald Akt 1 abgeschlossen ist. Akt 3 bleibt ab Stufe 15. Nebengeschichten und Ereignisse richten sich nach demselben Akt, vorher hingen sie allein an Stufe 8 und 15. Die alte Merkzeile „beginnt, sobald der Held Stufe 8 erreicht hat“ verschwindet aus Spielständen.
- **EP zählen jetzt als Anteil der laufenden Stufe**, die alten festen Werte bleiben die Untergrenze:

| Wofür | Anteil | Stufe 2 | Stufe 5 | Stufe 10 |
|---|---|---|---|---|
| normaler Gegner (Elite vierfach, Boss siebenfach, siehe 249) | 5 % | 52 (vorher 25) | 272 (40) | 946 (65) |
| gewonnenes Duell, Übungs- und Arenakampf | 3 % | 31 (20) | 163 (20) | 568 (20) |
| Auftrag der Geschichte erfüllt | 12 % | 125 (0) | 652 (0) | 2.271 (0) |
| Auftrag vom Aushang | 10 % | 105 (40) | 544 (70) | 1.893 (120) |
| Ereignis abgeschlossen, zusätzlich zur alten Belohnung | 20 % | 209 | 1.087 | 3.786 |
| Nebengeschichte, bestes Ende (andere im alten Verhältnis) | 25 % | 261 | 1.359 | 4.732 |
| Wendepunkt der Hauptgeschichte | 10 % | 105 (50) | 544 (80) | 1.893 (130) |
| Turniersieg | 15 % | 157 (150) | 815 (150) | 2.839 (150) |

- **Schlafen:** „Ich gehe zum Schlafsaal und lege mich schlafen“ gilt vom ganzen eigenen Bezirk aus; der Held wacht dort auf. Aus anderen Bezirken gilt es, wenn er sein Zuhause oder den Bezirk nennt („zurück ins Arkanum“); der Heimweg kostet die übliche Reisezeit. Der eigene Schlafsaal ist immer ein Schlafplatz, auch ohne Meldung des Erzählers. Nicht aus einer Zelle, nicht im Saal eines anderen Hauses.
- **Gesicht zur Rede:** Es zählt, wer laut Text spricht („…“, sagt Vela), auch bei „er“ und „sie“. Spricht jemand Unbekanntes oder der Held, bleibt der Absatz ohne Gesicht. „Ein Funke“ oder der Zauber Funke meinen nicht mehr Joran Funke.
- **Erste Begegnung:** Notiz und Erinnerung bleiben auch bei Figuren erhalten, die in dieser Antwort erst dazukommen. Früheres Wissen bekommen weiterhin nur Anwesende.
- **Gekauftes** liegt gleich im Rucksack. Ohne Platz sagt das Spiel, dass es auf dem Boden liegt.
- **Tiere** (Ratten, Wölfe, Spinnen …) tragen kein Geld und als normale Gegner keine Ausrüstung. Material und EP bleiben.
- **Kampf bei Aufträgen:** Wer Schutz, Jagd oder ein Kopfgeld vom Aushang angenommen hat und am Ort ist, kann dort angegriffen werden, höchstens zweimal je Auftrag. Verhindert das Spiel sonst einen Kampf ohne Anlass, bietet es „Ich greife an“, „Ich weiche zurück“ und „Ich rede mit ihnen“ an, statt ohne Auswahl stehen zu bleiben.
- **Aushang:** Bezirke stehen richtig im Satz („in der Tiefe“, „zum Hafen“).
- **Talente** zeigen ihre Wirkung. Ein Tipp öffnet ein Fenster, erst „Lernen“ kostet den Punkt.

Selbst festgelegt (bitte prüfen): alle Anteile. Gegner zählen höchstens zwei Stufen über dem Helden. Wer in die Flucht geschlagen wird, zählt halb (vorher gar nicht). Ohne zusätzliche EP: gescheiterte, verpasste, abgelehnte oder geflohene Ereignisse und Aufträge, die in derselben Antwort entstehen und enden.

Test: `magier-lauf-browser.cjs`.

## 237 · Akt 3 ab Stufe 10, Bonus je Etappe (30.12.2026, Autor 18:58: „Vll auf 10 setzen, kleiner Boni für einen meilenstein in der Quest“)

- **Akt 3** beginnt für alle drei Herkünfte ab Stufe 10 statt 15. Nebengeschichten und Ereignisse folgen derselben Grenze.
- **Etappen:** Jede geschaffte Stufe einer Nebengeschichte und jeder Fortschritt in einem Auftrag geben 2 % der laufenden Stufe (Stufe 2: 21 EP, Stufe 5: 109, Stufe 10: 379).

Selbst festgelegt (bitte prüfen): 2 %; bei Aufträgen höchstens einmal am Tag je Auftrag, nicht beim Annehmen und nicht zusätzlich beim Abschluss. Der spätere Bogen „Das Portal unter Valcrest“ bleibt bei Stufe 15 und 18.

Test: `magier-lauf-browser.cjs`.

## 220 · Stadtkarte: Fenster zum Ort als Popup (30.12.2026, Autor 10:41: „an der stelle als popup aber immer voll sichtbar im display“)

- Das Fenster mit „Hingehen“, „Umsehen“ und „Zum Stadtteil“ liegt nicht mehr unter der Karte, sondern mit einer kleinen Spitze direkt am angetippten Ort: darüber, sonst darunter.
- Es bleibt immer ganz im Bild, zwischen Kopfleiste und unterer Leiste. Beim Schieben, Zoomen und Scrollen wandert es mit; reicht die Höhe nicht (Handy quer), wird es breiter. Räume stehen in einer Zeile zum seitlichen Wischen.
- Es schließt mit dem Kreuz, einem Tipp auf eine freie Stelle der Karte oder Escape.
- Unter der Stadt öffnet sich das Fenster der Tiefe beim Wechsel auf die Ebene; ein weiterer Tipp auf denselben Ebenenknopf schließt und öffnet es.

Test: `karte-erkundung-admin-browser` (320 × 568, Handy hoch und quer, iPad quer, drei Scrollstellungen).

## 222 · Dämonenbeschwörer (NPC-032) und die Bilder für NPC-032 bis 080 (30.12.2026, Autor 13:52: „Hier chattys liste“, 14:38: „Bilder für alle“)

- **Dämonenbeschwörer** mit Impmeister, Höllenbinder, Paktopferer und Portalknecht, Regeln in `integration/npc-encounter/group-g/CLAUDE_START.md`. Kern: Der Bannkreis ist einen Zug lang sichtbar und lässt sich brechen, der Dämon hängt an seinem Beschwörer und fällt nach dessen Tod eine Runde lang über den Nächsten her.
- **392 Porträts** des Autors liegen zugeschnitten bereit. Zu sehen sind sie erst, wenn die Familie gebaut ist.
- **Hinweis für den Spielleiter:** Gibt es in einem Bezirk mehr als acht Gegnerarten, nennt das Spiel jeden Tag einen anderen Ausschnitt. Vorher kamen die hinteren nie an die Reihe.
- **Weihwasser** trifft gerufene Dämonen am Merkmal statt am Namen. Ein Mensch, der nur „Dämon“ im Namen trägt, wird davon bloß nass.

Selbst festgelegt (bitte prüfen): alle Werte der drei Dämonen, ihre 25 % Anfälligkeit für Licht, ab Stufe 4, das Tor hält drei Runden, Betäubung, Einfrieren, Stille und Nullzone brechen das Ritual.

Tests: `npc-gruppe-g.cjs`, `npc-gegner-browser.cjs`.

## 223 · Kultist, Hextech-Psycho, Mönch, Nonne und Feldscher (NPC-033 bis 037, 30.12.2026, Autor 14:52: „Ja“)

Die Kernideen sind vom Autor freigegeben, die Regeln stehen in `integration/npc-encounter/group-g/CLAUDE_START.md`. Jeder der fünf zeigt an, was er vorhat, und lässt sich durch einen gezielten Treffer oder durch Abstand stören.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; Gesang +2 Schaden und drei Runden Pause nach dem Bruch; Entladung 3W6 und Verlust eines Viertels der LP; Steinhaltung 40 %; Gebete zu 3 Mana; ein Verwundeter hält beim Feldscher still. Die Nonne zählt in Gruppen einfach, damit sie mit einem Gefährten auftritt. Mitläufer der neuen Familien zeigen ein Bild ihrer Familie.

Gemessen mit 150 Kämpfen je Paarung auf Stufe 5 und 10 und einem einfachen Helden: einzeln 86 bis 100 % Siege, im Paar 81 bis 100 %. Zum Vergleich: zwei Schläger 87 und 100 %.

Tests: `npc-gruppe-g.cjs`, `npc-gegner-browser.cjs`.

## 224 · Geistermedium, Zeitwirker, Gravitationswirker, Schmuggler und Matrose (NPC-038, 040 bis 043, 30.12.2026, Autor 15:38: „Ja“)

Die Kernideen sind vom Autor freigegeben, die Regeln stehen in `integration/npc-encounter/group-g/CLAUDE_START.md` und `group-h/CLAUDE_START.md`. Der Traumweber (039) ist zurückgestellt.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; Geist +2 Schaden, Licht vertreibt ihn für drei Runden; Zeitschlag 3W6 ohne Wurf; Aufprall 2W6; welche Ware ein Schmuggler trägt und dass man sie nach dem Sieg sicher bekommt.

Nebenbei behoben: Sind alle Gegner geflohen, steht in der Geschichte nicht mehr „Sieg über die Gegner“, sondern „Alle Gegner sind entkommen“. Auch der Dungeonmaster erfährt es so.

Gemessen mit 150 Kämpfen je Paarung und einem einfachen Helden: einzeln 93 bis 100 % Siege. Das Medium zählt in Gruppen wie andere Zauberkundige doppelt, damit es nicht neben zu starken Wirten auftritt.

Tests: `npc-gruppe-g.cjs`, `npc-gruppe-h.cjs`, `npc-gegner-browser.cjs`.

## 225 · Leibwächter, Plünderer, Kopfgeldjäger, Geldeintreiber und Spion (NPC-044 bis 048, 30.12.2026, Autor 16:31: „Ja“)

Die Kernideen sind vom Autor freigegeben, die Regeln stehen in `integration/npc-encounter/group-h/CLAUDE_START.md`.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; der Leibwächter fängt einen Treffer je Runde ab; Steckbrief +1W6; Forderung 15 % des Geldes, höchstens 60 Kupfer je Stufe; der Alarm gilt drei Tage im selben Bezirk und bringt genau einen Gegner dazu.

Zuordnung von Namen: Passen mehrere Varianten, zählt der längste Name. Alle bisherigen Zuordnungen bleiben gleich.

Tests: `npc-gruppe-h.cjs`, `npc-gegner-browser.cjs`.

## 226 · Grubenkämpfer, Tierbändiger, Brandstifter, Hextech-Ingenieur und Sappeur (NPC-049 bis 053, 30.12.2026, Autor 17:12: „Ja …“)

Die Kernideen sind vom Autor freigegeben, die Regeln und alle zwanzig Varianten stehen in `integration/npc-encounter/group-h/CLAUDE_START.md` und `group-i/CLAUDE_START.md`.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; Werte der vier Tiere und drei Geräte; Öl brennt mit 2W6 und danach eine Runde weiter; Minen 3W6, Pulverfässchen 4W6; höchstens drei Minen, vier Barrikaden und zwei Geräte je Kampf.

Barrikaden der Gegner werden nicht mit dem Ort gespeichert.

Tests: `npc-gruppe-h.cjs`, `npc-gruppe-i.cjs`, `npc-gegner-browser.cjs`.

## 227 · Kommandant, Bannerträger, Kerkermeister, Kampfkoch und Schmied (NPC-054 bis 058, 30.12.2026, Autor 17:12: „Ja …“)

Die Kernideen sind vom Autor freigegeben, die Regeln und alle zwanzig Varianten stehen in `integration/npc-encounter/group-i/CLAUDE_START.md`.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; ein Befehl kommt höchstens alle vier Runden; Banner haben 8 + Stufe LP und wirken zwei Felder weit; das Essen heilt bis zu drei Verwundete; der herbeigerufene Soldat hat 60 % der üblichen LP und gibt weder Erfahrung noch Beute.

Tests: `npc-gruppe-i.cjs`, `npc-gegner-browser.cjs`.

## 229 · Rebell bis Meervolk (NPC-059 bis 068, 30.12.2026, Autor 17:55: „Ja“)

Die Kernideen sind vom Autor freigegeben, die Regeln und alle vierzig Varianten stehen in `integration/npc-encounter/group-i/CLAUDE_START.md` und `group-j/CLAUDE_START.md`.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; Vampire gelten als untot; Verstoß gegen ein Verbot 1W8 + halbe Stufe Licht-Schaden; Ansturm 2W6, mit Lanze 3W6; Schlag des Ogers 3W6; die Flut bleibt vier Runden. Der Barrikadenläufer erscheint nur mit dem Männerbild, weil die Frau auf dem anderen Bild sehr jung wirkt.

Tests: `npc-gruppe-j.cjs`, `npc-gegner-browser.cjs`.

## 231 · Gestaltwechsler bis Schleim (NPC-069 bis 080 ohne 071, 30.12.2026, Autor 18:29: „Ja“)

Die Kernideen sind vom Autor freigegeben, die Regeln und alle vierundvierzig Varianten stehen in `integration/npc-encounter/group-k/CLAUDE_START.md`. Untote und Konstrukte des Spielleiters bekommen damit erstmals eigene Profile; ein „Untoter Ritter“ bleibt wie bisher.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; die Preise des Pakts; Knochenhaufen 20 %, Wiederkehr 50 und 60 %; Geister nehmen körperlos ein Viertel Waffenschaden; Schleime teilen sich höchstens zweimal. Gerufene Brocken geben weder Erfahrung noch Beute, Ratten und Spinnlinge je 1 EP (siehe 253).

Tests: `npc-gruppe-k.cjs`, `npc-gegner-browser.cjs`.

## 232 · Traumweber und Leerenwesen (NPC-039 und 071, 30.12.2026, Autor 19:31: „Ja“)

Damit sind alle Normalgegner der Liste gebaut. Kernideen vom Autor freigegeben, Regeln und Varianten in `integration/npc-encounter/group-k/CLAUDE_START.md`. Die Texte beschreiben nur, was man sieht; ein Test hält Hinweise auf das Geheimnis fern. Die Leerenwesen stehen nicht in den Ortshinweisen des Spielleiters.

Selbst festgelegt (bitte prüfen): alle Grundwerte und Anteile; Schlaf kostet einen Zug; höchstens zwei Risse, +2 Schaden je Riss, 1W6 beim Schließen; Zauber misslingen beim Flüsterer zu 25 %.

Tests: `npc-gruppe-k.cjs`, `npc-gegner-browser.cjs`.

## 235 · Quest-Gegenstände und Siegelsteine (30.12.2026, Autor 21:20: „der dm muss wissen was erlaubt ist … Questitems … eigenen untertab … nicht mehr verschwinden. Um die stadt zu verlassen braucht man Siegelsteine die den Ort und den Transport vorschreiben. Nur der Leiter des Arkanums und der König können diese ausstellen“)

- **Quest-Gegenstände** haben im Rucksack einen eigenen Untertab wie die Kleidung. Sie brauchen keinen Platz, gehen nie verloren und lassen sich nicht wegwerfen. Abgegebene bleiben sichtbar.
- **Siegelsteine** sind Quest-Gegenstände und schreiben Ziel und Transport vor. Ohne passenden Stein verlässt niemand die Stadt.
- **Ausstellen** können sie nur Rektorin Maelis Sternwart im Arkanum und König Theoderan III. auf dem Kronhügel, persönlich. Das prüft das Spiel, nicht nur der Dungeonmaster.
- **Der Dungeonmaster** erfährt in jedem Zug, was der Held besitzt, wohin er reisen darf und wer Steine ausstellt.
- **Unterwegs** gibt es weder Händler noch Unterricht, Aushang oder Duellsaal. Oben steht das Reiseziel, dazu ein Knopf „Heimreise“.
- Die Wendepunkte „Seereise“ und „Niewinter“ zählen nur noch auf der Reise. Fehlt der Stein, schickt die Geschichte den Helden zuerst zur Rektorin.

Selbst festgelegt (bitte prüfen): Transporte Schiff, Kutsche, Pferd, Luftschiff und Portal mit 8, 8, 6, 4 und 0 Stunden je Weg (Portal erst im zweiten Band, siehe 253); Rückkehr am Hafen, im Steinbezirk, auf dem Kronhügel, im Messingviertel oder im Arkanum. Ein Stein gilt für eine Reise hin und zurück und bleibt danach als Andenken.

Test: `siegelsteine-browser.cjs`.

## 236 · Boss Der Blob mit drei Phasen und Erlösung (30.12.2026, Autor 21:40: „JA, super“)

Entwurf vom Autor freigegeben: Der Fresser, Das Gewimmel, Der alte Wim, dazu das zweite Ende, in dem der Held Wim beim Namen ruft und ihn als Mensch sterben lässt. Belohnung wie beim Sieg. Regeln und Messwerte in `integration/npc-encounter/bosse/BLOB.md`.

Selbst festgelegt (bitte prüfen): alle Zahlen, die Probe zum Rufen (Weisheit oder Charisma, je Versuch leichter) und die Texte zur Erlösung.

Tests: `boss-blob.cjs`, `npc-gegner-browser.cjs`.

## 239 · Bosse, Paket 1: sieben Bosse mit drei Abschnitten (30.12.2026, Autor 22:35: „1 bis 4 ja“)

Eisenbart, Kurbelkopf, Gorrak, Stille Klinge, Rattenkönig, Oberhaupt des Verschwörerhauses und Kern der Anlage nach dem freigegebenen Entwurf. Neue Ausgänge: Eisenbart wird festgenommen, Kesh erinnert sich, der Rattenkönig verhandelt, das Oberhaupt ergibt sich, der Kern wird stabilisiert. Kampfwerte für den Kern gelten nur für diesen Kampf. Herkunft des Blobs nach der Idee des Autors (22:15): Wim und ein altes Schleimwesen der Kanäle sind verschmolzen. Regeln und Messwerte in `integration/npc-encounter/bosse/PAKET-1.md`.

Selbst festgelegt (bitte prüfen): alle Zahlen und Kampftexte; Gefolge hat die halbe Stufe, trifft halb so hart und flieht ohne Anführer; Auszahlen der Söldner 120 Kupfer je Stufe; gelungene Schalter kosten Mech und Kern einen Zug; Platzhalterbilder.

Tests: `boss-paket-eins.cjs`, `boss-paket-finale.cjs`, `npc-gegner-browser.cjs`.

## 240 · Reisezeiten und verfallende Nebengeschichten bleiben (30.12.2026, Autor 23:50: „Alles gut so“)

Antwort auf zwei Rückfragen zu Entscheidung 235: Die Reisezeiten mit Siegelstein bleiben wie gebaut. Nicht begonnene Nebengeschichten verfallen weiter beim Aktwechsel.

## 241 · Bosse überspringen keine Phase, Spaltung kostet Mana (31.12.2026, Autor 00:10: „Beide fragen mit ja beantworten“)

- **Bosse:** Ein Treffer reicht höchstens knapp unter die nächste Phasengrenze. Dann hält der Boss bis zum Ende der Runde stand, und jede Grenze zählt nur einmal. Gewöhnliche Bosse halten bei der Hälfte (Raserei), der Blob bei 65 und 30 %. Bosse mit eigenen Abschnitten bringen ihre Grenzen über `teile` mit.
- **Rune Spaltung** kostet 1 Mana. Der Text nennt jetzt, dass gegen einen einzelnen Gegner nur zwei Geschosse treffen.

Gemessen mit einem Magier (Funke als Strahl, Spaltung, Verstärkung +2, je 30 Kämpfe): Der Blob hält auf Stufe 5, 7 und 10 jetzt 4 bis 5 statt 2 bis 3 Runden und zeigt immer alle drei Phasen. Der Magier gewinnt weiter 97 bis 100 %.

Selbst festgelegt (bitte prüfen): 1 Mana (wie die Rune Weite) und der Halt bis zum Ende der Runde.

Tests: `boss-blob.cjs`.

## 242 · Bosse, Paket 2: neun Bosse mit gewählten Mechaniken (30.12.2026, Autor 23:04, 23:09 und 23:48)

Auswahl des Autors: Baronin Ball, Spiegel und Sarg (öffnen erlöst: „ja“); Vollendeter Körperteile und Takt; Rattenfänger Melodien und Tamberlin; Reiter Ross und Name; Nachtfürst Versuchung und Morgengrauen; Wächter Nischen, toter Winkel und Losung; General Befehle und Loyalität. Beim Wurzelkönig (Anker, Holzfäller, Frieden) und beim Glockenzehrer (Stille, Resonanz) hat er die Wahl freigestellt: „wie du meinst“. Regeln und Messwerte in `integration/npc-encounter/bosse/PAKET-2.md`.

Selbst festgelegt (bitte prüfen): alle Zahlen und Kampftexte; Kampfwerte für den Wächter von Niewinter gelten nur für diesen Kampf; Wurzelkönig in der Hainmauer; Platzhalterbilder.

Tests: `boss-paket-zwei.cjs`, `npc-gegner-browser.cjs`.

## 243 · Zwei feste Echos je Boss (31.12.2026, Autor 06:41: „Sind den bossen mindesten 2 echos zugeordnet“, 07:01 zum Vorschlag: „Ok“)

| Boss | Echo 1 (18 %) | Echo 2 (7 %) |
|---|---|---|
| Der Blob | Regeneration | Lebenskraft |
| Eisenbart | Donnerklaue | Klingentanz (Legende) |
| Kurbelkopf | Panzerhaut | Donnerbüchse (Legende) |
| Gorrak | Kriegsschrei | Wuchttanz (Legende) |
| Stille Klinge | Schattenschritt | Schattenklinge (Legende) |
| Rattenkönig | Giftzahn | Seuchenatem |
| Oberhaupt | Eisenwille | Gabe: Einschüchtern |
| Kern der Anlage | Manafluss | Arkansturm (Legende) |

Paket 2 (Nr. 242), Autor 07:54 zum Vorschlag: „Ja“

| Boss | Echo 1 (18 %) | Echo 2 (7 %) |
|---|---|---|
| Baronin Nachtweih | Vampirhauch | Blutwacht (Legende) |
| Der Vollendete | Standhaftigkeit | Erdbrecher (Legende) |
| Rattenfänger | Gabe: Auftreten | Seuchenfürst (Legende) |
| Kopfloser Reiter | Mut der Verzweiflung | Todesbote (Legende) |
| Nachtfürst | Blutdurst | Blutsturm (Legende) |
| Wächter von Niewinter | Steinhaut | Schildmeister (Legende) |
| General der Verschwörer | Wachsamkeit | Kriegsgeist (Legende) |
| Wurzelkönig | Dornenhaut | Naturhirte (Legende) |
| Glockenzehrer | Seelenhunger | Leerenseher (Legende) |

Paket 3 (Nr. 244), Autor 09:04 zum Vorschlag: „Die A's so umsetzen“

| Boss | Echo 1 (18 %) | Echo 2 (7 %) |
|---|---|---|
| Naevyra | Gabe: Täuschung | Peitschentanz (Legende) |
| Paradoxritter | Arkanklaue | Duellkunst (Legende) |
| Gefäß des Dreizehnten | Leerenherz | Leerensturm (Legende) |

Zusammen 25 % je Sieg, höchstens eines. Was der Held schon kennt, scheidet aus; dann gehen die vollen 25 % an das andere (selbst festgelegt, bitte prüfen). Gewöhnliche Bosse behalten ihr zufälliges Echo mit 12 %.

Test: `boss-paket-finale.cjs`.

## 244 · Bosse, Paket 3: Naevyra, Paradoxritter, Gefäß des Dreizehnten (31.12.2026, Autor 07:23)
„Naevyra aund b; paradox ritter alle; 13. Alle 3“: Naevyra echte Gefühle und goldene Ketten; Paradoxritter drei Schatten, Echo und Zuordnung ohne Kampf; Gefäß Risse, der Mensch darin und die Hilfe aus der eigenen Geschichte. Regeln und Messwerte in `integration/npc-encounter/bosse/PAKET-3.md`.

Selbst festgelegt (bitte prüfen): alle Zahlen und Kampftexte; Freunde ab Beziehung 40; wer in früheren Bosskämpfen gerettet wurde, hilft im Endkampf; Platzhalterbilder.

Tests: `boss-paket-drei.cjs`, `npc-gegner-browser.cjs`.

## 245 · Sonderausgabe am Spieltisch im Hafen (31.12.2026, Autor 07:53: „Ja die sonderausgabe die den samtschleier aufdeckt und einen +1 boni auf gassenwissen gibt“)

- **Spieltisch:** nachts (18 bis 4 Uhr) in der Taverne zum Ertrunkenen König (HAF-035), unabhängig von der Goldenen Ratte. „Der Ertrunkene König“: Würfel lassen das Wasser steigen, die Krone liegt bei 15, die Bank hält ab 12, Gleichstand gehört der Bank. Wer klug hält, gewinnt gut 44 von 100 Runden.
- **Preis:** Ab 5 Silber Einsatz steht nach einem Sieg die Wahl zwischen Geld und Buch. Beim Buch kommt der Einsatz zurück. Es wird nur einmal vergeben.
- **Lesen bis zum Ende** gibt einmal Gassenwissen dauerhaft +1. Das ist eine ausdrückliche Ausnahme des Autors von der Regel, dass Lesen keine Fertigkeit gibt (233).
- **Samtener Schleier:** Nur die Sonderausgabe nennt ihn, und nur im Erwachsenenmodus. Danach steht er auf der Karte, ohne Einladung. Wer den Erwachsenenmodus später einschaltet, schlägt das Buch noch einmal auf.
- **Gewöhnlicher Band I** (Pilgerherberge) enthält den Eintrag nicht mehr und nennt nur das Gerücht vom Spieltisch.

## 246 · Elitegegner: Meistertechnik, Merkmal, Anführer, Erzfeind, Beute (31.12.2026, Autor 08:46)
„Wie dein vorschlag“: Meistertechnik, Merkmal und besondere Beute für alle, Anführer nur für Gruppen, Erzfeind nur für Menschen und selten. Dazu Ausrüstung und Fähigkeiten der eigenen Familie und ein Wechsel bei halbem Leben. Ersetzt für Elitegegner des Spielleiters den zufälligen Wuchtschlag. Regeln und Messwerte in `integration/npc-encounter/ELITE.md`.

Nachtrag, Autor 09:37: „Elite Gegner haben 3% chance auf artefakt und 10% auf zufälliges echo was zum ort oder gegnertyp pass“. Das ersetzt bei Elitegegnern die alten Echo-Chancen.

Selbst festgelegt (bitte prüfen): alle Zahlen und Texte; zehn Techniken und neun Merkmale; Erzfeind zu 15 %, ab Stufe 3, höchstens drei Rückkehren; dreimal ausweichen, um die Technik zu lernen; welche Echos zu welchem Ort gehören; keine legendären Echos und keine Questartefakte bei Elitegegnern.

Tests: `elite-gegner.cjs`, `techniken-browser.cjs`, `npc-gegner-browser.cjs`.

## 247 · Ende der Hauptgeschichte und Tempo von Akt 3 (31.12.2026, Autor 10:23 zum Vorschlag: „Ja“)

- **Tempo:** Wendepunkte zählen nur der Reihe nach. In Akt 3 liegt zwischen zwei Wendepunkten mindestens eine Nacht. Das Finale des Magiers braucht die Tafel auf 3 von 5 und den Stadtschutz auf 2 von 5. Rattenkönig (Gossenkind) und Oberhaupt des verschwörenden Hauses (Knappe) müssen im Kampf überwunden sein, auch friedlich. Was fehlt, steht in der Chronik.
- **Schlusskapitel:** Nach dem letzten Wendepunkt steht die Karte „Das Schlusskapitel“ bereit. Der Erzähler schreibt 350 bis 500 Wörter. Danach öffnet sich die Seite „Ende des ersten Bandes“ mit Kapitel, Stadt, Weggefährten, Bossen und Zahlen. In der Chronik lässt sie sich wieder lesen.
- **Lohn:** ein Titel nach Herkunft und Ausgang und einmal eine halbe Stufe EP.
- **Friede:** Der Bürgerkrieg endet und flammt nicht wieder auf. Vorher kamen nach dem geheimen Akt wieder Kriegsmeldungen, beim Magier auch die drei Pflichten.
- **Drahtzieher des Magiers:** wird im Schlusskapitel enttarnt und flieht mit dem Buch in die Tiefe. Er taucht erst im Bogen „Das Portal unter Valcrest“ wieder auf.
- **Geheimer Akt:** eigenes Ende „Ende des zweiten Bandes“ mit Titel für „verbannt“ und „besiegt“.
- Fertige alte Spielstände bekommen Schlusskapitel und Lohn nachträglich.

Selbst festgelegt (bitte prüfen): die Titel, die Sätze zur Stadt und die sechs Friedensmeldungen in `data/app/08zd-schluss.js`; die Reihenfolge gilt in allen Akten; auch der geheime Akt gibt eine halbe Stufe EP.

Test: `schluss-browser.cjs`.

## 248 · Das Schlusskapitel kennt das ganze Buch, Satzgerüst mit Lücken (31.12.2026, Autor 10:59: „Ja“ und „Vll auch sätze vorformulieren die er Lückentextartig ergänzt“)

- **Ganzes Buch:** Der Erzähler bekommt für das Schlusskapitel alle Wendepunkte, die beendeten Nebengeschichten mit Ausgang, Reisen, überwundene Bosse, Andenken und je Mensch eine Erinnerung. Vorher kannte er nur die letzten 30 Notizen, im Testlauf zwei von 20 Tagen.
- **Weggefährten:** Sind weniger als fünf Menschen vertraut oder verfeindet, rücken die Bekanntesten nach (Beziehung ab 5).
- **Satzgerüst:** Das Spiel gibt sechs bis neun Sätze vor, in denen Namen und Tatsachen schon stehen. Der Erzähler füllt nur die Lücken und schreibt dazwischen frei. Je Stelle zwei oder drei Fassungen. Auch der geheime Akt hat eigene Sätze.

Den Ton der Sätze hat der Autor an einem Beispiel bestätigt (11:26: „Ja“). Alle Fassungen stehen in `SCHLUSS_SAETZE` (`data/app/08zd-schluss.js`).

Test: `schluss-browser.cjs`.
- Nachtrag aus dem Portal-Test (Fehlerbehebung, kein neuer Auftrag): Der Sieg über das Gefäß, den Rattenkönig oder das Oberhaupt des Hauses zählt den Wendepunkt selbst; ist er schon gewonnen, soll der Erzähler den Kampf nicht wiederholen. Der zweite Band wiederholt keinen vorgegebenen Satz des ersten. Dafür vier neue Sätze (selbst festgelegt).

## 249 · Geisterrufer und EP der Bosse (31.12.2026, Autor 10:15 zum Vorschlag: „Ja“)

- **Geisterrufer:** Sein Geisterwolf hat 3 + Stufe LP statt 6 + 2 × Stufe. Der Geisterschild (halber Schaden auf den Geist) bleibt, wie vom Autor entworfen. Gemessen mit je 250 Kämpfen auf Stufe 6 (Schwert / gerüstet / Magier): vorher 32 / 42 / 70 % Siege, jetzt 66 / 75 / 88 %, Sturmschamane zum Vergleich 88 / 92 / 96 %.
- **Bosse** geben siebenmal statt zwölfmal so viel EP wie ein normaler Gegner: 35 % einer Stufe statt 60 % bei gleicher Stufe. Elite bleibt beim Vierfachen.
- **Bestätigt (Autor 12:18, je „Ja“):** Fenster schließen sich per Wischen nur, wenn man oben am Kopf zieht. Kennt der Held eines der zwei Boss-Echos, gehen die vollen 25 % an das andere. Gelesene Reiseführer machen ihre Orte als Hörensagen bekannt. Im Kampf gegen das Gefäß des Dreizehnten helfen Freunde ab Beziehung 40.

Tests: `npc-gruppe-k.cjs`, `magier-lauf-browser.cjs`.

## 253 · Portal noch im Bau, 1 EP für gerufene Tiere (31.12.2026, Autor 15:04)

- **Portal:** „Portal wird es erst im zweiten Abenteuer geben in dieser Geschichte ist das portal nicht fertig“. Rektorin und König stellen im ersten Band keinen Siegelstein für das Portal aus, und der Erzähler weiß, dass es noch gebaut wird. Nach dem Ende der Hauptgeschichte (`hauptFertig`) steht es offen. Ein schon ausgestellter Portalstein gilt bis dahin für das Luftschiff. Die übrigen Reisezeiten bleiben (Schiff und Kutsche 8, Pferd 6, Luftschiff 4 Stunden je Weg).
- **Gerufene Tiere:** „die gerufenen Ratten und Spinnlinge geben 1ep aber keine Beute“. Das gilt, wenn der Held sie erschlägt; wer sich verkriecht, zählt nicht. Andere Gerufene geben weiterhin nichts.
- **Bestätigt (je „ja“):** Ein Siegelstein gilt für eine Reise hin und zurück und bleibt als Andenken. Ein entkommener Spion schlägt drei Tage lang im selben Bezirk Alarm, ein Gegner kommt dazu. Der Erzfeind kehrt zu 15 % zurück, ab Stufe 3, höchstens dreimal.

Selbst festgelegt (bitte prüfen): „zweites Abenteuer“ heißt ab dem Ende der Hauptgeschichte; alte Portalsteine werden zum Luftschiff.

Tests: `siegelsteine-browser.cjs`, `npc-gruppe-k.cjs`, `magier-lauf-browser.cjs`.

## 254 · Den Lehrmeister fragen (31.12.2026, Autor 15:49: „#234 und #231 angehen“)

Neubau des Entwurfs #234 auf dem heutigen Stand. Unter jeder Vorlesung der Magier und jeder Leselektion im Liber Disciplinae steht „Frag …“: freie Frage oder zwei Vorschläge, Antwort in der Stimme des Lehrers.

- Grundlage ist nur der Lehrtext der Lektion, bei 15 Lektionen dazu geprüfte Belege mit Link. Deckt der Text die Frage nicht, sagt der Lehrer das.
- Keine Spielzeit, keine EP, kein Eintrag im Spielstand. In Übungen und Prüfungen gibt es das Feld nicht.
- Eine Frage im Freitext („Was macht Funke?“) wirkt den genannten Zauber nicht mehr, sondern geht an den Erzähler.

Test: `lehrfragen-browser.cjs`.

## 255 · Liber Naturalis, erstes Paket (31.12.2026, Autor 15:49: „#234 und #231 angehen“)

Aus dem Lehrplan #231 (104 Lektionen, eine geschrieben) sind acht Lektionen spielbar, als eigener Bereich im Liber Disciplinae: Reiseplanung, Kompass, Gewitter, Fichte und Tanne, Laub und Humus, Bärlauch und seine Doppelgänger, Pilzberatung, Unterkühlung.

- Jede hat einen Vortrag, eine Aufgabe mit Selbstkontrolle, einen Hinweis für die Welt außerhalb des Spiels und Quellen. Fragen an den Lehrmeister (254) gehen auch hier.
- Keine EP, keine Freischaltung. Die zehn vorhandenen Lektionen der Überlebenskunde bleiben, doppelte Themen (Spuren, Revier, Wasser, Lager) wurden ausgelassen.

Test: `lehrfragen-browser.cjs`.

## 258 · Schleier-Schnitt: Rückansichten für alle drei Heldinnen (31.12.2026, Autor 17:05: „Das sind die rückansichten der Samtschleier Rüstungen für alle 3 weiblichen modelle“)

- 57 Bilder des Autors: jede der 19 Zauberschulen hat im Schleier-Schnitt jetzt auch eine Rückseite, für die rothaarige, die brünette und die blonde Heldin. Gedreht wird mit dem vorhandenen Knopf an der Figur.
- Verteilt nach dem Gewand der Vorderseite, nicht nach dem Dateinamen (`RUECKEN` in `tools/figuren/schleier.py`).
- Regeln wie in 177: nur im Erwachsenenmodus und nur, wenn die Robe im Schleier-Schnitt gezeigt wird.

Test: `schleier-w3-assets.cjs`, `schneiderin-browser.cjs`.

## 250 · Gossenkind: Akt 2 länger, Akt 3 ab Stufe 8, Bande beginnt mit Beziehung 20 (31.12.2026, Autor 13:35: „1 ja 2. Ja mit 20 pkt“)

Im Testlauf war das Gossenkind nach Akt 2 erst Stufe 4, die meisten Nebengeschichten ruhten dann bis Stufe 10.

- **Akt 2** hat fünf statt drei Wendepunkte. Neu nach „Meister Brann gerät ins Visier“: eine Botschaft des Rattenkönigs, dann sperrt die Krone die Brücken und der erste Stein fliegt. Inhalt selbst festgelegt.
- **Akt 3** beginnt beim Gossenkind ab Stufe 8, bei Knappe und Novize weiter ab 10. Der Rang Bandenkopf folgt mit (Stufe 8 statt 10, selbst festgelegt), weil er am Ende von Akt 3 vergeben wird.
- **Bande:** Rika, Ole, Fips und Kesh beginnen mit Beziehung 20 („Bekannt“). Ältere Spielstände bekommen die 20 einmal dazu, Kesh nur, solange seine Geschichte nicht entschieden ist. Fips ist als Kind eingetragen.

Test: `magier-lauf-browser.cjs`, Abschnitte 7 und 14.

## 251 · Menümusik und Finale im Endkampf (31.12.2026, Autor 15:00: „Time ereases everything sollte im menü spielen final time rease sollte die Musik in der letzten stufe des Kampfes gegen das gefäß des 13. Die standard boss battlenusik darf nicht spielen“)

- **Menü:** „Time Erases Everything“ läuft auf dem Titelbildschirm und beim Erstellen des Helden (`audio/valcrest_thema.mp3`).
- **Gefäß des Dreizehnten:** Im letzten Abschnitt läuft „Finale – Time Erases“ (`audio/finale.mp3`). Die Bossmusik der Herkunft spielt in diesem Kampf nie.
- **Größe** („noch kleiner kriegen?“): 72 statt 182 kbit/s, zusammen 7,0 statt 17,4 MB, volle Länge.

Selbst festgelegt (bitte prüfen): In den ersten zwei Abschnitten des Endkampfs läuft das Menüthema. Im Menü gibt es den Knopf „Musik an/aus“; wer im Spiel stumm schaltet, hört auch im Menü nichts. Das Spiel zeigt die Titel nur als „Valcrest“ und „Finale“, weil die echten Titel verraten, dass der Dreizehnte mit der Zeit zu tun hat.

Tests: `musik-zuordnung.cjs`, `musik-wechsel-browser.cjs`.

## 252 · 35 EP für verlangte Proben (31.12.2026, Autor 14:57: „Wir sollten 35ep vergeben wenn man eine durch den dm erzwungene probe gemacht hat“)

- Verlangt der Dungeonmaster eine Probe („Probe nötig“, W20 würfeln), gibt sie fest 35 EP, gelungen oder misslungen. Gutgeschrieben wird mit der Antwort des Erzählers, genau einmal, auch wenn er ausfällt und man es erneut versucht.
- Proben, die an einer Auswahl hängen, geben diese EP nicht: Die wählt der Spieler selbst (so gelesen, bitte prüfen).

Code: `EP_PROBE` (`03-fortschritt-welt.js`). Test: `magier-lauf-browser.cjs`, Abschnitt 15.

## 256 · „Wer kommt mit?“ vor dem Portal, Musik für Aufbruch und Epilog (31.12.2026, Autor 16:05 zum Vorschlag „ab 30 Punkten“ und „Wer kommt mit?“: „1 Nein 2. Ja und dann wird The last Echo Ascension gespielt. The requiem musik soll im Epilog gespielt werden“)

- **Freunde** helfen im Endkampf weiter ab Beziehung 40, nicht ab 30.
- **„Wer kommt mit?“:** Vor dem Gang durch das Portal (ab Stufe 18) wählt der Spieler bis zu drei Gefährten und sieht, was jeder kann. Danach erzählt der Dungeonmaster die Nacht vor dem Aufbruch. Erst nach der Wahl zählt der Wendepunkt „Durch das Portal in die Leere“. Allein gehen ist möglich. Genau die Gewählten helfen gegen das Gefäß.
- **„The Last Echo – Ascension“** (`audio/aufbruch.mp3`) läuft ab dieser Szene, auf der anderen Seite und im Endkampf bis zum letzten Abschnitt. Dort bleibt das Finale (Entscheidung 251).
- **„The Last Echo – Requiem“** (`audio/nachklang.mp3`) läuft im letzten Kapitel, auch beim Nachlesen in der Chronik.

Selbst festgelegt (bitte prüfen): In den ersten zwei Abschnitten des Endkampfs läuft „Ascension“ statt des Menüthemas. „Requiem“ läuft nur am Ende des zweiten Bandes, nicht nach dem ersten. Gefährten sterben in der Leere nicht. Im Spiel heißen die Lieder „Aufbruch“ und „Nachklang“. Größe wie bei 251: 72 statt 182 kbit/s, zusammen 5,8 statt 16,6 MB.

Tests: `schluss-browser.cjs` (Abschnitt 9), `musik-zuordnung.cjs`, `musik-wechsel-browser.cjs`.

## 257 · Der erste Band heißt „Chronicles of Time“ und umfasst Akt 1 bis 4 (31.12.2026, Autor 16:33: „Der erste Band ist Akt 1 bis 4 er wird Chronicles of Time heißen, der zweite Band kommt vll später als chronicles of unity“)

- **Band 1:** Akt 1 bis 4. „Das Portal unter Valcrest“ ist Akt 4 und hat zwei Teile. Band 2, „Chronicles of Unity“, kommt vielleicht später und ist nirgends eingebaut.
- **Namen im Spiel:** nach dem Bürgerkrieg „Ende des dritten Akts“, nach dem Portal „Ende des ersten Bandes“ mit dem Titel „Chronicles of Time“. In der Chronik steht „Akt 4, Teil 1“ statt wieder „Akt 1“.
- **Epilog:** Er kennt jetzt alle vier Akte und alle drei Ausgänge: besiegt, zum Loslassen überredet, verbannt (Autor 16:28: „wenn die zeit besiegt überedet oder alles ein ende gefunden hat“). Beim Überreden hieß es vorher trotzdem, das Gefäß sei gefallen. „Requiem“ läuft bei jedem Ausgang.

Selbst festgelegt (bitte prüfen): Der Bandtitel steht nur auf der letzten Seite, weil er etwas verrät; der Dungeonmaster nennt ihn nicht.

Frühere Einträge, die mit „zweitem Band“ das Portal meinen (247, 248), sind damit überholt.

Test: `schluss-browser.cjs`, Abschnitt 10.
