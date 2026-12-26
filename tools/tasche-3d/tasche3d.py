# shared helpers for the pocket: leather, cloth, folded surfaces, stitches, the gloved hand
import sys,os,math,random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','schloss-3d'))
import bpy,bmesh,mathutils
import schloss3d as S
from schloss3d import P,metall,koerper,stab,kugel,Polygon,box,Point
O=os.path.dirname(os.path.abspath(__file__))+'/'
def leer(durch=True):
    S.leer();sc=bpy.context.scene;S.sc=sc;sc.render.film_transparent=durch;sc.view_settings.exposure=.55;return sc
def rendere(name):
    sc=bpy.context.scene;sc.render.filepath=O+name;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
def stoff(name,hell,dunkel,rau=.6,narbe=34,tief=.5,glanz=.3,gewebe=False):
    """leather, or woven cloth: colour in broad stains, dark in the folds, fine grain as bump"""
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rau;b.inputs['Specular IOR Level'].default_value=glanz
    geo=n.new('ShaderNodeNewGeometry');ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.3;ao.samples=6
    f=n.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=2.1;f.inputs['Detail'].default_value=8;l.new(geo.outputs['Position'],f.inputs['Vector'])
    r=n.new('ShaderNodeMapRange');l.new(f.outputs[0],r.inputs[0]);r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=0;r.inputs[4].default_value=.6
    a=n.new('ShaderNodeMapRange');l.new(ao.outputs['AO'],a.inputs[0]);a.inputs[1].default_value=.3;a.inputs[2].default_value=.95;a.inputs[3].default_value=1;a.inputs[4].default_value=0
    x=n.new('ShaderNodeMath');x.operation='MAXIMUM';l.new(r.outputs[0],x.inputs[0]);l.new(a.outputs[0],x.inputs[1])
    mi=n.new('ShaderNodeMix');mi.data_type='RGBA';l.new(x.outputs[0],mi.inputs[0]);mi.inputs[6].default_value=(*hell,1);mi.inputs[7].default_value=(*dunkel,1);l.new(mi.outputs[2],b.inputs['Base Color'])
    if gewebe:
        v=n.new('ShaderNodeTexWave');v.inputs['Scale'].default_value=narbe;v.inputs['Distortion'].default_value=1.5;v.bands_direction='DIAGONAL';hoehe=v.outputs[1]
    else:v=n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=narbe;hoehe=v.outputs['Distance']
    l.new(geo.outputs['Position'],v.inputs['Vector']);f2=n.new('ShaderNodeTexNoise');f2.inputs['Scale'].default_value=9;f2.inputs['Detail'].default_value=7;l.new(geo.outputs['Position'],f2.inputs['Vector'])
    ad=n.new('ShaderNodeMath');ad.operation='ADD';l.new(hoehe,ad.inputs[0]);l.new(f2.outputs[0],ad.inputs[1]);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=tief;bu.inputs['Distance'].default_value=.02;l.new(ad.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal']);return m
def leuchte(name,f,stark):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*f,1);b.inputs['Emission Color'].default_value=(*f,1);b.inputs['Emission Strength'].default_value=stark;return m
def stein(name,f,stark=.25):
    m=leuchte(name,f,stark);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.05;b.inputs['Coat Weight'].default_value=1;b.inputs['Metallic'].default_value=.35;return m
def flaeche(name,f,nu,nv,mat,zu=False,dick=0):
    """parametric surface: f(u,v) -> world x,y,z with u,v in 0..1"""
    me=bpy.data.meshes.new(name);bm=bmesh.new();g=[[bm.verts.new(f(i/nu,j/nv)) for i in range(nu+(0 if zu else 1))] for j in range(nv+1)]
    for j in range(nv):
        for i in range(nu):q=bm.faces.new((g[j][i],g[j][(i+1)%len(g[j])],g[j+1][(i+1)%len(g[j])],g[j+1][i]));q.smooth=True
    bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);me.materials.append(mat)
    if dick:s=o.modifiers.new('d','SOLIDIFY');s.thickness=dick;s.offset=0
    return o
