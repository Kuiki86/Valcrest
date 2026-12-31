# Gossenkind: Testlauf der ganzen Geschichte

**Gebaut:** Fehler behoben, die beim Durchspielen als Gossenkind auffielen (163 Züge, Antworten des Erzählers selbst geschrieben, Stufe 6 auf 10 gesetzt).

**Wo:** `dmJumpMeta` und `locIntent` (`02-speicher-dm.js`), `kriegAkt`, `civilPrompt`, `vcSchlafZiel` (`03-fortschritt-welt.js`), `schlussAnlegen` (`08zd-schluss.js`), G01 und G09 in `data/sq.js`. Test `magier-lauf-browser`, Abschnitt 14.

**Fallen:** Szenen des Story-Rückgrats heißen beim Gossenkind wie der Alltag („Unter den Brücken“, „Rattennest“, „Branns Esse“). `dmJump` hielt das für einen Szenensprung, fragte neu und zeigte beim zweiten Mal „Der Dungeonmaster ist gerade nicht erreichbar“. `S.log[].chips` verlangt Paare `[Text, gut]`; ein bloßer Text erscheint als einzelner Buchstabe.

**Selbst festgelegt (bitte prüfen):** Der Bürgerkrieg „tobt“ für den Erzähler erst ab Stufe 10, vorher nur Vorzeichen (alle Herkünfte). „Was unter unseren Füßen lebt“ läuft erst ab Akt 3 ohne den Helden weiter statt ab Akt 2, weil es Stufe 4 verlangt.

**Offen:**
- [ ] Gossenkind ist nach Akt 2 erst etwa Stufe 4, Akt 3 beginnt ab Stufe 10: Lücke mit wenig Inhalt (Autor fragen)
- [ ] Rika, Ole, Fips und Kesh beginnen als „Fremd“, obwohl sie Fenjas Bande und ältester Freund sind (Autor fragen)
