"""Wo liegt das Bild eines Gegenstands im Rucksack?

Die Bilder sind quadratisch, die Gegenstände belegen 1x2, 1x4, T- oder L-Formen. Dieses Werkzeug misst den Gegenstand
im Bild und schreibt je Gegenstand [Drehung, Seite, Mitte x, Mitte y, gespiegelt] in Feldern der ungedrehten Form.

  python3 -I tools/items/rucksacklage.py formen.json > lage.json
formen.json: [{k: Kennung, sh: Felder, pic: Bilddatei}], aus dem laufenden Spiel gelesen."""
import json, sys
import cv2, numpy as np

# Diagonal gemalte Waffen und Geräte werden aufgerichtet; die Zahl ist die Drehung in Grad (rechts herum).
SCHRAEG = {k: -45 for k in '''dolch kurzschwert langschwert streitaxt hammer speer stab zauberstab kurzbogen IX-A12 IX-F01 IX-F02 IX-F04
IX-F06 IX-F07 IX-F08 IX-F10 ua01 ua02 ua03 ua04 ua06 bp_h05 IX-C13'''.split()}
SCHRAEG |= {'gewehr': 43, 'IX-F11': 128, 'hammer': -38, 'pistole': 24, 'ua05': 24, 'pfeile': -18, 'bp_h09': -48, 'IX-A07': -40, 'IX-H03': -14, 'decke': 6}
SPIEGEL = {'peitsche', 'ua07'}
# Waffen der Ausrüstungswelle (#454): schräg nach oben rechts gemalt, ihre Form liegt quer.
LIEGEND = {k: 45 for k in '''wurfaxt wurfspeer holzknueppel streitkolben hellebarde zweihaender lanze schwerer_knueppel entersaebel langspeer pike
kriegsgabel rapier saebel'''.split()} | {'zweihandaxt': -135}
SCHRAEG |= LIEGEND
# Feinheiten, die sich nicht messen lassen: Faktor, Versatz x, Versatz y
FEIN = {'streitaxt': (1, -.47, 0), 'ua02': (1, 0, 0), 'IX-F10': (1.75, 0, 0), 'IX-F11': (1.75, 0, 0), 'IX-F04': (1.4, 0, 0), 'IX-D09': (1.3, 0, 0),
        'gefaess': (.78, 0, 0), 'IX-C11': (.8, 0, 0), 'bp_h02': (.85, 0, 0), 'umhang': (1.55, 0, 0), 'IX-C20': (1.15, 0, 0), 'IX-C22': (1.15, 0, 0),
        'zweihandaxt': (.97, 0, -.27), 'buckler': (.76, 0, 0), 'hellebarde': (.88, 0, 0)}


def mass(pfad, grad, spiegel):
    b = cv2.imread(pfad, cv2.IMREAD_UNCHANGED)
    if b.shape[2] == 4:  # freigestellt: auf Schwarz legen
        b = np.where(b[:, :, 3:] > 60, np.maximum(b[:, :, :3], 90), 0).astype(np.uint8)
    b = cv2.resize(b, (256, 256), interpolation=cv2.INTER_AREA)
    if spiegel:
        b = b[:, ::-1]
    g = cv2.GaussianBlur(b, (5, 5), 0).max(axis=2).astype(np.float32)
    rand = np.percentile(np.concatenate([g[:9].ravel(), g[-9:].ravel(), g[:, :9].ravel(), g[:, -9:].ravel()]), 60)
    m = (g > max(78, rand + 34)).astype(np.float32)
    M = cv2.getRotationMatrix2D((255.5, 255.5), -grad, 1)
    gross = np.zeros((512, 512), np.float32)
    gross[128:384, 128:384] = m
    m = cv2.warpAffine(gross, M, (512, 512))
    def spanne(p):
        s = np.cumsum(p) / max(p.sum(), 1)
        return np.searchsorted(s, .012), np.searchsorted(s, .988)
    x0, x1 = spanne(m.sum(0)); y0, y1 = spanne(m.sum(1))
    return [(x1 - x0) / 256, (y1 - y0) / 256, ((x0 + x1) / 2 - 256) / 256, ((y0 + y1) / 2 - 256) / 256]


aus = {}
for o in json.load(open(sys.argv[1])):
    F = o['sh']; w = max(c[0] for c in F) + 1; h = max(c[1] for c in F) + 1
    if w == h and len(F) == w * h:
        continue
    k = o['k']; grad = SCHRAEG.get(k, 0); sp = k in SPIEGEL
    bw, bh, cx, cy = mass(o['pic'].split('?')[0], grad, sp)
    quer = k in LIEGEND; lang = grad == -45 or k in ('gewehr', 'IX-F11')
    # lange Dinge passen ganz hinein, breite dürfen seitlich etwas überstehen: das Bild wirkt sonst verloren
    ueber = 1.0 if lang or len(F) < w * h else 1.3
    s = min(.93 * h / bh * (1 if h >= w else ueber), .93 * w / bw * (ueber if h >= w else 1)) if not lang else min(.95 * h / bh, 1.12 * w / bw)
    if quer:
        s = min(.95 * w / bw, (1.12 if h == 1 else .95) * h / bh)
    f, dx, dy = FEIN.get(k, (1, 0, 0)); s *= f
    x = w / 2 - cx * s + dx; y = h / 2 - cy * s + dy
    aus[k] = [grad, round(s, 2), round(x, 2), round(y, 2)] + ([1] if sp else [])
print(json.dumps(aus, separators=(',', ':')))
