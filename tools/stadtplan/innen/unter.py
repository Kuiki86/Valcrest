"""The three levels below Valcrest, drawn like the floor plans. The sewers run under the streets of the whole city."""
import sys, json, networkx as nx
from stil import *
import kammern as alt
V = alt.V; O = [o for o in alt.O if o.get('u')]; CITY = V['city'].difference(V['sea']).buffer(-13); CITY = max(getattr(CITY, 'geoms', [CITY]), key=lambda k: k.area)
# places that lay under the sea or on top of each other move below the quarter they belong to
LAGE = {'TIE-001': (250, 1012), 'TIE-019': (150, 968), 'TIE-002': (352, 1090), 'TIE-009': (236, 1092), 'TIE-014': (858, 1036), 'TIE-023': (668, 1040), 'TIE-038': (640, 960), 'TIE-037': (800, 402), 'TIE-101': (330, 930), 'TIE-020': (748, 905), 'TIE-018': (826, 770),
        'TIE-005': (486, 736), 'TIE-008': (404, 748), 'TIE-006': (572, 766), 'TIE-007': (512, 810), 'TIE-004': (446, 818), 'TIE-003': (378, 842),
        'TIE-027': (172, 1010), 'TIE-010': (492, 424), 'TIE-021': (470, 516), 'TIE-022': (566, 556), 'TIE-013': (500, 604), 'TIE-012': (458, 676), 'TIE-025': (806, 640), 'TIE-026': (742, 762), 'TIE-024': (196, 372), 'TIE-015': (842, 216), 'TIE-016': (842, 296), 'TIE-017': (842, 372),
        'TIE-030': (560, 560), 'TIE-031': (780, 588), 'TIE-029': (806, 720), 'TIE-102': (652, 668), 'TIE-011': (470, 640), 'TIE-032': (560, 726), 'TIE-033': (430, 760), 'TIE-036': (330, 838), 'TIE-035': (500, 846), 'TIE-034': (500, 956), 'TIE-028': (640, 880)}
for o in O: o['x'], o['y'] = LAGE.get(o['id'], (o['x'], o['y']))
F = {1: 1.62, 2: 1.62, 3: 1.75}; OUT = {}
HAUPT, NEBEN = {1: 19, 2: 14, 3: 22}, {1: 11, 2: 9, 3: 13}
def gitter(q, d, frei, n=4000):
    T = []; x0, y0, x1, y1 = CITY.bounds
    for _ in range(n):
        p = (q.uniform(x0, x1), q.uniform(y0, y1))
        if CITY.contains(Point(p).buffer(8)) and all(math.dist(p, t) > d for t in T+frei): T.append(p)
    return T
