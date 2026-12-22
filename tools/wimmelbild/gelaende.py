# Parts and backdrop of the bow examination (decision 99), painted with paint.py.
import sys,math,random,numpy as np
from paint import *
from scene import S,load
from PIL import ImageDraw,ImageOps
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/bogenpruefung/'
pi=math.pi;W=('#8a6238','#c59a62','#3f2814')
def cut(p,x0,y0,x1,y1,name,w,h):
    im=p.image().crop((int(x0*Z),int(y0*Z),int(x1*Z),int(y1*Z))).resize((w,h),Image.LANCZOS);im.save(OUT+name+'.webp',quality=88,method=6);return im
def rect(x0,y0,x1,y1):return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def nail(p,x,y):p.dot(x,y,3.4,'#1d1712');p.dot(x-1,y-1,1.6,'#a89a84')
def kiste():
    p=P(31)
    for i in range(5):p.fur(rect(60,60+i*56,340,116+i*56),*W,ang=0,ln=26,w=1.6,smooth=False,var=.5);p.line([(60,60+i*56),(340,60+i*56)],'#24150a',3)
    F=('#6e4a28','#ad8250','#2c1a0c')
    poly(p.x,[(66,104),(104,66),(334,296),(296,334)]);p.x.set_source_rgb(*col(F[0]));p.x.fill();p.fur([(66,104),(104,66),(334,296),(296,334)],*F,ang=pi/4,ln=26,smooth=False)
    for q in(rect(60,60,340,98),rect(60,302,340,340)):p.fur(q,*F,ang=0,ln=26,smooth=False)
    for q in(rect(60,60,98,340),rect(302,60,340,340)):p.fur(q,*F,ang=pi/2,ln=26,smooth=False)
    for x in(79,321):
        for y in(79,321):nail(p,x,y)
    cut(p,58,58,342,342,'kiste',140,140)
def holz(name,h,seed,c):
    p=P(seed);p.fur(rect(20,200-h/2,380,200+h/2),*c,ang=lambda x,y:.03*math.sin(x/40),ln=34,w=1.6,smooth=False,var=.55)
    for i in range(3):p.line([(20,200-h/2+h*(i+.7)/3.4),(200,200-h/2+h*(i+.75)/3.4),(380,200-h/2+h*(i+.7)/3.4)],'#2c1a0c',1.4,.6)
    for x in(34,366):nail(p,x,200)
    cut(p,19,199-h/2,381,201+h/2,name,480,int(480*h/360))
def stein():
    p=P(33);x=p.x;poly(x,rect(60,60,340,340));x.set_source_rgb(*col('#77757a'));x.fill()
    for _ in range(5200):
        a,b=p.r.uniform(60,340),p.r.uniform(60,340);t=p.r.gauss(0,.22)+(200-b)/900+.1*math.sin(a/41+b/63);c=mix(col('#77757a'),(1,.98,.94) if t>0 else (.08,.08,.1),min(.55,abs(t)));x.set_source_rgba(*c,.55);x.arc(a,b,p.r.uniform(1.5,7),0,7);x.fill()
    for a in([(60,60),(340,60)],[(60,60),(60,340)]):p.line(a,'#cfcac0',6,.7)
    for a in([(60,340),(340,340)],[(340,60),(340,340)]):p.line(a,'#1e1d22',7,.75)
    for _ in range(9):
        x,y=p.r.uniform(90,310),p.r.uniform(90,310);p.line([(x,y),(x+p.r.uniform(-30,30),y+20),(x+p.r.uniform(-40,40),y+p.r.uniform(30,60))],'#2a292e',1.6,.7)
    for _ in range(120):x=p.r.uniform(66,334);y=60+abs(p.r.gauss(0,16));p.line([(x,y),(x+1,y+5),(x,y+9)],p.r.choice(['#5f7a35','#83a04a','#465d28']),3,.8)
    cut(p,58,58,342,342,'stein',140,140)
def rund(name,scheibe=False):
    p=P(34)
    ring=lambda r:[(200+r*math.cos(a),200+r*math.sin(a)) for a in np.linspace(0,2*pi,25)[:-1]]
    if scheibe:
        p.fur(ring(140),'#cfae62','#f2dc98','#7d6128',lambda x,y:math.atan2(y-200,x-200)+pi/2,14,smooth=False)
        for r,c in((112,'#f3ead4'),(84,'#a83226'),(56,'#f3ead4'),(28,'#d9a62a')):spline(p.x,ring(r));p.x.set_source_rgba(*col(c),.93);p.x.fill_preserve();p.x.set_source_rgba(.1,.06,.03,.7);p.x.set_line_width(2);p.x.stroke()
    else:
        p.fur(ring(140),*W,ang=pi/2,ln=30,w=1.7,smooth=False,var=.5)
        for x in range(90,330,40):h=math.sqrt(max(0,136**2-(x-200)**2));p.line([(x,200-h),(x,200+h)],'#2a190c',3)
        for r in(134,):spline(p.x,ring(r));p.x.set_source_rgb(*col('#4b4d52'));p.x.set_line_width(14);p.x.stroke();spline(p.x,ring(r+3));p.x.set_source_rgba(*col('#a6a9ad'),.8);p.x.set_line_width(2.5);p.x.stroke()
    cut(p,56,56,344,344,name,150,150)
