# Small things for the shops, built and rendered in Blender (pip install bpy). python rendern.py <out dir> [names]
import bpy,bmesh,sys,math,os
import numpy as np,cairocffi as cairo
from mathutils import Vector,Matrix,noise
AUS=sys.argv[1];os.makedirs(AUS,exist_ok=True);G=int(os.environ.get('GROESSE','512'));PROBEN=int(os.environ.get('PROBEN','96'))
def lin(c):return tuple((v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c)
def leer():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=PROBEN;s.cycles.use_denoising=True;s.cycles.max_bounces=10;s.cycles.transmission_bounces=10;s.cycles.caustics_refractive=False;s.cycles.caustics_reflective=False
    s.render.resolution_x=s.render.resolution_y=G;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Punchy';s.render.film_transparent=False
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(*lin((20,17,18)),1);w.node_tree.nodes['Background'].inputs[1].default_value=.22
    k=bpy.data.objects.new('k',bpy.data.cameras.new('k'));s.collection.objects.link(k);k.data.lens=70;k.location=(0,-6.4,2.5);ziel(k,(0,0,.62));s.camera=k
    licht((-3.2,-2.6,3.6),(255,206,150),430,1.6);licht((3.4,-.6,2.6),(120,170,255),330,1.3);licht((.4,2.6,3.2),(255,176,104),260,1.8);licht((0,-4.2,4.4),(255,244,230),105,2.4).visible_glossy=False
    b=netz('boden',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)]);m=stoff('boden',(15,12,11),.55);rau(m,14,.12);b.data.materials.append(m)
def ziel(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def licht(p,c,w,g):
    l=bpy.data.lights.new('l','AREA');l.energy=w;l.size=g;l.color=lin(c);o=bpy.data.objects.new('l',l);o.location=p;bpy.context.scene.collection.objects.link(o);ziel(o,(0,0,.6));return o
def netz(n,v,f,glatt=False):
    m=bpy.data.meshes.new(n);m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new(n,m);bpy.context.scene.collection.objects.link(o)
    for p in m.polygons:p.use_smooth=glatt
    return o
def stoff(n,c,r=.5,metall=0,durch=0,ior=1.5,leucht=None,staerke=0,samt=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'].inputs;b['Base Color'].default_value=(*lin(c),1);b['Roughness'].default_value=r;b['Metallic'].default_value=metall;b['Transmission Weight'].default_value=durch;b['IOR'].default_value=ior
    if samt:b['Sheen Weight'].default_value=samt;b['Sheen Roughness'].default_value=.4;b['Sheen Tint'].default_value=(*lin(tuple(min(255,int(v*1.5+30)) for v in c)),1)
    if leucht:b['Emission Color'].default_value=(*lin(leucht),1);b['Emission Strength'].default_value=staerke
    return m
def rau(m,gr,st,ab=.02,farbe=None):
    # noise in the surface, and in the colour when asked
    t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=gr;n.inputs['Detail'].default_value=9;c=t.nodes.new('ShaderNodeTexCoord');t.links.new(c.outputs['Object'],n.inputs['Vector']);b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=st;b.inputs['Distance'].default_value=ab;t.links.new(n.outputs['Fac'],b.inputs['Height']);p=t.nodes['Principled BSDF'];t.links.new(b.outputs[0],p.inputs['Normal'])
    if farbe:
        r=t.nodes.new('ShaderNodeValToRGB')
        while len(r.color_ramp.elements)<len(farbe):r.color_ramp.elements.new(.5)
        for e,(x,f) in zip(r.color_ramp.elements,farbe):e.position=x;e.color=(*lin(f),1)
        t.links.new(n.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Base Color'])
    return b
def gravur(m,f,masse,leucht,st,tief=.05,bump=None,drehung=None):
    # signs drawn with cairo, laid on along the local axes: masse = width and height in the object's own units
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,1024,1024);c=cairo.Context(s);c.set_source_rgb(0,0,0);c.paint();c.set_source_rgb(1,1,1);c.translate(512,512);c.scale(512,512);c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND);f(c);a=np.frombuffer(s.get_data(),np.uint8).reshape(1024,1024,4)[::-1,:,:3].astype(np.float32)/255
    im=bpy.data.images.new('g',1024,1024);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.dstack([a,np.ones((1024,1024),np.float32)]).ravel())
    t=m.node_tree;k=t.nodes.new('ShaderNodeTexCoord');q=t.nodes.new('ShaderNodeMapping');q.inputs['Location'].default_value=(.5,.5,0);q.inputs['Scale'].default_value=(1/masse[0],1/masse[1],1);x=t.nodes.new('ShaderNodeTexImage');x.image=im;x.extension='CLIP'
    if drehung:q0=t.nodes.new('ShaderNodeMapping');q0.inputs['Rotation'].default_value=drehung;t.links.new(k.outputs['Object'],q0.inputs['Vector']);t.links.new(q0.outputs[0],q.inputs['Vector'])
    else:t.links.new(k.outputs['Object'],q.inputs['Vector'])
    t.links.new(q.outputs[0],x.inputs['Vector']);p=t.nodes['Principled BSDF']
    if not leucht: # dark in the grooves
        mi=t.nodes.new('ShaderNodeMix');mi.data_type='RGBA';mi.inputs[6].default_value=p.inputs['Base Color'].default_value;mi.inputs[7].default_value=(.02,.018,.022,1);t.links.new(x.outputs['Color'],mi.inputs[0]);t.links.new(mi.outputs[2],p.inputs['Base Color'])
    if leucht:
        mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=st;t.links.new(x.outputs['Color'],mu.inputs[0]);p.inputs['Emission Color'].default_value=(*lin(leucht),1);t.links.new(mu.outputs[0],p.inputs['Emission Strength'])
    b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=1;b.inputs['Distance'].default_value=abs(tief);b.invert=tief>0;t.links.new(x.outputs['Color'],b.inputs['Height'])
    if bump:t.links.new(bump.outputs[0],b.inputs['Normal'])
    t.links.new(b.outputs[0],p.inputs['Normal']);return x
