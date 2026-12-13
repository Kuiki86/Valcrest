# 1.7.10 · Leichenexplosion und Electrica
Grundlage ist der geprüfte Stand 1.7.9a mit 9.421 Prüfsummen und dem unveränderten Engine-Ausgangsstand 1.7.9. Bisherige Verträge gelten, soweit hier nicht ergänzt. Keine Änderungen am Host oder an GitHub.

## Welle A · Lokaler Kampf
Der neue Kern leichenexplosion verwendet die globalen Pfade cast_engine, modular_transaction, corpse_registry, damage_engine, status_source_engine, creature_ability, infection_engine und combat_chronicle. Die Grundwirkung 1W8+1 sowie getrennte Vergiftung und Krankheit entsprechen dem Nutzerwunsch. Alle folgenden Detailwerte sind lokale Vorschläge.

| Rang | Schaden | Radius | Reichweite |
|---|---|---|---|
| I | 1W8+1 | 1 | 4 |
| II | 1W8+2 | 1 | 5 |
| III | 2W8+3 | 2 | 6 |
| IV | 2W8+4 | 2 | 7 |
| V | 3W8+5 | 3 | 8 |

- Todesgriff III, 3 Mana, eine Aktion, keine Konzentration. Schatten als Schadenstyp. Ein Wurf für alle Ziele im Quadrat inklusive Diagonalen. Verbündete und Zaubernde sind eingeschlossen. Reihenfolge nach stabiler Ziel-ID, Zaubernde zuletzt. Damit wird ein möglicher tödlicher Eigentreffer erst nach den anderen Treffern aufgelöst. Die globale Engine behält die Sperre gegen frei eingespeiste Eigentreffer.
- Nur real registrierte, verfügbare und vom Host freigegebene Leichname auf derselben Karte. Die zentrale Sperre prüft auch Totenweihe, Boss, Elite, Quest, Schutz und Animation. Die Prüfung wird direkt bei Verbrauch wiederholt. Ein gültiger Cast verbraucht auch bei leerer Fläche den Körper. Keine Kettenreaktion. Bestehende Beuterechte muss der Host vorher klären. Der Cast erzeugt weder Beute noch XP und ändert kein bestehendes looted-Flag.
- Anbindung über cast_engine.cast mit id, expectedRevision, actorId, spellId, rank, corpseId und ausschließlich vom Host erzeugtem hostCheck. Vollständiges Beispiel in test_corpse_burst.js. Pflichtfelder authorized, eligible, bodyPresent, visible, lineOfSight, lootResolved, dice und targets. Pro Ziel authorized, exposed für tatsächliche Deckung, visible für Freigabe, kind, poisoned und diseased. Für die Zustände sind apply, resist und immune vorgesehen. Gegebenenfalls Schild- und Konzentrationsnachweise mitsenden. Ziele serverseitig über corpse_burst.targets ermitteln. Die Rückgabe samt receipt, Rohdaten und Zielmenge ist vertraulich. Nur gefilterte Ereignisse an den Erzähler geben. Ein fehlender Zielnachweis oder fehlerhafter letzter Wurf verwirft den gesamten Entwurf. Host muss das Ergebnis erst per Revisionsvergleich atomar übernehmen.
- Nur bei tatsächlichem LP-Verlust und überlebendem Ziel werden die Statusentscheidungen ausgewertet. Das Gift verursacht über den globalen Zugablauf vorläufig je 1 Punkt Naturschaden über zwei Zielzüge vor Resistenz. Krankheit ist ein separater zweizügiger Zustand ohne weiteren Abzug oder Ansteckung. Die Immunitätsprüfung des Seuchenfluchs wird mitgenutzt. Der Host bleibt für die korrekte Einordnung, Vergiftungsimmunität, Heilung und das Balancing verantwortlich. Bereits vorhandene gleichnamige Zustände werden weder überschrieben noch verlängert.
- Das Kampfprotokoll führt den Verbrauch ohne private Körper-ID, Treffer, tatsächlichen LP-Verlust und Statusänderungen chronologisch. Der Sichtschutz umfasst die späteren Ticks und das Ende verdeckter Zustände. Testfall mit zweimal 9 Rohschaden, 5 und 2 verlorenen LP sowie 7 Überkill. Eigenes violett-grünes Effektprofil im bestehenden Renderer-Vertrag, keine fertigen Animationen.

## Welle B · Entwürfe für die Forschung
burst_research.preview prüft die ungeordneten Paare mit Feuerball und Giftklinge gegen aktive und ausstehende Einträge. Mana über spellcraft.fusionMana mit Leichenexplosion als primärem Kern, alle vier Ränge, 101 Harmoniegrade, jeweils mit und ohne Meisterrune. Die zwei Motive stammen aus dem bestehenden Variantenarchiv. Keine Freischaltung, kein ausführbarer Fusionszauber.

corrosionPreview ist eine rein lesende Ein-Runden-Rechnung für einen vom Host ausgewählten Gegenstand. Vorläufig je Stufe 2 Prozent der maximalen Haltbarkeit aufgerundet und ein Punkt temporärer RK-Abzug, maximal Stufe V für drei Runden. Unmodifizierte Basis-RK verwenden. Bei null Haltbarkeit muss der Host die tatsächliche Ausrüstungswirkung neu bestimmen. Keine Löschung, keine zweite Inventarverwaltung, keine automatische Anwendung.

## Regression
Node 24.24.0. 20 neue Testgruppen. 1.155 Spellcraft + 35 Forschung + 20 Hextech ergeben 1.210 Gruppen. 125 registrierte Profile, 80 lokal positiv, 45 alte Hostprofile ohne Nachweis, 76 offene Zuordnungen. 2.587 Aufrufe einschließlich Wrappern ohne Abweichung von der hinterlegten Manaformel. Testlogs und Ausführungsaudit im selben Ordner.

## Welle C · Bedienung im Archiv
Vier Prüfungen mit unverändertem Gleichstromkern. Direkte Auswahl der Bannsteine, Verlaufsmarken, stufenweise Lösung der Toraufgabe. Einzelheiten und separate Touchtests im Verzeichnis Valcrest_Research_1.5/electrica. Keine Belohnungen, Spielzeit oder reale Spielstände.
