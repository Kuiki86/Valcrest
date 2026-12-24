from plan import *
OUT = {'maps': {}}
def fertig(p, m, f, datei):
    p.save(datei+'.webp'); R = OUT['maps'].setdefault(m, {'floors': {}, 'rooms': {}}); R['floors'][f] = datei+'.webp'
    for g, b, i in p.R:
        if i: c = g.representative_point() if not g.contains(g.centroid) else g.centroid; R['rooms'].setdefault(i, []).append({'f': f, 'x': round(c.x), 'y': round(c.y), 'p': [[round(a), round(b)] for a, b in g.simplify(1.5).exterior.coords[:-1]]})
def kreis(x, y, r): return Point(x, y).buffer(r, 24)
cen = lambda g: ((g.bounds[0]+g.bounds[2])/2, (g.bounds[1]+g.bounds[3])/2)
# ==================================================================== Schloss Valcrest
def palast():
    T4 = [(150, 250), (850, 250), (150, 1010), (850, 1010)]
    # Erdgeschoss
    p = Plan(seed=2); p.garten(box(20, 40, 980, 190), 26); p.garten(box(20, 1090, 380, 1260), 14); p.garten(box(620, 1090, 980, 1260), 14)
    weg = Polygon([(462, 1100), (538, 1100), (552, 1290), (448, 1290)]); p.fill(weg, hx('#e6dab8')); p.line(weg, INK, 1)
    def th(s, g):
        s.teppich(500, 420, 44, 250); s.thron(500, 262)
        for y in range(290, 530, 46): [s.saeule(x, y, 7) for x in (405, 595)]
        for y in (300, 392, 484): [s.fill(rr(x, y+23, 9, 26), hx('#33558a')) or s.line(rr(x, y+23, 9, 26), INK, .7) for x in (384, 616)]
    thron = p.raum((374, 210, 626, 548), 'marmor', 'KRH-003', th)
    ahnen = p.raum((642, 290, 826, 408), 'marmor', 'KRH-051', lambda s, g: ([s.statue(x, y) for x in (672, 712, 752, 792) for y in (308, 388)], s.teppich(734, 348, 164, 22, '#33558a')))
    winter = p.raum((642, 424, 826, 548), 'glas', 'KRH-023', lambda s, g: (s.brunnen(734, 486, 16), [s.pflanze(s.q.uniform(655, 815), y, s.q.uniform(8, 13)) for y in (440, 446, 452, 520, 528, 534) for _ in range(3)], [s.pflanze(x, 486, 10) for x in (660, 690, 778, 806)]))
    boten = p.raum((174, 290, 262, 408), 'holz', 'KRH-021', lambda s, g: (s.regal(218, 297, 74), s.tisch(218, 350, 50, 16, 0, True), s.truhe(192, 392), s.truhe(240, 392)))
    siegel = p.raum((278, 290, 358, 408), 'holz', 'KRH-020', lambda s, g: (s.regal(318, 297, 64), s.tisch(318, 345, 48, 18), s.kamin(318, 402, 180), [s.disc(302+k*11, 345, 3.4, hx('#a3303a')) for k in range(4)]))
    peti = p.raum((174, 424, 358, 548), 'stein', 'KRH-026', lambda s, g: (s.tisch(266, 446, 90, 16, 0, False), [s.baenke(266, 482+k*15, 130, 1) for k in range(4)], [s.saeule(x, 446, 6) for x in (194, 338)]))
    gal = p.raum((174, 564, 826, 636), 'marmor', 'KRH-027', lambda s, g: (s.teppich(500, 600, 620, 24), [s.saeule(x, y, 6) for x in range(200, 820, 60) for y in (576, 624)]))
    west = [p.raum((174, 652+i*98, 262, 734+i*98), 'holz', None, f) for i, f in enumerate((lambda s, g: (s.tisch(218, 694, 56, 20), s.kamin(218, 660)), lambda s, g: ([s.fass(192+k*18, 768, 7) for k in range(4)], s.tisch(218, 802, 60, 18, 0, False)), lambda s, g: ([s.bett(192+k*26, 876) for k in range(3)],)))]
    ost = [p.raum((738, 652+i*98, 826, 734+i*98), 'holz', None, f) for i, f in enumerate((lambda s, g: (s.regale(g, 2)), lambda s, g: (s.runde(782, 792, 15, 6),), lambda s, g: ([s.bett(756+k*26, 876) for k in range(3)],)))]
    kap = p.raum((600, 700, 722, 900), 'mosaik', 'KRH-022', lambda s, g: (s.altar(661, 722, w=44), s.teppich(661, 820, 16, 150), s.baenke(661, 770, 104, 8, 15, 14)))
    hof = p.raum(box(278, 652, 584, 936).union(box(584, 916, 722, 936)).union(box(584, 652, 722, 684)), 'stein', None, lambda s, g: (s.brunnen(431, 790, 34), [s.baum(x, y, 13) for x in (305, 557) for y in (680, 740, 850, 908)], s.statue(431, 700), s.statue(431, 890)))
    vor = p.raum((278, 952, 722, 1010), 'stein', None, lambda s, g: ([s.saeule(x, 981, 6) for x in (310, 350, 390, 610, 650, 690)],))
    tor = p.raum((456, 1026, 544, 1100), 'stein')
    ts = [p.raum(kreis(x, y, 54), 'stein', None, lambda s, g: s.wendel(*cen(g), 34)) for x, y in T4]; gt = [p.raum(kreis(x, 1070, 34), 'stein', None, lambda s, g: s.tisch(*cen(g), 24, 14)) for x in (402, 598)]
    tre = p.raum((374, 652-0, 374.1, 652.1), 'offen') if 0 else None
    for a, b in ((thron, gal), (ahnen, winter), (winter, gal), (boten, siegel), (boten, peti), (peti, gal), (peti, thron), (winter, thron), (gal, west[0]), (gal, ost[0]), (west[0], west[1]), (west[1], west[2]), (ost[0], ost[1]), (ost[1], ost[2]), (west[1], hof), (kap, ost[1]), (siegel, peti)): p.tuer(a, b)
    p.tuer(gal, hof, 40, .3); p.tuer(kap, hof, 24, None) if 0 else p.aussen(661, 908, 0, 26); p.tuer(hof, vor, 44, .35); p.tuer(vor, tor, 44); p.aussen(500, 1108, 0, 46)
    p.tuer(west[2], ts[2]); p.tuer(ost[2], ts[3]); p.tuer(boten, ts[0]); p.tuer(ahnen, ts[1]); p.tuer(tor, gt[0]); p.tuer(tor, gt[1]); p.bau(); fertig(p, 'KRH-002', 0, 'innen_schloss_0')
    # Keller
    p = Plan(tief=True, seed=3)
    gruft = p.raum((374, 210, 626, 470), 'dunkel', 'KRH-045', lambda s, g: ([s.sarg(x, y) for x in (404, 452, 548, 596) for y in (276, 340, 404)], s.sarg(500, 262), s.teppich(500, 380, 22, 160, '#33405e'), s.statue(476, 228), s.statue(524, 228), [s.glow(x, y, 26, (1, .75, .35), .45) for x in (428, 572) for y in (308, 372)]))
    keller = p.raum((174, 290, 358, 548), 'erde', 'KRH-053', lambda s, g: ([s.fass(192+k*18, y, 8.4) for k in range(9) for y in (308, 330)], [s.regal(266, y, 150, 0, 11) for y in (376, 412, 448)], [s.fass(196+k*28, 520, 12) for k in range(6)]))
    schatz = p.raum(okt(738, 424, 100), 'metall', 'KRH-040', lambda s, g: (s.gold(738, 424, 34), [s.truhe(738+66*math.cos(a), 424+66*math.sin(a), 0, True) for a in np.arange(.4, 6.6, math.tau/7)], s.obj(rr(738, 356, 26, 20), hx('#a3303a')), s.circ(738, 356, 7, hx('#4a4744'), 3.4)))
    gang = p.raum((174, 564, 826, 620), 'dunkel', None, lambda s, g: [s.glow(x, 572, 24, (1, .7, .3), .5) or s.disc(x, 570, 2.6, (1, .8, .35)) for x in range(220, 800, 80)])
    v1 = p.raum((278, 636, 440, 760), 'erde', None, lambda s, g: ([s.fass(296+k*20, 654, 8) for k in range(7)], s.regal(359, 744, 130), s.truhe(310, 700), s.truhe(350, 700)))
    v2 = p.raum((560, 636, 722, 760), 'erde', None, lambda s, g: (s.regal(641, 648, 130), s.regal(641, 700, 110), s.fass(590, 738, 10), s.fass(616, 738, 10)))
    st = p.raum((456, 636, 544, 720), 'dunkel', None, lambda s, g: s.treppe(500, 684, 50, 60)); wacht = p.raum((790, 636, 860, 720), 'dunkel', None, lambda s, g: s.runde(825, 678, 11, 4)); schl = p.raum((700, 536, 776, 550), 'dunkel')
    for a, b in ((gruft, gang), (keller, gang), (gang, v1), (gang, v2), (gang, st), (schl, gang), (schl, schatz)): p.tuer(a, b, 20)
    p.tuer(gang, wacht, 16); p.bau(wall='#4e463b'); fertig(p, 'KRH-002', -1, 'innen_schloss_k1')
    # Obergeschoss
    p = Plan(seed=4); hofd = box(278, 652, 722, 936); inn = p.raum(hofd, 'offen'); 
    fest = p.raum((374, 210, 626, 548), 'holz', 'KRH-018', lambda s, g: (s.fill(affinity.scale(Point(500, 390).buffer(1), 88, 112), hx('#e3c794')), s.line(affinity.scale(Point(500, 390).buffer(1), 88, 112), hx('#8e3b3f'), 2.4), s.kreis(500, 390, 40, '#a3701b', 8), s.obj(rr(500, 232, 120, 26), hx('#8c5f38')), [s.runde(x, y, 9, 4) for x in (394, 606) for y in (290, 350, 430, 500)], [s.disc(462+k*15, 232, 4, hx('#33558a')) for k in range(6)]))
    bank = p.raum((642, 290, 826, 548), 'holz', 'KRH-017', lambda s, g: (s.tisch(690, 430, 176, 22, 90), s.tisch(778, 430, 176, 22, 90), s.tisch(734, 316, 100, 16), s.kamin(734, 541, 180)))
    gen = p.raum((174, 290, 358, 408), 'holz', 'KRH-036', lambda s, g: (s.regale(g, 1), s.tisch(230, 385, 70, 18), s.obj(rr(320, 384, 40, 26), hx('#efe3c4')), [s.seg(320, 378, 306+k*14, 392, INK, .8) for k in range(3)]))
    sal = p.raum((174, 424, 358, 548), 'marmor', None, lambda s, g: (s.teppich(266, 486, 110, 74, '#33558a'), s.runde(240, 486, 14, 5), s.runde(296, 486, 14, 5), s.kamin(266, 432)))
    gal = p.raum((174, 564, 826, 636), 'marmor', None, lambda s, g: (s.teppich(500, 600, 620, 24), [s.statue(x, 578) for x in range(220, 800, 80)]))
    A = [p.raum((x, 652+i*98, x+88, 734+i*98), 'holz', None, (lambda x, i: lambda s, g: (s.bett(x+26, 676+i*98), s.bett(x+54, 676+i*98, 0, '#8e3b3f'), s.tisch(x+44, 718+i*98, 28, 10, 0, False), s.teppich(x+44, 704+i*98, 40, 12, '#86661a')))(x, i)) for x in (174, 738) for i in range(3)]
    ts = [p.raum(kreis(x, y, 54), 'stein', None, lambda s, g: s.wendel(*cen(g), 34)) for x, y in T4]
    for a, b in ((fest, gal), (bank, gal), (sal, gal), (gen, sal), (fest, bank), (fest, sal), (gal, A[0]), (gal, A[3]), (A[0], A[1]), (A[1], A[2]), (A[3], A[4]), (A[4], A[5]), (gen, ts[0]), (bank, ts[1]), (A[2], ts[2]), (A[5], ts[3])): p.tuer(a, b)
    p.R = [q for q in p.R if q[1] != 'offen']; p.bau(); d = unary_union([box(278, 960, 722, 1010), box(456, 1010, 544, 1100), kreis(402, 1070, 40), kreis(598, 1070, 40), box(604, 704, 718, 896)]); p.fill(box(290, 660, 712, 950), hx('#cfc29c')); p.dach(d); p.brunnen(431, 790, 34); [p.baum(x, y, 13) for x in (305, 557) for y in (680, 740, 850, 908)]; fertig(p, 'KRH-002', 1, 'innen_schloss_1')
    # Kronturm
    p = Plan(seed=5); dach = unary_union([box(164, 280, 836, 646), box(164, 640, 272, 940), box(728, 640, 836, 940), box(278, 960, 722, 1010), box(604, 704, 718, 896)]); p.fill(box(272, 640, 728, 960), hx('#cfc29c'))
    harch = p.raum((374, 210, 626, 372), 'holz', 'KRH-019', lambda s, g: (s.regale(g, 2), s.tisch(500, 350, 90, 16)))
    rarch = p.raum((374, 388, 626, 548), 'holz', 'KRH-104', lambda s, g: (s.regal(400, 468, 130, 90), s.regal(600, 468, 130, 90), s.teppich(500, 470, 130, 110), s.tisch(500, 470, 96, 44)))
    ts = [p.raum(kreis(x, y, 54), 'stein', None, lambda s, g: s.wendel(*cen(g), 34)) for x, y in T4]; wt = [p.raum(kreis(x, 400, 26), 'stein', None, lambda s, g: s.wendel(*cen(g), 20)) for x in (333, 667)]
    p.tuer(harch, rarch); p.tuer(wt[0], rarch, 12); p.tuer(wt[1], rarch, 12); p.bau(dach); p.brunnen(431, 790, 34); [p.baum(x, y, 13) for x in (305, 557) for y in (680, 740, 850, 908)]; fertig(p, 'KRH-002', 2, 'innen_schloss_2')
