# first part: the hip of the victim. Four layers: coat, belt and back of the pouch; the hand; the front of the pouch; the flap
from tasche3d import *
W=os.environ.get('NUR','')
LED=dict(hell=(.30,.125,.045),dunkel=(.045,.016,.007));CX,CY=280,352
def material():
    g=globals();g['LEDER']=stoff('leder',**LED,rau=.42,glanz=.45);g['KANTE']=stoff('kante',(.17,.068,.026),(.03,.012,.006),rau=.4,glanz=.45);g['INNEN']=stoff('innen',(.055,.028,.016),(.006,.003,.002),rau=.8,glanz=.1);g['MANTEL']=stoff('mantel',(.030,.062,.075),(.006,.012,.016),rau=.9,narbe=26,tief=.55,glanz=.12,gewebe=True)
    g['GURT']=stoff('gurt',(.115,.048,.022),(.018,.008,.005),rau=.38,glanz=.5);g['MESS']=metall('mess',(.86,.58,.22),(.07,.035,.01),.22,patina=.3,korn=.5);g['GARN']=stoff('garn',(.72,.55,.30),(.25,.16,.07),rau=.8,tief=.1);g['HAND']=stoff('hand',(.034,.028,.030),(.006,.005,.006),rau=.36,narbe=42,tief=.42,glanz=.5);g['AERMEL']=stoff('aermel',(.085,.022,.034),(.015,.005,.008),rau=.9,narbe=30,gewebe=True,glanz=.1);g['BAND']=stoff('band',(.16,.066,.026),(.03,.012,.006),rau=.4)
def beutel(vorn):
    # u runs around, v from the bottom to the lip; the front lip hangs lower, so that one looks into the pouch
    X0,Z0=P(CX,CY)
    def f(u,v):
        a=math.pi*u if not vorn else math.pi+math.pi*u;s=math.sin(a);r=math.sin(min(1,v*1.02)**.62*math.pi*.60)**.72*1.30 if v<.72 else None
        r0=math.sin(min(1,.72*1.02)**.62*math.pi*.60)**.72*1.30
        if v>=.72:q=(v-.72)/.28;r=r0*(1-.16*math.sin(q*math.pi*.5)+.05*q*q)
        falt=max(0,v-.45)/.55;r+=.035*falt*math.cos(a*22+.6*math.sin(a*3))+.012*math.sin(a*9+v*6)
        rand=.98+(-.34*abs(s)**1.5 if vorn else .10*abs(s));z=-1.36+(1.36+rand)*v**.88
        return(X0+r*math.cos(a)*1.02,-.10+r*s*.62,Z0+z)
    o=flaeche('beutel',f,220,90,LEDER if vorn else INNEN,False,.045)
    lippe=[f(i/120,1) for i in range(121)];cu=bpy.data.curves.new('l','CURVE');cu.dimensions='3D';cu.bevel_depth=.042;cu.bevel_resolution=4;s=cu.splines.new('POLY');s.points.add(120)
    for pt,q in zip(s.points,lippe):pt.co=(*q,1)
    k=bpy.data.objects.new('l',cu);bpy.context.scene.collection.objects.link(k);cu.materials.append(KANTE)
    if vorn:
        naht([(q[0],q[1]-.035,q[2]) for q in (f(i/160,.93) for i in range(6,155))],GARN);naht([(q[0],q[1]-.03,q[2]) for q in (f(.5+.30*math.cos(t/60*math.pi),.30+.34*(1-math.sin(t/60*math.pi))) for t in range(61))],GARN)
        for j,(v,r) in enumerate(((.80,.03),)):# drawstring with two beads
            cu=bpy.data.curves.new('z','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4;s=cu.splines.new('POLY');s.points.add(150)
            for i,pt in enumerate(s.points):q=f(.01+i/150*.98,v+.012*math.sin(i*.9));pt.co=(q[0],q[1]-.045-.02*math.sin(i*.9),q[2],1)
            k=bpy.data.objects.new('z',cu);bpy.context.scene.collection.objects.link(k);cu.materials.append(GARN)
        for sx in (-1,1):
            q=f(.5+sx*.40,.80);X=q[0];Z=q[2];stab('sn',[(280+X*100,280-Z*100),(280+X*100+sx*6,280-Z*100+38),(280+X*100+sx*2,280-Z*100+74)],.022,.62,GARN);kugel(280+X*100+sx*2,280-Z*100+80,8,.62,MESS,1)
def mantel():
    def f(u,v):
        x=-3.2+6.4*u;z=3.1-6.2*v;t=max(0,v-.28);w=.17*math.sin(x*2.3+.5*math.sin(z*.8)+.6)+.09*math.sin(x*5.1+z*.35)+.03*math.sin(x*11+z);return(x,.95-w*(.45+1.1*t)-.18*math.exp(-((z-1.45)/.3)**2),z)
    flaeche('mantel',f,260,200,MANTEL)
    koerper('gurt',box(-30,118,590,176),-.42,.12,.03,GURT)
    for y in (125,169):naht([((x-280)/100,-(-.42)-.075,(280-y)/100) for x in range(-20,581,20)],GARN,.12,.07)
    for sx in (-1,1):# loops that carry the pouch
        koerper('schl',box(280+sx*86-15,104,280+sx*86+15,262).buffer(5),-.28,.10,.025,KANTE);kugel(280+sx*86,186,7,-.20,MESS)
    r=box(452,104,524,190).buffer(5);koerper('schn',r.difference(box(466,118,510,176)),-.24,.12,.03,MESS);koerper('dorn',box(460,143,520,151),-.18,.06,.02,MESS)
    for x in (36,96,392):kugel(x,147,7.5,-.32,MESS)
if W in ('','grund'):
    leer(False);material();mantel();beutel(False);rendere('grund.png')
if W in ('','vorn'):
    leer();material();beutel(True);rendere('vorn.png')
if W in ('','klappe'):
    leer();material();b=[(158,196),(402,196),(408,232),(396,282),(352,330),(306,356),(280,362),(254,356),(208,330),(164,282),(152,232)]
    u=Polygon(S.glatt([(*p,1) if i in (0,1,len(b)) else p for i,p in enumerate(b+[b[0]])],8)).buffer(-5).buffer(5);koerper('kl',u,.66,.12,.04,LEDER);koerper('kr',u.difference(u.buffer(-9)),.70,.12,.03,KANTE)
    naht([((x-280)/100,-.735,(280-y)/100) for x,y in u.buffer(-17).exterior.coords],GARN)
    for i in range(8):# compass star pressed on the flap
        a=i/8*math.tau;l=30 if i%2==0 else 15;koerper('st',Polygon([(280+math.sin(a)*l,266-math.cos(a)*l),(280+math.sin(a+.4)*7,266-math.cos(a+.4)*7),(280,266),(280+math.sin(a-.4)*7,266-math.cos(a-.4)*7)]),.70,.05,.008,MESS)
    kugel(280,334,12,.72,MESS);rendere('klappe.png')
if W in ('','hand'):
    leer();material();gruppe(neue(lambda:hand(HAND,BAND,AERMEL,MESS)),(0,-.1,-.55),(0,0,0),1.0);rendere('hand.png')
