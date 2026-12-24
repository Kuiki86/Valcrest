# Stadtplan neu zeichnen

Die Bilder `img/stadtplan_*.webp` entstehen aus diesen Skripten. Vorbild ist die gemalte Karte `img/karte_valcrest.webp`; die Höhen stammen aus `data/locations/geography-draft.json`.

1. `python3 stadt.py` erzeugt Straßen, Häuser, Fluss und Bezirke (`stadt.pkl`).
2. `python3 zeichnen.py 3600` zeichnet den Plan (`stadtplan.png`). Wahrzeichen stehen in `landmarken.py`.
3. `python3 fertig.py ../..` schreibt Übersicht, vier Kacheln (je unter 700 KB) und Höhenlinien ins Spiel. Der Schritt liest auch `orte.json` (Liste aus `id`, `x`, `y`, `h`) und übernimmt daraus neue Lagen nach `orte.js`.

Die Umrisse stehen in `lage.py`: `WALL` Stadtmauer außen, `BORDER` Stadtmauer zwischen Steinbezirk/Gildenring und Gosse, `COAST` Rand der Stadt. Die Gosse liegt außerhalb der Mauer hinter einer Holzpalisade. Handgesetzte Orte und Wahrzeichen behalten die Koordinaten des ersten Entwurfs; `lage.P(x, y)` rechnet sie um. Der Plan misst 1000 × 1280.

Benötigt: numpy, scipy, scikit-image, shapely, networkx, cairocffi, Pillow. Beide Skripte im selben Ordner starten.

Orte, Namen und Übersetzungen stehen **nicht** im Bild, sondern in `data/locations/orte.js`. Wer Straßen oder Wahrzeichen verschiebt, passt dort `x` und `y` an; `node tests/stadtkarte.cjs` prüft das Ergebnis.

## Innenkarten und Ebenen unter der Stadt (`innen/`)

- `gebaeude.py` zeichnet die Stockwerke von Schloss Valcrest, Tempel der Zwölf Götter und Magierakademie. Räume stehen dort als Daten: Umriss, Boden, Kennung aus `orte.js`, Einrichtung. Wände und Türen entstehen daraus.
- `unter.py ../../..` zeichnet Kanalisation, Katakomben und Ruinen. Die Kanäle folgen den Straßen aus `stadt.pkl`. Die Gangpunkte landen in `unter.json`.
- `ebenen.py` schreibt aus beidem `data/locations/ebenen.js`. Die WebP-Bilder kommen nach `img/`.

Der Nebel ist kein Bild. `stadtkarte.js` berechnet ihn aus den entdeckten Orten und speichert nichts.
