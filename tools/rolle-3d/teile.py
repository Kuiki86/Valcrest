# Props of the dodge roll lesson (decision 163), modelled and rendered with Blender as a Python package (bpy 5).
# python teile.py <out> [name ...]   SPP=64 GR=560
import bpy,bmesh,math,os,sys
from mathutils import Vector,Matrix
AUS=sys.argv[1] if len(sys.argv)>1 else '/tmp/rolle3d/';NUR=sys.argv[2:];SPP=int(os.environ.get('SPP',64));GR=int(os.environ.get('GR',560));os.makedirs(AUS,exist_ok=True);pi=math.pi
def leer():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.05
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.24,.42,1);w.node_tree.nodes['Background'].inputs[1].default_value=.32
def licht(art,ort,ziel,kraft,farbe,gr=1):
    l=bpy.data.lights.new('l',art);l.energy=kraft;l.color=farbe
    if art=='AREA':l.size=gr
    if art=='SUN':l.angle=.05
    o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=ort;o.rotation_euler=(Vector(ziel)-Vector(ort)).to_track_quat('-Z','Y').to_euler()
def abend(z=1):
    # low sun behind the scene at the right, violet sky from the left, a torch near the viewer
    licht('SUN',(4,7,3.2),(0,0,z),7.5,(1,.58,.28));licht('AREA',(-4,-1,3.4),(0,0,z),95,(.56,.52,1),3);licht('AREA',(1.8,-3.2,2.2),(0,0,z),62,(1,.72,.45),1.2)
def kamera(ort,ziel,brenn,b,h):
    c=bpy.data.cameras.new('c');c.lens=brenn;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=ort;o.rotation_euler=(Vector(ziel)-Vector(ort)).to_track_quat('-Z','Y').to_euler();s=bpy.context.scene;s.camera=o;s.render.resolution_x=b;s.render.resolution_y=h
def rendere(n):s=bpy.context.scene;s.render.filepath=AUS+n+'.png';bpy.ops.render.render(write_still=True);print('fertig',n,flush=True)
def stoff(n,farbe,rau=.5,metall=0,f=None,leucht=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*farbe,1);b.inputs['Roughness'].default_value=rau;b.inputs['Metallic'].default_value=metall
    if leucht:b.inputs['Emission Color'].default_value=(*farbe,1);b.inputs['Emission Strength'].default_value=leucht
    if f:f(t,b)
    return m
