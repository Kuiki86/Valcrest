# second part: the open pouch seen from above, and a sheet of 16 cells (140 units each) with everything that lies in it
from tasche3d import *
W=os.environ.get('NUR','');random.seed(4)
def material():
    g=globals();g['LEDER']=stoff('leder',(.30,.125,.045),(.045,.016,.007),rau=.42,glanz=.45);g['KANTE']=stoff('kante',(.17,.068,.026),(.03,.012,.006),rau=.4,glanz=.45);g['FUTTER']=stoff('futter',(.060,.018,.026),(.012,.004,.006),rau=.95,narbe=60,tief=.35,glanz=.08);g['LOCH']=stoff('loch',(.016,.008,.005),(.003,.002,.001),rau=.95,glanz=.05)
    g['GARN']=stoff('garn',(.72,.55,.30),(.25,.16,.07),rau=.8,tief=.1);g['GOLD']=metall('gold',(.90,.62,.22),(.08,.04,.01),.18,patina=.25,korn=.4);g['KUPFER']=metall('kupfer',(.78,.34,.16),(.06,.022,.01),.24,patina=.4,korn=.5);g['SILBER']=metall('silber',(.80,.80,.78),(.06,.06,.065),.2,patina=.3,korn=.5);g['STAHL']=metall('stahl',(.62,.64,.66),(.05,.05,.05),.16,patina=.15,korn=.3)
def scheibe(x,y,r,vorn,dick,mat,fase=.02):return koerper('s',Point(x,y).buffer(r,48),vorn,dick,fase,mat)
def kreis(x,y,r,t,n=120):return [((x+math.cos(a/n*math.tau)*r-280)/100,-t,(280-y-math.sin(a/n*math.tau)*r)/100) for a in range(n+1)]
if W in ('','innen'):
    leer(False);material();MANTEL=stoff('mantel',(.030,.062,.075),(.006,.012,.016),rau=.9,narbe=26,tief=.55,glanz=.12,gewebe=True)
    flaeche('m',lambda u,v:(-3.2+6.4*u,.9-.12*math.sin(u*17+v*3),3.2-6.4*v),120,60,MANTEL)
    def beutel(u,v):# from the rolled rim down to the floor
        a=u*math.tau;q=v;r=2.62-(.52*q**.6 if q<.35 else .52*.35**.6+(q-.35)*.0);t=.30*math.sin(min(1,q/.22)*math.pi)-.0;tief=-(q**1.3)*.9
        f=(.055*math.cos(a*30+.8*math.sin(a*4))+.02*math.sin(a*13))*(1-.35*q);return(math.cos(a)*(r+f),-(.35*math.cos(q*2.0)+f*.9),math.sin(a)*(r+f))
    flaeche('rand',beutel,420,40,LEDER,True,.03)
    def boden(u,v):
        a=u*math.tau;r=2.32*(1-v);return(math.cos(a)*r,.12+.03*math.cos(a*30)*(1-v)**2+.03*math.sin(a*5+v*7),math.sin(a)*r)
    flaeche('boden',boden,300,50,FUTTER,True)
    cu=bpy.data.curves.new('z','CURVE');cu.dimensions='3D';cu.bevel_depth=.035;cu.bevel_resolution=4;s=cu.splines.new('POLY');s.points.add(359);s.use_cyclic_u=True
    for i,pt in enumerate(s.points):a=i/360*math.tau;f=.05*math.cos(a*30+.8*math.sin(a*4));r=2.50+f;pt.co=(math.cos(a)*r,-.38-f-.05*math.sin(a*30),math.sin(a)*r,1)
    o=bpy.data.objects.new('z',cu);bpy.context.scene.collection.objects.link(o);cu.materials.append(GARN)
    scheibe(280,280,98,.02,.10,LEDER,.03);scheibe(280,280,80,.05,.08,KANTE,.02);naht(kreis(280,280,89,.045),GARN)
    for i in range(16):
        a=i/16*math.tau;l,k=(74,46) if i%2==0 else (56,46);koerper('st',Polygon([(280+math.sin(a)*l,280-math.cos(a)*l),(280+math.sin(a+.06)*k,280-math.cos(a+.06)*k),(280+math.sin(a-.06)*k,280-math.cos(a-.06)*k)]),.06,.03,.005,GOLD)
    rendere('innen.png')
