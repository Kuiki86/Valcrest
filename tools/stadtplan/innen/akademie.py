"""Magierakademie Valcrest: one irregular castle outline on a rock, furnished floor by floor."""
from stil import *
Y = lambda y: (y-150)*1.1+128
bx = lambda a, b, c_, d: box(a, Y(b), c_, Y(d)); pg = lambda P: Polygon([(x, Y(y)) for x, y in P]); kreis = lambda x, y, r: Point(x, y).buffer(r, 24)
cen = lambda g: ((g.bounds[0]+g.bounds[2])/2, (g.bounds[1]+g.bounds[3])/2)
R0 = (496, Y(312)); RR = 112; HOF = bx(312, 486, 596, 700); GAL = bx(268, 446, 640, 740)
AL = ['#e8b93a', '#5f7fb8', '#d0632e', '#5f8f45', '#2f7f93', '#a3303a', '#c76a9a', '#8a6fc0', '#5b5566', '#c9a24a', '#4f9a7a', '#7fb8d8']
HAUS = [('ARK-005', 104, 262, '#3f7ea6'), ('ARK-006', 372, 190, '#8d9ab8'), ('ARK-007', 926, 232, '#5f8250'), ('ARK-004', 58, 506, '#b0503a'), ('ARK-008', 902, 826, '#54408a')]
ohne = lambda g, *k: g.difference(unary_union([x.buffer(14, join_style=2) if i else x.buffer(14) for i, x in enumerate(k)]))
ROT = kreis(*R0, RR)
TT = [kreis(394, Y(431), 21), kreis(598, Y(431), 21)]                                   # stair turrets at the foot of the rotunda
NW = bx(124, 292, 384, 424).difference(ROT.buffer(14)).difference(TT[0].buffer(14)).difference(okt(104, Y(262), 40).buffer(14)); NW = max(getattr(NW, 'geoms', [NW]), key=lambda k: k.area)
NO = bx(612, 300, 700, 424).difference(ROT.buffer(14)).difference(TT[1].buffer(14)); NO = max(getattr(NO, 'geoms', [NO]), key=lambda k: k.area)
GARTEN = bx(716, 252, 926, 414).difference(okt(926, Y(232), 40).buffer(14))
W1 = bx(142, 440, 253, 560); W2 = pg([(94, 575), (253, 575), (253, 666), (110, 666), (94, 652)]); W3 = bx(118, 681, 253, 756)
SW1 = pg([(118, 773), (262, 773), (262, 866), (84, 866), (84, 806)]); SW2 = pg([(84, 881), (262, 881), (262, 984), (140, 984), (84, 938)])
HALLE = pg([(290, 755), (612, 755), (622, 766), (622, 962), (606, 978), (300, 978), (284, 962), (284, 766)])
O0 = bx(638, 767, 694, 962); O1 = bx(655, 440, 838, 556); O2 = pg([(655, 571), (892, 571), (944, 622), (892, 668), (655, 668)]); O3 = bx(655, 683, 850, 752); O4 = bx(710, 767, 846, 862)
TOR = bx(414, 994, 492, 1046); GT = [okt(368, Y(1024), 30), okt(538, Y(1024), 30)]
EM = {k: okt(x, Y(y), r) for k, x, y, r in (('s1', 268, 770, 15), ('s2', 638, 770, 15))}
PLATZ = pg([(20, 480), (30, 260), (150, 190), (330, 120), (560, 150), (760, 190), (960, 170), (990, 330), (930, 460), (985, 620), (960, 900), (800, 960), (690, 1050), (560, 1100), (340, 1100), (180, 1060), (40, 960), (20, 760)])
WIESE = [(650, 200, 74), (245, 215, 62), (985, 560, 66), (20, 640, 50), (760, 1010, 60), (250, 1130, 52), (940, 700, 34), (55, 380, 30)]
def umfeld(s, aus): umgebung(s, aus, [([(453, Y(1040)), (452, 1160), (470, 1210), (440, 1296)], 58), ([(640, Y(230)), (690, 150), (668, 90), (740, 40), (790, -20)], 34)], (0,), WIESE)
def runde_regale(s, c, r, n, d=10, luecke=()):
    """Curved book cases."""
    for k in range(n):
        if k in luecke: continue
        a0, a1 = k*math.tau/n+.05-math.pi/2, (k+1)*math.tau/n-.05-math.pi/2; P = [(c[0]+z*math.cos(a), c[1]+z*math.sin(a)) for z, A in ((r, np.linspace(a0, a1, 7)), (r-d, np.linspace(a1, a0, 7))) for a in A]; g = Polygon(P); s.obj(g, hx('#7d5c3a'), .9, 2)
        for a in np.arange(a0+.012, a1-.01, 2.3/r): s.c.move_to(c[0]+(r-2)*math.cos(a), c[1]+(r-2)*math.sin(a)); s.c.line_to(c[0]+(r-d+2)*math.cos(a), c[1]+(r-d+2)*math.sin(a)); s.rgb(shade(hx(s.q.choice(['#a88a62', '#8f6a4a', '#b99b72', '#7a6a58', '#94604a'])), 1)); s.c.set_line_width(1.8); s.c.stroke()
class Haus:
    """The shell: which rooms exist on a floor, their doors and what stands in the shared parts."""
    def __init__(h, seed, tief=False): h.p = Stich(tief=tief, seed=seed); h.g = {}
    def r(h, k, g, boden, id=None, f=None): h.g[k] = h.p.raum(g, boden, id, f); return h.g[k]
    def t(h, *P, w=20): [h.p.tuer(h.g[a], h.g[b], w) for a, b in P]
    def ecken(h, luft, haus=True):
        p = h.p
        for (i, x, y, k) in HAUS:
            c = (x, Y(y)); f = (lambda c, k: lambda s, g: (s.teppich(c[0], c[1], 40, 40, k), s.runde(c[0], c[1], 9, 5), s.wendel(c[0], c[1]-26, 10), s.kamin(c[0], c[1]+31, 180)))(c, k) if haus else (lambda c, k: lambda s, g: (s.wendel(c[0], c[1]-26, 10), [s.bett(c[0]-19+j*19, c[1]+12, 0, k) for j in range(3)]))(c, k)
            h.r(i, okt(*c, 40), 'stein', i if haus else None, f)
        for k in (0, 1): h.r(f'tt{k}', TT[k], 'stein', None, lambda s, g: s.wendel(*cen(g), 19))
        h.gang('ARK-006', 'nw', [(372, Y(190)), (340, Y(330))]); h.gang('ARK-005', 'nw', [(104, Y(262)), (165, Y(330))]); h.gang('ARK-004', 'w1', [(58, Y(506)), (160, Y(506))]); h.gang('ARK-008', 'o4', [(902, Y(826)), (820, Y(826))]); (luft and not haus) or h.gang('ARK-007', 'gart' if luft else 'no', [(926, Y(232)), (860, Y(330))] if luft else [(926, Y(232)), (690, Y(320))])
    def gang(h, a, b, L, w=9):
        if a not in h.g or b not in h.g: return
        A, B = h.g[a], h.g[b]; m = LineString(L).buffer(w, cap_style=2).difference(A.buffer(6)).difference(B.buffer(6)); m = [k for k in getattr(m, 'geoms', [m]) if k.distance(A) < 8 and k.distance(B) < 8]
        if m: h.p.raum(m[0], 'stein')
        u = LineString(L); [h.p.D.append((q.x, q.y, math.degrees(math.atan2(L[1][1]-L[0][1], L[1][0]-L[0][0]))+90, 17, False)) for G in (A, B) for q in [u.intersection(G.exterior.buffer(.1)).centroid] if not q.is_empty]
    def galerie(h, hof):
        def f(s, g):
            [s.pflanze(x, y, 7) for x in (280, 628) for y in (Y(462), Y(560), Y(640), Y(724))]
            hof(s, HOF)
        h.r('gal', GAL.difference(TT[0].buffer(14)).difference(TT[1].buffer(14)), 'stein', None, f)
    def saeulen(h):
        x0, y0, x1, y1 = HOF.bounds
        def f(s):
            s.line(HOF, INK, 5.4, .9); s.line(HOF, hx('#b9ad95'), 3.6)
            for x in np.linspace(x0, x1, 10): [s.saeule(x, y, 5) for y in (y0, y1)]
            for y in np.linspace(y0, y1, 8)[1:-1]: [s.saeule(x, y, 5) for x in (x0, x1)]
        h.p.spaeter.append(f)
