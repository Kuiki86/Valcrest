# Spellcraft 1.7.12 · Entwicklungsvertrag und Übergabe

12.12.2026 · Lokal auf Basis von 1.7.11. Der frühere Vertrag gilt ergänzend. Die vier angeforderten Wellen wurden lokal bearbeitet. Die Prüfliste und die folgenden Grenzen sind Teil der Übergabe. Welle 5 ist nicht freigegeben.

## Welle 1 · Hand, Zeit und Berechtigungen
- A1 · construct_actions.hand nutzt die gemeinsame Transaktion, Konstruktsteuerung, Raumregeln und Runenberechtigungen. Der Griff verhindert freiwillige Bewegung über spatial_engine.policy. Die Stärkeprobe kommt vom Host. Befreiungsversuche verbrauchen eine Aktion. Freigabe, Bann, Entfernung und Folgebefehl lösen den Griff. Präzisionsarbeit an komplexen Mechanismen ist ab III möglich. Der Host bestätigt die Objektänderung. Keine zweite Inventarverwaltung.
- A2 · construct_actions.clock verrechnet bestätigte Weltminuten und Kampfrunden anteilig mit demselben Restbudget. 3.600 interne Anteile erlauben ganzzahlige Schritte. Ein halber Verbrauch in der Welt lässt folglich die Hälfte der Kampfdauer übrig. Diese Übergangsregel ist ein lokaler Vorschlag. Die Uhr nimmt nur bestätigte Intervalle entgegen. Die erste Startminute muss der Host setzen. Die Transaktion läuft im aktiven lokalen Kampfkontext. Die echte Weltuhr und die Übernahme aus geschlossenen Kämpfen fehlen noch.
- A3 · Neue Wächterrunen binden ihre Position. Ein optional gekoppeltes Objekt wird beim Auslösen oder Entschärfen mit der Rune verbucht. Die Objektkennung bleibt nach dem Laden gesperrt. Kein erfundener Flächenschaden. Der Host muss Objektbestand, dauerhafte Weltablage und reale Folgen bestätigen.
- A4 · Ein älterer Aktionsnachweis aus einer anderen Runde wird verworfen. Die genaue Zuggrenze innerhalb einer Runde liefert weiterhin der Host.
- F1/F2 · Technische Bedienprüfung aller acht Kapitel. Die Verständlichkeit im Erstkontakt bleibt offen.

## Welle 2 · Kampf und Folgen
- B1 · controlled_constructs.special prüft ab Rang IV die elf Formkennungen, bestätigte Zielliste, Einzelzielgrenzen, tatsächliche Treffer und Aktionskosten. Kein Kombinieren mit Spaltung. Die Schadensengine übernimmt jeden Treffer. Nur bestätigte Haltbarkeitsänderungen werden in die Chronik übertragen. Geometrie, Stärke, Zusatzwirkungen wie Rückstoß und dauerhafte Ausrüstung hängen weiter vom Host ab. Die elf Aktionspfade sind keine elf vollständig ausbalancierten Sonderregeln.
- B2 · treatment_engine.cleanse beendet nur die benannte Statusinstanz mit passender Herkunft. Gift, Krankheit und Seuchenfluch bleiben getrennt. Verbrauch und Behandlungserfolg bestätigt der Host. Die bestehende Zeitsteuerung läuft weiter.
- B3 · Tiersprache prüft zusätzlich die Identität des Sprechers. Freigegebene Beobachtungen bleiben privat. Echte NPC-Zustellung steht aus.
- B4/B5 · Vorhandene Brennauge-, Totenweihe- und Leichenexplosionspfade erneut getestet. Keine neue Live-Integration. Die beiden Explosionsvarianten bleiben Vorschauen.
- Chronik · Der Test in test_waves.js prüft zehn Punkte Feuer, zwei Schildpunkte mit Faktor zwei, drei verlorene LP und drei Überschusspunkte im finalen Erzählerpaket. Doppelte Zustellung bleibt wirkungslos.

## Welle 3 · Fusionen und Auren
- C1 · node audit_candidates.js --write erzeugt den Abgleich von 76 Profilen und 20 Klassenideen. Sieben Einträge betreffen bereits verwendete Paare. Verweise sind keine Freigaben.
- C2 · aura_engine.resolve verwendet die bestehende Auswahl pro Kategorie. Positionswechsel, stärkste Quelle, Tod, Unterdrückung und einmalige Wirkung pro Ziel, Runde und Kategorie werden berücksichtigt. Heilung nutzt die tatsächliche LP-Grenze. Vergeltung benötigt einen bestätigten normalen Treffer und eine verifizierte Quelle. Der Host liefert aktive Quellen und Auslöser. Noch keine neuen Rezepte oder automatische Live-Rundenanbindung.
- C3 · Geteilte Aktionspfade für Projektil- und Ausrüstungsfolgen. Klassenentwürfe bleiben bis zur jeweiligen fachlichen Zuordnung inaktiv.
- C4 · test_modifiers12.js prüft 124 Registereinträge mit elf Formen, zwölf Runen und 15 Eigenschaften, jeweils mit einem und ohne freien Platz. 245.520 Kombinationen, davon 5.712 mit Platz zulässig. Keine Aussage über beliebige Mehrfachkombinationen oder tatsächliche Wirkung im Host.
- C5 · Ausführungsnachweise aktualisiert. Die 45 historischen Profile sind noch am Hauptspiel zu prüfen.

## Welle 4 · Forschung
Drei neue Kapitel mit neun Stufen im Arkanum. Spielrecherche, Gestaltungsnachweise und technische Tests siehe SPIELRECHERCHE_1.7.12.md und Valcrest_Research_1.5/electrica/FORSCHUNG.md ab Paketwurzel. Der lokale Fortschritt vergibt weder XP noch Gegenstände. Die 115 anderen Katalogaufgaben liegen außerhalb dieser Spielfolge. Der vollständige Nexus-Generator, die übrigen Modelle und die Anbindung an echte Spielstände bleiben offen.

## Regression
Die Basis wurde vor der Arbeit geprüft. Die Befehle in START_COWORK.md reproduzieren die Abschlussmessung. Testgruppen sind die mit PASS protokollierten Prüfungen zuzüglich Forschung und Hextech. Einzelne Kombinationen und Browserläufe werden nicht hinzugezählt.
