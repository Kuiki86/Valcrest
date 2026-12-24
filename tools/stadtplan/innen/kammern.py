"""Chambers below the city: outline and furniture of every underground place."""
import json, pickle, re, sys, networkx as nx
from kit import *
sys.path.insert(0, '../v2'); V = pickle.load(open('../v2/stadt.pkl', 'rb'))
O = [json.loads(l.strip().rstrip(',')) for l in open(sys.argv[1]+'/data/locations/orte.js', encoding='utf8') if l.startswith('{"id"')]
GR = {'TIE-001': 21, 'TIE-019': 24, 'TIE-005': 20, 'TIE-020': 0, 'TIE-018': 19, 'TIE-014': 20, 'TIE-009': 15, 'TIE-101': 18, 'TIE-023': 16, 'TIE-010': 24, 'TIE-021': 24, 'TIE-025': 34, 'TIE-024': 34, 'TIE-022': 22, 'TIE-012': 18, 'TIE-026': 20, 'TIE-011': 24, 'TIE-030': 26, 'TIE-034': 28, 'TIE-033': 26, 'TIE-031': 26, 'TIE-029': 22, 'TIE-028': 21, 'TIE-036': 17, 'TIE-035': 18, 'TIE-032': 17, 'TIE-102': 19}
def kammer(u, o):
    x, y, i = o['x'], o['y'], o['id']; r = GR.get(i, 12)
    if i == 'TIE-020': return rr(x, y, 78, 30, -12)
    if i in ('TIE-005', 'TIE-010', 'TIE-018', 'TIE-101', 'TIE-023', 'TIE-014'): return rr(x, y, r*2.1, r*1.7)
    if i in ('TIE-025', 'TIE-024', 'TIE-029'): q = random.Random(i); return Polygon(smooth([(x+r*q.uniform(.8, 1.2)*1.15*math.cos(a), y+r*q.uniform(.8, 1.2)*math.sin(a)) for a in np.linspace(0, math.tau, 11)][:-1]+[(x+r*1.1, y)], 5)).buffer(1)
    if u == 3: return okt(x, y, r) if i in ('TIE-034', 'TIE-035', 'TIE-102', 'TIE-028') else rr(x, y, r*2, r*1.7)
    return Point(x, y).buffer(r) if r > 13 or u == 2 else rr(x, y, 23, 18)
