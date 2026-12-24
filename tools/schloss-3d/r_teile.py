from schloss3d import *
# sprites: each part stands in its own column, rendered like the plate (same light, same scale)
leer();sc=bpy.context.scene
STAHL=metall('s',(.62,.62,.60),(.04,.04,.04),.24,patina=.22,korn=.5);MESS=metall('m',(.86,.56,.20),(.07,.035,.01),.22,patina=.3,korn=.5);KUPF=metall('k',(.72,.33,.17),(.05,.02,.01),.28,patina=.3,korn=.5);BLAU=metall('b',(.42,.58,.78),(.02,.03,.05),.2,patina=.1,korn=.4);EISEN=metall('e',(.40,.39,.38),(.03,.026,.022),.36,patina=.5)
R=21
def treiber(x,y,m,kerbe=False):# 44 high
    p=[(R-3,y),(R,y+3)]
    p+=[(R,y+11),(R-9,y+15),(R-9,y+27),(R,y+31)] if kerbe else [(R,y+10),(R-2.5,y+12),(R-2.5,y+15),(R,y+17),(R,y+27),(R-2.5,y+29),(R-2.5,y+32),(R,y+34)]
    dreh(x,p+[(R,y+41),(R-3,y+44)],m,.12)
def schluessel(x,y,m):# 90 high: grooved collar on top, rounded tip
    p=[(R-3,y),(R,y+3),(R,y+8),(R-2.5,y+10),(R-2.5,y+13),(R,y+15)]
    p+=[(R,y+68)]+[(R*math.cos(a/12*math.pi/2)*.98+.02,y+68+22*math.sin(a/12*math.pi/2)) for a in range(1,12)]+[(1,y+90)]
    dreh(x,p,m,.12)
def feder(x,y,h,n,d,m):
    pts=[]
    for i in range(n*40+1):
        a=i/40*math.tau;v=i/(n*40);w=min(1,max(0,(v*n-.6)/(n-1.2)));pts.append((x+math.cos(a)*(R-3),y+d+(h-2*d)*w,.12-math.sin(a)*(R-3)/100))
    stab('f',pts,d/100,.12,m)
treiber(40,20,STAHL);treiber(40,80,STAHL,True);treiber(40,140,MESS);treiber(40,200,MESS,True);schluessel(40,270,MESS)
# springs at three lengths each: steel, stiff brass, copper, thin blue
for j,(m,n,d) in enumerate(((STAHL,9,3.1),(MESS,11,3.9),(KUPF,8,3.4),(BLAU,10,2.3))):
    for i,h in enumerate((244,170,112)):feder(100+j*50,(12,262,438)[i],h,n,d,m)
# latch head (slides), blind insert for unused chambers, wrench
G=metall('g',(.50,.50,.50),(.03,.03,.032),.32,patina=.45)
koerper('riegel',Polygon([(310,40),(440,40),(462,56),(462,84),(440,100),(310,100)]),.2,.3,.06,G);stab('r1',[(318,50),(436,50),(451,61),(451,79),(436,90),(318,90)],.016,.2,EISEN)
stab('sp',[(430,430),(430,498),(424,510),(412,516),(336,531)],.052,.2,MESS,rad=[1]*5)
# the seal's stone for the end of the cylinder: whole and spent
import random
for k,(cx,cy) in enumerate(((380,330),(470,330))):
    stab('fas',[(cx+math.cos(a/60*math.tau)*24,cy+math.sin(a/60*math.tau)*24) for a in range(60)],.05,.1,MESS,True);stab('fas2',[(cx+math.cos(a/60*math.tau)*30,cy+math.sin(a/60*math.tau)*30) for a in range(60)],.022,.06,MESS,True)
    m=bpy.data.materials.new('stein');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.02,.16,.75,1) if k==0 else (.035,.06,.14,1);b.inputs['Roughness'].default_value=.06 if k==0 else .3;b.inputs['Metallic'].default_value=.55;b.inputs['Emission Color'].default_value=(.02,.22,1,1);b.inputs['Emission Strength'].default_value=.9 if k==0 else .06
    import bmesh
    me=bpy.data.meshes.new('st');bm=bmesh.new();ri=[[],[],[]];mi=bm.verts.new((0,-.2,0))
    for q,(rr,tt) in enumerate(((10,.2),(17,.13),(22,.02))):
        for i in range(8):a=(i+(.5 if q!=1 else 0))/8*math.tau;ri[q].append(bm.verts.new((math.cos(a)*rr/100,-tt,math.sin(a)*rr/100)))
    for i in range(8):
        j=(i+1)%8;bm.faces.new((mi,ri[0][i],ri[0][j]));bm.faces.new((ri[0][i],ri[1][j],ri[0][j]));bm.faces.new((ri[0][i],ri[1][i],ri[1][j]));bm.faces.new((ri[1][j],ri[2][i],ri[2][j]) );bm.faces.new((ri[1][i],ri[2][i],ri[1][j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('st',me);sc.collection.objects.link(o);X,Z=P(cx,cy);o.location=(X,-.03,Z);me.materials.append(m)
    for i in range(4):
        a=(i+.5)/4*math.tau;kugel(cx+math.cos(a)*24,cy+math.sin(a)*24,5,.14,MESS)
rendere('teile.png')
leer();sc=bpy.context.scene
B=metall('bl',(.50,.45,.36),(.03,.024,.018),.36,'grav_blind.png',.7,patina=.45);N=metall('n',(.80,.56,.24),(.05,.03,.012),.26,patina=.3)
koerper('blind',box(CX-KB+1,OB+9,CX+KB-1,SY+112),.12,.2,.03,B)
for y in (OB+22,SY+100):kugel(CX,y,5,.12,N)
rendere('blind.png')

leer();sc=bpy.context.scene;sc.render.film_transparent=False
HOLZ=metall('h',(.16,.085,.04),(.02,.01,.006),.6,patina=.8,korn=2.4);HOLZ.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=0;BE=metall('be',(.2,.19,.18),(.02,.018,.016),.5,patina=.7)
for i in range(6):koerper('br',box(-20+i*100,-30,76+i*100,590),0,.2,.04,HOLZ)
for y in (150,430):
    koerper('ba',box(-30,y-26,590,y+26),.1,.1,.02,BE)
    for x in range(30,580,100):kugel(x,y,9,.1,BE)
rendere('tuer.png')
