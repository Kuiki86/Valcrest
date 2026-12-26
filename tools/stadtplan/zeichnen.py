"""Draws the Valcrest city plan (parchment, ink and watercolour) from stadt.pkl."""
from shapely.ops import substring
import pickle, math, random, sys
import numpy as np, cairocffi as C
from PIL import Image, ImageFilter
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity
from shapely.prepared import prep
D = pickle.load(open('stadt.pkl', 'rb'))
SZ = int(sys.argv[1]) if len(sys.argv) > 1 else 3600
S = SZ/1000
import lage
from lage import HG, SOUTH
SH = int(SZ*HG/1000)
random.seed(7); rng = np.random.default_rng(7)
INK = (.20, .145, .095)
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
def mix(a, b, t): return tuple(x+(y-x)*t for x, y in zip(a, b))
def shade(c, f): return tuple(max(0, min(1, x*f)) for x in c)
srf = C.ImageSurface(C.FORMAT_ARGB32, SZ, SH); c = C.Context(srf); c.scale(S, S); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_cap(C.LINE_CAP_ROUND)
def rgb(col, a=1): c.set_source_rgba(*col, a)
def ring(p, close=True):
    c.move_to(*p[0])
    for q in p[1:]: c.line_to(*q)
    if close: c.close_path()
def path(g):
    for p in getattr(g, 'geoms', [g]):
        if p.is_empty or p.geom_type != 'Polygon': continue
        ring(p.exterior.coords)
        for i in p.interiors: ring(i.coords)
def fill(g, col, a=1): path(g); c.set_fill_rule(C.FILL_RULE_EVEN_ODD); rgb(col, a); c.fill()
def line(g, col, w, a=1, dash=None):
    for p in getattr(g, 'geoms', [g]):
        if p.is_empty: continue
        if p.geom_type == 'Polygon': path(p)
        elif p.geom_type == 'LineString': ring(p.coords, False)
    rgb(col, a); c.set_line_width(w); c.set_dash(dash or []); c.stroke(); c.set_dash([])
def seg(x1, y1, x2, y2, col, w, a=1): c.move_to(x1, y1); c.line_to(x2, y2); rgb(col, a); c.set_line_width(w); c.stroke()
def disc(x, y, r, col, a=1): c.arc(x, y, r, 0, 2*math.pi); rgb(col, a); c.fill()
def circ(x, y, r, col, w, a=1): c.arc(x, y, r, 0, 2*math.pi); rgb(col, a); c.set_line_width(w); c.stroke()
def glow(x, y, r, col, a):
    g = C.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0); c.set_source(g); c.arc(x, y, r, 0, 7); c.fill()
SUN = (-.62, -.78)
def rrect(cx, cy, w, h, rot=0): return affinity.rotate(box(cx-w/2, cy-h/2, cx+w/2, cy+h/2), rot, origin=(cx, cy))

# ---------------- land, fields, sea ----------------
LAND, CITY = hx('#d9cc9c'), hx('#e4d4a9')
rgb(LAND); c.paint()
city, river, sea, brook, lake = D['city'], D['river'], D['sea'], D['brook'], D['lake']
outside = box(-10, -10, 1010, HG+10).difference(city.buffer(12)).difference(sea.buffer(6)).difference(river.buffer(4))
for _ in range(640):   # strip fields beyond the wall
    x, y = random.uniform(-10, 1010), random.uniform(-10, HG-100); f = rrect(x, y, random.uniform(22, 46), random.uniform(14, 30), random.choice([12, 14, 96, 100, -20, -24])+random.uniform(-3, 3))
    f = f.intersection(outside)
    if f.is_empty or f.area < 90: continue
    col = mix(hx(random.choice(['#cfc489', '#bcbf82', '#dccb91', '#c9b77d', '#b3b87e'])), LAND, .05); fill(f, col); line(f, INK, .28, .42)
    m = f.minimum_rotated_rectangle.exterior.coords; a = math.atan2(m[1][1]-m[0][1], m[1][0]-m[0][0])
    for k in range(-14, 15):
        o = k*2.4; l = LineString([(x-math.sin(a)*o-60*math.cos(a), y+math.cos(a)*o-60*math.sin(a)), (x-math.sin(a)*o+60*math.cos(a), y+math.cos(a)*o+60*math.sin(a))]).intersection(f)
        if not l.is_empty: line(l, INK, .16, .16)
WATER, DEEP = hx('#7fa9a6'), hx('#4f7f86')
def water(g, step=5):
    fill(g, WATER)
    for k in range(1, 7): fill(g.buffer(-k*step), DEEP, .11)
    line(g, INK, .9, .85)
    for k, a in ((1.7, .42), (3.6, .28), (6, .18), (9, .12)): line(g.buffer(-k), INK, .32, a)
allw = unary_union([sea, river]); fill(allw, WATER)
for k in range(1, 7): fill(sea.buffer(-k*14), DEEP, .11)
for k in range(1, 5): fill(allw.buffer(-k*2.6), DEEP, .10)
line(allw, INK, .9, .85)
for k, a in ((1.7, .42), (3.6, .28), (6, .18), (9, .12)): line(allw.buffer(-k), INK, .32, a)
for _ in range(520):
    x, y = random.uniform(0, 1000), random.uniform(HG-190, HG)
    if sea.buffer(-14).contains(Point(x, y)):
        w = random.uniform(3, 7); c.move_to(x-w, y); c.curve_to(x-w/2, y-1.8, x-w/4, y-1.8, x, y); c.curve_to(x+w/4, y-1.8, x+w/2, y-1.8, x+w, y); rgb(INK, .22); c.set_line_width(.35); c.stroke()

