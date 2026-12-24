"""Valcrest city plan generator: organic geometry after the author's painted map.
Writes stadt.pkl (geometry) for zeichnen.py and the place allocator."""
import math, random, pickle
import numpy as np, networkx as nx
from scipy.spatial import Voronoi
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union, polygonize
from shapely import affinity
random.seed(28); np.random.seed(28)
import lage
from lage import WALL, COAST, RIVER, HG, SOUTH

def smooth(pts, n=6, closed=True):
    """Catmull-Rom through control points."""
    P = [np.array(p, float) for p in pts]; out = []; m = len(P)
    rng = range(m) if closed else range(m-1)
    for i in rng:
        p0, p1, p2, p3 = (P[(i+k) % m] for k in (-1, 0, 1, 2)) if closed else (P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, m-1)])
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)))
    if not closed: out.append(tuple(P[-1]))
    return out

# ---------- frame: wall, river, sea ----------
city = Polygon(smooth(WALL, 5, False)[:-1] + smooth(COAST, 5, False)).buffer(0)
rl = LineString(smooth(RIVER, 8, False))
def ribbon(line, w0, w1):
    n = 90; parts = []
    for i in range(n):
        a, b = line.interpolate(i/n, True), line.interpolate((i+1)/n, True)
        parts.append(LineString([a, b]).buffer((w0+(w1-w0)*i/n)/2))
    return unary_union(parts)
river = ribbon(rl, 17, 34)
brook = ribbon(LineString(smooth([lage.W(*q) for q in [(236,196),(286,262),(318,300),(332,346),(322,386)]], 6, False)), 4, 5)
SEA = Polygon([(x, y+SOUTH) for x, y in smooth([(-40,905),(60,880),(130,866),(210,882),(300,906),(392,912),(470,906),(540,890),(590,868),(630,842),(676,824),(716,834),(760,824),(806,830),(838,818),(880,824),(930,806),(985,800),(1040,790)],5,False)]+[(1040,HG+40),(-40,HG+40)]).buffer(0)
lake = Polygon(smooth([(790,304),(806,284),(836,282),(868,286),(900,272),(922,254),(932,276),(926,306),(908,330),(880,340),(840,346),(806,342),(788,326)], 6)); lake = affinity.translate(lake, *lage.off('academy'))

# ---------- districts (guides; true borders follow the streets) ----------
G = {
 'hain': [(40,250),(92,140),(176,76),(280,72),(332,60),(338,180),(330,300),(250,330),(150,336),(40,340)],
 'kronhuegel': [(332,60),(460,22),(560,22),(716,46),(700,110),(706,200),(690,276),(560,282),(440,280),(330,300),(338,180)],
 'arkanum': [(716,40),(840,50),(920,96),(970,190),(970,372),(860,380),(716,372),(712,262)],
 'tempel': [(330,300),(440,280),(560,282),(712,262),(712,330),(676,398),(560,420),(440,418),(338,424)],
 'steinbezirk': [(30,340),(150,336),(250,330),(330,300),(338,424),(342,540),(338,668),(200,676),(30,652)],
 'gildenring': [(338,424),(440,418),(560,420),(676,398),(664,460),(652,520),(610,600),(572,692),(470,678),(338,668),(342,540)],
 'messing': [(676,398),(712,330),(716,372),(860,380),(980,372),(980,640),(800,650),(600,640),(640,540)],
 'gosse': [(30,652),(200,676),(338,668),(470,678),(572,692),(570,760),(610,900),(300,930),(100,880),(30,740)],
 'hafen': [(600,640),(800,650),(980,640),(970,840),(700,900),(610,900),(570,760),(570,664)]}
GP = {k: Polygon([lage.W(*q) for q in v]).buffer(0) for k, v in G.items()}
DENS = {'hain':64,'kronhuegel':46,'arkanum':46,'tempel':44,'steinbezirk':50,'gildenring':46,'messing':54,'gosse':47,'hafen':48}
from lage import BORDER
border = LineString(smooth(BORDER, 6, False))
below = Polygon(list(LineString(smooth([(40,842)]+BORDER, 6, False)).coords)+[(586,930),(566,962),(574,1024),(596,1084),(620,1152),(40,1200)]).buffer(0)
def distr(p):
    if below.contains(p): return 'gosse'
    d = distr0(p)
    return d if d != 'gosse' else min((k for k in GP if k != 'gosse'), key=lambda k: GP[k].distance(p))
