# Stadtplan neu zeichnen

Die Bilder `img/stadtplan_*.webp` entstehen aus diesen Skripten. Vorbild ist die gemalte Karte `img/karte_valcrest.webp`; die Höhen stammen aus `data/locations/geography-draft.json`.

1. `python3 stadt.py` erzeugt Straßen, Häuser, Fluss und Bezirke (`stadt.pkl`).
2. `python3 zeichnen.py 3600` zeichnet den Plan (`stadtplan.png`). Wahrzeichen stehen in `landmarken.py`.
3. Verkleinern auf 1000 px (`stadtplan_uebersicht.webp`) und in vier Kacheln zu 1802 px mit 4 px Überlappung schneiden (`stadtplan_1` bis `_4`, WebP-Qualität 80).

Benötigt: numpy, scipy, scikit-image, shapely, networkx, cairocffi, Pillow. Beide Skripte im selben Ordner starten.

Orte, Namen und Übersetzungen stehen **nicht** im Bild, sondern in `data/locations/orte.js`. Wer Straßen oder Wahrzeichen verschiebt, passt dort `x` und `y` an; `node tests/stadtkarte.cjs` prüft das Ergebnis.
