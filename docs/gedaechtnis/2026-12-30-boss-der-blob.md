# Boss: Der Blob

**Gebaut:** Der Blob hat drei Phasen mit Ansagen (Säureschwall, Brocken, Verschlingen), Schwächen gegen Feuer und Frost und ein zweites Ende: Der Held ruft den alten Wim beim Namen und erlöst ihn. Entscheidung 236.

**Wo:** `data/app/04u-boss-blob.js` (`blobZug`, `blobRein`, `blobRuf`), Regeln in `integration/npc-encounter/bosse/BLOB.md`, Tests `boss-blob` und ein Abschnitt in `npc-gegner-browser`.

**Fallen:** `bossAct` ruft für ihn nur `blobZug`, und das gibt immer `true` zurück. Dadurch gelten Kraftangriff, Raserei und Gefolge der übrigen Bosse nicht. Säure und Schleim liegen wie alle Bodenfelder in `c.npcBoden`. `blobProbe` läuft vor jeder Prüfung auf das Kampfende, sonst bliebe der Held festgesetzt.

**Selbst festgelegt (bitte prüfen):** alle Zahlen und die Texte zur Erlösung, siehe BLOB.md.

**Offen:**
- [ ] Die anderen vier Bosse (Stille Klinge, Eisenbart, Kurbelkopf, Gorrak) haben noch die einfachen alten Regeln
