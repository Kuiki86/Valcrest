#!/usr/bin/env python3
"""Treppen, Rampen und Leitern des Kampffelds: modelliert in Blender (Paket bpy 5.3) und mit genau der Schrägsicht des Spielfelds gerendert.

Das Feld ist eine 2:1-Rautenprojektion (30 Grad Kameraneigung, ohne Fluchtpunkt). Eine Ebene hebt eine Kachel um 0,45 Kachelhöhen,
das sind EBENE Kachelseiten. Ein Aufgang endet bündig an der Oberkante des Nachbarfelds: Rampen und die Treppe über zwei
Ebenen füllen eine Kachel, die flache Treppe eine halbe, die Leiter lehnt an einer Kante von zwei Ebenen.
Das Bild ist BREIT Kachelbreiten breit, die Kachelmitte liegt bei FUSS seiner Höhe (siehe .gzk-step in index.html).

Aufruf: SPP=96 python3 aufgaenge.py ZIELORDNER [name-teil …]      z. B. stairs-stone-1-ne
"""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector
from shapely.geometry import Polygon, box

EBENE = .45 * .5 * math.sqrt(2) / math.cos(math.radians(30))
BREIT, FUSS, PX = 1.25, .70, 780
SPP = int(os.environ.get('SPP', 96))
W = .13                                     # Dicke der Wangen


def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def knoten(m):
    m.use_nodes = True
    n = m.node_tree
    n.nodes.clear()
    return n, n.nodes.new, n.links.new


