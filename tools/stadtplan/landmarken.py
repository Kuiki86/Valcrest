# Landmarks: footprints (FOOT) are kept clear of ordinary houses; LM maps place ids to coordinates.
FOOT = []; TODO = []; HARB = []
STONE, BLUE, TEAL, GOLD, RED, VIOLET = hx('#d6c8a6'), hx('#4f6d95'), hx('#5b9490'), hx('#c9993f'), hx('#a04634'), hx('#6a5b94')
def smooth_(pts, n=6):
    P = [np.array(p, float) for p in pts]; m = len(P); o = []
    for i in range(m):
        p0, p1, p2, p3 = (P[(i+k) % m] for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False): o.append(tuple(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)))
    return o
ZS = dict(castle=['palace'], kroneside=['turnier','kaserne','palace'], zoo=['zoo'], academy=['academy'], temple=['temple','kraeuter','ruhe','pilger'], handel=['handel'], zollhof=['zollhof'], brass=['kraftwerk','zahnrad','pruef','druck'],
 stone=['galgen','woche','jahr','vierbr','buergergarten','friedhof','tier'], slums=['bruecke','lumpen','gassenarena'], deepgate=['deep'], arena=['arena','markt','fisch'], grove=['tree','circle','camp','pond','orchard','maze'])
def need(*g):
    for q in g:
        z = lage.zone(*q.centroid.coords[0]); assert z, q.centroid; FOOT.append(affinity.translate(q, *lage.off(z)))
def later(f):
    def go():
        for z in ZS[f.__name__]:
            (a, b), _, (rx, ry) = lage.ZONE[z]
            l = 440 if (f.__name__, z) == ('kroneside', 'palace') else a-rx     # keep neighbours out of the palace frame
            c.save(); c.translate(*lage.off(z)); c.rectangle(l, b-ry, a+rx-l, 2*ry); (c.new_path() if f.__name__ == 'academy' else c.clip()); f(); c.restore()
    (LATE if f.__name__ == 'academy' else TODO).append(go); return f
LATE = []      # rises above the city wall behind it, so it is drawn after the wall
def draw_late():
    for f in LATE: f()
def draw_landmarks():
    for f in TODO: f()
def draw_harbour():
    c.save(); c.translate(0, SOUTH)
    for f in HARB: f()
    c.restore()
class _LM(dict):
    # every explicit position is given in draft coordinates
    def __setitem__(self, k, v): super().__setitem__(k, lage.P(*v))
    def update(self, o):
        for k, v in o.items(): self[k] = v
LM = _LM()
def big(i, x, y, w, h, rot=0, col=None, hgt=3, hip=True, extra=None):
    """A named building: footprint, roof, optional extra drawing."""
    LM[i] = (x, y); x, y = LM[i]; p = rrect(x, y, w, h, rot); FOOT.append(p)
    def go():
        house(p, col or STONE, hgt, hip); line(p, INK, .6)
        if extra: extra(x, y)
    TODO.append(go)
def spire(x, y, r, col, h=3):
    disc(x+r*.5+h*.4, y+r*.65+h*.5, r, INK, .28); disc(x, y, r, col)
    for k in range(8):
        a = k*math.pi/4; l = math.cos(a)*SUN[0]+math.sin(a)*SUN[1]
        c.move_to(x, y); c.arc(x, y, r, a-math.pi/8, a+math.pi/8); c.close_path(); rgb(shade(col, 1+.3*l)); c.fill()
    circ(x, y, r, INK, .45); disc(x, y, r*.13, INK)
def dome(x, y, r, col):
    disc(x+r*.35, y+r*.45, r, INK, .3); disc(x, y, r, shade(col, .82)); disc(x-r*.12, y-r*.15, r*.8, col); disc(x-r*.28, y-r*.33, r*.4, shade(col, 1.25), .85)
    for k in range(10): a = k*math.pi/5; seg(x, y, x+r*math.cos(a), y+r*math.sin(a), INK, .22, .4)
    circ(x, y, r, INK, .55); disc(x, y, r*.16, GOLD); circ(x, y, r*.16, INK, .25)

# ---- Kronhügel: castle on its rock ----
need(GR['palace'], GR['turnier'], GR['kaserne'])
@later
def castle():
    x, y = 512, 106
    rock = Polygon(smooth_([(448,80),(478,60),(530,56),(576,70),(588,108),(574,146),(530,160),(482,156),(450,134),(440,106)])); cast(rock, 6, .35); fill(rock, hx('#b6a98c')); line(rock, INK, .8); hachure(list(affinity.scale(rock, .96, .96).exterior.coords), -1, 170, 6, .6)
    court = rrect(x, y+4, 100, 62); cast(court, 4); fill(court, hx('#e6d9b8')); line(court, INK, .7)
    for q in ((x-26, y+10, 10, 30, 0), (x+26, y+10, 10, 30, 0), (x, y-4, 58, 9, 0)): house(rrect(*q), shade(BLUE, 1.08), 3.4)
    for q in ((-31,-8),(31,-8),(-26,25),(26,25),(0,-23),(-24,-23),(24,-23)): spire(x+q[0], y+q[1], 3.8, shade(BLUE, 1.12), 5)
    seg(512, 142, 512, 190, INK, 5.6, .6); seg(512, 142, 512, 190, ST, 4.6); [seg(509.8, k, 514.2, k, INK, .3, .5) for k in range(146, 190, 3)]
    for bx in ((x, y-23, 92, 12, 0), (x-42, y+4, 12, 50, 0), (x+42, y+4, 12, 50, 0), (x-22, y+30, 34, 8, 0), (x+22, y+30, 34, 8, 0)): house(rrect(*bx), BLUE, 3)
    house(rrect(x, y-4, 30, 24), shade(BLUE, .92), 6);
    for sx, sy, r in ((-48,-27,6),(48,-27,6),(-48,33,6),(48,33,6),(-15,-15,4.6),(15,-15,4.6),(-15,8,4.6),(15,8,4.6),(-6,30,3.6),(6,30,3.6)): spire(x+sx, y+sy, r, BLUE, 5)
    spire(x, y-4, 8.4, shade(BLUE, 1.1), 9); disc(x, y-4, 1.6, GOLD)
    for px, py, w, h in ((456,78,16,20),(452,136,20,16),(604,150,14,18)):
        f = rrect(px, py, w, h); fill(f, hx('#a8b977')); line(f, INK, .3)
        for k in range(3): line(affinity.scale(f, .75-.22*k, .75-.22*k), INK, .3, .6);
    disc(590, 96, 6, WATER); circ(590, 96, 6, INK, .4); circ(590, 96, 3, INK, .3)
    wood(GR['palace'].difference(rrect(x, y+4, 122, 86)), .006, 1.8, 3)
LM.update({'KRH-002':(512,102),'KRH-022':(470,80),'KRH-001':(452,168),'KRH-024':(604,150),'KRH-034':(452,136),'KRH-025':(568,166),'KRH-035':(596,122),'KRH-054':(456,78),'KRH-014':(560,146),'KRH-013':(512,192),
 'KRH-042':(590,96),'KRH-044':(434,110),'KRH-055':(566,64),'KRH-038':(620,108),'KRH-052':(560,79),'KRH-039':(484,170),'KRH-041':(536,172),'KRH-016':(388,196),'KRH-004':(377,122),'KRH-005':(377,137)})
@later
def kroneside():
    g = GR['turnier']; fill(g, LAWN); line(g, INK, .4); line(affinity.scale(g, .7, .55), INK, .5); seg(366, 208, 410, 184, RED, .8)
    for k in (-1, 1):
        f = rrect(388+k*11, 196+k*13*.9, 34, 4, -28); house(f, shade(RED, 1.1) if k < 0 else BLUE, 1.5)
    k = GR['kaserne']; fill(k, hx('#e9dcb8')); line(k, INK, .5)
    house(rrect(377, 118, 40, 9), hx('#7f8a93'), 3); house(rrect(361, 134, 8, 22), hx('#7f8a93'), 3); house(rrect(393, 134, 8, 22), hx('#7f8a93'), 3)
    for q in ((359,114),(395,114)): spire(*q, 4, hx('#6f7b88'), 3)
    gate(512, 191, 0, '')