# city ground
fill(affinity.translate(city, 2.4, 3).difference(allw), INK, .22)
fill(city.difference(allw), CITY)
TINT = {'hain':'#a9b878','kronhuegel':'#d3cfa2','arkanum':'#c9c8b4','tempel':'#e6dcbc','steinbezirk':'#dfcba0','gildenring':'#e2c998','messing':'#cdb48c','gosse':'#c4b08a','hafen':'#dcc79a'}
for d, b in D['blocks']: fill(b, hx(TINT[d]))

# relief: hachures below the crown hill, the grove and the academy terrace
def hachure(pts, inner, n, L, a=.55):
    l = LineString(pts)
    for i in range(n):
        t = i/n; p, q = l.interpolate(t, normalized=True), l.interpolate(min(1, t+.004), normalized=True)
        dx, dy = q.x-p.x, q.y-p.y; m = math.hypot(dx, dy) or 1; nx, ny = -dy/m*inner, dx/m*inner; k = L*random.uniform(.55, 1.15)
        seg(p.x, p.y, p.x+nx*k, p.y+ny*k, INK, random.uniform(.3, .75), a)

import hoehe
from skimage import measure
Z = hoehe.build(D); np.save('hoehe.npy', Z.astype(np.float32))
gy, gx = np.gradient(hoehe.gaussian_filter(Z, 5)); sh = -(gx*SUN[0]+gy*SUN[1]); sh = -sh*1.0
def shade_ground():
    for pos in (True, False):
        m = np.clip((sh if pos else -sh)*.62, 0, .46); m[Z <= 0] = 0
        al = np.asarray(Image.fromarray((m*255).astype(np.uint8)).resize((SZ, SH), Image.BICUBIC)); st = C.ImageSurface.format_stride_for_width(C.FORMAT_A8, SZ); buf = np.zeros((SH, st), np.uint8); buf[:, :SZ] = al
        ms = C.ImageSurface.create_for_data(bytearray(buf.tobytes()), C.FORMAT_A8, SZ, SH, st)
        c.save(); c.identity_matrix(); rgb((1, .97, .84) if pos else (.24, .17, .12)); c.mask_surface(ms, 0, 0); c.restore()
CONT = {}
for lev in range(10, 160, 5):
    CONT[lev] = [np.array([(q[1], q[0]) for q in measure.approximate_polygon(k, .35)]) for k in measure.find_contours(Z, lev) if len(k) > 40]
SL = np.hypot(gx, gy)
def cliffs():
    for lev, ls in CONT.items():
        for l in ls:
            L = LineString(l)
            for i in range(int(L.length/2.1)):
                p = L.interpolate(i*2.1); xi, yi = int(min(999, max(0, p.x))), int(min(HG-1, max(0, p.y))); g = SL[yi, xi]
                if g < .33 or allw.contains(p): continue
                k = min(9, 9*g)*random.uniform(.6, 1.15); seg(p.x, p.y, p.x-gx[yi, xi]/g*k, p.y-gy[yi, xi]/g*k, INK, random.uniform(.25, .3+.7*min(1, g)), min(.6, g*.8))
# parks, courtyards, woods
GREEN = [hx(h) for h in ('#7f9a58', '#8aa35f', '#6f8c50', '#97ab69', '#7b9462')]
def tree(x, y, r, col=None):
    col = col or random.choice(GREEN)
    disc(x+r*.38, y+r*.45, r, INK, .25)
    pts = [(x+r*(1+random.uniform(-.16, .16))*math.cos(t), y+r*(1+random.uniform(-.16, .16))*math.sin(t)) for t in np.linspace(0, 2*math.pi, 9, endpoint=False)]
    ring(pts); rgb(col); c.fill_preserve(); rgb(INK, .75); c.set_line_width(.26); c.stroke()
    disc(x-r*.25, y-r*.3, r*.45, shade(col, 1.2), .7)
def wood(g, dens, r0, r1, cols=None, keep=None):
    b = g.bounds; pg = prep(g.buffer(-r0*.6)); n = int(g.area*dens); L = []
    for _ in range(n*4):
        if len(L) >= n: break
        p = (random.uniform(b[0], b[2]), random.uniform(b[1], b[3]))
        if pg.contains(Point(p)) and not (keep and keep(p)) and all((p[0]-q[0])**2+(p[1]-q[1])**2 > (r0*1.25)**2 for q in L[-400:]): L.append(p)
    for x, y in sorted(L, key=lambda q: q[1]): tree(x, y, random.uniform(r0, r1), random.choice(cols) if cols else None)
LAWN = hx('#b4bf83')
for d, y, k in D['yards']:
    if k == 'wald': fill(y, hx('#97ab6b'))
    elif k == 'park': fill(y, LAWN); line(y, INK, .22, .35)
    else: fill(y, mix(hx(TINT[d]), hx('#a9b277'), .28 if d != 'messing' else .05))
GR = {k: v[0] for k, v in D['grounds'].items()}
for k, (g, kind) in D['grounds'].items():
    g = g.difference(river.buffer(5))
    if kind == 'green': fill(g, LAWN); line(g, INK, .35, .6)
    elif kind == 'campus': fill(g, hx('#bcc58e') if k == 'palace' else hx('#b9c3a0')); line(g, INK, .5, .7)
    else: fill(g, hx('#efe2be')); line(g, INK, .4, .75)

