# Figures of the hunters' examinations (decision 100).
import sys,math
from paint import *
from motifs import M
from PIL import ImageDraw
from gelaende import rect,nail
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/jagdspiele/';pi=math.pi
def save(p,name,w,box=None):
    im=p.image();im=im.crop(tuple(int(v*Z) for v in box)) if box else im.crop(im.getbbox());im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=88,method=6)
def ring(cx,cy,r,ry=None):return [(cx+r*math.cos(a),cy+(ry or r)*math.sin(a)) for a in np.linspace(0,2*pi,17)[:-1]]
def freund():
    # same build as the straw man, but a living comrade: blue shield, open face, raised hand
    p=P(51);C=('#3f63a0','#86aee0','#16294f');H=('#e0b48c','#f7d9b8','#8f5f3e')
    p.fur([(166,300),(196,300),(194,392),(160,392)],'#5a4632','#8d7252','#261a10',pi/2,14);p.fur([(206,300),(236,300),(242,392),(208,392)],'#5a4632','#8d7252','#261a10',pi/2,14)
    p.fur([(272,96),(290,92),(294,116),(272,190),(246,214),(236,190),(262,150)],*C,ang=pi/2,ln=12);p.fur(ring(282,90,15,17),*H,ang=0,ln=6)
    p.fur([(150,176),(200,164),(250,176),(256,240),(246,312),(200,322),(154,312),(144,240)],*C,ang=pi/2,ln=15)
    p.fur(ring(200,120,40,44),*H,ang=0,ln=7);p.fur([(158,112),(166,78),(200,66),(236,78),(242,112),(222,96),(180,96)],'#6a4424','#a87242','#2e1a0c',pi/2,10)
    for x in(185,215):p.dot(x,120,4.4,'#2a1a10')
    p.line([(184,140),(200,148),(216,140)],'#8a3a2c',3.4)
    s=[(104,200),(150,190),(196,200),(192,262),(150,306),(108,262)];p.fur(s,'#2f58a6','#6f9ae0','#12244a',pi/2,12);spline(p.x,s);p.x.set_source_rgb(*col('#e9e4d2'));p.x.set_line_width(7);p.x.stroke()
    p.line([(150,204),(150,250),(150,292)],'#f2ecd8',11);p.line([(114,236),(150,234),(186,236)],'#f2ecd8',11);save(p,'freund',190,(96,50,304,396))
def laeufer(name,k):
    # hooded hunter from behind; k -1/1 running steps, 2 jump, 3 slide
    p=P(52);C=('#4b6b39','#8fae62','#1e3018');B=('#4f3823','#86663f','#22160c')
    if k==3:
        p.fur([(96,300),(170,268),(250,276),(304,306),(300,344),(200,356),(100,346)],*C,ang=.05,ln=18);p.fur([(286,318),(352,330),(356,352),(290,350)],*B,ang=.1,ln=10);p.fur(ring(112,290,34,36),*C,ang=lambda x,y:math.atan2(y-290,x-112)+pi/2,ln=12);p.line([(120,262),(190,232),(280,250)],'#7a4a24',8);save(p,name,230,(66,220,366,364));return
    for s in(-1,1):
        up=(s==k) if k in(-1,1) else True;x=200+s*26;y0,y1=(286,330) if up else (286,384)
        p.fur([(x-17,y0),(x+17,y0),(x+15,y1),(x-15,y1)],*B,ang=pi/2,ln=14);p.fur([(x-19,y1-8),(x+19,y1-8),(x+17,y1+(22 if up else 10)),(x-17,y1+(22 if up else 10))],'#2c1f14','#5c4630','#0f0a06',0,8)
    for s in(-1,1):
        y=(200 if s==k else 240) if k in(-1,1) else 180;p.fur([(200+s*52,176),(200+s*84,y),(200+s*74,y+34),(200+s*46,226)],*C,ang=pi/2,ln=12);p.fur(ring(200+s*78,y+32,12),'#e0b48c','#f7d9b8','#8f5f3e',0,5)
    p.fur([(150,160),(200,148),(250,160),(272,250),(264,310),(200,322),(136,310),(128,250)],*C,ang=lambda x,y:pi/2+(x-200)*.004,ln=22,var=.6)
    p.fur(ring(200,120,44,50),*C,ang=lambda x,y:math.atan2(y-120,x-200)+pi/2,ln=14);p.line([(200,72),(203,120),(200,166)],'#22351a',4)
    p.fur([(232,140),(262,150),(236,282),(206,274)],'#6e3f22','#a86c40','#2c160a',1.75,16)
    for dx in(0,9,18):p.line([(238+dx,146),(243+dx,122),(248+dx,100)],'#5a3a1c',3.4);p.fur([(243+dx,120),(250+dx,92),(258+dx,96),(252+dx,122)],'#b23a2c','#e07a62','#551409',-1.3,6)
    p.line([(152,168),(200,230),(250,300)],'#3b2614',7);save(p,name,200,(96,58,304,412))
