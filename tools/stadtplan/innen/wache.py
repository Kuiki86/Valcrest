"""Barracks of the Silver Lance and the courthouse. Both follow the buildings drawn on the city map and the rooms of the story."""
from stil import *
from akademie import raeume, banner, stern
Plan = Stich; cen = lambda g: ((g.bounds[0]+g.bounds[2])/2, (g.bounds[1]+g.bounds[3])/2)
EISEN, SILBER, HOLZ = hx('#5d6266'), hx('#c3c9cb'), hx('#a27d52')
def kreis(x, y, r): return Point(x, y).buffer(r, 24)
def reihe(a, b, n): return [a+(b-a)*k/max(1, n-1) for k in range(n)]
# ---- furniture of a garrison ----
def staender(s, x, y, w, rot=0):
    """Rack with spears and swords, seen from above."""
    s.obj(rr(x, y, w, 7, rot), HOLZ, .9, 2); a = math.radians(rot); u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
    for i, d in enumerate(np.arange(-w/2+5, w/2-3, 7)):
        X, Y = x+u[0]*d, y+u[1]*d; L = 13 if i % 3 else 17; s.seg(X-v[0]*3, Y-v[1]*3, X+v[0]*L, Y+v[1]*L, INK, 2.2); s.seg(X-v[0]*3, Y-v[1]*3, X+v[0]*L, Y+v[1]*L, SILBER if i % 3 else hx('#b08a5c'), 1.1)
        t = (X+v[0]*L, Y+v[1]*L); s.fill(Polygon([(t[0]-u[0]*2.2, t[1]-u[1]*2.2), (t[0]+u[0]*2.2, t[1]+u[1]*2.2), (t[0]+v[0]*5, t[1]+v[1]*5)]), SILBER)
def schild(s, x, y, r=7, col='#5f7690'): g = Polygon([(x-r, y-r), (x+r, y-r), (x+r, y+r*.2), (x, y+r*1.25), (x-r, y+r*.2)]); s.obj(g, hx(col), .9, 1.4); s.seg(x, y-r, x, y+r*1.2, SILBER, 1.6); s.line(g.buffer(-1.6), SILBER, .7)
def puppe(s, x, y): s.disc(x+3, y+4, 8, INK, .25); s.seg(x-11, y, x+11, y, INK, 3.6); s.seg(x-11, y, x+11, y, HOLZ, 2.2); s.disc(x, y, 7.4, hx('#cbb072')); s.circ(x, y, 7.4, INK, 1); s.disc(x, y, 3.4, hx('#dcc68c')); s.circ(x, y, 3.4, INK, .7); [s.seg(x+7*math.cos(a), y+7*math.sin(a), x+10*math.cos(a), y+10*math.sin(a), hx('#b0924f'), .8) for a in np.arange(0, 6.2, .5)]
def scheibe(s, x, y): s.disc(x+2, y+3, 11, INK, .25); [s.disc(x, y, r, hx(k)) for r, k in ((11, '#e2d3a4'), (8, '#9a5145'), (5, '#e2d3a4'), (2.2, '#9a5145'))]; [s.circ(x, y, r, INK, .7) for r in (11, 8, 5)]
def trog(s, x, y, w, rot=0): s.obj(rr(x, y, w, 15, rot), hx('#b9ad95'), 1); g = rr(x, y, w-6, 9, rot); s.fill(g, hx('#8fa9a2')); s.line(g, INK, .7); s.seg(x-w*.3, y-1, x+w*.2, y+1, (1, 1, 1), .7, .5)
def kohle(s, x, y, r=9): s.glow(x, y, r*3.2, (1, .55, .15), .6); s.disc(x+2, y+2.6, r, INK, .3); s.disc(x, y, r, EISEN); s.circ(x, y, r, INK, 1); s.disc(x, y, r*.7, hx('#3a2a22')); [s.disc(x+r*.42*math.cos(a), y+r*.42*math.sin(a), r*.2, (1, .62, .2)) for a in np.arange(0, 6.2, 1.05)]
def gitter(s, x, y, w, rot=0):
    a = math.radians(rot); u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a)); s.line(rr(x, y, w, 1.4, rot), INK, 1.6)
    for d in np.arange(-w/2+2, w/2, 4.4): X, Y = x+u[0]*d, y+u[1]*d; s.disc(X, Y, 1.5, EISEN); s.circ(X, Y, 1.5, INK, .6)
