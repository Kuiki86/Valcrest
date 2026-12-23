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
            c.save(); c.translate(*lage.off(z)); c.rectangle(l, b-ry, a+rx-l, 2*ry); c.clip(); f(); c.restore()
    TODO.append(go); return f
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

# ---- Arkanum: academy with ring tower, five halls, lake ----
need(GR['academy'])
AX, AY = 834, 196
HALLS = {'ARK-004':(770,150,hx('#b0573f')),'ARK-005':(796,118,hx('#4f86a8')),'ARK-006':(838,104,hx('#8b93ab')),'ARK-007':(880,118,hx('#6f8f5a')),'ARK-008':(908,150,hx('#5d4f86'))}
@later
def academy():
    g = GR['academy']
    for r in (30, 38): circ(AX, AY, r, INK, .4, .6)
    disc(AX, AY, 30, hx('#e2d8bf')); circ(AX, AY, 30, INK, .5)
    for k, (hx_, hy, col) in HALLS.items(): seg(AX, AY, hx_, hy, INK, 4.4, .55); seg(AX, AY, hx_, hy, ST, 3.4)
    for a in range(0, 360, 60): house(rrect(AX+22*math.cos(math.radians(a)), AY+22*math.sin(math.radians(a)), 9, 17, a), VIOLET, 3)
    disc(AX, AY, 15, hx('#e9e0c8')); circ(AX, AY, 15, INK, .5); spire(AX, AY, 10.5, VIOLET, 11)
    glow(AX, AY, 30, (.45, .85, .95), .5);
    for r, w in ((13.4, 1.1), (17, .5)): circ(AX, AY, r, (.32, .74, .86), w, .95)
    for q in range(0, 360, 45): disc(AX+13.4*math.cos(math.radians(q)), AY+13.4*math.sin(math.radians(q)), 1, (.75, .96, 1))
    for k, (x, y, col) in HALLS.items():
        rot = math.degrees(math.atan2(y-AY, x-AX))+90
        if k == 'ARK-004':
            for r in (0, 60, 120): house(rrect(x, y, 24, 7, rot+r), col, 3)
            spire(x, y, 5, col, 4)
        elif k == 'ARK-005':
            f = affinity.rotate(affinity.scale(Point(x, y).buffer(1), 13, 9), rot); cast(f, 3); fill(f, col); line(f, INK, .6); disc(x, y, 5, WATER); circ(x, y, 5, INK, .4);
            for t in range(0, 360, 30): seg(x+6*math.cos(math.radians(t)), y+5*math.sin(math.radians(t)), x+10*math.cos(math.radians(t)), y+8*math.sin(math.radians(t)), INK, .22, .5)
        elif k == 'ARK-006':
            house(rrect(x, y, 22, 8, rot), col, 3); house(rrect(x, y, 8, 22, rot), col, 3); spire(x, y, 5.6, shade(col, 1.12), 7)
        elif k == 'ARK-007':
            house(rrect(x, y, 22, 18, rot), hx('#8b7350'), 3); f = rrect(x, y, 13, 10, rot); fill(f, LAWN); line(f, INK, .4); tree(x, y, 5.2)
        else:
            f = Point(x, y).buffer(12).difference(Point(x+6, y-5).buffer(9)); cast(f, 3); fill(f, col); line(f, INK, .6); spire(x-6, y+6, 4, shade(col, 1.15), 4)
    # library tower, observatory, greenhouse, menagerie, baths, arena, workshops
    spire(772, 208, 10, shade(VIOLET, .9), 8); circ(772, 208, 13, INK, .4, .7); spire(772, 232, 6, hx('#3f3a63'), 5)
    house(rrect(890, 200, 20, 12, 10), hx('#8b93ab'), 3); dome(900, 226, 7.5, hx('#7fa0b0'))
    for q in ((790, 262, 26, 9, -8), (788, 275, 26, 9, -8)):
        f = rrect(*q); cast(f, 1.5); fill(f, hx('#b9d6cf')); line(f, INK, .5)
        for t in np.linspace(-11, 11, 7): seg(q[0]+t, q[1]-4.5, q[0]+t, q[1]+4.5, INK, .25, .5)
    f = affinity.scale(Point(912, 262).buffer(1), 13, 10); fill(f, hx('#e6d9b6')); line(f, INK, .6); line(affinity.scale(f, .62, .62), INK, .4);
    house(rrect(838, 262, 24, 11, 4), hx('#7f7a97'), 3); house(rrect(862, 246, 10, 16, 4), hx('#7f7a97'), 3); house(rrect(868, 274, 17, 9, -6), hx('#8c6b52'), 2.5); dome(812, 236, 5.5, hx('#8fb0ad')); house(rrect(768, 312, 15, 10, 14), hx('#7f8a93'), 2.5)
    water(lake, 3)
    for k in range(7): a = k*math.tau/7; disc(864+27*math.cos(a), 319+19*math.sin(a), 1.7, (.5, .85, .92)); circ(864+27*math.cos(a), 319+19*math.sin(a), 1.7, INK, .35)
    keep = unary_union([Point(AX, AY).buffer(42), lake.buffer(4), rrect(790, 268, 32, 28), rrect(850, 260, 60, 38), Point(772, 218).buffer(24), Point(905, 214).buffer(24), Point(912, 262).buffer(15), Point(768, 312).buffer(11)]+[Point(x, y).buffer(15) for x, y, _ in HALLS.values()]+[LineString([(AX, AY), (x, y)]).buffer(4) for x, y, _ in HALLS.values()])
    wood(g.difference(keep), .007, 1.8, 3.1, GREEN+[hx('#b98fa8'), hx('#a987a6')])
    gate(774, 362, 24, '')
LM.update({k: v[:2] for k, v in HALLS.items()})
LM.update({'ARK-010':(834,196),'ARK-013':(772,208),'ARK-014':(772,232),'ARK-037':(900,226),'ARK-053':(884,206),'ARK-022':(790,262),'ARK-021':(788,284),'ARK-024':(912,262),'ARK-050':(838,262),'ARK-051':(862,244),'ARK-057':(868,274),
 'ARK-058':(812,236),'ARK-070':(768,312),'ARK-001':(864,319),'ARK-041':(774,362),'ARK-040':(766,372),'ARK-064':(926,204),'ARK-028':(850,218),'ARK-029':(818,216),'ARK-056':(930,236),'ARK-105':(834,182),'ARK-106':(860,200),'ARK-075':(810,196),
 'ARK-048':(916,300),'ARK-059':(808,304),'ARK-063':(746,262),'ARK-067':(842,232),'ARK-073':(822,282),'ARK-023':(766,284),'ARK-069':(926,180),'ARK-039':(834,214),'ARK-025':(884,244)})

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
