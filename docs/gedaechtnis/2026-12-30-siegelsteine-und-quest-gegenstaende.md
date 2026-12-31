# Siegelsteine und Quest-Gegenstände

**Gebaut:** Untertab „Quest-Gegenstände“ im Rucksack; Reisen aus der Stadt nur mit Siegelstein (Entscheidung 235).

**Wo:** `data/app/08zb-siegelsteine.js` (`S.dinge`, `S.reise`, `dingGeben`, `siegelGeben`, `reiseVon`, `reiseAnwenden`, `grenzeDM`, `vcQuestBag`), Haken in `locDM`, `applyEffects`, `arcPrompt`. Test: `siegelsteine-browser`.

**Fallen:** Unterwegs ist `S.loc` gleich `fern`. `DIST.fern` ist absichtlich nicht aufzählbar, damit Karte und Aushang es nicht als Stadtteil sehen. Neue Wendepunkte außerhalb der Stadt gehören in `BEAT_FERN`.

**Nebenbei behoben (80 Züge mit Tarin):** Nach dem Tod wurde nicht mehr gespeichert, weil `respawn` die Revision zurückdrehte; sie läuft jetzt nie zurück. Im Todesfenster neu geladen: Das Fenster kommt wieder (`case 'continue'`). Test: `rc11-edgecases-browser`.

**Vom Autor bestätigt (251):** Reisezeiten, ein Stein je Reise. Das Portal gibt es erst nach dem ersten Band.

**Selbst festgelegt (bitte prüfen):** Rückkehrorte, Überfälle unterwegs wie in Hafen, Gosse und Tiefe höchstens einmal am Tag.

**Offen:**

- [ ] Endgültige Bilder: Siegelstein und allgemeines Zeichen für Quest-Gegenstände (bisher einfache Linienzeichen in `DING_SVG`)
