# Den Lehrmeister fragen

- **Gebaut:** Fragefeld unter Vorlesungen (Magier) und Leselektionen (Liber Disciplinae), siehe Entscheidung 254. Ersetzt den Entwurf #234.
- **Wo:** `data/app/08ze-lehrfragen.js` (`lehrFeld`, `lehrFragen`, `lehrPrompt`, `istFrage`), `data/lehrfragen/belege.json` (Belege aus #234), `lehrMerk` in `03-fortschritt-welt.js`, `onFragen` in `hosted-arcane-presenter.js`.
- **Fallen:** Die Vorlesung läuft in einem Rahmen, das Spiel reicht nur den Text durch. Das Aussehen steckt deshalb in `LEHR_STIL`, nicht in `index.html`. Der Test für die Magier braucht die gebaute Bühne (`stage-research-runtime.cjs`), sonst prüft er nur das Liber.
- **Selbst festgelegt (bitte prüfen):** Fragen kosten keine Spielzeit. Das Gespräch wird nicht gespeichert und ist weg, sobald eine andere Lektion aufgeht.
- **Offen:**
  - [ ] Mit echtem Erzähler prüfen, ob die Lehrer verständlich antworten und keine Lösungen verraten