# streets
ST = hx('#f1e5c3')
shade_ground(); cliffs()
# grounds of the Arkanum: stray lanes go, every destination gets a way that starts at the academy gate (plan coordinates)
def way(q, w): return LineString([W_ for W_ in lane(q)]).buffer(w/2)
def lane(q):
    P = [np.array(p, float) for p in q]; o = []
    for i in range(len(P)-1):
        p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for t in np.linspace(0, 1, 6, endpoint=False): o.append(tuple(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)))
    return o+[tuple(P[-1])]
# Copper Bridge: a ramp at either end, streets that lead there, a bridgehead where the deck begins
def rampe(v, end):
    L = v.length; at = lambda d: v.interpolate(d if end == 0 else L-d); p, q = at(0), at(6); a = math.atan2(p.y-q.y, p.x-q.x); m = at(RAMPE); o = (p.x+math.cos(a)*5, p.y+math.sin(a)*5)
    e = lambda c, t, w: (c[0]-math.sin(t)*w, c[1]+math.cos(t)*w)
    k = at(RAMPE+1); b = math.atan2(m.y-k.y, m.x-k.x); l, rr_ = [e((m.x, m.y), b, 4.8), e((p.x, p.y), a, 6.4), e(o, a, 9)], [e((m.x, m.y), b, -4.8), e((p.x, p.y), a, -6.4), e(o, a, -9)]
    return Polygon(l+rr_[::-1]), l, rr_, (m.x, m.y), b
RAMPE = 21; RAMPEN = [rampe(D['viaduct'], k) for k in (0, 1)]
WEGE = unary_union([way([(764,458),(760.5,447),(765,436),(769.5,426),(776,419)], 5.2),                              # town, gate, bridge
    way([(769,427),(767,413),(768,400),(773,386),(773,369),(767,360),(757,356)], 2.8), way([(768,400),(762,399)], 2.2), way([(773,381),(768,381)], 2.2), way([(773,369),(768,369)], 2.2),   # beds, greenhouses, arena
    way([(719,289.5),(725,293),(724,306),(725,324),(730,341),(742,352)], 3),                                              # river bridge to the arena
    way([(769,428),(785,431),(806,429),(831,431.5),(858,429),(877,424),(887,421)], 2.8), way([(897,444),(894,435),(892,427)], 2.8),   # south shore, menagerie, lane to the town
    way([(905,417),(917,405),(923,389),(924,372)], 2.4),
    # the three city gates: a street to the next road inside, a country road outside
    way([(909,650),(904,661),(896,669),(880,673),(860,678),(838,684)], 4.4), way([(909,650),(930,654),(958,648),(982,653),(1006,651)], 4.6),
    way([(106,640),(114,640),(126,638)], 4.8), way([(106,640),(84,644),(58,639),(28,645),(-6,641)], 4.6),
    way([(138,244),(149,251),(161,251),(174,240)], 3), way([(138,244),(129,234),(113,238),(98,256),(76,272),(40,280),(-6,276)], 3),
    Point(108.6, 805).buffer(9.5), way([(110.6,806.3),(130.2,774.9),(132,774.6),(163.7,733.6)], 5.2), way([(112,808),(139.7,836.8),(172.3,816),(195,825.9)], 4.8), way([(303,541),(311,545),(320,546),(329,541),(336,531)], 4.6), *[r[0].buffer(1.2) for r in RAMPEN]]).difference(river)
fill(unary_union([b.buffer(1.5) for d, b in D['blocks'] if d == 'arkanum']).intersection(box(700, 255, 731, 365)).difference(D['grounds']['academy'][0]), LAWN); WALD = box(738, 100, 900, 158); fill(D['roadpoly'][1].buffer(3.2).intersection(WALD).difference(river.buffer(9)).difference(D['grounds']['academy'][0]), LAWN)
D['roadpoly'][1] = D['roadpoly'][1].difference(box(742, 100, 900, 166)).difference(box(918, 396, 940, 418)).union(WEGE)
for r in (1, 2, 3): line(D['roadpoly'][r], INK, .75, .5)
for r in (1, 2, 3): fill(D['roadpoly'][r], ST)
# great forest north-west of the city, right behind the grove wall (author, 26.12.2026): dense by the wall, ragged edge towards the fields, two clearings, the country road stays free
def grosser_wald():
    st = random.getstate(); random.seed(2612)
    E = [(-12, 512), (30, 500), (52, 474), (110, 480), (150, 300), (300, 220), (392, 116), (404, 82), (372, 52), (388, 22), (362, -12), (-12, -12)]
    e = Polygon(E).exterior; q = [e.interpolate(d) for d in np.arange(0, e.length, 9)]
    g = unary_union([Polygon(E)]+[p.buffer(random.uniform(5, 15)) for p in q if random.random() < .8]).difference(unary_union([p.buffer(random.uniform(5, 13)) for p in q if random.random() < .35]))
    lichtung = unary_union([affinity.rotate(affinity.scale(Point(x, y).buffer(1), rx, ry), r) for x, y, rx, ry, r in ((152, 116, 17, 11, -20), (164, 122, 11, 9, 0), (44, 196, 12, 9, 15))])
    g = g.intersection(outside.buffer(5)).difference(lichtung).difference(WEGE.buffer(3.4))
    for k, al in ((7, .25), (4, .4), (0, 1)): fill(g.buffer(k).intersection(outside.buffer(5)).difference(WEGE.buffer(1.5)), hx('#93a868'), al)
    fill(lichtung, LAWN)
    fill(g.buffer(-16), hx('#7f9659'), .55)
    wood(g, .03, 3.2, 5.8, [hx(h) for h in ('#7f9a58', '#75914f', '#6f8c50', '#6a864c', '#86a05c', '#7b9462', '#5f7d47')])
    random.setstate(st)