# ---------------- jewels
def umriss(art,n=24):
    p=[]
    for i in range(n):
        a=2*math.pi*(i+.5)/n;c,s=math.cos(a),math.sin(a)
        if art=='rund':r=1
        elif art=='oval':r=1/math.hypot(c/.82,s/1.08)
        elif art=='tropfen':r=.92;s_=s;p.append((c*r*(1-.42*max(0,s_)**1.5),s*r*(1+.42*max(0,s_)**3)));continue
        elif art=='spitz':r=1/((abs(c)/.66)**1.45+(abs(s)/1.2)**1.45)**(1/1.45)
        elif art=='kissen':r=1/((abs(c)/.95)**4+(abs(s)/.95)**4)**.25
        elif art=='acht':p.append([(.78,.72),(.50,1.04),(-.50,1.04),(-.78,.72),(-.78,-.72),(-.50,-1.04),(.50,-1.04),(.78,-.72)][i%8]);continue
        elif art=='sechs':b=(a+math.pi/6)%(math.pi/3)-math.pi/6;r=.97/math.cos(b)
        elif art=='schild':r=1.0;y=s*1.05;x=c*.92;x*=(1 if y>-.1 else 1-.55*((-.1-y)/.95)**1.6);y=min(y,.86);p.append((x,y));continue
        elif art=='herz':t=a;x=.98*math.sin(t)**3;y=(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16.5;p.append((x,y+.12));continue
        elif art=='klee':r=.74+.26*abs(math.cos(2*a+math.pi/4*0))**.7
        p.append((c*r,s*r))
    return p
def schliff(art,n=24,stufen=((.56,.36),(.80,.24),(1,.05),(1,-.03),(.66,-.36),(.30,-.64)),spitze=-.82):
    u=umriss(art,n);v=[];f=[]
    for j,(s,z) in enumerate(stufen):
        for i in range(n):
            a,b=u[i],u[(i+1)%n];h=.5 if j in(1,4) and art!='acht' else 0;v.append(((a[0]*(1-h)+b[0]*h)*s,(a[1]*(1-h)+b[1]*h)*s,z))
    for j in range(len(stufen)-1):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n;c,d=a+n,b+n
            if j%2==0 and j!=2:f+=[(a,c,b),(b,c,d)] if j in(0,) else [(a,c,d),(a,d,b)]
            else:f+=[(a,c,d,b)] if j==2 else [(a,c,d),(a,d,b)]
    f.append(tuple(range(n)));k=len(v);v.append((0,0,spitze));l=(len(stufen)-1)*n;f+=[(l+i,k,l+(i+1)%n) for i in range(n)];return v,f
def juwel(art,c,durch=1,rauh=.02,ior=1.75,leucht=.10,n=16,gross=.92,**k):
    v,f=schliff(art,n);o=netz('juwel',[tuple(q*gross for q in p) for p in v],f);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    m=stoff('juwel',c,rauh,0,durch,ior,c,leucht);o.data.materials.append(m);o.rotation_euler=(math.radians(62),math.radians(-9),math.radians(12));o.location=(0,0,0);bpy.context.view_layer.update();o.location.z=-min((o.matrix_world@v_.co).z for v_ in o.data.vertices)+.01;b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=2;b.limit_method='ANGLE';b.angle_limit=math.radians(12);return o,m
def rund(c,fl,leucht,durch):
    # polished, without facets
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48);o=bpy.context.object;o.scale=(.86,.62,1.0);o.location=(0,0,1.0);o.rotation_euler=(0,math.radians(14),math.radians(18));bpy.ops.object.shade_smooth();m=stoff('rund',c,.06,0,durch,1.54,c,leucht);b=rau(m,3.2,.04,.01,fl);o.data.materials.append(m);return o,m
def kristall(c,punkte,durch=.9,leucht=.35,rauh=.05):
    m=stoff('kristall',c,rauh,0,durch,1.6,c,leucht);rau(m,9,.10,.01);r=np.random.default_rng(len(punkte)*7+c[0])
    for x,y,h,d,nx,ny in punkte:
        n=6;v=[];kr=r.uniform(.93,1.07,n)
        for z,s in((-.3,.92),(h*.70,1),(h,.0)):
            if s:v+=[(math.cos(2*math.pi*i/n)*d*s*kr[i],math.sin(2*math.pi*i/n)*d*s*kr[i],z+(r.uniform(-.06,.06)*h if z>0 else 0)) for i in range(n)]
            else:v.append((d*.12,0,h))
        f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)]+[tuple(range(n))[::-1]];o=netz('k',v,f);o.location=(x,y,0);o.rotation_euler=(ny,nx,r.uniform(0,1));b=o.modifiers.new('b','BEVEL');b.width=.014;b.segments=2;o.data.materials.append(m)
    # broken ground
    for i in range(9):stein((r.uniform(-.8,.8),r.uniform(-.55,.35),.06),(r.uniform(.12,.3),)*3,(46,40,42),i+c[1])