def innenhof(s, g):
    x, y = cen(g); s.boden(g, 'gras'); w = hx('#dccfab')
    for k in (rr(x, y, g.bounds[2]-g.bounds[0], 24), rr(x, y, 24, g.bounds[3]-g.bounds[1]), okt(x, y, 46)): s.boden(k, 'stein')
    k = unary_union([rr(x, y, g.bounds[2]-g.bounds[0], 24), rr(x, y, 24, g.bounds[3]-g.bounds[1]), okt(x, y, 46)]); s.line(k, INK, .9); s.beet(g.difference(k.buffer(5)), 330)
    for a in (-1, 1):
        for b in (-1, 1): [s.baum(x+a*u, y+b*v, r) for u, v, r in ((104, 84, 19), (66, 92, 13), (118, 44, 14))]
    s.brunnen(x, y, 26); [s.disc(x+20*math.cos(t), y+20*math.sin(t), 4.2, hx(HAUS[i][3])) or s.circ(x+20*math.cos(t), y+20*math.sin(t), 4.2, INK, .6) for i, t in enumerate(np.arange(-1.57, 4.6, math.tau/5)[:5])]
def gartenhof(s, g):
    s.boden(g, 'gras'); x, y = 816, Y(334); W = [rr(x, y, 200, 13), rr(x, y, 13, 170), rr(x, y, 230, 11, 45), rr(x, y, 230, 11, -45), okt(x, y, 24)]; k = unary_union(W).intersection(g); s.boden(k, 'stein'); s.line(k, INK, .8); s.beet(g.difference(k.buffer(3)), 620); s.brunnen(x, y, 13); [s.baum(a, Y(b), r) for a, b, r in ((742, 276, 14), (736, 392, 15), (884, 396, 16), (902, 330, 12), (806, 270, 12), (762, 396, 11))]
def halle_unten(s, g):
    x, (a, b) = 453, (g.bounds[1], g.bounds[3])
    for k in range(5): X = 333+k*60; s.tisch(X, (a+b)/2+20, 118, 13, 90, True); s.line(rr(X, (a+b)/2+20, 3, 116), hx(HAUS[k][3]), 2.6)
    s.obj(rr(x, a+17, 190, 20), hx('#a89c84'), .8); s.tisch(x, a+17, 150, 11, 0, False); [s.saeule(X, y, 6.5) for X in (303, 603) for y in np.linspace(a+34, b-24, 5)]
    [banner(s, X, a+3, k_) for X, k_ in ((330, HAUS[0][3]), (576, HAUS[4][3]))]
def banner(s, x, y, k='#7a3f42', w=17, h=40):
    g = Polygon([(x-w/2, y), (x+w/2, y), (x+w/2, y+h), (x, y+h-9), (x-w/2, y+h)]); s.fill(affinity.translate(g, 2, 3), INK, .3); s.fill(g, mix(hx(k), hx('#6a5040'), .3)); s.line(g, INK, 1); s.line(g.buffer(-2.4), hx('#d9c48a'), .7); s.stern(x, y+h*.42, 5.4)
def stern(s, x, y, r, col=hx('#ead9a4')): s.fill(Polygon([(x+(r if k % 2 == 0 else r*.36)*math.sin(k*math.pi/8), y-(r if k % 2 == 0 else r*.36)*math.cos(k*math.pi/8)) for k in range(16)]), col)
Stich.stern = stern
def torhaus(h):
    h.r('tor', TOR, 'stein', None, lambda s, g: [s.saeule(x, y, 5) for x in (426, 480) for y in (g.bounds[1]+12, g.bounds[3]-12)]); [h.r(f'gt{k}', GT[k], 'stein', None, lambda s, g: s.wendel(*cen(g), 20)) for k in (0, 1)]; [h.p.D.append((x, Y(1024), 90, 13, False)) for x in (406, 500)]; h.p.aussen(453, TOR.bounds[3]+9, 0, 48)
    def f(s):
        y = TOR.bounds[3]+20+24; [s.fill(rr(453, y+k*7, 62+k*5, 7), shade(hx('#d0c3a2'), 1-.03*k)) or s.line(rr(453, y+k*7, 62+k*5, 7), INK, .8) for k in range(4)]; [banner(s, x, y-22, '#7a3f42', 19, 44) for x in (404, 502)]
    h.p.spaeter.append(f)
def kelterraum(s, g): [s.fass(x, y, 7) for x, y in ()]
def anhoerung(s, g):
    """Hearing hall: lectern under the windows to the demonstration court, half-round benches facing it."""
    x, y = 661, g.bounds[1]+30; s.obj(rr(x, y-6, 62, 26), hx('#b9a98a'), .9, 1.6); s.obj(rr(x, y-4, 20, 10), hx('#7a4a24'), .9); s.fill(rr(x, y-4, 8, 6, 6), hx('#f3ead0'))
    for k in range(5):
        r_ = 24+k*13; s.c.arc(x, y+6, r_, math.radians(34), math.radians(146)); s.rgb(INK, .3); s.c.set_line_width(8); s.c.stroke(); s.c.arc(x, y+6, r_, math.radians(34), math.radians(146)); s.rgb(hx('#a9774a')); s.c.set_line_width(6); s.c.stroke()
def erdgeschoss():
    h = Haus(11); p = h.p; r = h.r
    def portal(s, g): s.portal(*R0, 46); [s.saeule(R0[0]+92*math.cos(a), R0[1]+92*math.sin(a), 6) for a in np.arange(math.pi/12, 6.3, math.pi/6)]; [s.kristall(R0[0]+72*math.cos(a), R0[1]+72*math.sin(a), 5) for a in np.arange(math.pi/4, 6.3, math.pi/2)]
    r('rot', ROT, 'mosaik', 'ARK-072', portal)
    def lesen(s, g):
        x0, y0, x1, y1 = g.bounds; [s.regal(x, y0+8, 52) for x in (172, 232, 292)]; [s.regal(x, y1-8, 50) for x in (154, 210, 266, 320)]; s.regal(x0+8, y0+60, 60, 90)
        [s.tisch(x, y, 58, 15) for x in (206, 280) for y in (y0+42, y0+72, y0+108)]; s.tisch(148, y0+76, 60, 13, 90); [s.pflanze(x, y, 8) for x, y in ((340, y0+18), (352, y0+44), (140, y1-24))]; s.kamin(350, y1-9, 180)
    r('nw', NW, 'stein', 'ARK-016', lesen); r('no', NO, 'holz', 'ARK-114', anhoerung)
    p.spaeter.append(lambda s: [(s.fill(rr(x, NO.bounds[1]-9, 20, 8), hx('#cfe0dc')), s.line(rr(x, NO.bounds[1]-9, 20, 8), INK, 1), s.seg(x, NO.bounds[1]-13, x, NO.bounds[1]-5, INK, .8)) for x in (642, 679)])
    r('gart', GARTEN, 'gras', None, gartenhof)
    r('w1', W1, 'holz', 'ARK-018', lambda s, g: (s.regal(197, g.bounds[1]+8, 90), [s.regal(x, y, 40) for x in (172, 224) for y in (g.bounds[1]+36, g.bounds[1]+58)], [s.tisch(x, g.bounds[3]-32, 32, 12) for x in (172, 222)]))
    r('w2', W2, 'holz', 'ARK-019', lambda s, g: ([s.tisch(118+k*32, g.bounds[1]+38+j*32, 20, 11) for k in range(4) for j in (0, 1)], [s.regal(130+k*46, g.bounds[1]+8, 38) for k in range(3)]))
    r('w3', W3, 'stein', 'ARK-020', lambda s, g: (s.tisch(185, g.bounds[1]+50, 96, 13, 0, False), [s.regal(145+k*42, g.bounds[1]+8, 36) for k in range(3)], s.regal(127, g.bounds[1]+48, 44, 90), s.pflanze(240, g.bounds[3]-12)))
    for k, g, x in (('s1', SW1, 178), ('s2', SW2, 188)): r(k, g, 'holz', 'ARK-026', lambda s, g, x=x: s.hoersaal(x, g.bounds[1]+10, 26, 6, 18, 162, 10.5))
    r('hal', HALLE, 'stein', 'ARK-075', halle_unten)
    r('kue', O0, 'kachel', None, lambda s, g: (s.kamin(666, g.bounds[1]+8), s.kamin(666, g.bounds[3]-8, 180), s.tisch(666, cen(g)[1], 90, 14, 90, False), [s.fass(684, cen(g)[1]-50+k*14, 5.4) for k in range(7)]))
    r('o1', O1, 'mosaik', 'ARK-076', lambda s, g: (lambda x, y: (s.fill(affinity.scale(Point(x, y).buffer(1), 72, 46), hx('#d9c698')), s.line(affinity.scale(Point(x, y).buffer(1), 72, 46), INK, 1.5), s.line(affinity.scale(Point(x, y).buffer(1), 67, 41), INK, .6), [s.kreis(x+z*36, y, 15, k, 5) for z, k in ((-1, '#a3303a'), (1, '#33558a'))], s.baenke(x, g.bounds[1]+9, 170, 1), s.baenke(x, g.bounds[3]-9, 170, 1)))(*cen(g)))
    r('o2', O2, 'stein', 'ARK-011', lambda s, g: (s.obj(rr(908, cen(g)[1], 24, 58), hx('#a89c84')), s.tisch(906, cen(g)[1], 44, 9, 90, False), [s.obj(rr(690+k*17, cen(g)[1]+z*26, 5, 38), hx('#b08a5c'), .6, 1.2) for k in range(11) for z in (-1, 1)], s.teppich(780, cen(g)[1], 210, 9)))
    r('o3', O3, 'stein', 'ARK-060', lambda s, g: ([s.obj(rr(680+k*29, y, 18, 13), hx('#c9d2c4')) or s.disc(680+k*29, y, 3.6, hx(s.q.choice(AL))) or s.circ(680+k*29, y, 3.6, INK, .5) for k in range(6) for y in (g.bounds[1]+17, g.bounds[3]-15)],))
    r('o4', O4, 'mosaik', 'ARK-068', lambda s, g: ([s.kreis(744+i*66, g.bounds[1]+28+j*46, 17, k, n) or s.seg(730+i*66, g.bounds[1]+14+j*46, 760+i*66, g.bounds[1]+44+j*46, INK, 1.1, .7) for i, j, k, n in ((0, 0, '#a3303a', 3), (1, 0, '#5b46a0', 5), (0, 1, '#2f7f93', 7), (1, 1, '#4b7134', 4))],))
    h.galerie(innenhof); h.ecken(True); torhaus(h); p.zone(HOF, 'ARK-039')
    h.t(('nw', 'w1'), ('w1', 'w2'), ('w2', 'w3'), ('w1', 'gal'), ('w2', 'gal'), ('w3', 'gal'), ('o1', 'gal'), ('o1', 'o2'), ('o2', 'o3'), ('o2', 'gal'), ('o3', 'gal'), ('o3', 'o4'), ('no', 'o1'), ('no', 'gart'), ('o1', 'gart'), ('s1', 's2'), ('s1', 'hal'), ('s2', 'hal'), ('kue', 'hal'), ('kue', 'o4'), ('w3', 's1')); h.t(('hal', 'tor'), w=44)
    p.D += [(R0[0], R0[1]+RR+7, 0, 46, True), (453, Y(747.5), 0, 58, True)]; stiege(h); h.saeulen(); return h, 'innen_akademie_0', 0