def kanal(q):
    """Every main street carries a main drain; lanes add side drains until no quarter is left out."""
    G = nx.Graph(); N = lambda x, y: (round(x, 1), round(y, 1))
    for rk, f in ((3, 1), (2, 1.05), (1, 1.5)):
        for L in V['streets'][rk]:
            c = [N(*k) for k in L.coords]
            for a, b in zip(c, c[1:]):
                if a != b and not G.has_edge(a, b): G.add_edge(a, b, weight=math.dist(a, b)*f, rk=rk)
    for b in V['bridges']: k = np.array(G.nodes); a, c = [tuple(map(float, k[np.argmin(np.hypot(*(k-np.array(e)).T))])) for e in (b.coords[0], b.coords[-1])]; G.add_edge(a, c, weight=math.dist(a, c), rk=3)
    G = G.subgraph(max(nx.connected_components(G), key=len)).copy(); K = np.array(G.nodes); nah = lambda p: tuple(map(float, K[np.argmin(np.hypot(*(K-np.array(p)).T))]))
    H = nx.Graph(); H.add_edges_from((a, b, {'w': 1}) for a, b, d in G.edges(data=True) if d['rk'] >= 2); C = sorted(nx.connected_components(H), key=len)
    for a, b in H.edges: G[a][b]['weight'] *= .3
    def dran(p, w):
        """Dig from p to the nearest drain that exists already."""
        n = nah(p); d, P = nx.single_source_dijkstra(G, n); z = min((k for k in H if k != n and k in d and k not in own), key=lambda k: d[k], default=None)
        if z is None: return
        for a, b in zip(P[z], P[z][1:]):
            if not H.has_edge(a, b): H.add_edge(a, b, w=w)
    own = set()
    while True:
        C = sorted(nx.connected_components(H), key=len)
        if len(C) == 1: break
        own = C[0]; before = len(C); dran(next(iter(own)), 1)
        if len(list(nx.connected_components(H))) >= before: H.remove_nodes_from(list(C[0]))
    own = set()
    P = {o['id']: (o['x'], o['y']) for o in O if o['u'] == 1}; A = {}
    for i, p in P.items(): n = nah(p); H.has_node(n) or dran(p, 1); A[i] = n
    for p in gitter(q, 40, [k for k in H]):
        n = nah(p)
        if math.dist(n, p) < 30 and not H.has_node(n): dran(p, 0)
    for n in [n for n in list(H) if H.degree(n) == 1 and G.degree(n) > 1 and n not in A.values()]:          # half of the dead ends run on into a loop
        if q.random() < .6:
            own = set(nx.single_source_shortest_path_length(H, n, 5)); dran(n, 0); own = set()
    S = [(800, 402), (772, 330), (800, 256), (866, 214), (842, 140), (790, 116)]; T = [(772, 330), (742, 262), (800, 256), (872, 300), (866, 214), (900, 262)]          # below the academy hill there are no streets to follow
    for L, w in ((S, 1), (T, 0)):
        c = smooth(L, 4); H.add_edges_from((a, b, {'w': w}) for a, b in zip(c, c[1:]))
    for i, n in A.items(): H.add_edge(P[i], n, w=1)
    return P, H
def freie(u, q):
    """Catacombs wind, the ruins of the Ancients keep to right angles; both reach below the whole city."""
    P = {o['id']: (o['x'], o['y']) for o in O if o['u'] == u}; T = gitter(q, 88 if u == 2 else 104, list(P.values())); X = list(P.values())+T; G = nx.Graph()
    from scipy.spatial import Delaunay
    for t in Delaunay(np.array(X)).simplices:
        for a, b in ((0, 1), (1, 2), (0, 2)): a, b = int(t[a]), int(t[b]); G.add_edge(a, b, weight=math.dist(X[a], X[b])*(1 if max(a, b) >= len(P) else .8))
    M = nx.minimum_spanning_tree(G); E = [(a, b, 1) for a, b in M.edges]; rest = [(d['weight'], a, b) for a, b, d in G.edges(data=True) if not M.has_edge(a, b) and nx.shortest_path_length(M, a, b) > 4 and d['weight'] < 175]; q.shuffle(rest); E += [(a, b, 0) for _, a, b in rest[:int(len(X)*.34)]]; H = nx.Graph()
    for a, b, w in E:
        A, B = X[a], X[b]; d = math.dist(A, B); n = max(2, int(d/34)); nx_, ny = -(B[1]-A[1])/d, (B[0]-A[0])/d
        if u == 2: L = smooth([A]+[(A[0]+(B[0]-A[0])*k/n+nx_*(h := q.uniform(-1, 1)*min(17, d*.15)), A[1]+(B[1]-A[1])*k/n+ny*h) for k in range(1, n)]+[B], 5)
        else: L = [A, (A[0], B[1]) if CITY.contains(Point(A[0], B[1])) and q.random() < .5 or not CITY.contains(Point(B[0], A[1])) else (B[0], A[1]), B] if min(abs(A[0]-B[0]), abs(A[1]-B[1])) > 12 else [A, B]
        for p, r in zip(L, L[1:]): p != r and H.add_edge(tuple(p), tuple(r), w=w if max(a, b) < len(P) or w == 0 or u == 3 else q.choice((0, 1)))
    return P, H
