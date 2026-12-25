# Treppen, Rampen und Leitern in 3D

Quelle der 20 Bilder `{stairs,ramp}-{stone,wood}-{1,2}-{ne,nw}.webp` und `ladder-{wood,iron}-2-{ne,nw}.webp` in `assets/combat2/height`. Die flache Treppe ist eine halbe Kachel lang, Leitern gibt es nur für zwei Ebenen. Eigener Entwurf nach dem Aussehen der Podeste daneben, modelliert und gerendert mit Blender als Python-Paket (`bpy` 5.3) und `shapely`.

```
GR=.8 SPP=72 python3 aufgaenge.py /tmp/auf
python3 packen.py /tmp/auf ../../assets/combat2/height
```

Die Kamera ist die des Spielfelds: 2:1-Raute, 30 Grad geneigt, ohne Fluchtpunkt. Eine Ebene hebt eine Kachel um 0,45 Kachelhöhen (`GZ_LIFT`). Das Bild ist 1,25 Kacheln breit, die Kachelmitte liegt bei 70 % der Höhe. Wer das ändert, muss `.gzk-step` in `index.html` mitändern.