def stiege(h):
    """Short links from the gallery to the rotunda, its turrets and the north hall."""
    p = h.p; a = R0[1]+RR; g = box(476, a+6, 516, GAL.bounds[1]-3)
    if g.bounds[3]-g.bounds[1] > 3: p.raum(g, 'stein')
    p.D += [(496, GAL.bounds[1]-6, 0, 40, True), (394, TT[0].bounds[3]+6, 0, 14, False), (598, TT[1].bounds[3]+6, 0, 14, False), (R0[0]-RR*.98-7, R0[1]+22, 100, 20, False), (R0[0]+RR*.98+7, R0[1]+22, 80, 18, False)]
    h.t(('nw', 'gal' if 'gal' in h.g else 'ring'))
def rohre(s, c, r0, r1, n, k='#2f9db0'): [s.seg(c[0]+r0*math.cos(a), c[1]+r0*math.sin(a), c[0]+r1*math.cos(a), c[1]+r1*math.sin(a), hx('#b98a4a'), 6) or s.seg(c[0]+r0*math.cos(a), c[1]+r0*math.sin(a), c[0]+r1*math.cos(a), c[1]+r1*math.sin(a), hx(k), 1.8) for a in np.arange(math.pi/n, 6.28, math.tau/n)]
def empore(s, g):
    """Great hall seen from its gallery: the floor lies one storey deeper."""
    a, b, c_, d = g.bounds; v = pg([(326, 790), (580, 790), (588, 798), (588, 940), (580, 948), (326, 948), (318, 940), (318, 798)]); s.fill(v, hx('#cdbf9c')); s.boden(v, 'stein'); s.fill(v, INK, .12)
    s.clip(v); [s.line(v, INK, k, .06) for k in (8, 18, 30, 44, 60)]
    for x in np.linspace(346, 560, 5): [s.seg(x+z, v.bounds[1]+30+k*6, x+z, v.bounds[1]+46+k*6, INK, .8, .3) for z in (-4, 4) for k in (4, 14)]
    s.windrose(453, (v.bounds[1]+v.bounds[3])/2+34, 30); s.off(); s.line(v, INK, 5, .9); s.line(v, hx('#b9ad95'), 3.2)
    for x in np.linspace(v.bounds[0], v.bounds[2], 9): [s.saeule(x, y, 4.6) for y in (v.bounds[1], v.bounds[3])]
    for y in np.linspace(v.bounds[1], v.bounds[3], 6)[1:-1]: [s.saeule(x, y, 4.6) for x in (v.bounds[0], v.bounds[2])]
    [banner(s, x, v.bounds[1]+3, k) for x, k in ((372, '#7a3f42'), (453, '#7a3f42'), (534, '#7a3f42'))]; [s.regal(x, y, 11*2, 90) for x in (a+7, c_-7) for y in np.linspace(b+44, d-44, 5)]; [s.tisch(x, d-9, 30, 9, 0, False) for x in (346, 400, 506, 560)]