def stein(p,g,c,saat,zeichen=None,stufe=4,rauheit=.8,uneben=.22,flaechen=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=stufe,radius=1);o=bpy.context.object;q=Vector((saat*3.1,saat*1.7,saat*.9))
    for v in o.data.vertices:n=v.co.normalized();v.co=n*(1+uneben*noise.noise(n*1.3+q)+uneben*.35*noise.noise(n*3.6+q))
    o.scale=g;o.location=p;m=stoff('stein',c,rauheit);rau(m,7,.5,.05,[(.25,tuple(int(x*.45) for x in c)),(.55,c),(.8,tuple(min(255,int(x*1.45)) for x in c))]);o.data.materials.append(m);bpy.ops.object.shade_smooth();return o,m
def quader(g,fase,c,rauheit=.75,teil=5,uneben=.03,saat=1):
    bpy.ops.mesh.primitive_cube_add(size=2);o=bpy.context.object;o.scale=g;bpy.ops.object.transform_apply(scale=True);b=o.modifiers.new('b','BEVEL');b.width=fase;b.segments=4;s=o.modifiers.new('s','SUBSURF');s.subdivision_type='SIMPLE';s.levels=s.render_levels=teil
    t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.35;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=uneben*2;d.texture_coords='GLOBAL' if saat>1 else 'LOCAL';m=stoff('quader',c,rauheit);k=rau(m,11,.4,.03,[(.3,tuple(int(x*.6) for x in c)),(.55,c),(.8,tuple(min(255,int(x*1.35)) for x in c))]);o.data.materials.append(m);bpy.ops.object.shade_smooth();return o,m,k
def striche(c,l,w,x=0,y=0,s=1):
    c.set_line_width(w)
    for p in l:
        c.move_to(x+p[0][0]*s,y+p[0][1]*s)
        for a,b in p[1:]:c.line_to(x+a*s,y+b*s)
        c.stroke()
