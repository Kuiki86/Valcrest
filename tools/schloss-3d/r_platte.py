from schloss3d import *
leer();sc=bpy.context.scene
ALT=metall('alt',(.60,.52,.40),(.035,.028,.02),.34,'grav_platte.png',1.7,feld=(.36,.72,.62,0));RAND=metall('rand',(.66,.57,.43),(.04,.03,.02),.3,patina=.35);STAHL=metall('stahl',(.50,.50,.50),(.03,.03,.032),.32,'grav_kern.png',.6,patina=.4);DUNKEL=metall('dunkel',(.16,.13,.10),(.01,.008,.006),.42,patina=.5);NIET=metall('niet',(.80,.56,.24),(.05,.03,.012),.26,patina=.3);EISEN=metall('eisen',(.27,.26,.26),(.02,.018,.016),.45,patina=.6)
u=umriss();fen=box(kx[0]-KB-7,OB-4,kx[4]+KB+7,SY+152).buffer(7,join_style=1)
koerper('platte',u.difference(fen),.30,.34,.035,ALT)
# raised rim along the outline and around the window
for q,b in ((u.buffer(-8),.04),):
    for po in (q.geoms if hasattr(q,'geoms') else [q]):stab('rand',list(po.exterior.coords)[:-1],b,.30,RAND,True)
stab('fr',list(fen.buffer(4).exterior.coords)[:-1],.045,.31,RAND,True)
# iron strap behind the plate, left side
koerper('band',box(10,204,92,262).union(Point(12,233).buffer(29)),.02,.14,.02,EISEN);kugel(30,233,10,.03,NIET)
# the plug: a heavy bar across, chambers and keyway cut out
kern=box(40,SY,520,480).difference(unary_union([Point(40,SY+38).buffer(17),Point(520,SY+38).buffer(17),Point(40,SY+75).buffer(10),Point(520,SY+75).buffer(10),Point(520,SY+130).buffer(17),Point(40,SY+130).buffer(17)]))
kam=unary_union([box(x-KB,SY-5,x+KB,SY+116) for x in kx]);nut=box(30,SY+106,kx[4]+KB+14,SY+142)
koerper('kern',kern.difference(kam).difference(nut.buffer(2)),.44,.44,.028,STAHL)
# partitions of the upper chambers
ob=box(kx[0]-KB-12,OB-10,kx[4]+KB+12,SY+3).difference(unary_union([box(x-KB,OB,x+KB,SY+6) for x in kx]));koerper('stege',ob,.2,.3,.05,STAHL)
# bores: half cylinders open to the front, and the floor of the keyway
import bmesh
for x in kx:
    me=bpy.data.meshes.new('b');bm=bmesh.new();N=32;r=[[],[]]
    for j,y in enumerate((OB-2,SY+118)):
        for i in range(N+1):
            a=math.pi*i/N;X,Z=P(x,y);r[j].append(bm.verts.new((X+math.cos(a)*KB/100*1.02,-.02+math.sin(a)*.27,Z)))
    for i in range(N):f=bm.faces.new((r[0][i],r[0][i+1],r[1][i+1],r[1][i]));f.smooth=True
    bm.to_mesh(me);bm.free();o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);me.materials.append(DUNKEL)
koerper('boden',box(kx[0]-KB-14,OB-10,kx[4]+KB+14,SY+118).union(box(44,SY+104,kx[4]+KB+20,SY+146)),-.27,.05,.004,DUNKEL)
koerper('tunnel',box(46,SY+104,kx[0]-KB+4,SY+146),.33,.03,.004,DUNKEL);koerper('stufe',box(44,SY+134,kx[4]+KB+10,SY+146),.2,.4,.02,EISEN)
for x in kx:# brass caps that hold the springs
    koerper('kappe',box(x-KB-2,OB-4,x+KB+2,OB+8),.24,.4,.02,NIET)
for x,y in ((106,72),(454,72)):kugel(x,y,8.5,.31,NIET)
kugel(500,440,6.5,.45,NIET)
# the shear line: a brass inlay right across, with a pointer at each end
for a,b in [(46,kx[0]-KB-2)]+[(kx[i]+KB+2,kx[i+1]-KB-2) for i in range(4)]+[(kx[4]+KB+2,514)]:koerper('scher',box(a,SY-4,b,SY+4),.475,.1,.014,NIET)
for s in (-1,1):koerper('zeiger',Polygon([(280+s*207,SY-12),(280+s*207,SY+12),(280+s*189,SY)]),.5,.1,.014,NIET)
rendere('platte.png')