def stoff(name, farben, holz=False, moos=.0, kante=(.95, .74, .52), glanz=.75):
    """Handgemalt wirkender Stoff: Farbwechsel je Stein, helle Kanten, dunkle Fugen, Moos auf waagerechten Flächen."""
    m = bpy.data.materials.new(name)
    n, k, l = knoten(m)
    out, bs = k('ShaderNodeOutputMaterial'), k('ShaderNodeBsdfPrincipled')
    l(bs.outputs[0], out.inputs[0])
    bs.inputs['Roughness'].default_value = glanz
    bs.inputs['Specular IOR Level'].default_value = .25
    koord, info, geo = k('ShaderNodeTexCoord'), k('ShaderNodeObjectInfo'), k('ShaderNodeNewGeometry')
    # jedes Teil bekommt seinen eigenen Ausschnitt der Maserung
    ver = k('ShaderNodeVectorMath'); ver.operation = 'ADD'
    zuf = k('ShaderNodeVectorMath'); zuf.operation = 'SCALE'; zuf.inputs[0].default_value = (37, 19, 53)
    l(info.outputs['Random'], zuf.inputs['Scale']); l(koord.outputs['Object'], ver.inputs[0]); l(zuf.outputs[0], ver.inputs[1])
    streck = k('ShaderNodeMapping'); l(ver.outputs[0], streck.inputs[0])
    streck.inputs['Scale'].default_value = (3, 55, 55) if holz else (1, 1, 1)
    fein = k('ShaderNodeTexNoise'); fein.inputs['Scale'].default_value = 1.4 if holz else 38; fein.inputs['Detail'].default_value = 7; fein.inputs['Roughness'].default_value = .65
    l(streck.outputs[0], fein.inputs['Vector'])
    grob = k('ShaderNodeTexNoise'); grob.inputs['Scale'].default_value = 7; l(ver.outputs[0], grob.inputs['Vector'])
    rampe = k('ShaderNodeValToRGB'); r = rampe.color_ramp
    r.elements[0].position, r.elements[1].position = .3, .72
    r.elements[0].color, r.elements[1].color = (*farben[0], 1), (*farben[2], 1)
    e = r.elements.new(.5); e.color = (*farben[1], 1)
    mix = k('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = .55
    halb = k('ShaderNodeMath'); halb.operation = 'MULTIPLY'; halb.inputs[1].default_value = .45
    l(grob.outputs[0], halb.inputs[0]); l(fein.outputs[0], mix.inputs[0]); l(halb.outputs[0], mix.inputs[2]); l(mix.outputs[0], rampe.inputs[0])
    if not holz:
        zell = k('ShaderNodeTexVoronoi'); zell.inputs['Scale'].default_value = 42; l(ver.outputs[0], zell.inputs['Vector'])
        spr = k('ShaderNodeMath'); spr.operation = 'MULTIPLY_ADD'; spr.inputs[1].default_value = .17; l(zell.outputs['Distance'], spr.inputs[0]); l(mix.outputs[0], spr.inputs[2])
        vers = k('ShaderNodeMath'); vers.operation = 'SUBTRACT'; vers.inputs[1].default_value = .065; l(spr.outputs[0], vers.inputs[0]); l(vers.outputs[0], rampe.inputs[0])
    hsv = k('ShaderNodeHueSaturation'); wert = k('ShaderNodeMapRange'); wert.inputs[3].default_value, wert.inputs[4].default_value = .82, 1.2
    l(info.outputs['Random'], wert.inputs[0]); l(wert.outputs[0], hsv.inputs['Value']); l(rampe.outputs[0], hsv.inputs['Color'])
    # helle Kante: dort weicht die gerundete Flächenrichtung von der echten ab
    bev = k('ShaderNodeBevel'); bev.samples = 8; bev.inputs[0].default_value = .017
    punkt = k('ShaderNodeVectorMath'); punkt.operation = 'DOT_PRODUCT'; l(bev.outputs[0], punkt.inputs[0]); l(geo.outputs['Normal'], punkt.inputs[1])
    kan = k('ShaderNodeMapRange'); kan.inputs[1].default_value, kan.inputs[2].default_value, kan.inputs[3].default_value, kan.inputs[4].default_value = .998, .9, 0, .92
    l(punkt.outputs['Value'], kan.inputs[0])
    konvex = k('ShaderNodeAmbientOcclusion'); konvex.inputs['Distance'].default_value = .05; konvex.samples = 8
    offen = k('ShaderNodeMapRange'); offen.inputs[1].default_value, offen.inputs[2].default_value = .42, .7
    l(konvex.outputs['AO'], offen.inputs[0])
    km = k('ShaderNodeMath'); km.operation = 'MULTIPLY'; l(kan.outputs[0], km.inputs[0]); l(offen.outputs[0], km.inputs[1])
    hell = k('ShaderNodeMix'); hell.data_type = 'RGBA'; l(km.outputs[0], hell.inputs[0]); l(hsv.outputs[0], hell.inputs[6]); hell.inputs[7].default_value = (*kante, 1)
    dunkel = k('ShaderNodeMix'); dunkel.data_type = 'RGBA'; dunkel.blend_type = 'MULTIPLY'
    fuge = k('ShaderNodeMapRange'); fuge.inputs[1].default_value, fuge.inputs[2].default_value, fuge.inputs[3].default_value, fuge.inputs[4].default_value = .15, .62, .85, 0
    l(konvex.outputs['AO'], fuge.inputs[0]); l(fuge.outputs[0], dunkel.inputs[0]); l(hell.outputs[2], dunkel.inputs[6]); dunkel.inputs[7].default_value = (.16, .1, .07, 1)
    farbe = dunkel.outputs[2]
    if moos:
        w = k('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 4.2; w.inputs['Detail'].default_value = 8; l(geo.outputs['Position'], w.inputs['Vector'])
        weit = k('ShaderNodeAmbientOcclusion'); weit.inputs['Distance'].default_value = .09; weit.samples = 8
        s = k('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; s.inputs[1].default_value = -.85; l(weit.outputs['AO'], s.inputs[0]); l(w.outputs[0], s.inputs[2])
        g = k('ShaderNodeMapRange'); g.inputs[1].default_value, g.inputs[2].default_value, g.inputs[4].default_value = -.13 - moos * .1, .03, .95; l(s.outputs[0], g.inputs[0])
        gruen = k('ShaderNodeMix'); gruen.data_type = 'RGBA'; l(g.outputs[0], gruen.inputs[0]); l(farbe, gruen.inputs[6])
        gf = k('ShaderNodeValToRGB'); gf.color_ramp.elements[0].color, gf.color_ramp.elements[1].color = (.07, .075, .006, 1), (.38, .36, .035, 1); gf.color_ramp.elements[0].position = .35; gf.color_ramp.elements[1].position = .7
        l(fein.outputs[0], gf.inputs[0]); l(gf.outputs[0], gruen.inputs[7]); farbe = gruen.outputs[2]
    l(farbe, bs.inputs['Base Color'])
    bu = k('ShaderNodeBump'); bu.inputs['Strength'].default_value = .55 if holz else .5; bu.inputs['Distance'].default_value = .006 if holz else .009
    l(vers.outputs[0] if not holz else fein.outputs[0], bu.inputs['Height']); l(bev.outputs[0], bu.inputs['Normal']); l(bu.outputs[0], bs.inputs['Normal'])
    return m


def netz(name, ecken, flaechen, mat, fase=.012, M=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in ecken], [], flaechen)
    me.validate(); me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat)
    if M is not None:
        o.matrix_world = M
    if fase:
        b = o.modifiers.new('Fase', 'BEVEL'); b.width = fase; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(25)
    return o


def kasten(a, b, mat, wackel=0., fase=.012, M=None, laengs=None):
    """Quader zwischen zwei Ecken; der Ursprung liegt in der Mitte, die x-Achse des Teils läuft mit der Faser."""
    a, b = Vector(a), Vector(b)
    m, h = (a + b) / 2, (b - a) / 2
    R = Matrix.Identity(4)
    if laengs == 'v':
        R = Matrix.Rotation(math.pi / 2, 4, 'Z'); h = Vector((h.y, h.x, h.z))
    if laengs == 'z':
        R = Matrix.Rotation(math.pi / 2, 4, 'Y'); h = Vector((h.z, h.y, h.x))
    e = [Vector((x * h.x, y * h.y, z * h.z)) + Vector([random.uniform(-wackel, wackel) for _ in range(3)]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return netz('Teil', e, f, mat, fase, (M or Matrix.Identity(4)) @ Matrix.Translation(m) @ R)


def balken(p, q, breite, hoehe, mat, M, fase=.01, wackel=.002):
    """Balken von p nach q in der (u,z)-Ebene bei festem v; Faser längs."""
    p, q = Vector(p), Vector(q)
    d = q - p
    R = Matrix.Rotation(-math.atan2(d.z, d.x), 4, 'Y')
    L = d.length / 2
    return kasten((-L, -breite / 2, -hoehe / 2), (L, breite / 2, hoehe / 2), mat, wackel, fase, M @ Matrix.Translation((p + q) / 2) @ R)


def prisma(poly, v0, v1, mat, M, fase=.01):
    """Umriss in der (u,z)-Ebene, in die Tiefe v0 bis v1 gezogen."""
    pts = list(poly.exterior.coords)[:-1]
    if poly.exterior.is_ccw:
        pts = pts[::-1]
    c = poly.centroid
    vm = (v0 + v1) / 2
    n = len(pts)
    e = [(x - c.x, v0 - vm, z - c.y) for x, z in pts] + [(x - c.x, v1 - vm, z - c.y) for x, z in pts]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = netz('Prisma', e, f, mat, fase, M @ Matrix.Translation((c.x, vm, c.y)))
    bpy.context.view_layer.objects.active = o
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    return o


def gras(mat, u, v, M, g=1.):
    e, f = [], []
    for i in range(random.randint(11, 15)):
        a, l, b = random.uniform(0, math.tau), random.uniform(.07, .125) * g, random.uniform(.010, .015) * g
        neig = random.uniform(.35, 1.15)
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        k = len(e)
        for t, w in ((0, .7), (.4, 1.), (.75, .6), (1, 0)):
            p = d * (l * t * math.sin(neig * (.5 + .5 * t))) + Vector((0, 0, l * t * math.cos(neig * (.4 + .6 * t)))) + d * .008
            e += [p + s * b * w, p - s * b * w] if w else [p]
        f += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4), (k + 4, k + 5, k + 6)]
    netz('Gras', e, f, mat, 0, M @ Matrix.Translation((u, v, 0)))


def kiesel(mat, u, v, r, M):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r)
    o = bpy.context.object
    for p in o.data.vertices:
        p.co *= random.uniform(.82, 1.1)
    o.data.materials.append(mat)
    o.scale = (1.1, 1, .8)
    o.matrix_world = M @ Matrix.Translation((u, v, r * .45)) @ Matrix.Rotation(random.uniform(0, 6), 4, 'Z') @ Matrix.Diagonal((1.15, 1, .8, 1))
    b = o.modifiers.new('Fase', 'BEVEL'); b.width = r * .12; b.segments = 2


