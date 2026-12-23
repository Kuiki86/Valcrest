# Jousting (decision 109): the lists, three riders seen from the front, the own horse's neck and the lance.
import sys,os
from paint import *
from motifs import pi
from duell import metall,STEEL,GOLD,LEDER
from PIL import ImageDraw
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/tjost/';os.makedirs(OUT,exist_ok=True)
def ring(cx,cy,r,ry=None,n=16):return [(cx+r*math.cos(a),cy+(ry or r)*math.sin(a)) for a in np.linspace(0,2*pi,n+1)[:-1]]
def save(p,name,w):
    im=p.image();im=im.crop(im.getbbox());im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=88,method=6);print(name,im.size)
def reiter(name,cloth,crest,horse,sign):
    p=P(71);x=p.x;H=horse
    # legs of the horse in gallop, chest cloth, then head
    for q in([(150,290),(176,290),(172,340),(166,386),(150,386),(152,340)],[(224,290),(250,290),(250,330),(262,356),(248,366),(232,336)]):p.fur(q,*H,ang=pi/2,ln=10)
    for a,b in((158,388),(256,364)):p.fur([(a-12,b-7),(a+12,b-7),(a+14,b+6),(a-14,b+6)],'#2e2420','#5a4a3e','#120c09',0,5)
    p.fur([(132,196),(200,176),(268,196),(286,262),(272,318),(236,304),(200,326),(164,304),(128,318),(114,262)],*cloth,ang=pi/2,ln=15)
    p.line([(118,262),(128,314),(164,300),(200,322),(236,300),(272,314),(282,262)],'#e8c56a',5)
    for i in range(5):p.dot(140+i*30,250+(i%2)*22,5,'#f3dc98')
    # rider behind the horse's head
    p.fur([(150,128),(200,116),(250,128),(262,196),(200,214),(138,196)],*cloth,ang=pi/2,ln=12);metall(p,[(158,122),(200,112),(242,122),(238,172),(200,186),(162,172)],STEEL)
    for q in(-1,1):metall(p,ring(200+q*56,136,21,18),STEEL,edge=1.8)
    metall(p,[(134,146),(152,140),(150,190),(136,204),(124,196)],STEEL,edge=1.8)
    # great helm with a cross of light and breath holes
    metall(p,[(170,52),(200,42),(230,52),(234,98),(218,122),(200,128),(182,122),(166,98)],STEEL);p.line([(174,82),(226,82)],'#0d0a08',5.5);p.line([(200,48),(200,124)],'#d9b04e',4);p.line([(170,74),(230,74)],'#d9b04e',3)
    for i in range(3):
        for q in(-1,1):p.dot(200+q*(10+i*6),100+i*2,1.9,'#120d0a')
    crest(p)
    # the horse's face with its steel plate
    p.fur([(176,206),(200,198),(224,206),(232,236),(222,286),(212,312),(200,318),(188,312),(178,286),(168,236)],*H,ang=pi/2,ln=9)
    for q in(-1,1):p.fur([(200+q*16,208),(200+q*24,182),(200+q*32,206),(200+q*26,218)],*H,ang=pi/2,ln=6)
    metall(p,[(184,214),(200,206),(216,214),(218,252),(208,286),(192,286),(182,252)],STEEL,edge=1.8);p.dot(200,232,7,'#d9b04e');p.dot(200,232,4,'#fff0c0')
    for q in(-1,1):p.dot(200+q*25,236,5.5,'#0d0805');p.dot(200+q*26.4,234,1.7,'#ffffff')
    for q in(-1,1):p.dot(200+q*7,304,3,'#140b08')
    # shield on his left arm
    s=[(228,140),(262,134),(298,140),(296,184),(280,214),(262,228),(244,214),(230,184)];p.fur(s,*cloth,ang=pi/2,ln=11);spline(x,s);x.set_source_rgb(*col('#e8c56a'));x.set_line_width(5);x.stroke();sign(p,263,176)
    # his lance comes towards us
    metall(p,ring(140,196,17,19),STEEL,edge=1.8);x.move_to(133,190);x.line_to(100,128);x.line_to(110,122);x.line_to(147,184);x.close_path();x.set_source_rgb(*col(cloth[1]));x.fill_preserve();x.set_source_rgb(*col('#1b120b'));x.set_line_width(1.8);x.stroke();metall(p,ring(103,122,9),STEEL,edge=1.6)
    save(p,name,330)
def feder(c1):
    def f(p):
        for a,l in((-2.2,40),(-1.9,50),(-1.57,54),(-1.24,50),(-.94,40)):p.leaf(200,48,a,l,9,c1[0],c1[1],c1[2],teeth=0)
    return f
def hoerner(p):
    for q in(-1,1):p.taper([(200+q*20,56),(200+q*42,40),(200+q*48,14),(200+q*38,2)],'#d9c9a2',9,2,'#fff3d2')