big('KRH-043', 606, 236, 26, 18, -14, RED, 4, extra=lambda x, y: dome(x, y, 5.5, GOLD)); big('KRH-050', 450, 246, 26, 13, 6, hx('#8895a3'), 4); big('KRH-046', 646, 210, 15, 15, 10, STONE, 3, extra=lambda x, y: dome(x, y, 5, hx('#9db4bd')))
big('KRH-031', 372, 262, 20, 13, -8, hx('#8a6d5a'), 3); big('KRH-028', 664, 236, 20, 14, 24, BLUE, 4)
tg = ell(350, 90, 19, 14, 20) if 'ell' in globals() else affinity.rotate(affinity.scale(Point(350, 90).buffer(1), 19, 14), 20)
need(tg); LM['KRH-049'] = (350, 90)
@later
def zoo():
    fill(tg, LAWN); line(tg, INK, .5);
    for k in range(5): a = k*1.256; circ(350+11*math.cos(a), 90+8*math.sin(a), 3.4, INK, .4, .8)
    wood(tg, .02, 1.6, 2.4)

# ---- Arkanum: castle of the academy on its rock above the lake. Drawn with visible walls: heights point north ----
need(GR['academy'])
import shapely, shapely.geometry.polygon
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
SW = hx('#d9cdb0'); GOLDL = hx('#f6cf6a'); SLATE = hx('#5a5688'); B3 = []; r3 = random.Random(77)
def put(key, f): B3.append((key, f))
def lit(nx, ny): return .9-.17*nx+.05*ny
def quad(q, col, w=.32): p = Polygon(q); fill(p, col); line(p, INK, w)
def pane(ax, ay, ux, uy, t, z, w, h, on):
    x, y = ax+ux*t, ay+uy*t; q = [(x-ux*w/2, y-uy*w/2-z), (x+ux*w/2, y+uy*w/2-z), (x+ux*w/2, y+uy*w/2-z-h*.72), (x, y-z-h), (x-ux*w/2, y-uy*w/2-z-h*.72)]
    p = Polygon(q); fill(p, GOLDL if on else hx('#3d3547')); line(p, INK, .16, .8)
def shadow(P, h): fill(unary_union([affinity.translate(P, h*k*.055, h*k*.034) for k in range(0, 11)]).convex_hull, INK, .26)
def prism(P, h, col=SW, z=0, win=3.4, rows=None, crenel=False, tall=False):
    """Upright walls of a footprint; only the sides that face the viewer are seen."""
    e = list(shapely.geometry.polygon.orient(P, 1).exterior.coords); F = []
    for (x1, y1), (x2, y2) in zip(e, e[1:]):
        L = math.hypot(x2-x1, y2-y1)
        if L < .3: continue
        nx, ny = (y2-y1)/L, -(x2-x1)/L
        if ny > .02: F.append((y1+y2, x1, y1, x2, y2, L, nx, ny))
    for _, x1, y1, x2, y2, L, nx, ny in sorted(F):
        k = shade(col, lit(nx, ny)); quad([(x1, y1-z), (x2, y2-z), (x2, y2-z-h), (x1, y1-z-h)], k); ux, uy = (x2-x1)/L, (y2-y1)/L
        if abs(ux) < .25: continue
        for q in range(1, int(h/2.6)): seg(x1, y1-z-q*2.6, x2, y2-z-q*2.6, INK, .1, .16)
        if win and L > 3:
            n = max(1, int(L/win)); R = rows or max(1, int((h-1.5)/6))
            for i in range(n):
                t = (i+.5)*L/n
                if tall: pane(x1, y1, ux, uy, t, z+h*.2, 1.7, h*.66, True)
                else:
                    for j in range(R): pane(x1, y1, ux, uy, t, z+1.6+j*(h-1.2)/R, .95, 2.3, r3.random() < .5)
                if tall and i: x, y = x1+ux*(t-L/n/2), y1+uy*(t-L/n/2); quad([(x-.5, y-z+.9), (x+.5, y-z+.9), (x+.4, y-z-h*.8), (x-.4, y-z-h*.8)], shade(k, 1.08), .22)
        if crenel:
            for i in range(int(L/1.9)): x, y = x1+ux*(i*1.9+.6), y1+uy*(i*1.9+.6); quad([(x, y-z-h), (x+ux, y+uy-z-h), (x+ux, y+uy-z-h-1), (x, y-z-h-1)], shade(k, 1.06), .18)
def wing(x, y, w, d, rot, h, rh, col, key=None, win=3.4, tall=False, dorm=0, wall=SW):
    """House or hall with a steep gable roof; w runs along the ridge."""
    P = rrect(x, y, w, d, rot); u = (math.cos(math.radians(rot)), math.sin(math.radians(rot))); v = (-u[1], u[0])
    if v[1] < 0: v = (-v[0], -v[1])
    def at(a, b, z): return (x+u[0]*a+v[0]*b, y+u[1]*a+v[1]*b-z)
    def go():
        prism(P, h, wall, win=win, tall=tall); a, b = w/2+.6, d/2+.8
        N = Polygon([at(-a, -b, h), at(a, -b, h), at(a, 0, h+rh), at(-a, 0, h+rh)]); fill(N, shade(col, 1.12-.1*u[1])); line(N, INK, .35)
        for s in (-1, 1):
            if s*u[1] > .02: quad([at(s*w/2, -d/2, h), at(s*w/2, d/2, h), at(s*w/2, 0, h+rh)], shade(wall, lit(s*u[0], s*u[1]))); pane(*at(s*w/2, 0, 0), v[0], v[1], 0, h+rh*.12, 1.3, 2.6, True)
        S_ = Polygon([at(-a, b, h-.4), at(a, b, h-.4), at(a, 0, h+rh), at(-a, 0, h+rh)]); fill(S_, shade(col, .9-.16*v[0])); line(S_, INK, .4)
        for q in (.22, .44, .66, .85): seg(*at(-a, b*(1-q), h+rh*q), *at(a, b*(1-q), h+rh*q), INK, .13, .35)
        seg(*at(-a, 0, h+rh), *at(a, 0, h+rh), shade(col, 1.4), .5, .8)
        for i in range(dorm):
            t = -w/2+(i+.5)*w/dorm; q = at(t, b*.62, h+rh*.3); quad([(q[0]-1.2, q[1]), (q[0]+1.2, q[1]), (q[0]+1.2, q[1]-1.8), (q[0], q[1]-3.4), (q[0]-1.2, q[1]-1.8)], shade(wall, .95), .22); pane(*q, 1, 0, 0, .3, .9, 1.6, True)
            seg(q[0]-1.6, q[1]-1.5, q[0], q[1]-3.6, shade(col, .7), .55); seg(q[0], q[1]-3.6, q[0]+1.6, q[1]-1.5, shade(col, .7), .55)
        for s in (-1, 1): q = at(s*a, 0, h+rh); seg(*q, q[0], q[1]-1.8, INK, .3)
    SHD.append((P, h+rh*.6)); put(key or P.bounds[3], go)
SHD = []
def side(x0, x1, col, a=1):
    g = C.LinearGradient(x0, 0, x1, 0)
    for t, f in ((0, .92), (.28, 1.13), (.62, .9), (1, .62)): g.add_color_stop_rgba(t, *shade(col, f), a)
    return g