def pulver():
    p=P(35);q=[(110,60),(290,60),(312,200),(290,340),(110,340),(88,200)];p.fur(q,'#7a3a24','#c0704a','#341309',pi/2,28,w=1.7,var=.5)
    for x in(140,180,220,260):p.line([(x+(x-200)*.0,64),(x+(x-200)*.12,200),(x,336)],'#24100a',2.6)
    for y in(98,302):p.line([(98,y),(200,y+7),(302,y)],'#3c3e43',15);p.line([(98,y-4),(200,y+3),(302,y-4)],'#a9adb2',2.4)
    # flame sign
    f=[(200,140),(232,186),(226,226),(200,246),(172,226),(170,192),(188,200),(186,168)];spline(p.x,f);p.x.set_source_rgb(*col('#ffc23d'));p.x.fill_preserve();p.x.set_source_rgb(*col('#2a0f06'));p.x.set_line_width(4);p.x.stroke()
    cut(p,84,56,316,344,'pulver',130,156)
def heu():
    p=P(36);p.fur([(60,130),(90,100),(200,88),(310,100),(342,132),(346,300),(320,330),(80,330),(54,300)],'#c8a24a','#f1d685','#6e521c',lambda x,y:.25*math.sin(x/30+y/20),30,w=2,var=.9)
    for x in(140,262):p.line([(x,92),(x-3,210),(x,330)],'#5c3f1c',5);p.line([(x-1.5,92),(x-4.5,210),(x-1.5,330)],'#c79d5c',1.6)
    cut(p,52,84,348,334,'heu',180,152)
def puppe(down=False):
    p=P(37);T=('#d0a95a','#f4dc98','#77571f')
    p.fur(rect(192,250,208,392),'#6e4a28','#ad8250','#2c1a0c',pi/2,20,smooth=False);p.fur(rect(150,378,250,394),'#6e4a28','#ad8250','#2c1a0c',0,20,smooth=False)
    p.fur([(112,176),(200,166),(288,176),(290,200),(200,196),(110,200)],*T,ang=0,ln=20,var=.8)
    p.fur([(152,160),(248,160),(258,240),(246,320),(200,332),(154,320),(142,240)],*T,ang=pi/2,ln=22,var=.8)
    for y in(186,300):p.line([(146,y),(200,y+6),(254,y)],'#6a3f1e',7);p.line([(146,y-2),(200,y+4),(254,y-2)],'#b98850',2)
    ring=lambda cx,cy,r:[(cx+r*math.cos(a),cy+r*math.sin(a)) for a in np.linspace(0,2*pi,13)[:-1]]
    for r,c in((44,'#f3ead4'),(30,'#a83226'),(14,'#f3ead4')):spline(p.x,ring(200,243,r));p.x.set_source_rgb(*col(c));p.x.fill_preserve();p.x.set_source_rgba(.1,.06,.03,.8);p.x.set_line_width(2);p.x.stroke()
    p.fur(ring(200,116,46),'#d9bd86','#f7e6bb','#8a6a35',lambda x,y:x/40,14,var=.6);p.line([(166,152),(200,162),(234,152)],'#7a2a22',9)
    p.fur([(140,92),(160,66),(200,56),(240,66),(260,92),(200,84)],'#5a5e66','#a4abb5','#23252a',0,12)
    if down:
        for x in(182,218):p.line([(x-9,104),(x,113),(x+9,122)],'#2a1a10',4);p.line([(x+9,104),(x,113),(x-9,122)],'#2a1a10',4)
    else:
        for x in(182,218):p.dot(x,112,5,'#2a1a10')
    p.line([(180,136),(200,132 if down else 142),(220,136)],'#2a1a10',3.4)
    cut(p,106,52,294,396,'puppe_getroffen' if down else 'puppe',152,278)
def bogen():
    p=P(38);p.fur([(236,20),(246,24),(300,110),(318,200),(300,290),(246,376),(236,380),(276,290),(292,200),(276,110)],'#7a4a24','#c58a4e','#331b0a',pi/2,22);p.fur(rect(284,176,322,224),'#4a2418','#8a4c34','#1d0c07',0,8,smooth=False)
    for y in(24,376):p.dot(240,y,6,'#d9b45a')
    p.image().crop((400,20,680,780)).resize((84,228),Image.LANCZOS).save(OUT+'bogen.webp',quality=90,method=6)
