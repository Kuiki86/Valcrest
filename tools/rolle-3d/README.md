# Übungshof der Ausweichrolle

Quelle der Bilder in `assets/ausweichrolle/` (Entscheidung 163). Eigene Modelle, gerendert mit Blender als Python-Paket (`bpy` 5.3); die Höfe entstehen aus den vorhandenen Bezirksbildern und den gemalten Kampfböden.

```
SPP=80 GR=620 python teile.py /tmp/r3d/
python packen.py /tmp/r3d ../../assets/ausweichrolle
python hof.py ../.. ../../assets/ausweichrolle
```

`HOR` (Horizont) in `hof.py` muss zu `HOR` in `data/rolle/rolle-ansicht.mjs` passen. Die Heldenfigur kommt aus `img/char_*` und wird im Spiel von `data/rolle/figur.mjs` bewegt.
