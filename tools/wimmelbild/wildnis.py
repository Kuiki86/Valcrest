# Wilderness examinations (decision 111): forest clearing, companions in full size, parts of an arrow.
import sys,os
from paint import *
import motifs
from motifs import pi
from duell import metall,STEEL,GOLD,LEDER
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/wildnis/';os.makedirs(OUT,exist_ok=True);REPO='/tmp/zk/dev/assets/'
def save(p,name,w):
    im=p.image() if isinstance(p,P) else p;im=im.crop(im.getbbox());im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=88,method=6);print(name,im.size)
def lichtung():
    W,H=1300,1000;R=random.Random(4);sf=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(sf);HZ=420
    def lin(y0,y1,*st):
        g=c.LinearGradient(0,y0,0,y1);[g.add_color_stop_rgb(t,*col(h)) for t,h in st];return g
    x.set_source(lin(0,HZ,(0,'#6fa3c4'),(.6,'#c9dfd2'),(1,'#f0e6b4')));x.paint()
    for y,h in((250,'#86a58c'),(310,'#5f8a62'),(365,'#3f6b45')):# far tree line in three tones
        x.move_to(0,HZ+40);X=-20
        while X<W+40:w=R.uniform(18,46);t=y+R.uniform(-34,26);x.line_to(X,y+40);x.line_to(X+w*.5,t);x.line_to(X+w,y+40);X+=w*.8
        x.line_to(W,HZ+40);x.close_path();x.set_source(lin(y-30,HZ+30,(0,h),(1,'#3a5a38')));x.fill()
    x.rectangle(0,HZ,W,H-HZ);x.set_source(lin(HZ,H,(0,'#7d9a4c'),(.35,'#5d7f38'),(1,'#2f4a20')));x.fill()
    for _ in range(22000):
        t=R.random()**1.3;y=HZ+4+t*(H-HZ);k=(y-HZ)/(H-HZ);X=R.uniform(0,W);L=3+k*24;a=-pi/2+R.gauss(0,.35);x.move_to(X,y);x.line_to(X+math.cos(a)*L,y+math.sin(a)*L);x.set_source_rgba(*col(R.choice(['#86a851','#4d7030','#a5bd62','#35521f','#6d8f40'])),.55);x.set_line_width(.7+k*1.8);x.stroke()
    for _ in range(170):
        k=R.random();y=HZ+20+k*(H-HZ-20);x.arc(R.uniform(0,W),y,1+k*3,0,7);x.set_source_rgb(*col(R.choice(['#f4efe0','#ffd76a','#d9a0d0','#ffffff'])));x.fill()
    im=Image.frombuffer('RGBA',(W,H),bytes(sf.get_data()),'raw','BGRA',0,1).convert('RGBA')
    def put(n,cx,base,h):
        t=Image.open(REPO+'kampfgelaende-wege/baum_'+n+'.webp').convert('RGBA');t=t.crop(t.getbbox());t=t.resize((int(t.width*h/t.height),h),Image.LANCZOS);im.alpha_composite(t,(int(cx-t.width/2),int(base-h))) if cx-t.width/2>=0 and cx+t.width/2<=W else im.paste(t,(int(cx-t.width/2),int(base-h)),t)
    for n,cx,b,h in(('fichte',330,470,190),('birke',450,462,170),('eiche',840,470,190),('fichte',960,476,210),('birke',1080,490,230),('fichte',200,500,270),('eiche',60,560,360),('fichte',1230,570,390),('birke',-10,700,560),('eiche',1330,740,600)):put(n,cx,b,h)
    im.convert('RGB').save(OUT+'lichtung.webp',quality=82,method=6);print('lichtung',im.size)
def tiere():
    for n in('fuchs','rabe','wolf','wildschwein'):
        r=motifs.M[n]();save(r,n,440)
