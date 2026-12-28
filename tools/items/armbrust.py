"""Armbrust als echtes Modell (Blender/bpy, Cycles): von oben für die T-Form im Rucksack, in den Farben des gemalten Gegenstandsbilds; schräg nur zum Vergleichen.
  python tools/items/armbrust.py <Ausgabeordner> [oben|schraeg] [Bildpunkte je Feld] [Strahlen]"""
import bpy, sys, math, os
from mathutils import Vector
AUS, ART, PX, SPP = sys.argv[1], (sys.argv + ['oben'])[2], int((sys.argv + ['', '200'])[3] or 200), int((sys.argv + ['', '', '96'])[4] or 96)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
lin = lambda c: tuple((v / 255 / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c)

def stoff(n, farbe, metall=0., rau=.4, korn=None, dunkel=.3, coat=0.):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; N, V = t.nodes, t.links.new; p = N['Principled BSDF']
    p.inputs['Metallic'].default_value = metall; p.inputs['Roughness'].default_value = rau; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .22
    ko = N.new('ShaderNodeTexCoord'); ma = N.new('ShaderNodeMapping'); V(ko.outputs['Object'], ma.inputs[0]); ma.inputs['Scale'].default_value = korn or (6, 6, 6)
    r = N.new('ShaderNodeTexNoise'); r.inputs['Scale'].default_value = 2.2; r.inputs['Detail'].default_value = 9; r.inputs['Distortion'].default_value = 1.1 if korn else .3; V(ma.outputs[0], r.inputs[0])
    c = N.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .30; e[0].color = (*[v * dunkel for v in lin(farbe)], 1); e[1].position = .68; e[1].color = (*[min(1, v * 1.5) for v in lin(farbe)], 1); V(r.outputs[0], c.inputs[0])
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .12; ao.samples = 8; V(c.outputs[0], ao.inputs['Color'])
    g = N.new('ShaderNodeNewGeometry'); k = N.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].position = .50; k.color_ramp.elements[1].position = .60; V(g.outputs['Pointiness'], k.inputs[0])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'ADD'; mix.inputs[0].default_value = .35 if metall else .16; V(ao.outputs['Color'], mix.inputs[6]); V(k.outputs[0], mix.inputs[7]); V(mix.outputs[2], p.inputs['Base Color'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .35 if korn else .16; b.inputs['Distance'].default_value = .012; V(r.outputs[0], b.inputs['Height']); V(b.outputs[0], p.inputs['Normal']); return m

HOLZ = stoff('holz', (118, 66, 38), 0, .42, (16, 1.5, 9), .20, .45); HOLZ2 = stoff('holz2', (66, 32, 18), 0, .45, (18, 2, 9), .3, .3)
STAHL = stoff('stahl', (158, 166, 174), 1, .31, None, .40); GOLD = stoff('gold', (236, 178, 84), 1, .30, None, .42); EISEN = stoff('eisen', (120, 126, 134), 1, .34, None, .4)
BRONZE = stoff('bronze', (138, 98, 52), 1, .33, None, .34); LEDER = stoff('leder', (96, 58, 38), 0, .55, None, .4); SEHNE = stoff('sehne', (226, 208, 170), 0, .6, None, .6); FEDER = stoff('feder', (150, 40, 34), 0, .7, (30, 4, 4), .4)

def netz(n, v, f, m, sub=2):
    e = bpy.data.meshes.new(n); e.from_pydata(v, [], f); e.update(); o = bpy.data.objects.new(n, e); S.collection.objects.link(o); e.materials.append(m)
    for q in e.polygons: q.use_smooth = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def zug(n, W, m, ecken=2.6, k=20, sub=1):
    """Körper aus Querschnitten: W = [(Mitte, halbe Breite, halbe Höhe)], Querschnitt senkrecht zur Bahn."""
    v, f = [], []; P = [Vector(w[0]) for w in W]
    for i, w in enumerate(W):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); q = d.cross(Vector((0, 0, 1))).normalized(); h = q.cross(d)
        for j in range(k):
            a = math.tau * j / k; c, s = math.cos(a), math.sin(a); r = (abs(c) ** ecken + abs(s) ** ecken) ** (-1 / ecken); v.append(P[i] + q * (c * r * w[1]) + h * (s * r * w[2]))
    L = len(W)
    for i in range(L - 1):
        for j in range(k): f.append((i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j))
    f += [tuple(range(k))[::-1], tuple(range((L - 1) * k, L * k))]
    o = netz(n, v, f, m, sub); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False); return o