def innen(b, u, o, g, q):
    x, y, i = o['x'], o['y'], o['id']; r = GR.get(i, 12); m = g.bounds; WS = hx('#3f7f79')
    def kiste(X, Y, s=4.4): b.obj(rr(X, Y, s, s, q.uniform(-12, 12)), hx('#9a6a3c'), .4, .8); b.seg(X-s*.4, Y-s*.4, X+s*.4, Y+s*.4, INK, .3)
    def lampe(X, Y, k=(1, .75, .35)): b.glow(X, Y, 11, k, .65); b.disc(X, Y, 1.1, mix(k, (1, 1, 1), .5))
    def pf(X, Y, s=2.2): b.disc(X+.7, Y+.8, s, INK, .3); b.disc(X, Y, s, hx('#d6cfb8')); b.circ(X, Y, s, INK, .4)
    def tis(X, Y, w=9, h=4.4): [b.disc(X+k*3.2, Y+z*(h/2+1.7), 1.2, hx('#a9774a')) for k in (-1, 0, 1) for z in (-1, 1)]; b.obj(rr(X, Y, w, h), hx('#8c5f38'), .4, .7)
    if u == 1: b.fill(g, hx('#aba389')); [b.seg(m[0], k, m[2], k, INK, .3, .25) for k in np.arange(m[1], m[3], 4.6)]
    if i == 'TIE-001': b.fill(rr(x, y+4, 50, 9), WS); [b.obj(rr(x-9+k*2.4, y-10, 2, 13), hx('#cdbf9d'), .3, .3) for k in range(8)]; [lampe(x+a, y-3) for a in (-17, 17)]
    elif i == 'TIE-019': b.fill(g.buffer(-3), WS); [b.circ(x, y, k, hx('#a9ddd0'), .5, .5) for k in (6, 12, 17)]; [pf(x+a, y+c) for a in (-13, -4.5, 4.5, 13) for c in (-11, 0, 11)]
    elif i == 'TIE-005': [tis(x+a, y+c) for a in (-12, 0, 12) for c in (-8, 8)]; b.fill(rr(x, y, 34, 5), hx('#8e3b3f')); [lampe(x+a, y) for a in (-15, 0, 15)]
    elif i == 'TIE-006': [tis(x+a, y+c, 7, 3.6) for a in (-5, 5) for c in (-4, 4)]; lampe(x, y)
    elif i == 'TIE-020':
        c = b.c; c.save(); c.translate(x, y); c.rotate(math.radians(-12)); [b.seg(k, 1, k, 12, hx('#5b4129'), 1.6) for k in range(-38, 40, 5)]; [b.seg(-40, z, 40, z, hx('#d3d3cc'), .9) for z in (3.4, 9.6)]; b.fill(rr(0, -7, 78, 13), hx('#c3b995')); b.line(rr(0, -7, 78, 13), INK, .5); [b.obj(rr(k, -7, 8, 3), hx('#8c5f38'), .4, .5) for k in (-24, 0, 24)]; b.obj(rr(20, 6.5, 26, 8), hx('#8a5a3c'), .6, .8); [b.fill(rr(12+k*8, 6.5, 5, 4), hx('#f2d68a')) for k in range(3)]; c.restore(); lampe(x-12, y-4)
    elif i == 'TIE-018': b.fill(rr(x, y+10, 60, 7), WS); [(b.disc(x+a, y-2, 8, hx('#b98a4a')), b.circ(x+a, y-2, 8, INK, .6), [b.seg(x+a, y-2, x+a+8*math.cos(t), y-2+8*math.sin(t), INK, .6) for t in np.arange(0, 6.2, .785)], b.disc(x+a, y-2, 2, hx('#6f4a2b'))) for a in (-10, 9)]; b.seg(x-18, y-12, x+18, y-12, hx('#b98a4a'), 2.6)
    elif i == 'TIE-014': b.fill(rr(x, y, 60, 13), WS); [b.obj(rr(x+a, y, 3, 17), hx('#6f4a2b'), .5, .7) or b.disc(x+a, y-11, 2.6, hx('#b98a4a')) or b.circ(x+a, y-11, 2.6, INK, .4) for a in (-11, 0, 11)]
    elif i == 'TIE-009': [b.disc(x+q.uniform(-9, 9), y+q.uniform(-7, 7), q.uniform(3, 7), hx(q.choice(['#7fc24a', '#96d65a', '#63a83a'])), .85) for _ in range(16)]; b.glow(x, y, 20, (.6, 1, .35), .45); [b.disc(x+q.uniform(-8, 8), y+q.uniform(-6, 6), 1.1, (.95, 1, .8), .8) for _ in range(8)]
    elif i == 'TIE-101': [b.obj(rr(x+a, y+c, 9, 6), hx(k), .5, .8) for (a, c), k in zip(((-12, -8), (0, -9), (12, -8), (-12, 8), (12, 8)), ('#a3303a', '#86661a', '#33558a', '#4b7134', '#8b3a72'))]; lampe(x, y+2); lampe(x-6, y+9)
    elif i == 'TIE-023': b.fill(rr(x+9, y, 11, 60), WS); [kiste(x-11+(k % 3)*5, y-8+(k//3)*5) for k in range(8)]; bo = affinity.scale(Point(x+9, y).buffer(1), 3, 8); b.obj(bo, hx('#8c6b52'), .5, .6)
    elif i == 'TIE-002': b.fill(g, WS); [b.seg(m[0], y+k*4, m[2], y+k*4+1, hx('#a9ddd0'), .5, .6) for k in (-1, 0, 1)]; [b.obj(rr(x-8+k*5.5, y+(k % 2)*3, 4, 2.4, 10*k), hx('#8c5f38'), .3, .3) for k in range(4)]
    elif i in ('TIE-037', 'TIE-038'): [b.disc(x-7+k*3.6, y+(1.4 if k % 2 else -1.4), .9, INK, .7) for k in range(5)]; lampe(x+6, y-4)
    elif i == 'TIE-004': b.obj(rr(x, y, 9, 5), hx('#8c5f38'), .4, .7); b.fill(rr(x, y-6, 14, 2.6), hx('#33558a')); lampe(x+6, y)
    elif i == 'TIE-007': [kiste(x-6+k*4.6, y-3, 3.8) for k in range(3)]; [b.disc(x+q.uniform(-6, 6), y+4+q.uniform(-1.5, 1.5), .9, hx('#e8c453')) for _ in range(16)]
    elif i in ('TIE-003', 'TIE-008'): [pf(x+a, y+c, 1.7) for a in (-7, 7) for c in (-5, 5)]; lampe(x, y)
    # catacombs
    elif i == 'TIE-010': b.fill(rr(x, y, 9, 60), hx('#cbbd97')); [b.obj(rr(x+a, y+c, 7, 12), hx('#cfc8b8'), .5, .8) or b.seg(x+a, y+c-4, x+a, y+c+3, INK, .5) or b.seg(x+a-2, y+c-2, x+a+2, y+c-2, INK, .5) for a in (-17, 17) for c in (-10, 8)]; [b.obj(rr(x-8+k*2.3, y-14, 1.9, 9), hx('#cdbf9d'), .3, .2) for k in range(7)]; [lampe(x+a, y) for a in (-8, 8)]
    elif i == 'TIE-021': [b.obj(rr(x-16+k*8, y-13+j*8.6, 4, 5.6), hx('#cfc8b8'), .4, .7) for k in range(5) for j in range(4)]; lampe(x, y)
    elif i == 'TIE-025': b.fill(g.buffer(-2), hx('#10181c')); [b.line(g.buffer(-k), hx('#6f8f98'), .5, .5) for k in (4, 8, 13, 19)]; b.glow(x+6, y-4, 16, (.4, .6, .75), .35)
    elif i == 'TIE-024': b.fill(g, hx('#4d5a3c')); [(lambda X, Y, s, k: (b.glow(X, Y, s*3.2, hx(k), .4), b.disc(X+.6, Y+.8, s, INK, .3), b.disc(X, Y, s, hx(k)), b.disc(X-s*.3, Y-s*.3, s*.3, (1, 1, 1), .7), b.circ(X, Y, s, INK, .35)))(x+q.uniform(-34, 34), y+q.uniform(-30, 30), q.uniform(1.8, 5), q.choice(['#7fe0c0', '#8fb0f0', '#c79af0', '#e0a06a'])) for _ in range(46)]
    elif i == 'TIE-022': [b.obj(rr(x+15*math.cos(a), y+15*math.sin(a), 6, 6), hx('#c4b99d'), .4, .8) or b.disc(x+15*math.cos(a), y+15*math.sin(a), 2, hx('#efe8d6')) or b.circ(x+15*math.cos(a), y+15*math.sin(a), 2, INK, .35) for a in np.arange(0, 6.2, math.pi/5)]; lampe(x, y)
    elif i == 'TIE-012': [b.obj(rr(x-10+k*10, y+c, 8, 7), hx('#9d8b66'), .5, .9) for k in range(3) for c in (-10, 10)]; b.fill(rr(x, y, 40, 7), hx('#cbbd97'))
    elif i == 'TIE-026': b.fill(g, WS, .75); b.obj(rr(x, y, 16, 16, 24), hx('#a89d86'), .7, 1.2); b.disc(x, y, 5, hx('#b98a4a')); b.circ(x, y, 5, INK, .6); b.circ(x, y, 2.6, INK, .4)
    elif i == 'TIE-027': b.disc(x, y, 9, hx('#0c0a09')); [b.seg(x-9+k*3, y-9, x-9+k*3, y+9, hx('#b9b9b0'), 1) for k in range(7)]
    elif i == 'TIE-013': [b.seg(x-8, y-6+k*4, x+8, y-5+k*4, hx('#8c5f38'), 2) for k in range(4)]; b.seg(x-7, y+7, x+7, y-7, hx('#8c5f38'), 2)
    elif i in ('TIE-015', 'TIE-016', 'TIE-017'): 
        if i == 'TIE-017': [(b.disc(x+a, y+c, 4, hx('#b98a4a')), b.circ(x+a, y+c, 4, INK, .5), b.disc(x+a, y+c, 1.2, INK)) for a, c in ((-4, -2), (4, 3))]
        else: [b.seg(x+a, y-8, x+a, y+8, hx('#8c5f38'), 1.6) for a in (-6, 6)]; b.seg(x-7, y-6, x+7, y-6, hx('#8c5f38'), 1.6); lampe(x, y)
    # ruins
    elif i == 'TIE-034': [b.circ(x, y, k, hx('#8ff0f0'), .9, .8) for k in (8, 14, 20)]; b.glow(x, y, 30, (.4, .95, 1), .7); b.disc(x, y, 6, (.85, 1, 1)); [b.seg(x+8*math.cos(a), y+8*math.sin(a), x+26*math.cos(a), y+26*math.sin(a), hx('#8ff0f0'), .7, .7) for a in np.arange(0, 6.2, math.pi/4)]
    elif i == 'TIE-030': [b.obj(rr(x+a, y+c, 18, 3.2), hx('#55646a'), .4, .8) or [b.disc(x+a-7+k*2.8, y+c, .8, hx('#8ff0f0')) for k in range(6)] for a in (-12, 12) for c in (-15, -7.5, 0, 7.5, 15)]
    elif i == 'TIE-033': [b.obj(rr(x-18+k*9, y+j*11, 7, 7), hx('#b9b7a2'), .5, .9) for k in range(5) for j in (-1, 1) if q.random() < .85]; b.disc(x, y, 3.4, hx('#8ff0f0')); b.circ(x, y, 3.4, INK, .5)
    elif i == 'TIE-031': [(b.disc(x+a, y+c, 6, hx('#b98a4a')), b.circ(x+a, y+c, 6, INK, .6), b.circ(x+a, y+c, 3.4, INK, .4), b.disc(x+a, y+c, 1.3, hx('#8ff0f0'))) for a in (-15, 0, 15) for c in (-9, 9)]
    elif i == 'TIE-029': b.fill(g, hx('#3a4650')); [(lambda X, Y, s, k: (b.glow(X, Y, s*2.4, hx(k), .5), b.obj(Polygon([(X, Y-s*1.4), (X+s*.6, Y-s*.2), (X+s*.4, Y+s), (X-s*.4, Y+s), (X-s*.6, Y-s*.2)]), hx(k), .35, .6)))(x+q.uniform(-20, 20), y+q.uniform(-17, 17), q.uniform(2.4, 5), q.choice(['#7fe0ea', '#b79af0', '#a8f0d0'])) for _ in range(22)]
    elif i == 'TIE-028': b.fill(g, hx('#3a3340')); [b.obj(rr(x+14*math.cos(a), y+14*math.sin(a), 4.6, 4.6, math.degrees(a)), hx('#8d8a92'), .4, .7) for a in np.linspace(0, math.tau, 13, endpoint=False)]; b.disc(x, y, 5, (0, 0, 0)); b.circ(x, y, 6.4, hx('#b06ad0'), 1); b.glow(x, y, 17, (.6, .25, .8), .5)
    elif i == 'TIE-036': b.fill(g, hx('#0b0f12')); b.fill(rr(x-7, y, 22, 8), hx('#9fb0ac')); b.line(rr(x-7, y, 22, 8), INK, .6); [b.obj(rr(x+7+k*4, y+q.uniform(-4, 4), 2.6, 2.2, 30*k), hx('#9fb0ac'), .3, .3) for k in range(3)]
    elif i == 'TIE-035': [b.disc(x+13*math.cos(a), y+13*math.sin(a), 1.8, hx('#8ff0f0')) or b.circ(x+13*math.cos(a), y+13*math.sin(a), 1.8, INK, .4) for a in np.linspace(-1.57, 4.71, 13, endpoint=False)]; b.disc(x, y, 8, hx('#1b2428')); b.seg(x, y-8, x, y+8, hx('#8ff0f0'), .7)
    elif i == 'TIE-032': b.obj(rr(x, y, 17, 5), hx('#55646a'), .7, 1); b.seg(x, y-2.5, x, y+2.5, INK, .6); b.circ(x, y, 1.6, hx('#8ff0f0'), .5)
    elif i == 'TIE-102': [b.circ(x, y, k, hx('#8ff0f0'), .7, .8) for k in (7, 12)]; b.obj(rr(x, y, 9, 6), hx('#c9d3d0'), .6, .8); b.glow(x, y, 18, (.4, .95, 1), .5)
    elif i == 'TIE-011': [pf(x+a, y+c, 2.6) for a in (-17, -8, 8, 17) for c in (-12, 12)]; b.fill(rr(x, y, 9, 50), hx('#b9c6c2')); b.disc(x, y, 3, hx('#8ff0f0'))
