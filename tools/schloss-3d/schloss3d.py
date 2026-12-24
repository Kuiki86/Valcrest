import bpy,math,sys,os
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import affinity
O=os.path.dirname(os.path.abspath(__file__))+'/'
SY=312;OB=108;RAST=72;CX=280;KB=25
kx=[CX+(i-2)*RAST for i in range(5)]
P=lambda x,y:((x-280)/100,(280-y)/100)
sc=bpy.context.scene
def leer():
    bpy.ops.wm.read_factory_settings(use_empty=True);global sc;sc=bpy.context.scene
    sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SPP','48'));sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.cycles.max_bounces=6
    G=int(os.environ.get('GR','1120'));sc.render.resolution_x=sc.render.resolution_y=G;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
    cam=bpy.data.cameras.new('k');cam.type='ORTHO';cam.ortho_scale=5.6;o=bpy.data.objects.new('k',cam);sc.collection.objects.link(o);o.location=(0,-10,0);o.rotation_euler=(math.pi/2,0,0);sc.camera=o
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background']
    # small warm-to-cold sky so that metal has something to reflect
    g=nt.nodes.new('ShaderNodeTexGradient');m=nt.nodes.new('ShaderNodeMapping');t=nt.nodes.new('ShaderNodeTexCoord');r=nt.nodes.new('ShaderNodeValToRGB');m.inputs['Rotation'].default_value=(0,math.radians(65),0);m.inputs['Location'].default_value=(.5,0,0);nt.links.new(t.outputs['Generated'],m.inputs[0]);nt.links.new(m.outputs[0],g.inputs[0]);nt.links.new(g.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],bg.inputs[0])
    e=r.color_ramp.elements;e[0].color=(.01,.013,.022,1);e[1].color=(.30,.24,.17,1);q=e.new(.55);q.color=(.045,.045,.05,1);bg.inputs[1].default_value=1
    def licht(n,ort,gr,watt,f):
        l=bpy.data.lights.new(n,'AREA');l.energy=watt;l.size=gr;l.color=f;o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.location=ort;import mathutils;o.rotation_euler=(mathutils.Vector((0,0,0))-mathutils.Vector(ort)).to_track_quat('-Z','Y').to_euler()
    licht('haupt',(-4.6,-2.9,5),1.3,700,(1,.86,.66));licht('kante',(5,-2.2,1.5),1.2,150,(.55,.72,1));licht('fuell',(0,-8,-2),5,70,(1,.9,.8))