def draht(n, P, d, m, zu=False):
    c = bpy.data.curves.new(n, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = d; c.bevel_resolution = 5; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = not zu; s.use_cyclic_u = zu; s.order_u = 3
    for p, q in zip(s.points, P): p.co = (*q, 1)
    o = bpy.data.objects.new(n, c); S.collection.objects.link(o); c.materials.append(m); return o
def rund(n, ort, r, h, m, achse='Z', k=40):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=ort, vertices=k, rotation={'Z': (0, 0, 0), 'X': (0, math.pi / 2, 0), 'Y': (math.pi / 2, 0, 0)}[achse]); o = bpy.context.object; o.name = n; o.data.materials.append(m)
    b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, h) * .28; b.segments = 3; [setattr(q, 'use_smooth', True) for q in o.data.polygons]; return o

# Schaft: vorn schmal, am Griff eingezogen, hinten zum Kolben ausgestellt
schaft = [(.70, .100, .085), (.66, .118, .10), (.45, .125, .11), (.20, .118, .115), (0, .128, .12), (-.18, .145, .125), (-.32, .125, .12), (-.44, .088, .10), (-.56, .082, .095), (-.68, .108, .11), (-.80, .152, .125), (-.90, .168, .13), (-.945, .158, .12)]
zug('schaft', [((0, y, 0), b, h) for y, b, h in schaft], HOLZ, 3.0)
zug('kappe', [((0, y, 0), b, h) for y, b, h in ((-.875, .172, .134), (-.885, .180, .142), (-.93, .182, .142), (-.955, .170, .13), (-.962, .13, .1))], GOLD, 3.0)
for y, b, h in ((-.40, .104, .112), (-.62, .096, .106), (.30, .126, .118), (-.06, .137, .127)): zug('band', [((0, y + d, 0), b * k, h * k) for d, k in ((-.020, .99), (-.017, 1.06), (.017, 1.06), (.020, .99))], GOLD, 3.0)
for i in range(7): y = -.445 - i * .025; zug('griff', [((0, y + d, 0), .092 * k, .104 * k) for d, k in ((-.011, .97), (0, 1.05), (.011, .97))], LEDER, 2.6)
# Bolzenbahn aus Stahl mit dunkler Rinne
zug('bahn', [((0, y, .112), .044, .022) for y in (.69, .68, .3, -.12, -.13)], STAHL, 5); zug('rinne', [((0, y, .131), .017, .008) for y in (.685, .3, -.12)], EISEN, 4)
# Schloss mit Nuss, Seitenbleche, Zierranken
for s in (1, -1):
    zug('blech', [((s * .092, y, .108), b, .022) for y, b in ((.06, .010), (.03, .030), (-.10, .040), (-.24, .034), (-.33, .012))], GOLD, 2.4)
    for y in (.0, -.12, -.24): rund('niete', (s * .094, y, .133), .012, .014, STAHL)
    draht('ranke', [(s * (.078 + .020 * math.sin(i * .9)), .24 - i * .02 + .36, .101) for i in range(12)], .0065, GOLD)
rund('nuss', (0, -.175, .125), .040, .10, STAHL, 'X'); rund('nussr', (0, -.175, .125), .022, .13, GOLD, 'X')
zug('huelse', [((0, y, .115), b, .035) for y, b in ((-.225, .030), (-.25, .05), (-.31, .046), (-.36, .015))], GOLD, 2.6)
# Bogen aus Stahl: kräftig in der Mitte, zurückgeschwungene Enden
X = 1.36; by = lambda t: .565 - .44 * abs(t) ** 1.75 + .105 * max(0, abs(t) - .80) / .20 * max(0, abs(t) - .80) / .20
bahn = [((t * X, by(t), .035), .092 * (1 - abs(t)) ** .55 * .86 + .026, .040 - .014 * abs(t)) for t in [i / 24 - 1 for i in range(49)]]
zug('bogen', bahn, BRONZE, 2.3)
draht('grat', [(p[0][0], p[0][1], p[0][2] + p[2] * .98) for p in bahn[2:-2]], .0055, GOLD)
for t in (.17, .36, .62, .93):
    for s in (1, -1):
        i = round((s * t + 1) * 24); a, b = bahn[i - 1 if s > 0 else i], bahn[i if s > 0 else i + 1]; A, B = Vector(a[0]), Vector(b[0]); M = (A + B) / 2; d = (B - A).normalized() * .024; w = (a[1] + b[1]) / 2
        zug('ring', [(tuple(M + d * k), w * f, .052 * f) for k, f in ((-1, 1.02), (-.8, 1.22), (.8, 1.22), (1, 1.02))], GOLD, 2.4)
