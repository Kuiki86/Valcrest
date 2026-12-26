# Fine gold of the interface as real metal: built and lit in Blender (pip install bpy), rendered twice with the light from two sides.
# The second picture lies on top of the first in the game and is faded by tilt or touch, so the gold answers like gold.
# python goldrahmen.py <out dir> [names]   one unit = 100 pixels
import bpy,sys,math,os
import numpy as np
from mathutils import Vector
AUS=sys.argv[1];os.makedirs(AUS,exist_ok=True);PROBEN=int(os.environ.get('PROBEN','160'))
def lin(c):return tuple((v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c)
def szene(w,h,licht):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=PROBEN;s.cycles.use_denoising=True;s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Punchy';s.render.image_settings.color_mode='RGBA';s.render.filter_size=1.1
    k=bpy.data.objects.new('k',bpy.data.cameras.new('k'));s.collection.objects.link(k);k.data.type='ORTHO';k.data.ortho_scale=max(w,h)/100;k.location=(0,0,20);s.camera=k
    # what the metal mirrors: a dark hall with one long warm window, a cool one opposite and a little arcane light
    W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;t=W.node_tree;N=t.nodes;bg=N['Background'];c=N.new('ShaderNodeTexCoord');q=N.new('ShaderNodeMapping');q.inputs['Rotation'].default_value=(0,0,math.radians(licht));g=N.new('ShaderNodeSeparateXYZ');r=N.new('ShaderNodeValToRGB');t.links.new(c.outputs['Generated'],q.inputs['Vector']);t.links.new(q.outputs[0],g.inputs[0]);m=N.new('ShaderNodeMapRange');m.inputs[1].default_value=-1;m.inputs[2].default_value=1;t.links.new(g.outputs[0],m.inputs[0]);t.links.new(m.outputs[0],r.inputs[0])
    e=r.color_ramp.elements;e[0].position=0;e[0].color=(*lin((120,176,196)),1);e[1].position=1;e[1].color=(*lin((255,236,196)),1)
    for p,f in((.16,(60,110,120)),(.33,(20,22,26)),(.47,(214,184,140)),(.56,(255,236,196)),(.66,(120,86,52)),(.80,(255,250,232))):x=e.new(p);x.color=(*lin(f),1)
    t.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.5
    a=math.radians(licht);L=bpy.data.lights.new('l','AREA');L.energy=900;L.size=7;L.color=lin((255,232,196));o=bpy.data.objects.new('l',L);o.location=(math.cos(a)*9,math.sin(a)*9,9);o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
def gold(rau=.2,farbe=(255,212,132)):
    m=bpy.data.materials.new('gold');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Metallic'].default_value=1;p.inputs['Base Color'].default_value=(*lin(farbe),1)
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=8;r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=rau-.07;r.inputs[4].default_value=rau+.16;t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Roughness'])
    f=t.nodes.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=60;b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.10;b.inputs['Distance'].default_value=.01;t.links.new(f.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],p.inputs['Normal']);return m
def kristallstoff():
    m=bpy.data.materials.new('k');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'].inputs;p['Base Color'].default_value=(*lin((40,206,214)),1);p['Roughness'].default_value=.06;p['Transmission Weight'].default_value=.35;p['IOR'].default_value=1.7;p['Emission Color'].default_value=(*lin((60,226,232)),1);p['Emission Strength'].default_value=.55;return m
def linie(P,d,m,zyk=False,z=0,spitz=False,eckig=False):
    k=bpy.data.curves.new('c','CURVE');k.dimensions='3D';k.bevel_depth=d;k.bevel_resolution=8;s=k.splines.new('POLY' if eckig else 'NURBS');s.points.add(len(P)-1)
    for i,(a,(x,y)) in enumerate(zip(s.points,P)):a.co=(x,y,z,1);a.radius=(1-.86*(i/(len(P)-1))**1.6)*(min(1,.60+1.6*i/(len(P)-1)) if spitz=='an' else 1) if spitz else 1
    if not eckig:s.order_u=4;s.use_endpoint_u=True
    s.use_cyclic_u=zyk;s.resolution_u=14;o=bpy.data.objects.new('c',k);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m);return o
