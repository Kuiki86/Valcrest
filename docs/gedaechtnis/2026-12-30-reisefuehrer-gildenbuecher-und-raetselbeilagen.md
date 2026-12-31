# Reiseführer, Gildenbücher und Rätselbeilagen

**Gebaut:** Zwölf neue Bände im Bücherregal (Reiseführer I bis X, Gildenbücher I und II), 100 Ortsbilder, Tierzeichnungen auf 41 Titelseiten. Dazu fünf Beilagen, deren Rätsel im vorhandenen Rätselfenster läuft und die je ein Echo geben. PRs #517 und #519, Entscheidungen 233 und 234.

**Wo:** `03-fortschritt-welt.js` (`LIB_BOOKS`, `libText`, `libTier`, `libRaetsel`, `libEdOffen`), `06-nebengeschichten-raetsel.js` (`bk` in `pzNew` und `pzFinish`), `special-editions.json`, `tools/wege/`, Tests `reisefuehrer-browser`, `beilagen-browser`

**Fallen:** Chattys Buch-PRs bringen einen zweiten Buchleser mit, der nicht startet; nur Texte und Bilder übernehmen. Seine Bildtafeln III bis IX waren beschädigt, die heilen Ausschnitte liegen in `assets/wege/`. Die Texte enthalten Redaktionsnotizen und Namen von Geheimrezepten, beides muss vor dem Einbau heraus. Keine Bände ins Haus der Abschriften legen: dort stehen die verbotenen Folianten, und mehr als drei Bücher zeigt das Regal nicht.

**Selbst festgelegt (bitte prüfen):** alle Fundorte; gelesene Reiseführer machen ihre Orte als Hörensagen bekannt (bestätigt, 249); „Die siebte Glocke“ nur im Erwachsenenmodus; die vier letzten Zeilen in „Die Schicht unter der Schicht“.

**Offen:**
- [x] Gildenbücher III bis VI aus #514 einbauen (kamen erst nach #517 dazu)
- [x] Band I als Preis am Spieltisch im Hafen
- [ ] Bilder für Schrottkathedrale und Jahrmarktplatz