def ast():
    p=P(53);p.fur(rect(6,150,394,196),'#6b4626','#a87c4c','#2b190b',lambda x,y:.05*math.sin(x/30),30,smooth=False,var=.6)
    for i in range(46):
        x=p.r.uniform(8,392);a=p.r.uniform(.6,2.5);p.leaf(x,p.r.uniform(160,196),a,p.r.uniform(34,62),p.r.uniform(9,14),'#4f7d34','#a7c966','#1f3a17')
    save(p,'ast',420,(0,140,400,262))
def dickicht():
    p=P(54);p.fur([(52,366),(60,250),(120,160),(200,128),(284,164),(342,256),(350,366)],'#24451f','#3f6a30','#0e2010',pi/2,16)
    for i in range(230):
        x=p.r.uniform(40,360);y=366-p.r.random()**.7*250*(1-((x-200)/190)**2*.55);p.leaf(x,y,p.r.uniform(-pi,0)+p.r.gauss(0,.3),p.r.uniform(30,54),p.r.uniform(8,13),p.r.choice(['#2f5a2a','#44702f','#5b843c']),'#9cc35c','#142a12')
    for i in range(26):x=p.r.uniform(70,330);y=p.r.uniform(150,340);p.dot(x,y,6,'#3a0d14');p.dot(x-1,y-1,4.6,'#b3283a');p.dot(x-2,y-2.4,1.5,'#ffd6d6')
    save(p,'dickicht',260)
def stamm():
    p=P(55);p.fur(rect(20,250,380,340),'#6b4626','#a87c4c','#2b190b',lambda x,y:.04*math.sin(x/40),36,w=1.8,smooth=False,var=.6)
    for i in range(240):x=p.r.uniform(20,380);y=250+p.r.random()**2*40;p.line([(x,y),(x+1,y-6),(x,y-11)],p.r.choice(['#6f8f3a','#94b04e','#48682a']),3,.9)
    p.fur(ring(30,295,24,45),'#c2a06c','#ead0a0','#7d5e38',0,6)
    for r in(.7,.42,.18):p.line(ring(30,295,24*r,45*r)+[(30+24*r,295)],'#7c5c36',1.6)
    save(p,'stamm',300,(0,232,386,346))
def hand():
    # right hand from the side, fingers up, sleeve of the green cloak
    p=P(56);H=('#dca67c','#f8d8b6','#8a5637')
    p.fur([(168,300),(246,292),(286,396),(178,398)],'#4b6b39','#8fae62','#1e3018',1.3,20)
    p.fur([(160,206),(172,180),(226,176),(248,214),(246,276),(230,308),(176,308),(162,262)],*H,ang=pi/2,ln=10,var=.25)
    for x,y,l,w in((234,184,86,23),(213,178,104,24),(191,180,98,24),(170,188,76,22)):
        q=[(x-w/2,y+16),(x-w/2+1,y-l*.5),(x-w/2+3,y-l+8),(x,y-l),(x+w/2-3,y-l+8),(x+w/2-1,y-l*.5),(x+w/2,y+16)];p.fur(q,*H,ang=pi/2,ln=9,var=.25);p.line([(x-w*.3,y-l*.45),(x,y-l*.42),(x+w*.3,y-l*.45)],'#8a5637',1.5,.7);p.fur([(x-5,y-l+4),(x+5,y-l+4),(x+5,y-l+18),(x-5,y-l+18)],'#f3d9c4','#fff3e6','#b98e72',0,4)
        p.line([(x+w/2,y+14),(x+w/2-.5,y-l*.4),(x+w/2-2,y-l+10)],'#6d4329',1.6,.7)
    p.fur([(160,262),(140,232),(134,196),(142,178),(156,184),(162,212),(180,240)],*H,ang=pi/2,ln=9,var=.25)
    p.line([(166,300),(206,310),(246,296)],'#2a4020',5);save(p,'hand',150)
if __name__=='__main__':
    import os;os.makedirs(OUT,exist_ok=True);freund();laeufer('lauf_links',-1);laeufer('lauf_rechts',1);laeufer('lauf_sprung',2);laeufer('lauf_rutschen',3);ast();dickicht();stamm();hand()