RUNEN=[[((0,-1),(0,1)),((0,-.85),(.55,-.35),(0,.1))],[((-.4,-1),(-.4,1)),((.4,-1),(.4,1)),((-.4,-.3),(.4,.3))],[((0,-1),(0,1)),((-.5,-.45),(0,-1),(.5,-.45))],[((-.45,1),(-.45,-1),(.45,-.3),(-.45,.2))]]
def teil(pfade,dicke,m,zyk=False,flach=None):
    k=bpy.data.curves.new('p','CURVE');k.dimensions='3D';k.bevel_depth=dicke;k.bevel_resolution=6
    for q in pfade:
        s=k.splines.new('NURBS');s.points.add(len(q)-1)
        for a,b in zip(s.points,q):a.co=(*b,1)
        s.use_endpoint_u=True;s.use_cyclic_u=zyk;s.order_u=4
    o=bpy.data.objects.new('p',k);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m)
    if flach:o.scale=flach
    return o
def runenwetzstein():
    o,m,b=quader((1.25,.42,.24),.05,(104,108,116),.6,5,.02);gravur(m,lambda c:[striche(c,RUNEN[i],.036,(-.66+i*.44),0,.17) for i in range(4)],(2.5,2.5*.3) if 0 else (2.5,2.5),(90,190,255),3,.03,b);o.rotation_euler=(math.radians(34),0,math.radians(-16));o.location=(0,0,.47)
    h,hm,_=quader((.62,.40,.10),.04,(74,46,28),.6,4,.01);h.scale=(1.5,1,2.0);h.location=(.06,.22,.20);h.rotation_euler=(0,0,math.radians(-16))
def giftstein():
    o,m=stein((0,0,.80),(1.0,.72,.78),(52,66,44),3.7,None,6,.45,.34);t=m.node_tree;v=t.nodes.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=2.3;k=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.5;mi=t.nodes.new('ShaderNodeMix');mi.data_type='VECTOR';mi.inputs[0].default_value=.22;t.links.new(k.outputs['Object'],mi.inputs[4]);t.links.new(k.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs['Color'],mi.inputs[5]);t.links.new(mi.outputs[1],v.inputs['Vector'])
    r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.0;r.inputs[2].default_value=.035;r.inputs[3].default_value=2.6;r.inputs[4].default_value=0;t.links.new(v.outputs['Distance'],r.inputs[0]);p=t.nodes['Principled BSDF'];p.inputs['Emission Color'].default_value=(*lin((120,255,60)),1);t.links.new(r.outputs[0],p.inputs['Emission Strength'])
    g=stoff('gift',(110,240,50),.05,0,.6,1.4,(110,240,50),.7)
    for x,y,s in((-.72,-.62,.30),(.62,-.72,.36),(.08,-.92,.20),(1.05,-.35,.14),(-1.12,-.30,.12)):bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=(x,y,.0));q=bpy.context.object;q.scale=(s,s*.8,s*.22);bpy.ops.object.shade_smooth();q.data.materials.append(g)
    for x,z in((-.55,.72),(.40,.52),(.72,.95)):bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=(x,-.60+abs(x)*.16,z));q=bpy.context.object;q.scale=(.06,.05,.11);bpy.ops.object.shade_smooth();q.data.materials.append(g)