def body(P, x0, x1, col): path(P); c.set_source(side(x0, x1, col)); c.fill(); line(P, INK, .4)
def turm(x, y, r, h, ch, col, z=0, key=None, top='cone', wall=SW, ring_=True, flag=None):
    """Round tower: cone, dome or battlements on top."""
    def go():
        o = Point(x, y); t = y-z-h
        body(affinity.translate(o.buffer(r), 0, -z).union(Point(x, t).buffer(r)).convex_hull, x-r, x+r, wall)
        for i, a in enumerate((-.52, .05, .6) if r > 4.5 else (0,)):
            for q in np.arange(3+i*1.7, h-4, 6.2): pane(x+r*math.sin(a), y+r*math.cos(a)*.98, 1, 0, 0, z+q, .95 if r > 4.5 else .8, 2.4, r3.random() < .55)
        R = r*1.16
        if ring_:
            body(Point(x, t+1.4).buffer(R).union(Point(x, t-.6).buffer(R)).convex_hull, x-R, x+R, shade(wall, 1.04))
            for a in np.linspace(-1.2, 1.2, 9 if r > 5 else 6): seg(x+R*math.sin(a), t+1.4+R*math.cos(a), x+R*math.sin(a), t-.3+R*math.cos(a), INK, .2, .6)
        t -= .6; R = r*1.24
        if top == 'cone':
            body(Point(x, t).buffer(R).union(Point(x, t-ch).buffer(.12)).convex_hull, x-R, x+R, col)
            for a in np.linspace(-1.25, 1.25, 7): seg(x+R*math.sin(a), t+R*math.cos(a), x, t-ch, INK, .14, .4)
            for q in (.3, .58): c.save(); c.arc(x, t-ch*q, R*(1-q), .25, math.pi-.25); rgb(INK, .3); c.set_line_width(.16); c.stroke(); c.restore()
            seg(x, t-ch, x, t-ch-3, INK, .35); disc(x, t-ch-.4, .6, GOLD)
            if flag: fill(Polygon([(x, t-ch-3), (x+4, t-ch-2.2), (x, t-ch-1.2)]), flag); line(Polygon([(x, t-ch-3), (x+4, t-ch-2.2), (x, t-ch-1.2)]), INK, .2)
        elif top == 'dome':
            g = Point(x, t).buffer(r*1.08).union(affinity.scale(Point(x, t-ch*.45).buffer(r*1.0), 1, 1)).convex_hull; body(g, x-r, x+r, col)
            for a in (-.8, -.3, .3, .8): c.move_to(x+r*1.05*math.sin(a), t+r*1.05*math.cos(a)); c.curve_to(x+r*1.1*math.sin(a), t-ch*.4, x+r*.5*math.sin(a), t-ch*.45-r*.9, x, t-ch*.45-r); rgb(INK, .4); c.set_line_width(.18); c.stroke()
            seg(x, t-ch*.45-r, x, t-ch*.45-r-2.6, INK, .4); disc(x, t-ch*.45-r-2.6, .8, GOLD)
        else:
            disc(x, t, r*1.02, shade(wall, .86)); circ(x, t, r*1.02, INK, .3)
            for a in range(0, 360, 30): q = rrect(x+R*.93*math.cos(math.radians(a)), t-.5+R*.93*math.sin(math.radians(a)), 1.3, 1.3); fill(q, shade(wall, 1.05)); line(q, INK, .18)
    if not z: SHD.append((Point(x, y).buffer(r), h+ch*.5))
    put(key or y+r, go)
def pyramid(P, z, ch, col):
    e = list(shapely.geometry.polygon.orient(P.buffer(.9, join_style=2), 1).exterior.coords); m = P.centroid; ap = (m.x, m.y-z-ch); F = []
    for (x1, y1), (x2, y2) in zip(e, e[1:]): L = math.hypot(x2-x1, y2-y1); F.append((y1+y2, x1, y1, x2, y2, (y2-y1)/L))
    for _, x1, y1, x2, y2, nx in sorted(F):
        quad([(x1, y1-z), (x2, y2-z), ap], shade(col, .98-.24*nx), .3)
        for q in (.25, .5, .72): seg(x1+(ap[0]-x1)*q, y1-z+(ap[1]-y1+z)*q, x2+(ap[0]-x2)*q, y2-z+(ap[1]-y2+z)*q, INK, .12, .35)
    seg(*ap, ap[0], ap[1]-4, INK, .4); disc(ap[0], ap[1]-.5, .8, GOLD)
def mauer(x1, y1, x2, y2, h=8, w=3):
    P = LineString([(x1, y1), (x2, y2)]).buffer(w/2, cap_style=2)
    def go(): prism(P, h, shade(SW, .95), win=0, crenel=True); t = affinity.translate(P, 0, -h); fill(t, shade(SW, 1.05)); line(t, INK, .35); prism(LineString([(x1, y1), (x2, y2)]).buffer(w/2, cap_style=2), .01, SW, h, 0, crenel=True)
    SHD.append((P, h)); put((y1+y2)/2, go)
def steg(x1, y1, z1, x2, y2, z2, key):
    """Covered bridge high up between two towers."""
    def go():
        a, b = (x1, y1-z1), (x2, y2-z2); quad([a, b, (b[0], b[1]+3), (a[0], a[1]+3)], shade(SW, .9), .3); quad([(a[0], a[1]-2), (b[0], b[1]-2), b, a], SLATE, .3)
        for q in (.25, .5, .75): pane(a[0]+(b[0]-a[0])*q, a[1]+(b[1]-a[1])*q+2.6, 1, 0, 0, 0, 1, 1.8, True)
    put(key, go)
ROCK = Polygon(smooth([(748,150),(766,116),(784,106),(802,90),(828,92),(846,84),(876,90),(898,106),(908,126),(922,148),(926,184),(931,206),(923,236),(904,244),(892,260),(864,266),(846,276),(822,270),(806,258),(784,256),(764,242),(757,222),(747,200),(752,176)], 6))
def fels(P, h, seed=3):
    """Rock below a castle ground: ragged face that drops towards the viewer."""
    q = random.Random(seed); e = list(shapely.geometry.polygon.orient(P, 1).exterior.coords); low = []; n = len(e)
    d = [max(0, (e[(i+1) % (n-1)][0]-e[i-1][0])*-1/max(.1, math.dist(e[(i+1) % (n-1)], e[i-1]))) for i in range(n-1)]
    f = unary_union([P]+[Polygon([e[i], e[(i+1) % (n-1)], (e[(i+1) % (n-1)][0], e[(i+1) % (n-1)][1]+h*d[(i+1) % (n-1)]*q.uniform(.8, 1.15)+.1), (e[i][0]+q.uniform(-1.5, 1.5), e[i][1]+h*d[i]*q.uniform(.75, 1.2)+.1)]).buffer(.4) for i in range(n-1)])
    fill(affinity.translate(f, 3, 3), INK, .25); fill(f, hx('#8f8471')); line(f, INK, .7)
    for i in range(n-1):
        if d[i] < .15: continue
        for _ in range(3):
            t = q.random(); j = (i+1) % (n-1); x = e[i][0]+(e[j][0]-e[i][0])*t; y = e[i][1]+(e[j][1]-e[i][1])*t; L = h*d[i]; a = q.uniform(.0, .4); s = q.uniform(1.5, 3.4)
            g = Polygon([(x-s*.5, y+L*a), (x+s*.6, y+L*a+.8), (x+s*.8, y+L*(a+.45)), (x+q.uniform(-.6, .6), y+L*(a+.62)), (x-s*.7, y+L*(a+.35))]); fill(g, shade(hx('#a59a85'), q.uniform(.72, 1.15))); line(g, INK, .22, .7)
    fill(P, hx('#b9c08d')); line(P, INK, .45); line(P.buffer(-1.6), hx('#efe3c4'), .5, .6)