def kugel(x,y,r,m,z=0):bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=(x,y,z));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m)
def schnecke(x,y,r,a0,dreh,sx=1,n=26,runden=1.35):
    # a scroll that starts at (x,y) on the outside and rolls inward
    P=[];cx,cy=x-math.cos(a0)*r,y-math.sin(a0)*r
    for i in range(n):t=i/(n-1);q=r*(1-t)**.85*1+.012;a=a0+dreh*t*runden*2*math.pi;P.append((cx+math.cos(a)*q,cy+math.sin(a)*q))
    return P
def blatt(x,y,l,b,a,m,z=.01):
    # a small leaf with a ridge
    v=[];f=[];n=9
    for i in range(n):t=i/(n-1);w=b*math.sin(math.pi*t**.8)*.5;v+=[(t*l,w,0),(t*l,0,.035*math.sin(math.pi*t)),(t*l,-w,0)]
    for i in range(n-1):
        for j in(0,1):q=i*3+j;f.append((q,q+1,q+4,q+3))
    e=bpy.data.meshes.new('b');e.from_pydata(v,[],f);e.update();o=bpy.data.objects.new('b',e);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,a);[setattr(p,'use_smooth',True) for p in e.polygons];o.data.materials.append(m)
def stein(x,y,w,h,mk,mg,z=.05,fassung=True):
    v=[];r=((.42,.12),(.80,.075),(1,0))
    for s,q in r:v+=[(0,h*s,q),(w*s,0,q),(0,-h*s,q),(-w*s,0,q)]
    f=[(0,3,2,1)]+[(j*4+i,j*4+(i+1)%4,(j+1)*4+(i+1)%4,(j+1)*4+i) for j in(0,1) for i in range(4)];e=bpy.data.meshes.new('s');e.from_pydata(v,[],f);e.update();o=bpy.data.objects.new('s',e);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);o.data.materials.append(mk)
    if fassung:linie([(x,y+h*1.16),(x+w*1.2,y),(x,y-h*1.16),(x-w*1.2,y)],.018,mg,True,z,eckig=True)
def ecke(sx,sy,X,Y,m,mk):
    f=lambda P:[(sx*(X-a),sy*(Y-b)) for a,b in P]
    # inner line gives way to the scroll, two scrolls mirror each other on the diagonal
    linie(f([(.62,.20),(.50,.20),(.40,.21),(.31,.27),(.27,.36),(.30,.44),(.375,.455),(.42,.40),(.395,.345),(.35,.35)]),.0165,m,spitz='an')
    linie(f([(.20,.62),(.20,.50),(.21,.40),(.27,.31),(.36,.27),(.44,.30),(.455,.375),(.40,.42),(.345,.395),(.35,.35)]),.0165,m,spitz='an')
    for a,b,w in((.33,.155,0),(.155,.33,1)):
        r=math.atan2(sy*(-.02 if w==0 else -1),sx*(-1 if w==0 else -.02));blatt(sx*(X-a),sy*(Y-b),.17,.055,r,m)
    kugel(sx*(X-.165),sy*(Y-.165),.028,m)
def rahmen(w,h,licht):
    szene(w,h,licht);m=gold();mk=None;X,Y=w/200,h/200;r=.06;c=.13
    P=[(-X+r+c,Y-r),(X-r-c,Y-r),(X-r,Y-r-c),(X-r,-Y+r+c),(X-r-c,-Y+r),(-X+r+c,-Y+r),(-X+r,-Y+r+c),(-X+r,Y-r-c)];linie(P,.021,m,True,eckig=True)
    i=.20
    for s in(1,-1):linie([(-X+.62,s*(Y-i)),(X-.62,s*(Y-i))],.0095,m,eckig=True);linie([(s*(X-i),-Y+.62),(s*(X-i),Y-.62)],.0095,m,eckig=True)
    for sx in(1,-1):
        for sy in(1,-1):ecke(sx,sy,X,Y,m,mk)