def kulisse():
    w,h=1500,800;r=random.Random(5);n=np.random.default_rng(5);y=np.linspace(0,1,h)[:,None,None];a=np.array([116.,158,190]);b=np.array([236.,222,186]);g=np.repeat(a+(b-a)*np.clip(y/.62,0,1)**1.3,w,1)
    z=np.zeros((h,w))
    for s,k in((260,.5),(120,.3),(50,.2)):z+=np.asarray(Image.fromarray(n.integers(0,255,(h//(s//2)+2,w//s+2),dtype='uint8')).resize((w,h),Image.BICUBIC),float)/255*k
    c=np.clip((z-.5)*4,0,1)*np.clip(1-y[...,0]/.55,0,1);g=g*(1-c[...,None]*.7)+np.array([255,250,238])*c[...,None]*.7
    im=Image.fromarray(np.clip(g,0,255).astype('uint8')).convert('RGBA');d=ImageDraw.Draw(im,'RGBA')
    for base,amp,co in((430,70,(134,158,164)),(490,56,(116,144,126)),(545,40,(98,130,90))):
        q=[(x,base-amp*(math.sin(x/190+base)+.6*math.sin(x/77+base*2))) for x in range(0,w+10,10)];d.polygon([(0,h)]+q+[(w,h)],fill=co+(255,))
    # distant towers of the town
    d.rectangle((1080,392,1330,520),fill=(146,150,158,255))
    for x in range(1080,1330,16):d.rectangle((x,384,x+9,394),fill=(146,150,158,255))
    for x,hh,ww in((1086,66,34),(1140,104,44),(1206,78,38),(1262,120,46),(1312,58,30)):
        yy=440;d.rectangle((x,yy-hh,x+ww,yy+60),fill=(158,160,166,255));d.rectangle((x+ww*.66,yy-hh,x+ww,yy+60),fill=(130,133,144,255));d.polygon([(x-5,yy-hh),(x+ww+5,yy-hh),(x+ww/2,yy-hh-ww*1.1)],fill=(96,108,134,255));d.rectangle((x+ww*.4,yy-hh+16,x+ww*.52,yy-hh+30),fill=(74,80,98,255))
    for i in range(34):
        s=S[r.choice(['fichte','eiche','fichte','birke'])];hh=r.randint(120,210);q=s.resize((int(s.width*hh/s.height),hh),Image.LANCZOS);x=int((i+.5)/34*w+r.uniform(-20,20));t=np.asarray(q).astype(float);t[...,:3]=t[...,:3]*.62+np.array([128,146,120])*.38;q=Image.fromarray(t.astype('uint8'),'RGBA');im.paste(q,(x-q.width//2,612-hh+r.randint(-8,8)),q)
    d.rectangle((0,596,w,h),fill=(118,138,72,255))
    for i in range(30000):
        yy=596+int(204*r.random());x=r.randrange(w);k=r.choice([(74,104,44),(140,160,78),(104,128,58),(166,166,96)]);d.line((x,yy,x+r.uniform(-3,3),yy-3-9*(yy-590)/210),fill=k+(150,),width=1)
    # wooden fence of the training ground
    for x in range(0,w,75):d.rectangle((x,606,x+10,668),fill=(104,76,46,255));d.rectangle((x,606,x+3,668),fill=(152,118,76,255))
    for yy in(618,642):d.rectangle((0,yy,w,yy+8),fill=(122,90,56,255));d.rectangle((0,yy,w,yy+2),fill=(172,136,90,255))
    for i in range(900):x=r.randrange(w);yy=670+r.randint(-6,6);d.line((x,yy,x+r.uniform(-4,4),yy-r.uniform(6,18)),fill=r.choice([(74,104,44),(120,144,64)])+(220,),width=2)
    # trampled earth where the tasks stand
    q=[(x,700+4*math.sin(x/33)) for x in range(0,w+10,10)];d.polygon([(0,h)]+q+[(w,h)],fill=(132,106,70,255))
    for i in range(9000):x=r.randrange(w);yy=706+int(94*r.random());k=r.choice([(96,74,46),(166,138,96),(116,92,60)]);d.ellipse((x,yy,x+r.randint(1,5),yy+2),fill=k+(130,))
    for i in range(1500):x=r.randrange(w);yy=703+4*math.sin(x/33);d.line((x,yy,x+r.uniform(-3,3),yy-r.uniform(3,11)),fill=r.choice([(74,104,44),(130,150,70),(96,120,52)])+(230,),width=2)
    im.convert('RGB').save(OUT+'gelaende.webp',quality=82,method=6)
if __name__=='__main__':
    import os;os.makedirs(OUT,exist_ok=True)
    kiste();holz('brett',36,32,('#a47a48','#dcb57c','#543618'));holz('balken',84,39,('#6b4626','#a87c4c','#2b190b'));stein();rund('fass');rund('scheibe',True);pulver();heu();puppe();puppe(True);bogen();kulisse()
