# Buttons, answer fields and frames as solid pieces: a gold setting with tracery in the corners on a sunken plate of dark enamel.
# Shadows and ambient occlusion come from the light itself (Cycles), wear and polish from the shape. Always lit from above, a = from the left, b = from the right.
# python goldknopf.py <out dir> [names]   one unit = 100 pixels, three pixels are one CSS pixel
import sys,os,math
_a=sys.argv;sys.argv=[_a[0],_a[1],'-'];_d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'goldrahmen.py')
exec(compile(open(_d).read().split('DINGE=')[0],_d,'exec'));sys.argv=_a
TEAL,DUNKEL,ROT=(8,104,116),(8,50,60),(74,16,26)
szene_alt=szene
def buehne(w,h,licht):
    szene_alt(w,h,licht);s=bpy.context.scene;s.view_settings.look='AgX - Medium High Contrast'
    for o in [o for o in s.objects if o.type=='LIGHT']:bpy.data.objects.remove(o)
    a=math.radians(licht)
    # one small bright lamp for clear shadows, one large soft one, both from above the button
    for n,e,g,p,f in(('k',620,1.1,(math.cos(a)*8,math.sin(a)*8,8.5),(255,244,226)),('w',240,9,(0,5,11),(196,232,244))):
        L=bpy.data.lights.new(n,'AREA');L.energy=e;L.size=g;L.color=lin(f);o=bpy.data.objects.new(n,L);o.location=p;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
    s.world.node_tree.nodes['Background'].inputs[1].default_value=1.65
    # a narrow bright window right above and darkness beside it: every rail gets a gleaming ridge and dark flanks
    r=[n for n in s.world.node_tree.nodes if n.type=='VALTORGB'][0].color_ramp
    while len(r.elements)>1:r.elements.remove(r.elements[-1])
    r.elements[0].position=0;r.elements[0].color=(*lin((70,120,134)),1)
    for p,f in((.20,(26,30,34)),(.36,(70,48,26)),(.44,(255,240,204)),(.56,(255,232,180)),(.65,(84,52,24)),(.76,(255,226,160)),(.88,(120,80,40)),(1,(255,240,206))):x=r.elements.new(p);x.color=(*lin(f),1)
def metall():
    # gold with a past: dark patina where nothing reaches (ambient occlusion), polished where hands do (edges)
    m=bpy.data.materials.new('metall');m.use_nodes=True;t=m.node_tree;N=t.nodes;V=t.links.new;p=N['Principled BSDF'];p.inputs['Metallic'].default_value=1
    ao=N.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.16;ao.samples=12;r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.22;e[0].color=(*lin((58,28,10)),1);e[1].position=.86;e[1].color=(*lin((255,208,116)),1);x=e.new(.55);x.color=(*lin((224,150,60)),1);V(ao.outputs['AO'],r.inputs[0]);V(r.outputs[0],p.inputs['Base Color'])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=7;n.inputs['Detail'].default_value=9;q=N.new('ShaderNodeMapRange');q.inputs[3].default_value=.07;q.inputs[4].default_value=.30;V(n.outputs[0],q.inputs[0]);V(q.outputs[0],p.inputs['Roughness'])
    f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=34;f.inputs['Detail'].default_value=4;b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.12;b.inputs['Distance'].default_value=.012;V(f.outputs[0],b.inputs['Height']);V(b.outputs[0],p.inputs['Normal']);return m