@later
def academy():
    g = GR['academy']; water(lake, 3)
    keep = unary_union([ROCK.buffer(9), lake.buffer(3), rrect(763, 298, 34, 72), Point(904, 346).buffer(15), Point(764, 336).buffer(12), LineString([(774,362),(784,346)]).buffer(6)])
    wood(g.difference(keep), .014, 1.8, 3.1, GREEN+[hx('#b98fa8'), hx('#a987a6')])
    for k in range(7): a = k*math.tau/7; glow(880+27*math.cos(a), 314+14*math.sin(a), 5, (.5, .9, 1), .5); disc(880+27*math.cos(a), 314+14*math.sin(a), 1.6, (.6, .92, 1)); circ(880+27*math.cos(a), 314+14*math.sin(a), 1.6, INK, .3)
    # training arena, greenhouses, elemental beds on the west bank; menagerie in the south-east
    f = affinity.scale(Point(759, 274).buffer(1), 13, 9.5); fill(f, hx('#e6d9b6')); line(f, INK, .6); line(affinity.scale(f, .62, .62), INK, .4)
    for k, q in enumerate(((765, 295, 26, 8, -4), (765, 307, 26, 8, -4))):
        f = rrect(*q); cast(f, 2.5); prism(f, 3, hx('#b9d6cf'), win=0); t = affinity.translate(f, 0, -3); fill(t, hx('#c7e2da')); line(t, INK, .4)
        for u in np.linspace(-11, 11, 8): seg(q[0]+u, q[1]-7, q[0]+u, q[1]+1, INK, .2, .5)
        seg(q[0]-13, q[1]-3-.8, q[0]+13, q[1]-3-1.8, INK, .3)
    for i, k in enumerate(('#c9674f', '#5f9ec0', '#b9c4d6', '#8a7a45', '#8f7fc0')): a = i*math.tau/5-1.57; x, y = 765+7.5*math.cos(a), 324+5.5*math.sin(a); disc(x, y, 3.2, hx('#7d9a5a')); circ(x, y, 3.2, INK, .3); [disc(x+r3.uniform(-2, 2), y+r3.uniform(-2, 2), .7, shade(hx(k), r3.uniform(.85, 1.2))) for _ in range(14)]
    line(LineString(smooth([(774,360),(782,352),(787,344)], 6, False)), hx('#efe3c4'), 5)
    f = affinity.scale(Point(904, 346).buffer(1), 13, 8.5); fill(f, LAWN); line(f, hx('#6d4f33'), .8); wood(f.buffer(-2), .02, 1.4, 2)
    c.save(); c.translate(-7, 0); fels(ROCK, 19)
    # gardens and court between the wings
    for q in ((790, 146, 11), (868, 140, 11), (812, 186, 8), (886, 174, 8)): fill(affinity.scale(Point(q[0], q[1]).buffer(q[2]), 1.2, .8), hx('#9fb878')); wood(affinity.scale(Point(q[0], q[1]).buffer(q[2]), 1.2, .8), .035, 1.3, 2.2)
    f = rrect(862, 226, 52, 34); fill(f, hx('#e8dcbb')); line(f, INK, .4)
    for k in (9, 13, 17): c.save(); path(f); c.clip(); circ(862, 229, k, INK, .25, .4); c.restore()
    for k in range(12): a = k*math.tau/12; seg(862+5*math.cos(a), 229+5*math.sin(a), 862+17*math.cos(a), 229+17*math.sin(a), INK, .16, .3)
    disc(862, 229, 4.6, hx('#d8ccac')); circ(862, 229, 4.6, INK, .4); disc(862, 229, 3.3, WATER); circ(862, 229, 3.3, INK, .3)
    for i, k in enumerate(('#c9674f', '#5f9ec0', '#d5dce8', '#7fa05a', '#8f7fc0')): a = i*math.tau/5-1.57; disc(862+4*math.cos(a), 229+4*math.sin(a), .8, hx(k)); circ(862+4*math.cos(a), 229+4*math.sin(a), .8, INK, .2)
    B3.clear(); SHD.clear(); burg()
    c.save(); path(unary_union([ROCK, g])); c.clip()
    for P, h in SHD: shadow(P, h)
    c.restore()
    for _, f in sorted(B3, key=lambda q: q[0]): f()
    c.restore(); bruecke(); schweber()
    gate(774, 362, 24, '')
HC = {'ARK-004': hx('#b0503a'), 'ARK-005': hx('#3f7ea6'), 'ARK-006': hx('#8d9ab8'), 'ARK-007': hx('#5f8250'), 'ARK-008': hx('#54408a')}
def burg():
    R, B, G_, W_, N = (HC[k] for k in ('ARK-004', 'ARK-005', 'ARK-006', 'ARK-007', 'ARK-008'))
    # ring wall between the houses
    for q in ((764,160,780,132),(800,112,826,100),(858,98,880,110),(898,124,914,152),(914,226,898,244),(890,252,860,266),(836,266,812,256),(784,246,764,232)): mauer(*q)
    # Halle Glutfeder, Tiefenquell, Sturmkrone, Wurzelstein, Nachtspiegel
    turm(762, 170, 8, 21, 21, R, flag=R); wing(775, 158, 24, 10, -28, 10, 7, R, dorm=3); turm(784, 142, 3.6, 17, 12, R)
    turm(792, 126, 9, 16, 9, B, top='dome'); wing(810, 118, 24, 10, -18, 10, 7, B, dorm=3); turm(798, 112, 3.4, 20, 12, B)
    turm(842, 106, 7.5, 27, 24, G_, flag=GOLD); turm(828, 104, 3.6, 24, 14, G_); turm(856, 104, 3.6, 20, 14, G_); wing(842, 122, 26, 10, 0, 10, 8, G_, dorm=3)
    turm(890, 124, 9, 17, 13, W_, flag=W_); wing(872, 118, 22, 10, 14, 10, 7, W_, dorm=3); turm(902, 134, 3.6, 14, 10, W_)
    turm(916, 172, 7.6, 25, 23, N, flag=N); wing(903, 156, 24, 10, 32, 10, 7, N, dorm=3); turm(902, 184, 3.4, 18, 12, N)
    # galleries from the houses to the great tower
    wing(806, 168, 50, 8, 9, 9, 6, SLATE, dorm=5); wing(876, 168, 46, 8, -6, 9, 6, SLATE, dorm=5); wing(842, 148, 40, 8, 90, 9, 6, SLATE)
    # great tower with the Arcane Nexus
    o = lambda r, k=0: Polygon([(841+r*math.cos(math.radians(a+22.5)), 184+r*math.sin(math.radians(a+22.5))) for a in range(0, 360, 45)])
    def gross():
        prism(o(15), 34, SW, win=4, crenel=True); t = affinity.translate(o(15), 0, -34); fill(t, shade(SW, 1.05)); line(t, INK, .4)
        for r, w, a in ((21, .5, .5), (18.6, 1.3, .95)): c.save(); c.translate(841, 184-52); c.scale(1, .42); c.arc(0, 0, r, math.pi, 2*math.pi); c.restore(); rgb((.35, .8, .92), a); c.set_line_width(w); c.stroke()
        prism(o(10), 20, shade(SW, 1.04), z=34, win=3.4, rows=2); pyramid(o(10), 54, 36, VIOLET)
        glow(841, 184-52, 24, (.45, .88, 1), .45)
        for r, w, a in ((21, .5, .6), (18.6, 1.3, 1)): c.save(); c.translate(841, 184-52); c.scale(1, .42); c.arc(0, 0, r, 0, math.pi); c.restore(); rgb((.35, .8, .92), a); c.set_line_width(w); c.stroke()
        for k in range(8): a = k*math.pi/7*.98+.03; disc(841+18.6*math.cos(a), 132+18.6*.42*math.sin(a), 1.1, (.85, 1, 1)); circ(841+18.6*math.cos(a), 132+18.6*.42*math.sin(a), 1.1, INK, .2)
    SHD.append((o(15), 60)); put(198, gross)
    for x, y, k in ((827, 189, 199), (855, 189, 199)): turm(x, y, 3.4, 42, 16, VIOLET, key=k)
    # library towers in the west, linked by a covered bridge
    turm(772, 210, 10.5, 27, 21, shade(VIOLET, .92)); turm(762, 232, 5, 24, 17, hx('#3f3a63')); steg(768, 214, 17, 762, 230, 17, 236)
    turm(780, 200, 3, 34, 13, SLATE, key=222); turm(818, 160, 3, 22, 13, SLATE); turm(864, 158, 3, 26, 14, SLATE); turm(890, 200, 3.2, 25, 14, SLATE, key=206); turm(752, 196, 4.2, 15, 11, SLATE); turm(872, 260, 3.6, 13, 11, SLATE)
    # observatories and the tower of lost time in the east
    turm(908, 214, 8.5, 19, 9, hx('#6f9fb5'), top='dome'); turm(893, 236, 5.6, 14, 6, hx('#6f9fb5'), top='dome'); turm(922, 232, 3.8, 34, 17, hx('#b08a3c'))
    # great hall, court wings, baths, kitchen
    wing(808, 232, 50, 15, 10, 15, 12, SLATE, tall=True, win=4.6, key=240); turm(832, 230, 3.4, 23, 12, SLATE, key=241); turm(785, 222, 3.4, 23, 12, SLATE, key=228); turm(784, 238, 3.4, 21, 11, SLATE, key=242)
    wing(862, 206, 50, 9, 0, 11, 7, SLATE, dorm=5); wing(886, 224, 28, 8, 90, 9, 6, SLATE); wing(840, 226, 30, 8, 90, 9, 6, SLATE); wing(864, 249, 44, 8, -4, 5, 4, hx('#8c6b52'), win=2.8)
    wing(812, 200, 26, 9, -8, 9, 6, SLATE, dorm=3); turm(806, 250, 4.8, 8, 4, hx('#8fb0ad'), top='dome'); wing(884, 192, 22, 9, 8, 9, 6, hx('#8b93ab'), dorm=2)
    # gatehouse above the bridge
    turm(838, 266, 4.6, 15, 12, SLATE, flag=VIOLET); turm(855, 268, 4.6, 15, 12, SLATE, flag=VIOLET)
    def tor():
        P = rrect(846.5, 267, 13, 6, 6); prism(P, 11, SW, win=0, crenel=True); t = affinity.translate(P, 0, -11); fill(t, shade(SW, 1.05)); line(t, INK, .35); pane(846.5, 270, 1, 0, 0, 0, 5, 7.5, False)
    put(270.5, tor)
