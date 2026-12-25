#!/usr/bin/env python3
"""Gerenderte Aufgänge fürs Spiel packen: Farbe und Kontrast an die Podeste daneben angleichen, leicht nachschärfen, als WebP sichern.

Aufruf: python3 packen.py RENDERORDNER ../../assets/combat2/height
"""
import glob
import os
import sys

import cv2
import numpy as np
from PIL import Image


def lab(rgb):
    return cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)


def kennwerte(l, a):
    m = (a > 250) & (l[..., 1] > -2)         # ohne Gras und Moos
    p = l[m]
    return p.mean(0), p.std(0)


quelle, ziel = sys.argv[1:3]
for f in sorted(glob.glob(os.path.join(quelle, '*.png'))):
    name = os.path.basename(f)[:-4]
    art = name.split('-')[1]
    b = np.array(Image.open(f).convert('RGBA'))
    l = lab(b[..., :3])
    m1, s1 = kennwerte(l, b[..., 3])
    if art == 'iron':                        # zu Eisen gibt es kein Podest: nur dunkler und kräftiger
        m2, s2 = m1 * (.72, 1, 1), s1 * 1.35
    else:
        v = np.array(Image.open(os.path.join(ziel, art + '-1.webp')).convert('RGBA'))
        m2, s2 = kennwerte(lab(v[..., :3]), v[..., 3])
    g = np.clip(s2 / s1, .85, 1.35)
    n = (l - m1) * g + m2
    n = np.clip(cv2.cvtColor(n.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1)
    n = np.clip(n + .55 * (n - cv2.GaussianBlur(n, (0, 0), 1.1)), 0, 1)
    b[..., :3] = (n * 255).round()
    Image.fromarray(b).save(os.path.join(ziel, name + '.webp'), quality=88, alpha_quality=100, method=6)
    print(name, 'Helligkeit', m1.round(1), '->', m2.round(1))
