"""Dashed borders between the districts, drawn from the blocks of the city plan. Writes data/locations/stadtteile.svg."""
import json, math, pickle, sys, collections
import numpy as np
from scipy.spatial import Voronoi
from shapely.geometry import Polygon, Point, LineString, MultiLineString
from shapely.ops import unary_union, linemerge
R = sys.argv[1]; D = pickle.load(open('stadt.pkl', 'rb')); C = D['city'].difference(D['sea']); C = max(getattr(C, 'geoms', [C]), key=lambda g: g.area)
O = [json.loads(l.strip().rstrip(',')) for l in open(R+'/data/locations/orte.js', encoding='utf8') if l.startswith('{"id"')]; O = [o for o in O if 'x' in o and 'u' not in o and o['e'] < 5]
P = []; add = lambda g, d, s: [P.append((*g.exterior.interpolate(t).coords[0], d)) for t in np.arange(0, g.exterior.length, s)]
for d, g in D['blocks']: add(g.buffer(-1) if g.buffer(-1).geom_type == 'Polygon' and not g.buffer(-1).is_empty else g, d, 6)
for k, (g, _) in D['grounds'].items():
    n = collections.Counter(o['d'] for o in O if g.contains(Point(o['x'], o['y']))); near = min(O, key=lambda o: g.centroid.distance(Point(o['x'], o['y'])))
    d = n.most_common(1)[0][0] if n else near['d']; g = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area); add(g.buffer(-1), d, 6); x0, y0, x1, y1 = g.bounds; [P.append((x, y, d)) for x in np.arange(x0, x1, 12) for y in np.arange(y0, y1, 12) if g.contains(Point(x, y))]
seen = {}; [seen.setdefault((round(x, 1), round(y, 1)), d) for x, y, d in P]; pts = np.array(list(seen)+[(-900, -900), (1900, -900), (-900, 2200), (1900, 2200)]); lab = list(seen.values()); V = Voronoi(pts); Z = collections.defaultdict(list)
for i, d in enumerate(lab):
    r = V.regions[V.point_region[i]]
    if -1 not in r and len(r) > 2: Z[d].append(Polygon(V.vertices[r]).buffer(.02))
Z = {d: unary_union(g).intersection(C) for d, g in Z.items()}
for d, g in list(Z.items()):                                        # crumbs go to the neighbour
    q = sorted(getattr(g, 'geoms', [g]), key=lambda k: -k.area)
    for k in q[1:]:
        if k.area < 2600: n = max((e for e in Z if e != d), key=lambda e: Z[e].buffer(.3).intersection(k).area); Z[n] = Z[n].union(k.buffer(.05)); Z[d] = Z[d].difference(k)
print({d: (round(g.area), len(getattr(g, 'geoms', [g]))) for d, g in Z.items()})
L = []; N = list(Z)
for i, a in enumerate(N):
    for b in N[:i]:
        g = Z[a].buffer(.3).intersection(Z[b].buffer(.3)); 
        if g.is_empty: continue
        l = Z[a].boundary.intersection(Z[b].buffer(.6)); l = linemerge([k for k in getattr(l, 'geoms', [l]) if k.geom_type == 'LineString']) if l.geom_type != 'LineString' else l
        L += [k for k in getattr(l, 'geoms', [l]) if k.length > 14]
def glatt(l):
    c = []
    for p in l.segmentize(7).coords:                                # along the river the border keeps to midstream
        if Point(p).distance(D['rl']) < 34: k = D['rl'].interpolate(D['rl'].project(Point(p))); p = (k.x, k.y)
        if not c or math.dist(p, c[-1]) > .01: c.append(p)
    if len(c) < 2: return l
    c = np.array(LineString(c).simplify(2.2).coords)
    for _ in range(2):
        if len(c) > 2: c = np.vstack([c[:1]]+[np.array([c[k]*.75+c[k+1]*.25, c[k]*.25+c[k+1]*.75]) for k in range(len(c)-1)]+[c[-1:]])
    return LineString(c).simplify(.4)
d = ''.join('M'+'L'.join(f'{x:.0f} {y:.0f}' for x, y in glatt(l).coords) for l in L)
open(R+'/data/locations/stadtteile.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1280" fill="none" stroke-linejoin="round" stroke-linecap="round"><path stroke="#f7ecd0" stroke-width="6" opacity=".75" d="{d}"/><path stroke="#7a1f1a" stroke-width="2.8" stroke-dasharray="11 8" d="{d}"/></svg>\n'); print(len(d), len(L))