def naht(pts,mat,schritt=.11,lang=.065,r=.013):
    """saddle stitch along world points"""
    weg=0;rest=0
    for a,b in zip(pts,pts[1:]):
        a=mathutils.Vector(a);b=mathutils.Vector(b);d=(b-a).length
        while rest<d:
            q=a.lerp(b,rest/d);e=q+(b-a).normalized()*lang;cu=bpy.data.curves.new('n','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2;cu.use_fill_caps=True;s=cu.splines.new('POLY');s.points.add(2);h=mathutils.Vector((0,-r*1.1,0))
            for pt,w in zip(s.points,(q,(q+e)/2+h,e)):pt.co=(*w,1)
            o=bpy.data.objects.new('n',cu);bpy.context.scene.collection.objects.link(o);cu.materials.append(mat);rest+=schritt
        rest-=d
def gruppe(objs,ort=(0,0,0),dreh=(0,0,0),gr=1):
    e=bpy.data.objects.new('g',None);bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None:o.parent=e
    e.location=ort;e.rotation_euler=[math.radians(a) for a in dreh];e.scale=(gr,)*3;return e
def neue(f):
    """run f and return the objects it made"""
    v=set(bpy.data.objects);f();return [o for o in bpy.data.objects if o not in v]
def hand(mat,band,faden,metal,greift=0):
    """gloved right hand, fingers down, wrist at the top; built from capsules that melt together"""
    me=bpy.data.meshes.new('hand');bm=bmesh.new()
    def kapsel(a,b,r0,r1,flach=1):
        a=mathutils.Vector(a);b=mathutils.Vector(b);n=14
        for i in range(n+1):
            u=i/n;c=a.lerp(b,u);r=r0+(r1-r0)*u;t=bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r);bmesh.ops.scale(bm,vec=(1,flach,1),verts=t['verts']);bmesh.ops.translate(bm,vec=c,verts=t['verts'])
    k=greift
    # palm, then four fingers with two bends, then the thumb
    for x,r in ((-.30,.25),(-.1,.27),(.1,.27),(.29,.24)):kapsel((x*.72,0,.62),(x,-.02,-.12),r*.98,r,.62)
    for x,l,sp in ((-.40,.80,-.10),(-.14,.98,-.03),(.12,.92,.03),(.36,.70,.09)):
        p0=(x,-.02,-.2);p1=(x+sp*.6,-.10-.10*k,-.2-l*.42);p2=(x+sp,-.12+.10*k,-.2-l*(.76-.1*k));p3=(x+sp*1.1,-.06+.36*k,-.2-l*(1-.16*k))
        kapsel(p0,p1,.158,.145);kapsel(p1,p2,.145,.13);kapsel(p2,p3,.13,.108)
    kapsel((-.36,-.05,.42),(-.68,-.16,.02),.20,.165);kapsel((-.68,-.16,.02),(-.72+.18*k,-.24,-.40),.16,.125)
    kapsel((0,.02,.6),(0,.02,1.25),.40,.37,.74)
    bm.to_mesh(me);bm.free();o=bpy.data.objects.new('hand',me);bpy.context.scene.collection.objects.link(o);me.materials.append(mat)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.022;r.use_smooth_shade=True;g=o.modifiers.new('g','SMOOTH');g.factor=.6;g.iterations=9
    # cuff with a strap and buckle, sleeve above it
    def rohr(z0,z1,r0,r1,m,falten=0):
        return flaeche('cuff',lambda u,v:(math.cos(u*math.tau)*(r0+(r1-r0)*v+falten*math.sin(u*math.tau*7+v*5)),math.sin(u*math.tau)*(r0+(r1-r0)*v+falten*math.sin(u*math.tau*7+v*5))*.78+.02,z0+(z1-z0)*v+falten*.8*math.sin(u*math.tau*3)),96,16,m,True,.05)
    rohr(.92,1.5,.43,.56,mat);rohr(1.02,1.16,.47,.485,band);kugel(280,280,1,0,metal).scale=(0,0,0)
    s=koerper('sch',box(270,161,292,185).difference(box(275,166,287,180)),.42,.06,.012,metal)
    rohr(1.38,2.9,.50,.62,faden,.022)