def maserung(hell,dunkel,richtung=(1,14,14),tief=.25):
    def f(t,b):
        N=t.nodes.new;L=t.links.new;k=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=richtung;L(k.outputs['Object'],mp.inputs[0]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.2;n.inputs['Detail'].default_value=9;n.inputs['Distortion'].default_value=1.1;L(mp.outputs[0],n.inputs['Vector'])
        r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.34;r.color_ramp.elements[0].color=(*dunkel,1);r.color_ramp.elements[1].position=.66;r.color_ramp.elements[1].color=(*hell,1);L(n.outputs['Fac'],r.inputs[0])
        o=N('ShaderNodeObjectInfo');h=N('ShaderNodeHueSaturation');mr=N('ShaderNodeMapRange');mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.25;L(o.outputs['Random'],mr.inputs[0]);L(mr.outputs[0],h.inputs['Value']);L(r.outputs[0],h.inputs['Color']);L(h.outputs[0],b.inputs['Base Color'])
        bu=N('ShaderNodeBump');bu.inputs['Strength'].default_value=tief;L(n.outputs['Fac'],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal'])
    return f
def abgenutzt(a,c):
    def f(t,b):
        N=t.nodes.new;L=t.links.new;n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=11;n.inputs['Detail'].default_value=8;r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.4;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.62;r.color_ramp.elements[1].color=(*c,1);k=N('ShaderNodeTexCoord');L(k.outputs['Object'],n.inputs['Vector']);L(n.outputs['Fac'],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);bu=N('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;L(n.outputs['Fac'],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal'])
    return f
def stoffe():
    return dict(nuss=stoff('nuss',(.2,.09,.04),.42,0,maserung((.17,.07,.028),(.035,.014,.007),(14,1,14))),eiche=stoff('eiche',(.35,.2,.1),.6,0,maserung((.25,.135,.06),(.055,.027,.012),(14,14,1),.4)),diele=stoff('diele',(.35,.2,.1),.62,0,maserung((.235,.125,.055),(.05,.025,.011),(1,14,14),.4)),
     stahl=stoff('stahl',(.55,.57,.62),.28,1,abgenutzt((.10,.11,.14),(.42,.45,.52))),eisen=stoff('eisen',(.1,.1,.11),.5,1,abgenutzt((.05,.05,.055),(.2,.19,.2))),messing=stoff('messing',(.8,.5,.18),.26,1,abgenutzt((.52,.29,.09),(.90,.62,.25))),sehne=stoff('sehne',(.8,.72,.55),.8),leder=stoff('leder',(.16,.06,.03),.6),
     kristall=stoff('kristall',(.03,.28,1),.08,0,None,1.7),feder=stoff('feder',(.62,.06,.05),.8))
def obj(me,mat,weich=True,fase=0):
    o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o);me.materials.append(mat)
    if fase:f=o.modifiers.new('f','BEVEL');f.width=fase;f.segments=3;f.limit_method='ANGLE'
    if weich:
        for p in me.polygons:p.use_smooth=True
    return o
def quader(m,ort,gr,mat,dreh=(0,0,0),fase=.008):
    b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=gr,verts=b.verts);me=bpy.data.meshes.new('q');b.to_mesh(me);o=obj(me,m[mat],False,fase);o.location=ort;o.rotation_euler=dreh;return o
def zyl(m,a,b,r,mat,r2=None,n=24,fase=0):
    a,b=Vector(a),Vector(b);k=bmesh.new();bmesh.ops.create_cone(k,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length);me=bpy.data.meshes.new('z');k.to_mesh(me);o=obj(me,m[mat],True,fase);e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=.7;o.location=(a+b)/2;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def ring(m,ort,R,r,mat,dreh=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=16,location=ort,rotation=dreh);o=bpy.context.object;o.data.materials.append(m[mat]);[setattr(p,'use_smooth',True) for p in o.data.polygons];return o