for s in (1, -1):
    for q in (1, -1): draht('ziselierung', [(s * t * X, by(t) + q * .030 * (1 - t) * math.sin((t - .2) * 24), .035 + .040) for t in [.21 + i * .0135 for i in range(30)]], .0045, GOLD)
    draht('kolbenranke', [(s * (.030 + .075 * i / 13 + .012 * math.sin(i * 1.1)), -.665 - i * .0145, .118 + .012 * i / 13) for i in range(14)], .0065, GOLD)
    draht('schnecke', [(s * (.055 + (.030 - i * .0014) * math.cos(i * .55)), -.80 + (.030 - i * .0014) * math.sin(i * .55), .136) for i in range(18)], .0055, GOLD)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.030, location=(0, -.285, .150)); o = bpy.context.object; o.scale = (.8, 1.25, .6); bpy.ops.object.shade_smooth(); st = stoff('stein', (30, 150, 220), 0, .08, None, .5, 1); st.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*lin((30, 140, 255)), 1); st.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .9; o.data.materials.append(st)
# Umwicklung, die den Bogen am Schaft hält
for s in (1, -1):
    for i in range(4): draht('wickel', [(s * (.045 + i * .024), .455 + i * .012, .10), (s * (.05 + i * .024), .50, .135), (s * (.055 + i * .02), .575, .128), (s * (.045 + i * .02), .665 - i * .012, .10)], .0135, LEDER)
# Steigbügel
draht('buegel', [(-.085, .66, .02), (-.150, .76, .03), (-.150, .88, .03), (-.07, .945, .03), (.07, .945, .03), (.150, .88, .03), (.150, .76, .03), (.085, .66, .02)], .021, BRONZE)
# Sehne, gespannt bis in die Nuss
E = [(s * X * .985, by(.985), .05) for s in (-1, 1)]
for s, e in ((-1, E[0]), (1, E[1])): draht('sehne', [e, tuple((Vector(e) * .5 + Vector((s * .02, -.165, .155)) * .5)), (s * .02, -.165, .155)], .0085, SEHNE)
for s in (-1, 1): zug('sehnenwickel', [((s * .02 + s * d, -.165 + d * .27, .155), .013, .013) for d in (0, .06, .13)], LEDER, 2)
# Bolzen
draht('bolzen', [(0, -.13, .157), (0, .2, .157), (0, .60, .157)], .0125, HOLZ2)
netz('spitze', [(0, .755, .157), (.034, .62, .157), (0, .60, .172), (-.034, .62, .157), (0, .60, .142)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (1, 4, 3, 2)], STAHL, 0)
for s in (1, -1): netz('feder', [(0, -.11, .160), (s * .042, -.135, .176), (s * .040, -.02, .176), (0, .05, .160)], [(0, 1, 2, 3)], FEDER, 0)

def flaeche(n, ort, e, g, farbe):
    L = bpy.data.lights.new(n, 'AREA'); L.energy = e; L.size = g; L.color = lin(farbe); o = bpy.data.objects.new(n, L); o.location = ort; o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
# Schlüssellicht warm von links oben, blaues Streiflicht rechts, Glut von unten: so sind die übrigen Gegenstände gemalt
flaeche('k', (-2.6, 2.6, 3.4), 130, 1.2, (255, 232, 204)); flaeche('b', (3.2, .6, .9), 120, 1.0, (80, 150, 255)); flaeche('g', (-1.6, -2.8, .8), 70, 1.2, (255, 176, 110)); flaeche('o', (.4, .2, 5), 45, 2.5, (225, 240, 255))
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; N = W.node_tree.nodes; V = W.node_tree.links.new; bg = N['Background']; ko = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); V(ko.outputs['Generated'], sp.inputs[0]); r = N.new('ShaderNodeValToRGB'); V(sp.outputs[1], r.inputs[0]); r.color_ramp.elements[0].color = (*lin((74, 56, 40)), 1); r.color_ramp.elements[1].color = (*lin((120, 165, 180)), 1); x = r.color_ramp.elements.new(.55); x.color = (*lin((40, 66, 76)), 1); V(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.35
k = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', k); S.collection.objects.link(c); S.camera = c; k.type = 'ORTHO'
if ART == 'oben':
    n = math.radians(9); c.location = (0, -8 * math.sin(n), 8 * math.cos(n)); c.rotation_euler = (n, 0, 0); k.ortho_scale = 3; S.render.resolution_x, S.render.resolution_y = 3 * PX, 2 * PX
else:
    d = Vector((-1.6, -3.4, 5.2)); c.location = d; q = d.to_track_quat('Z', 'Y'); q = q @ __import__('mathutils').Quaternion((0, 0, 1), math.radians(70)); c.rotation_euler = q.to_euler(); k.ortho_scale = 2.75; S.render.resolution_x = S.render.resolution_y = 3 * PX
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.film_transparent = True; S.view_settings.look = 'AgX - High Contrast'; S.render.image_settings.color_mode = 'RGBA'; S.render.threads_mode = 'AUTO'
S.render.filepath = os.path.join(AUS, 'armbrust_' + ART + '.png'); bpy.ops.render.render(write_still=True)