def metall(name,hell,dunkel,rau,karte=None,tiefe=.35,patina=.55,korn=1,feld=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Metallic'].default_value=1
    tc=n.new('ShaderNodeTexCoord');geo=n.new('ShaderNodeNewGeometry')
    ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.16;ao.samples=8
    gross=n.new('ShaderNodeTexNoise');gross.inputs['Scale'].default_value=2.6;gross.inputs['Detail'].default_value=9;gross.inputs['Roughness'].default_value=.68;l.new(geo.outputs['Position'],gross.inputs['Vector'])
    fein=n.new('ShaderNodeTexNoise');fein.inputs['Scale'].default_value=34;fein.inputs['Detail'].default_value=6;l.new(geo.outputs['Position'],fein.inputs['Vector'])
    kr=n.new('ShaderNodeTexNoise');kr.inputs['Scale'].default_value=5;kr.inputs['Detail'].default_value=8;mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(2,1,9);mp.inputs['Rotation'].default_value=(0,.5,0);l.new(geo.outputs['Position'],mp.inputs[0]);l.new(mp.outputs[0],kr.inputs['Vector'])
    def rechne(op,a,c):
        q=n.new('ShaderNodeMath');q.operation=op;q.use_clamp=False
        for i,v in enumerate((a,c)):
            if isinstance(v,(int,float)):q.inputs[i].default_value=v
            else:l.new(v,q.inputs[i])
        return q.outputs[0]
    def karte_(a,von,bis,zu0,zu1):
        q=n.new('ShaderNodeMapRange');l.new(a,q.inputs[0]);q.inputs[1].default_value=von;q.inputs[2].default_value=bis;q.inputs[3].default_value=zu0;q.inputs[4].default_value=zu1;return q.outputs[0]
    # dirt sits in corners, in the engraving and in broad stains
    tief=karte_(ao.outputs['AO'],.25,.95,1,0);fleck=karte_(gross.outputs[0],.42,.72,0,patina)
    dreck=rechne('MAXIMUM',tief,fleck);hoehe=None
    if karte:
        im=n.new('ShaderNodeTexImage');im.image=bpy.data.images.load(O+karte);im.image.colorspace_settings.name='Non-Color';im.interpolation='Cubic';sp=n.new('ShaderNodeSeparateXYZ');l.new(geo.outputs['Position'],sp.inputs[0]);cb=n.new('ShaderNodeCombineXYZ');l.new(karte_(sp.outputs[0],-2.8,2.8,0,1),cb.inputs[0]);l.new(karte_(sp.outputs[2],-2.8,2.8,0,1),cb.inputs[1]);l.new(cb.outputs[0],im.inputs[0]);hoehe=im.outputs[0]
        dreck=rechne('MAXIMUM',dreck,karte_(hoehe,*(feld or (.18,.52,.95,0))))
    mix=n.new('ShaderNodeMix');mix.data_type='RGBA';l.new(dreck,mix.inputs[0]);mix.inputs[6].default_value=(*hell,1);mix.inputs[7].default_value=(*dunkel,1);l.new(mix.outputs[2],b.inputs['Base Color'])
    l.new(rechne('ADD',karte_(fein.outputs[0],.3,.7,rau-.08,rau+.1),rechne('MULTIPLY',dreck,.28)),b.inputs['Roughness'])
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.22*korn;bu.inputs['Distance'].default_value=.02;l.new(rechne('ADD',fein.outputs[0],rechne('MULTIPLY',kr.outputs[0],.9)),bu.inputs['Height'])
    if hoehe:
        b2=n.new('ShaderNodeBump');b2.inputs['Strength'].default_value=1;b2.inputs['Distance'].default_value=tiefe*.1;l.new(hoehe,b2.inputs['Height']);l.new(b2.outputs[0],bu.inputs['Normal'])
    l.new(bu.outputs[0],b.inputs['Normal']);return m
def koerper(name,poly,vorn,dick,fase,mat,loc=(0,0,0)):
    # flat shape in canvas units, standing upright, front face at depth -vorn
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=max(.001,dick/2-fase);cu.bevel_depth=fase;cu.bevel_resolution=4;cu.offset=-fase
    for po in (poly.geoms if hasattr(poly,'geoms') else [poly]):
        for ring in [po.exterior,*po.interiors]:
            c=list(ring.coords)[:-1];s=cu.splines.new('POLY');s.points.add(len(c)-1)
            for pt,(x,y) in zip(s.points,c):X,Y=P(x,y);pt.co=(X,Y,0,1)
            s.use_cyclic_u=True
    o=bpy.data.objects.new(name,cu);sc.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=(loc[0],-vorn+dick/2,loc[2]);cu.materials.append(mat);return o
def stab(name,pts,r,tiefe,mat,zyk=False,rad=None):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=5;s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for i,(pt,q) in enumerate(zip(s.points,pts)):
        X,Z=P(q[0],q[1]);pt.co=(X,-(tiefe if len(q)<3 else q[2]),Z,1)
        if rad:pt.radius=rad[i]
    s.use_cyclic_u=zyk;o=bpy.data.objects.new(name,cu);sc.collection.objects.link(o);cu.materials.append(mat);cu.use_fill_caps=True;return o
def kugel(x,y,r,tiefe,mat,flach=.6):
    import bmesh
    me=bpy.data.meshes.new('n');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r/100);bm.to_mesh(me);bm.free();[setattr(f,'use_smooth',True) for f in me.polygons];o=bpy.data.objects.new('n',me);sc.collection.objects.link(o);X,Z=P(x,y);o.location=(X,-tiefe,Z);o.scale=(1,flach,1);me.materials.append(mat);return o
def dreh(x,profil,mat,tiefe):
    # body of revolution around a vertical axis; profil = [(radius, y)] in canvas units
    import bmesh
    me=bpy.data.meshes.new('d');bm=bmesh.new();N=64;ringe=[]
    for r,y in profil:
        X,Z=P(x,y);ringe.append([bm.verts.new((X+math.cos(a/N*math.tau)*r/100,-tiefe+math.sin(a/N*math.tau)*r/100,Z)) for a in range(N)])
    for a,b in zip(ringe,ringe[1:]):
        for i in range(N):f=bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]));f.smooth=True
    for r in (ringe[0],ringe[-1]):bm.faces.new(r)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('d',me);sc.collection.objects.link(o);me.materials.append(mat);return o
def glatt(pts,n=14):
    # Catmull-Rom through the points; a point with a third value stays a sharp corner
    out=[];m=len(pts)
    for i in range(m-1):
        p1,p2=pts[i],pts[i+1];p0=pts[i-1] if i and len(p1)<3 else p1;p3=pts[i+2] if i+2<m and len(p2)<3 else p2
        for j in range(n):
            u=j/n;out.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u*u+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u**3) for k in (0,1)))
    out.append(pts[-1][:2]);return out
def umriss():
    r=glatt([(280,8,1),(296,26),(326,40),(346,22,1),(360,42),(392,50),(424,46),(462,30,1),(472,62),(486,92,1),(480,130),(484,200),(480,262),(494,300,1),(494,484,1),(474,488),(456,502),(424,504),(398,518,1),(374,518),(330,528),(280,556,1)])
    return Polygon(r+[(560-x,y) for x,y in reversed(r[1:-1])]).buffer(0)
def rendere(name):
    sc.render.filepath=O+name;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.color_depth='8';bpy.ops.render.render(write_still=True)