def distr0(p):
    for k, g in GP.items():
        if g.contains(p): return k
    return min(GP, key=lambda k: GP[k].distance(p))

# ---------- open grounds that must exist (cells are cut around them) ----------
def ell(x, y, a, b=None, r=0): return affinity.rotate(affinity.scale(Point(x, y).buffer(1, 24), a, b or a), r, origin=(x, y))
GROUND = {   # id -> (polygon, kind)
 'palace': (Polygon(smooth([(420,62),(500,48),(582,54),(628,86),(630,140),(600,178),(530,192),(462,186),(412,156),(402,104)],5)),'campus'),
 'academy': (Polygon(smooth([(752,96),(838,84),(908,120),(936,200),(936,290),(912,356),(850,366),(776,356),(742,300),(738,190)],5)),'campus'),
 'temple': (ell(520,324,42,30),'plaza'),
 'handel': (ell(500,522,25,22),'plaza'), 'galgen': (ell(248,520,17,14),'plaza'), 'woche': (ell(186,452,20,14,-12),'plaza'),
 'jahr': (ell(98,574,27,21,20),'green'), 'arena': (ell(858,702,43,34),'plaza'), 'markt': (ell(742,730,21,15,8),'plaza'),
 'fisch': (ell(690,782,17,10,-8),'plaza'), 'bruecke': (ell(300,716,24,12,4),'plaza'), 'lumpen': (ell(404,792,17,11,-14),'plaza'),
 'turnier': (ell(388,196,30,15,-28),'green'), 'kaserne': (box(356,112,398,146),'plaza'),
 'zahnrad': (ell(806,470,17),'plaza'), 'druck': (ell(740,560,12,9),'plaza'), 'pilger': (ell(420,356,13,10),'plaza'),
 'zollhof': (ell(596,560,12,10,-30),'plaza'), 'karawane': (ell(380,596,18,13,14),'plaza'), 'vierbr': (ell(152,522,12),'plaza'),
 'buergergarten': (ell(300,466,17,13,30),'green'), 'friedhof': (ell(82,424,20,26),'green'), 'ruhe': (ell(622,352,18,13,-20),'green'),
 'kraeuter': (ell(462,344,13,9),'green'), 'gassenarena': (ell(206,760,13),'plaza'), 'tier': (ell(268,590,15,11),'plaza'),
 'pruef': (ell(912,590,26,20),'plaza'), 'kraftwerk': (ell(900,460,30,26),'plaza')}
GROUND0 = dict(GROUND); GROUND = {k: (affinity.translate(g, *lage.off(k)), t) for k, (g, t) in GROUND.items()}
grounds = unary_union([g for g, _ in GROUND.values()])