def stein_wange(v0, v1, H, S, M, stufe, L=1.):
    """Gemauerte Wange: Steinreihen unter der Schräge, darauf Decksteine, hinten ein Pfeiler."""
    pf = L - .16                             # der Pfeiler beginnt hier
    hoch = lambda u: stufe * .55 + (H - stufe * .55) * min(1, max(0, (u - .1) / (pf - .1)))
    linie = Polygon([(0, 0), (pf, 0), (pf, hoch(pf)), (.1, hoch(.1)), (0, hoch(0))])
    prisma(linie.buffer(-.004), v0 + .012, v1 - .012, S['fuge'], M, 0)
    reihe = max(.09, H / round(H / .115)); z, j = 0, 0
    while z < H - .001:
        u = -random.uniform(.0, .1)
        while u < pf:
            b = random.uniform(.15, .25)
            st = box(u + .004, z + .004, min(u + b, pf) - .004, z + reihe - .004).intersection(linie.buffer(-.002))
            if pf - (u + b) < .07:
                st = box(u + .004, z + .004, pf - .004, z + reihe - .004).intersection(linie.buffer(-.002)); b = 9
            if not st.is_empty and st.geom_type == 'Polygon' and st.area > .0007:
                prisma(st.simplify(.002), v0 + random.uniform(-.003, .004), v1 + random.uniform(-.004, .003), S['stein'], M, .011)
            u += b
        z += reihe; j += 1
    # Decksteine auf der Schräge
    d = .06; a, e = Vector((.1, 0, hoch(.1))), Vector((pf, 0, hoch(pf))); r = e - a; n = max(2, round(r.length / .22)); vm = (v0 + v1) / 2
    for i in range(n):
        p, q = a + r * ((i + .02) / n), a + r * ((i + .98) / n)
        hoehe = Vector((-r.z, 0, r.x)).normalized() * (d / 2)
        balken(p + hoehe + Vector((0, vm, 0)), q + hoehe + Vector((0, vm, 0)), v1 - v0 + .022, d, S['stein'], M, .014, .003)
    kasten((-.002, v0 - .008, 0), (.125, v1 + .008, hoch(.1) + .062), S['stein'], .003, .015, M)
    # Pfeiler mit Haube, bündig mit dem oberen Feld
    for i in range(k := max(2, round((H + .02) / .13))):
        h = (H + .02) / k
        kasten((pf - .004, v0 - .004, i * h + .003), (L - .002, v1 + .004, (i + 1) * h - .002), S['stein'], .003, .012, M)
    kasten((pf - .022, v0 - .016, H + .02), (L + .004, v1 + .016, H + .115), S['stein'], .003, .018, M)


