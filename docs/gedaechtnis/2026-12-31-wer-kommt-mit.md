# Wer kommt mit? Gefährten vor dem Portal

**Gebaut:** Auswahl von bis zu drei Gefährten vor dem Gang durch das Portal, eigene Musik für Aufbruch und Epilog. Entscheidung 256.

**Wo:** `data/app/08zf-gefaehrten.js` (`gefWer`, `gefAct`, `gefPrompt`, `gefMusik`, `gefTrupp`), Spielstand `S.trupp`; Sperre in `beatFehlt` (08zd), Hilfe im Kampf `gefaessFreunde` (04z), Musik `trackFor`, `endMusik` (07). Tests `schluss-browser`, `musik-zuordnung`, `musik-wechsel-browser`.

**Fallen:** Ein geschlossenes Fenster behält seinen Inhalt, deshalb immer `#modal.on` abfragen. Fenster zeichnen das Spiel nicht neu: Nach dem Öffnen `ambient()` selbst aufrufen, sonst wechselt die Musik nicht. Der Name „Gefäß“ kommt in der Auswahl nicht vor, der Spieler kennt es dort noch nicht.

**Selbst festgelegt (bitte prüfen):** siehe Entscheidung 256.

**Offen:**
- [ ] Wer das Portal verbannt, statt zu kämpfen, erlebt die Gefährten nur in der Erzählung
