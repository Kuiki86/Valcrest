# Schloss in 3D

Quelle der drei Bilder in `data/schloss/` (`schloss-platte.webp`, `schloss-teile.webp`, `schloss-tuer.webp`). Eigener Entwurf, modelliert und gerendert mit Blender als Python-Paket (`bpy` 5.3), `shapely` und `pillow`.

```
python gravur.py
GR=1120 SPP=72 python r_platte.py
GR=1120 SPP=64 python r_teile.py
python packen.py ../../data/schloss
```

Maße in Zeichenflächen-Einheiten (560 × 560): Scherlinie y 312, Kammern x 136 bis 424 im Abstand 72. Wer sie ändert, muss `SY`, `OB` und `kammerX` in `schloss-ansicht.mjs` mitändern.
