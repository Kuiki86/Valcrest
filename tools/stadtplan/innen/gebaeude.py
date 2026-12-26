from stil import *
from akademie import raeume, banner, stern
THRON = lambda y1: box(374, 210, 626, y1).union(affinity.scale(Point(500, 214).buffer(1, 32), 78, 46))
ERKER = [(136, 600), (864, 600)]
Plan = Stich
OUT = {'maps': {}}
def schlossberg(s, aus): umgebung(s, aus, [([(500, 1090), (504, 1160), (486, 1220), (510, 1296)], 66)], (0,), [(90, 700, 80), (930, 760, 90), (300, 1130, 60), (880, 330, 40), (300, 190, 40)], 84, (24, 30), seed=31)
def tempelhain(s, aus): umgebung(s, aus, [([(500, 1040), (500, 1140), (500, 1296)], 120)], (0,), [(140, 260, 130), (860, 260, 130), (90, 640, 130), (910, 700, 150), (230, 1010, 60), (780, 1010, 70), (500, 80, 160)], 96, (10, 16), seed=12)
def schlosshof(s, *a):
    """Castle yard: lawns, trees and the fountain."""
    h = box(278, 652, 584, 936); s.boden(h, 'stein'); w = unary_union([rr(431, 790, 306, 40), rr(431, 790, 40, 284), okt(431, 790, 62)]); b = h.buffer(-16, join_style=2).difference(w); s.boden(b, 'gras'); s.line(b, INK, .9); s.beet(b.buffer(-3), 150); s.brunnen(431, 790, 32); [s.baum(x, y, z) for x, y, z in ((312, 690, 15), (550, 690, 15), (312, 896, 16), (550, 896, 15), (366, 700, 11), (496, 892, 11), (318, 742, 10), (546, 846, 10))]; [s.statue(x, 790) for x in (300, 562)]
    k = rr(500, 690, 66, 80); s.boden(k, 'stein'); s.line(k, INK, .9); s.treppe(500, 688, 50, 60)          # down to the cellars
