# Siegelsteine und Quest-Gegenstände

**Gebaut:** Untertab „Quest-Gegenstände“ im Rucksack; Reisen aus der Stadt nur mit Siegelstein (Entscheidung 235).

**Wo:** `data/app/08zb-siegelsteine.js` (`S.dinge`, `S.reise`, `dingGeben`, `siegelGeben`, `reiseVon`, `reiseAnwenden`, `grenzeDM`, `vcQuestBag`), Haken in `locDM`, `applyEffects`, `arcPrompt`. Test: `siegelsteine-browser`.

**Fallen:** Unterwegs ist `S.loc` gleich `fern`. `DIST.fern` ist absichtlich nicht aufzählbar, damit Karte und Aushang es nicht als Stadtteil sehen. Neue Wendepunkte außerhalb der Stadt gehören in `BEAT_FERN`.

**Selbst festgelegt (bitte prüfen):** Reisezeiten, Rückkehrorte, ein Stein je Reise, Überfälle unterwegs wie in Hafen, Gosse und Tiefe höchstens einmal am Tag.

**Offen:**

- [ ] Endgültige Bilder: Siegelstein und allgemeines Zeichen für Quest-Gegenstände (bisher einfache Linienzeichen in `DING_SVG`)
