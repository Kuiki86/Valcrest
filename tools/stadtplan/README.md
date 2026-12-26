# Stadtplan neu zeichnen

Die Bilder `img/stadtplan_*.webp` entstehen aus diesen Skripten. Vorbild war die frühere gemalte Karte (`img/karte_valcrest.webp`, bis 24.12.2026); die Höhen stammen aus `data/locations/geography-draft.json`.

1. `python3 stadt.py` erzeugt Straßen, Häuser, Fluss und Bezirke (`stadt.pkl`).
2. `python3 zeichnen.py 3600` zeichnet den Plan (`stadtplan.png`). Wahrzeichen stehen in `landmarken.py`.
3. `python3 fertig.py ../..` schreibt Übersicht, vier Kacheln (je unter 700 KB) und Höhenlinien ins Spiel. Der Schritt liest auch `orte.json` (Liste aus `id`, `x`, `y`, `h`) und übernimmt daraus neue Lagen nach `orte.js`.
   Danach `python3 krieg.py ../..`: zeichnet die vier durchsichtigen Kriegsschichten `img/krieg_*.webp` passend zu Häusern und Straßen.

Die Umrisse stehen in `lage.py`: `WALL` Stadtmauer außen, `BORDER` Stadtmauer zwischen Steinbezirk/Gildenring und Gosse, `COAST` Rand der Stadt. Die Gosse liegt außerhalb der Mauer hinter einer Holzpalisade. Handgesetzte Orte und Wahrzeichen behalten die Koordinaten des ersten Entwurfs; `lage.P(x, y)` rechnet sie um. Der Plan misst 1000 × 1280.

Benötigt: numpy, scipy, scikit-image, shapely, networkx, cairocffi, Pillow. Beide Skripte im selben Ordner starten.

Orte, Namen und Übersetzungen stehen **nicht** im Bild, sondern in `data/locations/orte.js`. Wer Straßen oder Wahrzeichen verschiebt, passt dort `x` und `y` an; `node tests/stadtkarte.cjs` prüft das Ergebnis.

## Innenkarten und Ebenen unter der Stadt (`innen/`)

- `stil.py` ist die Zeichenhand: gealtertes Pergament, Tusche, Zinnenmauern mit Tiefe, Fels, Bäume, Dächer. Es baut auf `kit.py` und `plan.py` auf.
- `akademie.py` zeichnet die sechs Geschosse der Magierakademie vom versiegelten Geschoss (−2) bis zum Planetarium (+3, genau über dem Nexus), `wache.py` die Kaserne der Silbernen Lanze und das Gerichtsgebäude, `gebaeude.py` Schloss Valcrest und den Tempel der Zwölf Götter und danach alles zusammen. Räume stehen als Daten da: Umriss, Boden, Kennung aus `orte.js`, Einrichtung. Wände und Türen entstehen daraus.
- `unter.py ../../..` zeichnet Kanalisation, Katakomben und Ruinen. Die Kanäle folgen den Haupt- und Nebenstraßen aus `stadt.pkl`. `LAGE` hält fest, unter welchem Viertel ein Ort liegt. Die Einrichtung der Kammern steht in `kammern.py`.
- `ebenen.py [Ordner]` schreibt aus `gebaeude.json` und `unter.json` die Datei `data/locations/ebenen.js`. Die WebP-Bilder kommen nach `img/`. Die Schriftrolle bleibt im Bild leer, das Spiel setzt den Namen in der gewählten Sprache ein.

`../grenzen.py <Repo>` berechnet aus den Häuserblöcken die gestrichelten Stadtteilgrenzen (`data/locations/stadtteile.svg`).

Ein versiegeltes Geschoss trägt in `ebenen.js` die Felder `x` (Ort, der es öffnet) und `d` (Ort, der verrät, dass es existiert). Katakomben und Ruinen zeigt das Spiel erst, wenn dort ein Ort bekannt ist; Bücher mit Hinweisen stehen in `map-reveal.js` im Feld `b`.

Der Nebel ist kein Bild. `stadtkarte.js` berechnet ihn aus den entdeckten Orten und speichert nichts.