def duellantenband():
    n,h=128,.34;v=[];f=[]
    for i in range(n):
        a=2*math.pi*i/n;r=1.0+.012*math.sin(a*5+1);w=.03*math.sin(a*2+.6)
        for z,d in((-h,0),(-h*.9,.02),(-h*.5,.03),(0,.034),(h*.5,.03),(h*.9,.02),(h,0)):v.append((math.cos(a)*(r+d),math.sin(a)*(r+d)*.82,z+w))
    for i in range(n):
        for j in range(6):a=i*7+j;b=(i+1)%n*7+j;f.append((a,b,b+1,a+1))
    o=netz('band',v,f,True);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.05;m=stoff('band',(128,16,26),.85,samt=.6);rau(m,60,.35,.012);o.data.materials.append(m);o.location=(0,.05,.95);o.rotation_euler=(math.radians(22),math.radians(-10),math.radians(8));gold=stoff('gold',(226,164,70),.28,1);rau(gold,30,.15,.01)
    for z in(-h*.86,h*.86):
        p=teil([[(math.cos(2*math.pi*i/48)*1.045,math.sin(2*math.pi*i/48)*.86,z+.03*math.sin(4*math.pi*i/48+.6)) for i in range(48)]],.030,gold,True);p.parent=o
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.42,depth=.10,location=(0,-.91,0),rotation=(math.radians(90),0,0));q=bpy.context.object;b=q.modifiers.new('b','BEVEL');b.width=.03;b.segments=4;q.parent=o;si=stoff('silber',(196,202,212),.26,1);q.data.materials.append(si);bpy.ops.object.shade_smooth()
    def klingen(c):
        c.set_line_width(.05);c.arc(0,0,.84,0,7);c.stroke()
        for v_ in(-1,1):
            c.save();c.rotate(v_*.72);c.move_to(0,-.70);c.line_to(.07,-.56);c.line_to(.07,.28);c.line_to(-.07,.28);c.line_to(-.07,-.56);c.close_path();c.fill();c.rectangle(-.22,.28,.44,.08);c.fill();c.rectangle(-.045,.36,.09,.24);c.fill();c.arc(0,.64,.07,0,7);c.fill();c.restore()
    gravur(si,klingen,(.84,.84),None,0,-.035)
    for s_,l in((-1,1.0),(1,.8)): # loose ends
        k=[];w=.16
        for i in range(24):t=i/23;k.append((s_*(.10+.34*t+.07*math.sin(t*6)),-.02+.10*math.sin(t*5+s_),-.36-l*t*.62))
        v=[];f=[]
        for i,(x,y,z) in enumerate(k):v+=[(x-w*.5,y,z),(x,y-.02,z-.01),(x+w*.5,y,z)]
        for i in range(23):
            for j in(0,1):a=i*3+j;f.append((a,a+1,a+4,a+3))
        e=netz('ende',v,f,True);e.data.materials.append(m);e.modifiers.new('s','SOLIDIFY').thickness=.025;e.modifiers.new('u','SUBSURF').render_levels=2;e.location=(0,-.90,.90)
def bebensiegel():
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=1.0,depth=.30);o=bpy.context.object;b=o.modifiers.new('b','BEVEL');b.width=.06;b.segments=4;b.limit_method='ANGLE';m=stoff('siegel',(112,90,68),.75);k=rau(m,8,.5,.04,[(.3,(60,46,34)),(.55,(118,94,70)),(.8,(166,138,106))]);o.data.materials.append(m);r=np.random.default_rng(4)
    def zeichen(c):
        c.set_line_width(.035);c.arc(0,0,.88,0,7);c.stroke();c.set_line_width(.02);c.arc(0,0,.66,0,7);c.stroke()
        for i in range(8):c.save();c.rotate(i*math.pi/4);striche(c,RUNEN[i%4],.028,0,-.77,.075);c.restore()
        striche(c,[((-.44,-.32),(0,.44),(.44,-.32),(-.44,-.32)),((-.25,.02),(.25,.02))],.075)
        for a0 in(.35,1.7,2.9,4.1,5.35): # cracks
            x,y,a=math.cos(a0)*.36,math.sin(a0)*.36,a0;c.move_to(x,y)
            for i in range(9):a+=r.normal(0,.42);a=a0+(a-a0)*.7;x+=math.cos(a)*.085;y+=math.sin(a)*.085;c.line_to(x,y)
            c.set_line_width(.022);c.stroke()
    gravur(m,zeichen,(2,2),(255,130,30),2.6,.05,k);o.rotation_euler=(math.radians(64),0,math.radians(-10));o.location=(0,0,.98)
    for i in range(11):stein((r.uniform(-1.3,1.3),r.uniform(-.95,.1),.05),(r.uniform(.06,.17),)*3,(104,84,64),i+2)