def kugel(m,ort,r,mat):bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=ort,segments=32,ring_count=16);o=bpy.context.object;o.data.materials.append(m[mat]);[setattr(p,'use_smooth',True) for p in o.data.polygons];return o
def draht(m,pts,r,mat,radien=None,glatt=True):
    c=bpy.data.curves.new('d','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=20;s=c.splines.new('NURBS' if glatt else 'POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=radien[i] if radien else 1
    if glatt:s.use_endpoint_u=True;s.order_u=3
    o=bpy.data.objects.new('d',c);bpy.context.collection.objects.link(o);c.materials.append(m[mat]);return o
def edelstein(m,ort,r,h,mat='kristall',n=6):
    b=bmesh.new();o=b.verts.new((0,0,h));u=b.verts.new((0,0,-h));k=[b.verts.new((r*math.cos(i*2*pi/n),r*math.sin(i*2*pi/n),h*.16)) for i in range(n)];q=[b.verts.new((r*math.cos(i*2*pi/n),r*math.sin(i*2*pi/n),-h*.16)) for i in range(n)]
    for i in range(n):j=(i+1)%n;b.faces.new((o,k[i],k[j]));b.faces.new((k[i],q[i],q[j],k[j]));b.faces.new((u,q[j],q[i]))
    me=bpy.data.meshes.new('e');b.normal_update();b.to_mesh(me);x=obj(me,m[mat],False);x.location=ort;return x
def staender(m,z):
    # three-legged stand with an iron collar
    zyl(m,(0,0,.10),(0,0,z-.1),.052,'eiche',.046)
    for a in(-pi/2,pi/6,5*pi/6):x,y=math.cos(a),math.sin(a);zyl(m,(x*.05,y*.05,.5),(x*.40,y*.40,.0),.034,'eiche',.03)
    for h in(.5,z-.14):zyl(m,(0,0,h-.03),(0,0,h+.03),.066,'eisen')
    zyl(m,(0,0,z-.11),(0,0,z-.05),.07,'messing')
def bolzen(m,a,l=.52):
    x,y,z=a;zyl(m,(x,y,z),(x,y+l,z),.0125,'eiche');zyl(m,(x,y+l,z),(x,y+l+.09,z),.026,'stahl',.001,4)
    for w in(pi/2,pi/2+2*pi/3,pi/2-2*pi/3):
        b=bmesh.new();c,s=math.cos(w),math.sin(w);v=[b.verts.new(p) for p in((x+c*.012,y+.02,z+s*.012),(x+c*.058,y-.01,z+s*.058),(x+c*.058,y+.09,z+s*.058),(x+c*.012,y+.17,z+s*.012))];b.faces.new(v);me=bpy.data.meshes.new('f');b.to_mesh(me);o=obj(me,m['feder'],False);t=o.modifiers.new('s','SOLIDIFY');t.thickness=.004
def armbrust(gespannt):
    leer();m=stoffe();z=1.18;staender(m,z)
    for s in(-1,1):quader(m,(s*.085,.12,z),(.022,.12,.20),'messing',fase=.01)
    zyl(m,(-.11,.12,z+.02),(.11,.12,z+.02),.02,'eisen')
    quader(m,(0,-.02,z+.03),(.115,1.16,.10),'nuss',fase=.022);quader(m,(0,-.56,z-.02),(.10,.22,.17),'nuss',(.12,0,0),.03);quader(m,(0,.05,z+.082),(.034,.98,.012),'messing',fase=.003);quader(m,(0,-.62,z+.0),(.108,.03,.15),'messing',(.12,0,0),.012)
    for y in(-.33,.34):quader(m,(0,y,z+.032),(.126,.05,.112),'messing',fase=.01)
    # bow: thick in the middle, thin at the tips, bent towards the viewer when it is drawn
    t=.16 if gespannt else .08;pts=[(-.70,.52-t*1.9,z+.055),(-.52,.52-t*.95,z+.055),(-.26,.52-t*.12,z+.055),(0,.52,z+.055),(.26,.52-t*.12,z+.055),(.52,.52-t*.95,z+.055),(.70,.52-t*1.9,z+.055)];draht(m,pts,.034,'stahl',[.42,.7,1,1.15,1,.7,.42])
    for s in(-1,1):kugel(m,(s*.70,.52-t*1.9,z+.055),.022,'messing')
    quader(m,(0,.5,z+.055),(.15,.10,.085),'messing',fase=.018)
    for i in range(5):ring(m,(0,.45+i*.025,z+.055),.062,.009,'leder',(pi/2,0,0))
    nuss=(0,-.12,z+.098) if gespannt else (0,.52-t*1.9+.02,z+.09);draht(m,[(-.70,.52-t*1.9,z+.055),nuss,(.70,.52-t*1.9,z+.055)],.0075,'sehne',None,False);zyl(m,(-.035,-.13,z+.075),(.035,-.13,z+.075),.032,'stahl')
    ring(m,(0,.62,z+.03),.075,.013,'eisen',(0,pi/2,0));draht(m,[(0,-.2,z-.02),(0,-.27,z-.10),(0,-.40,z-.12),(0,-.47,z-.05)],.010,'eisen')
    zyl(m,(0,-.24,z+.08),(0,-.24,z+.15),.012,'messing');ring(m,(0,-.24,z+.19),.042,.009,'messing',(pi/2,0,0));edelstein(m,(0,-.24,z+.19),.022,.034)
    if gespannt:bolzen(m,(0,-.09,z+.105))
    abend(z);licht('AREA',(-1.2,-1.6,2.4),(0,0,z),12,(.45,.7,1),.6);kamera((0,-2.55,2.30),(0,.12,1.06),62,GR,GR);rendere('armbrust' if gespannt else 'armbrust_leer')
def linse():
    leer();m=stoffe();z=1.02;staender(m,z)
    ring(m,(0,0,z+.36),.36,.028,'messing',(pi/2-.12,0,0));ring(m,(0,0,z+.36),.30,.012,'stahl',(pi/2-.12,0,0));ring(m,(0,0,z+.36),.27,.014,'messing',(pi/2-.12,.0,1.15))
    for s in(-1,1):draht(m,[(s*.03,0,z-.05),(s*.26,0,z-.02),(s*.42,0,z+.14),(s*.40,0,z+.36)],.026,'messing',[1.3,1.1,.9,.8]);kugel(m,(s*.385,0,z+.36),.044,'messing')
    for i in range(12):a=i*pi/6;c,s=math.cos(a),math.sin(a);quader(m,(c*.36,s*.36*math.sin(.12)*-1,z+.36+s*.36*math.cos(.12)),(.045,.05,.075),'messing' if i%3 else 'stahl',(-.12,-a+pi/2,0),.008)
    edelstein(m,(0,0,z+.36),.115,.235)
    for i in range(3):a=pi/2+i*2*pi/3;c,s=math.cos(a),math.sin(a);draht(m,[(c*.30,0,z+.36+s*.30),(c*.20,-.05,z+.36+s*.20),(c*.115,-.02,z+.36+s*.12)],.013,'stahl',[1.2,.9,.4])
    for i in range(7):ring(m,(0,0,z-.32+i*.034),.062,.013,'messing')
    draht(m,[(.05,-.02,z-.3),(.2,-.1,z-.36),(.24,-.1,z-.12),(.40,-.02,z+.18)],.011,'eisen');draht(m,[(-.05,-.02,z-.3),(-.2,-.1,z-.36),(-.24,-.1,z-.12),(-.40,-.02,z+.18)],.011,'eisen')
    l=bpy.data.lights.new('k','POINT');l.energy=14;l.color=(.3,.65,1);l.shadow_soft_size=.1;o=bpy.data.objects.new('k',l);bpy.context.collection.objects.link(o);o.location=(0,-.28,z+.36)
    abend(z);kamera((0,-2.55,2.05),(0,0,1.13),62,GR,GR);rendere('linse')
def fass(riss=False):
    leer();m=stoffe();n=18;H=.98
    for i in range(n):
        if riss and i in(13,14):continue
        b=bmesh.new();a0,a1=(i+.02)*2*pi/n,(i+.98)*2*pi/n;R=lambda z:.31+.085*math.sin(pi*z/H);aus=[];inn=[]
        for k in range(13):
            z=k/12*H
            for lst,d in((aus,0),(inn,.035)):lst.append([b.verts.new(((R(z)-d)*math.cos(a),(R(z)-d)*math.sin(a),z)) for a in(a0,(a0+a1)/2,a1)])
        for k in range(12):
            for j in(0,1):b.faces.new((aus[k][j],aus[k][j+1],aus[k+1][j+1],aus[k+1][j]));b.faces.new((inn[k][j+1],inn[k][j],inn[k+1][j],inn[k+1][j+1]))
            b.faces.new((aus[k][0],aus[k+1][0],inn[k+1][0],inn[k][0]));b.faces.new((aus[k+1][2],aus[k][2],inn[k][2],inn[k+1][2]))
        for j in(0,1):b.faces.new((aus[12][j],aus[12][j+1],inn[12][j+1],inn[12][j]))
        bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('s');b.to_mesh(me);s=obj(me,m['eiche'],False,.006)
        if riss and i==12:s.rotation_euler=(.10,.13,0);s.location=(-.05,-.05,.0)
    for i in range(5):quader(m,(-.24+i*.12,0,H-.05),(.115,2*math.sqrt(max(.01,.3**2-(-.24+i*.12)**2)),.03),'eiche',fase=.006)
    if riss: # two staves are broken, the bolt still sticks in the wood
        quader(m,(.02,-.345,.13),(.10,.032,.26),'eiche',(-.12,.1,0));quader(m,(.075,-.335,.88),(.085,.032,.17),'eiche',(.16,-.12,0));quader(m,(.10,-.42,.06),(.09,.03,.30),'eiche',(1.35,.2,.9));quader(m,(-.16,-.46,.02),(.05,.02,.22),'eiche',(1.5,.0,.5))
    for z,h in((.09,.06),(.30,.05),(.68,.05),(.89,.06))if not riss else((.09,.06),(.89,.06)):
        R=lambda q:.314+.085*math.sin(pi*q/H);b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=False,segments=72,radius1=R(z-h/2),radius2=R(z+h/2),depth=h);me=bpy.data.meshes.new('r');b.to_mesh(me);o=obj(me,m['eisen']);o.location=(0,0,z);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.012;s.offset=1
        for i in range(2):a=-pi/2+.5+i*1.1;kugel(m,((R(z)+.012)*math.cos(a),(R(z)+.012)*math.sin(a),z),.012,'eisen')
    abend(.5);kamera((0,-4.6,1.75),(0,0,.47),78,GR,GR);
    if riss:draht(m,[(.33,-.12,.69),(.20,-.36,.66),(-.02,-.46,.60),(-.20,-.36,.50)],.016,'eisen');draht(m,[(-.35,-.10,.31),(-.24,-.33,.29),(-.09,-.43,.25)],.016,'eisen');zyl(m,(-.17,-.62,.60),(-.15,-.30,.56),.012,'eiche')
    rendere('fass_riss' if riss else 'fass')