def fertig(p, m, f, datei): p.ende(datei+'.webp'); raeume(p, m, f, datei, OUT)
def kreis(x, y, r): return Point(x, y).buffer(r, 24)
cen = lambda g: ((g.bounds[0]+g.bounds[2])/2, (g.bounds[1]+g.bounds[3])/2)
def fenster(s, x, y, w, rot=0): s.fill(rr(x, y, w, 7, rot), hx('#cfe0dc')); s.line(rr(x, y, w, 7, rot), INK, 1); s.seg(*rr(x, y, w, 7, rot).centroid.coords[0], *rr(x, y, w, 7, rot).centroid.coords[0], INK, 1.6)
def bogen(s, x, y, r0, r1, a0, a1, col, w=.9): P = [math.radians(a0+(a1-a0)*k/28) for k in range(29)]; s.obj(Polygon([(x+r1*math.cos(a), y+r1*math.sin(a)) for a in P]+[(x+r0*math.cos(a), y+r0*math.sin(a)) for a in P[::-1]]), hx(col), w)
def pult(s, x, y, rot=0): a = math.radians(rot); s.obj(rr(x-9*math.sin(a), y+9*math.cos(a), 8, 7, rot), hx('#a9774a'), .6, 1); s.obj(rr(x, y, 24, 11, rot), hx('#8c5f38'), .9); s.fill(rr(x, y, 9, 6, rot+8), hx('#f3ead0'))
def stadtkarte(s, x, y, w, h): k = rr(x, y, w, h); s.obj(k, hx('#eadcb4'), .8, 1); s.line(LineString([(x+w*.06, y-h/2), (x+w*.14, y-h*.1), (x+w*.02, y+h*.2), (x+w*.1, y+h/2)]), hx('#6f9aa6'), 2.4); s.line(affinity.scale(Point(x-w*.05, y).buffer(1), w*.36, h*.36), INK, .9); [s.seg(x-w*.05, y, x-w*.05+w*.34*math.cos(a), y+h*.34*math.sin(a), INK, .5, .7) for a in (0.4, 1.7, 2.9, 4.1, 5.2)]
# ==================================================================== Schloss Valcrest
def palast():
    T4 = [(150, 250), (850, 250), (150, 1010), (850, 1010)]
    # Erdgeschoss
    p = Plan(seed=2)
    def th(s, g):
        s.teppich(500, 400, 44, 290); s.thron(500, 226)
        for y in range(290, 530, 46): [s.saeule(x, y, 7) for x in (405, 595)]
        for y in (300, 392, 484): [s.fill(rr(x, y+23, 9, 26), hx('#33558a')) or s.line(rr(x, y+23, 9, 26), INK, .7) for x in (384, 616)]
    thron = p.raum(THRON(548), 'marmor', 'KRH-003', th)
    ahnen = p.raum((642, 290, 826, 408), 'marmor', 'KRH-051', lambda s, g: ([s.statue(x, y) for x in (672, 712, 752, 792) for y in (308, 388)], s.teppich(734, 348, 164, 22, '#33558a')))
    winter = p.raum((642, 424, 826, 548), 'glas', 'KRH-023', lambda s, g: (s.brunnen(734, 486, 16), [s.pflanze(s.q.uniform(655, 815), y, s.q.uniform(8, 13)) for y in (440, 446, 452, 520, 528, 534) for _ in range(3)], [s.pflanze(x, 486, 10) for x in (660, 690, 778, 806)]))
    boten = p.raum((174, 290, 262, 408), 'holz', 'KRH-021', lambda s, g: (s.regal(218, 297, 74), s.tisch(218, 350, 50, 16, 0, True), s.truhe(192, 392), s.truhe(240, 392)))
    siegel = p.raum((278, 290, 358, 408), 'holz', 'KRH-020', lambda s, g: (s.regal(318, 297, 64), s.tisch(318, 345, 48, 18), s.kamin(318, 402, 180), [s.disc(302+k*11, 345, 3.4, hx('#a3303a')) for k in range(4)]))
    peti = p.raum((174, 424, 358, 548), 'stein', 'KRH-026', lambda s, g: (s.tisch(266, 446, 90, 16, 0, False), [s.baenke(266, 482+k*15, 130, 1) for k in range(4)], [s.saeule(x, 446, 6) for x in (194, 338)]))
    gal = p.raum((174, 564, 826, 636), 'marmor', 'KRH-027', lambda s, g: (s.teppich(500, 600, 620, 24), [s.saeule(x, y, 6) for x in range(200, 820, 60) for y in (576, 624)]))
    west = [p.raum((174, 652+i*98, 262, 734+i*98), 'holz', None, f) for i, f in enumerate((lambda s, g: (s.tisch(218, 694, 56, 20), s.kamin(218, 660)), lambda s, g: ([s.fass(192+k*18, 768, 7) for k in range(4)], s.tisch(218, 802, 60, 18, 0, False)), lambda s, g: ([s.bett(192+k*26, 876) for k in range(3)],)))]
    ost = [p.raum((738, 652+i*98, 826, 734+i*98), 'holz', None, f) for i, f in enumerate((lambda s, g: (s.regale(g, 2)), lambda s, g: (s.runde(782, 792, 15, 6),), lambda s, g: ([s.bett(756+k*26, 876) for k in range(3)],)))]
    kap = p.raum((600, 700, 722, 900), 'mosaik', 'KRH-022', lambda s, g: (s.altar(661, 722, w=44), s.teppich(661, 820, 16, 150), s.baenke(661, 770, 104, 8, 15, 14)))
    hof = p.raum(box(278, 652, 584, 936).union(box(584, 916, 722, 936)).union(box(584, 652, 722, 684)), 'stein', None, schlosshof)
    vor = p.raum((278, 952, 722, 1010), 'stein', None, lambda s, g: ([s.saeule(x, 981, 6) for x in (310, 350, 390, 610, 650, 690)],))
    tor = p.raum((456, 1026, 544, 1100), 'stein')
    ts = [p.raum(kreis(x, y, 54), 'stein', None, lambda s, g: s.wendel(*cen(g), 34)) for x, y in T4]; gt = [p.raum(kreis(x, 1070, 34), 'stein', None, lambda s, g: s.tisch(*cen(g), 24, 14)) for x in (402, 598)]
    tre = p.raum((374, 652-0, 374.1, 652.1), 'offen') if 0 else None
    for a, b in ((thron, gal), (ahnen, winter), (winter, gal), (boten, siegel), (boten, peti), (peti, gal), (peti, thron), (winter, thron), (gal, west[0]), (gal, ost[0]), (west[0], west[1]), (west[1], west[2]), (ost[0], ost[1]), (ost[1], ost[2]), (west[1], hof), (kap, ost[1]), (siegel, peti)): p.tuer(a, b)
    p.tuer(gal, hof, 40, .3); p.tuer(kap, hof, 24, None) if 0 else p.aussen(661, 908, 0, 26); p.tuer(hof, vor, 44, .35); p.tuer(vor, tor, 44); p.aussen(500, 1108, 0, 46)
    p.tuer(west[2], ts[2]); p.tuer(ost[2], ts[3]); p.tuer(boten, ts[0]); p.tuer(ahnen, ts[1]); p.tuer(tor, gt[0]); p.tuer(tor, gt[1]); [p.tuer(p.raum(kreis(x, y, 24), 'stein', None, lambda s, g: s.wendel(*cen(g), 17)), gal, 15) for x, y in ERKER]; [p.spaeter.append(lambda s, x=x: banner(s, x, 1118, '#33558a', 19, 40)) for x in (456, 544)]; global BURG; BURG = p.umriss(); p.bau(umfeld=schlossberg); fertig(p, 'KRH-002', 0, 'innen_schloss_0')
    # Keller
    p = Plan(tief=True, seed=3)
    gruft = p.raum((374, 210, 626, 470), 'dunkel', 'KRH-045', lambda s, g: ([s.sarg(x, y) for x in (404, 452, 548, 596) for y in (276, 340, 404)], s.sarg(500, 262), s.teppich(500, 380, 22, 160, '#33405e'), s.statue(476, 228), s.statue(524, 228), [s.glow(x, y, 26, (1, .75, .35), .45) for x in (428, 572) for y in (308, 372)]))
    keller = p.raum((174, 290, 358, 548), 'erde', 'KRH-053', lambda s, g: ([s.fass(192+k*18, y, 8.4) for k in range(9) for y in (308, 330)], [s.regal(266, y, 150, 0, 11) for y in (376, 412, 448)], [s.fass(196+k*28, 520, 12) for k in range(6)]))
    schatz = p.raum(okt(738, 424, 100), 'metall', 'KRH-040', lambda s, g: (s.gold(738, 424, 34), [s.truhe(738+66*math.cos(a), 424+66*math.sin(a), 0, True) for a in np.arange(.4, 6.6, math.tau/7)], s.obj(rr(738, 356, 26, 20), hx('#a3303a')), s.circ(738, 356, 7, hx('#4a4744'), 3.4)))
    gang = p.raum((174, 564, 826, 620), 'dunkel', None, lambda s, g: [s.glow(x, 572, 24, (1, .7, .3), .5) or s.disc(x, 570, 2.6, (1, .8, .35)) for x in range(220, 800, 80)])
    v1 = p.raum((278, 636, 440, 760), 'erde', None, lambda s, g: ([s.fass(296+k*20, 654, 8) for k in range(7)], s.regal(359, 744, 130), s.truhe(310, 700), s.truhe(350, 700)))
    v2 = p.raum((560, 636, 722, 760), 'erde', None, lambda s, g: (s.regal(641, 648, 130), s.regal(641, 700, 110), s.fass(590, 738, 10), s.fass(616, 738, 10)))
    st = p.raum((456, 636, 544, 720), 'dunkel', None, lambda s, g: s.treppe(500, 684, 50, 60)); wacht = p.raum((790, 636, 860, 720), 'dunkel', None, lambda s, g: s.runde(825, 678, 11, 4)); schl = p.raum((700, 536, 776, 550), 'dunkel')
    def dienst(s, g):
        for x in range(300, 722, 38): s.seg(x, 776, x+19, 818, INK, .7, .45); s.seg(x+19, 776, x, 818, INK, .7, .45); s.line(box(x-3, 776, x+1, 818), INK, .5, .4)      # low groined vault
        for x in (392, 606): f = rr(x, 802, 34, 17); s.obj(f, hx('#9a6a3c'), .9); [s.disc(x-10+k*10, 800+(k % 2)*4, 5.4, hx(c)) or s.circ(x-10+k*10, 800+(k % 2)*4, 5.4, INK, .5) for k, c in enumerate(('#efe6d0', '#dfe4e0', '#efe6d0'))]; [s.disc(x+z*13, 812, 2.4, INK, .8) for z in (-1, 1)]
        [s.glow(x, 782, 20, (1, .75, .35), .5) or s.disc(x, 780, 2.2, (1, .85, .4)) for x in (330, 460, 540, 680)]
    dg = p.raum((278, 776, 722, 818), 'dunkel', 'KRH-110', dienst)
    kue = p.raum((278, 834, 492, 936), 'kachel', None, lambda s, g: (s.kamin(330, 926, 180), s.kamin(384, 926, 180), s.tisch(372, 880, 110, 18, 0, False), [s.fass(470, 852+k*15, 6) for k in range(5)], s.regal(300, 880, 56, 90), [s.disc(334+k*19, 880, 4, hx(c)) or s.circ(334+k*19, 880, 4, INK, .5) for k, c in enumerate(('#b4763f', '#c9b98a', '#8a9a5a', '#b4763f', '#d8caa6'))]))
    wasch = p.raum((508, 834, 722, 936), 'kachel', None, lambda s, g: ([s.fass(540+k*30, 908, 11) or s.disc(540+k*30, 908, 7, hx('#a9c4c4')) for k in range(4)], [s.seg(530, y, 700, y, INK, .8) or [s.obj(rr(544+k*24, y+6, 15, 10), hx(c), .5, 1) for k, c in enumerate(('#efe6d0', '#dfe4e0', '#c8d3dc', '#efe6d0', '#e4d7c0', '#efe6d0', '#dfe4e0'))] for y in (852, 872)]))
    for a, b in ((gruft, gang), (keller, gang), (gang, v1), (gang, v2), (gang, st), (schl, gang), (schl, schatz), (v1, dg), (v2, dg), (dg, kue), (dg, wasch)): p.tuer(a, b, 20)
    for x in (244, 756): p.tuer(p.raum(kreis(x, 797, 20), 'stein', None, lambda s, g: s.wendel(*cen(g), 15)), dg, 14)
    p.tuer(gang, wacht, 16); p.bau(); fertig(p, 'KRH-002', -1, 'innen_schloss_k1')
    # Obergeschoss
    p = Plan(seed=4); hofd = box(278, 652, 722, 936); inn = p.raum(hofd, 'offen'); 
    fest = p.raum(THRON(548), 'holz', 'KRH-018', lambda s, g: (s.fill(affinity.scale(Point(500, 390).buffer(1), 88, 112), hx('#e3c794')), s.line(affinity.scale(Point(500, 390).buffer(1), 88, 112), hx('#8e3b3f'), 2.4), s.kreis(500, 390, 40, '#a3701b', 8), s.obj(rr(500, 232, 120, 26), hx('#8c5f38')), [s.runde(x, y, 9, 4) for x in (394, 606) for y in (290, 350, 430, 500)], [s.disc(462+k*15, 232, 4, hx('#33558a')) for k in range(6)]))
    bank = p.raum((642, 290, 826, 548), 'holz', 'KRH-017', lambda s, g: (s.tisch(690, 430, 176, 22, 90), s.tisch(778, 430, 176, 22, 90), s.tisch(734, 316, 100, 16), s.kamin(734, 541, 180)))
    gen = p.raum((174, 290, 358, 408), 'holz', 'KRH-036', lambda s, g: (s.regale(g, 1), s.tisch(230, 385, 70, 18), s.obj(rr(320, 384, 40, 26), hx('#efe3c4')), [s.seg(320, 378, 306+k*14, 392, INK, .8) for k in range(3)]))
    def neben(s, g):
        s.teppich(266, 494, 116, 62, '#33558a'); s.tisch(250, 466, 64, 20, 0, False, '#7a4a24'); s.obj(rr(250, 449, 14, 10), hx('#8e2f36'), .8, 1); s.fill(rr(238, 466, 14, 9, 8), hx('#f3ead0')); s.fill(rr(258, 467, 12, 9, -12), hx('#e8dcb8')); s.lampe(274, 463)
        s.regal(222, 433, 80); s.truhe(190, 532); [s.obj(rr(x, 506, 11, 11), hx('#8e3b3f'), .8, 1) for x in (240, 292)]; s.runde(266, 506, 8, 0); s.kamin(342, 433)
    sal = p.raum((174, 424, 358, 548), 'holz', 'KRH-108', neben)
    ark = p.raum((278, 652, 722, 688), 'stein', 'KRH-109', lambda s, g: ([s.statue(x, 664) for x in (300, 700)], [s.obj(rr(x, 676, 34, 7), hx('#a89c84'), .7, 1.2) for x in (372, 444, 556, 628)]))
    gal = p.raum((174, 564, 826, 636), 'marmor', None, lambda s, g: (s.teppich(500, 600, 620, 24), [s.statue(x, 578) for x in range(220, 800, 80)]))
    A = [p.raum((x, 652+i*98, x+88, 734+i*98), 'holz', None, (lambda x, i: lambda s, g: (s.bett(x+26, 676+i*98), s.bett(x+54, 676+i*98, 0, '#8e3b3f'), s.tisch(x+44, 718+i*98, 28, 10, 0, False), s.teppich(x+44, 704+i*98, 40, 12, '#86661a')))(x, i)) for x in (174, 738) for i in range(3)]
    ts = [p.raum(kreis(x, y, 54), 'stein', None, lambda s, g: s.wendel(*cen(g), 34)) for x, y in T4]
    for a, b in ((fest, gal), (bank, gal), (sal, gal), (gen, fest), (fest, bank), (fest, sal), (gal, ark), (gal, A[0]), (gal, A[3]), (A[0], A[1]), (A[1], A[2]), (A[3], A[4]), (A[4], A[5]), (gen, ts[0]), (bank, ts[1]), (A[2], ts[2]), (A[5], ts[3])): p.tuer(a, b)
    p.R = [q for q in p.R if q[1] != 'offen']; [p.tuer(p.raum(kreis(x, y, 24), 'stein', None, lambda s, g: s.wendel(*cen(g), 17)), gal, 15) for x, y in ERKER]; p.basis = BURG; p.bau([(kreis(402, 1070, 44), None), (kreis(598, 1070, 44), None), (box(446, 1006, 554, 1112), 'v'), (box(268, 944, 732, 1022), 'h')], umfeld=lambda s, a: (schlossberg(s, a), schlosshof(s))); p.dachflaeche([(box(588, 690, 720, 910), 'v')])
    for x in range(296, 584, 32): f = rr(x, 698, 21, 12); p.fill(f, hx('#dccfae')); p.fill(affinity.translate(f, 0, -3).intersection(f), INK, .28); p.line(f, INK, 1); p.saeule(x+16, 699, 5) if x < 560 else None      # open arches above the yard
    [fenster(p, 160, y, 26, 90) for y in (462, 512)]; fertig(p, 'KRH-002', 1, 'innen_schloss_1')
    # Kronturm
    p = Plan(seed=5); dach = [(kreis(402, 1070, 44), None), (kreis(598, 1070, 44), None), (box(446, 1006, 554, 1112), 'v'), (box(268, 944, 732, 1022), 'h'), (box(156, 640, 278, 944), 'v'), (box(724, 640, 844, 944), 'v'), (box(156, 562, 844, 652), 'h'), (box(588, 690, 720, 910), 'v')]
    apsis = THRON(372)
    harch = p.raum(apsis.intersection(box(0, 0, 532, 999)), 'holz', 'KRH-019', lambda s, g: ([s.regal(x, 222, 62) for x in (414, 490)], [s.regal(x, y, 58) for x in (412, 486) for y in (262, 300)], s.tisch(450, 346, 90, 16)))
    def siegelk(s, g):
        t = rr(587, 292, 44, 72); s.obj(t, hx('#a89f8c'), 1.4, 3); s.line(t.buffer(-4, join_style=2), INK, .6, .6)
        for y in (274, 310): s.disc(587, y, 10, hx('#7d7466')); s.circ(587, y, 10, INK, 1.1); s.circ(587, y, 6.4, hx('#d8b45a'), 1.6); s.circ(587, y, 3, INK, .6)      # two empty holders
        s.glow(587, 236, 34, (1, .78, .4), .5); s.lampe(587, 236); s.truhe(612, 354, 90)
    siegk = p.raum(apsis.intersection(box(548, 0, 999, 999)), 'dunkel', 'KRH-111', siegelk)
    def rat(s, g):
        x, y = 266, 434; s.teppich(x, y, 128, 170, '#33558a'); o = affinity.scale(Point(x, y).buffer(1, 40), 42, 66); [s.obj(rr(x+53*math.cos(a), y+77*math.sin(a), 9, 9, math.degrees(a)), hx('#8e3b3f'), .7, 1.2) for a in np.arange(math.pi/10, 6.28, math.pi/5)]; s.obj(o, hx('#8c5f38'), 1.3, 3); s.line(o.buffer(-4), INK, .5, .5); stadtkarte(s, x, y, 50, 66)
        for k, c in enumerate(('#7a3f42', '#33558a', '#86661a', '#4b7134', '#5b46a0')): banner(s, 194+k*36, 294, c, 15, 26); pult(s, 194+k*36, 328)      # five banners over five desks
        s.kamin(266, 540, 180); [s.regal(181, y, 40, 90) for y in (400, 450)]
    ratss = p.raum((174, 290, 358, 548), 'holz', 'KRH-107', rat)
    def anh(s, g):
        x, y = 734, 372; bogen(s, x, y, 66, 82, 180, 360, '#b9a98a'); bogen(s, x, y, 48, 60, 180, 360, '#a5957a')
        for k in range(7): a = math.radians(192+k*26); s.obj(rr(x+74*math.cos(a), y+74*math.sin(a), 10, 9, math.degrees(a)+90), hx('#8e3b3f'), .7, 1)
        bogen(s, x, y, 26, 40, 176, 364, '#8c5f38', 1.2); [s.fill(rr(x+33*math.cos(a), y+33*math.sin(a), 7, 5, math.degrees(a)), hx('#f3ead0')) for a in (3.6, 4.4, 5.2, 5.9)]
        s.circ(x, 446, 26, hx('#8e3b3f'), 2); s.circ(x, 446, 21, INK, .7, .7); pult(s, 800, 420, 90); s.baenke(x, 500, 150, 3, 14)
    anhs = p.raum((642, 290, 826, 548), 'marmor', 'KRH-106', anh)
    rarch = p.raum((374, 388, 626, 548), 'holz', 'KRH-104', lambda s, g: (s.regal(400, 468, 130, 90), s.regal(600, 468, 130, 90), s.teppich(500, 470, 130, 110), s.tisch(500, 470, 96, 44)))
    ts = [p.raum(kreis(x, y, 54), 'stein', None, lambda s, g: s.wendel(*cen(g), 34)) for x, y in T4]; 
    for a, b in ((harch, rarch), (harch, siegk), (ratss, rarch), (anhs, rarch), (ratss, ts[0]), (anhs, ts[1])): p.tuer(a, b)
    p.spaeter.append(lambda s: [fenster(s, x, y, 26, 90) for x in (160, 840) for y in (400, 460, 510)]); [p.raum(kreis(x, y, 24), 'stein', None, lambda s, g: s.wendel(*cen(g), 17)) for x, y in ERKER]; p.basis = BURG; p.bau(dach, umfeld=lambda s, a: (schlossberg(s, a), schlosshof(s))); fertig(p, 'KRH-002', 2, 'innen_schloss_2')
