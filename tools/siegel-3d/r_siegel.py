# the seal: plate with gold setting, petrol enamel and engraved signs; second sheet: crystal, guard, lurker, bay, rune medal
import sys,os,math
D=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,D+'../tasche-3d')
from tasche3d import *
W=os.environ.get('NUR','')
def karte(n):return os.path.relpath(D+n,S.O)
def rendere(name):
    sc=bpy.context.scene;sc.render.filepath=D+name;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
def kr(r):return Point(280,280).buffer(r,96)
def ringe(r,b,t,m):S.stab('r',[(280+math.cos(a/180*math.tau)*r,280+math.sin(a/180*math.tau)*r) for a in range(180)],b,t,m,True)
if W in ('','platte'):
    leer(False);GOLD=metall('gold',(.90,.62,.23),(.07,.035,.01),.2,patina=.35,korn=.4);GRAV=metall('grav',(.88,.60,.22),(.06,.03,.01),.24,karte('grav_ring.png'),.9,patina=.3,feld=(.3,.75,.8,0));ECK=metall('eck',(.86,.58,.22),(.05,.026,.01),.26,karte('grav_ecke.png'),1.3,patina=.4,feld=(.36,.75,.75,0))
    EM=metall('email',(.011,.050,.066),(.003,.011,.017),.46,karte('grav_email.png'),.35,patina=.5,korn=.35,feld=(.25,.55,.5,0));EM.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.25;EM.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=0
    ST=stoff('wand',(.040,.075,.085),(.008,.016,.020),rau=.75,narbe=7,tief=.8,glanz=.25)
    koerper('wand',box(-20,-20,580,580),-.12,.1,.01,ST)
    # corner plates, cut by the round of the seal
    q=box(8,8,552,552).buffer(-6).buffer(6);ecken=q.difference(kr(273)).buffer(-2.2).buffer(2.2);koerper('ecke',ecken,.06,.14,.03,ECK)
    koerper('ring',kr(268).difference(kr(247)),.26,.3,.045,GRAV);ringe(267,.025,.24,GOLD);ringe(247.5,.022,.24,GOLD)
    koerper('email',kr(248),.06,.12,.01,EM)
    for r in (201,143,85):ringe(r,.026,.075,GOLD)
    for i in range(12):# rivets where the rings meet the setting
        a=(i+.5)/12*math.tau;kugel(280+math.cos(a)*257,280+math.sin(a)*257,4.2,.27,GOLD)
    rendere('platte.png')
def ort(i):return((i%4*140+70-280)/100,0,(280-70-i//4*140)/100)
if W in ('','teile'):
    leer();sc=bpy.context.scene;GOLD=metall('gold',(.90,.62,.23),(.07,.035,.01),.2,patina=.3,korn=.4);KU=metall('ku',(.62,.24,.11),(.05,.016,.01),.28,patina=.5,korn=.6);EI=metall('ei',(.34,.36,.40),(.03,.03,.035),.3,patina=.5);DK=stoff('dk',(.012,.030,.038),(.004,.008,.010),rau=.4,tief=.1)
    # crystal: colourless, the game tints it
    def kristall():
        me=bpy.data.meshes.new('k');bm=bmesh.new();ri=[]
        for z,r in ((-.52,.02),(-.27,.25),(.16,.31),(.56,.02)):ri.append([bm.verts.new((math.cos((i+.5)/6*math.tau)*r,math.sin((i+.5)/6*math.tau)*r*.8,z)) for i in range(6)])
        for a,b in zip(ri,ri[1:]):
            for i in range(6):bm.faces.new((a[i],a[(i+1)%6],b[(i+1)%6],b[i]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('k',me);sc.collection.objects.link(o);m=stein('kr',(.72,.74,.78),.10);me.materials.append(m);o.rotation_euler=(0,0,.35);b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=2
    def waechter():# armoured head that looks to the right
        for s in (-1,1):
            koerper('pl',Polygon([(334,280),(300,280+s*4),(262,280+s*10),(230,280+s*18),(246,280+s*30),(236,280+s*50),(268,280+s*44),(302,280+s*28)]),.16,.16,.04,KU);S.stab('k',[(332,280+s*2),(302,280+s*28),(268,280+s*44),(238,280+s*49)],.022,.17,GOLD)
        kugel(290,280,24,.08,KU,.7);kugel(293,280,15,.22,leuchte('gl',(1,.36,.04),1.1),.5);koerper('sp',box(291,266,295,294),.34,.05,.004,stoff('schwarz',(.01,.0,.0),(.0,.0,.0)))
    def linse():# hooded lens, looks inwards (to the left)
        for s in (-1,1):koerper('fl',Polygon([(222,280),(262,280+s*10),(306,280+s*22),(346,280+s*58),(300,280+s*50),(256,280+s*36)]),.12,.14,.035,EI);S.stab('k',[(224,280+s*3),(256,280+s*36),(300,280+s*50),(342,280+s*57)],.018,.14,GOLD)
        koerper('fa',Point(272,280).buffer(30,48),.2,.18,.05,GOLD);kugel(272,280,21,.2,stein('rot',(.55,.01,.02),.9),.6)
    def medaille():koerper('m',Point(280,280).buffer(50,64),.08,.14,.04,GOLD);koerper('i',Point(280,280).buffer(41,64),.095,.06,.01,DK);S.stab('r',[(280+math.cos(a/90*math.tau)*42,280+math.sin(a/90*math.tau)*42) for a in range(90)],.018,.10,GOLD,True)
    def bucht(an):
        def f():
            u=Polygon([(230,330),(230,276)]+[(280-math.cos(a/24*math.pi)*50,276-math.sin(a/24*math.pi)*50) for a in range(25)]+[(330,276),(330,330)]);i=Polygon([(242,331),(242,277)]+[(280-math.cos(a/24*math.pi)*38,277-math.sin(a/24*math.pi)*38) for a in range(25)]+[(318,277),(318,331)])
            koerper('b',u.difference(i),.14,.2,.04,GOLD);koerper('g',i,-.02,.05,.01,DK);kugel(280,224,9,.2,leuchte('lam',(.05,.85,.25),1.1) if an else stein('aus',(.10,.12,.10),0));koerper('lf',Point(280,224).buffer(13).difference(Point(280,224).buffer(8.5)),.2,.08,.02,GOLD)
        return f
    for i,f in enumerate((kristall,waechter,linse,medaille,bucht(False),bucht(True))):gruppe(neue(f),ort(i))
    rendere('teile.png')
