# Figures of the dodge roll lesson (decision 163): the hero from behind, ready and curled up, and the two shooting dummies.
import sys,math,os
from paint import *
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/ausweichrolle/';pi=math.pi
KLEID={'jaeger':(('#4b6b39','#8fae62','#1e3018'),'#22351a'),'gosse':(('#6d5b49','#a8937a','#2a2018'),'#2d2219'),'magier':(('#3d4a8c','#7d8fd6','#161c40'),'#d9b45a')}
B=('#4f3823','#86663f','#22160c');SOHLE=('#2c1f14','#5c4630','#0f0a06');HAUT=('#e0b48c','#f7d9b8','#8f5f3e')
def ring(cx,cy,r,ry=None,n=17):return [(cx+r*math.cos(a),cy+(ry or r)*math.sin(a)) for a in np.linspace(0,2*pi,n)[:-1]]
def rect(x0,y0,x1,y1):return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def save(p,name,box,w):
    im=p.image().crop(tuple(int(v*Z) for v in box));im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(OUT+name+'.webp',quality=88,method=6)
def bereit(wer):
    # from behind, knees bent and arms out, ready to go either way
    p=P(71);C,naht=KLEID[wer]
    for s in(-1,1):
        p.fur([(200+s*20,280),(200+s*52,284),(200+s*66,330),(200+s*34,338)],*B,ang=pi/2,ln=13);p.fur([(200+s*36,326),(200+s*64,322),(200+s*60,374),(200+s*32,374)],*B,ang=pi/2,ln=13)
        p.fur([(200+s*28,366),(200+s*64,366),(200+s*72,386),(200+s*24,386)],*SOHLE,ang=0,ln=8)
    for s in(-1,1):
        p.fur([(200+s*46,178),(200+s*66,176),(200+s*104,206),(200+s*98,226),(200+s*50,218)],*C,ang=s*.55,ln=13);p.fur(ring(200+s*110,214,12),*HAUT,ang=0,ln=5)
    p.fur([(150,166),(200,152),(250,166),(266,236),(262,296),(200,308),(138,296),(134,236)],*C,ang=lambda x,y:pi/2+(x-200)*.004,ln=21,var=.6)
    p.fur(ring(200,126,43,48),*C,ang=lambda x,y:math.atan2(y-126,x-200)+pi/2,ln=14)
    if wer=='jaeger':
        p.line([(200,80),(203,126),(200,170)],naht,4);p.fur([(232,146),(262,156),(238,276),(208,268)],'#6e3f22','#a86c40','#2c160a',1.75,16)
        for dx in(0,9,18):p.line([(238+dx,152),(243+dx,128),(248+dx,106)],'#5a3a1c',3.4);p.fur([(243+dx,126),(250+dx,98),(258+dx,102),(252+dx,128)],'#b23a2c','#e07a62','#551409',-1.3,6)
        p.line([(150,174),(200,232),(250,292)],'#3b2614',7)
    elif wer=='gosse':
        p.line([(200,80),(203,126),(200,170)],naht,4);p.fur([(152,164),(200,176),(250,164),(246,184),(200,196),(156,184)],'#a8562c','#dc8f55','#4c200d',0,10)
        for q,c in(([(156,214),(188,208),(192,240),(160,246)],('#7d3f36','#ad6a5c','#361713')),([(212,250),(246,244),(248,278),(216,282)],('#4d6167','#80989e','#1f2a2d'))):
            p.fur(q,*c,ang=.3,ln=8,smooth=False)
            for i in range(4):
                (x0,y0),(x1,y1)=q[i],q[(i+1)%4]
                for t in(.2,.5,.8):x,y=x0+(x1-x0)*t,y0+(y1-y0)*t;a=math.atan2(y1-y0,x1-x0)+pi/2;p.line([(x-4*math.cos(a),y-4*math.sin(a)),(x,y),(x+4*math.cos(a),y+4*math.sin(a))],'#e2d3b4',1.8)
        p.line([(136,262),(200,274),(264,262)],'#2e2015',7)
    else:
        p.line([(200,80),(203,126),(200,170)],naht,3);p.line([(139,288),(200,300),(261,288)],naht,6);p.line([(146,190),(200,204),(254,190)],naht,4)
        q=[(200+24*math.cos(a),244+24*math.sin(a)) for a in np.linspace(.75,2*pi-.75,15)]+[(211+17*math.cos(a),244+17*math.sin(a)) for a in np.linspace(2*pi-1.05,1.05,13)]
        poly(p.x,q);p.x.set_source_rgb(*col(naht));p.x.fill()
    save(p,wer+'_bereit',(76,70,324,394),220)