def email(farbe,Y,glanz=1.,ruhe=.36):
    # the middle stays even (ruhe), because the game squeezes or stretches it
    # enamel over dark metal: brighter towards the upper edge, clear coat, darkened under the setting
    m=bpy.data.materials.new('email');m.use_nodes=True;t=m.node_tree;N=t.nodes;V=t.links.new;p=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');V(g.outputs['Position'],s.inputs[0]);q=N.new('ShaderNodeMapRange');q.inputs[1].default_value=-Y;q.inputs[2].default_value=Y;V(s.outputs[1],q.inputs[0])
    r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;h=lambda k:tuple(min(1,v*k) for v in lin(farbe))+(1,);e[0].color=h(.42);e[1].color=h(1.9*glanz);x=e.new(ruhe);x.color=h(.78);x=e.new(1-ruhe);x.color=h(.86);V(q.outputs[0],r.inputs[0])
    q2=N.new('ShaderNodeMath');q2.operation='MULTIPLY';q2.inputs[1].default_value=1/1.5;V(s.outputs[0],q2.inputs[0]);x2=N.new('ShaderNodeMath');x2.operation='POWER';ab=N.new('ShaderNodeMath');ab.operation='ABSOLUTE';V(q2.outputs[0],ab.inputs[0]);V(ab.outputs[0],x2.inputs[0]);x2.inputs[1].default_value=2;w=N.new('ShaderNodeMapRange');w.inputs[1].default_value=0;w.inputs[2].default_value=1.6;w.inputs[3].default_value=1.0;w.inputs[4].default_value=.42;V(x2.outputs[0],w.inputs[0]);mw=N.new('ShaderNodeMix');mw.data_type='RGBA';mw.blend_type='MULTIPLY';mw.inputs[0].default_value=1;V(r.outputs[0],mw.inputs[6]);V(w.outputs[0],mw.inputs[7]);r=mw
    ao=N.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.22;ao.samples=16;k=N.new('ShaderNodeMapRange');k.inputs[1].default_value=.35;k.inputs[2].default_value=.95;k.inputs[3].default_value=.10;V(ao.outputs['AO'],k.inputs[0]);x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;V(r.outputs[2],x.inputs[6]);V(k.outputs[0],x.inputs[7]);V(x.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.55;p.inputs['Coat Weight'].default_value=.05;p.inputs['Coat Roughness'].default_value=.28;p.inputs['Specular IOR Level'].default_value=.0;return m
def kristallstoff():
    m=bpy.data.materials.new('k');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'].inputs;p['Base Color'].default_value=(*lin((12,120,186)),1);p['Roughness'].default_value=.05;p['Metallic'].default_value=.35;p['Emission Color'].default_value=(*lin((40,196,232)),1);p['Emission Strength'].default_value=.28;return m
def lichtfaden():
    m=bpy.data.materials.new('f');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'].inputs;p['Base Color'].default_value=(0,0,0,1);p['Emission Color'].default_value=(*lin((60,214,222)),1);p['Emission Strength'].default_value=.55;return m
def stein(x,y,w,h,mk,mg,z=.05,fassung=True):
    # four facets that meet in a point, each answers the light differently
    v=[(0,0,.9*w)]+[(a*w,b*h,0) for a,b in((0,1),(1,0),(0,-1),(-1,0))];e=bpy.data.meshes.new('s');e.from_pydata(v,[],[(0,i%4+1,i) for i in(1,2,3,4)]);e.update();o=bpy.data.objects.new('s',e);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);o.data.materials.append(mk)
    if fassung:linie([(x,y+h*1.16),(x+w*1.2,y),(x,y-h*1.16),(x-w*1.2,y)],.017,mg,True,z,eckig=True)
def umriss(X,Y,c,n=13):
    # an octagon whose corners swing slightly outward
    P=[]
    for sx,sy in((1,1),(1,-1),(-1,-1),(-1,1)):
        Q=[]
        for i in range(n):t=i/(n-1);b=math.sin(math.pi*t)*c*.16;Q.append((sx*(X-c*(1-t)+b*.7),sy*(Y-c*t+b*.7)))
        P+=Q if sx*sy>0 else Q[::-1]
    return P
def platte(P,z,m):
    e=bpy.data.meshes.new('p');e.from_pydata([(x,y,z) for x,y in P],[],[tuple(range(len(P)))[::-1]]);e.update();o=bpy.data.objects.new('p',e);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m)
def fang(w,h):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-.115));o=bpy.context.object;o.scale=(w/50,h/50,1);o.is_shadow_catcher=True;return o
def bogen(P0,P1,d,m,b,z=0,n=9):
    (x,y),(u,v)=P0,P1;nx,ny=v-y,x-u;linie([(x+(u-x)*t+nx*b*math.sin(math.pi*t),y+(v-y)*t+ny*b*math.sin(math.pi*t)) for t in [i/(n-1) for i in range(n)]],d,m,False,z,eckig=True)
