# Feste Boss-Echos

**Gebaut:** Der Blob und die sechzehn Bosse aus Paket 1 und 2 haben je zwei feste Echos. Nach dem Sieg fällt mit zusammen 25 % höchstens eines davon. Entscheidung 243.

**Wo:** `BOSS_ECHOS`, `bossEchos`, `bossEchoWurf` in `data/app/04-kampf.js` (vor `pickSig`), gerufen in `victory`. Test: `boss-paket-finale`.

**Fallen:** Ein neuer Boss in `BOSSNEU` braucht auch einen Eintrag in `BOSS_ECHOS`, sonst wird der Test rot. `e.sig` bleibt zufällig, weil es dem Gegner auch im Kampf Kräfte gibt; bei diesen Bossen entscheidet es nur nicht mehr über die Beute.

**Selbst festgelegt (bitte prüfen):** Kennt der Held eines der beiden Echos, gehen die vollen 25 % an das andere. Zuordnung für die neun Bosse aus Paket 2.

**Offen:** nichts.