# ==================================================================== Tempel der Zwölf Götter
AL = ['#e8b93a', '#5f7fb8', '#d0632e', '#5f8f45', '#2f7f93', '#a3303a', '#c76a9a', '#8a6fc0', '#5b5566', '#c9a24a', '#4f9a7a', '#7fb8d8']
def tempel():
    cx, cy = 500, 540
    def saeulen(p, r=374, ry=452):
        for k in range(12): a = math.radians(k*30+15); x, y = (cx+r*math.cos(a), cy+40+ry*math.sin(a)) if math.sin(a) < .9 else (cx+math.copysign(196, math.cos(a)), 1000); p.saeule(x, y, 13); p.glow(x, y, 34, (1, .75, .35), .7); p.disc(x, y, 5, (1, .85, .4))
    p = Plan(seed=6); g = affinity.scale(Point(cx, cy+40).buffer(1, 32), 400, 490); p.fill(affinity.translate(g, 8, 9), INK, .2); p.boden(g, 'mosaik'); p.line(g, INK, 1.6); p.line(g.buffer(-14), INK, .8, .5)
    def halle(s, g):
        s.kreis(cx, cy, 74, '#a3701b', 12); s.glow(cx, cy, 130, (1, .9, .55), .4)
        for k in range(12):
            a = math.radians(k*30-90); x, y = cx+146*math.cos(a), cy+146*math.sin(a); s.teppich(cx+104*math.cos(a), cy+104*math.sin(a), 13, 46, AL[k], k*30); s.altar(x, y, AL[k], k*30, 40); b = a+math.radians(15); s.saeule(cx+166*math.cos(b), cy+166*math.sin(b), 8)
    halle_ = p.raum(kreis(cx, cy, 190), 'marmor', 'KIR-019', halle); w = lambda a, b, c_, d: box(a, b, c_, d).difference(kreis(cx, cy, 190+p.WALL*2))
    schiff = p.raum(w(410, 700, 590, 950), 'marmor', None, lambda s, g: (s.teppich(500, 850, 26, 210), s.baenke(500, 772, 150, 11, 15, 34)))
    apsis = p.raum(w(410, 230, 590, 370).union(affinity.scale(Point(500, 232).buffer(1), 90, 46)), 'marmor', None, lambda s, g: (s.altar(500, 240, '#d8b45a', 0, 74), [s.saeule(x, y, 7) for x in (428, 572) for y in (250, 300)], s.teppich(500, 300, 60, 60)))
    quer = [p.raum(w(*q), 'marmor', None, f) for q, f in (((190, 470, 340, 610), lambda s, g: ([s.baenke(238, 492+k*16, 76, 1, 13, 8) for k in range(7)],)), ((660, 470, 810, 610), lambda s, g: ([s.baenke(762, 492+k*16, 76, 1, 13, 8) for k in range(7)],)))]
    arch = p.raum(w(606, 700, 780, 860), 'holz', 'KIR-031', lambda s, g: (s.regal(772, 790, 120, 90), s.regal(700, 852, 130), [s.regal(712, y, 86) for y in (752, 790)], s.tisch(690, 822, 60, 14)))
    sak = p.raum(w(220, 700, 394, 860), 'holz', None, lambda s, g: (s.regal(300, 852, 130), s.truhe(246, 800), s.tisch(316, 800, 60, 20), s.obj(rr(240, 750, 18, 50), hx('#a3303a'))))
    kr = [p.raum(kreis(x, y, 44), 'stein', None, lambda s, g: s.wendel(*cen(g), 30)) for x, y in ((290, 330), (710, 330))]
    vor = p.raum((340, 966, 660, 1040), 'marmor', None, lambda s, g: [s.saeule(x, y, 9) for x in range(362, 650, 46) for y in (984, 1024)])
    p.D += [(500, 737, 0, 60, True), (500, 343, 0, 60, True), (318, 540, 90, 50, True), (682, 540, 90, 50, True)]
    p.D += [(500, 736, 0, 60, True)]; p.tuer(schiff, vor, 50); p.tuer(arch, schiff, 20); p.tuer(sak, schiff, 20); p.aussen(500, 1048, 0, 120); p.D[-1] = (500, 1048, 0, 290, True)
    for k, (x, y) in enumerate(((290, 330), (710, 330))): q = nearest_points(kr[k], apsis); m = LineString(q).centroid; p.D.append((m.x, m.y, 90, 17, False))
    gang = [p.raum(box(348, 322, 396, 340), 'stein'), p.raum(box(604, 322, 652, 340), 'stein')]; p.D = p.D[:-2]; [p.tuer(gang[i], kr[i], 14) for i in (0, 1)]; [p.tuer(gang[i], apsis, 14) for i in (0, 1)]
    p.bau(wall='#8a7a62')
    for k in range(5): p.line(rr(500, 1062+k*9, 330+k*12, 9), INK, .9, .7)
    saeulen(p); fertig(p, 'KIR-004', 0, 'innen_tempel_0')
    # Krypta
    p = Plan(tief=True, seed=7)
    reli = p.raum(okt(cx, cy, 104), 'mosaik', 'KIR-022', lambda s, g: (s.glow(cx, cy, 90, (1, .85, .45), .5), s.obj(rr(cx, cy, 46, 30), hx('#d8b45a'), 1.2), s.obj(rr(cx, cy, 32, 18), hx('#efe7d2'), .8, 0), [s.obj(rr(cx+80*math.cos(a), cy+80*math.sin(a), 20, 14, math.degrees(a)+90), hx('#cfe3e6')) or s.disc(cx+80*math.cos(a), cy+80*math.sin(a), 3.4, hx('#d8b45a')) for a in np.arange(.39, 6.6, math.pi/4)]))
    um = p.raum(kreis(cx, cy, 178).difference(kreis(cx, cy, 124)), 'dunkel', None, lambda s, g: [s.disc(cx+168*math.cos(a), cy+168*math.sin(a), 3, (1, .8, .35)) or s.glow(cx+168*math.cos(a), cy+168*math.sin(a), 28, (1, .7, .3), .5) for a in np.arange(0, 6.2, math.pi/6)])
    kam = []
    for k, a in enumerate((0, 60, 120, 180, 240, 300)):
        if k == 1 or k == 2: pass
        b = math.radians(a); g = affinity.rotate(box(cx+194, cy-42, cx+300, cy+42), a, origin=(cx, cy)); kam.append(p.raum(g, 'dunkel', None, (lambda a, b: lambda s, g: [s.sarg(cx+r*math.cos(b)-o*math.sin(b), cy+r*math.sin(b)+o*math.cos(b), a+90) for r in (222, 266) for o in (-20, 20)])(a, b)))
    st = p.raum((458, 736, 542, 840), 'dunkel', None, lambda s, g: s.treppe(500, 796, 52, 70)); [p.tuer(k, um, 22) for k in kam+[st]]; p.tuer(um, reli, 26, None) if 0 else p.D.append((500, cy+114, 0, 24, False)); p.bau(wall='#4e463b'); fertig(p, 'KIR-004', -1, 'innen_tempel_k1')
    # Empore unter der Kuppel
    p = Plan(seed=8); g = affinity.scale(Point(cx, cy+40).buffer(1, 32), 400, 490); p.fill(g, hx('#dfd0b0')); p.line(g, INK, 1.4)
    dach = unary_union([box(396, 700, 604, 1050), box(396, 200, 604, 380), box(180, 460, 340, 620), box(660, 460, 820, 620), box(600, 690, 790, 870), box(210, 690, 400, 870)])
    ring_ = p.raum(kreis(cx, cy, 190).difference(kreis(cx, cy, 128)), 'mosaik', None, lambda s, g: ([s.baenke(cx+160*math.cos(a), cy+160*math.sin(a), 1, 0) for a in ()], [s.saeule(cx+136*math.cos(a), cy+136*math.sin(a), 6) for a in np.arange(.13, 6.3, math.pi/12)], [s.statue(cx+174*math.cos(a), cy+174*math.sin(a)) for a in np.arange(0, 6.2, math.pi/6)]))
    kr = [p.raum(kreis(x, y, 44), 'stein', None, lambda s, g: (s.wendel(*cen(g), 30))) for x, y in ((290, 330), (710, 330))]
    br = [p.raum(LineString([(x, 330), (cx+(x-cx)*.72, cy-(cy-330)*.72)]).buffer(11, cap_style=2).difference(kreis(cx, cy, 204)).difference(kreis(x, 330, 58)), 'stein') for x in (290, 710)]
    for i in (0, 1): p.tuer(br[i], kr[i], 14); p.tuer(br[i], ring_, 14)
    p.bau(dach, wall='#8a7a62'); v = kreis(cx, cy, 114); p.fill(v, hx('#b9ad92')); p.kreis(cx, cy, 60, '#a3701b', 12); [p.altar(cx+92*math.cos(a), cy+92*math.sin(a), AL[k], math.degrees(a)+90, 24) for k, a in enumerate(np.arange(-math.pi/2, 4.6, math.pi/6))]; p.fill(v, INK, .3); saeulen(p); fertig(p, 'KIR-004', 1, 'innen_tempel_1')