# ---------- street net from relaxed Voronoi cells ----------
def poisson(n_try=90000):
    pts = []; grid = {}
    while n_try:
        n_try -= 1
        x, y = random.uniform(20, 985), random.uniform(10, HG-90)
        r = DENS[distr(Point(x, y))]*random.uniform(.66, 1.12)
        k = (int(x//20), int(y//20)); ok = True
        for i in range(-3, 4):
            for j in range(-3, 4):
                for q in grid.get((k[0]+i, k[1]+j), ()):
                    if (q[0]-x)**2+(q[1]-y)**2 < r*r: ok = False; break
                if not ok: break
            if not ok: break
        if ok: pts.append((x, y)); grid.setdefault(k, []).append((x, y))
    return np.array(pts)
seeds = poisson()
halo = [(x, y) for x in range(-160, 1161, 60) for y in range(-160, HG+161, 60) if not (-20 < x < 1020 and -20 < y < HG-60)]
vor = Voronoi(np.vstack([seeds, halo]))
V = vor.vertices
land = city.buffer(-7).difference(river.buffer(5)).difference(brook.buffer(1.5))
g = nx.Graph()
for (a, b), (p, q) in zip(vor.ridge_vertices, vor.ridge_points):
    if a < 0 or b < 0: continue
    A, B = V[a], V[b]; seg = LineString([A, B])
    if not city.buffer(-6).contains(seg): continue
    mid = seg.interpolate(.5, True)
    c = seg.length
    if seg.intersects(river): c *= 7
    if seg.intersects(brook): c *= 1.6
    if seg.intersects(border): c *= 5
    if grounds.buffer(-3).intersects(seg): c *= 5
    if seg.intersects(GROUND['palace'][0].buffer(-6)) or seg.intersects(GROUND['academy'][0].buffer(-6)) or seg.intersects(lake): c *= 60
    if distr(mid) == 'hain': c *= 1.5
    g.add_edge(a, b, w=c, l=seg.length)
g = g.subgraph(max(nx.connected_components(g), key=len)).copy()
def near0(x, y): return min(g.nodes, key=lambda n: (V[n][0]-x)**2+(V[n][1]-y)**2 + (0 if not river.buffer(9).contains(Point(V[n])) else 1e6))
for e in [e for e in g.edges if LineString([V[e[0]], V[e[1]]]).intersects(river)]: g.remove_edge(*e)
BR = []
for A, B in (((684,286),(728,292)),((640,664),(690,672)),((570,866),(628,884))):
    a, b = near0(*A), near0(*B); L = LineString([V[a], V[b]]); g.add_edge(a, b, w=L.length*.5, l=L.length); BR.append(L)
g = g.subgraph(max(nx.connected_components(g), key=len)).copy()
def near(x, y): return min(g.nodes, key=lambda n: (V[n][0]-x)**2+(V[n][1]-y)**2)
K = dict(west=(60,470), nord=(338,70), ost=(950,520), hainpf=(120,134), koenig=(515,196), tempel=(520,362), handel=(500,522), stein=(200,470), galgen=(248,520),
         zahn=(806,470), hafen=(742,730), kai=(700,806), arena=(816,690), gosse=(300,716), sued=(404,792), akad=(772,366), kron=(420,214), hain=(220,250), zoll=(596,560), werft=(890,780), gossew=(120,740), klost=(420,356), jahr=(110,560), brue=(640,690), kraft=(880,500))
KN = {k: near(*lage.P(*v)) for k, v in K.items()}
MAIN = [('koenig','tempel'),('tempel','handel'),('handel','galgen'),('galgen','stein'),('stein','west'),('handel','zahn'),('zahn','ost'),('akad','zahn'),('koenig','akad'),
        ('handel','brue'),('brue','hafen'),('hafen','kai'),('hafen','arena'),('arena','werft'),('zahn','hafen'),('koenig','kron'),('kron','nord'),('tempel','klost'),('klost','hain'),('hain','hainpf')]
SIDE = [('galgen','gosse'),('gosse','sued'),('sued','brue'),('gosse','gossew'),('stein','jahr'),('jahr','gossew'),('klost','stein'),('zoll','handel'),('zoll','zahn'),('handel','gosse'),('stein','hain'),('kai','brue'),('zoll','brue'),('kraft','ost'),('kraft','zahn')]
rank = {}
for pairs, r in ((MAIN, 3), (SIDE, 2)):
    for a, b in pairs:
        p = nx.shortest_path(g, KN[a], KN[b], 'w')
        for e in zip(p, p[1:]):
            k = tuple(sorted(e)); rank[k] = max(rank.get(k, 0), r)
            g.edges[e]['w'] *= .55          # later roads like to join earlier ones
streets = {3: [], 2: [], 1: []}
for a, b in g.edges:
    k = tuple(sorted((a, b))); L = LineString([V[a], V[b]]); rk = rank.get(k, 1)
    if rk == 1 and (GROUND['palace'][0].buffer(2).intersects(L) or GROUND['academy'][0].buffer(2).intersects(L)): continue
    if rk == 1 and distr(L.centroid) == 'hain' and random.random() < .72: continue
    if rk == 1 and L.intersects(border): continue
    streets[rk].append(L)
bridges = BR
WID = {3: 6.4, 2: 4.6, 1: 2.7}
WD = {'gosse': .62, 'steinbezirk': .95, 'kronhuegel': 1.15, 'hain': .8}
roadpoly = {r: unary_union([s.buffer(WID[r]*WD.get(distr(s.interpolate(.5, True)), 1)/2) for s in streets[r] if r > 1 or not s.intersects(river)]) for r in streets}
KAI = LineString([p for p in smooth(COAST, 5, False) if p[0] > 636]); quay = KAI.buffer(9)
allroad = unary_union(list(roadpoly.values())+[quay])

# viaduct over the Gosse ("Kupferbrücke"), from the Steinbezirk across the river to the harbour
viaduct = LineString(smooth([(112,812),(142,858),(196,900),(270,914),(340,906),(420,908),(500,924),(566,946),tuple(V[KN['brue']])], 6, False))

gates = []
for r in (3, 2):
    for L in streets[r]:
        x = L.intersection(border)
        if not x.is_empty:
            p = x.centroid; t = border.project(p); a, b = border.interpolate(t-1), border.interpolate(t+1)
            if all(p.distance(Point(q[:2])) > 20 for q in gates): gates.append((p.x, p.y, math.degrees(math.atan2(b.y-a.y, b.x-a.x))))
print('Gossentore', [(round(x), round(y)) for x, y, _ in gates])
# ---------- blocks and buildings ----------
blocks = []
for i, reg in enumerate(vor.point_region[:len(seeds)]):
    r = vor.regions[reg]
    if -1 in r or not r: continue
    c = Polygon(V[r])
    if not c.is_valid: continue
    d = distr(c.centroid)
    b = c.intersection(land).difference(allroad).difference(grounds.buffer(1.3)).difference(viaduct.buffer(5.5)).difference(border.buffer(6.2))
    b = b.buffer(-.5)
    for part in getattr(b, 'geoms', [b]):
        if part.area > 26: blocks.append((distr(part.centroid), part))

BLK = {'steinbezirk':430,'gildenring':470,'messing':760,'gosse':215,'hafen':560,'tempel':520,'kronhuegel':900,'arkanum':900,'hain':1500}
LANE = {'steinbezirk':1.0,'gildenring':1.1,'messing':1.5,'gosse':.62,'hafen':1.15,'tempel':1.1,'kronhuegel':1.4,'arkanum':1.4,'hain':1.2}
def ward(poly, d, out, depth=0):
    if poly.area < BLK[d]*random.uniform(.8, 1.7) or depth > 7: out.append(poly); return
    c = list(poly.minimum_rotated_rectangle.exterior.coords); e = sorted(((math.dist(c[i], c[i+1]), c[i], c[i+1]) for i in range(2)), reverse=True); L, a, b = e[0]
    t = random.uniform(.36, .64); m = (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t); an = math.atan2(b[1]-a[1], b[0]-a[0])+math.pi/2+random.gauss(0, .13 if d != 'gosse' else .24)
    cx, cy = poly.centroid.coords[0]; u = (math.cos(an), math.sin(an)); k = (cx-m[0])*u[0]+(cy-m[1])*u[1]; q = (m[0]+u[0]*k, m[1]+u[1]*k); w = random.uniform(-3.2, 3.2)
    cut = LineString([(q[0]-u[0]*150, q[1]-u[1]*150), (q[0]-u[0]*9, q[1]-u[1]*9), (q[0]-u[1]*w, q[1]+u[0]*w), (q[0]+u[0]*10, q[1]+u[1]*10), (q[0]+u[0]*150, q[1]+u[1]*150)]).buffer(LANE[d]*random.uniform(.8, 1.25)/1.0)
    ps = [p for p in getattr(poly.difference(cut), 'geoms', [poly.difference(cut)]) if p.area > 12]
    if len(ps) < 2: out.append(poly); return
    for p in ps: ward(p, d, out, depth+1)
nb = []
for d, b in blocks:
    if d in ('hain', 'arkanum') and b.centroid.y < 440 and not (d == 'hain' and b.centroid.x > 262): nb.append((d, b)); continue
    o = []; ward(b, d, o); nb += [(d, p.buffer(-.15)) for p in o if p.area > 14]
blocks = nb
LOT = {'steinbezirk':62,'gildenring':74,'messing':135,'gosse':25,'hafen':92,'tempel':86,'kronhuegel':150,'arkanum':110,'hain':80}
def split(poly, target, out):
    if poly.area < target*random.uniform(1.0, 1.75) or poly.area < 14: out.append(poly); return
    mr = poly.minimum_rotated_rectangle
    c = list(mr.exterior.coords); e = [(math.dist(c[i], c[i+1]), c[i], c[i+1]) for i in range(2)]
    e.sort(reverse=True); L, a, b = e[0]
    t = random.uniform(.38, .62); m = (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
    ang = math.atan2(b[1]-a[1], b[0]-a[0])+math.pi/2+random.uniform(-.1, .1)
    cut = LineString([(m[0]-200*math.cos(ang), m[1]-200*math.sin(ang)), (m[0]+200*math.cos(ang), m[1]+200*math.sin(ang))]).buffer(.28)
    d = poly.difference(cut)
    ps = [p for p in getattr(d, 'geoms', [d]) if p.area > 5]
    if len(ps) < 2: out.append(poly); return
    for p in ps: split(p, target, out)
houses, yards = [], []
for d, b in blocks:
    if d == 'hain' and (b.centroid.x < 316 and not (b.centroid.y > 372 and b.centroid.x > 205)): yards.append((d, b, 'wald')); continue
    if d == 'arkanum' and b.centroid.x > 725 and b.centroid.y < 440: yards.append((d, b, 'park')); continue
    if d == 'kronhuegel' and random.random() < .42: yards.append((d, b, 'park'))
    lots = []; split(b, LOT[d], lots)
    core = b.buffer(-{'gosse':6.5,'steinbezirk':7.6,'gildenring':8.4,'hafen':9,'messing':11,'tempel':8.5,'kronhuegel':9}.get(d, 9))
    for p in lots:
        mr = p.minimum_rotated_rectangle
        if mr.geom_type != 'Polygon' or p.area < 7: continue
        if core.contains(p.centroid) and random.random() < .8: yards.append((d, p, 'hof')); continue
        if d == 'kronhuegel' and random.random() < .45: yards.append((d, p, 'park')); continue
        if d == 'tempel' and random.random() < .14: yards.append((d, p, 'park')); continue
        if d in ('steinbezirk','hafen','messing') and random.random() < .06: yards.append((d, p, 'hof')); continue
        q = p.buffer(-.25)
        # squared-off footprint reads as a house; keep street-true shape only where it is close to a rectangle
        k = affinity.scale(mr, .93, .93)
        f = k.intersection(p.buffer(.2))
        f = f if f.geom_type == 'Polygon' and f.area > .62*mr.area else q
        if f.geom_type != 'Polygon' or f.area < 5: continue
        if d == 'gosse': f = affinity.rotate(affinity.scale(f, random.uniform(.8, .98), random.uniform(.8, .98)), random.uniform(-9, 9))
        houses.append([d, f.simplify(.25)])
print(len(seeds), 'cells', len(blocks), 'blocks', len(houses), 'houses', {r: len(s) for r, s in streets.items()}, 'bridges', len(bridges))
from collections import Counter
print(Counter(h[0] for h in houses))
pickle.dump(dict(city=city, wall=smooth(WALL,5,False), coast=smooth(COAST,5,False), river=river, brook=brook, sea=SEA, lake=lake, grounds=GROUND, grounds0=GROUND0, border=list(border.coords), gates=gates, below=below, streets=streets,
    roadpoly=roadpoly, viaduct=viaduct, kai=KAI, bridges=bridges, houses=houses, yards=yards, blocks=blocks, guides=GP, K=K, KN={k: tuple(V[n]) for k, n in KN.items()}, rl=rl), open('stadt.pkl', 'wb'))