def bruecke():
    """Long arched bridge over the lake."""
    L = LineString(smooth([(785,345),(800,336),(817,320),(833,300),(842,277)], 10, False)); n = 9; W2 = 3.1
    def p(t, s=0):
        a, b = L.interpolate(max(0, t-.004), normalized=True), L.interpolate(min(1, t+.004), normalized=True); q = L.interpolate(t, normalized=True); d = math.dist(a.coords[0], b.coords[0]); return q.x-(b.y-a.y)/d*s, q.y+(b.x-a.x)/d*s
    H = lambda t: 2.5+8*min(1, t*1.5)
    fill(L.buffer(W2+1).buffer(0) and affinity.translate(L.buffer(W2+1), 7, 6), INK, .22)
    T = np.linspace(0, 1, 91); A = [p(t, W2) for t in T]
    f = Polygon([(x, y-H(t)) for (x, y), t in zip(A, T)]+[(x, y+.6) for x, y in A[::-1]]).buffer(0); fill(f, shade(SW, .8)); line(f, INK, .45)
    for i in range(n):
        a, b = (i+.2)/n, (i+.86)/n; q = [p(t, W2) for t in np.linspace(a, b, 13)]; h = H((a+b)/2)*.8
        o = Polygon([(x, y-h*(.45+.55*math.sin(math.pi*k/12))) for k, (x, y) in enumerate(q)]+[(q[-1][0], q[-1][1]+.8), (q[0][0], q[0][1]+.8)]).buffer(0); fill(o, shade(WATER, .62)); line(o, INK, .3)
    d = Polygon([(x, y-H(t)) for (x, y), t in zip(A, T)]+[(p(t, -W2)[0], p(t, -W2)[1]-H(t)) for t in T[::-1]]).buffer(0); fill(d, hx('#efe3c4')); line(d, INK, .5)
    for t in np.linspace(.03, .97, 40): a, b = p(t, W2-.4), p(t, .4-W2); seg(a[0], a[1]-H(t), b[0], b[1]-H(t), INK, .14, .3)
    for i in range(1, n):
        for s in (W2, -W2): x, y = p(i/n, s); y -= H(i/n); seg(x, y, x, y-2.6, INK, .5); glow(x, y-3, 3.4, (1, .8, .35), .55); disc(x, y-3, .75, GOLDL)
def schweber():
    """Floating rocks above the lake: Garten der schwebenden Steine, Schwebende Gärten."""
    for x, y, r, s in ((912, 278, 9, 5), (906, 318, 7, 8), (926, 296, 3, 9), (893, 292, 2.4, 11)):
        q = random.Random(s); fill(affinity.scale(Point(x+4, y+13).buffer(1), r*.9, r*.45), INK, .3)
        t = affinity.scale(Point(x, y).buffer(1), r, r*.6); low = Polygon([(x-r, y)]+[(x-r+2*r*k/8, y+r*(.55+.9*math.sin(math.pi*k/8))*q.uniform(.7, 1.15)) for k in range(1, 8)]+[(x+r, y)]).buffer(0)
        fill(low, hx('#8f8471')); line(low, INK, .45)
        for k in range(1, 6): seg(x-r+2*r*k/6, y+r*.35, x+(-r+2*r*k/6)*.55, y+r*.95, INK, .2, .5)
        fill(t, hx('#9fb878')); line(t, INK, .4)
        if r > 4: wood(affinity.scale(t, .8, .8), .06, 1.3, 2.2, GREEN+[hx('#c79ab4')])
LM.update({'ARK-004':(757,160),'ARK-005':(787,118),'ARK-006':(835,96),'ARK-007':(883,116),'ARK-008':(907,162),'ARK-010':(834,166),'ARK-105':(834,136),'ARK-075':(801,222),'ARK-013':(765,196),'ARK-014':(753,222),'ARK-037':(887,230),'ARK-053':(901,204),
 'ARK-022':(765,297),'ARK-021':(765,324),'ARK-024':(759,274),'ARK-050':(904,346),'ARK-073':(884,352),'ARK-051':(879,186),'ARK-057':(865,246),'ARK-058':(799,246),'ARK-070':(755,340),'ARK-001':(866,312),'ARK-041':(774,362),'ARK-040':(766,372),
 'ARK-064':(915,218),'ARK-028':(859,164),'ARK-029':(805,192),'ARK-056':(863,140),'ARK-106':(873,204),'ARK-048':(912,278),'ARK-063':(906,318),'ARK-059':(783,146),'ARK-067':(855,229),'ARK-023':(779,336),'ARK-069':(895,180),'ARK-039':(845,222),'ARK-025':(809,176)})

# ---- Kirchenbezirk ----
need(GR['temple'], GR['kraeuter'], GR['ruhe'], GR['pilger'])
@later
def temple():
    x, y = 520, 318; circ(x, y+2, 34, INK, .35, .5)
    house(rrect(x, y-4, 26, 40), hx('#cbbd98'), 5); house(rrect(x, y-2, 46, 16), hx('#cbbd98'), 5); dome(x, y-3, 11, TEAL)
    for sx, sy in ((-21,-9),(21,-9),(-21,5),(21,5)): dome(x+sx, y+sy, 3.6, TEAL)
    for k in range(12): a = math.radians(k*30+15); disc(x+35*math.cos(a), y+3+25*math.sin(a), 1.25, STONE); circ(x+35*math.cos(a), y+3+25*math.sin(a), 1.25, INK, .3)
    for nm in ('kraeuter', 'ruhe'):
        g = GR[nm];
        for q in (.8, .55, .3): line(affinity.scale(g, q, q), INK, .3, .5)
        wood(g, .03, 1.1, 1.8)
    disc(420, 356, 3, WATER); circ(420, 356, 3, INK, .4)
