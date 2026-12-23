# The empty hand (decision 132): squires who rush at the hero, soft and hard places in the yard.
import sys,os
from paint import *
from motifs import pi
from duell import metall,STEEL,GOLD
OUT=sys.argv[1] if len(sys.argv)>1 else '../../assets/leerehand/'
SKIN=('#dca67c','#f8d8b6','#8a5637');LEDER=('#5a3a22','#94653c','#22130a')
def ring(cx,cy,r,ry=None,n=16):return [(cx+r*math.cos(a),cy+(ry or r)*math.sin(a)) for a in np.linspace(0,2*pi,n+1)[:-1]]
def save(p,name,w,box=None):
    im=p.image();im=im.crop(tuple(int(v*Z) for v in box) if box else im.getbbox());im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=88,method=6);print(name,im.size)
def limb(p,pts,w0,w1,tones):
    # tapered limb with a coat of short strokes
    a,b=[],[]
    for i,(x,y) in enumerate(pts):
        u=pts[max(0,i-1)];v=pts[min(len(pts)-1,i+1)];t=math.atan2(v[1]-u[1],v[0]-u[0]);w=w0+(w1-w0)*i/(len(pts)-1);a.append((x-math.sin(t)*w,y+math.cos(t)*w));b.append((x+math.sin(t)*w,y-math.cos(t)*w))
    p.fur(a+b[::-1],*tones,ang=math.atan2(pts[-1][1]-pts[0][1],pts[-1][0]-pts[0][0]),ln=10)
def boot(p,x,y,a,s=1):
    q=[(-13,-12),(10,-12),(16,0),(38,4),(40,16),(-14,16)];p.fur([(x+(u*math.cos(a)-v*math.sin(a))*s,y+(u*math.sin(a)+v*math.cos(a))*s) for u,v in q],*LEDER,ang=a,ln=7)
