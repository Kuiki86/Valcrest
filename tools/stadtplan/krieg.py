"""War over the city plan, as transparent layers in the units of the plan (run after zeichnen.py):
krieg = civil war of act III, brand = the city burns, spuren = traces afterwards, asche = traces after the great fire.
python3 krieg.py <repo> writes img/krieg_<state>_<uebersicht|1-4>.webp."""
import io, json
import math, random, pickle, sys, os
import numpy as np, cairocffi as C
from PIL import Image, ImageFilter
from shapely.geometry import Polygon, Point, LineString, box
from shapely import affinity
from shapely.strtree import STRtree
S = 3.6; W, H = 1000, 1280; INK = (.20, .145, .095); D = pickle.load(open('stadt.pkl', 'rb')); HZ = [g for r, g in pickle.load(open('haeuser.pkl', 'rb'))]
hx = lambda h: tuple(int(h.lstrip('#')[i:i+2], 16)/255 for i in (0, 2, 4)); Q = random.Random(4); BAUM = STRtree(HZ); R_ = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else '../..'
# drawn buildings stand above the plan: houses hidden behind them neither burn nor show ruins
GROSS = [(o['x'], o['y']) for o in (json.loads(l.rstrip(',\n')) for l in open(R_+'/data/locations/orte.js', encoding='utf8') if l.startswith('{"id"')) if 'x' in o and 'u' not in o and o['e'] <= 2]
class Lage:
    def __init__(s): s.f = C.ImageSurface(C.FORMAT_ARGB32, int(W*S), int(H*S)); s.c = C.Context(s.f); s.c.scale(S, S); s.c.set_line_cap(C.LINE_CAP_ROUND); s.c.set_line_join(C.LINE_JOIN_ROUND)
    def pfad(s, g):
        for p in getattr(g, 'geoms', [g]):
            if p.is_empty or p.geom_type != 'Polygon': continue
            s.c.move_to(*p.exterior.coords[0]); [s.c.line_to(*q) for q in p.exterior.coords[1:]]; s.c.close_path()
    def fill(s, g, k, a=1): s.pfad(g); s.c.set_source_rgba(*k, a); s.c.fill()
    def line(s, g, k=INK, w=.5, a=1): s.pfad(g); s.c.set_source_rgba(*k, a); s.c.set_line_width(w); s.c.stroke()
    def seg(s, x, y, u, v, k=INK, w=.6, a=1): s.c.move_to(x, y); s.c.line_to(u, v); s.c.set_source_rgba(*k, a); s.c.set_line_width(w); s.c.stroke()
    def disc(s, x, y, r, k, a=1): s.c.arc(x, y, r, 0, 7); s.c.set_source_rgba(*k, a); s.c.fill()
    def circ(s, x, y, r, k=INK, w=.4, a=1): s.c.arc(x, y, r, 0, 7); s.c.set_source_rgba(*k, a); s.c.set_line_width(w); s.c.stroke()
    def glow(s, x, y, r, k, a):
        g = C.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *k, a); g.add_color_stop_rgba(1, *k, 0); s.c.set_source(g); s.c.arc(x, y, r, 0, 7); s.c.fill()
    def bild(s): a = np.frombuffer(bytes(s.f.get_data()), np.uint8).reshape(s.f.get_height(), s.f.get_width(), 4).astype(np.float32); al = np.maximum(a[..., 3:], 1)/255; return Image.fromarray(np.dstack([np.clip(a[..., 2::-1]/al, 0, 255), a[..., 3:]]).astype(np.uint8), 'RGBA')
M = 1; TIEF = 0      # the overview shows the same signs enlarged, or nobody would see them on a phone
def zeichen(f, k=1):
    def g(s, x, y, *a, **b):
        global TIEF
        if M == 1 or TIEF: return f(s, x, y, *a, **b)
        TIEF = 1; z = 1+(M-1)*k; s.c.save(); s.c.translate(x, y); s.c.scale(z, z); s.c.translate(-x, -y); f(s, x, y, *a, **b); s.c.restore(); TIEF = 0
    return g