def teile():
    p=P(31);metall(p,[(200,60),(250,170),(232,240),(200,214),(168,240),(150,170)],STEEL,smooth=False);p.line([(200,74),(200,212)],'#3a4048',4);p.fur([(190,214),(210,214),(212,350),(188,350)],'#8a5f36','#c99a63','#3c2412',pi/2,10,smooth=False);save(p,'spitze_blatt',110)
    p=P(32);metall(p,[(200,40),(216,170),(214,236),(186,236),(184,170)],STEEL,smooth=False);metall(p,[(180,226),(220,226),(220,246),(180,246)],GOLD,smooth=False);p.fur([(190,246),(210,246),(212,350),(188,350)],'#8a5f36','#c99a63','#3c2412',pi/2,10,smooth=False);save(p,'spitze_nadel',46)
    p=P(33);p.fur([(162,110),(178,82),(222,82),(238,110),(236,190),(220,214),(180,214),(164,190)],'#a5703f','#dda76c','#4a2a12',pi/2,10);[p.line([(164,y),(200,y+7),(236,y)],'#4a2a12',5) for y in(126,176)];p.fur([(190,214),(210,214),(212,350),(188,350)],'#8a5f36','#c99a63','#3c2412',pi/2,10,smooth=False);save(p,'spitze_stumpf',90)
    for n,L,cc in(('kurz',90,('#a8322c','#ea7d64','#4a0e0c')),('lang',190,('#2f58a6','#86aeea','#12244a'))):
        p=P(34);p.fur([(192,60),(208,60),(210,360),(190,360)],'#8a5f36','#c99a63','#3c2412',pi/2,10,smooth=False)
        for k in(-1,1):p.fur([(200+k*8,340-L),(200+k*40,370-L),(200+k*48,350),(200+k*10,326)],*cc,ang=pi/2-k*.75,ln=10)
        save(p,'feder_'+n,100)
    def flasche(n,a,b,d,f=None):
        p=P(35);p.fur([(150,170),(172,140),(180,110),(220,110),(228,140),(250,170),(262,250),(240,310),(160,310),(138,250)],a,b,d,pi/2,8);p.fur([(178,84),(222,84),(220,114),(180,114)],'#8a5f36','#c99a63','#3c2412',0,6,smooth=False);p.x.set_source_rgba(1,1,1,.45);p.x.move_to(164,190);p.x.curve_to(152,220,154,260,168,284);p.x.set_line_width(9);p.x.stroke()
        if f:f(p)
        save(p,'zusatz_'+n,120)
    flasche('feuer','#c2481c','#ffb04a','#4a1206',lambda p:(p.fur([(200,170),(226,214),(220,258),(200,274),(180,258),(174,214)],'#ffd45a','#fff6c0','#e07a1c',pi/2,8)))
    flasche('weihwasser','#6fa9dc','#e6f6ff','#274f7c',lambda p:(p.line([(200,180),(200,268)],'#fff3c0',11),p.line([(172,212),(228,212)],'#fff3c0',11)))
    p=P(36)
    for i in range(6):p.line([(120+i*30,120),(140+i*26,200),(120+i*32,300)],'#c9a86a',7);p.line([(110,130+i*32),(200,146+i*32),(290,130+i*32)],'#a8824a',7)
    for i in range(6):
        for j in range(6):p.dot(122+i*31,134+j*33,6,'#6d4a24')
    save(p,'zusatz_netz',130)
def findling():
    p=P(41);G=('#7d8288','#c9ced2','#33383e');p.fur([(60,330),(70,240),(110,160),(180,110),(250,118),(312,170),(344,250),(350,332),(290,352),(200,356),(110,350)],*G,ang=.35,ln=9,var=.5)
    for q in([(120,170),(150,230),(140,300)],[(250,130),(262,200),(306,250)],[(180,120),(196,170),(188,210)]):p.line(q,'#2a2e33',3,.75);p.line([(a+3,b+2) for a,b in q],'#dfe3e6',1.4,.5)
    p.fur([(100,186),(150,126),(210,106),(262,120),(300,158),(262,166),(232,150),(204,176),(170,152),(140,190)],'#5f7f34','#a3bf5c','#24380f',pi/2,7)
    for _ in range(26):p.dot(p.r.uniform(100,310),p.r.uniform(200,330),p.r.uniform(3,9),p.r.choice(['#a9ad8a','#8f9670','#c4b98a']),.5)
    for i in range(26):x0=66+i*11;p.taper([(x0,352),(x0+p.r.uniform(-6,6),330),(x0+p.r.uniform(-12,12),306)],p.r.choice(['#4d7030','#7d9a4c','#35521f']),4,1)
    save(p,'findling',420)
if __name__=='__main__':lichtung();tiere();teile();findling()