grosser_wald()
_st = random.getstate(); random.seed(104); wood(affinity.scale(Point(82, 306).buffer(1), 33, 25), .03, 3, 5.2); random.setstate(_st)          # training wood outside the grove wall
for k, (g, kind) in D['grounds'].items():
    if kind == 'plaza':
        g = g.difference(river.buffer(5)); fill(g, hx('#efe2be'))
        x, y = g.centroid.coords[0]
        c.save(); path(g); c.clip()
        for q in np.arange(5, 46, 4.2): line(affinity.scale(g, q/46, q/46, origin=(x, y)), INK, .2, .25)
        c.restore()

water(unary_union([brook, affinity.translate(affinity.scale(Point(0, 0).buffer(1), 11, 8), *lage.W(318, 390))]), .8); water(lake, 4)
# ---------------- houses ----------------
ROOF = {'steinbezirk':['#a8553c','#b4634a','#9c4c38','#b87350','#8f5a45'],'gildenring':['#a9713f','#96603b','#8c5236','#b88149','#6d7a63'],'messing':['#8a6a4c','#7b5e49','#9a7148','#a77c45','#6f6a62'],
 'gosse':['#8a7156','#7c6650','#96785a','#6f6259','#857a69','#9a6a4e'],'hafen':['#b06a48','#a35d43','#8a6d5a','#6f7f83','#b97f55'],'tempel':['#b9a67c','#a89a7c','#8fa08d','#b58a5e','#c0ad84'],
 'kronhuegel':['#5f7390','#6d7f96','#536884','#8593a0'],'arkanum':['#6b6d97','#75799c','#5c648c'],'hain':['#8d7450','#7d6a48','#94835a']}
def roof(p, col, h=1.0, hip=True):
    mr = p.minimum_rotated_rectangle; q = list(mr.exterior.coords)[:4]
    if math.dist(q[0], q[1]) < math.dist(q[1], q[2]): q = q[1:]+q[:1]
    a, b, cc, d = q; L, wd = math.dist(a, b), math.dist(b, cc)
    m1 = ((a[0]+d[0])/2, (a[1]+d[1])/2); m2 = ((b[0]+cc[0])/2, (b[1]+cc[1])/2); ux, uy = (m2[0]-m1[0])/L, (m2[1]-m1[1])/L
    i = min(wd*.5, L*.3) if hip else 0; r1 = (m1[0]+ux*i, m1[1]+uy*i); r2 = (m2[0]-ux*i, m2[1]-uy*i)
    faces = [((a, b, r2, r1), (uy, -ux)), ((cc, d, r1, r2), (-uy, ux))]
    if hip: faces += [((b, cc, r2), (ux, uy)), ((d, a, r1), (-ux, -uy))]
    ctr = mr.centroid
    c.save(); path(p); c.clip()
    for f, n in faces:
        fx = sum(t[0] for t in f)/len(f)-ctr.x; fy = sum(t[1] for t in f)/len(f)-ctr.y
        if n[0]*fx+n[1]*fy < 0: n = (-n[0], -n[1])
        ring(f); rgb(shade(col, 1.0+.24*(n[0]*SUN[0]+n[1]*SUN[1]))); c.fill()
    c.restore()
    seg(*r1, *r2, INK, .24, .6)
    if hip:
        for s, t in ((a, r1), (d, r1), (b, r2), (cc, r2)): seg(*s, *t, INK, .16, .4)
    line(p, INK, .34, .85)
def cast(p, h, a=.30): fill(affinity.translate(p, h*.62, h*.78), INK, a)
def house(p, col, h=1.6, hip=True): cast(p, h); roof(p, col, h, hip)
def wallrun(pts, w, gaps):
    l = LineString(pts);
    for gx, gy in gaps: l = l.difference(Point(gx, gy).buffer(7))
    l = l.difference(river.buffer(2))
    line(affinity.translate(l, 2.2, 2.8), INK, w+1, .3); line(l, INK, w+1.1); line(l, hx('#b9a88a'), w); line(l, hx('#d8c9a6'), w*.42)
    for p in getattr(l, 'geoms', [l]):
        n = max(1, int(p.length/42))
        for i in range(n+1): tower(*p.interpolate(i/n, normalized=True).coords[0], 4.1)
def tower(x, y, r, col=None):
    disc(x+r*.5, y+r*.65, r, INK, .3); disc(x, y, r, hx('#c4b393')); circ(x, y, r, INK, .55); disc(x, y, r*.62, col or hx('#a4937a')); circ(x, y, r*.62, INK, .3)
def gate(x, y, rot, name):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot))
    for s in (-1, 1): tower(s*7.5, 0, 4.4, hx('#8f5a45'))
    f = box(-5, -3.4, 5, 3.4); fill(f, hx('#cbb994')); line(f, INK, .5); fill(box(-2.2, -3.4, 2.2, 3.4), hx('#6b5640')); c.restore()

# landmarks need free ground: collect their footprints first
LM = {}; ZF = []
GR1 = GR; GR = {k: v[0] for k, v in D['grounds0'].items()}   # landmarks are drawn in draft coordinates, zone by zone
exec(open('landmarken.py', encoding='utf8').read()); HOF = rrect(570.5, 861, 17, 28, 17); FOOT.extend([HOF.buffer(.6), WEGE, box(700, 262, 731, 362), affinity.scale(Point(*lage.W(318, 390)).buffer(1), 12, 9), box(lage.W(318, 390)[0]-7, lage.W(318, 390)[1], lage.W(318, 390)[0]+7, lage.W(318, 390)[1]+13)])
taken = unary_union([f.buffer(1.0) for f in FOOT]); pt = prep(taken)
kept = []
for d, p in D['houses']:
    if pt.intersects(p):
        q = p.difference(taken); q = max(getattr(q, 'geoms', [q]), key=lambda t: t.area) if not q.is_empty else q
        if q.is_empty or q.area < .72*p.area: continue
        p = q
    kept.append((d, p))