def obergeschoss():
    h = Haus(13); p = h.p; r = h.r
    def bib(s, g): runde_regale(s, R0, RR-4, 12, 11, (6,)); runde_regale(s, R0, RR-32, 8, 9, (0, 2, 4, 6)); [s.tisch(R0[0]+68*math.cos(a), R0[1]+68*math.sin(a), 26, 11, math.degrees(a)+90) for a in np.arange(0, 6.2, math.pi/2)]; s.windrose(*R0, 26)
    r('rot', ROT, 'mosaik', 'ARK-015', bib)
    def karten(s, g):
        y0, y1 = g.bounds[1], g.bounds[3]
        for i, (x, y, w, z) in enumerate(((186, y0+46, 66, 42), (276, y0+46, 66, 42), (186, y0+106, 66, 42), (276, y0+106, 66, 42))):
            s.obj(rr(x, y, w, z), hx('#efe3c4')); s.fill(Polygon(smooth([(x-w*.3+k, y+j) for k, j in ((0, -8), (14, -14), (30, -6), (40, 4), (22, 13), (6, 9), (0, -8))], 5)), hx(('#8fa9a2', '#a3a878', '#c2a878', '#9a94a8')[i]), .8); s.line(LineString(smooth([(x-w*.4+t*w*.16, y+s.q.uniform(-14, 14)) for t in range(6)], 5)), hx('#8f5a4c'), 1); s.glow(x, y, 38, (.6, .95, .85), .2)
        [s.regal(x, y0+8, 50) for x in (176, 236, 296)]; [s.regal(x, y1-8, 50) for x in (160, 230)]; s.pflanze(350, y0+16)
    r('nw', NW, 'mosaik', 'ARK-055', karten); r('no', NO, 'kachel', 'ARK-112', untersuchung)
    r('gart', GARTEN, 'gras', None, gartenhof)
    r('w1', W1, 'kachel', 'ARK-032', lambda s, g: (s.labor(197, g.bounds[1]+14, 88), s.obj(okt(197, cen(g)[1]+6, 24), hx('#c3ad80')), [s.circ(197, cen(g)[1]+6, k, INK, .7) for k in (16, 10, 4)], s.labor(172, g.bounds[3]-18, 44), s.kristall(236, g.bounds[3]-26, 6)))
    r('w2', W2, 'holz', 'ARK-027', lambda s, g: (s.obj(rr(174, g.bounds[1]+7, 60, 5), hx('#5f6f62')), s.tisch(174, g.bounds[1]+24, 34, 9, 0, False), [s.tisch(120+k*36, g.bounds[1]+54+j*24, 24, 9) for k in range(4) for j in (0, 1)]))
    r('w3', W3, 'holz', 'ARK-033', lambda s, g: ([s.regal(x, y, 46) for x in (150, 206) for y in (g.bounds[1]+8, g.bounds[1]+36, g.bounds[3]-8)], s.pflanze(242, g.bounds[1]+16)))
    r('s1', SW1, 'kachel', 'ARK-031', lambda s, g: ([s.labor(x, g.bounds[1]+36, 62, 90) for x in (116, 150, 200, 234)], s.labor(178, g.bounds[1]+12, 90), s.regal(174, g.bounds[3]-8, 140)))
    r('s2', SW2, 'metall', 'ARK-030', lambda s, g: ([s.circ(186, cen(g)[1], k, hx('#4f8f98'), 1.4, .8) for k in (14, 24, 34, 44)], s.kristall(186, cen(g)[1], 11, '#b79af0'), [s.obj(rr(186+44*math.cos(a), cen(g)[1]+44*math.sin(a), 6, 15, math.degrees(a)), hx('#b98a4a')) for a in np.arange(0, 6.2, math.pi/4)], s.regal(120, g.bounds[1]+8, 50)))
    r('hal', HALLE, 'stein', None, empore)
    r('kue', O0, 'holz', 'ARK-113', protokoll)
    r('o1', O1, 'stein', 'ARK-012', lambda s, g: ([s.kreis(682+k*43, cen(g)[1]+12, 16, k_, 5) for k, k_ in enumerate(('#8f4a4c', '#3f7a86', '#6b5a96', '#5f7a48'))], [s.tisch(682+k*43, g.bounds[3]-18, 28, 10) for k in range(4)], [s.regal(680+k*44, g.bounds[1]+8, 38) for k in range(4)]))
    r('o2', O2, 'holz', 'ARK-038', lambda s, g: (s.teppich(800, cen(g)[1]+4, 120, 58, '#6b5a96'), s.tisch(812, cen(g)[1], 20, 58, 0, False), s.obj(rr(832, cen(g)[1], 11, 13), hx('#8f4a4c')), [s.obj(rr(782, cen(g)[1]+z*16, 9, 9), hx('#a9774a')) for z in (-1, 1)], [s.regal(690+k*52, g.bounds[1]+8, 46) for k in range(4)], [s.regal(690+k*52, g.bounds[3]-8, 46) for k in (0, 2, 3)], s.runde(700, cen(g)[1]+4, 12, 5), s.kamin(912, cen(g)[1], 90), s.pflanze(880, g.bounds[1]+20), s.kristall(812, cen(g)[1]-20, 4)))
    r('o3', O3, 'holz', 'ARK-103', lambda s, g: ([s.regal(684+k*50, y, 42) for k in (0, 1, 3) for y in (g.bounds[1]+8, g.bounds[3]-8)], [s.truhe(x, cen(g)[1]) for x in (676, 700)], s.tisch(768, cen(g)[1], 60, 13), s.disc(832, cen(g)[1], 8, hx('#8fa9a2')), s.circ(832, cen(g)[1], 8, INK, .8)))
    r('o4', O4, 'holz', 'ARK-104', lambda s, g: ([s.regal(738+k*50, g.bounds[1]+8, 42) for k in (0, 1)], s.disc(778, cen(g)[1]+8, 25, hx('#4a5670')), s.circ(778, cen(g)[1]+8, 25, hx('#b98a4a'), 3), s.circ(778, cen(g)[1]+8, 27, INK, .8), [s.disc(778+s.q.uniform(-16, 16), cen(g)[1]+8+s.q.uniform(-14, 14), 1, (1, 1, .8)) for _ in range(20)], [s.obj(rr(x, cen(g)[1]+12, 24, 36), hx('#efe3c4')) for x in (732, 826)]))
    def luft(s, g): innenhof(s, g); s.fill(g, INK, .07); [s.line(g, INK, k, .05) for k in (10, 22, 36)]
    h.galerie(luft); h.ecken(True, False); [h.r(f'gt{k}', GT[k], 'stein', None, lambda s, g: s.wendel(*cen(g), 20)) for k in (0, 1)]
    h.t(('nw', 'w1'), ('w1', 'w2'), ('w2', 'w3'), ('w1', 'gal'), ('w2', 'gal'), ('w3', 'gal'), ('o1', 'gal'), ('o2', 'gal'), ('o3', 'gal'), ('o3', 'o4'), ('no', 'o1'), ('s1', 's2'), ('s1', 'hal'), ('s2', 'hal'), ('kue', 'hal'), ('kue', 'o4'), ('w3', 's1'), ('gt0', 'hal'), ('gt1', 'hal'), w=17)
    p.D += [(R0[0], R0[1]+RR+7, 0, 46, True), (453, Y(747.5), 0, 58, True)]; stiege(h); h.saeulen(); h.tordach = [(bx(396, 988, 510, 1052), 'v')]; return h, 'innen_akademie_1', 1
def dachgeschoss():
    h = Haus(14); p = h.p; r = h.r
    def nexus(s, g): s.glow(*R0, 104, (.45, .85, .95), .55); rohre(s, R0, 30, 104, 6); [s.circ(*R0, k, hx(c), w) for k, c, w in ((92, '#b98a4a', 5), (72, '#2f9db0', 1.8), (50, '#b98a4a', 3))]; s.kristall(*R0, 21); [s.disc(R0[0]+92*math.cos(a), R0[1]+92*math.sin(a), 7, hx(HAUS[i][3])) or s.circ(R0[0]+92*math.cos(a), R0[1]+92*math.sin(a), 7, INK, 1) for i, a in enumerate(np.arange(-math.pi/2, 4.6, math.tau/5)[:5])]
    r('rot', ROT, 'metall', 'ARK-105', nexus)
    r('nw', NW, 'holz', 'ARK-009', lambda s, g: ([s.regal(x, y, 50) for x in (166, 226, 286) for y in (g.bounds[1]+8, g.bounds[1]+42, g.bounds[1]+76)], [s.kristall(146+k*25, g.bounds[3]-24, 5, '#b79af0') for k in range(8)], s.tisch(344, g.bounds[1]+52, 40, 12, 90)))
    r('no', NO, 'stein', None, lambda s, g: ([s.regal(g.bounds[2]-8, y, 30, 90) for y in (g.bounds[1]+30, g.bounds[1]+74, g.bounds[1]+112)], s.tisch(660, g.bounds[1]+76, 44, 13, 90)))
    r('gart', GARTEN, 'gras', None, gartenhof)
    r('w1', W1, 'dunkel', 'ARK-061', lambda s, g: ([s.circ(*cen(g), k, INK, .7, .4) for k in range(12, 60, 9)], s.disc(*cen(g), 11, hx('#efe6d0')), s.circ(*cen(g), 11, INK, 1)))
    def ungelebt(s, g): runde_regale(s, cen(g), 42, 6, 9, (3,)); s.runde(*cen(g), 10, 4); s.glow(*cen(g), 40, (.8, .75, 1), .3); [s.regal(x, g.bounds[1]+48, 60, 90) for x in (106, 242)]
    r('w2', W2, 'holz', 'ARK-045', ungelebt); r('w3', W3, 'stein', None, lambda s, g: (s.teppich(185, cen(g)[1], 110, 16), [s.statue(x, g.bounds[1]+18) for x in (142, 176)], s.pflanze(238, g.bounds[3]-14)))
    welt = lambda s, x, y, k: (s.glow(x, y, 22, hx(k), .35), s.obj(rr(x, y+13, 15, 7), hx('#a27d52')), s.disc(x, y, 12, hx(k)), s.fill(affinity.rotate(affinity.scale(Point(x-3, y-1).buffer(1), 6, 3.4), 30), hx('#dbe0b8'), .85), s.circ(x, y, 12, INK, 1), s.disc(x-4, y-5, 2.2, (1, 1, 1), .8))
    WK = ['#6f9aa2', '#7f8f5c', '#8a7ea0', '#b0905c', '#7088a0', '#a07a8a']
    r('s1', SW1, 'mosaik', 'ARK-066', lambda s, g: [welt(s, 122+i*37, g.bounds[1]+30+j*42, WK[(i*2+j) % 6]) for i in range(4) for j in (0, 1)]); r('s2', SW2, 'mosaik', 'ARK-066', lambda s, g: [welt(s, 118+i*38+(16 if j else 0), g.bounds[1]+30+j*42, WK[(i+j*3+1) % 6]) for j in (0, 1) for i in range(4-j)])
    r('o1', O1, 'stein', 'ARK-049', lambda s, g: ([s.spiegel(668+k*22.5, y) for k in range(8) for y in (g.bounds[1]+8, g.bounds[3]-7)], [s.spiegel(676+k*28, cen(g)[1]+(15 if k % 2 else -15), 45 if k % 2 else -45) for k in range(6)], [s.spiegel(690+k*28, cen(g)[1]+(42 if k % 2 else -42), -45 if k % 2 else 45) for k in range(5)]))
    r('o2', O2, 'holz', 'ARK-065', lambda s, g: ([s.obj(rr(680+k*34, y, 21, 15), hx('#c9d2c4')) or s.disc(680+k*34, y, s.q.uniform(3, 5), hx(s.q.choice(AL))) or s.circ(680+k*34, y, 5, INK, .5) for k in range(7) for y in (g.bounds[1]+18, cen(g)[1]+4, g.bounds[3]-16) if not (k > 5 and y != cen(g)[1]+4)], s.statue(912, cen(g)[1])))
    def luft(s, g): innenhof(s, g); s.fill(g, INK, .14); [s.line(g, INK, k, .06) for k in (10, 22, 36, 52)]
    h.galerie(luft); h.ecken(True, False); h.t(('nw', 'w1'), ('w1', 'w2'), ('w2', 'w3'), ('w1', 'gal'), ('w2', 'gal'), ('w3', 'gal'), ('o1', 'gal'), ('o2', 'gal'), ('no', 'o1'), ('s1', 's2'), ('w3', 's1'), w=17)
    p.D += [(R0[0], R0[1]+RR+7, 0, 46, True)]; stiege(h); h.saeulen(); h.dach = [(bx(330, 984, 576, 1052), 'v'), (O4.buffer(17, join_style=2), 'h'), (O3.buffer(17, join_style=2), 'h'), (bx(622, 758, 712, 978), 'v'), (bx(276, 752, 630, 990), 'h')]; return h, 'innen_akademie_2', 2
