# Bosse, Paket 1

**Gebaut:** Sieben Bosse mit je drei Abschnitten, angesagten Angriffen und zweitem Ende: Eisenbart, Kurbelkopf, Gorrak, Stille Klinge, Rattenkönig, Oberhaupt des Verschwörerhauses, Kern der Anlage. Dazu die neue Herkunft des Blobs. Entscheidung 239.

**Wo:** `data/app/04v-bosse-eins.js` (Technik: `BOSSNEU`, `bossNeuZug`, `bossDroht`, `bossBereich`, `bossRuft`, `bossRede`, `bossSchalten`), `data/app/04w-bosse-finale.js` (`bossFinaleDM`, `bossListe`, `BOSS_BILD`), Regeln und Messwerte in `integration/npc-encounter/bosse/PAKET-1.md`, Auswahl für die nächsten in `PAKET-2.md`. Tests `boss-paket-eins`, `boss-paket-finale`, `npc-gegner-browser`.

**Fallen:** Neue Bossangriffe müssen `rolleWeicht` fragen, sonst fällt das Talent Ausweichrolle weg (steckt in `bossBereich`). Ein neuer Boss braucht nur einen Eintrag in `BOSSDEF` und `BOSSNEU`. `heroAct` ruft `endCheck` nicht, solange noch ein Gegner lebt; deshalb läuft `bossProbe` in `over`. Sonst schlägt das Gefolge nach der Niederlage noch zu. Der Zielring verrät Trugbilder, wenn man ihn nicht mitwürfelt. Wer im Browsertest `Math.random` festhält, bekommt doppelte Kennungen für Gegenstände.

**Selbst festgelegt (bitte prüfen):** alle Zahlen und Texte; Gefolge halbe Stufe und halber Schaden; Professor steigt auch nach einem vernichtenden Treffer aus.

**Offen:**
- [ ] Eigene Bilder für Rattenkönig, Corvus, Hedda, Balthas, Odilia, Kern und den Professor zu Fuß (bis dahin Platzhalter)
- [x] Paket 2 nach der Auswahl des Autors bauen
