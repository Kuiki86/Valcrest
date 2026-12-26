# Siegel in 3D

Quelle von `data/schloss/siegel-platte.webp`, `siegel-fassung.webp` und `siegel-teile.webp`. Eigener Entwurf, gerendert mit Blender als Python-Paket (`bpy` 5.3) und dem Werkzeug aus `tools/schloss-3d`. Den Stein zeichnet das Spiel selbst.

```
python gravur_siegel.py
for n in platte fassung teile; do NUR=$n GR=1120 SPP=56 python r_siegel.py; done
python packen.py ../../data/schloss
```

Zeichenfläche 560 × 560, Mitte 280/280, Bahnen bei Radius 230, 172 und 114. Der Kristall ist farblos; das Spiel tönt ihn.