LM.update({'KIR-004':(520,315),'KIR-012':(520,349),'KIR-014':(462,344),'KIR-020':(622,352),'KIR-027':(420,356)})
big('KIR-005', 592, 302, 30, 20, -10, hx('#c9bb97'), 5, extra=lambda x, y: [seg(x-13+k*4.3, y+13-k*.75, x-13+k*4.3, y+9-k*.75, INK, .5, .8) for k in range(7)])
big('KIR-006', 652, 318, 22, 20, 8, hx('#a9a08c'), 4, extra=lambda x, y: spire(x, y, 4, hx('#77808a'), 4)); big('KIR-010', 430, 318, 32, 13, -6, hx('#b77f56'), 4, extra=lambda x, y: (seg(x-3, y, x+3, y, RED, 1.2), seg(x, y-3, x, y+3, RED, 1.2)))
big('KIR-013', 474, 372, 20, 18, 4, hx('#b09a72'), 3, extra=lambda x, y: (fill(rrect(x, y, 10, 9, 4), LAWN), line(rrect(x, y, 10, 9, 4), INK, .4))); big('KIR-015', 390, 366, 20, 10, 12, hx('#a9704c'), 3)
big('KIR-026', 560, 366, 9, 9, 0, STONE, 7, extra=lambda x, y: spire(x, y, 4.6, TEAL, 8)); big('KIR-034', 678, 352, 17, 13, -30, hx('#7d7a78'), 4)

# ---- Gildenring: the square and its guild halls ----
need(GR['handel'], GR['zollhof'], GR['karawane'])
@later
def handel():
    for r in (21, 15, 9): circ(500, 522, r, INK, .3, .5)
    disc(500, 522, 5, WATER); circ(500, 522, 5, INK, .6); disc(500, 522, 1.8, GOLD); circ(500, 522, 1.8, INK, .3)
    for k in range(9): a = k*.7; f = rrect(500+17*math.cos(a), 522+15*math.sin(a), 3.6, 2.6, k*40); fill(f, [RED, hx('#e6d6a8'), TEAL][k % 3]); line(f, INK, .3)
LM['GIL-001'] = (500, 522); LM['GIL-106'] = (596, 560); LM['GIL-032'] = (380, 596)
big('GIL-008', 500, 484, 30, 16, 0, hx('#8a5a36'), 5, extra=lambda x, y: spire(x, y, 3.8, GOLD, 5)); big('GIL-002', 462, 502, 18, 15, -28, hx('#c9a35c'), 4); big('GIL-003', 540, 506, 19, 15, 26, hx('#8f4a38'), 4); big('GIL-004', 540, 544, 17, 15, -28, TEAL, 4, extra=lambda x, y: dome(x, y, 4, hx('#79b39c')))
big('GIL-005', 462, 544, 19, 15, 28, hx('#5f6d80'), 4); big('GIL-022', 500, 564, 20, 14, 0, STONE, 4, extra=lambda x, y: dome(x, y, 4.6, GOLD)); big('GIL-021', 424, 470, 24, 14, -10, hx('#b88149'), 4)
@later
def zollhof():
    f = rrect(596, 560, 22, 17, -30); cast(f, 3); roof(f, hx('#6d5a52'), 3); g = rrect(596, 560, 11, 8, -30); fill(g, hx('#e7d8b2')); line(g, INK, .45)

# ---- Messingviertel ----
need(GR['kraftwerk'], GR['zahnrad'], GR['pruef'], GR['druck'])
CO = hx('#b87a45')
def stack(x, y, r=2.2, smoke=1):
    disc(x+1.6, y+2.2, r, INK, .3); disc(x, y, r, CO); circ(x, y, r, INK, .5); disc(x, y, r*.5, hx('#2f2620'))
    if smoke:
        for k in range(6): disc(x+3+k*3.4, y-3-k*2.7, 2+k*.85, (1, .98, .92), .34-.045*k)
def gear(x, y, r, col=CO, n=12):
    pts = []
    for k in range(n*4): a = k*math.tau/(n*4); q = r if k % 4 < 2 else r*.82; pts.append((x+q*math.cos(a), y+q*math.sin(a)))
    ring(pts); rgb(col); c.fill_preserve(); rgb(INK); c.set_line_width(.5); c.stroke(); disc(x, y, r*.45, hx('#efe2be')); circ(x, y, r*.45, INK, .45)
    for k in range(6): a = k*math.pi/3; seg(x, y, x+r*.5*math.cos(a), y+r*.5*math.sin(a), INK, .7)
@later
def brass():
    g = GR['kraftwerk']; fill(g, hx('#d8c39a')); line(g, INK, .6)
    for a, b in (((880,446),(918,446)),((880,446),(884,476)),((918,446),(914,476)),((884,476),(914,476))): seg(*a, *b, INK, 3.4); seg(*a, *b, CO, 2.3)
    for q in ((880,446,8),(918,446,8),(884,476,7),(914,476,7)): dome(*q, CO)
    dome(900, 460, 12, hx('#4fa5a8')); glow(900, 460, 24, (.35, .9, .95), .5); circ(900, 460, 14.5, CO, 1.6); circ(900, 460, 15.6, INK, .4)
    for q in ((868,458),(870,470),(932,460),(900,438)): stack(*q)
    gear(806, 470, 11); circ(806, 470, 15, INK, .35, .5)
    g = GR['pruef']; fill(g, hx('#d9c79c')); line(g, INK, .6, dash=[2, 1.4]);
    for r in (12, 7, 2.5): circ(912, 590, r, (.25, .6, .66), .7)
    f = GR['druck']; house(rrect(740, 560, 17, 12, 12), hx('#7b5e49'), 3)
LM.update({'MES-029':(900,460),'MES-014':(806,470),'MES-017':(912,590),'MES-030':(740,560)})
big('MES-001', 742, 452, 17, 13, 18, hx('#5f4a3f'), 3, extra=lambda x, y: (stack(x+4, y-2, 2), glow(x-2, y+2, 7, (1, .5, .15), .55))); big('MES-005', 846, 424, 34, 14, 8, hx('#8d7a5d'), 4, extra=lambda x, y: [dome(x+k*9, y+k*1.2, 3.6, hx('#6fb0b0')) for k in (-1, 0, 1)])
big('MES-016', 772, 508, 17, 15, -12, CO, 4, extra=lambda x, y: (disc(x, y, 5, hx('#f1e7cc')), circ(x, y, 5, INK, .6), seg(x, y, x, y-3.8, INK, .6), seg(x, y, x+2.6, y+1, INK, .6)))
big('MES-013', 866, 530, 34, 17, -10, hx('#6f5a4c'), 5, extra=lambda x, y: (stack(x-10, y+1, 2.6), stack(x+10, y-3, 2.6), glow(x, y, 9, (1, .55, .2), .5))); big('MES-027', 846, 598, 38, 16, 6, hx('#80695a'), 5, extra=lambda x, y: gear(x, y, 5.6)); big('MES-031', 822, 552, 9, 9, 0, STONE, 7, extra=lambda x, y: gear(x, y, 7.4, GOLD))
big('MES-028', 932, 530, 8, 8, 0, CO, 7, extra=lambda x, y: dome(x, y, 6.2, hx('#7da7ad'))); big('MES-015', 700, 610, 24, 16, 34, hx('#77695e'), 4, extra=lambda x, y: spire(x, y, 4.2, hx('#8a5a3c'), 5)); big('MES-019', 900, 556, 24, 12, 4, hx('#8a7a62'), 3)