def rr(x, y, w, h, r=0): return affinity.rotate(box(x-w/2, y-h/2, x+w/2, y+h/2), r, origin=(x, y))
STR = [(l, r) for r in (3, 2) for l in D['streets'][r]]
def quer(x, y):
    """Nearest street: the point on it and its direction."""
    p = Point(x, y); l, r = min(STR, key=lambda q: q[0].distance(p)-(q[1] == 3)*2); d = l.project(p); a, b = l.interpolate(max(0, d-2)), l.interpolate(min(l.length, d+2)); m = l.interpolate(d); return m.x, m.y, math.degrees(math.atan2(b.y-a.y, b.x-a.x)), 9 if r == 3 else 7
def barrikade(s, x, y, rot, w=9, fahne='#8e2f36'):
    """Carts, crates, barrels and beams piled across a street."""
    a = math.radians(rot+90); T = lambda u, v: (x+u*math.cos(a)-v*math.sin(a), y+u*math.sin(a)+v*math.cos(a)); s.fill(affinity.translate(rr(x, y, w+2, 5, rot+90), 1, 1.6), INK, .3)
    for k in range(int(w*1.6)):
        u, v = -w/2+w*(k+.5)/int(w*1.6)+Q.uniform(-.6, .6), Q.uniform(-1.5, 1.5); X, Y = T(u, v); z = Q.random()
        if z < .45: g = rr(X, Y, 2.6, 2.6, Q.uniform(0, 90)); s.fill(g, hx(Q.choice(['#a9793f', '#94673a', '#b98a4e', '#7f5a34']))); s.line(g, INK, .4); s.seg(*g.exterior.coords[0], *g.exterior.coords[2], INK, .3)
        elif z < .65: s.disc(X, Y, 1.35, hx('#9a6a3c')); s.circ(X, Y, 1.35, INK, .4); s.circ(X, Y, .8, hx('#5b4129'), .35)
        else: b = Q.uniform(0, 3.1); s.seg(X-3*math.cos(b), Y-3*math.sin(b), X+3*math.cos(b), Y+3*math.sin(b), INK, 1.1); s.seg(X-3*math.cos(b), Y-3*math.sin(b), X+3*math.cos(b), Y+3*math.sin(b), hx('#c69a62'), .65)
    X, Y = T(Q.uniform(-2, 2), 0); s.circ(X, Y, 2.1, INK, 1); s.circ(X, Y, 2.1, hx('#8a5a30'), .6); [s.seg(X, Y, X+2*math.cos(t), Y+2*math.sin(t), INK, .3) for t in np.arange(0, 6.2, .8)]
    X, Y = T(w/2-1, 0); s.seg(X, Y, X, Y-9, INK, .7); f = Polygon([(X, Y-9), (X+5.4, Y-7.8), (X+3.8, Y-6.6), (X+5.2, Y-5.2), (X, Y-5)]); s.fill(f, hx(fahne)); s.line(f, INK, .4)
def ruine(s, g, glut=True):
    """A burnt-out house: black shell, open rafters, embers."""
    s.fill(g.buffer(.5), hx('#1d1713'), .95); s.fill(g.buffer(-.9), hx('#3c322a')); s.line(g.buffer(.2), INK, .7); m = g.minimum_rotated_rectangle.exterior.coords; a, b, c, d = m[:4]
    if math.dist(a, b) < math.dist(b, c): a, b, c, d = b, c, d, a
    for k in range(1, 5):
        t = k/5; p, q = (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t), (d[0]+(c[0]-d[0])*t, d[1]+(c[1]-d[1])*t)
        if Q.random() < .75: s.seg(*p, *q, hx('#120d0a'), .7); 
    x0, y0, x1, y1 = g.bounds; [s.disc(Q.uniform(x0, x1), Q.uniform(y0, y1), Q.uniform(.3, .7), hx(Q.choice(['#e8762c', '#c4481f', '#f0a444'] if glut else ['#7d9a55', '#6f675c', '#8d8069'])), .9) for _ in range(3)]
def flamme(s, x, y, h):
    s.glow(x, y-h*.3, h*1.9, (1, .55, .12), .55)
    for f, k in ((1, '#c8371b'), (.72, '#ef7d22'), (.44, '#ffd35c')):
        z = h*f; s.c.move_to(x-z*.34, y); s.c.curve_to(x-z*.62, y-z*.45, x-z*.12, y-z*.55, x-z*.08, y-z); s.c.curve_to(x+z*.16, y-z*.7, x+z*.62, y-z*.5, x+z*.34, y); s.c.curve_to(x+z*.16, y+z*.12, x-z*.16, y+z*.12, x-z*.34, y); s.c.set_source_rgba(*hx(k), .96); s.c.fill()