def zelle(i):return 70+i%4*140,70+i//4*140
def ort(i):x,y=zelle(i);return((x-280)/100,0,(280-y)/100)
def muenze(x,y,z,r,mat,kipp=(0,0,0)):
    def f():
        scheibe(280,280,r,.03,.06,mat,.014);S.stab('r',[(280+math.cos(a/48*math.tau)*(r-3),280+math.sin(a/48*math.tau)*(r-3)) for a in range(48)],.018,.03,mat,True)
        for k in range(4):a=k/4*math.tau;koerper('m',Polygon([(280+math.sin(a)*r*.62,280-math.cos(a)*r*.62),(280+math.sin(a+.7)*r*.2,280-math.cos(a+.7)*r*.2),(280,280),(280+math.sin(a-.7)*r*.2,280-math.cos(a-.7)*r*.2)]),.055,.03,.006,mat)
    return gruppe(neue(f),(x,y,z),kipp)
def kupfer(m):
    def f():
        for k in range(5):muenze(-.20+random.uniform(-.03,.03),-.12-.02*k,-.24+.085*k,31,m,(-68,random.uniform(-8,8),0))
        muenze(.22,-.24,-.16,31,m,(-26,16,20));muenze(.10,-.38,-.34,30,m,(-50,-12,0))
    return f
def tuch():
    T=stoff('seide',(.42,.045,.13),(.10,.008,.03),rau=.28,narbe=90,tief=.12,glanz=.7);B=stoff('saum',(.80,.52,.16),(.25,.13,.03),rau=.35,glanz=.6)
    def f(u,v):
        a=u*math.tau;r=(.10+.50*v**.8)*(1+.16*math.cos(a*5+v*2)+.07*math.cos(a*11));return(math.cos(a)*r,-.36+.42*v+.07*math.cos(a*9+v*5)*v,math.sin(a)*r*.92-.02)
    flaeche('t',f,260,60,T,True,.012);flaeche('t2',lambda u,v:tuple(c*(1.0) for c in f(u,.93+.09*v)),260,4,B,True,.02)
    flaeche('k',lambda u,v:(math.cos(u*math.tau)*.13*math.sin(v*math.pi*.5+.3)*(1+.12*math.cos(u*math.tau*6)),-.34-.20*math.cos(v*math.pi*.5),math.sin(u*math.tau)*.13*math.sin(v*math.pi*.5+.3)*(1+.12*math.cos(u*math.tau*6))),60,12,T,True)