kept.sort(key=lambda t: t[1].centroid.y)
for d, p in kept: cast(p, {'gosse':1.0,'gildenring':1.9,'messing':1.9}.get(d, 1.5))
for d, p in kept:
    col = shade(hx(random.choice(ROOF[d])), random.uniform(.93, 1.09)); roof(p, col, hip=random.random() < (.35 if d in('gosse','steinbezirk') else .6))
    x, y = p.centroid.coords[0]
    if d == 'messing' and p.area > 70 and random.random() < .33: disc(x, y, 1.3, hx('#4b3b30')); circ(x, y, 1.3, INK, .3)
    elif random.random() < .3 and p.area > 16: ch = rrect(x+random.uniform(-1, 1), y+random.uniform(-1, 1), .9, .9, 20); fill(ch, hx('#5d4a3a'))
pickle.dump(kept, open('haeuser.pkl', 'wb'))
for d, y, k in D['yards']:
    y = y.difference(taken)
    for g in getattr(y, 'geoms', [y]):
        if g.is_empty or g.area < 12: continue
        if k == 'wald': wood(g, .021, 3.2, 5.6)
        elif k == 'park': wood(g, .009, 1.7, 2.9)
        elif d != 'messing' and random.random() < .5: wood(g, .012, 1.2, 2.0)
lake1 = lake; lake = affinity.translate(lake, *[-q for q in lage.off('academy')]); draw_landmarks(); GR = GR1; lake = lake1

# ---------------- wall, gates, viaduct ----------------
GATES = {'STE-108':(106,640,90),'MES-105':(909,650,92),'HAI-103':(138,244,-42)}
wallrun(D['wall'], 4.6, [g[:2] for g in GATES.values()]); west = [p for p in D['coast'] if p[0] < 200 and p[1] < 852]
wallrun(D['border'][::-1]+west, 4.6, [g[:2] for g in GATES.values()]+[g[:2] for g in D['gates']])
for g in D['gates']: gate(*g, '')
tower(*max((q for q in D['border'] if Point(q).distance(river) > 6), key=lambda q: q[0]), 5.4)
def palisade(pts):
    l = LineString(pts); n = int(l.length/2.05); line(affinity.translate(l, 1.6, 2.2), INK, 3.4, .28); line(l, hx('#5b4129'), 1.5)
    for i in range(n+1):
        p = l.interpolate(i*2.05); j = random.uniform(-.45, .45); x, y = p.x+j, p.y+random.uniform(-.45, .45); r = random.uniform(1.05, 1.4)
        disc(x, y, r, shade(hx(random.choice(['#8a6540', '#7a5836', '#9a744b', '#6d4f33'])), random.uniform(.9, 1.1))); circ(x, y, r, INK, .32, .9); disc(x-.25, y-.3, r*.32, hx('#d8b98a'), .8)
    for i in range(1, int(l.length/74)+1):          # watch platforms, no two alike
        p = l.interpolate(i*74+random.uniform(-14, 14)); f = rrect(p.x, p.y, 7.4, 7.4, random.uniform(0, 90)); cast(f, 3); fill(f, hx('#a07a4e')); line(f, INK, .5)
        m = f.exterior.coords
        for k in (.25, .5, .75): seg(m[0][0]+(m[1][0]-m[0][0])*k, m[0][1]+(m[1][1]-m[0][1])*k, m[3][0]+(m[2][0]-m[3][0])*k, m[3][1]+(m[2][1]-m[3][1])*k, INK, .25, .6)
palisade([p for p in D['coast'] if p[1] > 850 and p[0] < 632 and Point(p).distance(river) > 5 and p[0] < 600])
GR = {k: v[0] for k, v in D['grounds0'].items()}; lake = affinity.translate(lake1, *[-q for q in lage.off('academy')]); draw_late(); GR = GR1; lake = lake1
K = D['kai']; line(affinity.translate(K, 1.5, 2.6), INK, 7, .3); line(K, INK, 6.4); line(K, hx('#cdbb95'), 5.4); line(K, hx('#e6d6ae'), 3.2)
for i in range(int(K.length/3.1)):
    a, b = K.interpolate(i*3.1), K.interpolate(i*3.1+.3); t = math.atan2(b.y-a.y, b.x-a.x); seg(a.x-math.sin(t)*2.7, a.y+math.cos(t)*2.7, a.x+math.sin(t)*2.7, a.y-math.cos(t)*2.7, INK, .22, .45)
for k, g in GATES.items(): gate(*g, k)
# quays
for b in D['bridges']:
    m = b.intersection(river.buffer(6)); line(m, INK, 9.6, .9); line(m, hx('#cdbb95'), 8.4); line(m, hx('#efe2be'), 5.4)