def turm(p,x,y):
    for dx in(-14,0,14):p.fur([(x+dx-5,y-20),(x+dx+5,y-20),(x+dx+5,y-10),(x+dx-5,y-10)],'#efe4c4','#fffaf0','#a99a72',0,4,smooth=False)
    p.fur([(x-19,y-11),(x+19,y-11),(x+16,y+20),(x-16,y+20)],'#efe4c4','#fffaf0','#a99a72',pi/2,6,smooth=False);p.fur([(x-6,y+20),(x-6,y+6),(x,y),(x+6,y+6),(x+6,y+20)],'#3a2c1a','#5c4a30','#120c06',pi/2,4)
def blatt(p,x,y):
    for a in(-1.57,-.5,.55,2.6,3.65):p.leaf(x,y,a,25,9,'#efe4c4','#fffaf0','#a99a72',vein=False)
def quintain():
    # straw knight on a turning beam
    p=P(72);p.fur([(190,180),(210,180),(214,388),(186,388)],'#6d4a2a','#a87b4a','#2c1a0c',pi/2,18);p.fur([(120,376),(280,376),(290,392),(110,392)],'#5a3c22','#8f673c','#22130a',0,14)
    p.fur([(96,150),(306,138),(308,156),(98,168)],'#7a5430','#b98a56','#2f1c0e',0,16)
    p.fur([(162,116),(200,106),(238,116),(246,178),(232,250),(200,262),(168,250),(154,178)],'#c9a24e','#f2d98c','#6d4d16',pi/2,14);p.line([(158,176),(200,184),(242,176)],'#5a3a1c',6);p.line([(162,226),(200,234),(238,226)],'#5a3a1c',6)
    p.fur(ring(200,76,34,38),'#c9a24e','#f2d98c','#6d4d16',pi/2,10);metall(p,[(164,72),(176,42),(200,34),(224,42),(236,72),(200,80)],STEEL);p.line([(180,90),(190,98),(210,98),(220,90)],'#4a2f14',3)
    for q in(-1,1):p.dot(200+q*13,84,4,'#24160a')
    s=[(226,120),(262,112),(300,120),(298,170),(282,204),(262,220),(242,204),(228,170)];p.fur(s,'#a8322c','#e87a62','#4a0e0c',pi/2,11);spline(p.x,s);p.x.set_source_rgb(*col('#e8c56a'));p.x.set_line_width(5);p.x.stroke()
    for r,cc in((24,'#f6ead0'),(16,'#2f58a6'),(8,'#f3d684')):p.dot(262,164,r,cc)
    p.line([(108,164),(106,214)],'#d8c39a',3);p.fur(ring(106,234,21,24),'#8a6238','#c69a62','#3c2412',pi/2,8);p.line([(90,222),(106,216),(122,222)],'#3c2412',3);save(p,'quintana',320)
def hals():
    # own horse: neck, mane and ears from the saddle
    p=P(73);B=('#7a4c2a','#c18a54','#331c0d')
    p.fur([(108,400),(134,280),(160,190),(178,140),(200,128),(222,140),(240,190),(266,280),(292,400)],*B,ang=pi/2,ln=16)
    for q in(-1,1):p.fur([(200+q*16,146),(200+q*30,96),(200+q*42,132),(200+q*36,164)],*B,ang=pi/2,ln=9);p.fur([(200+q*24,140),(200+q*31,112),(200+q*36,134)],'#4a2c18','#6d4526','#1f1108',pi/2,6)
    for i in range(170):
        t=p.r.random();y=136+t*262;w=8+t*24;u=200+p.r.uniform(-w,w);p.line([(u,y),(u+p.r.uniform(-9,9),y+14),(u+p.r.uniform(-26,26),y+34)],p.r.choice(['#2a170c','#3d2413','#5a361d','#80512c']),2.6,.9)
    p.line([(128,330),(160,300),(200,292),(240,300),(272,330)],'#8f2a24',9);p.line([(128,330),(160,300),(200,292),(240,300),(272,330)],'#e8c56a',2);save(p,'hals',420)
