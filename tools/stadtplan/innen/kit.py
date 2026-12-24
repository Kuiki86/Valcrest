"""Drawing kit for floor plans and tunnels: parchment, ink, watercolour. Plan units 1000 x 1280."""
import math, random
import numpy as np, cairocffi as C
from PIL import Image, ImageFilter
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union, nearest_points
from shapely import affinity
HG = 1280; INK = (.20, .145, .095)
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
def shade(c, f): return tuple(max(0, min(1, x*f)) for x in c)
def mix(a, b, t): return tuple(x+(y-x)*t for x, y in zip(a, b))
class Blatt:
    def __init__(s, w, bg):
        s.w = w; s.h = int(w*HG/1000); s.srf = C.ImageSurface(C.FORMAT_ARGB32, s.w, s.h); s.c = c = C.Context(s.srf); c.scale(w/1000, w/1000); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_cap(C.LINE_CAP_ROUND); s.rgb(bg); c.paint()
    def rgb(s, col, a=1): s.c.set_source_rgba(*col, a)
    def ring(s, p, close=True):
        s.c.move_to(*p[0]); [s.c.line_to(*q) for q in p[1:]]
        if close: s.c.close_path()
    def path(s, g):
        for p in getattr(g, 'geoms', [g]):
            if p.is_empty or p.geom_type != 'Polygon': continue
            s.ring(p.exterior.coords); [s.ring(i.coords) for i in p.interiors]
    def fill(s, g, col, a=1): s.path(g); s.c.set_fill_rule(C.FILL_RULE_EVEN_ODD); s.rgb(col, a); s.c.fill()
    def line(s, g, col, w, a=1, dash=None):
        for p in getattr(g, 'geoms', [g]):
            if p.is_empty: continue
            if p.geom_type == 'Polygon': s.path(p)
            elif p.geom_type == 'LineString': s.ring(p.coords, False)
        s.rgb(col, a); s.c.set_line_width(w); s.c.set_dash(dash or []); s.c.stroke(); s.c.set_dash([])
    def seg(s, x1, y1, x2, y2, col=INK, w=1, a=1): s.c.move_to(x1, y1); s.c.line_to(x2, y2); s.rgb(col, a); s.c.set_line_width(w); s.c.stroke()
    def disc(s, x, y, r, col, a=1): s.c.arc(x, y, r, 0, math.tau); s.rgb(col, a); s.c.fill()
    def circ(s, x, y, r, col=INK, w=1, a=1): s.c.arc(x, y, r, 0, math.tau); s.rgb(col, a); s.c.set_line_width(w); s.c.stroke()
    def glow(s, x, y, r, col, a=.6):
        g = C.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0); s.c.set_source(g); s.c.arc(x, y, r, 0, 7); s.c.fill()
    def clip(s, g): s.c.save(); s.path(g); s.c.set_fill_rule(C.FILL_RULE_EVEN_ODD); s.c.clip()
    def off(s): s.c.restore()
    def obj(s, g, col, w=.9, sh=2.2): s.fill(affinity.translate(g, sh, sh), INK, .22); s.fill(g, col); s.line(g, INK, w)
    def save(s, name, limit=560, q=84, grain=6):
        a = np.frombuffer(bytes(s.srf.get_data()), np.uint8).reshape(s.h, s.srf.get_stride()//4, 4)[:, :s.w, 2::-1].astype(np.int16); r = np.random.default_rng(3)
        n = np.asarray(Image.fromarray((r.random((s.h//3, s.w//3))*255).astype(np.uint8)).resize((s.w, s.h), Image.BICUBIC), np.int16)-128; a = np.clip(a+(n[..., None]*grain//128), 0, 255).astype(np.uint8); im = Image.fromarray(a); import io
        while True:
            b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
            if len(b.getvalue()) < limit*1024: break
            q -= 4
        open(name, 'wb').write(b.getvalue()); im.save(name.replace('.webp', '.png')); print(name, im.size, len(b.getvalue())//1024, 'KB q', q)
def rr(cx, cy, w, h, rot=0): return affinity.rotate(box(cx-w/2, cy-h/2, cx+w/2, cy+h/2), rot, origin=(cx, cy))
def okt(x, y, r): return Polygon([(x+r*math.cos(math.radians(a+22.5)), y+r*math.sin(math.radians(a+22.5))) for a in range(0, 360, 45)])
def smooth(p, n=6):
    P = [np.array(q, float) for q in p]; o = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+[tuple(P[-1])]
