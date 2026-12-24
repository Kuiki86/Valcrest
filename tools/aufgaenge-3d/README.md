# Treppen und Rampen in 3D

Quelle der 16 Bilder `assets/combat2/height/{stairs,ramp}-{stone,wood}-{1,2}-{ne,nw}.webp`. Eigener Entwurf nach dem Aussehen der Podeste daneben, modelliert und gerendert mit Blender als Python-Paket (`bpy` 5.3) und `shapely`.

```
GR=.8 SPP=72 python3 aufgaenge.py /tmp/auf
python3 packen.py /tmp/auf ../../assets/combat2/height
```

Die Kamera ist die des Spielfelds: 2:1-Raute, 30 Grad geneigt, ohne Fluchtpunkt. Eine Ebene hebt eine Kachel um 0,45 Kachelhöhen (`GZ_LIFT`). Das Bild ist 1,25 Kacheln breit, die Kachelmitte liegt bei 70 % der Höhe. Wer das ändert, muss `.gzk-step` in `index.html` mitändern.
