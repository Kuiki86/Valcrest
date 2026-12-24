"""Writes the finished plan into the game: overview, four tiles, contour lines, place positions."""
import sys, json, re, pickle, io, math
import numpy as np
from PIL import Image
from lage import HG
R = sys.argv[1].rstrip('/')
im = Image.open('stadtplan.png').convert('RGB'); w, h = im.size
def save(i, n, q):
    while True:
        b = io.BytesIO(); i.save(b, 'WEBP', quality=q, method=6)
        if len(b.getvalue()) < 690*1024: break
        q -= 2
    open(f'{R}/img/stadtplan_{n}.webp', 'wb').write(b.getvalue()); print(n, i.size, len(b.getvalue())//1024, 'KB, Qualität', q)
save(im.resize((1000, HG), Image.LANCZOS), 'uebersicht', 84)
a, b = w//2+2, h//2+2                       # 4 px overlap hides the seams
for n, bx in enumerate([(0, 0, a, b), (w-a, 0, w, b), (0, h-b, a, h), (w-a, h-b, w, h)], 1): save(im.crop(bx), n, 80)
C = pickle.load(open('cont.pkl', 'rb')); o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 {HG}" fill="none" stroke="#5a2d12" stroke-linejoin="round" font-family="Georgia,serif" font-size="13" text-anchor="middle">']
from skimage import measure
for lev in sorted(C):
    if lev % 10: continue
    d = ''; T = []
    for k in C[lev]:
        p = measure.approximate_polygon(np.array(k), 1.1); L = np.hypot(*np.diff(p, axis=0).T)
        if L.sum() < 90: continue
        d += 'M'+'L'.join(f'{x:.0f} {y:.0f}' for x, y in p)
        for t in ((.2, .52, .84) if L.sum() > 700 else (.5,)):
            s = np.r_[0, L.cumsum()]; i = min(len(L)-1, int(np.searchsorted(s, t*s[-1], 'right'))-1); f = (t*s[-1]-s[i])/L[i]; x, y = p[i]+(p[i+1]-p[i])*f
            if not (25 < x < 975 and 20 < y < HG-20): continue
            r = math.degrees(math.atan2(*(p[i+1]-p[i])[::-1])); r = (r+90) % 180-90; T.append(f'<text transform="translate({x:.0f} {y:.0f}) rotate({r:.0f} 0 -4)" fill="#4a1f08" stroke="#f3e6c4" stroke-width="3.4" paint-order="stroke">{lev}</text>')
    if d: o.append(f'<path stroke-width="{2 if lev % 50 == 0 else 1}" opacity="{.85 if lev % 50 == 0 else .6}" d="{d}"/>'+''.join(T))
open(R+'/data/locations/hoehenlinien.svg', 'w').write(''.join(o)+'</svg>')
P = {d['id']: d for d in json.load(open('orte.json'))}; f = R+'/data/locations/orte.js'; out = []; n = 0
for l in open(f, encoding='utf8').read().split('\n'):
    if l.startswith('{"id"'):
        c = l.endswith(','); r = json.loads(l.rstrip(',')); q = P[r['id']]
        assert ('x' in r) == ('x' in q), r['id']
        for k in 'xyh':
            if k in r: r[k] = q[k]
        l = json.dumps(r, ensure_ascii=False, separators=(',', ':'))+(',' if c else ''); n += 1
    out.append(l)
open(f, 'w', encoding='utf8').write('\n'.join(out)); print(n, 'Orte')
