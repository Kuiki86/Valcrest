"""Look of the floor plans: aged parchment, sepia ink, thick battlemented walls seen slightly from above, rocks and trees around."""
from plan import *
from scipy.spatial import Voronoi
from shapely.prepared import prep
P_.update({'stein': '#dccfae', 'holz': '#d6c19a', 'marmor': '#e6dcc2', 'mosaik': '#e0d3b2', 'kachel': '#d9d2ba', 'metall': '#c9bfa6', 'dunkel': '#bfb294', 'erde': '#b8a47d', 'gras': '#a3a878', 'glas': '#cbd0b2', 'wasser': '#8fa9a2'})
def raster(w, h, cell, seed, blur=0):
    r = np.random.default_rng(seed); a = Image.fromarray((r.random((max(2, h//cell), max(2, w//cell)))*255).astype(np.uint8)).resize((w, h), Image.BICUBIC); return np.asarray(a, np.float32)/255-.5
class Stich(Plan):
    WALL = 7; AUS = 19
    def __init__(s, w=1500, tief=False, seed=1):
        Blatt.__init__(s, w, hx('#c9ba97') if not tief else hx('#9c8f76')); s.q = random.Random(seed); s.seed = seed; s.R = []; s.D = []; s.tief = tief; s.after = []; s.spaeter = []; s.Z = []
        q = s.q
        for _ in range(26 if not tief else 10):                               # washes of moss green
            x, y, r = q.uniform(-40, 1040), q.uniform(-40, HG+40), q.uniform(70, 190); g = C.RadialGradient(x, y, 0, x, y, r); k = hx(q.choice(['#8c9468', '#98a074', '#a39a72'])); g.add_color_stop_rgba(0, *k, .42); g.add_color_stop_rgba(1, *k, 0); s.c.set_source(g); s.c.arc(x, y, r, 0, 7); s.c.fill()
        for _ in range(5200 if not tief else 9000): x, y, a, r = q.uniform(0, 1000), q.uniform(0, HG), (q.uniform(-1.9, -1.2) if not tief else q.uniform(0, 3.1)), q.uniform(2, 5 if not tief else 10); s.seg(x, y, x+r*math.cos(a), y+r*math.sin(a), INK, q.uniform(.3, .8), .17 if not tief else .2)
    def zone(s, g, id): s.Z.append((g, 'zone', id))            # a named part of a room, without walls of its own
    # ---- nature ----
    def baum(s, x, y, r):
        q = s.q; k = hx(q.choice(['#6e7a4c', '#7b8757', '#66724a', '#848c5e'])); s.fill(affinity.scale(Point(x+r*.45, y+r*.5).buffer(1), r*1.05, r*.8), INK, .28); n = int(9+r*.6); B = []
        for i in range(n): a = i*math.tau/n+q.uniform(-.2, .2); d = r*q.uniform(.5, .72); B.append((x+d*math.cos(a), y+d*math.sin(a)*.92, r*q.uniform(.32, .46)))
        g = unary_union([Point(a, b).buffer(c_) for a, b, c_ in B]+[Point(x, y).buffer(r*.6)]); s.fill(g, k); s.line(g, INK, .9, .9)
        for a, b, c_ in B+[(x+q.uniform(-.4, .4)*r, y+q.uniform(-.4, .3)*r, r*q.uniform(.22, .36)) for _ in range(int(r*.7))]:
            t = q.uniform(2.6, 3.4); s.c.arc(a, b, c_*.8, t, t+q.uniform(1.6, 2.6)); s.rgb(INK, .55); s.c.set_line_width(.55); s.c.stroke(); s.disc(a-c_*.2, b-c_*.25, c_*.42, shade(k, 1.28), .5)
        for _ in range(int(r*1.4)): a, d = q.uniform(0, 6.3), r*q.uniform(.1, .85); s.seg(x+d*math.cos(a)+.12*r, y+d*math.sin(a)+.16*r, x+d*math.cos(a)+.12*r+1.6, y+d*math.sin(a)+.16*r+1.3, INK, .45, .4)
    def pflanze(s, x, y, r=8):
        q = s.q; s.disc(x+1.6, y+2, r*.72, INK, .26); s.disc(x, y, r*.42, hx('#9a7a58')); s.circ(x, y, r*.42, INK, .6)
        for k in range(9): a = k*math.tau/9+q.random()*.4; g = affinity.rotate(affinity.scale(Point(x+r*.52, y).buffer(1), r*.5, r*.17), math.degrees(a), origin=(x, y)); s.fill(g, shade(hx('#6e7d4a'), q.uniform(.85, 1.2))); s.line(g, INK, .4, .8)
    def beet(s, g, n):
        q = s.q; x0, y0, x1, y1 = g.bounds; pr = prep(g)
        for _ in range(int(g.area/26)): x, y = q.uniform(x0, x1), q.uniform(y0, y1); pr.contains(Point(x, y)) and s.seg(x, y, x+q.uniform(-1, 1), y-q.uniform(1.4, 3), INK, .35, .35)
        for _ in range(n):
            x, y = q.uniform(x0, x1), q.uniform(y0, y1); z = q.uniform(2.4, 5)
            if g.contains(Point(x, y).buffer(z*.8)): s.disc(x+.8, y+1, z, INK, .22); s.disc(x, y, z, hx(q.choice(['#76824f', '#88905e', '#6a7648']))); s.circ(x, y, z, INK, .5, .8); [s.disc(x+q.uniform(-z, z)*.6, y+q.uniform(-z, z)*.6, .8, hx(q.choice(['#a8635c', '#c9a07a', '#e6d9bc'])), .9) for _ in range(3 if q.random() < .4 else 0)]
    def felsen(s, band, cell=26):
        """Broken rock: Voronoi facets with ink edges, light from the north-west."""
        q = s.q; x0, y0, x1, y1 = band.bounds; n = int((x1-x0)*(y1-y0)/cell**2); pts = np.array([(q.uniform(x0, x1), q.uniform(y0, y1)) for _ in range(n)]); V = Voronoi(pts); pr = prep(band); s.fill(affinity.translate(band, 5, 7), INK, .2)
        for i, r in enumerate(V.point_region):
            v = V.regions[r]
            if -1 in v or len(v) < 3 or not pr.intersects(Point(pts[i]).buffer(cell*.4)): continue
            g = Polygon(V.vertices[v]).intersection(band)
            if g.is_empty or g.area < 12: continue
            k = shade(hx(q.choice(['#a59a82', '#b3a88e', '#978c76', '#a89e8a'])), q.uniform(.86, 1.1)); s.fill(g, k); m = Point(pts[i][0]+q.uniform(-4, 4), pts[i][1]+q.uniform(-4, 4))
            for p in getattr(g, 'geoms', [g]):
                e = list(p.exterior.coords)
                for a, b in zip(e, e[1:]):
                    nx, ny = (a[0]+b[0])/2-m.x, (a[1]+b[1])/2-m.y; d = math.hypot(nx, ny) or 1; f = (nx*.55+ny*.8)/d; t = Polygon([a, b, (m.x, m.y)])
                    if f > 0: s.fill(t, INK, .1+.24*f)
                    else: s.fill(t, (1, .98, .9), -.2*f)
                    if q.random() < .55: s.seg(*a, a[0]+(m.x-a[0])*.6, a[1]+(m.y-a[1])*.6, INK, .45, .5)
                    if f > .3:
                        for h in range(int(d/3)): z = h/max(1, int(d/3)); s.seg(a[0]+(b[0]-a[0])*z, a[1]+(b[1]-a[1])*z, a[0]+(b[0]-a[0])*z-1.6, a[1]+(b[1]-a[1])*z-4, INK, .32, .4)
                s.line(p, INK, .9, .85)
    def grund(s, aus):
        """Living rock around cellars and tunnels: faint facets, denser hatching close to the walls."""
        q = s.q; pts = np.array([(q.uniform(-60, 1060), q.uniform(-60, HG+60)) for _ in range(900)]); V = Voronoi(pts); nah = aus.buffer(46); pn = prep(nah); pa = prep(aus)
        for i, r in enumerate(V.point_region):
            v = V.regions[r]
            if -1 in v or len(v) < 3: continue
            g = Polygon(V.vertices[v]); m = pts[i]; n = pn.intersects(Point(m)); k = .3 if n else .13; e = list(g.exterior.coords); s.fill(g, INK if q.random() < .6 else (1, .97, .88), q.uniform(.01, .09 if n else .05))
            for a, b in zip(e, e[1:]):
                s.seg(*a, *b, INK, .9 if n else .7, k*1.5); d = math.hypot((a[0]+b[0])/2-m[0], (a[1]+b[1])/2-m[1]) or 1; f = (((a[0]+b[0])/2-m[0])*.55+((a[1]+b[1])/2-m[1])*.8)/d
                if f > .1: s.fill(Polygon([a, b, tuple(m)]), INK, .16*f if n else .07*f)
        for p in getattr(aus, 'geoms', [aus]):
            for ring in [p.exterior]+list(p.interiors):
                for d in np.arange(0, ring.length, 3.1):
                    a, b = ring.interpolate(d), ring.interpolate(d+.6); l = math.dist(a.coords[0], b.coords[0]) or 1; nx, ny = -(b.y-a.y)/l, (b.x-a.x)/l; t = 1 if not pa.contains(Point(a.x+nx*3, a.y+ny*3)) else -1; w = q.uniform(5, 15); s.seg(a.x, a.y, a.x+nx*t*w+q.uniform(-2, 2), a.y+ny*t*w+q.uniform(-2, 2), INK, .6, .42)
    def schild(s, x, y, w, h):
        """Empty scroll; the game writes the building's name on it in the chosen language."""
        for z in (-1, 1): e = Polygon([(x+z*(w/2-14), y-h/2+9), (x+z*(w/2+20), y-h/2+13), (x+z*(w/2+9), y+4), (x+z*(w/2+22), y+h/2+9), (x+z*(w/2-14), y+h/2+6)]); s.fill(affinity.translate(e, 3, 4), INK, .3); s.fill(e, hx('#b9a47c')); s.line(e, INK, 1.2); [s.seg(x+z*(w/2-12+k*3), y+h/2+3, x+z*(w/2-12+k*3), y+h/2-7+k, INK, .5, .6) for k in range(9)]
        o = [(x-w/2+w*t, y-h/2+4*math.sin(t*math.pi*2)) for t in np.linspace(0, 1, 24)]; g = Polygon(o+[(a, b+h) for a, b in o[::-1]]); s.fill(affinity.translate(g, 3, 4), INK, .3); s.fill(g, hx('#e6d7b0')); s.clip(g); [s.seg(x+(s.q.random()-.5)*w, y+(s.q.random()-.5)*h, x+(s.q.random()-.5)*w, y+(s.q.random()-.5)*h, INK, .4, .05) for _ in range(30)]; [s.line(g, INK, k, .05) for k in (6, 12, 20)]; s.off(); s.line(g, INK, 1.4); s.line(LineString([(a, b+4) for a, b in o]), INK, .5, .6); s.line(LineString([(a, b+h-4) for a, b in o]), INK, .5, .6)
    def karte(s, x=500, w=360, rose=(74, 1196), y=48, skala=True):
        """Scroll, compass and scale bar."""
        s.schild(x, y, w, 54)
        if rose: X, Y = rose; s.windrose(X, Y, 36); s.fill(Polygon([(X-5, Y-41), (X, Y-54), (X+5, Y-41)]), INK); L = X+62
        if rose and skala: [s.fill(box(L+k*22, Y+22, L+22+k*22, Y+27), INK if k % 2 == 0 else hx('#e6d7b0')) for k in range(5)]; s.line(box(L, Y+22, L+110, Y+27), INK, .8)
    def weg(s, pts, w):
        l = LineString(smooth(pts, 8)); g = l.buffer(w/2, cap_style=2); s.fill(g.buffer(1.5), INK, .16); s.fill(g, hx('#d3c6a2')); s.clip(g); q = s.q
        for d in np.arange(0, l.length, 9):
            p, z = l.interpolate(d), l.interpolate(d+.5); m = max(1e-6, p.distance(z)); nx, ny = -(z.y-p.y)/m, (z.x-p.x)/m; s.seg(p.x-nx*w, p.y-ny*w, p.x+nx*w, p.y+ny*w, INK, .5, .4); o = -w/2+q.uniform(3, 9)
            while o < w/2: s.seg(p.x+nx*o, p.y+ny*o, p.x+nx*o+(z.x-p.x)/m*9, p.y+ny*o+(z.y-p.y)/m*9, INK, .45, .4); o += q.uniform(7, 13)
        s.off(); s.line(g, INK, .8, .6)
    # ---- floors: fine flagstones everywhere, only the tint differs ----
    def boden(s, g, k):
        q = s.q; s.fill(g, hx(P_[k])); x0, y0, x1, y1 = g.bounds; s.clip(g)
        if k == 'holz':
            for y in np.arange(y0, y1, 6):
                s.seg(x0, y, x1, y, INK, .35, .3); x = x0+q.uniform(0, 40)
                while x < x1: s.seg(x, y, x, y+6, INK, .35, .35); x += q.uniform(28, 60)
        elif k in ('gras',): s.beet(g, 0)
        elif k == 'wasser':
            for r in range(1, 6): s.line(g.buffer(-r*4), INK, .5, .32-.04*r)
        elif k == 'erde':
            for _ in range(int(g.area/40)): x, y = q.uniform(x0, x1), q.uniform(y0, y1); s.disc(x, y, q.uniform(.3, 1.2), INK, .22)
        else:
            t = 9
            for x in np.arange(x0-x0 % t, x1, t): s.seg(x, y0, x, y1, INK, .35, .27)
            for y in np.arange(y0-y0 % t, y1, t): s.seg(x0, y, x1, y, INK, .35, .27)
            for _ in range(int(g.area/150)): x, y = x0-x0 % t+t*int(q.uniform(0, (x1-x0)/t+1)), y0-y0 % t+t*int(q.uniform(0, (y1-y0)/t+1)); s.fill(box(x, y, x+t, y+t), INK if q.random() < .6 else (1, 1, .94), q.uniform(.03, .1))
            if k == 'mosaik':
                m = g.centroid; [s.circ(m.x, m.y, r, INK, .4, .3) for r in range(12, int(max(x1-x0, y1-y0)), 18)]; [s.seg(m.x, m.y, m.x+400*math.cos(a), m.y+400*math.sin(a), INK, .35, .22) for a in np.arange(0, 6.28, math.pi/12)]
        s.off()
    def windrose(s, x, y, r):
        s.circ(x, y, r*.62, INK, .8, .7); s.circ(x, y, r*.54, INK, .5, .6)
        for n, l, w in ((8, .55, .11), (4, 1, .16)):
            for k in range(n):
                a = k*math.tau/n+(math.pi/8 if n == 8 else 0); p, d = (x+r*l*math.sin(a), y-r*l*math.cos(a)), r*w
                for z in (-1, 1): b = a+z*math.pi/4; t = Polygon([(x, y), p, (x+d*1.4*math.sin(b), y-d*1.4*math.cos(b))]); s.fill(t, INK if z > 0 else hx('#e6dabb'), .85); s.line(t, INK, .5)
    # ---- building ----
    ZINNEN = True
    def umriss(s):
        A = s.AUS; inn = unary_union([g for g, b, i in s.R]); aus = inn.buffer(A, join_style=2, mitre_limit=1.6); aus = aus.buffer(9, join_style=2).buffer(-9, join_style=2); aus = unary_union([Polygon(k.exterior, [i for i in k.interiors if Polygon(i).area > 5200]) for k in getattr(aus, 'geoms', [aus])]); return aus
    def bau(s, dach=None, umfeld=None):
        R = s.R; W, A = s.WALL, s.AUS; q = s.q; aus = s.umriss(); frei = unary_union([g for g, b, i in R]) if R else Polygon()
        s.aus = aus; H = 24 if not s.tief else 0
        if umfeld: umfeld(s, getattr(s, 'basis', aus))
        if dach is not None: s.dachflaeche([(g.difference(aus.buffer(-1)), r) for g, r in dach] if isinstance(dach, list) else dach.difference(aus.buffer(-1)))
        if s.tief: s.grund(aus)
        for k in range(1, 9): s.fill(affinity.translate(aus, 3+k*1.7, H*.5+k*2), INK, .045)
        if H:                                                                  # outer faces that look south
            wand = unary_union([affinity.translate(aus, 0, h) for h in np.arange(0, H+.1, 2)]); s.fill(wand, hx('#8d816c')); s.clip(wand.difference(aus))
            for y in np.arange(0, HG, 5):
                s.seg(0, y, 1000, y, INK, .45, .5); x = q.uniform(0, 10)
                while x < 1000: s.seg(x, y, x, y+5, INK, .4, .45); x += q.uniform(8, 15)
            s.off(); s.fill(affinity.translate(aus, 0, 7).difference(aus), INK, .28); s.line(wand, INK, 1.1)
        for g, b, i in R: s.boden(g, b)
        T = unary_union([rr(x, y, w, W*2+A*1.4 if w > 30 and not o else W*3.4, r) for x, y, r, w, o in s.D]) if s.D else Polygon(); T = T.intersection(aus); mauer = aus.difference(frei).difference(T)
        s.fill(T.difference(frei), hx('#d8caa6')); s.clip(T.difference(frei)); [s.seg(0, y, 1000, y, INK, .35, .3) for y in np.arange(0, HG, 4.5)]; s.off()
        st = unary_union([affinity.translate(mauer, 0, h) for h in np.arange(0, 9.1, 1.5)]).difference(mauer).intersection(unary_union([frei, T]))    # inner faces of the walls
        s.fill(st, hx('#8b7e68')); s.clip(st)
        for x in np.arange(0, 1000, 7): s.seg(x, 0, x, HG, INK, .4, .4)
        s.off(); s.line(st, INK, .5, .7); sh = affinity.translate(mauer, 4, 13).difference(mauer).difference(st).intersection(frei); s.fill(sh, INK, .17)
        for g, b, i in R: s.clip(g); [s.line(g, INK, k, .035) for k in (5, 11, 18, 26)]; s.off()
        for g, f in s.after: s.clip(g.difference(st) if g.difference(st).area > 0 else g); f(s, g); s.off()
        # wall tops: dressed stone
        s.fill(mauer, hx('#b9ad95')); s.clip(mauer)
        for _ in range(5200): x, y = q.uniform(0, 1000), q.uniform(0, HG); s.fill(box(x, y, x+q.uniform(5, 12), y+q.uniform(3, 6)), INK if q.random() < .5 else (1, 1, .95), q.uniform(.02, .11))
        for y in np.arange(0, HG, 7.5):
            s.seg(0, y, 1000, y, INK, .4, .34); x = q.uniform(0, 12)
            while x < 1000: s.seg(x, y, x, y+7.5, INK, .4, .34); x += q.uniform(9, 17)
        s.off(); s.line(mauer, INK, 1.5); s.line(mauer.buffer(-1.7), (1, .98, .9), .7, .5)
        if not s.tief and s.ZINNEN: s.zinnen(aus)
        for x, y, r, w, o in s.D:                                              # door leaves
            a = math.radians(r); c_, d = math.cos(a), math.sin(a)
            if w > 30 and not o: [s.line(LineString([(x+(t-.21)*w*c_, y+(t-.21)*w*d), (x+(t+.21)*w*c_, y+(t+.21)*w*d)]), hx('#6b4d33'), 2.6) for t in (-.25, .25)]
            elif not o: s.line(LineString([(x-w/2*c_, y-w/2*d), (x+w/2*c_, y+w/2*d)]), hx('#6b4d33'), 2)
        for f in s.spaeter: f(s)
        s.karte(*getattr(s, 'titel', ()))
    def zinnen(s, aus, l=8.4, gap=5.6, d=6.4):
        for p in getattr(aus, 'geoms', [aus]):
            for ring in [p.exterior]:
                e = list(ring.simplify(.8).coords); sg = 1 if ring.is_ccw else -1
                for a, b in zip(e, e[1:]):
                    L = math.dist(a, b)
                    if L < 9: continue
                    u = ((b[0]-a[0])/L, (b[1]-a[1])/L); n = (-u[1]*sg, u[0]*sg); k = max(1, int((L+gap)/(l+gap))); o = (L-(k*l+(k-1)*gap))/2
                    for i in range(k):
                        t = o+i*(l+gap); P = [(a[0]+u[0]*t+n[0]*z, a[1]+u[1]*t+n[1]*z) for t, z in ((t, -.8), (t+l, -.8), (t+l, d), (t, d))]; g = Polygon(P); s.fill(affinity.translate(g, 1.1, 1.5), INK, .4); s.fill(g, hx('#d2c7ae')); s.line(g, INK, .75); s.seg(P[0][0]+(P[3][0]-P[0][0])*.5, P[0][1]+(P[3][1]-P[0][1])*.5, P[1][0]+(P[2][0]-P[1][0])*.5, P[1][1]+(P[2][1]-P[1][1])*.5, INK, .3, .3)
    def dachflaeche(s, g):
        """Slate roofs. A list of (shape, 'h' or 'v') gives each part its ridge."""
        L = g if isinstance(g, list) else [(g, None)]; q = s.q; U = unary_union([k for k, _ in L])
        for k in range(1, 7): s.fill(affinity.translate(U, 2+k*1.6, 3+k*2), INK, .05)
        s.fill(affinity.translate(U, 0, 9).union(U), hx('#7f7460')); s.line(affinity.translate(U, 0, 9).union(U), INK, .8)
        for g, r in L:
            if g.is_empty: continue
            s.fill(g, hx('#8d8a80')); s.clip(g); x0, y0, x1, y1 = g.bounds; v = r == 'v'
            for a in np.arange(x0 if v else y0, x1 if v else y1, 6.5):
                s.seg(*((a, y0, a, y1) if v else (x0, a, x1, a)), INK, .5, .5)
                for b in np.arange((y0 if v else x0)+q.uniform(0, 9), y1 if v else x1, 11): b += q.uniform(-1, 1); s.seg(*((a, b, a+6.5, b) if v else (b, a, b, a+6.5)), INK, .4, .42); q.random() < .2 and s.fill(box(a, b, a+6.5, b+11) if v else box(b, a, b+11, a+6.5), INK if q.random() < .5 else (1, 1, .95), .1)
            if r == 'k':                                                       # pointed tower roof
                mx, my = g.centroid.x, g.centroid.y; R_ = max(x1-x0, y1-y0); e = list(g.exterior.coords)
                for a_, b_ in zip(e, e[1:]):
                    cx_, cy_ = (a_[0]+b_[0])/2-mx, (a_[1]+b_[1])/2-my; f = (cx_*.55+cy_*.8)/(math.hypot(cx_, cy_) or 1); t = Polygon([a_, b_, (mx, my)]); s.fill(t, INK if f > 0 else (1, .99, .93), .3*f if f > 0 else -.2*f); s.seg(*a_, mx, my, INK, .8, .7)
                s.disc(mx, my, 3, hx('#c9bda2')); s.circ(mx, my, 3, INK, .8); s.off(); s.line(g, INK, 1.3); continue
            if r:
                mx, my = (x0+x1)/2, (y0+y1)/2; d = min(x1-x0, y1-y0)/2; A, B = ((mx, y0+d), (mx, y1-d)) if v else ((x0+d, my), (x1-d, my))
                if v: F = [(Polygon([(x0, y0), A, B, (x0, y1)]), -.16), (Polygon([(x1, y0), A, B, (x1, y1)]), .2), (Polygon([(x0, y0), (x1, y0), A]), -.08), (Polygon([(x0, y1), (x1, y1), B]), .28)]
                else: F = [(Polygon([(x0, y0), (x1, y0), B, A]), -.16), (Polygon([(x0, y1), (x1, y1), B, A]), .24), (Polygon([(x0, y0), (x0, y1), A]), -.06), (Polygon([(x1, y0), (x1, y1), B]), .14)]
                for p, t in F: s.fill(p, INK if t > 0 else (1, .99, .93), abs(t)); s.line(p, INK, .9, .8)
                s.seg(*A, *B, INK, 3); s.seg(*A, *B, hx('#c9bda2'), 1.5)
            s.off(); s.line(g, INK, 1.3)
    def dach(s, g, *a): s.dachflaeche(g)
    # ---- furniture in one muted wood, drawn in ink ----
    def tisch(s, x, y, w, h, rot=0, st=True, col='#b08a5c'):
        Plan.tisch(s, x, y, w, h, rot, st, col); a = math.radians(rot); q = s.q
        for _ in range(int(w/16)):                                             # papers, books and candles
            d, e = q.uniform(-w/2+4, w/2-4), q.uniform(-h/4, h/4); X, Y = x+d*math.cos(a)-e*math.sin(a), y+d*math.sin(a)+e*math.cos(a); g = rr(X, Y, q.uniform(3.4, 5.4), q.uniform(3, 4.4), rot+q.uniform(-25, 25)); s.fill(g, hx(q.choice(['#efe5c8', '#e8dcb8', '#a5735a', '#7d8a86']))); s.line(g, INK, .4)
    def regal(s, x, y, w, rot=0, d=10):
        s.obj(rr(x, y, w, d, rot), hx('#a27d52'), .9, 2); a = math.radians(rot); k = -w/2+1.6; n = max(1, round(w/20))
        while k < w/2-1.8: b = s.q.uniform(1.5, 2.8); s.fill(rr(x+(k+b/2)*math.cos(a), y+(k+b/2)*math.sin(a), b*.84, d*.6, rot), shade(hx(s.q.choice(['#8f5a4c', '#5f7078', '#a08a5c', '#6f7a54', '#77687c', '#d6c8a2', '#8a6a48', '#b59a6c'])), 1)); s.seg(x+k*math.cos(a)-d*.3*math.sin(a), y+k*math.sin(a)-d*.3*math.cos(a), x+k*math.cos(a)+d*.3*math.sin(a), y+k*math.sin(a)+d*.3*math.cos(a), INK, .3, .5); k += b
        for i in range(1, n): k = -w/2+i*w/n; s.seg(x+k*math.cos(a)+d*.5*math.sin(a), y+k*math.sin(a)-d*.5*math.cos(a), x+k*math.cos(a)-d*.5*math.sin(a), y+k*math.sin(a)+d*.5*math.cos(a), INK, .9)
    def saeule(s, x, y, r=6): s.disc(x+1.8, y+2.4, r*1.05, INK, .3); s.disc(x, y, r, hx('#cbbfa4')); s.circ(x, y, r, INK, .9); s.disc(x-r*.12, y-r*.15, r*.62, hx('#e7dcc2')); s.circ(x, y, r*.62, INK, .5)
    def teppich(s, x, y, w, h, col='#8a5048', rot=0):
        g = rr(x, y, w, h, rot); s.fill(g, mix(hx(col), hx('#b39a78'), .38)); s.line(g, INK, .7); s.line(g.buffer(-2.6, join_style=2), hx('#e0cf9f'), .9, .8)
    def wendel(s, x, y, r):
        s.disc(x, y, r, hx('#d6caa9')); s.circ(x, y, r, INK, 1.1)
        for k in range(15): a = -.5+k*5.4/14; s.seg(x+r*.24*math.cos(a), y+r*.24*math.sin(a), x+r*math.cos(a), y+r*math.sin(a), INK, .75, .9); s.fill(Polygon([(x, y), (x+r*math.cos(a), y+r*math.sin(a)), (x+r*math.cos(a+.386), y+r*math.sin(a+.386))]), INK, .022*k)
        s.fill(Polygon([(x, y)]+[(x+r*math.cos(a), y+r*math.sin(a)) for a in np.linspace(4.95, 5.78, 5)]), INK, .55); s.disc(x, y, r*.22, hx('#b9ad95')); s.circ(x, y, r*.22, INK, .9)
    def lampe(s, x, y): s.glow(x, y, 20, (1, .82, .45), .5); s.disc(x, y, 2, (1, .93, .7)); s.circ(x, y, 2, INK, .5)
    def ende(s, name, limit=640):
        """Colour grading: everything moves towards sepia, stained and darkened at the edges."""
        a = np.frombuffer(bytes(s.srf.get_data()), np.uint8).reshape(s.h, s.srf.get_stride()//4, 4)[:, :s.w, 2::-1].astype(np.float32); g = (a @ np.array([.3, .59, .11], np.float32))[..., None]
        a = a*.56+g*np.array([1.06, .985, .82], np.float32)*.44; w, h = s.w, s.h; m = raster(w, h, 130, s.seed)*.13+raster(w, h, 46, s.seed+1)*.08+raster(w, h, 9, s.seed+2)*.05+raster(w, h, 3, s.seed+3)*.06
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); d = np.minimum(np.minimum(xx, w-1-xx), np.minimum(yy, h-1-yy))/w; v = np.clip(1-d/.085, 0, 1)**2; f = 1+m-v*(.42+raster(w, h, 60, s.seed+5)*.5); a = np.clip(a*f[..., None]*np.array([1, .99, .95], np.float32), 0, 255).astype(np.uint8); im = Image.fromarray(a); import io; Q = 84
        while True:
            b = io.BytesIO(); im.save(b, 'WEBP', quality=Q, method=6)
            if len(b.getvalue()) < limit*1024: break
            Q -= 4
        open(name, 'wb').write(b.getvalue()); im.save(name.replace('.webp', '.png')); print(name, im.size, len(b.getvalue())//1024, 'KB q', Q)

def umgebung(s, aus, wege, luecken=(), wiesen=(), n=78, fels=(26, 34), frei=(), seed=77):
    """Rock ledge around the outline, meadow gaps, paved ways and trees."""
    q = random.Random(seed); r = aus.buffer(fels[0]); r = max(getattr(r, 'geoms', [r]), key=lambda k: k.area)
    rand = Polygon(smooth([(x+q.uniform(-13, 13), y+q.uniform(-13, 13)) for x, y in [r.exterior.interpolate(d).coords[0] for d in np.arange(0, r.exterior.length, 62)]], 4)).buffer(0); sued = affinity.translate(rand, 0, fels[1]).union(rand)
    W = [LineString(smooth(p, 8)) for p, w in wege]; luecke = unary_union([W[i].buffer(50) for i in luecken]) if luecken else Polygon()
    wiese = unary_union([Polygon(smooth([(x+r_*q.uniform(.7, 1.2)*math.cos(t), y+r_*q.uniform(.7, 1.2)*math.sin(t)) for t in np.linspace(0, math.tau, 10)][:-1]+[(x+r_, y)], 4)).buffer(0) for x, y, r_ in wiesen]) if wiesen else Polygon(); seite = sued.difference(aus.buffer(-3)).difference(luecke).difference(wiese).buffer(-4).buffer(4)
    for p, w in wege: s.weg(p, w)
    s.felsen(seite, 21); T = []; F = unary_union([aus.buffer(20), box(290, 0, 720, 92), box(20, 1130, 262, 1250)]+[w.buffer(k/2+12) for w, (_, k) in zip(W, wege)]+list(frei)); q = random.Random(seed+5)
    for _ in range(1400):
        x, y, z = q.uniform(15, 985), q.uniform(20, 1262), q.uniform(8, 17)
        if not F.intersects(Point(x, y).buffer(z)) and all(math.dist((x, y), t[:2]) > (z+t[2])*(.8 if q.random() < .5 else 2.4) for t in T) and (not seite.intersects(Point(x, y).buffer(z*.4)) or q.random() < .12): T.append((x, y, z))
        if len(T) > n: break
    for t in sorted(T, key=lambda t: t[1]): s.baum(*t)
