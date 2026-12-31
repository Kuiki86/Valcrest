# Gossenkind: Testlauf der ganzen Geschichte

**Gebaut:** Fehler behoben, die beim Durchspielen als Gossenkind auffielen (163 Züge, Antworten des Erzählers selbst geschrieben, Stufe 6 auf 10 gesetzt).

**Wo:** `dmJumpMeta` und `locIntent` (`02-speicher-dm.js`), `kriegAkt`, `civilPrompt`, `vcSchlafZiel` (`03-fortschritt-welt.js`), `schlussAnlegen` (`08zd-schluss.js`), G01 und G09 in `data/sq.js`. Test `magier-lauf-browser`, Abschnitt 14.

**Fallen:** Szenen des Story-Rückgrats heißen beim Gossenkind wie der Alltag („Unter den Brücken“, „Rattennest“, „Branns Esse“). `dmJump` hielt das für einen Szenensprung, fragte neu und zeigte beim zweiten Mal „Der Dungeonmaster ist gerade nicht erreichbar“. `S.log[].chips` verlangt Paare `[Text, gut]`; ein bloßer Text erscheint als einzelner Buchstabe.

**Selbst festgelegt (bitte prüfen):** Der Bürgerkrieg „tobt“ für den Erzähler erst, wenn Akt 3 begonnen hat, vorher nur Vorzeichen (alle Herkünfte). „Was unter unseren Füßen lebt“ läuft erst ab Akt 3 ohne den Helden weiter statt ab Akt 2, weil es Stufe 4 verlangt.

**Dazu (Entscheidung 250):** `ARCS.gosse` mit g2d und g2e, Akt 3 ab Stufe 8, `bandeStart` (`01-basis.js`). Die Stufe von Akt 3 ist je Herkunft verschieden, nie „10“ fest schreiben, sondern `ARCS[herkunft].acts[2].lvl`.

**Offen:**
- [ ] Nachspielen, ob das Gossenkind ohne Nachhilfe von Stufe 4 auf 8 kommt