# ==================================================================== Magierakademie
def akademie():
    X = lambda x: 500+(x-500)*.86; Y = lambda y: 560+(y-520)*.93; bx = lambda a, b, c_, d: box(X(a), Y(b), X(c_), Y(d)); mid = (X(500), Y(499)); HAUS = [('ARK-004', 74, 420, '#b0503a'), ('ARK-005', 210, 128, '#3f7ea6'), ('ARK-006', 500, 74, '#8d9ab8'), ('ARK-007', 790, 128, '#5f8250'), ('ARK-008', 926, 420, '#54408a')]
    def grund(seed, tief=False):
        p = Plan(tief=tief, seed=seed)
        if not tief:
            g = Polygon(smooth([(30, 300), (90, 110), (260, 40), (500, 10), (740, 40), (910, 110), (975, 300), (970, 560), (940, 860), (820, 1010), (500, 1050), (180, 1010), (60, 860), (30, 560), (30, 300)], 8)); p.fill(affinity.translate(g, 6, 12), INK, .3); p.fill(g, hx('#a9b77f')); p.line(g, INK, 1.8); p.fill(box(0, 1060, 1000, 1280), hx('#7fa9a6')); p.fill(Polygon(smooth([(0, 1075), (180, 1050), (500, 1085), (820, 1050), (1000, 1075), (1000, 1100)], 8)+[(1000, 1040), (0, 1040)]), hx('#d9cc9c'), .0)
            for _ in range(130): x, y = p.q.uniform(20, 980), p.q.uniform(1085, 1270); p.seg(x-7, y, x+7, y, (1, 1, 1), .8, .45)
            f = LineString(smooth([(20, 1062), (200, 1050), (420, 1072), (600, 1064), (800, 1050), (980, 1064)], 8)).buffer(9); p.fill(f, hx('#8f8471')); p.line(f, INK, 1); [p.baum(p.q.uniform(60, 940), p.q.uniform(970, 1010), p.q.uniform(9, 14)) for _ in range(0)]
            p.garten(g.buffer(-16).difference(box(90, 180, 910, 940)).difference(unary_union([Point(x, y).buffer(92) for _, x, y, _ in HAUS])).difference(box(430, 900, 570, 1060)), 34, (8, 13)); br = Polygon([(470, 940), (530, 940), (536, 1290), (464, 1290)]); p.fill(affinity.translate(br, 8, 5), INK, .25); p.boden(br, 'stein'); p.line(br, INK, 1.4); [p.line(LineString([(470-(y-940)*.017-1, y), (530+(y-940)*.017+1, y)]), INK, 1.2) for y in range(1090, 1290, 46)]
        return p
    # gemeinsame Teile
    def flure(p, b='stein'): return p.raum(bx(110, 344, 890, 384), b, None, lambda s, g: s.teppich(500, Y(364), 640, 12, '#5b46a0')), p.raum(bx(110, 614, 890, 654), b, None, lambda s, g: (s.teppich(500, Y(634), 580, 12, '#5b46a0'), s.wendel(X(130), Y(634), 14), s.wendel(X(870), Y(634), 14)))
    def verb(p, f1, f2, turm): p.tuer(turm, f1, 26); p.tuer(turm, f2, 26)
    def haeuser(p, f1, mit=True):
        q = []
        for (i, x, y, k) in HAUS:
            g = p.raum(kreis(x, y, 58), 'holz', i if mit else None, (lambda x, y, k: lambda s, g: (s.teppich(x, y, 60, 60, k), s.runde(x, y, 13, 5), s.wendel(x, y-40, 13), s.kamin(x, y+49, 180)) if mit else (s.wendel(x, y-40, 13), [s.bett(x-34+j*23, y+18, 0, k) for j in range(4)]))(x, y, k)); q.append(g)
        return q
    def gang(p, a, b, w=11): m = LineString([a.centroid, b.centroid]).buffer(w, cap_style=2).difference(a.buffer(14, join_style=2)).difference(b.buffer(14, join_style=2)); m = max(getattr(m, 'geoms', [m]), key=lambda k: k.area); g = p.raum(m, 'stein'); p.tuer(g, a, 18); p.tuer(g, b, 18); return g
    def hang(p, H, ziele):
        for h, z in zip(H, ziele): gang(p, h, z)
    m = mid; TU = lambda p, b, i, f: p.raum(okt(*m, 98), b, i, f)
    # Erdgeschoss
    p = grund(11); f1, f2 = flure(p)
    kat = p.raum(bx(110, 150, 230, 235), 'holz', 'ARK-018', lambda s, g: (s.regal(cen(g)[0], g.bounds[1]+7, 84), s.regal(cen(g)[0], cen(g)[1]+4, 70), s.tisch(cen(g)[0], g.bounds[3]-15, 46, 9, 0, False)))
    kop = p.raum(bx(110, 251, 230, 328), 'holz', 'ARK-019', lambda s, g: ([s.tisch(g.bounds[0]+22+k*30, cen(g)[1]+j*22-6, 20, 11, 0, False, '#b98a58') for k in range(3) for j in (0, 1)], s.regal(cen(g)[0], g.bounds[1]+6, 80)))
    ast = p.raum(bx(246, 150, 364, 328), 'holz', 'ARK-020', lambda s, g: (s.regale(g, 2), s.tisch(cen(g)[0], g.bounds[3]-20, 70, 12, 0, False)))
    aula = p.raum(bx(380, 128, 620, 328), 'mosaik', 'ARK-011', lambda s, g: (s.obj(rr(500, g.bounds[1]+20, 130, 26), hx('#8c5f38')), [s.disc(500+(k-2)*24, g.bounds[1]+20, 5, hx(HAUS[k][3])) for k in range(5)], s.baenke(500, g.bounds[1]+66, 180, 8, 14, 26)))
    h1 = p.raum(bx(636, 150, 754, 328), 'holz', 'ARK-026', lambda s, g: s.hoersaal(cen(g)[0], g.bounds[1]+18, 42, 7, 44, 136)); h2 = p.raum(bx(770, 150, 890, 328), 'holz', 'ARK-026', lambda s, g: s.hoersaal(cen(g)[0], g.bounds[1]+18, 42, 7, 44, 136))
    les = p.raum(bx(110, 400, 364, 598), 'holz', 'ARK-016', lambda s, g: (s.regale(g, 0), [s.regal(g.bounds[0]+7, cen(g)[1]+z*44, 74, 90) for z in (-1, 1)], [s.tisch(g.bounds[0]+68+k*68, cen(g)[1]+z*34, 46, 16) for k in range(3) for z in (-1, 1)], s.regal(cen(g)[0], g.bounds[3]-6, 190)))
    por = TU(p, 'mosaik', 'ARK-072', lambda s, g: (s.portal(m[0], m[1], 44), [s.kristall(m[0]+76*math.cos(a), m[1]+76*math.sin(a), 6) for a in np.arange(math.pi/4, 6.3, math.pi/2)]))
    due = p.raum(bx(636, 400, 890, 598), 'stein', 'ARK-076', lambda s, g: (s.fill(affinity.scale(Point(cen(g)).buffer(1), 86, 58), hx('#e8d6ab')), s.line(affinity.scale(Point(cen(g)).buffer(1), 86, 58), INK, 1.4), s.kreis(cen(g)[0]-44, cen(g)[1], 17, '#a3303a', 5), s.kreis(cen(g)[0]+44, cen(g)[1], 17, '#33558a', 5), s.baenke(cen(g)[0], g.bounds[1]+9, 200, 1), s.baenke(cen(g)[0], g.bounds[3]-9, 200, 1)))
    saal = p.raum(bx(110, 670, 364, 806), 'holz', 'ARK-075', lambda s, g: ([s.tisch(cen(g)[0], g.bounds[1]+22+k*21, 170, 8, 0, False, HAUS[k][3]) for k in range(5)], s.tisch(g.bounds[0]+14, cen(g)[1], 84, 12, 90, False)))
    kue = p.raum(bx(110, 822, 364, 900), 'kachel', None, lambda s, g: (s.kamin(g.bounds[0]+40, g.bounds[1]+8), s.kamin(g.bounds[0]+90, g.bounds[1]+8), s.tisch(cen(g)[0]+20, cen(g)[1]+6, 110, 16, 0, False), [s.fass(g.bounds[2]-14-k*17, g.bounds[1]+13, 7) for k in range(4)]))
    hof = p.raum(bx(380, 670, 620, 900), 'gras', 'ARK-039', lambda s, g: (s.fill(rr(500, cen(g)[1], 200, 18), hx('#e6dab8')), s.fill(rr(500, cen(g)[1], 18, 210), hx('#e6dab8')), s.brunnen(500, cen(g)[1], 30), [s.disc(500+22*math.cos(k*math.tau/5-1.57), cen(g)[1]+22*math.sin(k*math.tau/5-1.57), 5, hx(HAUS[k][3])) for k in range(5)], [s.baum(500+a*70, cen(g)[1]+b*70, 15) for a in (-1, 1) for b in (-1, 1)]))
    mus = p.raum(bx(636, 670, 890, 777), 'marmor', 'ARK-060', lambda s, g: [s.obj(rr(g.bounds[0]+26+k*40, cen(g)[1]+z*26, 22, 16), hx('#cfe3e6')) or s.disc(g.bounds[0]+26+k*40, cen(g)[1]+z*26, 4, hx(s.q.choice(AL))) for k in range(5) for z in (-1, 1)])
    zau = p.raum(bx(636, 793, 890, 900), 'marmor', 'ARK-068', lambda s, g: ([s.kreis(g.bounds[0]+36+k*48, cen(g)[1], 17, k_, n) for k, (k_, n) in enumerate((('#a3303a', 3), ('#5b46a0', 5), ('#2f7f93', 7), ('#4b7134', 4)))], [s.seg(g.bounds[0]+20+k*48, cen(g)[1]-16, g.bounds[0]+50+k*48, cen(g)[1]+18, INK, 1, .6) for k in range(4)]))
    tor = p.raum(bx(446, 916, 554, 980), 'stein', None, lambda s, g: [s.saeule(x, y, 6) for x in (468, 532) for y in (g.bounds[1]+12, g.bounds[3]-12)])
    for a, b in ((kat, ast), (kop, ast), (kat, kop), (ast, f1), (aula, f1), (h1, f1), (h2, f1), (les, f1), (due, f1), (les, f2), (due, f2), (saal, f2), (saal, kue), (mus, f2), (mus, zau), (saal, hof), (zau, hof)): p.tuer(a, b, 20)
    verb(p, f1, f2, por); p.tuer(f2, hof, 34); p.tuer(hof, tor, 30); p.aussen(500, tor.bounds[3]+8, 0, 36); hang(p, haeuser(p, f1), (f1, ast, aula, h1, f1)); p.bau(); fertig(p, 'ARK-010', 0, 'innen_akademie_0')
    # Keller
    p = grund(12, True); f1, f2 = flure(p, 'dunkel')
    alt = p.raum(bx(110, 150, 364, 328), 'dunkel', 'ARK-017', lambda s, g: (s.regale(g, 4), s.truhe(g.bounds[0]+20, g.bounds[3]-12)))
    sieg = p.raum(okt(500, Y(170), 76), 'metall', 'ARK-036', lambda s, g: (s.kreis(500, Y(170), 50, '#2f9db0', 7), s.kristall(500, Y(170), 11)))
    schl = p.raum(bx(440, 282, 560, 328), 'metall', 'ARK-035', lambda s, g: [s.line(LineString([(x, g.bounds[1]), (x, g.bounds[3])]), hx('#b98a4a'), 3.4) for x in (478, 522)])
    gez = p.raum(bx(636, 150, 890, 328), 'stein', 'ARK-002', lambda s, g: (s.boden(affinity.scale(Point(cen(g)).buffer(1), 88, 60), 'wasser'), s.line(affinity.scale(Point(cen(g)).buffer(1), 88, 60), INK, 1.6), [s.obj(Point(cen(g)[0]+88*math.cos(a), cen(g)[1]+60*math.sin(a)).buffer(9, 3), hx('#9d9483')) for a in np.arange(0, 6.2, math.pi/6)], s.obj(Point(cen(g)).buffer(13, 3), hx('#b7ad99'))))
    anti = p.raum(bx(110, 400, 230, 598), 'metall', 'ARK-071', lambda s, g: (s.fill(rr(*cen(g), 70, 120), hx('#3a3a42')), s.line(rr(*cen(g), 70, 120), hx('#c9c9d2'), 3), s.circ(*cen(g), 20, hx('#c9c9d2'), 2), s.seg(cen(g)[0]-14, cen(g)[1]-14, cen(g)[0]+14, cen(g)[1]+14, hx('#c9c9d2'), 2)))
    test = p.raum(bx(246, 400, 364, 598), 'kachel', 'ARK-003', lambda s, g: ([s.labor(cen(g)[0], g.bounds[1]+24+k*34, 70) for k in range(3)], s.kreis(cen(g)[0], g.bounds[3]-36, 24, '#a3303a', 5)))
    vert = TU(p, 'metall', 'ARK-034', lambda s, g: (s.disc(m[0], m[1], 30, hx('#b98a4a')), s.circ(m[0], m[1], 30, INK, 1.4), s.kristall(m[0], m[1], 14), [s.seg(m[0]+30*math.cos(a), m[1]+30*math.sin(a), m[0]+96*math.cos(a), m[1]+96*math.sin(a), hx('#b98a4a'), 7) or s.seg(m[0]+30*math.cos(a), m[1]+30*math.sin(a), m[0]+96*math.cos(a), m[1]+96*math.sin(a), hx('#7fe0ea'), 2) for a in np.arange(math.pi/8, 6.3, math.pi/4)]))
    kris = p.raum(bx(636, 400, 890, 598), 'erde', 'ARK-052', lambda s, g: ([s.kristall(g.bounds[0]+24+k*28+s.q.uniform(-6, 6), g.bounds[1]+34+j*46+s.q.uniform(-8, 8), s.q.uniform(5, 11), s.q.choice(['#7fe0ea', '#b79af0', '#8fe0b0', '#f0b0d0'])) for k in range(7) for j in range(3)], s.labor(cen(g)[0], g.bounds[3]-14, 120)))
    nek = p.raum(bx(110, 670, 364, 900), 'dunkel', 'ARK-046', lambda s, g: (s.kreis(*cen(g), 56, '#4f7a4a', 5), [s.sarg(g.bounds[0]+22+k*42, g.bounds[1]+26) for k in range(5)], [s.disc(cen(g)[0]+76*math.cos(a), cen(g)[1]+76*math.sin(a), 3, (.6, 1, .6)) or s.glow(cen(g)[0]+76*math.cos(a), cen(g)[1]+76*math.sin(a), 20, (.45, 1, .5), .5) for a in np.arange(.3, 6.4, math.tau/7)]))
    not_ = p.raum(bx(636, 670, 890, 900), 'stein', 'ARK-047', lambda s, g: ([s.bett(g.bounds[0]+22+k*29, g.bounds[1]+24+j*62, 0, HAUS[(k+j) % 5][3]) for k in range(7) for j in range(3)], s.truhe(cen(g)[0], g.bounds[3]-12)))
    st = p.raum(bx(446, 670, 554, 760), 'dunkel', None, lambda s, g: s.treppe(500, cen(g)[1]+6, 56, 60))
    for a, b in ((alt, f1), (schl, f1), (gez, f1), (anti, f1), (test, f1), (kris, f1), (test, f2), (nek, f2), (not_, f2), (st, f2), (schl, sieg)): p.tuer(a, b, 20)
    verb(p, f1, f2, vert); p.bau(wall='#4e463b'); fertig(p, 'ARK-010', -1, 'innen_akademie_k1')
    # Obergeschoss
    p = grund(13); f1, f2 = flure(p)
    se = [p.raum(bx(*q), 'holz', 'ARK-027', lambda s, g: (s.obj(rr(cen(g)[0], g.bounds[1]+8, 54, 5), hx('#3f5a4c')), [s.tisch(cen(g)[0]+z*24, g.bounds[1]+44+k*32, 34, 10) for z in (-1, 1) for k in range(4)])) for q in ((110, 150, 230, 328), (246, 150, 364, 328))]
    rek = p.raum(bx(380, 128, 620, 328), 'holz', 'ARK-038', lambda s, g: (s.regal(500, g.bounds[1]+7, 170), s.teppich(500, cen(g)[1]+14, 120, 90, '#5b46a0'), s.tisch(500, cen(g)[1]-14, 76, 22, 0, False), s.kamin(g.bounds[0]+8, cen(g)[1], 90), s.runde(560, g.bounds[3]-36, 13, 4), s.kristall(538, cen(g)[1]-14, 5)))
    fak = p.raum(bx(636, 150, 890, 328), 'marmor', 'ARK-012', lambda s, g: ([s.kreis(g.bounds[0]+34+k*50, cen(g)[1]-26, 19, k_, 5) for k, k_ in enumerate(('#a3303a', '#2f7f93', '#5b46a0', '#4b7134'))], [s.tisch(g.bounds[0]+34+k*50, cen(g)[1]+36, 34, 14) for k in range(4)]))
    def gale(s, g):
        a, b, c_, d = g.bounds; v = box(a+52, b+46, c_-52, d-46); s.fill(v, hx('#a4977b')); [s.tisch(v.bounds[0]+24+k*40, cen(v)[1], 26, 12, 0, False) for k in range(3)]; s.fill(v, INK, .34); s.line(v, hx('#7a4a24'), 3.4); [s.regal(cen(g)[0], y, c_-a-20) for y in (b+7, d-7)]; [s.regal(x, cen(g)[1], d-b-50, 90) for x in (a+7, c_-7)]
    bib = p.raum(bx(110, 400, 364, 598), 'holz', 'ARK-015', gale)
    reso = TU(p, 'metall', 'ARK-030', lambda s, g: ([s.circ(m[0], m[1], r, hx('#2f9db0'), 1.4, .8) for r in (22, 40, 58, 76)], s.kristall(m[0], m[1], 15, '#b79af0'), [s.obj(rr(m[0]+76*math.cos(a), m[1]+76*math.sin(a), 8, 22, math.degrees(a)), hx('#b98a4a')) for a in np.arange(0, 6.2, math.pi/4)]))
    mra = p.raum(bx(636, 400, 754, 491), 'kachel', 'ARK-032', lambda s, g: (s.labor(cen(g)[0], g.bounds[1]+20, 78), s.obj(rr(cen(g)[0], g.bounds[3]-24, 50, 20), hx('#b98a4a')), s.circ(cen(g)[0], g.bounds[3]-24, 7, INK, 1)))
    mar = p.raum(bx(636, 507, 754, 598), 'holz', 'ARK-033', lambda s, g: s.regale(g, 2)); vgl = p.raum(bx(770, 400, 890, 598), 'kachel', 'ARK-031', lambda s, g: ([s.labor(cen(g)[0]+z*24, cen(g)[1], 120, 90) for z in (-1, 1)],))
    kart = p.raum(bx(110, 670, 364, 900), 'mosaik', 'ARK-055', lambda s, g: ([s.obj(rr(g.bounds[0]+44+k*66, g.bounds[1]+52+j*82, 50, 60), hx('#efe3c4')) or s.line(LineString(smooth([(g.bounds[0]+24+k*66+t*8, g.bounds[1]+52+j*82+s.q.uniform(-16, 16)) for t in range(6)], 5)), hx(s.q.choice(['#2f7f93', '#a3303a', '#4b7134'])), 1.6) or s.glow(g.bounds[0]+44+k*66, g.bounds[1]+52+j*82, 34, (.5, .9, .8), .22) for k in range(3) for j in range(2)],))
    exp = p.raum(bx(636, 670, 890, 777), 'holz', 'ARK-103', lambda s, g: (s.regale(g, 1), s.truhe(g.bounds[0]+26, g.bounds[3]-14), s.truhe(g.bounds[0]+56, g.bounds[3]-14), s.tisch(cen(g)[0]+40, g.bounds[3]-18, 60, 12, 0, False)))
    obs = p.raum(bx(636, 793, 890, 900), 'holz', 'ARK-104', lambda s, g: (s.regal(cen(g)[0], g.bounds[1]+7, 180), s.disc(cen(g)[0], cen(g)[1]+8, 28, hx('#2c3a5e')), s.circ(cen(g)[0], cen(g)[1]+8, 28, hx('#b98a4a'), 3), [s.disc(cen(g)[0]+s.q.uniform(-20, 20), cen(g)[1]+8+s.q.uniform(-16, 16), 1.1, (1, 1, .8)) for _ in range(18)], [s.obj(rr(cen(g)[0]+z*70, cen(g)[1]+10, 44, 28), hx('#efe3c4')) for z in (-1, 1)]))
    for a, b in ((se[0], f1), (se[1], f1), (rek, f1), (fak, f1), (bib, f1), (bib, f2), (mra, f1), (mra, mar), (mar, f2), (vgl, f1), (vgl, f2), (kart, f2), (exp, f2), (exp, obs)): p.tuer(a, b, 20)
    verb(p, f1, f2, reso); hang(p, haeuser(p, f1, False), (f1, se[1], rek, fak, f1)); h = bx(386, 676, 614, 896); p.bau(bx(440, 912, 560, 986)); p.boden(h, 'gras'); p.line(h, INK, 1); p.brunnen(500, cen(h)[1], 30); [p.baum(500+a*70, cen(h)[1]+b*70, 15) for a in (-1, 1) for b in (-1, 1)]; fertig(p, 'ARK-010', 1, 'innen_akademie_1')
    # Dachgeschoss
    p = grund(14); f1, f2 = flure(p)
    eri = p.raum(bx(110, 150, 364, 328), 'holz', 'ARK-009', lambda s, g: (s.regale(g, 2), [s.kristall(g.bounds[0]+24+k*28, g.bounds[3]-20, 5, '#b79af0') for k in range(7)]))
    sti = p.raum(okt(500, Y(228), 88), 'dunkel', 'ARK-061', lambda s, g: ([s.circ(500, Y(228), r, (1, 1, 1), .8, .35) for r in range(14, 80, 13)], s.fill(Point(500, Y(228)).buffer(11), hx('#efe6d0')), s.circ(500, Y(228), 11, INK, 1)))
    kur = p.raum(bx(636, 150, 890, 328), 'holz', 'ARK-065', lambda s, g: ([s.obj(rr(g.bounds[0]+26+k*41, g.bounds[1]+24+j*50, 24, 18), hx('#cfe3e6')) or s.disc(g.bounds[0]+26+k*41, g.bounds[1]+24+j*50, s.q.uniform(3, 6), hx(s.q.choice(AL))) for k in range(5) for j in range(3)],))
    ung = p.raum(bx(110, 400, 364, 598), 'holz', 'ARK-045', lambda s, g: ([(s.c.arc(*cen(g), r, math.radians(a), math.radians(a+62)), s.rgb(hx('#6f4a2b')), s.c.set_line_width(9), s.c.stroke(), s.c.arc(*cen(g), r, math.radians(a), math.radians(a+62)), s.rgb(hx(k)), s.c.set_line_width(5), s.c.set_dash([2.4, .8]), s.c.stroke(), s.c.set_dash([])) for r, k in ((80, '#33558a'), (58, '#a3303a')) for a in range(14, 360, 90)], s.runde(*cen(g), 15, 5), s.glow(*cen(g), 50, (.7, .6, 1), .3)))
    nex = TU(p, 'metall', 'ARK-105', lambda s, g: (s.glow(m[0], m[1], 96, (.4, .9, 1), .6), [s.circ(m[0], m[1], r, hx(k), w) for r, k, w in ((80, '#b98a4a', 5), (62, '#2f9db0', 2), (44, '#b98a4a', 3))], s.kristall(m[0], m[1], 22), [s.disc(m[0]+80*math.cos(a), m[1]+80*math.sin(a), 6, hx(HAUS[k][3])) or s.circ(m[0]+80*math.cos(a), m[1]+80*math.sin(a), 6, INK, 1) for k, a in enumerate(np.arange(-math.pi/2, 4.6, math.tau/5)[:5])]))
    spi = p.raum(bx(636, 400, 890, 598), 'marmor', 'ARK-049', lambda s, g: ([s.spiegel(g.bounds[0]+18+k*22, y, 0) for k in range(9) for y in (g.bounds[1]+7, g.bounds[3]-7)], [s.spiegel(cen(g)[0]+(k-2.5)*32, cen(g)[1]+(18 if k % 2 else -18), 45 if k % 2 else -45) for k in range(6)], [s.spiegel(cen(g)[0]+(k-2)*32, cen(g)[1]+(56 if k % 2 else -56), -45 if k % 2 else 45) for k in range(5)]))
    wel = p.raum(bx(110, 670, 364, 900), 'mosaik', 'ARK-066', lambda s, g: [(s.glow(x, y, 26, hx(k), .4), s.obj(rr(x, y+15, 18, 8), hx('#8c5f38')), s.disc(x, y, 14, hx(k)), s.fill(affinity.rotate(affinity.scale(Point(x-3, y-2).buffer(1), 7, 4), 30), hx('#dbe8b8'), .8), s.circ(x, y, 14, INK, 1), s.disc(x-5, y-6, 2.6, (1, 1, 1), .8)) for (x, y), k in zip([(g.bounds[0]+34+i*50+(j % 2)*22, g.bounds[1]+36+j*50) for j in range(4) for i in range(4 - j % 2)], ['#2f7f93', '#4b7134', '#5b46a0', '#a3701b', '#33558a', '#8b3a72', '#2f7f93', '#6f8f45', '#95561f', '#33558a', '#4b7134', '#5b46a0', '#a3303a', '#2f7f93'])])
    for a, b in ((eri, f1), (kur, f1), (ung, f1), (ung, f2), (spi, f1), (spi, f2), (wel, f2)): p.tuer(a, b, 20)
    v = p.raum(bx(474, 322, 526, 328), 'stein'); p.R.pop(); s_ = p.raum(LineString([(500, Y(228)+82+14), (500, f1.bounds[1]-14)]).buffer(12, cap_style=2), 'stein') if f1.bounds[1]-14 > Y(228)+82+18 else None
    if s_ is not None: p.tuer(s_, f1, 16); p.tuer(s_, sti, 16)
    else: p.tuer(sti, f1, 18)
    verb(p, f1, f2, nex); D_ = unary_union([kreis(x, y, 66) for _, x, y, _ in HAUS]+[bx(630, 664, 896, 906), bx(440, 912, 560, 986)]); p.bau(D_); h = bx(386, 676, 614, 896); p.boden(h, 'gras'); p.line(h, INK, 1); p.brunnen(500, cen(h)[1], 30); [p.baum(500+a*70, cen(h)[1]+b*70, 15) for a in (-1, 1) for b in (-1, 1)]; fertig(p, 'ARK-010', 2, 'innen_akademie_2')
if __name__ == '__main__':
    W = sys.argv[1:] or ['palast', 'tempel', 'akademie']; [globals()[w]() for w in W]
    if len(W) == 3: json.dump(OUT, open('gebaeude.json', 'w'))