# ==================================================================== under the canal entrances in the Gosse
def rattenhallen():
    """Old cistern halls: damp stair, hall of arches, net chamber, the great hall and the court of judgement."""
    p = Plan(tief=True, seed=23)
    def licht(s, *P): [s.glow(x, y, 30, (1, .74, .34), .55) or s.disc(x, y, 2.6, (1, .85, .4)) or s.circ(x, y, 2.6, INK, .5) for x, y in P]
    def nass(s, x, y, w): s.fill(affinity.scale(Point(x, y).buffer(1), w, w*.42), hx('#7fa09c'), .45); s.line(affinity.scale(Point(x, y).buffer(1), w, w*.42), INK, .5, .5)
    def stufen(s, g):
        s.treppe(500, 1062, 74, 150)
        for y in range(1004, 1130, 24): [s.circ(x, y, 4.4, hx('#5a5650'), 2) for x in (456, 544)]      # iron rings to hold on to
        nass(s, 500, 1000, 22)
    tr = p.raum((446, 960, 554, 1140), 'dunkel', None, stufen)
    nische = lambda x, y: affinity.scale(Point(x, y).buffer(1, 24), 24, 26)
    N = [(300, 800), (300, 890), (700, 800), (700, 890)]
    def vor(s, g):
        b = rr(500, 845, 250, 96); s.boden(b, 'wasser'); s.fill(b, hx('#6f938a'), .5); s.line(b, INK, 1.2); [s.line(b.buffer(-k, join_style=2), INK, .5, .3) for k in (5, 11, 18)]
        for x in range(340, 680, 64):
            for y in (776, 914): s.saeule(x, y, 8)
            s.line(LineString([(x, 776), (x, 914)]), INK, 1.2, .5, [6, 5]); s.line(LineString([(x+4, 776), (x+4, 914)]), INK, .6, .4, [6, 5])      # arches carried across the basin
        f = rr(500, 845, 26, 100); s.obj(f, hx('#a98654'), .9); [s.seg(487, y, 513, y, INK, .5, .6) for y in range(800, 894, 7)]
        for x, y in N: s.obj(rr(x+(-8 if x < 500 else 8), y, 9, 24), hx('#8c5f38'), .8)
        licht(s, (330, 762), (670, 762), (330, 928), (670, 928))
    halle = p.raum(unary_union([box(306, 746, 694, 944)]+[nische(*n) for n in N]), 'dunkel', 'GOS-110', vor)
    def netz(s, g):
        stadtkarte(s, 240, 446, 84, 60); stadtkarte(s, 338, 446, 60, 60)
        for (a, b), (c_, d) in (((214, 436), (256, 458)), ((256, 458), (328, 434)), ((328, 434), (356, 464)), ((256, 458), (356, 464))): s.seg(a, b, c_, d, hx('#a3303a'), 1); s.disc(a, b, 2.2, hx('#a3303a')); s.disc(c_, d, 2.2, hx('#a3303a'))
        s.tisch(262, 548, 96, 34, 0); s.lampe(224, 546); [s.fill(rr(242+k*18, 548, 13, 10, k*9-8), hx('#f3ead0')) for k in range(4)]
        [s.regal(x, 674, 70, 0, 11) for x in (232, 316)]; s.regal(192, 612, 76, 90, 11)      # the ledgers have shelves of their own
        for k in range(6): y = 556+k*17; s.seg(352, y, 388, y, INK, .8); s.disc(352, y, 3.6, hx('#d8b45a')); s.circ(352, y, 3.6, INK, .7); s.obj(rr(390, y, 6, 9), hx('#7a4a24'), .6, .8)      # signal pulls
        licht(s, (190, 520), (330, 650))
    nk = p.raum((178, 404, 400, 690), 'holz', 'GOS-111', netz)
    def saal(s, g):
        b = rr(560, 448, 250, 84); s.obj(b, hx('#9a7348'), 1.4, 5); s.clip(b)
        for y in range(406, 492, 9): s.fill(box(430, y, 690, y+9), hx(s.q.choice(['#a98256', '#8f6a42', '#b08c60', '#7f5c3a'])), .7); s.seg(430, y, 690, y, INK, .7, .7); [s.seg(x, y, x, y+9, INK, .6, .7) for x in (s.q.uniform(440, 520), s.q.uniform(560, 680))]
        for _ in range(46): x, y = s.q.uniform(440, 680), 406+9*s.q.randint(0, 9)+s.q.uniform(-1, 1); s.disc(x, y, 1.7, hx(s.q.choice(['#d8b45a', '#b88a3a', '#c9b98a']))); s.circ(x, y, 1.7, INK, .35)      # old coins in the cracks
        s.off(); s.obj(rr(560, 438, 40, 34), hx('#6f4a2b'), 1.2, 3); s.obj(rr(560, 441, 25, 22), hx('#5f6a4a'), .8, 0); s.obj(rr(560, 421, 46, 8), hx('#8a5a30'), 1, 0)
        s.treppe(560, 500, 60, 18); [s.saeule(x, y, 8) for x in (450, 670) for y in (540, 600, 660)]; s.teppich(560, 600, 30, 160, '#5f6a4a'); nass(s, 480, 690, 18); nass(s, 640, 570, 14)
        licht(s, (436, 420), (684, 420), (450, 520), (670, 520))
    sl = p.raum((416, 392, 704, 730), 'dunkel', 'GOS-112', saal)
    seite = p.raum((742, 420, 780, 560), 'dunkel')      # behind the narrow side door
    def urteil(s, g):
        s.brunnen(560, 250, 46); s.circ(560, 250, 78, INK, .8, .5); s.circ(560, 250, 84, INK, .5, .4)
        for a in range(0, 360, 45): t = math.radians(a+22.5); s.obj(rr(560+108*math.cos(t), 250+92*math.sin(t), 46, 9, a+112.5), hx('#8c5f38'), .9)
        licht(s, (410, 160), (710, 160), (410, 340), (710, 340))
    uh = p.raum(Polygon([(420, 136), (700, 136), (740, 176), (740, 336), (700, 376), (420, 376), (380, 336), (380, 176)]), 'stein', 'GOS-113', urteil)
    W = [p.raum(g, 'dunkel') for g in ((250, 226, 342, 270), (778, 226, 872, 270))]      # ways out
    p.tuer(tr, halle, 40); p.tuer(halle, sl, 34); p.tuer(sl, nk, 20); p.tuer(sl, uh, 24); p.tuer(sl, seite, 12); p.tuer(seite, W[1], 14); [p.tuer(uh, w, 22) for w in W]; p.aussen(500, 1147, 0, 40)
    p.bau(); [p.fill(box(x0, 226, x1, 270), INK, .16*k) for k in (1, 2, 3) for x0, x1 in ((250, 250+30*(4-k)), (872-30*(4-k), 872))]; fertig(p, 'GOS-028', -1, 'innen_rattenhallen')