def mensch(name,pose,cloth,hair,hose=('#6a5a48','#9c8a70','#2c2218'),big=0,extra=None,w=170):
    # profile to the right; pose: a, b running, flug tumbling, droht standing with a fist, ruhig, weicht
    p=P(132);dark=tuple('#%02x%02x%02x'%tuple(int(255*v) for v in mix(col(c),(0,0,0),.28)) for c in cloth);B=big*14
    legs={'a':([(196,262),(250,292),(262,346)],.0,[(186,262),(150,310),(92,306)],1.35),'b':([(192,262),(206,316),(170,362)],.5,[(196,262),(238,296),(232,350)],.1),'flug':([(196,258),(250,300),(306,290)],-.7,[(186,262),(140,306),(96,350)],.5),
     'droht':([(204,262),(226,312),(228,364)],0,[(182,262),(166,314),(160,364)],0),'ruhig':([(206,262),(212,312),(212,364)],0,[(188,262),(182,314),(178,364)],0),'weicht':([(206,262),(252,308),(274,358)],0,[(184,262),(150,312),(140,364)],0)}[pose]
    lean={'a':26,'b':26,'flug':4,'droht':8,'ruhig':0,'weicht':-16}[pose];hx,hy=204+lean*1.5,104-(10 if big else 0)
    # far arm, far leg
    arms={'a':([(212+lean,176),(270+lean,186),(326+lean,166)],[(206+lean,180),(262+lean,206),(318+lean,204)]),'b':([(212+lean,176),(268+lean,176),(322+lean,150)],[(206+lean,180),(264+lean,210),(316+lean,216)]),'flug':([(196,172),(142,136),(110,82)],[(216,172),(276,146),(316,96)]),
     'droht':([(206,178),(236,214),(276,196)],[(196,176),(252,150),(262,92)]),'ruhig':([(204,178),(226,214),(266,216)],[(196,180),(214,226),(256,236)]),'weicht':([(188,176),(136,196),(96,176)],[(194,178),(250,190),(306,176)])}[pose]
    def arm(q,tone,hand=True):
        limb(p,q,17+B*.5,11+B*.3,tone);x,y=q[-1];
        if hand:
            p.fur(ring(x,y,13+B*.4),*SKIN,ang=0,ln=5)
            if pose in('a','b','flug','weicht','ruhig'):
                t=math.atan2(q[-1][1]-q[-2][1],q[-1][0]-q[-2][0])
                for d in(-.6,-.1,.4):p.taper([(x+math.cos(t+d)*8,y+math.sin(t+d)*8),(x+math.cos(t+d)*23,y+math.sin(t+d)*23)],'#dca67c',8,6,'#f8d8b6')
            else:
                for k in(-6,0,6):p.line([(x-6,y+k-1),(x+4,y+k)],'#8a5637',1.4)
    def leg(q,a,t):limb(p,q,20+B*.6,13+B*.3,t);boot(p,q[-1][0],q[-1][1]+4,a,1+big*.15)
    arm(arms[0],dark);leg(legs[2],legs[3],tuple(('#4c4032','#74644e','#1e1710')));leg(legs[0],legs[1],hose)
    # tunic
    s=lean;q=[(166+s-B,164),(204+s,150),(238+s+B,166),(244+s*.7+B*1.5,214),(238+B,272),(248+B,300),(196,306),(150-B,298),(158-B,268),(156+s*.5-B,214)];p.fur(q,*cloth,ang=lambda x,y:pi/2-.12+(x-200)*.003,ln=15)
    p.line([(158-B,262),(200,270),(240+B,262)],'#3a2414',10);p.line([(158-B,259),(200,267),(240+B,259)],'#a8743e',2.4);metall(p,ring(212,266,8),GOLD,edge=1.4)
    # head in profile
    p.fur(ring(hx,hy,41,45),*SKIN,ang=0,ln=7);p.fur([(hx+34,hy-6),(hx+54,hy+12),(hx+34,hy+18)],*SKIN,ang=0,ln=4);p.fur(ring(hx-8,hy+4,9,12),*SKIN,ang=0,ln=4);p.line([(hx-9,hy-1),(hx-5,hy+4),(hx-9,hy+9)],'#8a5637',1.6)
    if hair=='kappe':p.fur([(hx-44,hy+18),(hx-46,hy-18),(hx-24,hy-48),(hx+14,hy-50),(hx+38,hy-20),(hx+6,hy-14),(hx-16,hy-8),(hx-18,hy+34)],'#b9a27c','#e6d6b4','#6a5638',pi/2,9);p.line([(hx-30,hy-40),(hx-22,hy-14),(hx-30,hy+20)],'#6a5638',2);p.line([(hx+2,hy-50),(hx+6,hy-30),(hx+6,hy-15)],'#6a5638',2)
    elif hair=='glatze':
        p.fur([(hx-40,hy+6),(hx-38,hy-6),(hx-20,hy-4),(hx-18,hy+30),(hx+4,hy+20),(hx+34,hy+22),(hx+38,hy+44),(hx+8,hy+64),(hx-24,hy+46)],'#a8481e','#e8884a','#4a1a08',pi/2,10);p.dot(hx+8,hy-36,7,'#fff0dc',.6)
    elif hair=='kapuze':p.fur([(hx-50,hy+44),(hx-52,hy-14),(hx-26,hy-54),(hx+18,hy-54),(hx+38,hy-26),(hx+20,hy-22),(hx-2,hy-6),(hx+2,hy+38),(hx+22,hy+62),(hx-20,hy+68)],*cloth,ang=lambda x,y:math.atan2(y-hy,x-hx)+pi/2,ln=12)
    else:p.fur([(hx-42,hy+26),(hx-48,hy-14),(hx-26,hy-50),(hx+14,hy-54),(hx+42,hy-24),(hx+20,hy-24),(hx-4,hy-14),(hx-14,hy+2),(hx-20,hy+30)],*hair,ang=lambda x,y:math.atan2(y-hy,x-hx)+pi/2,ln=12)
    ex,ey=hx+24,hy-4
    if pose=='flug':p.dot(ex,ey,10,'#1b1410');p.dot(ex,ey,8.6,'#fffaf0');p.dot(ex+1,ey+1,3,'#1b1410');p.fur(ring(hx+26,hy+26,9,12),'#5a1a18','#8a3a34','#2a0808',0,3);p.line([(ex-10,ey-16),(ex,ey-21),(ex+10,ey-16)],'#3a2414',4)
    elif pose in('ruhig','weicht'):p.line([(ex-8,ey),(ex,ey+4),(ex+8,ey)],'#1b1410',3);p.line([(hx+18,hy+24),(hx+28,hy+27),(hx+36,hy+21)],'#7a3424',3)
    elif hair=='kapuze':p.eye(ex,ey,5);p.fur([(hx+12,hy+20),(hx+36,hy+18),(hx+26,hy+34)],'#7a2420','#b85a4a','#3a0c0a',0,3)
    else:p.eye(ex,ey+1,5);p.line([(ex-13,ey-15),(ex,ey-9),(ex+12,ey-5)],'#2a170c',5.5);p.fur([(hx+8,hy+20),(hx+36,hy+16),(hx+34,hy+32),(hx+14,hy+34)],'#5a1a18','#8a3a34','#2a0808',0,3);p.line([(hx+13,hy+21),(hx+24,hy+20),(hx+34,hy+19)],'#fff6e4',4)
    arm(arms[1],cloth)
    if extra:extra(p,arms)
    F=.575*(1+big*.16);box=(104,24,300,396) if pose in('droht','ruhig') else (56,24,392,396);save(p,name,round((box[2]-box[0])*F),box)
