#!/usr/bin/env python3
"""Schwarze Reste am Rand der Figurenbilder entfernen.

Die Figuren wurden vor schwarzem Hintergrund ausgeschnitten; zwischen Locken und als gezackter Saum blieb Schwarz stehen.
Vom durchsichtigen Rand aus wird dunkles Pixel für Pixel verfolgt (begrenzte Tiefe). Dort gilt: Farbe = Deckkraft x Motiv,
also wird die Deckkraft aus der Helligkeit bestimmt und die Motivfarbe zurückgerechnet. Im Haarbereich reicht die Verfolgung
tiefer, darunter nur wenige Pixel, damit schwarze Kleidung erhalten bleibt.

Aufruf: python3 tools/figuren-freistellen.py QUELLE ZIEL.webp
"""
import sys

import cv2
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd


# bodenlange schwarze Röcke; Figur 2 mit Ohrringen (Kieferlinie nicht anfassen)
ROECKE = ('saphir', 'schnallengewand')
OHRRINGE = ('amethyst', 'crop', 'mondsichel', 'rueschenkorsage', 'satin', 'schwarze_spitze')


def repair(a, front2):
    """Winzige Löcher schließen; bei Figur 2 (vorn) die gepunktete Schnittlinie an Kiefer und Hals entfernen."""
    lab, n = nd.label(a[..., 3] < 128)
    size = nd.sum(np.ones_like(lab), lab, range(n + 1))
    hole = (size[lab] < 40) & (lab > 0)
    bad = nd.binary_dilation(hole, iterations=1)
    if front2:
        ys, xs = np.where((a[..., 3] > 20).any(1))[0], np.where((a[:, :, 3] > 20).any(0))[0]
        k = (ys[-1] - ys[0]) / 1470
        y, x = ys[0] + int(130 * k), (xs[0] + xs[-1]) // 2
        box = (slice(y, y + int(62 * k)), slice(x - int(72 * k), x - int(22 * k)))
        g = a[..., :3].max(-1)
        close = nd.grey_closing(g, (5, 5))
        skin = (close > 88) & (a[..., 0] > a[..., 2])
        line = np.zeros_like(bad)
        line[box] = ((close - g > 16) & skin)[box]
        bad |= nd.binary_dilation(line)
    if bad.any():
        idx = nd.distance_transform_edt(bad, return_distances=False, return_indices=True)
        fill = a[idx[0], idx[1]]
        smooth = np.dstack([nd.uniform_filter(fill[..., c], 3) for c in range(4)])
        a = np.where(bad[..., None], smooth, a)
        a[hole, 3] = 255
    return a


def mend(a, name):
    """Risse in schwarzem Stoff schließen: durchsichtige Stellen, die von dunklem Stoff eingefasst sind."""
    al = a[..., 3]
    ys, xs = np.where((al > 20).any(1))[0], np.where((al > 20).any(0))[0]
    top, h = ys[0], ys[-1] - ys[0]
    yy, xx = np.mgrid[:al.shape[0], :al.shape[1]]
    rel, cx = (yy - top) / h, (xs[0] + xs[-1]) / 2
    rock = any(n in name for n in ROECKE)
    area = (rel > .34) & (rel < (.92 if rock else .5)) & (np.abs(xx - cx) < (np.where(rel < .56, .095, .15) if rock else .075) * h)
    cloth = (al > 200) & (a[..., :3].max(-1) < 78) & (a[..., 0] - a[..., 2] < 34) & area
    # vorn offene Röcke: nur feine Risse, zwischen den Beinen bleibt frei
    rad = int((.017 if rock and '_back' in name else .005 if rock else .034 if 'crop' in name else .02) * h)
    y, x = np.ogrid[-rad:rad + 1, -rad:rad + 1]
    disc = (x * x + y * y <= rad * rad).astype(np.uint8)
    closed = cv2.morphologyEx(cloth.astype(np.uint8), cv2.MORPH_CLOSE, disc) > 0
    gap = closed & (al < 250) & area
    if not gap.any():
        return a
    gap = nd.binary_dilation(gap, iterations=2) & (closed | (al < 250)) & area
    # Farbe aus dem Stoff ringsum, nicht aus der Haut
    src = np.where((cloth & ~gap)[..., None], a[..., :3], 0)
    w = (cloth & ~gap).astype(np.float32)
    num = np.dstack([cv2.GaussianBlur(src[..., c].astype(np.float32), (0, 0), 9) for c in range(3)])
    den = cv2.GaussianBlur(w, (0, 0), 9)[..., None]
    a = a.copy()
    a[..., :3] = np.where(gap[..., None] & (den > 1e-3), num / np.maximum(den, 1e-3), a[..., :3])
    a[..., 3] = np.where(gap, 255, al)
    return a