# ---- Steinbezirk ----
need(GR['galgen'], GR['woche'], GR['jahr'], GR['vierbr'], GR['buergergarten'], GR['friedhof'], GR['tier'])
def stalls(g, n, cols, tag=0):
    x0, y0, x1, y1 = g.bounds; L = []; pg = prep(g.buffer(-3))
    for _ in range(n*40):
        if len(L) >= n: break
        p = (random.uniform(x0, x1), random.uniform(y0, y1))
        if pg.contains(Point(p)) and all(math.dist(p, q) > 5.4 for q in L): L.append(p)
    for k, (x, y) in enumerate(L):
        f = rrect(x, y, 4, 3, random.choice([0, 90, 30, -20])); cast(f, .9); fill(f, cols[k % len(cols)]); line(f, INK, .3); m = f.exterior.coords; seg((m[0][0]+m[1][0])/2, (m[0][1]+m[1][1])/2, (m[2][0]+m[3][0])/2, (m[2][1]+m[3][1])/2, INK, .22, .6)
CAN = [RED, hx('#efe3c0'), hx('#5f7f9a'), GOLD, TEAL]
def tent(x, y, r, col):
    disc(x+r*.4, y+r*.5, r, INK, .28)
    for k in range(10): a = k*math.pi/5; c.move_to(x, y); c.arc(x, y, r, a, a+math.pi/5); c.close_path(); rgb(col if k % 2 else hx('#f1e6c6')); c.fill()
    circ(x, y, r, INK, .4)
@later
def stone():
    stalls(GR['woche'], 14, CAN); disc(248, 520, 6, hx('#cbb88f')); circ(248, 520, 6, INK, .5)
    seg(244, 523, 244, 515, INK, 1); seg(244, 515, 252, 515, INK, 1); seg(251, 515, 251, 519, INK, .5)
    tent(92, 566, 7, RED); tent(108, 580, 5, hx('#5f7f9a')); tent(84, 584, 4, GOLD); circ(108, 562, 5.5, INK, .6); [seg(108, 562, 108+5.5*math.cos(k), 562+5.5*math.sin(k), INK, .3) for k in np.arange(0, 6.2, .785)]
    for dx, dy in ((-4,-4),(4,-4),(-4,4),(4,4)): disc(152+dx, 522+dy, 2.1, WATER); circ(152+dx, 522+dy, 2.1, INK, .4)
    wood(GR['buergergarten'], .02, 1.6, 2.6); g = GR['friedhof']
    for _ in range(60):
        p = Point(random.uniform(62, 102), random.uniform(398, 450))
        if g.buffer(-3).contains(p): f = rrect(p.x, p.y, 1.3, 2.1); fill(f, STONE); line(f, INK, .22)
    wood(g, .008, 1.7, 2.6); stalls(GR['tier'], 6, [hx('#a88a5a'), hx('#8c7550')])
LM.update({'STE-001':(248,520),'STE-003':(186,452),'STE-006':(96,574),'STE-014':(152,522),'STE-019':(300,466),'STE-025':(82,424),'STE-036':(268,590)})
big('STE-002', 220, 494, 21, 15, 16, hx('#94562f'), 4); big('STE-004', 268, 420, 26, 14, -8, hx('#a89a7c'), 4, extra=lambda x, y: spire(x-8, y+1, 3.4, TEAL, 5)); big('STE-029', 216, 552, 20, 15, 4, hx('#737b82'), 4, extra=lambda x, y: (spire(x-7, y-4, 3, hx('#5f6a75'), 4), spire(x+7, y+4, 3, hx('#5f6a75'), 4)))
big('STE-015', 178, 498, 22, 13, -4, hx('#b4634a'), 4, extra=lambda x, y: spire(x, y, 3, GOLD, 4)); big('STE-033', 118, 474, 24, 11, 82, hx('#8b7350'), 4); big('STE-020', 312, 380, 15, 11, 20, hx('#8d7450'), 3, extra=lambda x, y: gear(x+9, y, 4.2, hx('#8b6b45'), 10))

# ---- Gosse, gate to the Tiefe ----
need(GR['bruecke'], GR['lumpen'], GR['gassenarena'])
@later
def slums():
    stalls(GR['bruecke'], 11, [hx('#9a5a48'), hx('#b9a988'), hx('#6f7f83'), hx('#a08050')]); stalls(GR['lumpen'], 9, [hx('#8c7a68'), hx('#a0624a'), hx('#77808a')])
    circ(206, 760, 8.5, INK, .8); circ(206, 760, 5, INK, .4);
LM.update({'GOS-004':(300,716),'GOS-037':(206,760),'GOS-050':(330,671),'GOS-002':(420,684)})
big('GOS-030', 256, 742, 13, 10, 12, hx('#6f4f3a'), 2); big('GOS-033', 352, 752, 14, 9, -16, hx('#8c6a4c'), 2); big('GOS-001', 452, 742, 14, 11, 30, hx('#6b5a4c'), 2); big('GOS-041', 150, 820, 8, 8, 14, STONE, 5, extra=lambda x, y: spire(x, y, 3.8, hx('#6d6156'), 5)); big('GOS-043', 512, 826, 11, 11, 0, hx('#7d7468'), 3, extra=lambda x, y: dome(x, y, 5, hx('#6f8486')))
TG = rrect(548, 764, 24, 22, 78); need(TG)
@later
def deepgate():
    x, y = 550, 762
    cast(TG, 3); fill(TG, hx('#8d8776')); line(TG, INK, .8); glow(x+4, y, 20, (.3, .95, .35), .55)
    c.save(); c.translate(x, y); c.rotate(math.radians(-10)); f = box(-3, -7, 12, 7); fill(f, hx('#1d3a22')); line(f, INK, .8); glow(4, 0, 9, (.45, 1, .4), .8)
    for k in range(-2, 3): seg(-3, k*2.7, 12, k*2.7, INK, .6)
    c.restore()
    for q in ((544,749),(548,777)): tower(q[0], q[1], 4, hx('#6f7465'))
LM['TIE-001'] = (552, 762)

# ---- Hafen: arena, markets, docks ----
need(GR['arena'], GR['markt'], GR['fisch'])
@later
def arena():
    x, y = 858, 702; e = lambda a, b: affinity.scale(Point(x, y).buffer(1, 32), a, b)
    cast(e(33, 26), 5); fill(e(33, 26), hx('#cdb88c')); line(e(33, 26), INK, .9)
    for q in (.88, .76, .64): line(e(33*q, 26*q), INK, .45, .7)
    for k in range(28): a = k*math.tau/28; seg(x+17.5*math.cos(a), y+13.6*math.sin(a), x+33*math.cos(a), y+26*math.sin(a), INK, .35, .6)
    fill(e(17, 13), hx('#ecd9a4')); line(e(17, 13), INK, .7)
    for k in range(8): a = k*math.tau/8+.2; disc(x+33*math.cos(a), y+26*math.sin(a), 2.1, RED); circ(x+33*math.cos(a), y+26*math.sin(a), 2.1, INK, .4)
    stalls(GR['markt'], 14, CAN); stalls(GR['fisch'], 8, [hx('#6f93a0'), hx('#dcd0ac'), hx('#4f7f86')])