def rauch(s, x, y, l=60, r=5, k=(.24, .21, .19), a=.2):
    """A plume drifting north-east with the sea wind."""
    q = random.Random(int(x*7+y))
    for i in range(46): t = i/45; X = x+l*.72*t**1.25+q.uniform(-1, 1)*r*(.3+t); Y = y-l*t+q.uniform(-1, 1)*r*(.3+t)*.7; z = r*(.55+1.7*t)*q.uniform(.75, 1.2); m = tuple(v+(.62-v)*t*.8 for v in k); s.glow(X, Y, z*1.5, m, a*2.1*(1-t)**.7)
def zelt(s, x, y, k, w=6.4):
    h = w*.72; s.fill(Polygon([(x-w/2+1, y+1.4), (x+w/2+2.4, y+1.4), (x+w/2, y-1)]), INK, .25); l = Polygon([(x-w/2, y), (x, y-h), (x+w*.1, y)]); r = Polygon([(x+w*.1, y), (x, y-h), (x+w/2, y-w*.16)]); s.fill(l, hx(k)); s.fill(r, tuple(v*.76 for v in hx(k))); s.line(l, INK, .5); s.line(r, INK, .5); s.fill(Polygon([(x-w*.13, y), (x-w*.03, y-h*.5), (x+w*.03, y)]), INK, .75)
def feuer(s, x, y): s.disc(x, y, 1.3, hx('#5a4a3c')); s.circ(x, y, 1.3, INK, .3); flamme(s, x, y+.3, 3)
def bretter(s, x, y):
    """A shop with its front nailed shut."""
    f = rr(x, y, 7.4, 5.6); s.fill(affinity.translate(f, .8, 1), INK, .3); s.fill(f, hx('#6b5a48')); s.line(f, INK, .6)
    for r in (28, -28): b = rr(x, y, 8.6, 1.5, r); s.fill(b, hx('#c69a62')); s.line(b, INK, .4)
def nah(x, y, r): return [h for h in (HZ[i] for i in BAUM.query(Point(x, y).buffer(r))) if h.centroid.distance(Point(x, y)) < r and all(math.hypot(h.centroid.x-a, (h.centroid.y-b+4)*.8) > 11 for a, b in GROSS)]
def posten(s, x, y, k='#33558a'): [zelt(s, x+dx, y+dy, c, 5.6) for dx, dy, c in ((-5, 0, '#d9d2c0'), (3, 1.5, k))]; s.seg(x+9, y+2, x+9, y-9, INK, .7); f = rr(x+11.6, y-7, 5, 3.6); s.fill(f, hx(k)); s.line(f, INK, .4)
barrikade, flamme, zelt, feuer, posten, bretter, rauch = (zeichen(f, k) for f, k in ((barrikade, 1), (flamme, 1.25), (zelt, .7), (feuer, .7), (posten, .9), (bretter, .8), (rauch, .35)))
RUINEN = ((352, 992, 13), (462, 1046, 12), (246, 1060, 9), (268, 748, 11), (150, 706, 8))
SPERREN = ((198, 893, 1), (487, 906, 1), (438, 967, 1), (306, 975, 1), (330, 1030, 1), (232, 800, 0), (182, 760, 0), (300, 700, 0), (246, 660, 0), (520, 1000, 1))
LAEDEN = ((416, 632), (525, 798), (418, 704), (408, 779), (441, 611), (570, 677), (231, 563), (219, 635), (212, 612), (250, 629), (738, 984), (714, 958))
FEUER = [(200, 640, 22), (262, 720, 20), (150, 600, 15), (118, 690, 14), (300, 610, 13), (212, 800, 14), (560, 250, 15), (640, 230, 14), (520, 190, 12), (470, 300, 13), (420, 800, 12), (380, 960, 18), (480, 1050, 15), (240, 1040, 14)]
def krieg(s):
    Q.seed(4); B = D['bridges']; v = D['viaduct']
    for g in [h for z in RUINEN for h in nah(*z)]: ruine(s, g)
    for x, y, f in SPERREN: X, Y, r, w = quer(x, y); barrikade(s, X, Y, r, w+2, '#8e2f36' if f else '#4b7134')
    for b in B[1:]:
        p, q = b.coords[0], b.coords[-1]; r = math.degrees(math.atan2(q[1]-p[1], q[0]-p[0])); L = LineString([p, q]); [barrikade(s, *L.interpolate(t, normalized=True).coords[0], r, 9, k) for t, k in ((.06, '#33558a'), (.94, '#8e2f36'))]
    for d, k in ((30, '#4b7134'), (v.length-34, '#8e2f36')): p, q = v.interpolate(d), v.interpolate(d+1); barrikade(s, p.x, p.y, math.degrees(math.atan2(q.y-p.y, q.x-p.x)), 9, k)
    posten(s, 700, 279); posten(s, 196, 858, '#4b7134'); posten(s, 486, 872); [bretter(s, x, y) for x, y in LAEDEN]
    for x, y, h in ((350, 996, 9), (357, 988, 7), (465, 1048, 8), (268, 752, 6)): flamme(s, x, y, h)
    for x, y, l, r in ((352, 988, 105, 9), (462, 1042, 90, 8), (246, 1058, 64, 6), (268, 744, 84, 7), (150, 702, 58, 5)): rauch(s, x, y, l, r)
    lager(s)