def brief(p,arms):
    x,y=arms[1][-1];q=[(x-4,y-44),(x+52,y-54),(x+58,y-16),(x+2,y-6)];p.fur(q,'#f2e6c6','#fffaf0','#a8946a',0,8,smooth=False,var=.1);p.line([(x-4,y-44),(x+28,y-28),(x+52,y-54)],'#8a7650',2);p.dot(x+27,y-27,7.5,'#7a0f16');p.dot(x+26,y-28,5.6,'#d23a3e')
def heu(beine):
    p=P(133);H=('#d2a23e','#ffe28e','#7a5412');q=[(40,330),(66,250),(128,190),(200,166),(276,192),(336,252),(362,330),(300,346),(200,350),(100,346)]
    if beine:
        for s,a in((-1,-.35),(1,.3)):
            x=200+s*30;limb(p,[(x,210),(x+s*18,150),(x+s*(8 if s<0 else 34),92)],20,14,('#6a5a48','#9c8a70','#2c2218'));boot(p,x+s*(8 if s<0 else 34),86,-pi/2+a*1.4,1.1)
    p.fur(q,*H,ang=lambda x,y:math.atan2(y-150,x-200)+pi/2+.5*math.sin(x*.09),ln=26,w=1.7,var=.7)
    for _ in range(150):
        t=p.r.uniform(pi*1.02,pi*1.98);x=200+math.cos(t)*152*p.r.uniform(.8,1.02);y=334+math.sin(t)*158*p.r.uniform(.86,1.03);a=t+p.r.gauss(0,.7);p.line([(x,y),(x+math.cos(a)*11,y+math.sin(a)*11),(x+math.cos(a+.2)*22,y+math.sin(a+.2)*22)],p.r.choice(['#e8bc58','#ffe9a6','#a8781e']),1.7)
    save(p,'heu_beine' if beine else 'heu',230)
def traenke(voll):
    p=P(134);W=('#7a5230','#b98a58','#2e1a0c')
    p.fur([(40,232),(360,232),(340,262),(60,262)],'#3c86b0','#a8e2f4','#164058',0,16,smooth=False)
    if voll:
        for s in(-1,1):limb(p,[(200+s*24,250),(200+s*40,196),(200+s*22,140)],19,13,('#6a5a48','#9c8a70','#2c2218'));boot(p,200+s*22,134,-pi/2+s*.4,1.1)
        for i in range(26):a=p.r.uniform(pi*1.05,pi*1.95);r=p.r.uniform(40,150);p.dot(200+math.cos(a)*r,240+math.sin(a)*r*.8,p.r.uniform(2.5,7),p.r.choice(['#bdeeff','#7cc8e8','#f2fdff']))
    p.fur([(30,244),(370,244),(350,336),(50,336)],*W,ang=0,ln=34,smooth=False,var=.6)
    for y in(274,306):p.line([(38,y),(200,y+1),(362,y)],'#2e1a0c',2.4)
    for x in(84,316):metall(p,[(x-9,240),(x+9,240),(x+7,340),(x-7,340)],('#4a4f55','#8b949c','#1a1d20'),smooth=False)
    save(p,'traenke_voll' if voll else 'traenke',230)
def brunnen():
    p=P(135);S=('#8a8680','#c9c5bc','#3a3733')
    p.fur(ring(200,250,140,56),'#1c2a34','#35505e','#0a1218',0,12)
    for row in range(3):
        for i in range(9):
            a0=pi*(.02+(i-(row%2)*.5)/9);a1=a0+pi/9.6;y=268+row*30;f=lambda a,d:(200-math.cos(max(0,min(pi,a)))*146,y+math.sin(max(0,min(pi,a)))*52+d);q=[f(a0,0),f(a1,0),f(a1,27),f(a0,27)]
            if q[1][0]-q[0][0]>8:p.fur(q,*S,ang=0,ln=9,smooth=False,var=.5)
    for x in(74,326):p.fur([(x-10,70),(x+10,70),(x+10,272),(x-10,272)],'#6b4626','#a87c4c','#2b190b',pi/2,24,smooth=False)
    p.fur([(74,120),(326,120),(326,136),(74,136)],'#6b4626','#a87c4c','#2b190b',0,24,smooth=False);p.line([(210,136),(212,190),(210,236)],'#c9ab78',5)
    p.fur([(30,96),(200,26),(370,96),(356,112),(200,54),(44,112)],'#8a3a28','#d0745a','#3a120a',0,14,smooth=False);save(p,'brunnen',230)
