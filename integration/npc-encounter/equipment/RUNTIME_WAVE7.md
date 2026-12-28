# Welle 7 – Eisen-/Brandfalle und unterbrochene Bewegung (28.12.2026)

Draft #454 (Ausgangshead a0623d93), Profilabgleich mit Gruppen-Draft #453 (676d8d23, NPC-017). Keine neuen Registrierungen, kein Main/Live.

## Native Anschlüsse
- Eisenfalle: 1W6 physisch, anschließend Festsetzen solange Held lebt; kein Stun/Slow-Ersatz, keine neue COND-ID. Nutzt `c.scRooted`, das bereits in spellcraftJumpTargets geprüft wird. Reguläre Bewegungsbudget-/Move-Gates und Ausweichrolle respektieren es jetzt ebenfalls. Kein Überspringen der ausgelösten Zelle; nach verifizierter Kontaktfalle wird die Bewegung feldweise verarbeitet. Betroffene Route beendet sich bei Festsetzen oder Tod. Die native Zwangsbewegung wird nicht blockiert; Festsetzen ist kein Phasenanker.
- 1 Runde als Arbeitsinterpretation: Rest des Auslösezugs plus nächster vollständiger Held-Zug; c.scRooted=2, Rundentick reduziert und löscht. Der Spieler kann weiter angreifen/zaubern soweit sonst legal. Das Bewegungsbudget der angefangenen Aktion bleibt verbraucht. Keine neue Rettungsprobe für Eisen, da im Familienprofil keine definiert ist; die native Schadensprotektion bleibt wirksam, auch bei 0 Schaden wird festgesetzt.
- Brandfalle: 1W6 Feuer über hurtHero. Bei positivem Schaden die gewöhnliche Gegner-Elementchance für Feuerschaden (ELCOND.feuer[1]*.6 momentan 21%, 2R), danach heroCond mit nativer Resistenz. Keine separate Prozentregel. Bestehende längere Verbrennung nicht verkürzen.
- Alle vier unterstützten Fallen verwenden das bestehende Receipt/Inventar/Positionsmodell von Welle 6. Nur normale reguläre Heldenbewegung, keine automatische Auslösung bei Sprung, Rolle, Zwangsbewegung, Schleichen oder weiteren Akteuren. Bei einer tatsächlich betroffenen Route Flasche am ersten Schritt vor Fallenwirkung; sonst unveränderte Legacy-Order. Gelegenheitsschlag und Begleiter beziehen sich auf das tatsächliche Endfeld.

## Nicht bestätigt / gesperrt
- Schlingenfalle: Slow 2R ist vorgegeben, Niederwerfen-Probe und native Niederwerfen-/Aufsteh-Aktion fehlen. Kein Stun als stiller Ersatz. Vorschlag zur Abnahme: GES-Probe gegen SG 12, bei Fehlschlag niedergeworfen; Aufstehen verbraucht Bewegungsaktion, Angriff/Zauber bleiben möglich. Slow weiterhin 2R durch native Resistenz.
- Netzfalle: kleines Gebiet ohne Schaden; Radius und Zielgruppen sowie Dauer nicht definiert. Vorschlag: Ankerfeld + angrenzende Rasterfelder, 1 Runde festgesetzt, gegnerische Ziele des Fallenstellers (Held, dessen Gefährten/Konstrukte), kein Friendly Fire. Nicht implementiert und nicht aktiviert.
- Fallengrafiken, UI/Entschärfen, vorbereitete Fallen, Schnellplatzierung/Fernzünder, alternative Bewegungen, NPC-Spawn und Spieler-/Lootpfad fehlen. Alte Saves ohne die neuen Felder kompatibel; Browser-Save/CI nicht geprüft. Keine neue Registry-ID. 21 weiterhin gesperrt.

## Tests
88 gezielte neue Checks mit tatsächlichem Host-Code, Jägerplanner, nativer ELCOND-Konstante und vorhandenem Sprung-/Rollengate; kontrollierte Host-Hooks. Welle 6 Negativtests für Eisen/Brand (acht Checks) durch neue Positiv-/Negativtests ersetzt, bisherige restliche 80 bleiben grün. Gesamt aktuell 680 gezielte Checks Wellen 1–7; beide statischen Validatoren und Syntax grün. Keine vollständige Engine-/Browserabnahme.