v = substring(D['viaduct'], RAMPE+3, D['viaduct'].length-RAMPE-3)
line(affinity.translate(v, 4.4, 6.4), INK, 9, .30)
for g, l, r, m, a in RAMPEN:                                                   # slopes down to the street and widens into it
    fill(affinity.translate(Polygon(l[:2]+r[:2][::-1]), 2.2, 3.2), INK, .22); fill(g, ST); P0, P1 = Polygon(l[:2]+r[:2][::-1]), (l[1], r[1]); fill(P0, hx('#dcc697'), .85)
    for k in range(1, 7): t = k/7; A = [l[0][j]+(l[1][j]-l[0][j])*t for j in (0, 1)]; B = [r[0][j]+(r[1][j]-r[0][j])*t for j in (0, 1)]; seg(*A, *B, INK, .4, .5-.05*k)
    for e in (l, r): line(LineString(e[:2]), INK, 2.6); line(LineString(e[:2]), hx('#b99a6b'), 1.5); disc(*e[1], 1.7, hx('#b99a6b')); circ(*e[1], 1.7, INK, .5)
line(v, INK, 9.6); line(v, hx('#b99a6b'), 8.4); line(v, hx('#dcc697'), 5)
n = int(v.length/13)
for i in range(n+1):
    p = v.interpolate(i/n, normalized=True); q = v.interpolate(min(1, i/n+.002), normalized=True); a = math.atan2(q.y-p.y, q.x-p.x) if i < n else 0
    if 0 < i < n: seg(p.x-math.sin(a)*4.6, p.y+math.cos(a)*4.6, p.x+math.sin(a)*4.6, p.y-math.cos(a)*4.6, INK, .55, .55)
    if i % 4 == 0 and 2 < i < n-2:
        for s in (-1, 1): tower(p.x-math.sin(a)*5*s, p.y+math.cos(a)*5*s, 1.9, hx('#b4763f'))
for g, l, r, m, a in RAMPEN:                                                   # bridgehead: two copper-roofed towers and an arch
    f = affinity.rotate(box(m[0]-2.6, m[1]-7, m[0]+2.6, m[1]+7), math.degrees(a), origin=m); cast(f, 3); fill(f, hx('#cbb994')); line(f, INK, .6); line(affinity.rotate(LineString([(m[0], m[1]-6), (m[0], m[1]+6)]), math.degrees(a), origin=m), INK, .4, .6)
    for z in (-1, 1): tower(m[0]-math.sin(a)*7.4*z, m[1]+math.cos(a)*7.4*z, 3.8, hx('#b4763f'))
# spring of the grove brook, and the grate through which the mill pond drains into the sewers
def quelle():
    st = random.getstate(); random.seed(9); b = min(brook.exterior.coords, key=lambda p: p[1]); x, y = b[0]-1, b[1]-1; g = affinity.scale(Point(x, y).buffer(1), 8.4, 6); fill(g.buffer(3.4), hx('#a9b77c')); water(g, .8)
    for k in range(13): a = k*math.tau/13; (.9 < a < 1.9) or (disc(x+9.4*math.cos(a)+.6, y+7*math.sin(a)+.9, 1.7, INK, .3), disc(x+9.4*math.cos(a), y+7*math.sin(a), random.uniform(1.3, 2.1), hx(random.choice(['#b9ad95', '#a89c84', '#c4b99f']))), circ(x+9.4*math.cos(a), y+7*math.sin(a), 1.7, INK, .4))
    [circ(x, y, k, INK, .3, .4) for k in (1.6, 3.2)]
    x, y = lage.W(318, 390); f = box(x-5.4, y+6.4, x+5.4, y+11.6); cast(f, 2); fill(f, hx('#b9ad95')); line(f, INK, .6); o = box(x-3, y+6.4, x+3, y+9.8); fill(o, INK, .85); [seg(x+k, y+6.4, x+k, y+9.8, hx('#8d8778'), .6) for k in (-1.7, 0, 1.7)]
    random.setstate(st)
quelle()
# loading yard on the guild side: scale under a canopy, sealed crates, trough, two cranes at the quay (HK02-S01, HG03-S01)
def verladehof():
    st = random.getstate(); random.seed(11); X, Y = 570.5, 861; a = math.radians(17); T = lambda u, v: (X+u*math.cos(a)-v*math.sin(a), Y+u*math.sin(a)+v*math.cos(a)); R = lambda u, v, w, h, r=0: rrect(*T(u, v), w, h, 17+r)
    fill(HOF, hx('#cdbb95')); line(HOF, INK, .8)
    for v in range(-12, 14, 3): seg(*T(-8.2, v), *T(8.2, v), INK, .2, .35)
    for u, v, r in [(-2, -10, 0), (1, -10.4, 6), (-1.6, -7, -4), (1.6, -7, 3), (3.6, 1, 0), (3.8, 4, 8), (1, 2.4, -6), (4, 11, 4), (1.2, 11, 0)]: f = R(u, v, 2.4, 2.4, r); cast(f, 1.6); fill(f, hx(random.choice(['#a9793f', '#94673a', '#b98a4e']))); line(f, INK, .4); seg(*T(u-.9, v), *T(u+.9, v), INK, .25, .6)
    house(R(-5.4, -7, 5.4, 11), hx('#8a5a3c'), 3); house(R(-5.6, 7.4, 5, 8), hx('#6f8a7a'), 2.4, False)
    f = R(-.6, 6.6, 1.7, 5); fill(f, hx('#6fa3a8')); line(f, INK, .6)
    for v in (-6.5, 7): crane(*T(7, v), 10+v)
    random.setstate(st)