def audistein():
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64);o=bpy.context.object;o.scale=(1.02,.98,.42);bpy.ops.object.transform_apply(scale=True);bpy.ops.object.shade_smooth();m=stoff('audi',(28,74,84),.12,0,.25,1.5);k=rau(m,2.6,.03,.01,[(.3,(10,36,46)),(.52,(26,92,100)),(.75,(70,160,160))]);o.data.materials.append(m)
    def wellen(c):
        for r,w,n_ in((.17,.045,1),(.33,.030,3),(.48,.022,5)):
            for i in range(n_):c.set_line_width(w);z=2*math.pi/n_;c.arc(0,0,r,i*z+r*4,(i+1)*z+r*4-(.28 if n_>1 else 0));c.stroke()
        c.arc(0,0,.06,0,7);c.fill()
        for i in range(12):c.save();c.rotate(i*math.pi/6);striche(c,RUNEN[i%4],.018,0,-.70,.06);c.restore()
    gravur(m,wellen,(2.04,1.96),(80,255,230),2.6,.02,k);o.rotation_euler=(math.radians(60),0,math.radians(-12));o.location=(0,0,1.02);si=stoff('silber',(190,198,210),.25,1);rau(si,20,.2,.01)
    p=teil([[(math.cos(2*math.pi*i/64)*1.04,math.sin(2*math.pi*i/64)*1.0,0) for i in range(64)]],.055,si,True);p.parent=o
    for i in range(6):
        a=math.pi/3*i+.3;q=teil([[(math.cos(a)*1.04,math.sin(a)*1.0,0),(math.cos(a)*.97,math.sin(a)*.94,.16),(math.cos(a)*.84,math.sin(a)*.81,.255)]],.036,si);q.parent=o