KAI = LineString([(648, 1096), (678, 1085), (714, 1090), (756, 1084), (800, 1088), (838, 1077), (878, 1082)])
def lager(s, teil=1):
    """Refugees camp along the quay and on the market square."""
    q = random.Random(8); K = ['#d9cba6', '#c9b78f', '#b9a98a', '#a8b0a0', '#c4a48a', '#d8d0bc']; P = []
    for d in np.arange(0, KAI.length, 6.6): p = KAI.interpolate(d); [P.append((p.x+q.uniform(-1.4, 1.4)+z*3, p.y+z*6.4-1+q.uniform(-1, 1))) for z in (0, 1) if q.random() < (.86 if z == 0 else .55)]
    P += [(738+15*math.cos(t)+q.uniform(-2, 2), 976+9*math.sin(t)+q.uniform(-1, 1)) for t in np.arange(0, 6.2, .7)]
    P = P[:int(len(P)*teil)][::1 if M == 1 else 2]
    for x, y in sorted(P, key=lambda p: p[1]): feuer(s, x, y) if q.random() < .13 else zelt(s, x, y, q.choice(K), q.uniform(5.4, 7))
    if teil == 1: [rauch(s, x, y, l, 2, (.45, .43, .4), .12) for x, y, l in ((700, 1086, 26), (820, 1080, 22))]
def verbrannt(): Q.seed(9); return [h for z in FEUER for h in nah(*z) if Q.random() < .62]
def brand(s):
    F = verbrannt(); [ruine(s, g) for g in F]
    for x, y, r in FEUER: s.glow(x, y, r*2.6, (1, .45, .1), .34)
    for g in sorted(F, key=lambda g: g.centroid.y): Q.random() < .42 and flamme(s, g.centroid.x, g.centroid.y+1, Q.uniform(6, 11))
    for x, y, r in FEUER: rauch(s, x, y-3, r*6.4, r*.62, a=.17)
def neubau(s, g):
    """A house going up again: fresh rafters inside a scaffold."""
    s.fill(affinity.translate(g, 1, 1.3), INK, .25); s.fill(g, hx('#e0c48e')); s.line(g, INK, .7); m = g.minimum_rotated_rectangle.exterior.coords; a, b, c, d = m[:4]
    if math.dist(a, b) < math.dist(b, c): a, b, c, d = b, c, d, a
    e = ((a[0]+d[0])/2, (a[1]+d[1])/2); f = ((b[0]+c[0])/2, (b[1]+c[1])/2); s.seg(*e, *f, hx('#8a5a30'), .8)
    for k in range(1, 6): t = k/6; p, q = (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t), (d[0]+(c[0]-d[0])*t, d[1]+(c[1]-d[1])*t); s.seg(*p, *q, hx('#8a5a30'), .5)
    o = [((x-g.centroid.x)*1.24+g.centroid.x, (y-g.centroid.y)*1.24+g.centroid.y) for x, y in (a, b, c, d)]; [s.seg(*p, *q, INK, .8) or s.seg(*p, *q, hx('#c69a62'), .45) for p, q in zip(o, o[1:]+o[:1])]; [s.disc(*p, .7, hx('#8a5a30')) for p in o]