def stein(H, n, rampe, S, M, L=1.):
    st = H / n
    for v in (0, 1 - W):
        stein_wange(v, v + W, H, S, M, st if not rampe else H / (4 if H < .5 else 7), L)
    a, b = W + .002, 1 - W - .002
    if rampe:
        prisma(Polygon([(.0, 0), (.995, 0), (.995, H - .035), (.93, H - .035), (0, .0)]), a, b, S['fuge'], M, 0)
        l = math.hypot(.93, H); r = Vector((.93, 0, H)) / l; N = Vector((-r.z, 0, r.x)); m = round(l / .165)
        for i in range(m):
            teil = [a] + sorted(a + (b - a) * (x + random.uniform(-.05, .05)) for x in ((.36, .7) if i % 2 else (.5,))) + [b]
            for x, y in zip(teil, teil[1:]):
                p, q = r * (l * i / m + .004), r * (l * (i + 1) / m - .004); vm = Vector((0, (x + y) / 2, 0))
                balken(p - N * .02 + vm, q - N * .02 + vm, y - x - .006, .045, S['stein'], M, .008, .003)
        kasten((.925, a, H - .06), (.998, b, H), S['stein'], .002, .009, M)
        return
    for i in range(n):
        u, z = L * i / n, (i + 1) * st
        teil = [a] + sorted(a + (b - a) * (x + random.uniform(-.05, .05)) for x in ((.34, .69) if i % 2 else (.5,))) + [b]
        for x, y in zip(teil, teil[1:]):
            kasten((u + .001, x + .002, max(0, z - st * 1.6)), (min(L - .002, u + 1.7 * L / n), y - .002, z), S['stein'], .003, .014, M)


