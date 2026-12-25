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
    leer(False);GOLD=metall('gold',(.90,.62,.23),(.07,.035,.01),.2,patina=.35,korn=.4);GRAV=metall('grav',(.88,.60,.22),(.06,.03,.01),.24,karte('grav_ring.png'),.9,patina=.3,feld=(.3,.75,.8,0));ECK=metall('eck',(.62,.39,.15),(.028,.020,.012),.3,karte('grav_ecke.png'),1.3,patina=.45,feld=(.36,.75,.9,0))
    EM=metall('email',(.011,.050,.066),(.003,.011,.017),.46,karte('grav_email.png'),.35,patina=.5,korn=.35,feld=(.25,.55,.5,0));EM.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.25;EM.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=0
    ST=stoff('wand',(.040,.075,.085),(.008,.016,.020),rau=.75,narbe=7,tief=.8,glanz=.25)
    koerper('wand',box(-20,-20,580,580),-.12,.1,.01,ST)
    # corner plates, cut by the round of the seal
    koerper('grund',box(-20,-20,580,580),.0,.1,.01,GOLD)
    for sx in (-1,1):
        for sy in (-1,1):
            X=lambda v:280+sx*v;Y=lambda v:280+sy*v
            f=box(min(X(20),X(268)),min(Y(20),Y(268)),max(X(20),X(268)),max(Y(20),Y(268))).difference(kr(282)).buffer(-5).buffer(5);f=max(f.geoms,key=lambda g:g.area) if hasattr(f,'geoms') else f
            koerper('ecke',f,.03,.06,.012,ECK);r=list(f.exterior.coords)[:-1];S.stab('rand',r,.026,.045,GOLD,True)
    koerper('leiste',box(-20,-20,580,580).difference(box(4.5,4.5,555.5,555.5)),.12,.14,.03,GOLD)
    koerper('ring',kr(268).difference(kr(247)),.26,.3,.045,GRAV);ringe(267,.025,.24,GOLD);ringe(247.5,.022,.24,GOLD)
    koerper('email',kr(248),.06,.12,.01,EM)
    # the bed of the eight lamps at the foot of the ring
    b=[(280+math.cos(math.pi/2+v)*265,280+math.sin(math.pi/2+v)*265) for v in [i/30*.36 for i in range(-30,31)]]+[(280+math.cos(math.pi/2+v)*249.5,280+math.sin(math.pi/2+v)*249.5) for v in [i/30*.36 for i in range(30,-31,-1)]];koerper('bett',Polygon(b).buffer(-3).buffer(3),.275,.04,.01,EM);S.stab('bettrand',list(Polygon(b).buffer(-3).buffer(3).exterior.coords)[:-1],.014,.285,GOLD,True)
    for i in range(12):# rivets where the rings meet the setting
        a=(i+.5)/12*math.tau
        if i in (2,3):continue
        kugel(280+math.cos(a)*257,280+math.sin(a)*257,4.2,.27,GOLD)
    rendere('platte.png')
if W in ('','fassung'):
    # setting of the stone, radius 250: beads outside, a sunk band for the signs, an eight sided opening that fits the stone without a gap
    leer();GOLD=metall('gold',(.90,.62,.23),(.07,.035,.01),.2,patina=.3,korn=.4);MATT=metall('matt',(.66,.42,.15),(.05,.026,.01),.34,patina=.4,korn=.6);DK=stoff('dk',(.012,.030,.060),(.004,.008,.016),rau=.4,tief=.1)
    acht=lambda r:Polygon([(280+math.cos((i+.5)*math.tau/8)*r,280+math.sin((i+.5)*math.tau/8)*r) for i in range(8)])
    koerper('bett',kr(200),-.1,.05,.01,DK);koerper('scheibe',kr(249).difference(acht(180)),.12,.34,.05,MATT)
    koerper('kragen',acht(203).difference(acht(177.5)),.3,.3,.07,GOLD);koerper('rand',kr(250).difference(kr(229)),.2,.2,.03,GOLD);ringe(248,.035,.2,GOLD);ringe(231,.028,.2,GOLD)
    for i in range(72):a=i/72*math.tau;kugel(280+math.cos(a)*239.5,280+math.sin(a)*239.5,6.2,.21,GOLD,.8)
    rendere('fassung.png')
