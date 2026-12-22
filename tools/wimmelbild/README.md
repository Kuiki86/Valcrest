# Suchbilder für Oculus Venatoris

Eigene Zeichnungen für Valcrest (Entscheidung 98), dazu die vorhandenen Bäume, Büsche, Felsen und Pilze aus `assets/`.

- `paint.py`: Pinsel, `motifs.py`: Tiere und Pflanzen, `scene.py`: Wald, Verstecke und Trefferkarten.
- `python3 scene.py` erzeugt alle neun Bilder, `python3 scene.py 0.1` nur Stufe I, Bild 2. Benötigt `cairocffi`, `numpy` und `Pillow`; Pfade stehen am Anfang von `scene.py`.
- Jedes Motiv bleibt zu einem Mindestanteil sichtbar (Stufe I 55 %, II 42 %, III 34 %). Zu dichte Verdeckung entfernt das Skript.
- `assets/wimmelbild/szenen.json` enthält je Bild die sichtbaren Felder der Motive (10 × 10 Bildpunkte, zeilenweise gekürzt).