def kugel(wer):
    # curled up in the roll, seen from behind; the view turns it
    p=P(72);C,naht=KLEID[wer]
    p.fur([(236,268),(272,240),(300,262),(276,298)],*SOHLE,ang=.8,ln=9);p.fur([(216,286),(250,268),(268,292),(236,312)],*B,ang=.6,ln=10)
    p.fur(ring(200,216,88,82,21),*C,ang=lambda x,y:math.atan2(y-216,x-200)+pi/2,ln=20,var=.6)
    p.fur(ring(158,166,42,40),*C,ang=lambda x,y:math.atan2(y-166,x-158)+pi/2,ln=13);p.line([(130,142),(156,162),(188,180)],naht,4)
    p.fur([(222,176),(256,196),(252,238),(224,232)],*C,ang=pi/2,ln=12);p.fur(ring(238,244,12),*HAUT,ang=0,ln=5)
    if wer=='jaeger':p.line([(126,238),(190,220),(262,150)],'#3b2614',7)
    elif wer=='gosse':p.fur([(150,238),(186,232),(190,266),(156,270)],'#7d3f36','#ad6a5c','#361713',.3,8,smooth=False);p.line([(128,190),(168,212),(204,196)],'#c8713c',8)
    else:p.line([(118,234),(176,282),(250,274)],naht,5)
    save(p,wer+'_kugel',(100,116,310,316),190)
def schuetze(magie=False):
    # straw dummy with a spring bow, or with a hextech crystal in place of the bow
    p=P(73);T=('#d0a95a','#f4dc98','#77571f')
    p.fur(rect(190,300,210,392),'#6e4a28','#ad8250','#2c1a0c',pi/2,20,smooth=False);p.fur(rect(140,378,260,394),'#6e4a28','#ad8250','#2c1a0c',0,20,smooth=False)
    p.fur([(150,170),(250,170),(260,250),(246,318),(200,330),(154,318),(140,250)],*T,ang=pi/2,ln=22,var=.8)
    if magie:p.fur([(148,166),(200,158),(252,166),(264,250),(256,322),(200,334),(144,322),(136,250)],'#4a3a78','#8c78c8','#1c1436',pi/2,18,var=.5);p.line([(140,306),(200,318),(260,306)],'#d9b45a',5)
    else:
        for y in(196,300):p.line([(146,y),(200,y+6),(254,y)],'#6a3f1e',7);p.line([(146,y-2),(200,y+4),(254,y-2)],'#b98850',2)
    p.fur(ring(200,122,45),'#d9bd86','#f7e6bb','#8a6a35',lambda x,y:x/40,14,var=.6);p.line([(166,158),(200,168),(234,158)],'#7a2a22',9)
    for x in(182,218):p.dot(x,120,5,'#2a1a10');p.line([(x-10,106 if x<200 else 111),(x,108),(x+10,111 if x<200 else 106)],'#2a1a10',3.4)
    p.line([(182,144),(200,140),(218,144)],'#2a1a10',3.4)
    if magie:
        p.fur([(130,98),(200,84),(270,98),(246,108),(200,102),(154,108)],'#4a3a78','#8c78c8','#1c1436',0,12);p.fur([(160,94),(184,40),(214,8),(212,44),(240,94),(200,100)],'#4a3a78','#8c78c8','#1c1436',pi/2,14);p.line([(160,90),(200,97),(240,90)],'#d9b45a',5)
        p.fur([(140,206),(172,232),(182,250),(166,258),(136,232)],*T,ang=.8,ln=12);p.fur([(260,206),(228,232),(218,250),(234,258),(264,232)],*T,ang=-.8,ln=12)
        q=[(200,206),(226,240),(200,286),(174,240)];poly(p.x,q);p.x.set_source_rgb(*col('#2a7f9a'));p.x.fill()
        for f,h in(([q[0],q[1],(200,244)],'#a9f4ff'),([q[1],q[2],(200,244)],'#1f6580'),([q[0],q[3],(200,244)],'#e2fdff'),([q[3],q[2],(200,244)],'#3fb2cc')):poly(p.x,f);p.x.set_source_rgb(*col(h));p.x.fill()
        poly(p.x,q);p.x.set_source_rgb(*col('#c98f3e'));p.x.set_line_width(5);p.x.stroke()
    else:
        p.fur([(138,96),(160,72),(200,62),(240,72),(262,96),(200,90)],'#5a5e66','#a4abb5','#23252a',0,12)
        p.fur([(140,206),(176,238),(190,240),(182,256),(136,232)],*T,ang=.7,ln=12);p.fur([(260,206),(224,238),(210,240),(218,256),(264,232)],*T,ang=-.7,ln=12)
        p.fur([(92,252),(116,232),(160,240),(200,236),(240,240),(284,232),(308,252),(280,248),(240,256),(200,254),(160,256),(120,248)],'#7a4a24','#c58a4e','#331b0a',0,18);p.line([(94,252),(150,264),(200,270)],'#efe5cf',2.4);p.line([(306,252),(250,264),(200,270)],'#efe5cf',2.4)
        p.fur(rect(190,230,210,278),'#4a2418','#8a4c34','#1d0c07',pi/2,12,smooth=False);p.dot(200,254,8,'#1d1712');p.dot(200,254,5.4,'#c9ced6');p.dot(198,252,2,'#ffffff')
    save(p,'puppe_magie' if magie else 'puppe_armbrust',(86,2,314,398),190)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for w in KLEID:bereit(w);kugel(w)
    schuetze();schuetze(True)