def hof():
    # trodden sand of the yard, seen from above; straw, footprints and the worn practice ring
    W=1200;R=random.Random(9);sf=c.ImageSurface(c.FORMAT_ARGB32,W,W);x=c.Context(sf);x.set_line_cap(1);g=c.RadialGradient(600,560,60,600,600,820)
    for t,k in((0,'#d6b782'),(.45,'#c4a26c'),(.75,'#a1834f'),(1,'#5f5a34')):g.add_color_stop_rgb(t,*col(k))
    x.set_source(g);x.paint()
    for _ in range(30000):
        u,v=R.uniform(0,W),R.uniform(0,W);r=math.hypot(u-600,v-600);a=math.atan2(v-600,u-600)+pi/2+R.gauss(0,.5) if r<470 else R.uniform(0,pi);L=R.uniform(3,15);gr=r>R.uniform(560,820);x.set_source_rgba(*col(R.choice(['#6d7f3c','#8aa04c','#4c5f2c'] if gr else ['#e8cc98','#a9884f','#8b6c3c','#f2dcae'])),.6 if gr else .28);x.set_line_width(R.uniform(.8,2.4));x.move_to(u,v);x.line_to(u+math.cos(a)*L,v+math.sin(a)*L*(1.3 if gr else 1));x.stroke()
    for rr,w,o in((232,26,.16),(236,7,.3),(224,3,.35)):x.set_source_rgba(*col('#6e522a' if w>5 else '#f6e2b6'),o);x.set_line_width(w);x.arc(600,600,rr,0,7);x.stroke()
    for _ in range(260):
        u,v,a=R.uniform(0,W),R.uniform(0,W),R.uniform(0,pi);L=R.uniform(8,24);x.set_source_rgba(*col('#7a5a1e'),.4);x.set_line_width(2.6);x.move_to(u+1,v+2);x.line_to(u+math.cos(a)*L+1,v+math.sin(a)*L+2);x.stroke();x.set_source_rgba(*col(R.choice(['#f0cf74','#ddb04a'])),.9);x.set_line_width(1.7);x.move_to(u,v);x.line_to(u+math.cos(a)*L,v+math.sin(a)*L);x.stroke()
    for _ in range(90):
        u,v,q=R.uniform(0,W),R.uniform(0,W),R.uniform(3,9);x.set_source_rgba(.2,.14,.08,.35);x.arc(u+1.5,v+2.5,q,0,7);x.fill();x.set_source_rgb(*col(R.choice(['#a79c88','#8d8474','#c0b6a0'])));x.arc(u,v,q,0,7);x.fill();x.set_source_rgba(1,1,1,.3);x.arc(u-q*.3,v-q*.35,q*.4,0,7);x.fill()
    a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(W,W,4)[...,2::-1];Image.fromarray(a).save(OUT+'hof.webp',quality=80,method=6)
def eier():
    p=P(136)
    for x,y in((120,206),(166,190),(214,186),(262,196),(292,214),(144,226),(192,214),(240,218)):p.fur([(x-20,y+6),(x-14,y-18),(x,y-28),(x+14,y-18),(x+20,y+6),(x,y+24)],'#f0e2ca','#ffffff','#b09a78',.6,6,var=.1)
    p.fur([(76,222),(200,240),(326,222),(300,336),(200,350),(100,336)],'#a87434','#e2b878','#4a2c0e',0,14)
    for j in range(5):
        y=246+j*20
        for i in range(12-j//2):x=94+j*4+i*19;p.line([(x,y),(x+8,y-5 if (i+j)%2 else y+5),(x+17,y)],'#5a3612' if (i+j)%2 else '#f0cc90',3)
    p.line([(76,222),(200,240),(326,222)],'#6e4418',9);p.line([(76,219),(200,237),(326,219)],'#e2b878',2.6);save(p,'eier',200)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    A=('#c48a34','#f0c878','#5e3c0c');G=('#4f8a4a','#9ccf7c','#1c3a1a');R=('#a83a30','#e8806a','#48100c');V=('#74528e','#b494cc','#2e1a3e');B=('#3f63a0','#86aee0','#16294f');T=('#8a8f98','#cfd4dc','#3a3e48')
    BR=('#6a4424','#a87242','#2e1a0c')
    for n,c_,h,b in(('knappe',A,'kappe',0),('flink',G,BR,0),('bulle',R,'glatze',1),('zaudert',V,('#c8a040','#f4dc8c','#6a4a10'),0)):
        for k in('a','b','flug'):mensch(n+'_'+k,k,c_,h,big=b)
    mensch('zaudert_droht','droht',V,('#c8a040','#f4dc8c','#6a4a10'),w=120)
    for k in('a','b'):mensch('bote_'+k,k,B,'kapuze',extra=brief,w=190)
    mensch('bote_flug','flug',B,'kapuze')
    mensch('held_ruhig','ruhig',T,'kapuze',w=118);mensch('held_weicht','weicht',T,'kapuze')
    mensch('held_flug','flug',T,'kapuze')
    for v in(0,1):heu(v);traenke(v)
    brunnen();eier();hof()