def brache(s, g):
    """Cleared plot: ash, a few stones, first green."""
    s.fill(g, hx('#8d8069')); s.line(g, INK, .5, .8); x0, y0, x1, y1 = g.bounds
    for _ in range(7): x, y = Q.uniform(x0, x1), Q.uniform(y0, y1); g.contains(Point(x, y)) and s.disc(x, y, Q.uniform(.35, .8), hx(Q.choice(['#b3a88e', '#6a5d4c', '#7d9a55', '#3c322a'])))
def spuren(s, F, zelte):
    Q.seed(12)
    for g in F: z = Q.random(); (neubau if z < .42 else brache if z < .74 else kalt)(s, g)
    for x, y, f in SPERREN[2::3]:                                                  # what is left of a barricade, pushed to the side
        X, Y, r, w = quer(x, y); a = math.radians(r+90); X += (w/2+1)*math.cos(a); Y += (w/2+1)*math.sin(a)
        for _ in range(7): u, v = X+Q.uniform(-3, 3), Y+Q.uniform(-1.6, 1.6); b = Q.uniform(0, 3.1); s.seg(u-2*math.cos(b), v-2*math.sin(b), u+2*math.cos(b), v+2*math.sin(b), INK, .9); s.seg(u-2*math.cos(b), v-2*math.sin(b), u+2*math.cos(b), v+2*math.sin(b), hx('#a98656'), .5)
    if zelte: lager(s, .4)
def kalt(s, g): st = Q.getstate(); ruine(s, g, False); Q.setstate(st)
def dunst(z, a):
    from PIL import ImageDraw; m = Image.new('L', (250, 320), 0); d = ImageDraw.Draw(m); [d.ellipse(((x-rx)/4, (y-ry)/4, (x+rx)/4, (y+ry)/4), fill=255) for x, y, rx, ry in z]
    im = Image.new('RGBA', (int(W*S), int(H*S)), (74, 58, 48, 0)); im.putalpha(m.filter(ImageFilter.GaussianBlur(22)).resize(im.size, Image.BICUBIC).point(lambda v: int(v*a))); return im
G_, ST_, KR = (330, 980, 250, 135), (220, 700, 140, 180), (560, 220, 150, 130)
def zustand(n, gross=1):
    global M; M = gross; s = Lage(); R1 = [h for z in RUINEN for h in nah(*z)]
    if n == 'krieg': krieg(s); z = dunst([G_, ST_], .16)
    if n == 'brand': krieg(s); brand(s); z = dunst([G_, ST_, KR, (430, 780, 120, 90)], .3)
    if n == 'spuren': spuren(s, R1, False); z = None
    if n == 'asche': spuren(s, R1+[g for g in verbrannt() if not any(g.equals(h) for h in R1)], True); z = dunst([G_, ST_, KR], .1)
    b = s.bild(); return Image.alpha_composite(z, b) if z else b
def sichern(im, n, q=80):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=80, method=6); open(f'{R_}/img/krieg_{n}.webp', 'wb').write(b.getvalue()); return len(b.getvalue())//1024
if __name__ == '__main__':
    for n in ('krieg', 'brand', 'spuren', 'asche'):
        im = zustand(n); w, h = im.size; a, b = w//2+2, h//2+2; K = [sichern(zustand(n, 2.3).resize((W, H), Image.LANCZOS), n+'_uebersicht', 84)]        # same cut as fertig.py; the overlap is left empty, or both halves would add up
        for i, bx in enumerate([(0, 0, a, b), (w-a, 0, w, b), (0, h-b, a, h), (w-a, h-b, w, h)], 1):
            t = np.asarray(im.crop(bx)).copy(); x0, y0 = bx[:2]
            if x0: t[:, :w//2-x0, 3] = 0
            else: t[:, w//2:, 3] = 0
            if y0: t[:h//2-y0, :, 3] = 0
            else: t[h//2:, :, 3] = 0
            K.append(sichern(Image.fromarray(t, 'RGBA'), f'{n}_{i}'))
        print(n, K, 'KB'); im.save(f'krieg_{n}.png')
