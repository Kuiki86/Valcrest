# Spieltisch im Hafen und Sonderausgabe

**Gebaut:** Würfelspiel „Der Ertrunkene König“ im Hafen. Als Preis gibt es die Sonderausgabe von Reiseführer Band I: Gassenwissen +1 und der Samtene Schleier auf der Karte. Entscheidung 245.

**Wo:** `08zc-hafentisch.js` (`S.hafentisch`, `S.libOwned`, `htAct`, `htBuchGeben`), `03-fortschritt-welt.js` (`libEdSkill`, `libEntdecke`, `libText`, `libFinish`), `S.libSkill` in `M()` von `01-basis.js`, `special-editions.json` (`preis: true`). Test `hafentisch-browser`

**Fallen:** Der Einsatz geht beim Setzen ab und die Runde liegt im Spielstand, sonst holt Neuladen verlorenes Geld zurück. Nach Änderung an `S.libSkill` muss `U.mc` geleert werden. Safari-Tests: Vor dem Neuladen warten, bis `localStorage` angekommen ist (`stored` in `combat-lighting-browser`) und die Aktualisierungsanfrage fertig ist (`helpers/quiet-update.cjs`).

**Selbst festgelegt (bitte prüfen):** Spielregeln, Einsätze (1 und 5 Silber, 1 Gold), Buch ab 5 Silber, das Schlusskapitel „Am Rand, in anderer Tinte“

**Offen:**
- [x] `beilagen-browser` meldete auf GitHub „navigation“, obwohl keine war: Chromium räumt ein wartendes Versprechen weg, Playwright 1.58 übersetzt das falsch. Lange Aufrufe in `page.evaluate` deshalb an `window` hängen
- [ ] „Die siebte Glocke“ (Beilage zu Band I) führt weiterhin auch zum Samtenen Schleier; bei Bedarf an die Sonderausgabe binden