KLAPPE = (50, math.radians(-90+4*360/7))                                               # the closed way down: one of the seven points of the seal, seen from the middle of the chamber
def zeichen(s, x, y, r, q, k=INK):
    """A weathered sign. Strokes at random: it means nothing here and is explained nowhere."""
    P = [(x+r*u, y+r*v) for u in (-.55, 0, .55) for v in (-.8, 0, .8)]; L = [(P[4], q.choice(P[:4]+P[5:]))]+[tuple(q.sample(P, 2)) for _ in range(3)]
    for a, b in L:
        for t in range(5): u, v = t/5, (t+.86)/5; q.random() < .84 and s.seg(a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, a[0]+(b[0]-a[0])*v, a[1]+(b[1]-a[1])*v, k, q.uniform(1, 1.7), q.uniform(.5, .85))
def vorhalle(M, u, schl):
    """Round floor about the seal chamber, open only towards the lock; six niches at the sides."""
    g = kreis(*M, 103).union(unary_union([rr(M[0]+z*109*math.cos(math.radians(a)), M[1]+109*math.sin(math.radians(a)), 24, 17, z*a) for z in (-1, 1) for a in (-29, 0, 29)])).union(box(M[0]-62, M[1]+82, M[0]+62, u))
    return g.difference(okt(*M, 72).buffer(12, join_style=2)).difference(schl.buffer(12, join_style=2)).buffer(-1).buffer(1)
def vorhalle_innen(s, g, M):
    q = random.Random(4); [s.circ(*M, k, INK, .8, .5) for k in (84, 101)]
    for k in range(13): a = math.radians(125+k*290/12); d = 94.5+5.5*min(0, math.sin(a)); x, y = M[0]+d*math.cos(a), M[1]+d*math.sin(a); s.disc(x, y, 7, INK, .1); s.circ(x, y, 7, INK, .6, .45); zeichen(s, x, y, 5.8, q)
    for z in (-1, 1):                                                          # lamps that went out long ago
        for a in (-29, 0, 29): x, y = M[0]+z*113*math.cos(math.radians(a)), M[1]+113*math.sin(math.radians(a))+4.5; s.disc(x+1, y+1.6, 4, INK, .3); s.disc(x, y, 4, hx('#8d8778')); s.circ(x, y, 4, INK, .9); s.disc(x, y, 1.7, hx('#2a2622'))
def siegelkammer(s, g, M):
    s.kreis(*M, 50, '#3f8a96', 7); s.kristall(*M, 11)
    x, y = M[0]+KLAPPE[0]*math.cos(KLAPPE[1]), M[1]+KLAPPE[0]*math.sin(KLAPPE[1]); T = hx('#3f8a96')                                # a plate in the seal, shut
    s.disc(x, y, 10.6, INK, .28); s.disc(x, y, 9.6, hx('#c3b89f')); s.circ(x, y, 9.6, T, 1.5); s.circ(x, y, 10.6, INK, .5, .6); s.circ(x, y, 6.6, T, .9); [s.seg(x+3*math.cos(a), y+3*math.sin(a), x+9.6*math.cos(a), y+9.6*math.sin(a), INK, .6, .5) for a in np.arange(.4, 6.2, math.tau/7)]; s.disc(x, y, 2.6, T); s.disc(x, y, 1.1, (1, 1, 1))
    p = rr(M[0], M[1]+26, 20, 15); s.fill(affinity.translate(p, 1.4, 2.6), INK, .35); s.fill(p, hx('#a89c84')); s.line(p, INK, 1.1); t = rr(M[0], M[1]+25, 15.4, 10.6); s.fill(t, hx('#d8cdb2')); s.line(t, INK, .8); s.line(rr(M[0], M[1]+25, 10.4, 7), INK, .5, .6); s.seg(M[0], M[1]+21.6, M[0], M[1]+28.4, INK, .5, .6)      # stone plinth without its book
def inneres_tor(M):
    def f(s): y = M[1]-73; g = rr(M[0], y, 34, 11); s.fill(affinity.translate(g, 0, 2), INK, .35); s.fill(g, hx('#5d5a56')); s.line(g, INK, 1.3); s.seg(M[0], y-5.5, M[0], y+5.5, INK, 1.2); [s.disc(M[0]+z*k, y+v, .9, hx('#b98a4a')) for z in (-1, 1) for k in (5, 10, 15) for v in (-3, 3)]; s.seg(M[0]-15, y, M[0]+15, y, hx('#b98a4a'), 1.8); s.disc(M[0], y, 3.6, hx('#b98a4a')); s.circ(M[0], y, 3.6, INK, .8); s.disc(M[0], y, 1.1, INK)
    return f
def schleuse(s, g, M):
    x, y = cen(g); s.glow(x, y, 30, (.4, .65, .95), .3)
    for k in (-1, 0, 1): c = (x+k*15.5, y+4); s.disc(c[0]+1, c[1]+1.2, 5.4, INK, .3); s.disc(*c, 5.4, hx('#b98a4a')); s.circ(*c, 5.4, INK, .9); s.circ(*c, 3.4, INK, .5); [s.seg(*c, c[0]+5.4*math.cos(a), c[1]+5.4*math.sin(a), INK, .5) for a in np.arange(.2, 6.4, math.tau/6)]; s.disc(*c, 1.4, INK)
def leitungsgang(s, g):
    """Conduits from the distributor, humming blue; niches, damp and a dropped tool."""
    x0, y0, x1, y1 = g.bounds; K = hx('#b98a4a'); B = hx('#9fd4e6'); X = (x1-34, x1-26, x1-18)
    for y in np.arange(y0+22, y1-6, 26): s.glow(X[1], y, 26, (.4, .7, 1), .32)
    t = box(X[0]-6, y0, X[2]+6, y1-28).union(box(X[0]-6, y1-56, x1, y1-28)); s.fill(t, INK, .3); s.line(t, INK, .9)
    for x, y in zip(X, (y1-34, y1-42, y1-50)): L = LineString([(x, y0), (x, y), (x1, y)]); s.line(L, INK, 5); s.line(L, K, 3.4); s.line(L, B, 1.2)                # they turn into the wall, clear of the doors
    for y in np.arange(y0+28, y1-60, 26): s.obj(rr(X[1], y, 30, 5), hx('#8a7a5e'), .8, 1.2); [s.disc(x, y, 1, INK) for x in (X[0]-4, X[1]-4, X[1]+4, X[2]+4)]
    for y in (y0+30, y0+58): n = box(x1-9, y-8, x1, y+8); s.fill(n, INK, .42); s.line(n, INK, .8); s.disc(x1-4, y, 2, (.75, .92, 1)); s.circ(x1-4, y, 2, INK, .5)                                      # niches
    for x, y, w, h in ((x1-52, y0+52, 9, 5), (x1-56, y0+88, 7, 4), (x1-49, y0+108, 5, 3)): e = affinity.scale(Point(x, y).buffer(1), w, h); s.fill(e, hx('#8fa9a2'), .55); s.line(e, INK, .4, .5); s.seg(x-w*.4, y-1, x+w*.2, y-1.4, (1, 1, 1), .6, .6)
    x, y = x1-50, y0+72; s.seg(x-6, y+3, x+5, y-3, INK, 2.6); s.seg(x-6, y+3, x+5, y-3, hx('#a27d52'), 1.4); s.circ(x+7, y-4, 2.6, INK, 1.4); p = rr(x+2, y+11, 8, 6, 12); s.fill(p, hx('#efe5c8')); s.line(p, INK, .5)          # wrench and a routing slip
