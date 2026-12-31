# Bossbilder des Autors

**Gebaut:** Alle 18 Bilder des Autors statt der Platzhalter: 14 Bosse, Sarg der Baronin, Wurzelanker, die Evakuiererin ohne Kind und eine ältere Barrikadenläuferin. Beide Frauen kommen damit wieder als Gegnerinnen vor (`NPC_NUR_MANN` ist weg).

**Wo:** `img/gegner_*.webp` (384 × 384), Zuordnung in `BOSS_BILD` (`data/app/04w-bosse-finale.js`, `04y`, `04z`).

**Fallen:** `imgUrl` kennt nur Bilder aus der Liste `IMGS`. Der Weg über `BOSS_BILD` braucht diesen Eintrag nicht. Wer ein Bild unter `img/npc/` tauscht, muss die Prüfsumme in `group-g/portrait-manifest.json` nachziehen.

**Selbst festgelegt (bitte prüfen):** Das Bild vom Kern ist enger ausgeschnitten, damit der Kristall auch klein zu erkennen ist.

**Offen:**
- [ ] Technik: Im Kampf ragt das Schild „BOSS“ oder „ELITE“ über die Stufe („BOSSSt. 12“). `.bt-tier` wird schmaler als sein Text. Handys bis 430 px, altes und feines Kleid; ab 768 px stimmt es