def graph(P, H, R):
    """The same tunnels as a list of points and links; the fog is cleared along it."""
    pts, idx, E = [], {}, set()
    def nod(p):
        k = (round(p[0]/5), round(p[1]/5))
        if k not in idx: idx[k] = len(pts); pts.append((round(p[0]), round(p[1])))
        return idx[k]
    S = nx.Graph()
    for a, b in H.edges:
        L = LineString([a, b]); n = max(1, math.ceil(L.length/16)); w = [nod(L.interpolate(i/n, normalized=True).coords[0]) for i in range(n+1)]
        for x, y in zip(w, w[1:]): x != y and (E.add((min(x, y), max(x, y))), S.add_edge(x, y, weight=math.dist(pts[x], pts[y])))
    A = {i: nod(p) for i, p in P.items()}; K = []; I = list(A)
    for i, a in enumerate(I):                                                      # direct ways between neighbouring places
        d, W = nx.single_source_dijkstra(S, A[a], weight='weight')
        for b in I[:i]:
            if A[b] in W and d[A[b]] < 330 and not any(A[c] in W[A[b]][1:-1] for c in I): K.append([a, b, W[A[b]]])
    return {'n': [c for p in pts for c in p], 'e': [c for e in sorted(E) for c in e], 'k': K, 'o': A, 'r': R}
STIL = {1: ('#d5c8a4', 'unterwelt_1'), 2: ('#cdb98f', 'unterwelt_2'), 3: ('#cfcdb8', 'unterwelt_3')}
NETZ, AUF = {}, {1: [], 2: [], 3: []}
def stiegen(sd):
    """Ways up and down. The city's canal gate and the hidden shafts open into the sewers; each stair lies at the same spot on both levels."""
    for u, s in sd: q = random.Random(s); NETZ[u] = (*(kanal(q) if u == 1 else freie(u, q)), q)
    nah = lambda u, p: min(NETZ[u][1], key=lambda n: math.dist(n, p)); S = {o['id']: o for o in alt.O}
    def an(u, p, ab):
        n = nah(u, p); AUF[u].append((*p, ab))
        if math.dist(n, p) > 1: NETZ[u][1].add_edge(tuple(p), n, w=1)
    for p in ((552, 1036), *((S[i]['x'], S[i]['y']) for i in ('KRH-008', 'STE-110', 'GOS-031'))): an(1, tuple(map(float, p)), False)
    for u, Z in ((1, ((452, 650), (850, 232), (770, 800))), (2, ((470, 690), (806, 690)))):
        for z in Z:                                                            # where both levels come closest to each other near the wanted spot
            A = [n for n in NETZ[u][1] if math.dist(n, z) < 60]; B = [n for n in NETZ[u+1][1] if math.dist(n, z) < 90]; weit = lambda n: min(math.dist(n, k) for v in (u, u+1) for k in list(NETZ[v][0].values())) > 34
            a, _ = min(((a, b) for a in A for b in B if weit(a)), key=lambda t: math.dist(*t)+.3*math.dist(t[0], z)); an(u, a, True); an(u+1, a, False)
def stiege(b, x, y, ab):
    """A small landing with steps; the arrow points where they lead."""
    w = hx('#7a3f2c'); g = rr(x, y, 17, 21); b.fill(affinity.translate(g, 1, 1.6), INK, .35); b.fill(g, hx('#d9cba6')); b.line(g, INK, 1.1)
    for k in range(6): b.fill(box(x-7, y-9+k*3, x+7, y-6+k*3), INK, .05+.07*(k if ab else 5-k)); b.seg(x-7, y-9+k*3, x+7, y-9+k*3, INK, .6, .8)
    s = 1 if ab else -1; p = Polygon([(x-4.4, y-1*s), (x+4.4, y-1*s), (x, y+6*s)]); b.fill(p, w); b.line(p, hx('#f3e6c4'), .7); b.fill(rr(x, y-3.6*s, 3, 5.4), w)