def masswerk(sx,sy,X,Y,c,m,k=1.,mk=None):
    # tracery of the old buttons: a second arc runs behind the corner, struts tie it to the setting like leading in a window
    f=lambda a,b:(sx*(X-a*k),sy*(Y-b*k));R=.64;g=lambda t:((1-t)**2*R+2*t*(1-t)*.15,t*t*R+2*t*(1-t)*.15)
    linie([f(*g(i/16)) for i in range(17)],.0165,m,False,.008,eckig=True);e=c/k*.5-.03
    for t,o in((.27,(.44,.0)),(.27,(e*1.45,e*.45)),(.73,(.0,.44)),(.73,(e*.45,e*1.45))):linie([f(*g(t)),f(*o)],.0095,m,False,-.012,eckig=True)
    if not mk:linie([f(*g(.5)),f(e,e)],.0095,m,False,-.012,eckig=True)
    for t in(.27,.73):kugel(*f(*g(t)),.0215,m,.012)
    for o in((R,.0),(.0,R)):kugel(*f(*o),.021,m,.010)
    if mk:
        q=(g(.5)[0]+e)/2+.012;x,y=f(q,q);stein(x,y,.052,.052,mk,m,-.01,True)
def stueck(w,h,licht,farbe,rand=.0235,c=.30,k=1.,mk=False,glanz=1.,tief=.085,ader=True,ruhe=.36):
    buehne(w,h,licht);m=metall();X,Y=w/200-.13,h/200-.14;fang(w,h)
    P=umriss(X,Y,c);platte(P,-tief,email(farbe,Y,glanz,ruhe));linie(P,rand,m,True,0,eckig=True);linie(umriss(X-.004,Y-.004,c),rand*1.12,m,True,-.05,eckig=True)
    st=kristallstoff() if mk or ader else None
    for sx in(1,-1):
        for sy in(1,-1):masswerk(sx,sy,X,Y,c,m,k,st if mk else None)
    if ader:
        # a thread of arcane light along the inside
        lf=lichtfaden()
        for s in(1,-1):linie([(-X+.74*k,s*(Y-.075)),(X-.74*k,s*(Y-.075))],.0045,lf,False,-tief+.01,eckig=True)
def mulde(w,h,licht):
    # the place to write in: the plate lies deeper and stays dark
    stueck(w,h,licht,(9,27,32),.0185,.20,.62,False,.7,.14,False,.23)
def antwort(w,h,licht,farbe=DUNKEL,glanz=.85):stueck(w,h,licht,farbe,.0165,.20,.62,False,glanz,.06,False,.23)
def schlicht(w,h,licht):
    # what is not chosen: one thin gold thread around a flat dark plate, no tracery, no light
    buehne(w,h,licht);m=metall();X,Y=w/200-.13,h/200-.14;fang(w,h);P=umriss(X,Y,.17);platte(P,-.05,email(DUNKEL,Y,.55,.23));linie(P,.0125,m,True,0,eckig=True)
G=(480,216)
# the frame, the crown, the cross and the ring of goldrahmen.py, now in the same metal, the same light and with a shadow on what lies below
def szene(w,h,licht):buehne(w,h,licht);fang(w,h)
def gold(rau=.2,farbe=None):return metall()
DINGE={'knopf':(lambda w,h,l:stueck(w,h,l,DUNKEL),*G),'knopf_haupt':(lambda w,h,l:stueck(w,h,l,TEAL,mk=True,glanz=1.25),*G),'knopf_rot':(lambda w,h,l:stueck(w,h,l,ROT),*G),'antwort':(antwort,*G),'mulde':(mulde,*G),'schlicht':(schlicht,*G),'rahmen':(rahmen,512,512),'krone':(krone,220,72),'kreuz':(kreuz,64,64),'ring':(ring,128,128)}
if __name__=='__main__':
    for n in sys.argv[2:] or DINGE:
        f,w,h=DINGE[n]
        for name,l in(('a',128),('b',52)):
            f(w,h,l);bpy.context.scene.render.filepath=f'{AUS}/{n}_{name}.png';bpy.ops.render.render(write_still=True)
        print('FERTIG',n,flush=True)