def holz(H, n, rampe, S, M, L=1.):
    st = H / n; pf = L - .115; g = .085; oben = lambda u: st * .8 + (H + .035 - st * .8) * min(1, max(0, (u - .08) / (pf - .08)))
    for v, innen in ((g / 2, 1), (1 - g / 2, -1)):
        kasten((pf, v - g / 2, 0), (pf + g + .02, v + g / 2, H + .06), S['holz'], .002, .01, M, 'z')
        kasten((pf - .015, v - g / 2 - .014, H + .05), (L + .003, v + g / 2 + .014, H + .135), S['holz'], .002, .016, M)
        kasten((0, v - g / 2, 0), (.095, v + g / 2, oben(.08) + .05), S['holz'], .002, .012, M, 'z')
        balken((.05, v, oben(.05) - .012), (pf + .03, v, oben(pf) - .012), g * .95, .085, S['holz'], M, .011)
        # Bretterwand, Schwelle und Strebe unter der Wange
        for i in range(k := round(8 * L)):
            x0, x1 = .09 + (pf - .09) * i / k, .09 + (pf - .09) * (i + 1) / k
            kasten((x0 + .002, v - .012, 0), (x1 - .002, v + .012, max(.02, oben(x0) - .03)), S['dunkel'], .001, .004, M, 'z')
        aus = v - innen * .022
        kasten((.06, aus - .02, .0), (pf + .01, aus + .02, .055), S['holz'], .002, .008, M)
        if H > .5:
            balken((pf - .02, aus, H * .16), (.47, aus, oben(.47) - .06), .036, .05, S['holz'], M, .007)
            balken((pf + .02, aus, H * .52), (.6, aus, H * .52), .036, .05, S['holz'], M, .007)
        else:
            balken((pf - .01, aus, .07), (.58 * L, aus, oben(.58 * L) - .06), .036, .045, S['holz'], M, .007)
        for u in (.3 * L, .66 * L):                    # Eisenbänder mit Nägeln
            r = math.atan2(oben(pf) - oben(.05), pf - .05); c = Vector((u, v, oben(u) - .012))
            balken(c - Vector((math.cos(r), 0, math.sin(r))) * .012, c + Vector((math.cos(r), 0, math.sin(r))) * .012, g + .006, .094, S['eisen'], M, .003, 0)
        for z in ((H + .092),):
            for d in (-1,):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=.013)
                o = bpy.context.object; o.data.materials.append(S['eisen']); o.matrix_world = M @ Matrix.Translation(((pf - .015 + L + .003) / 2, v - innen * (g / 2 + .015), z))
    a, b = g + .002, 1 - g - .002
    if rampe:
        l = math.hypot(.97, H); r = Vector((.97, 0, H)) / l; N = Vector((-r.z, 0, r.x)); m = round(l / .115)
        prisma(Polygon([(.02, 0), (.985, 0), (.985, H - .05), (.95, H - .05)]), a, b, S['schwarz'], M, 0)
        for i in range(m):
            p, q = r * (l * i / m + .003), r * (l * (i + 1) / m - .003); mi = (p + q) / 2 - N * .016
            R = Matrix.Rotation(-math.atan2(r.z, r.x), 4, 'Y')
            kasten((-(q - p).length / 2, a, -.017), ((q - p).length / 2, b, .017), S['holz'], .0025, .007, M @ Matrix.Translation(mi) @ R, 'v')
        return
    for i in range(n):
        u, z = L * i / n, (i + 1) * st
        kasten((u + .03, a, z - st), (u + .045, b, z - .03), S['dunkel'], .001, .003, M, 'v')
        t = L / n + .02
        for x0, x1 in ((u, u + t * .5 - .002), (u + t * .5 + .002, min(L - .002, u + t))):
            kasten((x0, a, z - .034), (min(L - .002, x1), b, z), S['holz'], .0018, .007, M, 'v')
    prisma(Polygon([(.05, 0), (L - .015, 0), (L - .015, H - .05)]), a, b, S['schwarz'], M, 0)


