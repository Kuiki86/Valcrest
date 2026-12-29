# NPC Encounter 2.0 – Stand 29.12.2026

Die Gruppen A, B und C sind im Spiel angeschlossen. Die Ordner hier enthalten die abgenommenen Entwürfe und ihre Verträge; Hinweise wie „kein Spawn“ oder „keine Freigabe“ in älteren Dateien beschreiben den Stand davor.

| Was | Wo |
|---|---|
| Werte der Familien und Varianten | `data/app/04k-npc-familien.js` |
| Auftritt, Fähigkeiten, Zug, Reaktionen, Anzeige | `data/app/04l-npc-verhalten.js` |
| Rüstungsklasse, Schutz, gemeinsame Trefferprüfung | `data/app/04j-npc-profile.js` |
| Ausrüstung, Munition, Würfe, Fallen, Beute | `data/app/04i-npc-ausruestung.js` |
| Entscheidungen, eigene Festlegungen, offene Punkte | Entscheidungsprotokoll, Nr. 189 und 190 |

Eine Änderung an einem Entwurf (`variants.json`) muss in `04k` nachgezogen werden, sonst schlägt `tests/npc-familien.cjs` an.