def ebene(u, seed):
    P, H, q = NETZ[u]; b = Stich(1900, True, seed); f = F[u]; j = 1 if u < 3 else 2; art = 1 if u < 3 else 3
    def strang(w, r): return unary_union([LineString([a, c]).buffer(r, cap_style=art, join_style=j) for a, c, d in H.edges(data=True) if d['w'] == w])
    KA = {o['id']: alt.kammer(u, o) for o in O if o['u'] == u}; HA = {i: affinity.scale(g, f, f, origin=P[i]) for i, g in KA.items()}; AB = unary_union([rr(x, y, 21, 25) for x, y, _ in AUF[u]])
    if u == 3: HA.update({f'_{k}': rr(*n, 24, 24) for k, n in enumerate(H) if H.degree(n) > 2 and n not in P.values()})
    gang = unary_union([strang(1, HAUPT[u]/2), strang(0, NEBEN[u]/2)]).buffer(1.4).buffer(-1.4); alles = unary_union([gang, AB]+list(HA.values())); aus = alles.buffer(5.4 if u < 3 else 6.4, join_style=j)
    OUT[u] = graph(P, H, {i: round(math.sqrt(HA[i].area/math.pi)*1.12) for i in P})
    # rock, then the city above as a faint trace
    b.grund(aus); wasser = unary_union([V['river'], V['sea']])
    if u == 1: b.fill(wasser, hx('#7f9994'), .8); b.line(wasser, INK, 1.2, .8); [b.line(wasser.buffer(-k), INK, .5, .3) for k in (3, 7, 12, 18, 26)]
    import pickle; hz = pickle.load(open('../v2/haeuser.pkl', 'rb'))
    if u == 1:
        for r, g in hz: b.line(g, INK, .45, .3)
    b.line(LineString(V['wall']+V['coast']), INK, 5, .26); b.line(LineString(V['wall']+V['coast']), hx('#c9b98a'), 3, .4); [b.line(L, hx('#d9c99a'), .8, .22) for L in V['streets'][3]] if u > 1 else None
    # walls and floors
    for k in range(1, 7): b.fill(affinity.translate(aus, .8+k*.7, 1.2+k*.9), INK, .06)
    b.fill(aus, hx('#a69a82')); b.clip(aus)
    for y in np.arange(0, HG, 5):
        b.seg(0, y, 1000, y, INK, .35, .4); x = q.uniform(0, 8)
        while x < 1000: b.seg(x, y, x, y+5, INK, .35, .4); x += q.uniform(6, 11)
    b.off(); b.line(aus, INK, 1.3); b.fill(alles, hx(STIL[u][0])); b.clip(alles); t = 5 if u < 3 else 8
    for x in np.arange(0, 1000, t): b.seg(x, 0, x, HG, INK, .3, .24)
    for y in np.arange(0, HG, t): b.seg(0, y, 1000, y, INK, .3, .24)
    for _ in range(9000): x, y = t*int(q.uniform(0, 1000/t)), t*int(q.uniform(0, HG/t)); b.fill(box(x, y, x+t, y+t), INK if q.random() < .6 else (1, 1, .94), q.uniform(.03, .12))
    sh = affinity.translate(aus.difference(alles), 1.5, 4.2); b.fill(sh.intersection(alles), INK, .3); [b.line(alles, INK, k, .06) for k in (3, 6, 10)]; b.off(); b.line(alles, INK, 1)
    if u == 1:
        rinne = unary_union([strang(1, 4.4), strang(0, 2.1)]); b.fill(rinne, hx('#6f938a')); b.line(rinne, INK, .8, .9); b.fill(affinity.translate(rinne, .8, 1.8).intersection(rinne), hx('#86aa9d'), .7)
        for a, c, d in H.edges(data=True):
            L = LineString([a, c]); d['w'] and b.line(L, hx('#d8e6d2'), .5, .7, [4, 7])
            if d['w'] and L.length > 14 and q.random() < .42:
                m = L.interpolate(.5, normalized=True); w = math.degrees(math.atan2(c[1]-a[1], c[0]-a[0])); g = rr(m.x, m.y, 5, 13, w)      # planks across the drain
                b.fill(affinity.translate(g, 1, 1.4), INK, .3); b.fill(g, hx('#b08a5c')); b.line(g, INK, .6); a_ = math.radians(w); [b.seg(m.x+k*math.cos(a_)-6*math.sin(a_), m.y+k*math.sin(a_)+6*math.cos(a_), m.x+k*math.cos(a_)+6*math.sin(a_), m.y+k*math.sin(a_)-6*math.cos(a_), INK, .4, .7) for k in (-.8, .8)]
        for n in H:
            if H.degree(n) > 2 and q.random() < .5: b.glow(*n, 13, (1, .95, .75), .5); g = Point(n).buffer(4.4); b.fill(g, hx('#cdbf9c')); b.line(g, INK, .9); [b.seg(n[0]-2.6+k*1.3, n[1]-3, n[0]-2.6+k*1.3, n[1]+3, INK, .6) for k in range(5)]
    else:
        lang = [(a, c) for a, c, d in H.edges(data=True)]
        for a, c in lang:
            L = LineString([a, c])
            if u == 3: b.line(L, hx('#7fb9bd'), 1.6, .7); b.line(L, hx('#dff4ee'), .5, .8, [7, 5])
            elif q.random() < .5:
                p = L.interpolate(q.random(), normalized=True); X, Y = p.x+q.uniform(-4, 4), p.y+q.uniform(-4, 4); k = q.random()
                if k < .55: b.disc(X, Y, 1.7, hx('#efe5c8')); b.circ(X, Y, 1.7, INK, .4); b.disc(X-.6, Y, .4, INK); b.disc(X+.6, Y, .4, INK)
                else: b.seg(X-2.4, Y-1, X+2.4, Y+1, INK, 1.5); b.seg(X-2.4, Y-1, X+2.4, Y+1, hx('#efe5c8'), .8)
        if u == 2: [(b.glow(*n, 15, (1, .8, .45), .5), b.disc(*n, 1.4, (1, .9, .6)), b.circ(*n, 1.4, INK, .4)) for n in H if H.degree(n) > 2]
        if u == 3: [(b.fill(rr(*n, 13, 13, 45), hx('#a9bfba')), b.line(rr(*n, 13, 13, 45), INK, .8), b.disc(*n, 2.6, hx('#c9f0ea')), b.circ(*n, 2.6, INK, .5)) for n in H if H.degree(n) > 2 and n not in P.values()]
    for o in O:
        if o['u'] != u: continue
        i = o['id']; g = HA[i]; b.fill(g, hx(STIL[u][0])); b.clip(g); c = b.c; c.save(); x, y = P[i]; c.translate(x, y); c.scale(f, f); c.translate(-x, -y); [b.seg(k, y-60, k, y+60, INK, .2, .3) for k in np.arange(x-60, x+60, 3)]; [b.seg(x-60, k, x+60, k, INK, .2, .3) for k in np.arange(y-60, y+60, 3)]; alt.innen(b, u, o, KA[i], random.Random(i)); c.restore(); [b.line(g, INK, k, .07) for k in (4, 8, 13)]; b.off(); b.line(g, INK, 1.1)
    [stiege(b, *a) for a in AUF[u]]
    b.karte(324, 320, (74, 1206), 1222, False); b.ende(STIL[u][1]+'.webp', 690)
if __name__ == '__main__':
    stiegen(((1, 5), (2, 9), (3, 4))); print(AUF)
    for u, sd in ((1, 5), (2, 9), (3, 4)): ebene(u, sd); print({k: (len(v['n'])//2, len(v['e'])//2, len(v['k']), len(json.dumps(v))) for k, v in OUT.items()})
    json.dump(OUT, open('unter.json', 'w')); json.dump(LAGE, open('lage.json', 'w'))