def leiter(H, S, M, eisen):
    """Angelehnte Leiter in der Mitte der Kante: Fuß im unteren Feld, Holme ragen über die Oberkante hinaus."""
    m = S['eisen'] if eisen else S['holz']; b = .036 if eisen else .05; halb = .165
    fuss, kopf = Vector((.70, 0, 0)), Vector((.985, 0, H + .16)); d = kopf - fuss; lang = d.length; r = d / lang
    for v in (.5 - halb, .5 + halb):
        q = Vector((0, v, 0)); balken(fuss + q, kopf + q, b, b * 1.25, m, M, .009, .0015)
        kasten((.70 - b * .8, v - b * .8, 0), (.70 + b * .8, v + b * .8, .022), S['eisen'], .001, .006, M)
        if not eisen:                          # Eisenkappen oben
            balken(kopf + q - r * .03, kopf + q + r * .006, b + .008, b * 1.25 + .008, S['eisen'], M, .004, 0)
    n = round(lang / .105)
    for i in range(1, n):
        p = fuss + r * (lang * i / n); t = .013 if eisen else .017
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=t, depth=2 * halb + b * .7)
        o = bpy.context.object; o.data.materials.append(m)
        o.matrix_world = M @ Matrix.Translation((p.x, .5, p.z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        for v in (.5 - halb, .5 + halb):       # Wicklung oder Schelle an jeder zweiten Sprosse
            if i % 2:
                balken(p + Vector((0, v, 0)) - r * .014, p + Vector((0, v, 0)) + r * .014, b + .007, b * 1.25 + .007, S['eisen'] if eisen else S['seil'], M, .004, 0)


def szene(name):
    art, mat, ebenen, ri = name.split('-'); ebenen = int(ebenen); H = EBENE * ebenen
    random.seed(name.rsplit('-', 1)[0])
    sc = neu()
    S = {}
    if mat == 'stone':
        S['stein'] = stoff('Stein', ((.10, .072, .058), (.235, .172, .135), (.40, .305, .245)), moos=.25, kante=(1., .78, .58))
        S['fuge'] = stoff('Fuge', ((.02, .015, .01), (.035, .026, .016), (.05, .045, .015)), moos=.3)
    else:
        S['holz'] = stoff('Holz', ((.085, .03, .010), (.30, .125, .042), (.52, .25, .092)), holz=True, kante=(1., .62, .28), glanz=.58)
        S['dunkel'] = stoff('Brett', ((.03, .012, .005), (.10, .042, .017), (.17, .075, .03)), holz=True, kante=(.35, .18, .08))
        S['schwarz'] = stoff('Hohl', ((.008, .004, .002), (.012, .006, .003), (.016, .008, .004)))
        S['seil'] = stoff('Seil', ((.10, .065, .03), (.27, .19, .10), (.45, .34, .2)), holz=True, kante=(.7, .55, .35))
        S['eisen'] = stoff('Eisen', ((.05, .045, .042), (.12, .105, .095), (.22, .2, .18)), kante=(.6, .52, .45), glanz=.4)
    S['kiesel'] = stoff('Kiesel', ((.12, .09, .075), (.27, .21, .175), (.42, .34, .28)), kante=(.85, .7, .55))
    blatt = stoff('Blatt', ((.05, .06, .004), (.17, .19, .012), (.42, .42, .04)), kante=(.55, .55, .08))
    # u läuft bergauf, v quer; im Bild: nw = nach hinten links (x-1), ne = nach hinten rechts (y-1)
    if ri == 'nw':
        M = Matrix.Translation((.5, .5, 0)) @ Matrix.Rotation(math.pi, 4, 'Z')
        aussen = 1                            # die sichtbare Wange liegt bei v = 1
    else:
        M = Matrix.Translation((.5, -.5, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')
        aussen = 0
    if art == 'ladder':
        leiter(H, S, M, mat == 'iron')
        for v in (.27, .72):
            gras(blatt, .73, v, M, .7)
        lang = 1.
    else:
        # die flache Treppe ist nur eine halbe Kachel lang und lehnt an der Kante; damit sind beide Treppen gleich steil
        lang = .5 if art == 'stairs' and ebenen == 1 else 1.
        {'stone': stein, 'wood': holz}[mat](H, {1: 4, 2: 7}[ebenen], art == 'ramp', S, M @ Matrix.Translation((1 - lang, 0, 0)), lang)
    av = lambda d: 1 + d if aussen else -d
    an = lambda u: 1 - lang + lang * u
    for u, d, g in ((.985, .03, 1.15), (.47, .025, .85), (.12, .03, .8), (.03, .0, .75)) if art != 'ladder' else ():
        gras(blatt, an(u) - (.05 if u < .1 else 0), av(d), M, g)
    if art != 'ladder':
        gras(blatt, an(0) - .03, 0 + .02 if aussen else .98, M, .95); gras(blatt, an(0) + .06, av(-1.03), M, .8)
    for u, d, r in ((.8, .06, .055), (.69, .055, .028)) if art != 'ladder' else ():
        kiesel(S['kiesel'], u, av(d), r, M)
    # Kamera: 45 Grad gedreht, 30 Grad geneigt, ohne Fluchtpunkt
    k = bpy.data.cameras.new('Kamera'); k.type = 'ORTHO'; k.ortho_scale = BREIT * math.sqrt(2)
    o = bpy.data.objects.new('Kamera', k); sc.collection.objects.link(o); sc.camera = o
    el = math.radians(30); ri_ = Vector((math.cos(el) / math.sqrt(2), -math.cos(el) / math.sqrt(2), math.sin(el)))
    o.location = ri_ * 8; o.rotation_euler = (-ri_).to_track_quat('-Z', 'Y').to_euler()
    k.shift_y = FUSS - .5
    def licht(richtung, staerke, farbe, winkel):
        q = bpy.data.lights.new('Licht', 'SUN'); q.energy = staerke; q.color = farbe; q.angle = winkel
        p = bpy.data.objects.new('Licht', q); sc.collection.objects.link(p); p.rotation_euler = Vector(richtung).to_track_quat('-Z', 'Y').to_euler()
    licht((.55, .35, -1.05), 3.3, (1, .93, .82), .12)     # Hauptlicht von oben vorn links
    licht((-.9, .45, -.55), 1.25, (1, .86, .72), .5)       # Aufhellung der rechten Seite
    w = bpy.data.worlds.new('Welt'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .7, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    # der Boden schließt das Bild unten ab, ist selbst aber unsichtbar
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -.001)); b = bpy.context.object; b.visible_camera = False
    b.data.materials.append(S['kiesel'])
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = int(PX * float(os.environ.get('GR', 1))); sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    return sc


if __name__ == '__main__':
    ziel, wahl = sys.argv[1], sys.argv[2:]
    os.makedirs(ziel, exist_ok=True)
    for name in [f'{a}-{m}-{e}-{r}' for a in ('stairs', 'ramp') for m in ('stone', 'wood') for e in (1, 2) for r in ('ne', 'nw')] + [f'ladder-{m}-2-{r}' for m in ('wood', 'iron') for r in ('ne', 'nw')]:
        if wahl and not any(w in name for w in wahl):
            continue
        sc = szene(name)
        sc.render.filepath = os.path.join(os.path.abspath(ziel), name + '.png')
        bpy.ops.render.render(write_still=True)