LM.update({'HAF-007':(858,702),'HAF-006':(742,730),'HAF-005':(690,782)})
big('HAF-009', 706, 746, 17, 12, -12, hx('#a04634'), 3); big('HAF-044', 772, 782, 18, 12, 4, hx('#6f7f83'), 4, extra=lambda x, y: spire(x, y, 3, GOLD, 4)); big('HAF-031', 730, 790, 20, 11, 2, hx('#8f8a7a'), 3); big('HAF-030', 802, 762, 18, 13, 14, hx('#5f7f9a'), 3)
big('HAF-001', 664, 746, 14, 11, 10, hx('#8e3438'), 3, extra=lambda x, y: glow(x, y, 9, (1, .25, .2), .45)); big('HAF-002', 922, 760, 16, 10, -20, hx('#77746c'), 3); big('HAF-037', 672, 716, 16, 14, 24, STONE, 3, extra=lambda x, y: dome(x, y, 4.8, hx('#7da7ad')))
def ship(x, y, L, rot, sail=hx('#f0e6cb')):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); w = L*.17
    c.move_to(-L/2, 0); c.curve_to(-L/2, -w, L*.2, -w*1.2, L/2, 0); c.curve_to(L*.2, w*1.2, -L/2, w, -L/2, 0); rgb(hx('#7a573a')); c.fill_preserve(); rgb(INK); c.set_line_width(.55); c.stroke()
    c.move_to(-L*.42, 0); c.line_to(L*.4, 0); rgb(hx('#b08a5c')); c.set_line_width(w*.8); c.stroke()
    for k in (-.22, .08, .28)[:3 if L > 24 else 2]:
        c.move_to(L*k, -L*.2); c.curve_to(L*(k+.12), -L*.1, L*(k+.12), L*.1, L*k, L*.2); c.close_path(); rgb(sail); c.fill_preserve(); rgb(INK); c.set_line_width(.35); c.stroke()
    c.restore()
def pier(x, y, l, w=6, rot=0):
    f = affinity.rotate(box(x-w/2, y, x+w/2, y+l), rot, origin=(x, y)); fill(affinity.translate(f, 1.6, 2.2), INK, .3); fill(f, hx('#b0906a')); line(f, INK, .5)
    a = math.radians(rot)
    for k in np.arange(2, l, 2.2): mx, my = x-math.sin(a)*k, y+math.cos(a)*k; seg(mx-math.cos(a)*w/2, my-math.sin(a)*w/2, mx+math.cos(a)*w/2, my+math.sin(a)*w/2, INK, .2, .6)
def crane(x, y, rot):
    a = math.radians(rot); disc(x+1, y+1.4, 3, INK, .3); disc(x, y, 3, CO); circ(x, y, 3, INK, .5); seg(x, y, x+13*math.cos(a), y+13*math.sin(a), INK, 1.7); seg(x, y, x+13*math.cos(a), y+13*math.sin(a), GOLD, .9); disc(x, y, 1.2, (.4, .85, .92))
@HARB.append
def docks():
    for q in ((664,820,44,7,6),(706,822,52,8,0),(748,816,46,7,-2),(790,820,58,8,0),(836,810,40,7,-4),(906,806,46,9,-6)): pier(*q)
    for q in ((704,826,50),(790,824,-40),(836,814,120)): crane(*q)
    f = rrect(868, 832, 36, 22, -6); fill(f, hx('#b0906a')); line(f, INK, .5)
    for k in (-11, 0, 11): g = rrect(868+k, 832-k*.1, 7, 17, -6); fill(g, WATER); line(g, INK, .4); ship(868+k, 832-k*.1, 14, 84, hx('#d9c79c'))
    for q in ((686,846,30,82),(728,854,34,96),(770,846,26,80),(814,858,36,92),(640,892,24,20),(560,934,38,-14),(886,900,34,30),(420,950,30,12),(732,930,22,160),(300,936,18,190)): ship(*q)
    # lighthouse, quarantine island, wreck, submerged abbey
    f = affinity.scale(Point(960, 852).buffer(1), 13, 10); fill(f, hx('#cbbd97')); line(f, INK, .7); hachure(list(f.exterior.coords), -1, 40, 3); disc(960, 850, 5, hx('#efe6d0')); circ(960, 850, 5, INK, .7); disc(960, 850, 2.6, RED); circ(960, 850, 2.6, INK, .4); glow(960, 850, 26, (1, .85, .4), .5)
    f = Polygon(smooth_([(806,926),(832,914),(862,922),(866,944),(838,956),(810,948)])); fill(f, hx('#b9bd8a')); line(f, INK, .8); house(rrect(836, 934, 14, 9, 8), hx('#7d7a78'), 2); house(rrect(822, 938, 7, 7, 8), hx('#7d7a78'), 2); wood(f, .01, 1.6, 2.4)
    for q in ((118,940,60),(150,960,-20),(96,966,130)):
        c.save(); c.translate(q[0], q[1]); c.rotate(math.radians(q[2])); c.move_to(-10, 0); c.curve_to(-8, -4, 4, -4, 10, 0); rgb(INK, .8); c.set_line_width(.7); c.stroke(); [seg(k, -2.6, k, 2, INK, .45, .7) for k in (-6, -3, 0, 3, 6)]; seg(-1, 4, 2, -9, INK, .8, .8); c.restore()
LM.update({'HAF-004':(790,848),'HAF-028':(960,850),'HAF-029':(868,832),'HAF-042':(836,934),'HAF-043':(122,950),'HAF-026':(236,966),'HAF-016':(664,838),'HAF-017':(748,824),'HAF-019':(706,850),'HAF-047':(906,828),'HAF-041':(640,858),'HAF-018':(800,808),'HAF-025':(610,922)})

# ---- Hain: great tree, stone circle, shaman camp, pond ----
TREE = Point(160, 178).buffer(24); CIRC = Point(226, 214).buffer(19); CAMP = Point(118, 250).buffer(19); POND = affinity.scale(Point(196, 278).buffer(1), 15, 10); ORCH = rrect(286, 128, 44, 30, 28); LAB = Point(88, 300).buffer(14)
need(TREE, CIRC, CAMP, POND, ORCH, LAB)
@later
def grove():
    for g in (CIRC, CAMP, LAB): fill(g, hx('#c2c88f')); line(g, INK, .3, .5)
    disc(168, 190, 24, INK, .25)
    for k in range(15): a = k*2.399; q = 5+k*1.15; tree(160+q*math.cos(a), 178+q*math.sin(a), 8.4, random.choice([hx('#a8483c'), hx('#b75a44'), hx('#93403f'), hx('#c0705a')]))
    disc(160, 178, 3.4, hx('#5b4330')); circ(160, 178, 3.4, INK, .5)
    for k in range(9): a = k*math.tau/9; f = rrect(226+13*math.cos(a), 214+13*math.sin(a), 3.2, 2, math.degrees(a)+90); cast(f, 1.6); fill(f, hx('#b8b4a4')); line(f, INK, .45)
    disc(226, 214, 3.4, hx('#e7d28b')); circ(226, 214, 3.4, INK, .4); glow(226, 214, 11, (1, .85, .4), .6)
    for x, y in ((108,244),(126,240),(130,256),(112,260)): tent(x, y, 4.6, hx('#a8764a'))
    disc(119, 250, 1.8, (1, .55, .2)); water(POND, 2)
    for i in range(5):
        for j in range(3): a = math.radians(28); u, v = -17+i*8.5, -9+j*9; tree(286+u*math.cos(a)-v*math.sin(a), 128+u*math.sin(a)+v*math.cos(a), 2.7, hx('#93a85c'))
    for r in (12, 9, 6, 3): c.arc(88, 300, r, .5+r, .5+r+5.4); rgb(hx('#56703f')); c.set_line_width(1.5); c.stroke()
LM.update({'HAI-001':(150,214),'HAI-008':(160,178),'HAI-002':(226,214),'HAI-003':(118,250),'HAI-013':(196,278),'HAI-017':(286,128),'HAI-020':(88,300)})
big('HAI-011', 262, 288, 11, 8, 20, hx('#7d6a48'), 2); big('HAI-018', 300, 262, 13, 9, -20, hx('#6b5a48'), 2, extra=lambda x, y: glow(x, y, 6, (1, .5, .15), .5)); big('HAI-021', 210, 118, 14, 10, 30, hx('#8a6a42'), 2)