def clean(im, name):
    a = repair(np.asarray(im.convert('RGBA')).astype(np.float32), name.endswith('_w2') and '_back' not in name and not any(o in name for o in OHRRINGE))
    a = mend(a, name)
    rgb, al = a[..., :3], a[..., 3]
    ys, xs = np.where(al.max(1) > 20)[0], np.where(al.max(0) > 20)[0]
    top, h = ys[0], ys[-1] - ys[0]
    k = h / 1400  # Maße gelten für eine 1400 px hohe Figur
    yy, xx = np.mgrid[:al.shape[0], :al.shape[1]]
    rel = (yy - top) / h
    head = al[top:top + int(.1 * h)] > 200
    cx = np.where(head.any(0))[0].mean()
    red = name.endswith('_w')
    mx = rgb.max(-1)
    # Haarbereich: oberhalb der Schultern, ohne den Hals (dort sitzen schwarze Kragen)
    neck = (rel > .118) & (np.abs(xx - cx) < (.034 if '_back' in name else .042) * h)
    hair = (rel < (.15 if 'katzen' in name else .185)) & ~neck
    lo, hi = (10, 46) if red else (12, 32)
    # unterhalb der Haare nur den schmalen, wirklich schwarzen Saum
    lo, hi, top_ = (np.where(hair, v, b) for v, b in ((lo, 5), (hi, 18), (90 if red else 54, 34)))
    deep, thin = (46, 3) if red else (26, 3)
    out = al < 8
    # ganz umschlossene schwarze Felder zwischen Locken und Zopf (nicht im Gesicht)
    if red:
        lab, n = nd.label((mx < 13) & hair & ~out & ((np.abs(xx - cx) > .045 * h) | (rel < .02)))
        size = nd.sum(np.ones_like(lab), lab, range(n + 1))
        out = out | ((size[lab] > 90 * k * k) & (lab > 0))
    dark = (mx < hi) | out
    limit = np.where(hair, deep * k, thin * k)
    dist = np.full(al.shape, 1e9, np.float32)
    reach = out.copy()
    dist[out] = 0
    grow = nd.generate_binary_structure(2, 1)
    for step in range(1, int(deep * k) + 2):
        new = nd.binary_dilation(reach, grow) & dark & ~reach & (limit >= step)
        if not new.any():
            break
        reach |= new
        dist[new] = step
    zone = nd.binary_dilation(reach, nd.generate_binary_structure(2, 2), iterations=2) & (al > 0)
    t = np.clip((mx - lo) / (top_ - lo), 0, 1)
    want = t * t * (3 - 2 * t)
    full = np.where(reach, want, np.where(zone, np.maximum(want, .55), 1))
    alpha = np.where(out, 0, np.minimum(al / 255, full))
    # winzige lose Reste entfernen, Treppenkanten glätten
    lab, n = nd.label(alpha > .25)
    size = nd.sum(np.ones_like(lab), lab, range(n + 1))
    alpha[(size[lab] < 60 * k * k) & (lab > 0)] = 0
    soft = nd.gaussian_filter(alpha, .8)
    edge = nd.binary_dilation(alpha < .98, iterations=2)
    alpha = np.where(edge, np.minimum(soft, alpha + .25), alpha)
    # Motivfarbe: Schwarzanteil herausrechnen; ganz dünne Stellen übernehmen die Farbe des nächsten deckenden Pixels
    solid = (alpha > .85) & (mx > hi)
    idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    near = rgb[idx[0], idx[1]]
    un = np.clip(rgb / np.maximum(full, .2)[..., None], 0, 255)
    w = np.clip(alpha, 0, 1)[..., None]
    col = np.where((zone | reach)[..., None], un * w + near * (1 - w), rgb)
    res = np.dstack([np.clip(col, 0, 255), alpha * 255]).round().astype(np.uint8)
    return Image.fromarray(res, 'RGBA')


if __name__ == '__main__':
    import os
    src, dst = sys.argv[1:3]
    clean(Image.open(src), os.path.splitext(os.path.basename(dst))[0]).save(dst, 'WEBP', quality=90, alpha_quality=100, method=6)
