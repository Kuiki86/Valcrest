# Ende der Hauptgeschichte

**Gebaut:** Schlusskapitel mit Buchseite, Titel, halber Stufe EP und Friede in der Stadt; Bremsen für Akt 3. Entscheidung 247.

**Wo:** `data/app/08zd-schluss.js` (`beatFehlt`, `beatErlaubt`, `schlussAnlegen`, `schlussDM`, `schlussModal`, `friedenPrompt`), Spielstand `S.schluss`, `STY().arc.tag`. Test `schluss-browser`.

**Fallen:** Nach dem Ende springt der Bogen auf das Portal und `arc.act` beginnt wieder bei 0, am Ende des Portals steht es auf 2. Wer nach dem Krieg oder Akt 3 fragt, prüft deshalb zuerst `hauptFertig()`. Das Schlusskapitel ist ein reiner Erzählzug (`dmNarrativeOnlyTurn`), Wirkungen des Erzählers gelten dort nicht.

**Danach (Entscheidung 248):** `schlussVerlauf` gibt dem Erzähler das ganze Buch, `schlussSaetze` ein Satzgerüst mit ⟨Lücken⟩; `schlussGlatt` entfernt stehen gebliebene Zeichen. `S.memory` reicht nur 30 Einträge zurück, für Rückblicke immer den Spielstand nehmen.

**Nach dem Portal-Test:** Direkt nach einem Kampf verwirft das Spiel jeden Wendepunkt des Erzählers. Darum zählt der Sieg ihn selbst (`beatNach`, `BEAT_KAMPF`: p2c, g3b, k3c); gezählt wird immer über `beatZaehlt`. Der zweite Band meidet Sätze, Nebengeschichte und Andenken des ersten (`schlussLos`, `r.wahl`).

**Selbst festgelegt (bitte prüfen):** Titel, Sätze zur Stadt, Friedensmeldungen, die vier neuen Sätze im Gerüst

**Offen:**
- [x] B5 (249): Geist des Geisterrufers 3 + Stufe LP statt 6 + 2 × Stufe (Autor 10:15 „Ja“), nach #533
- [x] B6 (249): Bosse geben 7-mal statt 12-mal die EP eines normalen Gegners (Autor 10:15 „Ja“), nach #533
- [ ] Geheimen Akt mit dem echten Erzähler durchspielen (31.12. nur mit selbst geschriebenen Antworten gespielt, Stufe 16 auf 18 gesetzt)
