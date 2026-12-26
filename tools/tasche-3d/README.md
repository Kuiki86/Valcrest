# Beutel in 3D

Quelle der Bilder `data/tasche/tasche-*.webp`: der Beutel am Gürtel (Schritt 1) und der Blick hinein (Schritt 2). Eigener Entwurf, gerendert mit Blender als Python-Paket (`bpy` 5.3) und dem Werkzeug aus `tools/schloss-3d`.

```
for n in grund vorn klappe hand; do NUR=$n GR=1120 SPP=48 python r_huefte.py; done
for n in innen teile griff; do NUR=$n GR=1120 SPP=48 python r_innen.py; done
python packen.py ../../data/tasche
```

Zeichenfläche 560 × 560. Die Ausschnitte in `packen.py` und `EBENE` in `tasche-ansicht.mjs` gehören zusammen, ebenso die Felder von `teile` und `ZELLE`.