verladehof()
# dig site in the academy grounds: wet clay, a shaft under boards, windlass, rubble, all behind a site fence (HN11-S01)
def grabung(X=787.4, Y=209.5):
    st = random.getstate(); random.seed(17); c.save(); c.translate(X, Y); c.scale(.84, .84); c.translate(-X, -Y); g = affinity.scale(Point(X, Y).buffer(1, 24), 11.5, 7.6); fill(g.buffer(.8), hx('#8f7a55'), .55); fill(g, hx('#a98a5e'))
    for _ in range(46): a, r = random.uniform(0, 6.28), random.random()**.5*.9; x, y = X+11.5*r*math.cos(a), Y+7.6*r*math.sin(a); disc(x, y, random.uniform(.2, .6), INK, .22)
    fill(affinity.scale(Point(X+5.4, Y+3.4).buffer(1), 2.6, 1), hx('#8fa9a6'), .7)
    s = rrect(X-.4, Y+.4, 7.4, 5.6, -6); fill(s.buffer(.7), hx('#7a5c38')); line(s.buffer(.7), INK, .45); fill(s, INK, .92)
    for k in (-2.7, -.9, 2.7): b = rrect(X-.4+k, Y+.4, 1.5, 6.8, -6+k); fill(b, hx('#b98f5a')); line(b, INK, .35)      # boards, one pulled aside
    for z in (-1, 1): seg(X-.4+z*4.6, Y+3.6, X-.4+z*4, Y-4.6, INK, 1.3); seg(X-.4+z*4.6, Y+3.6, X-.4+z*4, Y-4.6, hx('#9a6f42'), .8)
    seg(X-5, Y-4.6, X+4.2, Y-4.6, INK, 1.9); seg(X-5, Y-4.6, X+4.2, Y-4.6, hx('#b98f5a'), 1.3); [seg(X-1.4+k*.7, Y-5.4, X-1.4+k*.7, Y-3.8, hx('#e6d7b0'), .5) for k in range(5)]; seg(X, Y-4, X, Y+1, hx('#e6d7b0'), .45); seg(X+4.2, Y-4.6, X+5.2, Y-6.2, INK, .7)
    for x, y, n in ((X+7, Y-1.4, 9), (X-7.6, Y+2.4, 7)):
        for _ in range(n): u, v = x+random.uniform(-2, 2), y+random.uniform(-1.2, 1.2); disc(u, v, random.uniform(.6, 1.1), hx(random.choice(['#b3a88e', '#a59a82', '#c4b99f']))); circ(u, v, .8, INK, .25)
    P = [(X+12.6*math.cos(k*math.tau/22), Y+8.6*math.sin(k*math.tau/22)) for k in range(22)]
    for k, (x, y) in enumerate(P):
        u, v = P[(k+1) % 22]
        if k not in (4, 5): [seg(x, y-h, u, v-h, INK, .75) or seg(x, y-h, u, v-h, hx('#c69a62'), .45) for h in (1.1, 2.3)]
    for x, y in P[:5]+P[6:]: seg(x, y+.3, x, y-3.1, INK, .95); seg(x, y+.2, x, y-3, hx('#9a6f42'), .55)
    c.restore(); random.setstate(st)