def ort(i):return((i%4*140+70-280)/100,0,(280-70-i//4*140)/100)
if W in ('','teile'):
    leer();sc=bpy.context.scene;GOLD=metall('gold',(.90,.62,.23),(.07,.035,.01),.2,patina=.3,korn=.4);KU=metall('ku',(.62,.24,.11),(.05,.016,.01),.28,patina=.5,korn=.6);EI=metall('ei',(.34,.36,.40),(.03,.03,.035),.3,patina=.5);DK=stoff('dk',(.012,.030,.038),(.004,.008,.010),rau=.4,tief=.1)
    # crystal: colourless, the game tints it
    def kristall():
        me=bpy.data.meshes.new('k');bm=bmesh.new();ri=[]
        for z,r in ((-.56,.015),(-.30,.21),(-.02,.31),(.24,.27),(.60,.015)):ri.append([bm.verts.new((math.cos((i+.5)/7*math.tau)*r,math.sin((i+.5)/7*math.tau)*r*.9,z)) for i in range(7)])
        for a,b in zip(ri,ri[1:]):
            for i in range(7):bm.faces.new((a[i],a[(i+1)%7],b[(i+1)%7],b[i]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('k',me);sc.collection.objects.link(o);m=stein('kr',(.62,.64,.68),.02);q=m.node_tree.nodes['Principled BSDF'];q.inputs['Metallic'].default_value=.8;q.inputs['Roughness'].default_value=.24;me.materials.append(m);o.rotation_euler=(0,0,.2);b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=2
    def waechter():# armoured eye that looks to the right: a pointed shield with two swept blades
        for s in (-1,1):
            koerper('kl',Polygon(S.glatt([(312,280+s*14,1),(286,280+s*36),(248,280+s*50),(214,280+s*54,1),(232,280+s*42),(238,280+s*32,1),(222,280+s*30),(206,280+s*24,1),(236,280+s*16),(262,280+s*12,1),(312,280+s*14,1)])).buffer(0),.1,.12,.035,KU)
            S.stab('k',S.glatt([(338,280,1),(312,280+s*19),(284,280+s*37),(248,280+s*51),(216,280+s*54)]),.022,.15,GOLD)
        koerper('sch',Polygon(S.glatt([(340,280,1),(318,262),(290,252),(262,260),(248,280),(262,300),(290,308),(318,298),(340,280,1)])).buffer(0),.24,.22,.06,KU)
        koerper('fa',Point(288,280).buffer(23,48),.29,.12,.03,GOLD);kugel(288,280,17,.27,leuchte('gl',(1,.13,.0),.10),.6);koerper('sp',Point(0,0).buffer(1,24) and Polygon([(288+math.cos(i/24*math.tau)*4,280+math.sin(i/24*math.tau)*13.5) for i in range(24)]),.4,.05,.004,stoff('schwarz',(.01,.0,.0),(.0,.0,.0)))
    def linse():# hooded lens, looks inwards (to the left)
        for s in (-1,1):koerper('fl',Polygon(S.glatt([(220,280,1),(262,280+s*4),(300,280+s*16),(344,280+s*56,1),(300,280+s*48),(256,280+s*34),(220,280,1)])).buffer(0),.12,.14,.035,EI);S.stab('k',S.glatt([(221,280,1),(256,280+s*35),(300,280+s*49),(342,280+s*56)]),.022,.15,GOLD)
        koerper('fa',Point(272,280).buffer(30,48),.2,.18,.05,GOLD);kugel(272,280,21,.2,stein('rot',(.42,.004,.012),.22),.6)
    def medaille():koerper('m',Point(280,280).buffer(50,64),.08,.14,.04,GOLD);koerper('i',Point(280,280).buffer(41,64),.095,.06,.01,DK);S.stab('r',[(280+math.cos(a/90*math.tau)*42,280+math.sin(a/90*math.tau)*42) for a in range(90)],.018,.10,GOLD,True)
    def bucht(an):
        def f():
            u=Polygon([(230,330),(230,276)]+[(280-math.cos(a/24*math.pi)*50,276-math.sin(a/24*math.pi)*50) for a in range(25)]+[(330,276),(330,330)]);i=Polygon([(242,331),(242,277)]+[(280-math.cos(a/24*math.pi)*38,277-math.sin(a/24*math.pi)*38) for a in range(25)]+[(318,277),(318,331)])
            koerper('b',u.difference(i),.14,.2,.04,GOLD);koerper('g',i,-.02,.05,.01,DK);[kugel(280+q*44,326,9,.18,GOLD,.8) for q in (-1,1)];kugel(280,224,9,.2,leuchte('lam',(.02,.75,.16),.3) if an else stein('aus',(.10,.12,.10),0));koerper('lf',Point(280,224).buffer(13).difference(Point(280,224).buffer(8.5)),.2,.08,.02,GOLD)
        return f
    def kralle():koerper('kr',box(258,226,302,334).buffer(-14).buffer(14),.2,.24,.09,GOLD);S.stab('g',[(280,250),(280,306)],.03,.21,GOLD)
    def riegel():# bar across a lane of the labyrinth, lying along x
        koerper('st',box(216,268,344,292).buffer(-9).buffer(9),.16,.2,.07,EI)
        for q in (-1,1):koerper('b',box(280+q*50-8,263,280+q*50+8,297).buffer(-3).buffer(3),.2,.24,.04,GOLD)
        koerper('fa',Point(280,280).buffer(20,48),.24,.2,.04,GOLD);kugel(280,280,13,.24,leuchte('gl',(1,.13,.0),.12),.6)
    def lampe(an):
        def f():koerper('fa',Point(280,280).buffer(54,48).difference(Point(280,280).buffer(38,48)),.16,.2,.06,GOLD);kugel(280,280,40,.02,stein('an',(1,.30,.01),.16) if an else stein('aus',(.018,.022,.03),0),.6)
        return f
    for i,f in enumerate((kristall,waechter,linse,medaille,bucht(False),bucht(True),kralle,riegel,lampe(True),lampe(False))):gruppe(neue(f),ort(i))
    rendere('teile.png')
