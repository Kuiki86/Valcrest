"""Floor plans of castle, temple and academy. Rooms are data; walls, doors, floors and furniture follow from them."""
import json, sys
from kit import *
P_ = {'stein': '#d8ccae', 'holz': '#c69a68', 'marmor': '#ece4d2', 'mosaik': '#dfd0b0', 'erde': '#a48f6c', 'wasser': '#7fa9a6', 'gras': '#a9bd7c', 'metall': '#b7a58c', 'teppich': '#8e3b3f', 'glas': '#cfe3d4', 'dunkel': '#8d8576', 'kachel': '#d3dcd6'}
class Plan(Blatt):
    WALL = 7
    def __init__(s, w=1400, tief=False, seed=1):
        super().__init__(w, hx('#5b5346') if tief else hx('#d9cc9c')); s.q = random.Random(seed); s.R = []; s.D = []; s.V = []; s.tief = tief; s.after = []
        q = s.q
        if tief:                                   # solid rock around cellars
            for _ in range(5200):
                x, y, a, r = q.uniform(0, 1000), q.uniform(0, HG), q.uniform(0, 3.1), q.uniform(3, 9); s.seg(x, y, x+r*math.cos(a), y+r*math.sin(a), hx(q.choice(['#6d6454', '#4a4338', '#7a705d'])), q.uniform(.5, 1.6), .55)
        else:
            for _ in range(1500): x, y = q.uniform(0, 1000), q.uniform(0, HG); s.seg(x, y, x+q.uniform(-2, 2), y-q.uniform(2, 5), hx(q.choice(['#a9a86a', '#bdb27a', '#94995c'])), .6, .5)
    def baum(s, x, y, r):
        g = Polygon([(x+r*s.q.uniform(.82, 1.12)*math.cos(a), y+r*s.q.uniform(.82, 1.12)*math.sin(a)) for a in np.linspace(0, math.tau, 13, endpoint=False)]).buffer(r*.12)
        s.fill(affinity.translate(g, r*.25, r*.3), INK, .22); k = shade(hx(s.q.choice(['#7d9a55', '#6f8d4c', '#8ca862'])), s.q.uniform(.92, 1.08)); s.fill(g, k); s.fill(affinity.translate(affinity.scale(g, .55, .55), -r*.18, -r*.2), shade(k, 1.16)); s.line(g, INK, .7, .8)
    def garten(s, g, n, r=(7, 14)):
        x0, y0, x1, y1 = g.bounds; k = 0; T = []
        for _ in range(n*40):
            x, y, z = s.q.uniform(x0, x1), s.q.uniform(y0, y1), s.q.uniform(*r)
            if g.contains(Point(x, y).buffer(z)) and all(math.dist((x, y), t[:2]) > (z+t[2])*.8 for t in T): T.append((x, y, z)); k += 1
            if k >= n: break
        for t in sorted(T, key=lambda t: t[1]): s.baum(*t)
    # ---- rooms ----
    def raum(s, g, boden='stein', id=None, f=None):
        if isinstance(g, (tuple, list)): g = box(*g)
        s.R.append((g, boden, id)); 
        if f: s.after.append((g, f))
        return g
    def tuer(s, a, b, w=17, at=None, offen=False):
        z = a.buffer(s.WALL*1.35, join_style=2).intersection(b.buffer(s.WALL*1.35, join_style=2))
        if z.is_empty or z.area < 60:          # rooms apart: a short passage joins them
            p, q = nearest_points(a, b); d = p.distance(q); u = ((q.x-p.x)/d, (q.y-p.y)/d); t = s.WALL*1.0
            if d > 2*t+4: s.R.append((LineString([(p.x+u[0]*t, p.y+u[1]*t), (q.x-u[0]*t, q.y-u[1]*t)]).buffer(w*.62, cap_style=2), 'stein', None))
            r = math.degrees(math.atan2(u[1], u[0]))+90; s.D += [(p.x+u[0]*t/2, p.y+u[1]*t/2, r, w, False), (q.x-u[0]*t/2, q.y-u[1]*t/2, r, w, True)]; return
        z = max(getattr(z, 'geoms', [z]), key=lambda k: k.area); m = z.minimum_rotated_rectangle.exterior.coords; e = [(math.dist(m[i], m[i+1]), i) for i in range(2)]; L, i = max(e); r = math.degrees(math.atan2(m[i+1][1]-m[i][1], m[i+1][0]-m[i][0])); c = z.centroid; x, y = (c.x, c.y) if at is None else (c.x+(at-.5)*L*math.cos(math.radians(r)), c.y+(at-.5)*L*math.sin(math.radians(r))); s.D.append((x, y, r, min(w, L*.8), offen))
    def aussen(s, x, y, r=0, w=40): s.D.append((x, y, r, w, False))
    def boden(s, g, k):
        q = s.q; s.fill(g, hx(P_[k])); x0, y0, x1, y1 = g.bounds; s.clip(g)
        if k in ('stein', 'dunkel'):
            y = y0; 
            while y < y1:
                h = q.uniform(9, 13); x = x0-q.uniform(0, 12)
                while x < x1: w = q.uniform(12, 24); s.fill(box(x, y, x+w, y+h), INK if q.random() < .5 else (1, 1, .95), q.uniform(0, .07)); s.seg(x, y, x, y+h, INK, .4, .35); x += w
                s.seg(x0, y, x1, y, INK, .4, .35); y += h
        elif k == 'holz':
            y = y0
            while y < y1:
                s.fill(box(x0, y, x1, y+7), INK if q.random() < .5 else (1, .9, .7), q.uniform(0, .09)); s.seg(x0, y, x1, y, INK, .4, .4); x = x0+q.uniform(0, 50)
                while x < x1: s.seg(x, y, x, y+7, INK, .4, .4); x += q.uniform(35, 70)
                y += 7
        elif k in ('marmor', 'kachel'):
            t = 15 if k == 'marmor' else 9; d = hx('#b9b3ab') if k == 'marmor' else hx('#9fbab8')
            for i in range(int((x1-x0)/t)+2):
                for j in range(int((y1-y0)/t)+2):
                    if (i+j) % 2: s.fill(box(x0+i*t, y0+j*t, x0+i*t+t, y0+j*t+t), d, .42)
        elif k == 'mosaik':
            m = g.centroid
            for r in range(8, int(max(x1-x0, y1-y0)), 13): s.circ(m.x, m.y, r, INK, .4, .3)
            for a in range(0, 360, 15): s.seg(m.x, m.y, m.x+500*math.cos(math.radians(a)), m.y+500*math.sin(math.radians(a)), INK, .35, .22)
        elif k == 'gras':
            for _ in range(int(g.area/38)): x, y = q.uniform(x0, x1), q.uniform(y0, y1); s.seg(x, y, x+q.uniform(-1.5, 1.5), y-q.uniform(2, 4), hx('#7d9a55'), .5, .6)
        elif k == 'glas':
            for x in np.arange(x0, x1, 14): s.seg(x, y0, x, y1, hx('#8fb3a6'), .6, .6)
            for y in np.arange(y0, y1, 14): s.seg(x0, y, x1, y, hx('#8fb3a6'), .6, .6)
        elif k == 'wasser':
            for r in range(1, 7): s.fill(g.buffer(-r*5), hx('#4f7f86'), .13)
            for _ in range(int(g.area/260)): x, y, w = q.uniform(x0, x1), q.uniform(y0, y1), q.uniform(4, 9); s.c.move_to(x-w, y); s.c.curve_to(x-w/2, y-2.4, x+w/2, y+2.4, x+w, y); s.rgb((1, 1, 1), .35); s.c.set_line_width(.6); s.c.stroke()
        elif k == 'erde':
            for _ in range(int(g.area/60)): x, y = q.uniform(x0, x1), q.uniform(y0, y1); s.disc(x, y, q.uniform(.5, 1.6), INK, .16)
        elif k == 'metall':
            for x in np.arange(x0, x1, 18): s.seg(x, y0, x, y1, INK, .5, .3)
            for y in np.arange(y0, y1, 18): s.seg(x0, y, x1, y, INK, .5, .3)
            for x in np.arange(x0+2, x1, 18):
                for y in np.arange(y0+2, y1, 18): s.disc(x, y, .8, INK, .35)
        s.off()
    def bau(s, dach=None, wall='#6d5b49'):
        """Shadow, floors, walls with doors and windows, then furniture."""
        R = s.R; frei = [g for g, b, i in R if b in ('gras', 'offen')]; inn = unary_union([g for g, b, i in R]); W = s.WALL
        ausser = inn.buffer(W*1.5, join_style=2); ausser = ausser.buffer(3, join_style=2).buffer(-3, join_style=2)
        ausser = unary_union([Polygon(k.exterior, [i for i in k.interiors if Polygon(i).area > 9000]) for k in getattr(ausser, 'geoms', [ausser])])
        if dach is not None: s.dach(dach.difference(ausser))
        s.fill(affinity.translate(ausser, 9, 10), INK, .22 if not s.tief else .4); s.fill(ausser, hx(wall))
        for g, b, i in R:
            if b != 'offen': s.boden(g, b)
        doors = unary_union([rr(x, y, w, W*3.6, r) for x, y, r, w, o in s.D]) if s.D else Polygon(); mauer = ausser.difference(unary_union([g for g, b, i in R])).difference(doors)
        s.fill(doors.intersection(ausser).difference(unary_union([g for g, b, i in R])), hx('#c9b78f'))
        s.fill(mauer, hx(wall)); s.clip(mauer)
        for k in range(-int(HG), 1000, 6): s.seg(k, 0, k+HG, HG, INK, .5, .28)
        s.off(); s.line(mauer, INK, 1.5)
        for g, b, i in R:                       # soft shade along the walls
            s.clip(g); [s.line(g, INK, k, .055) for k in (4, 9, 15, 22)]; s.off()
        for x, y, r, w, o in s.D:
            if w > 30: 
                for t in (-.25, .25): a = math.radians(r); s.line(LineString([(x+(t-.2)*w*math.cos(a), y+(t-.2)*w*math.sin(a)), (x+(t+.2)*w*math.cos(a), y+(t+.2)*w*math.sin(a))]), hx('#7a4a24'), 2.6)
            elif not o: a = math.radians(r); s.line(LineString([(x-w/2*math.cos(a), y-w/2*math.sin(a)), (x+w/2*math.cos(a), y+w/2*math.sin(a))]), hx('#7a4a24'), 2.4)
        for g, f in s.after: s.clip(g.buffer(1)); f(s, g); s.off()
    def dach(s, g, col='#5a6f8f', t=9):
        """Roofs of the storey below."""
        s.fill(affinity.translate(g, 8, 9), INK, .25); s.fill(g, hx(col)); s.clip(g); x0, y0, x1, y1 = g.bounds
        for y in np.arange(y0, y1, t):
            s.seg(x0, y, x1, y, INK, .6, .4)
            for x in np.arange(x0+(t if int((y-y0)/t) % 2 else 0), x1, t*1.8): s.seg(x, y, x, y+t, INK, .4, .3)
        s.off(); s.line(g, INK, 1.4)
    # ---- furniture ----
    def treppe(s, x, y, w, h, rot=0):
        g = rr(x, y, w, h, rot); s.obj(g, hx('#cdbf9d')); n = max(4, int(h/5)); a = math.radians(rot)
        for k in range(1, n): d = -h/2+k*h/n; cx, cy = x-d*math.sin(a), y+d*math.cos(a); s.seg(cx-w/2*math.cos(a), cy-w/2*math.sin(a), cx+w/2*math.cos(a), cy+w/2*math.sin(a), INK, .7, .35+.5*k/n)
    def wendel(s, x, y, r):
        s.disc(x, y, r, hx('#cdbf9d')); s.circ(x, y, r, INK, 1.1)
        for k in range(16): a = k*math.tau/16; s.seg(x+r*.22*math.cos(a), y+r*.22*math.sin(a), x+r*math.cos(a), y+r*math.sin(a), INK, .7, .35+.04*k)
        s.disc(x, y, r*.22, hx('#6d5b49'))
    def saeule(s, x, y, r=6): s.disc(x+2, y+2.4, r*1.1, INK, .25); s.obj(rr(x, y, r*2.1, r*2.1), hx('#cfc3a5'), .7, 0); s.disc(x, y, r*.8, hx('#f1ead6')); s.circ(x, y, r*.8, INK, .7)
    def tisch(s, x, y, w, h, rot=0, st=True, col='#8c5f38'):
        a = math.radians(rot); u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
        if st:
            for k in range(max(1, int(w/15))):
                d = -w/2+(k+.5)*w/max(1, int(w/15))
                for z in (-1, 1): s.obj(rr(x+u[0]*d+v[0]*z*(h/2+5), y+u[1]*d+v[1]*z*(h/2+5), 7, 6, rot), hx('#a9774a'), .6, 1)
        s.obj(rr(x, y, w, h, rot), hx(col), 1); s.line(rr(x, y, w-4, h-4, rot), INK, .4, .5)
    def regal(s, x, y, w, rot=0, d=9):
        s.obj(rr(x, y, w, d, rot), hx('#6f4a2b'), .8, 1.6); a = math.radians(rot); k = -w/2+1.6
        while k < w/2-1.8: b = s.q.uniform(1.6, 3); s.fill(rr(x+(k+b/2)*math.cos(a), y+(k+b/2)*math.sin(a), b*.85, d*.62, rot), hx(s.q.choice(['#a3303a', '#33558a', '#86661a', '#4b7134', '#5b46a0', '#d8c9a0', '#8a4b22']))); k += b
    def regale(s, g, n=0, rand=True):
        x0, y0, x1, y1 = g.bounds; w, h = x1-x0, y1-y0
        if rand:
            s.regal((x0+x1)/2, y0+6, w-24)
        for k in range(n):
            y = y0+h*(k+1)/(n+1)+6
            for z in (-1, 1): s.regal((x0+x1)/2+z*w*.25, y, w*.36)
    def teppich(s, x, y, w, h, col='#8e3b3f', rot=0): g = rr(x, y, w, h, rot); s.fill(g, hx(col)); s.line(g, INK, .8); s.line(g.buffer(-3, join_style=2), hx('#d8b45a'), 1.2)
    def bett(s, x, y, rot=0, col='#5a6f9a'): a = math.radians(rot); s.obj(rr(x, y, 17, 28, rot), hx('#efe6d0'), .8); s.fill(rr(x-5*math.sin(a), y+5*math.cos(a), 16, 17, rot), hx(col)); s.obj(rr(x+10*math.sin(a), y-10*math.cos(a), 11, 6, rot), hx('#fffaf0'), .5, .5)
    def sarg(s, x, y, rot=0): s.obj(rr(x, y, 17, 36, rot), hx('#cfc8b8'), 1); a = math.radians(rot); s.line(rr(x, y, 11, 29, rot), INK, .5, .6); s.seg(x+10*math.sin(a), y-10*math.cos(a), x-8*math.sin(a), y+8*math.cos(a), INK, .8); s.seg(x-4*math.cos(a)+4*math.sin(a), y-4*math.sin(a)-4*math.cos(a), x+4*math.cos(a)+4*math.sin(a), y+4*math.sin(a)-4*math.cos(a), INK, .8)
    def fass(s, x, y, r=8): s.disc(x+1.6, y+1.8, r, INK, .25); s.disc(x, y, r, hx('#9a6a3c')); s.circ(x, y, r, INK, .9); s.circ(x, y, r*.72, hx('#5b4129'), 1.1); s.seg(x-r*.6, y, x+r*.6, y, INK, .4, .5)
    def truhe(s, x, y, rot=0, gold=False):
        s.obj(rr(x, y, 17, 11, rot), hx('#8a5a30'), .9); s.line(rr(x, y, 17, 4, rot), hx('#d8b45a'), .9)
        if gold: s.gold(x, y+9, 9)
    def gold(s, x, y, r):
        for _ in range(int(r*4)): a, d = s.q.uniform(0, 6.3), r*s.q.random()**.6; s.disc(x+d*math.cos(a), y+d*.7*math.sin(a), 1.5, hx(s.q.choice(['#e8c453', '#d8a93a', '#f4dc86']))); s.circ(x+d*math.cos(a), y+d*.7*math.sin(a), 1.5, INK, .25, .6)
    def altar(s, x, y, col='#d8b45a', rot=0, w=30): s.obj(rr(x, y, w, 13, rot), hx('#efe7d2'), 1); s.line(rr(x, y, w-5, 8, rot), hx(col), 1.6); s.glow(x, y, 17, (1, .85, .45), .45); s.disc(x, y, 3, hx(col)); s.circ(x, y, 3, INK, .6)
    def thron(s, x, y): s.teppich(x, y+22, 74, 62); s.obj(rr(x, y+2, 34, 32), hx('#d8b45a'), 1.3); s.obj(rr(x, y+5, 21, 21), hx('#8e2f36'), .9, 0); s.obj(rr(x, y-13, 38, 7), hx('#e8c862'), 1.1, 0); s.disc(x, y-13, 3.4, hx('#3f64a0'))
    def kreis(s, x, y, r, col='#5b46a0', n=6):
        k = hx(col); s.glow(x, y, r*1.25, k, .28); [s.circ(x, y, r*f, k, 1.6 if f == 1 else .9, .9) for f in (1, .86, .4)]; P = [(x+r*.86*math.cos(a), y+r*.86*math.sin(a)) for a in np.linspace(-math.pi/2, 1.5*math.pi, n, endpoint=False)]; st = 2 if n > 4 else 1
        for i in range(n): s.seg(*P[i], *P[(i+st) % n], k, .9, .9)
        for p in P: s.disc(*p, 2.6, k); s.disc(*p, 1.1, (1, 1, 1))
    def kristall(s, x, y, r=7, col='#7fe0ea'): s.glow(x, y, r*2.6, hx(col), .5); g = Polygon([(x, y-r*1.5), (x+r*.7, y-r*.3), (x+r*.45, y+r), (x-r*.45, y+r), (x-r*.7, y-r*.3)]); s.obj(g, hx(col), .8, 1.4); s.seg(x, y-r*1.5, x-r*.1, y+r, (1, 1, 1), .8, .7); s.seg(x-r*.7, y-r*.3, x+r*.7, y-r*.3, INK, .4, .6)
    def spiegel(s, x, y, rot=0): s.obj(rr(x, y, 19, 5, rot), hx('#d8b45a'), .8, 1.4); s.fill(rr(x, y, 15, 2.4, rot), hx('#dff2f6'))
    def brunnen(s, x, y, r=22): s.disc(x+3, y+3, r, INK, .22); s.disc(x, y, r, hx('#d8ccae')); s.circ(x, y, r, INK, 1.2); s.disc(x, y, r*.78, hx('#7fa9a6')); s.circ(x, y, r*.78, INK, .8); s.circ(x, y, r*.5, (1, 1, 1), .7, .6); s.disc(x, y, r*.22, hx('#d8ccae')); s.circ(x, y, r*.22, INK, .8)
    def portal(s, x, y, r): s.glow(x, y, r*1.5, hx('#5b46a0'), .55); s.disc(x, y, r, hx('#2c2358')); [s.circ(x, y, r*f, hx(k), 1.6, .8) for f, k in ((.8, '#7f6ad0'), (.58, '#a18bf0'), (.34, '#d7ccff'))]; s.circ(x, y, r, hx('#b98a4a'), 6); s.circ(x, y, r+3.4, INK, 1); s.circ(x, y, r-3.4, INK, .8); [s.disc(x+r*math.cos(a), y+r*math.sin(a), 3, hx('#7fe0ea')) for a in np.arange(0, 6.2, math.pi/4)]
    def baenke(s, x, y, w, n, dy=13, gap=16):
        for k in range(n):
            for z in (-1, 1): s.obj(rr(x+z*(w/4+gap/2), y+k*dy, w/2-gap, 5), hx('#8c5f38'), .6, 1.2)
    def hoersaal(s, x, y, r0, n, a0=20, a1=160, dr=13):
        for k in range(n):
            r = r0+k*dr; s.c.arc(x, y, r, math.radians(a0), math.radians(a1)); s.rgb(INK, .3); s.c.set_line_width(8.4); s.c.stroke(); s.c.arc(x, y, r, math.radians(a0), math.radians(a1)); s.rgb(hx('#a9774a')); s.c.set_line_width(6.4); s.c.stroke()
        s.obj(rr(x, y+2, 34, 10), hx('#7a4a24'), .9)
    def labor(s, x, y, w=60, rot=0):
        s.tisch(x, y, w, 16, rot, False, '#9b8a72'); a = math.radians(rot)
        for k in range(int(w/11)): d = -w/2+7+k*11; X, Y = x+d*math.cos(a), y+d*math.sin(a)+s.q.uniform(-3, 3); s.disc(X, Y, s.q.uniform(1.8, 3.2), hx(s.q.choice(['#7fe0ea', '#8f7fc0', '#7fb36a', '#d98a4a', '#c9d3d6']))); s.circ(X, Y, 3, INK, .5, .7)
    def pflanze(s, x, y, r=8):
        s.disc(x+1.5, y+1.8, r*.7, INK, .2)
        for k in range(7): a = k*math.tau/7+s.q.random(); s.fill(affinity.rotate(affinity.scale(Point(x+r*.55, y).buffer(1), r*.55, r*.22), math.degrees(a), origin=(x, y)), shade(hx('#6f9a4e'), s.q.uniform(.85, 1.15)))
        s.disc(x, y, r*.2, hx('#c0607a'))
    def kamin(s, x, y, rot=0): s.obj(rr(x, y, 34, 11, rot), hx('#b8aa8c'), 1); s.fill(rr(x, y, 21, 7, rot), hx('#3a2a22')); s.glow(x, y, 20, (1, .55, .15), .6); s.disc(x, y, 2.6, (1, .8, .3))
    def runde(s, x, y, r=13, n=5, col='#8c5f38'):
        for k in range(n): a = k*math.tau/n+.3; s.disc(x+(r+6)*math.cos(a), y+(r+6)*math.sin(a), 3.8, hx('#a9774a')); s.circ(x+(r+6)*math.cos(a), y+(r+6)*math.sin(a), 3.8, INK, .6)
        s.disc(x+1.6, y+1.8, r, INK, .22); s.disc(x, y, r, hx(col)); s.circ(x, y, r, INK, .9)
    def statue(s, x, y): s.obj(rr(x, y, 17, 17), hx('#c4b99d'), .9); s.disc(x, y, 5.6, hx('#efe8d6')); s.circ(x, y, 5.6, INK, .8); s.disc(x, y-1, 2.6, hx('#d9cfb7')); s.circ(x, y-1, 2.6, INK, .6)