def knopf(w,h,licht,doppelt=False):
    szene(w,h,licht);m=gold(.17);X,Y=w/200-.05,h/200-.05;c=.24
    linie([(-X+c,Y),(X-c,Y),(X,Y-c),(X,-Y+c),(X-c,-Y),(-X+c,-Y),(-X,-Y+c),(-X,Y-c)],.020,m,True,eckig=True)
    for sx in(1,-1):
        for sy in(1,-1):
            linie([(sx*(X-.05),sy*(Y-.40)),(sx*(X-.10),sy*(Y-.27)),(sx*(X-.27),sy*(Y-.10)),(sx*(X-.40),sy*(Y-.05))],.0085,m)
            if doppelt:kugel(sx*(X-.12),sy*(Y-.12),.022,m,.02)
def trenner(w,h,licht):
    szene(w,h,licht);m=gold(.18);mk=kristallstoff();stein(0,0,.075,.15,mk,m)
    for s in(1,-1):
        linie([(s*.13,0),(s*.6,0),(s*1.6,0),(s*(w/200-.05),0)],.012,m,spitz=True);linie([(s*.14,.0),(s*.24,.075),(s*.36,.09),(s*.45,.05),(s*.43,-.01),(s*.37,.015)],.010,m,spitz=True);linie([(s*.14,.0),(s*.24,-.075),(s*.36,-.09),(s*.45,-.05),(s*.43,.01),(s*.37,-.015)],.010,m,spitz=True);kugel(s*.62,0,.024,m);blatt(s*.66,0,.2,.05,0 if s>0 else math.pi,m)
def krone(w,h,licht):
    # the crystal that sits on the upper rail of one window at a time
    szene(w,h,licht);m=gold(.18);mk=kristallstoff();stein(0,.02,.085,.17,mk,m,.06)
    for s in(1,-1):linie([(s*.10,-.02),(s*.22,.10),(s*.38,.11),(s*.46,.02),(s*.62,-.02),(s*.9,-.02)],.0145,m,spitz=True);linie([(s*.10,-.05),(s*.22,-.13),(s*.34,-.10),(s*.33,-.04),(s*.28,-.055)],.0105,m,spitz=True);blatt(s*.42,.03,.2,.055,math.radians(38 if s>0 else 142),m)
def kreuz(w,h,licht):
    szene(w,h,licht);m=gold(.18)
    for s in(1,-1):linie([(-.20,-.20*s),(-.07,-.07*s),(.07,.07*s),(.20,.20*s)],.020,m,eckig=True);kugel(-.21,-.21*s,.028,m);kugel(.21,.21*s,.028,m)
    kugel(0,0,.036,m,.02)
def ring(w,h,licht):
    szene(w,h,licht);m=gold(.18);R=w/200-.06;linie([(math.cos(2*math.pi*i/64)*R,math.sin(2*math.pi*i/64)*R) for i in range(64)],.020,m,True);r=R-.10;linie([(math.cos(2*math.pi*i/64)*r,math.sin(2*math.pi*i/64)*r) for i in range(64)],.008,m,True)
    for i in range(4):a=math.pi/2*i+math.pi/4;kugel(math.cos(a)*(R-.05),math.sin(a)*(R-.05),.022,m,.01)
DINGE={'rahmen':(rahmen,512,512),'knopf':(knopf,384,160),'knopf_haupt':(lambda w,h,l:knopf(w,h,l,True),384,160),'trenner':(trenner,640,64),'krone':(krone,220,72),'kreuz':(kreuz,64,64),'ring':(ring,128,128)}
for n in sys.argv[2:] or DINGE:
    f,w,h=DINGE[n]
    for name,l in(('a',125),('b',-40)):
        f(w,h,l);bpy.context.scene.render.filepath=f'{AUS}/{n}_{name}.png';bpy.ops.render.render(write_still=True)
    print('FERTIG',n,flush=True)
