# Bosse, Paket 2

**Gebaut:** Neun Bosse mit den vom Autor gewählten Mechaniken: Baronin, Vollendeter, Rattenfänger, Kopfloser Reiter, Nachtfürst, Wächter von Niewinter, General, Wurzelkönig, Glockenzehrer. Fast alle haben einen friedlichen Weg. Entscheidung 242.

**Wo:** `data/app/04x-bosse-nacht.js`, `data/app/04y-bosse-tiefe.js`, Hinweise an den Spielleiter in `04w` (`bossEreignisDM`, `bossFinaleDM`), Bestiarium über `MON_BOSS` in `bestFight`. Regeln und Messwerte in `integration/npc-encounter/bosse/PAKET-2.md`, Test `boss-paket-zwei`.

**Fallen:** Dinge auf dem Feld (Sarg, Anker) sind Gegner mit `bossDing`: angreifbar, handeln nicht, zählen nicht als Gefolge. Knöpfe in `taten` mit `frei` kosten keine Runde. Alles, was einen Boss aussetzen lässt, braucht eine Pause (`b.cd`), sonst ist er dauerhaft gelähmt. Beim Nachtfürsten steht `ende` fest, denn das erste Ende in der Liste ist der Blutbund.

**Selbst festgelegt (bitte prüfen):** alle Zahlen und Texte; Wurzelkönig in der Hainmauer statt im Messingviertel; beide Bestiariumswesen sind jetzt Bosse; beim Sieg mit Gewalt überlebt Tamberlin nicht zwingend, das bleibt der Erzählung überlassen.

**Offen:**
- [ ] Eigene Bilder für Wächter, General, Wurzelkönig, Glockenzehrer, Sarg und Wurzelanker (bis dahin Platzhalter)
- [x] Paket 3: Naevyra, Paradoxritter, Gefäß des Dreizehnten