grabung()
draw_harbour()
wood(outside, .0016, 3, 5.4)
# mountains north-east of the city, behind the academy rock (author, 26.12.2026): high peaks in the corner, lower ones along the east wall, hills towards the east road
def gebirge():
    st = random.getstate(); random.seed(1028); G = random.uniform
    E = Polygon([(766, -12), (1012, -12), (1012, 590), (985, 602), (950, 580), (930, 545), (930, 300), (880, 170), (766, 40)])
    e = E.exterior; rand = [e.interpolate(d) for d in np.arange(0, e.length, 8)]
    g = unary_union([E]+[p.buffer(G(4, 12)) for p in rand if random.random() < .7]).intersection(outside.buffer(2))
    for k, al in ((8, .3), (4, .4), (0, 1)): fill(g.buffer(k).intersection(outside.buffer(2)), hx('#c2ba8f'), al)
    fill(g.intersection(box(700, -12, 1012, 330)).buffer(-7), hx('#b3a98a'), .6)
    HELL, DUNKEL, SCHNEE, SCHATTEN = hx('#cbbfa2'), hx('#92867a'), hx('#f4f0e4'), hx('#c3c6cc')
    def kante(p, q, n, z):   # jagged line from p to q
        o = [p]
        for i in range(1, n): f = i/n; o.append((p[0]+(q[0]-p[0])*f+G(-z, z), p[1]+(q[1]-p[1])*f+G(-z, z)*.7))
        return o+[q]
    def berg(x, y, w, h):
        s = (x+G(-.1, .1)*w, y-h); l, r, m = (x-w/2, y), (x+w/2, y+G(-1, 1)), (x+G(-.02, .14)*w, y+h*.07)
        n = max(4, int(h/7)); L, R, M = kante(s, l, n, w*.035), kante(s, r, n, w*.035), kante(s, m, n+1, w*.05)
        fill(Polygon([l, r, (r[0]+w*.16, y+h*.1), (x+w*.1, y+h*.17)]).buffer(1), INK, .16)
        A, B = Polygon(L+M[::-1]).buffer(0), Polygon(R+M[::-1]).buffer(0); ton = G(-.06, .06)
        fill(A, shade(HELL, 1+ton)); fill(B, shade(DUNKEL, 1+ton)); ganz = unary_union([A, B]).buffer(.05)
        for k in range(1, int(h/3.2)):   # strokes down the shaded side, a few on the light one
            f = k/(h/3.2); px, py = s[0]+(m[0]-s[0])*f, s[1]+(m[1]-s[1])*f
            q = LineString([(px+w*.02, py), (px+w*.02+w*.42*f*G(.5, 1), py+h*.16*G(.6, 1.3))]).intersection(B)
            if not q.is_empty: line(q, INK, .3, .42)
            if random.random() < .45:
                q = LineString([(px-w*.36*f*G(.3, 1), py+G(-1, 2)), (px-w*.42*f, py+h*.1)]).intersection(A)
                if not q.is_empty: line(q, INK, .24, .3)
        if h > 40:   # snow with a ragged lower edge
            d = h*G(.3, .4); z = [(x-w, s[1]-9), (x+w, s[1]-9)]+[(x+w-i*w*.09, s[1]+d+(h*.09 if i % 2 else -h*.05)*G(.6, 1.3)) for i in range(23)]; S = Polygon(z).buffer(0)
            fill(A.intersection(S), SCHNEE); fill(B.intersection(S), SCHATTEN); line(ganz.intersection(S), INK, .22, .35)
        line(LineString(M), INK, .4, .7); line(LineString(L[::-1]+R[1:]), INK, .75, .9)
    innen = outside.buffer(1); P, B = [], []
    for y0, y1, w0, w1, hw, n, ab in ((-12, 175, 54, 92, .95, 44, .25), (20, 330, 32, 54, .86, 60, .31), (230, 480, 22, 38, .72, 46, .38), (430, 575, 16, 28, .46, 22, .55)):
        for _ in range(4000):
            if n <= 0: break
            x, y, w = G(770, 1012), G(y0, y1), G(w0, w1)
            if not g.contains(Point(x, y)) or any(math.hypot(x-q[0], (y-q[1])*1.5) < (w+q[2])*ab for q in P): continue
            h = w*hw*G(.85, 1.15); f = Polygon([(x-w*.55, y+2), (x+w*.55, y+2), (x+w*.66, y+h*.12), (x, y-h*1.04)])
            if not innen.union(box(1000, -200, 1200, 700)).union(box(-10, -200, 1010, -8)).contains(f): continue
            P.append((x, y, w, h)); n -= 1
    for _ in range(3000):   # firs at the feet of the mountains, thicker to the south
        x, y = G(760, 1008), G(20, 592)
        if len(B) < 190 and g.buffer(-3).contains(Point(x, y)) and random.random() < .25+y/700 and not any(abs(x-q[0]) < q[2]*.42 and q[1]-q[3]*.75 < y < q[1]-1 for q in P) and all((x-q[0])**2+(y-q[1])**2 > 22 for q in B): B.append((x, y))
    for y, k, q in sorted([(q[1], 0, q) for q in P]+[(q[1], 1, q) for q in B]):
        if not k: berg(*q); continue
        x, r = q[0], G(1.9, 3); disc(x+1, y+.6, r*.7, INK, .22); ring([(x-r, y), (x, y-r*2.9), (x+r, y)]); rgb(hx(random.choice(['#5f7d47', '#56734a', '#6a864c']))); c.fill_preserve(); rgb(INK, .75); c.set_line_width(.26); c.stroke()
    random.setstate(st)
gebirge()
def compass(x, y, r):
    circ(x, y, r, INK, .8, .75); circ(x, y, r*.93, INK, .3, .7); circ(x, y, r*.5, INK, .3, .5)
    for k in range(32): a = k*math.pi/16; seg(x+r*.93*math.cos(a), y+r*.93*math.sin(a), x+r*(.86 if k % 4 else .8)*math.cos(a), y+r*(.86 if k % 4 else .8)*math.sin(a), INK, .4, .7)
    for k, l in [(k, .62) for k in range(1, 8, 2)]+[(k, .98) for k in range(0, 8, 2)]:
        a = k*math.pi/4-math.pi/2; tip = (x+r*l*math.cos(a), y+r*l*math.sin(a))
        for s, col in ((-1, hx('#efe3c0')), (1, hx('#7a3b2c') if k == 6 or k == 0 else hx('#4a3a2a'))):
            b = a+s*math.pi/4; ring([(x, y), (x+r*.17*math.cos(b), y+r*.17*math.sin(b)), tip]); rgb(col); c.fill_preserve(); rgb(INK); c.set_line_width(.35); c.stroke()
compass(352, 1228, 30)
# ---------------- paper: grain, stains, vignette ----------------
srf.flush(); arr = np.frombuffer(srf.get_data(), np.uint8).reshape(SH, SZ, 4)[:, :, [2, 1, 0]].copy()
im = Image.fromarray(arr)
def noise(n, blur=0): return np.asarray(Image.fromarray((rng.random((int(n*HG/1000), n))*255).astype(np.uint8)).resize((SZ, SH), Image.BICUBIC), np.uint8).astype(np.int16)
gr = ((noise(24)-128)*.10+(noise(110)-128)*.07+(noise(900)-128)*.075).astype(np.int16)
out = np.clip(arr.astype(np.int16)+gr[:, :, None], 0, 255).astype(np.uint8)
yy, xx = np.mgrid[0:SH:8, 0:SZ:8].astype(float); yy = yy/SH-.5; xx = xx/SZ-.5; vg = np.clip((np.maximum(abs(xx), abs(yy))*2-.86)/.14, 0, 1)**2*.42
vg = np.asarray(Image.fromarray((255-vg*255).astype(np.uint8)).resize((SZ, SH), Image.BICUBIC), np.uint16)
out = (out.astype(np.uint16)*vg[:, :, None]//255).astype(np.uint8)
Image.fromarray(out).save('stadtplan.png'); LM = dict(LM); LM.update({k: g[:2] for k, g in GATES.items()}); pickle.dump(LM, open('lm.pkl', 'wb')); pickle.dump(CONT, open('cont.pkl', 'wb')); print('ok', len(kept))