def decke():
    # rolled up, held by two straps
    L=1.28;d=.115;v=[];f=[];n=230;w=9;um=3.6
    pf=[]
    for i in range(n):t=i/(n-1);a=t*um*2*math.pi+1.1;r=.13+.57*t+.012*math.sin(a*3);pf.append((math.cos(a)*r,math.sin(a)*r*.96))
    for i,(y,z) in enumerate(pf):
        for j in range(w):x=(j/(w-1)*2-1);v.append((x*L+(.03*math.sin(i*.10)+.02*math.sin(i*.37))*x,y+.008*noise.noise(Vector((x*3,i*.12,0))),z+.010*noise.noise(Vector((x*3,i*.12,5)))))
    for i in range(n-1):
        for j in range(w-1):a=i*w+j;f.append((a,a+1,a+w+1,a+w))
    o=netz('decke',v,f,True);s=o.modifiers.new('s','SOLIDIFY');s.thickness=d;s.offset=0;b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=3;b.limit_method='ANGLE';u=o.modifiers.new('u','SUBSURF');u.levels=u.render_levels=2;t_=bpy.data.textures.new('w','CLOUDS');t_.noise_scale=.045;e=o.modifiers.new('d','DISPLACE');e.texture=t_;e.strength=.022;e.texture_coords='OBJECT' if 0 else 'LOCAL'
    m=stoff('wolle',(150,124,92),.95,samt=.15);b_=rau(m,95,.9,.02);t=m.node_tree;c=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(c.outputs['Object'],x.inputs[0]);mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-L;mr.inputs[2].default_value=L;t.links.new(x.outputs[0],mr.inputs[0]);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';el=r.color_ramp.elements;W=(138,108,72);R=(120,30,22);B=(36,44,62)
    fa=[(0,W),(.07,R),(.12,W),(.145,B),(.165,W),(.835,B),(.855,W),(.88,R),(.93,W)]
    el.remove(el[1]);el[0].position=0;el[0].color=(*lin(W),1)
    for p,g in fa[1:]:q=el.new(p);q.color=(*lin(g),1)
    t.links.new(mr.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']);o.data.materials.append(m)
    le=stoff('leder',(84,48,26),.5);rau(le,24,.35,.02);me=stoff('messing',(214,160,84),.3,1)
    for x0 in(-.52,.52):
        k=[];nn=40;v=[];f=[]
        for i in range(nn):a=2*math.pi*i/nn;ra=max(math.hypot(y,z) for y,z in pf[-90:] if abs((math.atan2(z,y)-a+math.pi)%(2*math.pi)-math.pi)<.16)+d/2+.045;k.append((math.cos(a)*ra,math.sin(a)*ra))
        for y,z in k:v+=[(x0-.085,y,z),(x0+.085,y,z)]
        for i in range(nn):a=2*i;b2=2*((i+1)%nn);f.append((a,a+1,b2+1,b2))
        g=netz('riemen',v,f,True);g.modifiers.new('s','SOLIDIFY').thickness=.05;g.data.materials.append(le);g.parent=o
        p=teil([[(x0-.13,-.80,.14),(x0+.13,-.80,.14),(x0+.13,-.80,-.14),(x0-.13,-.80,-.14)]],.024,me,True);p.data.splines[0].order_u=2;p.parent=o
        p=teil([[(x0,-.83,.14),(x0,-.84,-.12)]],.016,me);p.parent=o
    o.location=(0,0,.80);o.rotation_euler=(0,0,math.radians(24))
S=lambda *a:list(a)
def nach(f):
    # light spills a little, the corners fall into the dark like in the painted pictures
    import cv2
    q=cv2.imread(f).astype(np.float32);h=np.clip(q-150,0,None);g=cv2.GaussianBlur(h,(0,0),G*.018)*.45+cv2.GaussianBlur(h,(0,0),G*.06)*.55;y,x=np.mgrid[0:G,0:G]/G-.5;v=1-np.clip((np.hypot(x,y)-.36)/.38,0,1)*.75;cv2.imwrite(f,np.clip((255-(255-q)*(255-np.clip(g,0,255))/255)*v[...,None],0,255).astype(np.uint8))
    ausschnitt(f)
def ausschnitt(f):
    # a little closer, a little lighter: in the shops the picture is small
    import cv2
    n=os.path.basename(f)[:-4];w=1 if n=='decke' else .92 if n=='bp_s01' else .82;q=cv2.imread(f);h=q.shape[0];x=int(h*(1-w)/2);y=int(h*(1-w)*.40);q=cv2.resize(q[y:y+int(h*w),x:x+int(h*w)],(h,h),interpolation=cv2.INTER_CUBIC);cv2.imwrite(f,np.clip((q/255.)**.86*255+.5,0,255).astype(np.uint8))
DINGE={
 'juwel_rubin':lambda:juwel('oval',(214,14,34),leucht=.12),'juwel_saphir':lambda:juwel('kissen',(22,62,220),leucht=.14),'juwel_topas':lambda:juwel('sechs',(255,176,24),leucht=.10,n=12),
 'juwel_bernstein':lambda:rund((236,126,22),[(.3,(150,56,4)),(.5,(240,138,30)),(.75,(255,204,96))],.18,.75),'juwel_aquamarin':lambda:juwel('tropfen',(120,226,236),leucht=.08,n=20),'juwel_smaragd':lambda:juwel('acht',(10,168,74),leucht=.12,n=8),
 'juwel_diamant':lambda:juwel('rund',(244,248,255),ior=2.2,leucht=.03),'juwel_onyx':lambda:juwel('kissen',(30,27,40),durch=0,rauh=.10,leucht=0),'juwel_blutstein':lambda:rund((40,60,44),[(.40,(16,34,26)),(.55,(38,62,46)),(.60,(120,10,12)),(.72,(200,26,20))],0,0),
 'juwel_leerenkristall':lambda:kristall((56,22,110),S((0,.1,1.75,.34,0,0),(-.46,0,1.15,.22,-.34,.05),(.46,-.05,1.3,.25,.30,-.05),(.18,-.38,.75,.17,.16,.30),(-.26,-.34,.62,.14,-.2,.25)),.75,.5),
 'juwel_amethyst':lambda:juwel('spitz',(140,40,220),leucht=.12,n=20),'juwel_kraft':lambda:kristall((255,116,40),S((0,.05,1.9,.36,.05,0),(-.44,-.05,1.0,.21,-.38,.1),(.42,-.1,1.2,.23,.34,.08)),.85,.45),
 'juwel_schutz':lambda:juwel('schild',(206,232,226),leucht=.10,n=20),'juwel_mana':lambda:kristall((74,144,255),S((0,.05,1.95,.38,-.06,0),(.45,0,1.1,.22,.36,.05),(-.42,-.1,.95,.2,-.30,.12),(.1,-.42,.6,.15,.1,.3)),.85,.45),
 'juwel_leben':lambda:juwel('herz',(255,84,120),leucht=.14,n=32),'juwel_glueck':lambda:juwel('klee',(255,206,70),leucht=.14,n=32),
 'bp_s01':runenwetzstein,'bp_s02':giftstein,'bp_s03':duellantenband,'bp_s04':bebensiegel,'audistein':audistein,'decke':decke}
for n in sys.argv[2:] or DINGE:
    leer();DINGE[n]();bpy.context.scene.render.filepath=f'{AUS}/{n}.png';bpy.ops.render.render(write_still=True);nach(f'{AUS}/{n}.png');print('FERTIG',n,flush=True)