def ausgang(s, g):
    """Where the stores come in: ruts to the grated gate, crates, the lever that stops everything."""
    x0, y0, x1, y1 = g.bounds; m = (y0+y1)/2+4
    for z in (-7, 7): L = LineString(smooth([(x0-60, m+z), (x0+40, m+z), (x0+92, m+z+5), (x1-4, m+z+3)], 8)); s.line(L, INK, 2.6, .22); s.line(L, INK, .8, .35)
    [s.fass(x0+30+k*17, y0+17, 7.4) for k in range(4)]; [s.truhe(x0+34+k*24, y1-13) for k in range(4)]
    k = rr(x1-46, m+1, 34, 20, 4); s.obj(k, hx('#a27d52'), 1, 2); [s.seg(x1-60+i*7, m-7, x1-60+i*7+1, m+9, INK, .5, .7) for i in range(5)]; [s.disc(x1-46+a, m+1+b, 4, hx('#7a5c3c')) or s.circ(x1-46+a, m+1+b, 4, INK, .8) for a in (-11, 11) for b in (-12, 12)]             # handcart
    h = (x0+18, y1-22); s.obj(rr(*h, 9, 9), hx('#8d8778'), .8, 1.2); s.seg(h[0], h[1], h[0]+8, h[1]-9, INK, 2.4); s.seg(h[0], h[1], h[0]+8, h[1]-9, hx('#b98a4a'), 1.2); s.disc(h[0]+8, h[1]-9, 2, hx('#a5402f'))
def gitter(s, x, y, w):
    s.line(LineString([(x, y-w/2), (x, y+w/2)]), INK, 2.2)
    for d in np.arange(-w/2+2, w/2, 4.4): s.disc(x, y+d, 1.8, hx('#6b6f70')); s.circ(x, y+d, 1.8, INK, .6)
def untersuchung(s, g):
    """Two couches behind screens, clean linen, herbs, warm light."""
    x0, y0, x1, y1 = g.bounds
    for y in (y0+34, y0+92):
        s.glow(x1-26, y, 34, (1, .85, .5), .3); s.obj(rr(x1-26, y, 32, 14), hx('#c9b48c'), .9, 1.6); l = rr(x1-26, y, 28, 11); s.fill(l, hx('#f4eee0')); s.line(l, INK, .5); s.fill(rr(x1-15, y, 6, 8), (1, 1, 1)); s.line(rr(x1-15, y, 6, 8), INK, .4)
        z = [(x1-46, y-17), (x1-42, y-10), (x1-48, y-3), (x1-43, y+4)]; s.line(LineString([(a+1.4, b+2) for a, b in z]), INK, 3, .3); s.line(LineString(z), INK, 3); s.line(LineString(z), hx('#9db8a6'), 1.6)
    s.regal(x1-26, y0+8, 40); [s.pflanze(x1-42+k*11, y0+63, 5) for k in range(3)]; s.disc(x1-10, y0+63, 4.6, hx('#d8cdb2')); s.circ(x1-10, y0+63, 4.6, INK, .8); s.disc(x1-10, y0+63, 3, hx('#8fa9a2')); s.lampe(x1-6, y0+114); s.tisch(x1-58, y0+112, 18, 10, 90)
def protokoll(s, g):
    """Sealed strips of measurement, spare copies, and two clocks that owe each other nothing."""
    x0, y0, x1, y1 = g.bounds; x, y = cen(g); q = random.Random(8)
    for k in (y0+38, y+6, y1-32): f = Polygon([(x1, k-9), (x1, k+9), (x0+14, k+21), (x0+14, k+3)]); s.fill(f, (1, .97, .82), .34); s.seg(x1-1, k-9, x1-1, k+9, hx('#cfe0de'), 3); s.seg(x1-1, k-9, x1-1, k+9, INK, .6)                        # daylight
    [s.regal(x0+7, (a+b)/2, b-a, 90) for a, b in ((y0+26, 895), (931, y1-14)) if b-a > 12]; t = rr(x+4, y+2, 17, 122); s.obj(t, hx('#b08a5c'), 1, 2.4)
    for k in range(7):
        Y = y-52+k*17.6; e = rr(x+4+q.uniform(-1, 1), Y, 13, 6.4, q.uniform(-7, 7)); s.fill(e, hx('#f1e8cd')); s.line(e, INK, .5); P = [(x-1+j*1.4, Y+q.uniform(-1.8, 1.8)) for j in range(8)]; s.line(LineString(P), hx('#3f7a86'), .7); s.disc(x+9.4, Y+1.6, 1.5, hx('#a5402f'))
    [s.obj(rr(x+19, Y, 8, 8), hx('#a27d52'), .7) for Y in (y-34, y+2, y+38)]
    for u, v in ((x0+20, y0+13), (x1-14, y0+13)): s.disc(u+1, v+1.6, 6.4, INK, .3); s.disc(u, v, 6.4, hx('#b98a4a')); s.disc(u, v, 4.8, hx('#f4eee0')); s.circ(u, v, 6.4, INK, .8); s.seg(u, v, u, v-3.8, INK, .8); s.seg(u, v, u+2.6, v+1.2, INK, .8)
    s.truhe(x+6, y1-12)