# ==================================================================== Tempel der Zwölf Götter
# the Twelve of the Liber Duodecim, in the order of its chapters, clockwise from the north; colour after their sign
GOETTER = [('Aurelion', '#e8b93a'), ('Sophyria', '#4f6fb0'), ('Valerius', '#a3303a'), ('Amarythia', '#d07a9a'), ('Lucerian', '#f0dc8a'), ('Sylvaria', '#4b7134'), ('Virentia', '#94b35a'), ('Ferron', '#c8652a'), ('Thalor', '#2f7f93'), ('Mercalion', '#7a5fb0'), ('Vesperia', '#b5482a'), ('Morthalion', '#4b4650')]; AL = [k for _, k in GOETTER]
def tempel():
    cx, cy = 500, 540
    def saeulen(p, r=374, ry=452):
        for k in range(12): a = math.radians(k*30+15); x, y = (cx+r*math.cos(a), cy+40+ry*math.sin(a)) if math.sin(a) < .9 else (cx+math.copysign(196, math.cos(a)), 1000); p.saeule(x, y, 13); p.glow(x, y, 34, (1, .75, .35), .7); p.disc(x, y, 5, (1, .85, .4))
    p = Plan(seed=6); p.ZINNEN = False; p.basis = affinity.scale(Point(cx, cy+40).buffer(1, 32), 400, 490); vor_ = lambda s, a: (tempelhain(s, a), hof(s))
    def hof(s): g = s.basis; s.fill(affinity.translate(g, 0, 13).union(g), hx('#8d816c')); s.line(affinity.translate(g, 0, 13).union(g), INK, 1); s.boden(g, 'mosaik'); s.line(g, INK, 1.6); s.line(g.buffer(-14), INK, .8, .5); B = [Polygon(smooth([(cx+sx*x, y) for x, y in P], 5)).buffer(0).intersection(g.buffer(-30)) for sx in (-1, 1) for P in ([(250, 300), (330, 380), (350, 450), (300, 450), (240, 380), (250, 300)], [(330, 650), (370, 660), (330, 830), (300, 860), (300, 700), (330, 650)])]; [(s.boden(b, 'gras'), s.line(b, INK, .9), s.beet(b.buffer(-2), 60), s.baum(b.centroid.x, b.centroid.y, 15)) for b in B if not b.is_empty]
    def halle(s, g):
        s.kreis(cx, cy, 74, '#a3701b', 12); s.glow(cx, cy, 130, (1, .9, .55), .4)
        for k in range(12):
            a = math.radians(k*30-90); x, y = cx+146*math.cos(a), cy+146*math.sin(a); s.teppich(cx+104*math.cos(a), cy+104*math.sin(a), 13, 46, AL[k], k*30); s.altar(x, y, AL[k], k*30, 40); b = a+math.radians(15); s.saeule(cx+166*math.cos(b), cy+166*math.sin(b), 8)
    halle_ = p.raum(kreis(cx, cy, 190), 'marmor', 'KIR-019', halle); w = lambda a, b, c_, d: box(a, b, c_, d).difference(kreis(cx, cy, 190+p.WALL*2))
    schiff = p.raum(w(410, 700, 590, 950), 'marmor', None, lambda s, g: (s.teppich(500, 894, 26, 112), s.baenke(500, 862, 150, 6, 15, 34), s.treppe(500, 796, 52, 70)))
    apsis = p.raum(w(410, 230, 590, 370).union(affinity.scale(Point(500, 232).buffer(1), 90, 46)), 'marmor', None, lambda s, g: (s.altar(500, 240, '#d8b45a', 0, 74), [s.saeule(x, y, 7) for x in (428, 572) for y in (250, 300)], s.teppich(500, 300, 60, 60)))
    quer = [p.raum(w(*q), 'marmor', None, f) for q, f in (((190, 470, 340, 610), lambda s, g: ([s.baenke(238, 492+k*16, 76, 1, 13, 8) for k in range(7)],)), ((660, 470, 810, 610), lambda s, g: ([s.baenke(762, 492+k*16, 76, 1, 13, 8) for k in range(7)],)))]
    arch = p.raum(w(606, 700, 780, 860), 'holz', 'KIR-031', lambda s, g: (s.regal(772, 790, 120, 90), s.regal(700, 852, 130), [s.regal(712, y, 86) for y in (752, 790)], s.tisch(690, 822, 60, 14)))
    sak = p.raum(w(220, 700, 394, 860), 'holz', None, lambda s, g: (s.regal(300, 852, 130), s.truhe(246, 800), s.tisch(316, 800, 60, 20), s.obj(rr(240, 750, 18, 50), hx('#a3303a'))))
    kr = [p.raum(kreis(x, y, 44), 'stein', None, lambda s, g: s.wendel(*cen(g), 30)) for x, y in ((290, 330), (710, 330))]
    vor = p.raum((340, 966, 660, 1040), 'marmor', None, lambda s, g: [s.saeule(x, y, 9) for x in range(362, 650, 46) for y in (984, 1024)])
    p.D += [(500, 737, 0, 60, True), (500, 343, 0, 60, True), (303, 540, 90, 50, True), (697, 540, 90, 50, True)]
    p.D += [(500, 736, 0, 60, True)]; p.tuer(schiff, vor, 50); p.tuer(arch, schiff, 20); p.tuer(sak, schiff, 20); p.aussen(500, 1048, 0, 120); p.D[-1] = (500, 1048, 0, 290, True)
    for k, (x, y) in enumerate(((290, 330), (710, 330))): q = nearest_points(kr[k], apsis); m = LineString(q).centroid; p.D.append((m.x, m.y, 90, 17, False))
    gang = [p.raum(box(348, 322, 396, 340), 'stein'), p.raum(box(604, 322, 652, 340), 'stein')]; p.D = p.D[:-2]; [p.tuer(gang[i], kr[i], 14) for i in (0, 1)]; [p.tuer(gang[i], apsis, 14) for i in (0, 1)]
    p.bau(umfeld=vor_)
    for k in range(5): z = rr(500, 1076+k*8, 346+k*12, 8); p.fill(z, shade(hx('#d0c3a2'), 1-.03*k)); p.line(z, INK, .9, .8)
    saeulen(p); fertig(p, 'KIR-004', 0, 'innen_tempel_0')
    # Krypta
    p = Plan(tief=True, seed=7)
    reli = p.raum(okt(cx, cy, 104), 'mosaik', 'KIR-022', lambda s, g: (s.glow(cx, cy, 90, (1, .85, .45), .5), s.obj(rr(cx, cy, 46, 30), hx('#d8b45a'), 1.2), s.obj(rr(cx, cy, 32, 18), hx('#efe7d2'), .8, 0), [s.obj(rr(cx+80*math.cos(a), cy+80*math.sin(a), 20, 14, math.degrees(a)+90), hx('#cfe3e6')) or s.disc(cx+80*math.cos(a), cy+80*math.sin(a), 3.4, hx('#d8b45a')) for a in np.arange(.39, 6.6, math.pi/4)]))
    um = p.raum(kreis(cx, cy, 178).difference(kreis(cx, cy, 124)), 'dunkel', None, lambda s, g: [s.disc(cx+168*math.cos(a), cy+168*math.sin(a), 3, (1, .8, .35)) or s.glow(cx+168*math.cos(a), cy+168*math.sin(a), 28, (1, .7, .3), .5) for a in np.arange(0, 6.2, math.pi/6)])
    kam = []
    for k, a in enumerate((0, 60, 120, 180, 240, 300)):
        if k == 1 or k == 2: pass
        b = math.radians(a); g = affinity.rotate(box(cx+194, cy-42, cx+300, cy+42), a, origin=(cx, cy)); kam.append(p.raum(g, 'dunkel', None, (lambda a, b: lambda s, g: [s.sarg(cx+r*math.cos(b)-o*math.sin(b), cy+r*math.sin(b)+o*math.cos(b), a+90) for r in (222, 266) for o in (-20, 20)])(a, b)))
    st = p.raum((458, 736, 542, 840), 'dunkel', None, lambda s, g: s.treppe(500, 796, 52, 70)); [p.tuer(k, um, 22) for k in kam+[st]]; p.tuer(um, reli, 26, None) if 0 else p.D.extend([(500, cy+102, 0, 24, True), (500, cy+118, 0, 24, False)]); p.bau(); fertig(p, 'KIR-004', -1, 'innen_tempel_k1')
    # Empore unter der Kuppel
    p = Plan(seed=8); p.ZINNEN = False; p.basis = affinity.scale(Point(cx, cy+40).buffer(1, 32), 400, 490)
    dach = [(box(180, 460, 340, 624), 'h'), (box(660, 460, 820, 624), 'h'), (box(592, 690, 792, 874), 'h'), (box(208, 690, 408, 874), 'h'), (box(396, 700, 604, 960), 'v'), (box(326, 950, 674, 1056), 'h'), (box(396, 180, 604, 380), 'v')]
    ring_ = p.raum(kreis(cx, cy, 190).difference(kreis(cx, cy, 128)), 'mosaik', None, lambda s, g: ([s.baenke(cx+160*math.cos(a), cy+160*math.sin(a), 1, 0) for a in ()], [s.saeule(cx+136*math.cos(a), cy+136*math.sin(a), 6) for a in np.arange(.13, 6.3, math.pi/12)], [s.statue(cx+174*math.cos(a), cy+174*math.sin(a)) for a in np.arange(0, 6.2, math.pi/6)]))
    kr = [p.raum(kreis(x, y, 44), 'stein', None, lambda s, g: (s.wendel(*cen(g), 30))) for x, y in ((290, 330), (710, 330))]
    br = [p.raum(LineString([(x, 330), (cx+(x-cx)*.72, cy-(cy-330)*.72)]).buffer(11, cap_style=2).difference(kreis(cx, cy, 204)).difference(kreis(x, 330, 58)), 'stein') for x in (290, 710)]
    for i in (0, 1): p.tuer(br[i], kr[i], 14); p.tuer(br[i], ring_, 14)
    p.bau(dach, umfeld=lambda s, a: (tempelhain(s, a), hof(s))); v = kreis(cx, cy, 114); p.fill(v, hx('#b9ad92')); p.kreis(cx, cy, 60, '#a3701b', 12); [p.altar(cx+92*math.cos(a), cy+92*math.sin(a), AL[k], math.degrees(a)+90, 24) for k, a in enumerate(np.arange(-math.pi/2, 4.6, math.pi/6))]; p.fill(v, INK, .3); saeulen(p); fertig(p, 'KIR-004', 1, 'innen_tempel_1')

if __name__ == '__main__':
    import akademie
    import wache
    palast(); rattenhallen(); tempel(); wache.kaserne(OUT); wache.gericht(OUT); [akademie.fertig(*getattr(akademie, k)(), OUT) for k in ('siegelgeschoss', 'keller', 'erdgeschoss', 'obergeschoss', 'dachgeschoss', 'sternkuppel')]
    OUT['maps']['KIR-004']['worte'] = [{'f': 0, 'r': 'KIR-019', 't': n, 'x': round(500+124*math.cos(math.radians(k*30-90))), 'y': round(540+124*math.sin(math.radians(k*30-90)))} for k, (n, _) in enumerate(GOETTER)]; OUT['maps']['KIR-004']['rooms']['KIR-019'][0]['w'] = [150, 110]
    OUT['maps']['ARK-010']['schild'] = [450, 48, 360]; OUT['maps']['KRH-004']['schild'] = [500, 48, 400]; json.dump(OUT, open('gebaeude.json', 'w'))