def edel(x,z,t,r,f,mat):
    me=bpy.data.meshes.new('e');bm=bmesh.new();R=[(0,.5),(r*.55,.5),(r,.18),(r*.98,0)];ringe=[]
    for q,(rr,h) in enumerate(R[1:]):ringe.append([bm.verts.new((math.cos((i+.5*(q%2))/8*math.tau)*rr,-h*r,math.sin((i+.5*(q%2))/8*math.tau)*rr)) for i in range(8)])
    bm.faces.new(ringe[0])
    for a,b in zip(ringe,ringe[1:]):
        k=ringe.index(a)
        for i in range(8):
            j=(i+1)%8
            if k%2==0:bm.faces.new((a[i],b[i],a[j]));bm.faces.new((a[j],b[i],b[j]))
            else:bm.faces.new((a[i],b[i],b[j]));bm.faces.new((a[i],b[j],a[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('e',me);bpy.context.scene.collection.objects.link(o);o.location=(x,-t,z);me.materials.append(f)
    S.stab('f',[(280+x*100+math.cos(a/40*math.tau)*r*104,280-z*100+math.sin(a/40*math.tau)*r*104) for a in range(40)],.028,t,mat,True)
def ring():
    bpy.ops.mesh.primitive_torus_add(major_radius=.30,minor_radius=.055,major_segments=96,minor_segments=24,location=(0,-.2,-.12),rotation=(math.radians(62),0,math.radians(18)));o=bpy.context.object;o.data.materials.append(GOLD);bpy.ops.object.shade_smooth()
    edel(0,.20,.34,.17,stein('rubin',(.75,.01,.03)),GOLD)
def amulett():
    for i in range(34):
        a=math.pi*(1.05+i/33*.90);x=math.cos(a)*.42;z=.30-math.sin(a)*-.34;bpy.ops.mesh.primitive_torus_add(major_radius=.036,minor_radius=.012,location=(math.cos(math.pi*i/33)*.42,-.12,.02+math.sin(math.pi*i/33)*.50),rotation=(math.radians(90 if i%2 else 30),math.radians(180*i/33),0));bpy.context.object.data.materials.append(GOLD)
    scheibe(280,300,38,.16,.09,GOLD,.03);S.stab('r',[(280+math.cos(a/60*math.tau)*33,300+math.sin(a/60*math.tau)*33) for a in range(60)],.02,.17,GOLD,True);edel(0,-.20,.18,.18,stein('saphir',(.01,.10,.80),.35),GOLD)
    for i in range(8):a=(i+.5)/8*math.tau;kugel(280+math.cos(a)*28,300+math.sin(a)*28,3.4,.18,GOLD)
def messer():
    H=stoff('holz',(.22,.08,.03),(.05,.015,.006),rau=.35,narbe=8,tief=.3,glanz=.6)
    def f():
        koerper('kl',Polygon([(286,272),(330,266),(342,274),(328,284),(286,290)]),.10,.05,.012,STAHL);koerper('g',box(222,266,292,292).buffer(5),.15,.12,.04,H)
        for x in (222,288):koerper('b',box(x-6,263,x+6,295).buffer(3),.17,.15,.03,GOLD)
        for x in (240,256,272):kugel(x,279,3,.16,GOLD)
    gruppe(neue(f),(0,0,-.02),(0,-32,0),1.0)
def siegel():
    G=stoff('gestein',(.20,.22,.23),(.05,.055,.06),rau=.7,narbe=14,tief=.9);u=Polygon([(280+math.cos(a)*(44+4*math.sin(a*3+1)),280+math.sin(a)*(38+3*math.cos(a*4))) for a in [i/14*math.tau for i in range(14)]]);koerper('g',u,.22,.26,.09,G)
    for a,b in (((280,254),(280,306)),((280,268),(298,254)),((280,286),(298,272)),((262,292),(280,306))):S.stab('r',[a,b],.034,.225,leuchte('l',(.05,.80,.95),2.2))
def glocke():
    S.dreh(280,[(4,240),(12,242),(20,250),(25,266),(28,284),(34,300),(40,308),(40,313),(34,314)],GOLD,.2);kugel(280,318,8,.2,GOLD,1);S.stab('o',[(280+math.cos(a/20*math.tau)*8,234+math.sin(a/20*math.tau)*8) for a in range(20)],.03,.2,GOLD,True)
def fach(licht=False):
    def f():
        scheibe(280,280,50,-.02,.05,LOCH);u=Point(280,280).buffer(58,64)
        koerper('r',u.difference(Point(280,280).buffer(44,64)),.10,.14,.05,KANTE if licht else LEDER);naht(kreis(280,280,51.5,.115,90),GARN,.10,.06,.012)
        if licht:
            koerper('l',Polygon([(258,306),(258,276),(262,262),(270,253),(280,250),(290,253),(298,262),(302,276),(302,306)]),.03,.03,.005,leuchte('tag',(.10,.48,.80),.9));koerper('p',Polygon([(280,258),(295,276),(286,276),(286,300),(274,300),(274,276),(265,276)]),.09,.05,.01,GOLD)
    return f
if W in ('','teile'):
    leer();material();HAND=stoff('hand',(.034,.028,.030),(.006,.005,.006),rau=.36,narbe=42,tief=.42,glanz=.5);BAND=stoff('band',(.16,.066,.026),(.03,.012,.006),rau=.4);AERMEL=stoff('aermel',(.085,.022,.034),(.015,.005,.008),rau=.9,narbe=30,gewebe=True,glanz=.1)
    for i,f in enumerate((kupfer(KUPFER),kupfer(SILBER),tuch,ring,amulett,messer,siegel,glocke,fach(),fach(True))):gruppe(neue(f),ort(i),(0,0,0),(1.2,1.2,.86,1.05,1,.96,1.12,1.06,1,1)[i])
    rendere('teile.png')
if W in ('','griff'):
    leer();material();HAND=stoff('hand',(.034,.028,.030),(.006,.005,.006),rau=.36,narbe=42,tief=.42,glanz=.5);BAND=stoff('band',(.16,.066,.026),(.03,.012,.006),rau=.4);AERMEL=stoff('aermel',(.085,.022,.034),(.015,.005,.008),rau=.9,narbe=30,gewebe=True,glanz=.1)
    gruppe(neue(lambda:hand(HAND,BAND,AERMEL,GOLD,.0)),(-1.4,-.1,-.4),(0,0,0),1);gruppe(neue(lambda:hand(HAND,BAND,AERMEL,GOLD,1.0)),(1.4,-.1,-.4),(0,0,0),1);rendere('griff.png')
