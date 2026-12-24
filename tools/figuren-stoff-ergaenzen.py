#!/usr/bin/env python3
"""Beschädigte Kleidung der Figurenbilder aus dem unbeschädigten Original wiederherstellen.

Beim Freistellen vor schwarzem Hintergrund gingen Teile dunkler Kleidung verloren. Im Original liegt der Stoff messbar über
dem fast exakt schwarzen Hintergrund. Das Original wird passgenau über das Spielbild gelegt (Merkmalspunkte, Verschiebung und
Maßstab) und liefert in den unten genannten Stoffbereichen Form und Farbe der fehlenden Stellen. Alles andere bleibt.

Aufruf: python3 tools/figuren-stoff-ergaenzen.py ORIGINAL.png SPIELBILD.webp ZIEL.webp   (Bereich nach dem Namen des Spielbilds)
"""
import os
import sys

import cv2
import numpy as np
from scipy import ndimage as nd

# Stoffbereich je Bild: x0, y0, x1, y1 im Spielbild und Helligkeit, ab der etwas Stoff ist (0 = alles zwischen den Außenkanten)
ROCK = [(300, 860, 730, 1470, 1.7), (400, 700, 630, 870, 1.7)]
BEREICHE = {
    'saphir_schwarz_silber_w': ROCK, 'saphir_schwarz_silber_w2': ROCK,
    'schnallengewand_schwarz_w': ROCK, 'schnallengewand_schwarz_w2': ROCK,
    'schnallengewand_schwarz_back_w': ROCK + [(345, 700, 690, 870, 1.7)], 'schnallengewand_schwarz_back_w2': ROCK + [(345, 700, 690, 870, 1.7)],
    'standard_schwarz_gold_back_w': [(430, 780, 600, 1420, 1.7)], 'standard_schwarz_gold_back_w2': [(430, 780, 600, 1420, 1.7)],
    'schwarz_gold_w': [(270, 890, 760, 1385, 0), (440, 760, 640, 890, 0)],
    'elfenbein_gold_w': [(630, 840, 770, 1400, 42)],
    'crop_back_w': [(390, 700, 650, 800, 5)], 'crop_back_w2': [(380, 690, 650, 800, 5)],
}


def passung(rgb, b):
    """Lage des Originals im Spielbild."""
    al = b[..., 3:] / 255.
    ga = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY)
    gb = cv2.cvtColor((b[..., :3] * al).astype(np.uint8), cv2.COLOR_BGR2GRAY)
    s = cv2.SIFT_create(4000)
    k1, d1 = s.detectAndCompute(ga, None)
    k2, d2 = s.detectAndCompute(gb, None)
    m = [x for x, y in cv2.BFMatcher().knnMatch(d1, d2, k=2) if x.distance < .7 * y.distance]
    return cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in m]), np.float32([k2[x.trainIdx].pt for x in m]), ransacReprojThreshold=2)[0]


def gross(mask, n):
    lab, k = nd.label(mask)
    size = nd.sum(np.ones_like(lab), lab, range(k + 1))
    return (size[lab] >= n) & (lab > 0)


def ergaenzen(rgb, b, name, m=None):
    """Liefert das reparierte Bild und die Maske der ergänzten Stellen."""
    h, w = b.shape[:2]
    m = passung(rgb, b) if m is None else np.array(m)
    q = cv2.warpAffine(rgb, m, (w, h), flags=cv2.INTER_AREA if np.hypot(m[0, 0], m[0, 1]) < 1 else cv2.INTER_CUBIC)
    al = b[..., 3].astype(np.float32)
    hell = q.max(-1).astype(np.float32)
    fehlt = np.zeros((h, w), bool)
    for x0, y0, x1, y1, ab in BEREICHE[name]:
        feld = np.zeros((h, w), bool)
        feld[y0:y1, x0:x1] = True
        if ab:
            stoff = cv2.GaussianBlur(hell, (0, 0), 2 if ab < 10 else .8) > ab
            stoff = cv2.morphologyEx(stoff.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
            stoff = ~gross(~stoff, 500)          # tiefe Falten sind ganz schwarz, aber vom Stoff umschlossen
            if ab < 10:                          # das Weichzeichnen trägt über den Rand hinaus, dort zählt das scharfe Bild
                stoff = nd.binary_erosion(stoff, iterations=6) | (stoff & (cv2.GaussianBlur(hell, (0, 0), .8) > 14))
        else:
            stoff = np.zeros((h, w), bool)
            for y in range(y0, y1):
                x = np.where(al[y, x0:x1] > 128)[0]
                if len(x):
                    stoff[y, x0 + x[0]:x0 + x[-1] + 1] = True
        neu = stoff & feld & (al < 250)
        # der weiche Schein um Haut und Hände ist nur ein schmaler Saum, fehlender Stoff ist breiter
        kern = gross(cv2.morphologyEx(neu.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0, 50)
        if kern.any():
            fehlt |= nd.binary_dilation(kern, iterations=6, mask=neu)
    # feine Reste zwischen Ergänztem und Vorhandenem schließen
    ganz = fehlt | (al > 200)
    zu = cv2.morphologyEx(ganz.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) > 0
    fehlt |= zu & ~ganz & nd.binary_dilation(fehlt, iterations=6)
    fehlt |= nd.binary_dilation(fehlt, iterations=3) & (al > 5) & (al < 255)
    a = b.astype(np.float32).copy()
    nah = np.clip(cv2.GaussianBlur(nd.binary_dilation(fehlt, iterations=2).astype(np.float32), (0, 0), 1.2), 0, 1)[..., None]
    a[..., :3] = q * nah + a[..., :3] * (1 - nah)
    na = np.where(fehlt, 255, al)
    rand = nd.binary_dilation(fehlt, iterations=2) & (na > 0)
    a[..., 3] = np.where(rand, np.minimum(na, cv2.GaussianBlur(na, (0, 0), .9) * 1.15), na)
    return np.clip(a, 0, 255).round().astype(np.uint8), fehlt


def speichern(bild, ziel):
    from PIL import Image
    Image.fromarray(cv2.cvtColor(bild, cv2.COLOR_BGRA2RGBA), 'RGBA').save(ziel, 'WEBP', quality=90, alpha_quality=100, method=6)


if __name__ == '__main__':
    src, spiel, ziel = sys.argv[1:4]
    name = os.path.splitext(os.path.basename(spiel))[0].replace('char_uw_', '')
    bild, neu = ergaenzen(cv2.imread(src), cv2.imread(spiel, cv2.IMREAD_UNCHANGED), name)
    speichern(bild, ziel)
    print(ziel, 'ergänzt:', int(neu.sum()), 'Bildpunkte')