def keller():
    h = Haus(12, True); p = h.p; r = h.r; M = cen(HOF); fackel = lambda s, x, y: (s.glow(x, y, 26, (1, .78, .4), .5), s.disc(x, y, 2.4, (1, .85, .5)), s.circ(x, y, 2.4, INK, .5))
    r('rot', ROT, 'metall', 'ARK-034', lambda s, g: (s.glow(*R0, 80, (.45, .85, .95), .4), rohre(s, R0, 32, 106, 8), s.disc(*R0, 32, hx('#b99a68')), s.circ(*R0, 32, INK, 1.4), s.circ(*R0, 25, INK, .7), s.kristall(*R0, 14)))
    r('nw', NW, 'dunkel', 'ARK-017', lambda s, g: ([s.regal(x, y, 50) for x in (166, 226, 286) for y in (g.bounds[1]+8, g.bounds[1]+38, g.bounds[1]+68, g.bounds[1]+98)], [s.truhe(146+k*24, g.bounds[3]-12) for k in range(4)], fackel(s, 348, g.bounds[1]+30)))
    r('no', NO, 'dunkel', 'ARK-110', leitungsgang)
    r('gart', bx(724, 262, 916, 412).difference(okt(926, Y(232), 40).buffer(16)), 'stein', 'ARK-002', lambda s, g: (lambda e: (s.boden(e, 'wasser'), s.line(e, INK, 1.6), [s.obj(Point(820+76*math.cos(a), cen(g)[1]+6+60*math.sin(a)).buffer(8, 3), hx('#a59a82')) for a in np.arange(0, 6.2, math.pi/7)], s.obj(Point(820, cen(g)[1]+6).buffer(12, 3), hx('#b7ad99')), s.kristall(820, cen(g)[1]+4, 5)))(affinity.scale(Point(820, cen(g)[1]+6).buffer(1, 32), 72, 56)))
    r('w1', W1, 'metall', 'ARK-071', lambda s, g: (s.fill(rr(*cen(g), 66, 78), hx('#4c4a4c')), s.line(rr(*cen(g), 66, 78), hx('#c9c5b8'), 3), s.circ(*cen(g), 18, hx('#c9c5b8'), 2), s.seg(cen(g)[0]-13, cen(g)[1]-13, cen(g)[0]+13, cen(g)[1]+13, hx('#c9c5b8'), 2), [s.disc(cen(g)[0]+x*44, cen(g)[1]+y*50, 4, hx('#c9c5b8')) or s.circ(cen(g)[0]+x*44, cen(g)[1]+y*50, 4, INK, .7) for x in (-1, 1) for y in (-1, 1)]))
    AY = (W2.bounds[1]+W2.bounds[3])/2+4; r('w2', W2, 'erde', None, ausgang); r('weg', LineString([(80, AY), (44, AY), (14, AY+6)]).buffer(17, cap_style=2), 'erde', None, lambda s, g: s.glow(14, AY, 34, INK, .7)); p.D.append((87, AY, 90, 30, True)); p.zone(unary_union([W2, box(74, AY-15, 100, AY+15), h.g['weg']]), 'ARK-111'); p.spaeter.append(lambda s: gitter(s, 87, AY, 30)); r('w3', W3, 'dunkel', None, lambda s, g: (s.runde(180, cen(g)[1], 12, 5), fackel(s, 136, g.bounds[1]+18), fackel(s, 236, g.bounds[1]+18)))
    r('s', unary_union([SW1, SW2, pg([(90, 860), (262, 860), (262, 890), (90, 890)])]), 'dunkel', 'ARK-046', lambda s, g: (s.kreis(180, cen(g)[1]+4, 56, '#5f7f58', 5), [s.sarg(128+k*30, g.bounds[1]+27) for k in range(5)], [s.disc(180+74*math.cos(a), cen(g)[1]+4+74*math.sin(a), 3, (.75, 1, .7)) or s.glow(180+74*math.cos(a), cen(g)[1]+4+74*math.sin(a), 20, (.55, 1, .55), .5) for a in np.arange(.3, 6.4, math.tau/7)]))
    r('hal', HALLE, 'stein', 'ARK-047', lambda s, g: ([s.bett(306+k*27, g.bounds[1]+y, 0, HAUS[(k+j) % 5][3]) for k in range(12) for j, y in enumerate((26, 92, 158, 222)) if not (j == 0 and 4 < k < 7)], [s.saeule(x, y, 7) for x in (346, 453, 560) for y in (g.bounds[1]+59, g.bounds[1]+125, g.bounds[1]+190)]))
    r('kue', O0, 'kachel', None, lambda s, g: (s.tisch(666, cen(g)[1]-30, 80, 14, 90), [s.regal(650, y, 40, 90) for y in (g.bounds[1]+34, g.bounds[3]-34)], [s.truhe(682, g.bounds[3]-20-k*16) for k in range(3)]))
    r('o1', O1, 'erde', 'ARK-052', lambda s, g: ([s.kristall(674+k*25+s.q.uniform(-5, 5), g.bounds[1]+30+j*38+s.q.uniform(-6, 6), s.q.uniform(5, 10), s.q.choice(['#8fd0d6', '#b3a2dc', '#9fd0b0', '#e0b0c8'])) for k in range(7) for j in (0, 1)], s.labor(746, g.bounds[3]-14, 130)))
    r('o2', O2, 'kachel', 'ARK-003', lambda s, g: ([s.labor(690+k*62, g.bounds[1]+16, 50) for k in range(3)], [s.labor(690+k*62, g.bounds[3]-16, 50) for k in (0, 2)], s.kreis(860, cen(g)[1], 28, '#8f4a4c', 5), s.labor(734, cen(g)[1], 80)))
    r('ring', GAL.difference(box(HOF.bounds[0], HOF.bounds[1], HOF.bounds[2], HOF.bounds[3])).difference(TT[0].buffer(14)).difference(TT[1].buffer(14)), 'dunkel', None, lambda s, g: [fackel(s, x, y) for x, y in ((290, Y(500)), (290, Y(690)), (618, Y(500)), (618, Y(690)), (370, Y(722)), (536, Y(722)), (453, Y(464)))])
    schl = box(M[0]-26, M[1]+81, M[0]+26, HOF.bounds[3]-15); r('sieg', okt(*M, 72), 'metall', 'ARK-036', lambda s, g: siegelkammer(s, g, M)); r('schl', schl, 'metall', 'ARK-035', lambda s, g: schleuse(s, g, M))
    r('vor', vorhalle(M, HOF.bounds[3]-15, schl), 'dunkel', None, lambda s, g: vorhalle_innen(s, g, M)); p.zone(h.g['vor'].union(box(M[0]-19, M[1]-82, M[0]+19, M[1]-66)), 'ARK-109')     # with its gate, so that the fog hides both
    p.D += [(M[0]-32, M[1]+94, 90, 14, False), (M[0], M[1]-73, 0, 24, True)]; p.spaeter.append(inneres_tor(M))     # lock, hall, inner gate, chamber: no other way
    for k in (0, 1): r(f'tt{k}', TT[k], 'stein', None, lambda s, g: s.wendel(*cen(g), 19))
    h.t(('nw', 'w1'), ('w1', 'w2'), ('w2', 'w3'), ('w1', 'ring'), ('w2', 'ring'), ('w3', 'ring'), ('o1', 'ring'), ('o2', 'ring'), ('no', 'o1'), ('no', 'gart'), ('gart', 'o1'), ('o1', 'o2'), ('s', 'hal'), ('kue', 'hal'), ('w3', 's'), ('schl', 'ring'))
    p.D += [(R0[0], R0[1]+RR+7, 0, 46, True), (453, Y(747.5), 0, 40, False)]; stiege(h); return h, 'innen_akademie_k1', -1
def sternkuppel():
    """Third floor: only the rotunda rises this far. The planetarium stands exactly above the Nexus and looks down on it through a pane of glass."""
    h = Haus(15); p = h.p; r = h.r; G = hx('#b98a4a')
    def himmel(s, g):
        q = random.Random(12); c = R0; s.fill(kreis(*c, RR), hx('#4a5268')); s.fill(kreis(*c, 92), hx('#2c3448')); s.circ(*c, 92, G, 3); s.circ(*c, 94, INK, .8)
        St = [(c[0]+k*math.cos(a), c[1]+k*math.sin(a)) for k, a in ((88*math.sqrt(q.random()), q.uniform(0, 6.28)) for _ in range(170))]; [s.disc(x, y, q.uniform(.4, 1.3), (1, .97, .85), q.uniform(.5, 1)) for x, y in St]
        for _ in range(7):                                                      # constellations
            z = [q.choice(St)]
            for _ in range(q.randint(3, 5)): z.append(min((t for t in St if t not in z and math.dist(t, z[-1]) > 9), key=lambda t: math.dist(t, z[-1])+q.uniform(0, 8)))
            s.line(LineString(z), hx('#d9c48a'), .6, .7); [s.disc(*t, 1.6, (1, .95, .75)) for t in z]
        for k, (rad, farbe, gr) in enumerate(((26, '#c8a25a', 4), (38, '#a86a4a', 4.6), (51, '#6f9aa2', 6.4), (65, '#b0905c', 8), (80, '#8a7ea0', 6))):
            s.circ(*c, rad, G, 1.7); s.circ(*c, rad, INK, .4, .6); w = .7+k*1.9; x, y = c[0]+rad*math.cos(w), c[1]+rad*math.sin(w); s.seg(c[0]+12*math.cos(w), c[1]+12*math.sin(w), x, y, G, 1.2, .9); s.disc(x+1, y+1.5, gr, INK, .4); s.disc(x, y, gr, hx(farbe)); s.disc(x-gr*.3, y-gr*.3, gr*.45, (1, 1, .95), .4); s.circ(x, y, gr, INK, .8)
            if k == 3: s.line(affinity.rotate(affinity.scale(Point(x, y).buffer(1), 14, 4.4), -20), hx('#dcc58c'), 1.5)
        s.glow(*c, 34, (.45, .9, 1), .75); s.disc(*c, 12, hx('#bfeef0')); s.circ(*c, 12, G, 2.6); s.circ(*c, 13.6, INK, .7); [s.seg(c[0]-12*math.cos(t), c[1]-12*math.sin(t), c[0]+12*math.cos(t), c[1]+12*math.sin(t), INK, .6, .6) for t in (0, math.pi/3, 2*math.pi/3)]
        for k in range(12): t = k*math.tau/12-math.pi/2; s.stern(c[0]+100*math.cos(t), c[1]+100*math.sin(t), 4.6, hx('#e0c680')) if k % 6 else None      # the Twelve around the rim
        for k in range(12):
            if k in (4, 7): continue
            a0, a1 = k*math.tau/12-math.pi/2+.13, (k+1)*math.tau/12-math.pi/2-.13; g_ = Polygon([(c[0]+z*math.cos(t), c[1]+z*math.sin(t)) for z, A in ((109, np.linspace(a0, a1, 6)), (104.5, np.linspace(a1, a0, 6))) for t in A]); s.fill(g_, hx('#b08a5c')); s.line(g_, INK, .6)
    r('rot', ROT, 'dunkel', 'ARK-107', himmel)
    for k in (0, 1): r(f'tt{k}', TT[k], 'stein', None, lambda s, g: s.wendel(*cen(g), 19)); p.tuer(h.g[f'tt{k}'], h.g['rot'], 15)
    B = lambda g: g.buffer(17, join_style=2); x0, y0, x1, y1 = HOF.bounds; X0, Y0, X1, Y1 = B(GAL).bounds
    h.dach = [(bx(330, 984, 576, 1052), 'v'), (B(O4), 'h'), (B(O3), 'h'), (bx(622, 758, 712, 978), 'v'), (bx(276, 752, 630, 990), 'h'), (B(unary_union([SW1, SW2])), 'v'), (B(W3), 'h'), (B(W2), 'h'), (B(W1), 'v'), (B(NW), 'h'), (B(NO), 'v'), (B(O1), 'h'), (B(O2), 'h'),
              (box(X0, y0, x0-3, y1), 'v'), (box(x1+3, y0, X1, y1), 'v'), (box(X0, Y0, X1, y0-3), 'h'), (box(X0, y1+3, X1, Y1), 'h')]+[(okt(x, Y(y), 58), 'k') for _, x, y, _ in HAUS]
    def unten(s, aus):
        umfeld(s, aus); m = B(GARTEN); s.fill(affinity.translate(m, 0, 20).union(m), hx('#8d816c')); s.fill(m, hx('#b9ad95')); s.line(m, INK, 1.2); s.zinnen(m); s.clip(GARTEN); gartenhof(s, GARTEN); s.off(); s.line(GARTEN, INK, 1.2); s.clip(HOF); innenhof(s, HOF); s.fill(HOF, INK, .16); [s.line(HOF, INK, k, .07) for k in (12, 26, 42)]; s.off()
    h.umfeld = unten; h.p.spaeter.append(lambda s: [(s.seg(x, Y(y), x, Y(y)-24, INK, 1.3), s.fill(Polygon([(x, Y(y)-24), (x+15, Y(y)-19), (x, Y(y)-14)]), hx(k)), s.line(Polygon([(x, Y(y)-24), (x+15, Y(y)-19), (x, Y(y)-14)]), INK, .7)) for _, x, y, k in HAUS]); return h, 'innen_akademie_3', 3