def platz():
    W,Hh=1400,1000;R=random.Random(5);sf=c.ImageSurface(c.FORMAT_ARGB32,W,Hh);x=c.Context(sf);x.set_line_cap(1);x.set_line_join(1);HZ=420;V=(700,HZ-8)
    def lin(y0,y1,*st):
        g=c.LinearGradient(0,y0,0,y1);[g.add_color_stop_rgb(t,*col(h)) for t,h in st];return g
    x.rectangle(0,HZ-2,W,40);x.set_source_rgb(*col('#6d8f4c'));x.fill();x.rectangle(0,0,W,HZ);x.set_source(lin(0,HZ,(0,'#4f86c6'),(.6,'#a9cdea'),(1,'#f3e3c0')));x.fill()
    for _ in range(15):
        X,Y,w=R.uniform(0,W),R.uniform(40,260),R.uniform(60,190)
        for k in range(46):
            u,v,q=X+R.gauss(0,w*.34),Y+R.gauss(0,7),R.uniform(12,38);g=c.RadialGradient(u,v,0,u,v,q);g.add_color_stop_rgba(0,1,1,1,.13);g.add_color_stop_rgba(1,1,1,1,0);x.set_source(g);x.arc(u,v,q,0,7);x.fill()
    for y,h1,h2 in((330,'#7f9cb5','#a9bccb'),(368,'#5f8a6a','#86a878')):
        x.move_to(0,HZ);[x.line_to(X,y+math.sin(X*.008+y)*22+math.sin(X*.021)*9) for X in range(0,W+20,20)];x.line_to(W,HZ);x.close_path();x.set_source(lin(y-30,HZ,(0,h2),(1,h1)));x.fill()
    # castle on the hill
    x.set_source_rgb(*col('#8d95a8'))
    for a,b,w in((250,268,46),(300,300,90),(392,250,40),(430,306,70)):x.rectangle(a,b,w,90);x.fill();[(x.rectangle(a+i*12,b-8,7,9),x.fill()) for i in range(int(w/12))]
    for a,b in((250,268),(392,250)):x.move_to(a-6,b-6);x.line_to(a+22,b-52);x.line_to(a+50,b-6);x.close_path();x.set_source_rgb(*col('#a8443a'));x.fill();x.set_source_rgb(*col('#8d95a8'))
    # stands with people and banners
    for side in(0,1):
        for row in range(5):
            y=HZ-52+row*17
            for i in range(46):
                X=(i*13+row*6) if not side else W-(i*13+row*6);X+=R.uniform(-3,3);x.arc(X,y,5.2,0,7);x.set_source_rgb(*col(R.choice(['#e0b48c','#c99a70','#f0cda8','#a87850'])));x.fill();x.rectangle(X-6.5,y+4,13,14);x.set_source_rgb(*col(R.choice(['#a8322c','#2f58a6','#c9973f','#4f7f35','#6b4a8c','#d8d0c0','#3a3a48'])));x.fill()
        x.rectangle(0 if not side else W-610,HZ+30,610,26);x.set_source(lin(HZ+30,HZ+56,(0,'#a87b4a'),(1,'#5a3c22')));x.fill()
        for i in range(9):
            X=30+i*70 if not side else W-30-i*70;x.move_to(X,HZ+34);x.line_to(X,HZ-118+i*6);x.set_source_rgb(*col('#4a321c'));x.set_line_width(4);x.stroke();s=-1 if side else 1;cc=['#a8322c','#e8c56a','#2f58a6','#f4efe5'][i%4];x.move_to(X,HZ-116+i*6);x.curve_to(X+s*18,HZ-126+i*6,X+s*30,HZ-100+i*6,X+s*50,HZ-108+i*6);x.line_to(X+s*42,HZ-92+i*6);x.curve_to(X+s*26,HZ-86+i*6,X+s*14,HZ-98+i*6,X,HZ-88+i*6);x.close_path();x.set_source_rgb(*col(cc));x.fill()
    for X,cc in((560,'#a8322c'),(858,'#2f58a6')):
        for k in range(8):
            q0,q1=X-62+k*15.5,X-62+(k+1)*15.5;x.move_to(X,HZ-104);x.line_to(q0,HZ-34);x.line_to(q0+2,HZ+26);x.line_to(q1-1,HZ+26);x.line_to(q1,HZ-34);x.close_path();x.set_source_rgb(*col(cc if k%2 else '#f4ead2'));x.fill()
        x.arc(X,HZ-106,5,0,7);x.set_source_rgb(*col('#e8c56a'));x.fill()
    # grass and sand of the lists
    x.rectangle(0,HZ+28,W,Hh);x.set_source(lin(HZ,Hh,(0,'#8fae5a'),(1,'#3f6a2c')));x.fill();x.move_to(V[0]-60,HZ+30);x.line_to(V[0]+60,HZ+30);x.line_to(W+260,Hh);x.line_to(-260,Hh);x.close_path();x.set_source(lin(HZ,Hh,(0,'#e6cf9a'),(1,'#a87f4a')));x.fill()
    for _ in range(9000):
        t=R.random()**1.4;y=HZ+32+t*(Hh-HZ-32);X=R.uniform(0,W);k=(y-HZ)/(Hh-HZ);L=2+k*16;sand=abs(X-V[0])<60+k*930;x.move_to(X,y);x.line_to(X+(L if sand else R.uniform(-3,3)),y-(0 if sand else L));x.set_source_rgba(*col(R.choice(['#8a6236','#f3dfb0','#6d4a24'] if sand else ['#5f8a3c','#a3c070','#2f5520'])),.35);x.set_line_width(.8+k*2.2);x.stroke()
    im=Image.frombuffer('RGBA',(W,Hh),bytes(sf.get_data()),'raw','BGRA',0,1).convert('RGB');im.save(OUT+'platz.webp',quality=82,method=6);print('platz',im.size)
if __name__=='__main__':
    reiter('dorian',('#a8322c','#ea7d64','#4a0e0c'),feder(('#a8322c','#f08a70','#4a0e0c')),('#3a3330','#7d726a','#120e0c'),turm);reiter('ysolde',('#2f58a6','#86aeea','#12244a'),hoerner,('#d8d2c6','#ffffff','#8a8478'),blatt);quintain();hals();platz()
