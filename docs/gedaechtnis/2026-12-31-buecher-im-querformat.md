# Bücher im Querformat

**Gebaut:** Liegt das Handy quer, zeigt der Buchleser ein einzelnes breites Blatt statt zweier Seiten von unter 100 Pixeln. Alle 84 Bücher öffnen sich so als Buch, vorher 25 nur als einfacher Text. Der Knopf „Lektüre abschließen“ steht neben den Pfeilen. Kapitelüberschriften sind im feinen Kleid wieder braune Tinte statt Gold auf hellem Papier.

**Wo:** `vcFolioMount` in `03-fortschritt-welt.js` (`breit`, `data-mode="wide"` unter 500 Pixel Höhe), Regeln bei `.folio-stage[data-mode="wide"]` in `index.html` und `.folio-flow` in `data/ui-fein.css`. Tests `hafentisch-browser`, `admin-book-browser`

**Fallen:** Das Papier ist der saubere Ausschnitt der linken Seite des jeweiligen Einbands (`--folio-blatt`). Auf dem breiten Blatt gibt es kein umschlagendes Blatt, Tests dürfen nicht darauf warten.

**Selbst festgelegt (bitte prüfen):** breites Blatt ohne Einband, ohne Blätteranimation, höchstens 680 Pixel breit, Schrift 16 Pixel