def siegelgeschoss():
    """Sealed level below the seal chamber: a vault held by seven chains, six closed cells about it (the seventh is missing on purpose), and the root of the Nexus. The only way in comes down from the plate in the seal of the chamber above."""
    h = Haus(16, True); p = h.p; r = h.r; M = cen(HOF); K = hx('#6f675a'); pol = lambda a, d: (M[0]+d*math.cos(a), M[1]+d*math.sin(a)); W = [-math.pi/2+(k+.5)*math.tau/7 for k in range(7)]
    fackel = lambda s, x, y: (s.glow(x, y, 24, (.55, .8, .95), .45), s.disc(x, y, 2.2, (.8, .95, 1)), s.circ(x, y, 2.2, INK, .5))
    def kern(s, g):
        s.fill(kreis(*M, 70), hx('#5b5563')); s.circ(*M, 70, INK, 1.2); s.glow(*M, 78, (.55, .35, .8), .45); s.kreis(*M, 62, '#c9a04a', 7); s.circ(*M, 24, hx('#c9a04a'), 2.4); s.disc(*M, 21, hx('#1c1822')); s.circ(*M, 21, INK, 1); [s.circ(*M, k, hx('#8a6fc0'), .8, .8) for k in (6, 11, 16)]
        for a in W:                                                            # chains from the walls to the seal
            for d in np.arange(27, 96, 5.4): x, y = pol(a, d); t = affinity.rotate(affinity.scale(Point(x, y).buffer(1), 3.3, 1.7), math.degrees(a)+(0 if int(d/5.4) % 2 else 35), origin=(x, y)); s.line(t, INK, 2.2); s.line(t, hx('#b9b2a2'), 1.1)
            x, y = pol(a, 97); s.saeule(x, y, 6)
    r('kern', okt(*M, 108), 'dunkel', 'ARK-108', kern)
    r('ring', kreis(*M, 178).difference(kreis(*M, 137)), 'dunkel', None, lambda s, g: [fackel(s, *pol(a+math.pi/7, 170)) for a in W])
    for k, a in enumerate(W):
        c = pol(a, 224); g = rr(*c, 58, 50, math.degrees(a)); nm = f'z{k}'
        def zelle(s, g, k=k, c=c, a=a):
            if k in (1, 4): s.sarg(c[0], c[1], math.degrees(a)+90)
            elif k in (0, 5): s.kreis(*c, 15, '#8a6fc0', 5)
            elif k == 2: [s.truhe(c[0]-9+j*18, c[1]) for j in (0, 1)]
            elif k == 3: s.kristall(*c, 9, '#b79af0')
            else: [s.seg(c[0]+j*9-18, c[1]-20, c[0]+j*9-18, c[1]+20, K, 1.6) for j in range(5)]; s.disc(*c, 5, hx('#1c1822'))
        if k != 3: r(nm, g, 'dunkel', None, zelle); h.t((nm, 'ring'), w=15)
    a0, a1 = KLAPPE[1]-math.radians(7), math.radians(200); bo = lambda r0, r1, a, b: Polygon([(M[0]+z*math.cos(t), M[1]+z*math.sin(t)) for z, A in ((r1, np.linspace(a, b, 40)), (r0, np.linspace(b, a, 40))) for t in A])
    def treppe(s, g):                                                          # winds down inside the wall between vault and walk
        n = 26
        for k in range(n): u, v = a0+(a1-math.radians(13)-a0)*k/n, a0+(a1-math.radians(13)-a0)*(k+1)/n; s.fill(bo(114, 132, u, v), INK, .5*(1-k/n)**1.3); s.seg(*pol(v, 114), *pol(v, 132), INK, .8, .85)
    r('st', bo(116, 130, a0, a1), 'dunkel', None, treppe); p.D.append((*pol(a1-math.radians(6), 133.5), math.degrees(a1)-96, 13, False))
    def darueber(s):                                                           # overhead: where the flight leaves the chamber above
        x, y = pol(KLAPPE[1], KLAPPE[0]); hell = hx('#efe3c0'); w = KLAPPE[1]; n = (-math.sin(w), math.cos(w))
        for z in (-6.4, 6.4):
            for d in np.arange(60, 112, 7): A, B = pol(w, d), pol(w, d+4); [s.seg(A[0]+n[0]*z, A[1]+n[1]*z, B[0]+n[0]*z, B[1]+n[1]*z, k, b) for k, b in ((INK, 2.6), (hell, 1.3))]
        for t in np.arange(0, 6.2, math.tau/10): L = LineString([(x+9.6*math.cos(t+u), y+9.6*math.sin(t+u)) for u in np.linspace(0, .38, 5)]); s.line(L, INK, 2.6); s.line(L, hell, 1.3)
    p.spaeter.append(darueber)
    r('wurzel', kreis(R0[0], R0[1]-22, 74), 'metall', None, lambda s, g: (s.glow(R0[0], R0[1]-22, 70, (.45, .85, .95), .4), rohre(s, (R0[0], R0[1]-22), 18, 72, 7), s.kristall(R0[0], R0[1]-22, 13), s.circ(R0[0], R0[1]-22, 20, G_, 3)))
    a = LineString([(R0[0], R0[1]-22), pol(-math.pi/2, 150)]).buffer(10, cap_style=2).difference(h.g['wurzel'].buffer(12)).difference(kreis(*M, 190)); a = max(getattr(a, 'geoms', [a]), key=lambda k: k.area); r('gang', a, 'dunkel'); h.t(('gang', 'wurzel'), ('gang', 'ring'), w=16)
    p.D.append((M[0], M[1]+122, 0, 30, False))
    def siegel(s):                                                             # the seal on the only door
        x, y = M[0], M[1]+122; s.disc(x+1, y+2, 13, INK, .4); s.disc(x, y, 13, hx('#8f3a34')); s.circ(x, y, 13, INK, 1); s.circ(x, y, 9.4, hx('#d9a08a'), .9); s.stern(x, y, 7, hx('#e8c9a0'))
    p.spaeter.append(siegel); return h, 'innen_akademie_k2', -2
G_ = hx('#b98a4a')
def fertig(h, n, f, OUT):
    d = getattr(h, 'dach', None); t = getattr(h, 'tordach', None); h.p.titel = (450, 360); h.p.basis = erdgeschoss()[0].p.umriss(); h.p.bau(d if d is not None else t, umfeld=None if h.p.tief else getattr(h, 'umfeld', umfeld)); h.p.ende(n+'.webp'); raeume(h.p, 'ARK-010', f, n, OUT)
    if f == -1: OUT['maps']['ARK-010']['rooms']['ARK-109'][0].update(x=round(cen(HOF)[0]), y=round(cen(HOF)[1]-96), w=[200, 24])          # its name stands above the gate, clear of the chamber
def raeume(p, m, f, n, OUT):
    R = OUT['maps'].setdefault(m, {'floors': {}, 'rooms': {}}); R['floors'][f] = n+'.webp'
    for g, b, i in p.R+p.Z:
        if i: c = g.centroid if g.contains(g.centroid) else g.representative_point(); R['rooms'].setdefault(i, []).append({'f': f, 'x': round(c.x), 'y': round(c.y), 'p': [[round(a), round(b)] for a, b in g.simplify(1.5).exterior.coords[:-1]]})
if __name__ == '__main__':
    import sys
    OUT = {'maps': {}}
    for k in sys.argv[1:] or ['siegelgeschoss', 'keller', 'erdgeschoss', 'obergeschoss', 'dachgeschoss', 'sternkuppel']: fertig(*globals()[k](), OUT)
    print(len(OUT['maps']['ARK-010']['rooms']))