def kiste():
    leer();m=stoffe();g=.80
    for s in range(4):
        w=s*pi/2;M=Matrix.Rotation(w+.32,4,'Z')
        def q(p,gr,mat,d=(0,0,0),f=.007):o=quader(m,(0,0,0),gr,mat,(0,0,0),f);o.matrix_world=M@Matrix.Translation(p)@Matrix.Rotation(d[1],4,'Y')
        for i in range(5):q((0,-g/2+.02,.08+i*.16),(g-.02,.03,.152),'diele')
        for x in(-1,1):q((x*(g/2-.05),-g/2-.008,g/2),(.10,.035,g),'eiche')
        for z in(.05,g-.05):q((0,-g/2-.008,z),(g-.2,.034,.10),'diele')
        q((0,-g/2-.006,g/2),(.86,.028,.085),'diele',(0,-.785,0))
        for x in(-1,1):
            for z in(.055,g-.055):q((x*(g/2-.045),-g/2-.02,z),(.12,.04,.12),'eisen')
    for i in range(5):o=quader(m,(0,0,0),(g,.152,.03),'diele');o.matrix_world=Matrix.Rotation(.32,4,'Z')@Matrix.Translation((0,-.32+i*.16,g-.01))
    abend(.45);kamera((0,-4.6,1.75),(0,0,.40),78,GR,GR);rendere('kiste')
def flug():
    leer();m=stoffe();bolzen(m,(0,-.3,0));abend(0);kamera((0,-1.35,.62),(0,.02,0),82,GR//2,GR//2);rendere('bolzen')
T={'armbrust':lambda:armbrust(True),'armbrust_leer':lambda:armbrust(False),'linse':linse,'fass':fass,'fass_riss':lambda:fass(True),'kiste':kiste,'bolzen':flug}
for n in(NUR or T):T[n]()
