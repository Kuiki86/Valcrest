# Eigene Schriften

**Gebaut:** Cinzel, Spectral und Inter liegen beim Spiel und kommen nicht mehr von Google. Sie sind auch ohne Netz da, und beim Start geht keine Anfrage mehr an Google. Aussehen unverändert.

**Wo:** `assets/fonts/` (mit freien Lizenzen), `@font-face` am Anfang von `index.html`, Liste in `sw.js`. Prüfung in `ui-fein-browser`

**Fallen:** Die Tests sperren fremde Adressen und liefen deshalb bisher mit Ersatzschriften. Mit den echten zeigte sich: Der Einband der neuen Sonderausgabe war auf dem Handy zu voll, das Buch öffnete sich nur als einfacher Text. Lange Titel werden jetzt etwas kleiner, danach entfällt die längste Zeile im Kleingedruckten (`vcFolioPaginate`). Auch der Knopf „Rechts“ im Übungskampf „Der letzte Schlag“ stand auf schmalen Handys über. Kommt die Schrift erst nach dem Buch an, wird neu umbrochen.

**Offen:**
- [ ] Technik: Handy quer ist eine Buchseite nur 73 bis 98 Pixel breit. 25 von 84 Büchern öffnen sich dort als einfacher Text; besser wäre dort eine einzelne Seite