def stroh(s, x, y, w=26, h=14):
    for _ in range(int(w*h/6)): X, Y, a = x+s.q.uniform(-w/2, w/2), y+s.q.uniform(-h/2, h/2), s.q.uniform(0, 3.1); s.seg(X-3*math.cos(a), Y-3*math.sin(a), X+3*math.cos(a), Y+3*math.sin(a), hx(s.q.choice(['#d8bd74', '#c2a45c', '#e2cd90'])), .9)
def pritsche(s, x, y, rot=0): s.obj(rr(x, y, 15, 34, rot), HOLZ, .8); a = math.radians(rot); g = rr(x, y, 12, 28, rot); s.fill(g, hx('#b8ad92')); s.line(g, INK, .5)
def amboss(s, x, y): s.disc(x+1.5, y+2, 9, INK, .25); s.disc(x, y, 8, hx('#8a6a48')); s.circ(x, y, 8, INK, .8); g = Polygon([(x-10, y-2), (x+5, y-3.6), (x+11, y), (x+5, y+3.6), (x-10, y+2)]); s.obj(g, EISEN, .9, 1)
def tafel(s, x, y, w, rot=0): s.obj(rr(x, y, w, 6, rot), hx('#7b5a39'), .9, 1.4); a = math.radians(rot); [s.fill(rr(x+d*math.cos(a), y+d*math.sin(a), 5, 3.4, rot+s.q.uniform(-14, 14)), hx('#efe5c8')) for d in np.arange(-w/2+6, w/2-4, 8)]
def betten(s, g, cols, zwei=True, dy=40):
    """Beds along both long walls, a chest at the foot of each."""
    x0, y0, x1, y1 = g.bounds; n = int((y1-y0-26)//dy)
    for k in range(n):
        y = y0+30+k*dy
        for x, r, t in ((x0+18, 90, x0+41), (x1-18, -90, x1-41))[:2 if zwei else 1]: s.bett(x, y, -r, cols[k % len(cols)]); s.truhe(t, y, 90)
def bank(s, x, y, w, rot=0, col='#cbbfa4'): s.obj(rr(x, y, w, 9, rot), hx(col), .8, 1.6); s.line(rr(x, y, w-4, 5, rot), INK, .4, .5)
# ==================================================================== Kaserne der Silbernen Lanze
K0 = dict(kue=box(176, 214, 330, 356), saal=box(346, 214, 654, 356), waf=box(670, 214, 824, 356), gang=box(176, 372, 824, 414), hof=box(346, 430, 654, 890))
TU = [(120, 214), (880, 214)]; HOFF = K0['hof']
def kasernenhof(s, g):
    x0, y0, x1, y1 = g.bounds; f = box(x0+34, y0+122, x1-34, y1-116); s.boden(f, 'erde'); s.line(f, INK, 1); s.line(f.buffer(-4, join_style=2), INK, .5, .5); m = cen(f)      # drill ground
    s.circ(*m, 52, INK, .9, .55); s.seg(m[0]-52, m[1], m[0]+52, m[1], INK, .8, .45); [puppe(s, x, y) for x in (f.bounds[0]+26, f.bounds[2]-26) for y in reihe(f.bounds[1]+34, f.bounds[3]-34, 3)]
    [trog(s, x, y0+30, 74) for x in (x0+62, x1-62)]; s.brunnen(500, y0+58, 24); [scheibe(s, x, y0+86) for x in (x0+38, x0+70)]; staender(s, x1-54, y0+84, 62)
    [staender(s, x, y1-62, 56) for x in (x0+58, x1-58)]; s.fass(x0+20, y1-20); s.fass(x0+40, y1-17); [banner(s, x, y1-22, '#5f7690', 17, 34) for x in ()]
def berg(s, aus): umgebung(s, aus, [([(500, 1010), (498, 1080), (512, 1160), (500, 1296)], 78), ([(846, 612), (930, 628), (1030, 606)], 40)], (0, 1), [(60, 480, 110), (930, 900, 110), (300, 1130, 80), (720, 1120, 80), (500, 110, 100)], 88, (14, 18), seed=47)
def kaserne(OUT):
    fertig = lambda p, f, d: (p.ende(d+'.webp'), raeume(p, 'KRH-004', f, d, OUT)); grund = {}
    tuerme = lambda p: [p.raum(kreis(x, y, 40), 'stein', None, lambda s, g: s.wendel(*cen(g), 27)) for x, y in TU]
    def nord(p, F): return [p.raum(K0[k], b, i, f) for k, b, i, f in F]
    # ---- ground floor ----
    p = Plan(seed=41)
    kue, saal, waf, gang = nord(p, (
        ('kue', 'stein', None, lambda s, g: (s.kamin(253, 224), s.tisch(253, 290, 92, 20, 0, False), s.regal(186, 292, 88, 90), [s.fass(198+k*20, 340, 8) for k in range(4)], s.tisch(302, 338, 40, 12, 0, False))),
        ('saal', 'holz', None, lambda s, g: ([s.tisch(x, 292, 84, 14, 90) for x in (392, 440, 560, 608)], s.teppich(500, 292, 30, 118, '#5f7690'), s.kamin(500, 224), [schild(s, x, 229) for x in (380, 416, 584, 620)])),
        ('waf', 'stein', 'KRH-007', lambda s, g: ([staender(s, x, 228, 62) for x in (712, 784)], [staender(s, x, 286, 56) for x in (712, 784)], [schild(s, x, 338, 7, k) for x, k in zip(reihe(690, 806, 6), ('#5f7690', '#8a5048', '#5f7690', '#7d8a86', '#5f7690', '#8a5048'))])),
        ('gang', 'stein', None, lambda s, g: [s.lampe(x, 380) for x in range(220, 800, 80)])))
    hof = p.raum(K0['hof'], 'stein', None, kasernenhof); p.zone(K0['hof'], 'KRH-005')
    schreib = p.raum((190, 430, 330, 530), 'holz', None, lambda s, g: (s.tisch(260, 476, 60, 18), s.regal(260, 438, 110), s.kamin(199, 490, 90)))
    def zelle(s, g): x, y = cen(g); pritsche(s, g.bounds[0]+12, y); stroh(s, x+8, y+10); s.disc(g.bounds[2]-9, y-13, 2.8, hx('#8fa9a2')); s.circ(g.bounds[2]-9, y-13, 2.8, INK, .7); s.fill(Polygon([(g.bounds[0], y-4), (g.bounds[0], y+4), (x+16, y+15), (x+16, y-3)]), (1, .97, .8), .35)
    flur = p.raum((280, 546, 330, 734), 'stein', None, lambda s, g: (s.lampe(324, 640), s.tisch(316, 584, 18, 11, 90, False)))
    zl = [p.raum((190, 546+k*64, 266, 606+k*64), 'dunkel', None, zelle) for k in range(3)]; p.zone(box(190, 546, 330, 734), 'KRH-009')
    wache = p.raum((190, 750, 330, 890), 'holz', 'KRH-010', lambda s, g: (kohle(s, 222, 846), s.tisch(262, 804, 62, 22), tafel(s, 252, 759, 74), bank(s, 200, 798, 60, 90, '#a27d52'), s.truhe(312, 768, 90), [s.fill(rr(212+k*15, 877, 11, 9), hx(c)) or s.line(rr(212+k*15, 877, 11, 9), INK, .7) for k, c in enumerate(('#5f7690', '#6d6a60', '#5f7690', '#7a6250', '#5f7690'))]))
    ruest = p.raum((670, 430, 810, 560), 'stein', None, lambda s, g: (s.kamin(799, 494, 90), amboss(s, 752, 494), trog(s, 704, 446, 40), s.tisch(738, 544, 74, 13, 0, False), staender(s, 696, 494, 40, -90)))
    pas = p.raum((670, 576, 810, 642), 'stein', None, lambda s, g: (staender(s, 712, 585, 50), staender(s, 776, 585, 40), s.lampe(740, 636)))
    kasse_v = p.raum((670, 658, 810, 734), 'holz', None, lambda s, g: (bank(s, 740, 667, 96, 0, '#a27d52'), s.tisch(740, 708, 88, 12, 0, False)))
    def zahl(s, g):
        s.tisch(728, 812, 62, 26); s.regal(740, 758, 116); [s.truhe(x, 874, 0, True) for x in (688, 714)]; s.truhe(794, 862, 90); s.truhe(794, 836, 90); [s.disc(708+k*7+j*2, 806+j*6, 1.6, hx('#d8b45a')) or s.circ(708+k*7+j*2, 806+j*6, 1.6, INK, .4) for k in range(4) for j in range(3)]
    zk = p.raum((670, 750, 810, 890), 'holz', 'KRH-012', zahl)
    tor = p.raum((460, 906, 540, 984), 'stein', None, lambda s, g: [s.lampe(x, 945) for x in (468, 532)]); tt = [p.raum((x, 912, x+58, 978), 'stein', None, lambda s, g: s.wendel(*cen(g), 22)) for x in (386, 556)]
    ts = tuerme(p)
    for a, b, w in ((kue, saal, 20), (kue, gang, 18), (saal, gang, 34), (waf, gang, 20), (schreib, gang, 18), (ruest, gang, 18), (hof, schreib, 0), (flur, hof, 16), (wache, flur, 16), (wache, hof, 18), (ruest, hof, 22), (pas, hof, 30), (kasse_v, hof, 18), (zk, kasse_v, 18), (hof, tor, 46), (tor, tt[0], 15), (tor, tt[1], 15), (gang, hof, 40)): w and p.tuer(a, b, w)
    [p.tuer(k, flur, 13) for k in zl]; p.aussen(500, 992, 0, 50); p.aussen(820, 609, 90, 28); p.tuer(ts[0], kue, 15); p.tuer(ts[1], waf, 15)
    p.spaeter.append(lambda s: [gitter(s, 273, 576+k*64, 16, 90) for k in range(3)]); p.spaeter.append(lambda s: [banner(s, x, 1008, '#5f7690', 19, 42) for x in (446, 554)]); p.titel = (500, 400); basis = p.umriss(); p.bau(umfeld=berg); fertig(p, 0, 'innen_kaserne_0')
    # ---- upper floor: the quarters ----
    p = Plan(seed=42); BL = ['#5f7690', '#7d8a86', '#5f7690', '#8a5048']
    def flicken(s, g): betten(s, g, BL); x, y = cen(g); s.runde(x, y-60, 10, 4); s.runde(x, y+70, 10, 4); s.kamin(x, g.bounds[3]-9, 180)
    karte = p.raum(K0['kue'], 'holz', None, lambda s, g: (s.tisch(253, 288, 88, 44, 0, False), s.fill(rr(253, 288, 76, 34), hx('#e8dcb8')), s.line(rr(253, 288, 76, 34), INK, .7), s.line(LineString(smooth([(222, 280), (240, 294), (262, 282), (286, 296)], 5)), hx('#6b8a94'), 1.6), s.line(Polygon(smooth([(236, 278), (262, 274), (276, 290), (256, 302), (234, 296), (236, 278)], 4)), hx('#8a5048'), .9), s.regal(253, 222, 120), tafel(s, 253, 349, 70)))
    haupt = p.raum(K0['saal'], 'holz', None, lambda s, g: (s.teppich(500, 292, 150, 74, '#5f7690'), s.tisch(500, 286, 90, 26), s.kamin(500, 224), s.regal(392, 222, 76), s.regal(608, 222, 76), schild(s, 452, 229), schild(s, 548, 229), [s.statue(x, 332) for x in (366, 634)], s.runde(400, 296, 13, 5), s.runde(600, 296, 13, 5)))
    kammer = p.raum(K0['waf'], 'holz', None, lambda s, g: (s.bett(700, 244, 0, '#5f7690'), s.regal(776, 222, 80), s.tisch(780, 300, 50, 16), s.teppich(740, 300, 40, 26), s.truhe(692, 340), s.kamin(815, 268, 90)))
    gang = p.raum(K0['gang'], 'stein', None, lambda s, g: ([s.lampe(x, 380) for x in range(220, 800, 80)], [schild(s, x, 384, 6) for x in (260, 420, 580, 740)]))
    qw = p.raum((190, 430, 330, 890), 'holz', 'KRH-011', flicken); qo = p.raum((670, 430, 810, 890), 'holz', 'KRH-011', flicken)
    ho = p.raum((346, 430, 654, 846), 'stein', None, lambda s, g: (kasernenhof(s, K0['hof']), s.fill(g, INK, .3), [s.line(g, INK, k, .07) for k in (14, 28, 42)]))
    wehr = p.raum((346, 862, 654, 890), 'stein', None, lambda s, g: [s.fass(x, 882, 5) for x in (362, 374, 640)]); wt = [p.raum((x, 912, x+58, 978), 'stein', None, lambda s, g: s.wendel(*cen(g), 22)) for x in (386, 556)]
    def winde(s, g): s.obj(rr(500, 940, 50, 12), HOLZ, 1); [s.disc(x, 940, 9, hx('#8a6a48')) or s.circ(x, 940, 9, INK, 1) or [s.seg(x, 940, x+13*math.cos(a), 940+13*math.sin(a), INK, 1.4) for a in np.arange(.3, 6.3, 1.57)] for x in (482, 518)]; gitter(s, 500, 968, 56)
    win = p.raum((460, 906, 540, 984), 'stein', None, winde); ts = tuerme(p)
    for a, b, w in ((karte, haupt, 18), (karte, gang, 18), (haupt, gang, 30), (kammer, haupt, 16), (kammer, gang, 16), (qw, gang, 20), (qo, gang, 20), (qw, wehr, 15), (qo, wehr, 15), (wehr, win, 20), (win, wt[0], 14), (win, wt[1], 14)): p.tuer(a, b, w)
    p.tuer(ts[0], karte, 15); p.tuer(ts[1], kammer, 15); p.titel = (500, 400); p.basis = basis; p.bau(umfeld=berg); fertig(p, 1, 'innen_kaserne_1')
    # ---- cellars ----
    p = Plan(tief=True, seed=43)
    vor = p.raum(K0['kue'], 'erde', None, lambda s, g: ([s.fass(194+k*18, y, 8.2) for k in range(7) for y in (230, 250)], [s.regal(262, y, 120, 0, 11) for y in (292, 324)]))
    lager = p.raum(K0['saal'], 'dunkel', None, lambda s, g: ([s.truhe(x, y) for x in (370, 396, 422) for y in (232, 250, 268)], [s.regal(x, 290, 100, 90, 12) for x in (470, 530)], [s.fass(x, y, 9) for x in (586, 608, 630) for y in (234, 256)], s.tisch(604, 316, 62, 16, 0, False)))
    eis = p.raum(K0['waf'], 'dunkel', None, lambda s, g: (staender(s, 712, 228, 56), staender(s, 784, 228, 56), [schild(s, x, y, 7, '#7d8a86') for x in reihe(692, 804, 5) for y in (296, 326)]))
    gang = p.raum(K0['gang'], 'dunkel', None, lambda s, g: [s.lampe(x, 380) for x in range(220, 800, 80)]); ts = tuerme(p)
    for a, b, w in ((vor, gang, 18), (lager, gang, 24), (eis, gang, 18)): p.tuer(a, b, w)
    p.tuer(ts[0], vor, 15); p.tuer(ts[1], eis, 15)
    # a walled-up arch; the old passage behind it is a secret and stays off the plan
    def mauer(s): s.fill(rr(596, 430, 24, 13), hx('#a69a82')); s.line(rr(596, 430, 24, 13), INK, .9); [s.seg(584, 426+k*4, 608, 426+k*4, INK, .6, .8) for k in range(3)]; [s.seg(588+k*6+(j % 2)*3, 424+j*4, 588+k*6+(j % 2)*3, 428+j*4, INK, .6, .8) for k in range(4) for j in range(3)]
    p.spaeter.append(mauer); p.titel = (500, 400); p.bau(); fertig(p, -1, 'innen_kaserne_k1')
# ==================================================================== Gerichtsgebaeude
SAAL = box(310, 250, 690, 690); LEER = box(366, 262, 634, 636)
def recht(s, x, y, r=15):
    """Inlaid scales."""
    c = hx('#a3701b'); s.circ(x, y, r*1.6, c, 1.6); s.circ(x, y, r*1.42, c, .7); s.seg(x, y-r, x, y+r*.9, c, 2); s.seg(x-r, y-r*.62, x+r, y-r*.62, c, 1.8); s.seg(x-r*.5, y+r*.9, x+r*.5, y+r*.9, c, 2)
    for z in (-1, 1): X = x+z*r; s.seg(X, y-r*.62, X-r*.38, y+r*.1, c, .8); s.seg(X, y-r*.62, X+r*.38, y+r*.1, c, .8); s.c.arc(X, y+r*.1, r*.38, 0, math.pi); s.c.close_path(); s.rgb(c); s.c.fill()
def saal(s, g):
    d = box(396, 250, 604, 342); s.fill(affinity.translate(d, 0, 5), INK, .3); s.boden(d, 'holz'); s.line(d, INK, 1.1); [s.seg(396, 342+k*4, 604, 342+k*4, INK, .8, .7) for k in (1, 2)]      # raised bench of the judges
    s.obj(rr(500, 304, 150, 17), hx('#8f6a42'), 1.1, 3); s.line(rr(500, 304, 142, 10), INK, .5, .6); [s.obj(rr(x, 282, 17 if x != 500 else 24, 16), hx('#8a5048'), .9) for x in (446, 500, 554)]; [s.fill(rr(x, 304, 7, 5, 8), hx('#efe5c8')) or s.line(rr(x, 304, 7, 5, 8), INK, .4) for x in (442, 486, 514, 552)]
    [banner(s, x, 256, '#5f7690', 17, 38) for x in (418, 582)]; s.tisch(500, 370, 64, 13, 0, False); s.runde(500, 392, 3, 0)                        # clerk
    recht(s, 500, 446, 19); z = rr(596, 420, 42, 34); s.fill(z, hx('#c9ad7c')); s.line(z, INK, 1); s.line(rr(596, 420, 34, 26), INK, .7); s.seg(580, 407, 612, 407, INK, 2.4); s.obj(rr(596, 424, 12, 10), HOLZ, .7)      # witness, below the bench
    k = rr(404, 420, 42, 34); s.fill(k, hx('#bda277')); s.line(k, INK, 1); [gitter(s, 404, y, 40) for y in (404, 436)]; s.obj(rr(404, 421, 26, 8), HOLZ, .7)                                           # accused
    [s.tisch(x, 486, 74, 14, 0, False) or [s.obj(rr(x+o, 502, 10, 8), HOLZ, .6) for o in (-20, 0, 20)] for x in (418, 582)]; s.seg(326, 528, 478, 528, INK, 3); s.seg(522, 528, 674, 528, INK, 3); [s.disc(x, 528, 2.4, HOLZ) for x in (326, 402, 478, 522, 598, 674)]
    for y in range(552, 662, 19): [bank(s, x, y, 138, 0, '#a27d52') for x in (406, 594)]
    [s.saeule(x, y, 7) for x in (326, 674) for y in range(280, 680, 62)]
def stadt(s, aus): umgebung(s, aus, [([(500, 986), (500, 1100), (500, 1296)], 150)], (0,), [(100, 300, 170), (900, 300, 170), (110, 700, 170), (900, 720, 170), (240, 1040, 130), (770, 1040, 130), (500, 110, 160)], 46, (4, 5), seed=53)
def gericht(OUT):
    fertig = lambda p, f, d: (p.ende(d+'.webp'), raeume(p, 'KIR-006', f, d, OUT)); TM = [(242, 194), (758, 194)]
    tuerme = lambda p: [p.raum(rr(x, y, 80, 80), 'stein', None, lambda s, g: s.wendel(*cen(g), 28)) for x, y in TM]
    stufen = lambda s: [s.fill(rr(500, 972+k*8, 312+k*14, 8), shade(hx('#d0c3a2'), 1-.03*k)) or s.line(rr(500, 972+k*8, 312+k*14, 8), INK, .9, .8) for k in range(4)]
    p = Plan(seed=51); p.ZINNEN = False
    sa = p.raum(SAAL, 'marmor', 'KIR-008', saal)
    ri = p.raum((190, 250, 294, 390), 'holz', None, lambda s, g: (s.regal(200, 320, 110, 90), s.teppich(250, 322, 50, 44), s.tisch(250, 318, 44, 16, 90), s.kamin(242, 259)))
    sch = p.raum((190, 406, 294, 540), 'holz', None, lambda s, g: ([s.tisch(236, y, 52, 13) for y in (436, 474, 512)], s.regal(200, 474, 110, 90)))
    zeu = p.raum((190, 556, 294, 690), 'holz', None, lambda s, g: (bank(s, 199, 622, 96, 90, '#a27d52'), s.runde(246, 624, 13, 4), s.kamin(242, 681, 180)))
    arc = p.raum((706, 250, 810, 470), 'holz', None, lambda s, g: (s.regal(800, 360, 190, 90), [s.regal(746, y, 60) for y in (284, 318, 352, 386)], s.tisch(748, 436, 56, 14)))
    ver = p.raum((706, 486, 810, 690), 'stein', None, lambda s, g: ([(pritsche(s, 798, y), stroh(s, 776, y+8, 18, 12)) for y in (520, 588)], gitter(s, 756, 552, 128, 90), s.seg(757, 554, 810, 554, INK, 2.4), gitter(s, 783, 620, 52), s.tisch(728, 656, 26, 12, 0), s.lampe(714, 560)))
    vh = p.raum((310, 706, 690, 860), 'marmor', 'KIR-007', lambda s, g: ([s.saeule(x, y, 9) for x in (352, 426, 574, 648) for y in (744, 824)], [bank(s, x, 852, 74) for x in (386, 614)], [bank(s, x, 783, 88, 90) for x in (320, 680)], recht(s, 500, 784, 22), s.tisch(388, 717, 52, 11, 0, False)))
    reg = p.raum((190, 706, 294, 860), 'holz', None, lambda s, g: (s.regal(200, 784, 120, 90), s.tisch(262, 784, 100, 13, 90, False), s.regal(242, 714, 78), s.obj(rr(236, 784, 12, 12), HOLZ, .7)))
    wa = p.raum((706, 706, 810, 860), 'stein', None, lambda s, g: (staender(s, 768, 720, 62), kohle(s, 786, 830), s.tisch(744, 800, 44, 16), schild(s, 720, 848), s.truhe(746, 848)))
    por = p.raum((350, 876, 650, 950), 'marmor', None, lambda s, g: [s.saeule(x, 932, 11) for x in (372, 450, 550, 628)]); ts = tuerme(p)
    for a, b, w in ((sa, vh, 46), (ri, sa, 17), (sch, sa, 17), (sch, ri, 15), (zeu, sa, 17), (zeu, vh, 0), (arc, sa, 17), (ver, sa, 17), (ver, wa, 18), (reg, vh, 20), (wa, vh, 24), (vh, por, 46), (ts[0], ri, 16), (ts[1], arc, 16)): w and p.tuer(a, b, w)
    p.D.append((500, 959, 0, 262, True)); p.spaeter += [lambda s: gitter(s, 698, 783, 26, 90), stufen]; p.titel = (500, 360); basis = p.umriss(); p.bau(umfeld=stadt); fertig(p, 0, 'innen_gericht_0')
    # ---- upper floor: gallery round the courtroom, consultation rooms above the street ----
    p = Plan(seed=52); p.ZINNEN = False
    def empore(s, g):
        s.clip(LEER); saal(s, SAAL); s.fill(LEER, INK, .3); s.off(); [s.line(LEER, INK, k, .07) for k in (12, 24, 36)]; s.line(LEER, INK, 2.4); s.line(LEER, HOLZ, 1.1)
        [s.disc(x, y, 2.6, HOLZ) or s.circ(x, y, 2.6, INK, .6) for x, y in [LEER.exterior.interpolate(t, normalized=True).coords[0] for t in np.linspace(0, 1, 30, endpoint=False)]]
        [bank(s, x, y, 72, 90, '#a27d52') for x in (324, 344, 656, 676) for y in (330, 420, 510, 600)]; [bank(s, x, 676, 120, 0, '#a27d52') for x in (410, 590)]
    ga = p.raum(SAAL, 'holz', None, empore)
    def rat(s, g):
        x, y = cen(g); s.tisch(x, y+4, 62, 17); s.disc(x+17, y+3, 3.6, hx('#8fa9a2')); s.circ(x+17, y+3, 3.6, INK, .8); s.regal(x, g.bounds[1]+8, 90); s.kamin(g.bounds[0]+9 if x < 500 else g.bounds[2]-9, y, -90 if x < 500 else 90); s.teppich(x, g.bounds[3]-24, 60, 22, '#8a5048')
    be = [p.raum((310, 706, 426, 860), 'holz', 'KIR-009', rat), p.raum((574, 706, 690, 860), 'holz', 'KIR-009', rat)]
    fl = p.raum((442, 706, 558, 860), 'marmor', None, lambda s, g: (s.teppich(500, 784, 34, 136, '#5f7690'), [s.statue(x, 846) for x in (456, 544)], bank(s, 500, 851, 52)))
    bib = p.raum((190, 250, 294, 470), 'holz', None, lambda s, g: (s.regal(200, 360, 190, 90), [s.regal(252, y, 60) for y in (284, 318, 352)], s.tisch(248, 420, 56, 14)))
    rv = p.raum((190, 486, 294, 690), 'holz', None, lambda s, g: (s.teppich(244, 588, 62, 110, '#8a5048'), s.tisch(244, 588, 90, 24, 90), s.kamin(199, 588, 90), s.regal(242, 494, 76)))
    ro = p.raum((706, 250, 810, 470), 'holz', None, lambda s, g: (s.regal(758, 258, 80), s.tisch(758, 330, 50, 18), s.teppich(758, 400, 60, 50, '#5f7690'), s.runde(758, 400, 12, 4), s.kamin(801, 360, 90)))
    gd = p.raum((706, 486, 810, 690), 'holz', None, lambda s, g: ([s.regal(x, 588, 160, 90) for x in (740, 772, 800)], s.truhe(722, 676)))
    ecke = [p.raum((190, 706, 294, 860), 'holz', None, lambda s, g: ([s.tisch(242, y, 58, 14) for y in (748, 790, 832)], s.regal(200, 784, 120, 90))), p.raum((706, 706, 810, 860), 'holz', None, lambda s, g: ([s.regal(758, y, 78) for y in (720, 754, 788, 822)],))]; ts = tuerme(p)
    for a, b, w in ((ga, fl, 30), (be[0], fl, 16), (be[1], fl, 16), (bib, ga, 16), (rv, ga, 16), (ro, ga, 16), (gd, ga, 16), (ecke[0], rv, 16), (ecke[1], gd, 16), (ts[0], bib, 16), (ts[1], ro, 16)): p.tuer(a, b, w)
    p.titel = (500, 360); p.basis = basis; dach = [(box(330, 876, 670, 968), 'h')]; p.bau(dach, umfeld=stadt); stufen(p); fertig(p, 1, 'innen_gericht_1')
if __name__ == '__main__':
    OUT = {'maps': {}}; kaserne(OUT); gericht(OUT); [print(m, sorted(v['rooms'])) for m, v in OUT['maps'].items()]
