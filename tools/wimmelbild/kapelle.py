# Chapel of the night vigil (decision 105): one bright painting. The game darkens it and lets the
# lantern uncover it again.
import sys,math,random
import cairocffi as c,numpy as np
from PIL import Image,ImageFilter,ImageChops
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/nachtwache/kapelle.webp';W=1200;H=1200;R=random.Random(7);pi=math.pi;F=690 # F: line where wall meets floor
sf=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(sf);x.set_line_join(1);x.set_line_cap(1)
col=lambda h,a=1:tuple(int(h[i:i+2],16)/255 for i in(1,3,5))+(a,)
def lin(x0,y0,x1,y1,*st):
    g=c.LinearGradient(x0,y0,x1,y1)
    for t,h,*a in st:g.add_color_stop_rgba(t,*col(h,a[0] if a else 1))
    return g
def rad(cx,cy,r,*st):
    g=c.RadialGradient(cx,cy,0,cx,cy,r)
    for t,h,*a in st:g.add_color_stop_rgba(t,*col(h,a[0] if a else 1))
    return g
def rect(a,b,w,h,s):x.rectangle(a,b,w,h);x.set_source(s) if not isinstance(s,tuple) else x.set_source_rgba(*s);x.fill()
def arch(a,b,w,h):# pointed arch, top at b
    x.new_path();x.move_to(a,b+h);x.line_to(a,b+w*.72);x.curve_to(a,b+w*.3,a+w*.3,b+w*.08,a+w/2,b);x.curve_to(a+w*.7,b+w*.08,a+w,b+w*.3,a+w,b+w*.72);x.line_to(a+w,b+h);x.close_path()
def stroke(h,w,a=1):x.set_source_rgba(*col(h,a));x.set_line_width(w);x.stroke()
def gold(y0,y1):return lin(0,y0,0,y1,(0,'#fbe6a6'),(.35,'#dca94c'),(.7,'#a8722c'),(1,'#e9c069'))
def band(y,h):rect(0,y,W,h,gold(y,y+h));rect(0,y+h,W,3,col('#6b4a2a',.6))
# wall with ashlar joints
rect(0,0,W,F,lin(0,0,0,F,(0,'#a08c84'),(.4,'#cdb9a6'),(1,'#e2cdb0')))
for j in range(16):
    y=70+j*40;x.move_to(0,y);x.line_to(W,y);stroke('#7d675a',1.2,.28)
    for i in range(18):X=i*76+(j%2)*38;x.move_to(X,y);x.line_to(X,y+40);stroke('#7d675a',1,.2);R.random()<.35 and rect(X,y,76,40,col('#fff3dc' if R.random()<.5 else '#6e584e',.07))
# vault ribs
rect(0,0,W,78,lin(0,0,0,78,(0,'#5d4a48'),(1,'#8d766b')))
for X in(-60,W/2,W+60):
    for q in(-1,1):x.move_to(X,-10);x.curve_to(X+q*130,10,X+q*250,40,X+q*330,84);stroke('#e0b765',9);x.move_to(X,-10);x.curve_to(X+q*130,10,X+q*250,40,X+q*330,84);stroke('#7a5426',2,.7)
band(78,12);band(98,5)
# windows: a tall middle one with a twelve-petal rose, two slender ones
def glass(a,b,w,h,rose=False):
    arch(a-20,b-26,w+40,h+30);x.set_source(gold(b,b+h));x.fill_preserve();stroke('#5f3f1c',3);arch(a-9,b-12,w+18,h+14);x.set_source_rgba(*col('#7b5a3a'));x.fill()
    arch(a,b,w,h);x.save();x.clip();cx=a+w/2;rect(a,b,w,h,rad(cx,b+h*.42,h*.75,(0,'#fffbe2'),(.45,'#ffe7a0'),(1,'#eeb45c')))
    P=['#f3a64e','#f7d27a','#9fc4d8','#d97a5a','#fbe9b4','#8fb39a']
    n=6 if rose else 3;cw=w/n;rows=int(h/(cw*1.25))+1
    for j in range(rows):
        for i in range(n):
            X,Y=a+i*cw,b+h-(j+1)*cw*1.25;x.move_to(X+cw/2,Y);x.line_to(X+cw,Y+cw*.62);x.line_to(X+cw/2,Y+cw*1.25);x.line_to(X,Y+cw*.62);x.close_path();x.set_source_rgba(*col(P[(i*2+j*3)%6],.5 if (i+j)%2 else .28));x.fill_preserve();stroke('#6b4a26',2,.75)
    if rose:
        cy,r=b+w*.62,w*.4;x.arc(cx,cy,r+9,0,7);x.set_source(gold(cy-r,cy+r));x.fill();x.arc(cx,cy,r,0,7);x.set_source(rad(cx,cy,r,(0,'#ffffff'),(.4,'#fff0b8'),(1,'#f2b154')));x.fill()
        for k in range(12):
            q=k*pi/6;x.save();x.translate(cx,cy);x.rotate(q);x.move_to(r*.26,0);x.curve_to(r*.45,-r*.24,r*.82,-r*.24,r*.95,0);x.curve_to(r*.82,r*.24,r*.45,r*.24,r*.26,0);x.set_source_rgba(*col(P[k%6],.72));x.fill_preserve();stroke('#5f3f1c',3);x.restore()
        x.arc(cx,cy,r*.25,0,7);x.set_source_rgba(*col('#fffdf0'));x.fill_preserve();stroke('#8a5f28',4)
    x.restore();arch(a,b,w,h);stroke('#5f3f1c',4)
glass(478,150,244,500,True);glass(236,230,124,400);glass(840,230,124,400)
# wall base
rect(0,F-52,W,52,lin(0,F-52,0,F,(0,'#b99c80'),(1,'#7d6250')));band(F-58,7);band(F-9,6)
for i in range(16):
    X=i*76+8;x.rectangle(X,F-44,60,28);stroke('#e2bd74',2,.7)
def column(cx,w,top,bot,near=False):
    a=cx-w/2;s=lin(a,0,a+w,0,(0,'#7f6a62'),(.25,'#e9d8c2'),(.5,'#fff4df'),(.78,'#c3a98f'),(1,'#6d5850'));rect(a,top,w,bot-top,s);n=6
    for i in range(1,n):X=a+w*i/n;x.move_to(X,top+6);x.line_to(X,bot-6);stroke('#6d584c',w*.03,.45);x.move_to(X+w*.03,top+6);x.line_to(X+w*.03,bot-6);stroke('#fffaf0',w*.018,.5)
    # capital: three rows of curled leaves
    h=w*.95;y=top;x.move_to(a-w*.02,y+4);x.line_to(a-w*.28,y-h);x.line_to(a+w*1.28,y-h);x.line_to(a+w*1.02,y+4);x.close_path();x.set_source(gold(y-h,y));x.fill()
    for r in range(3):
        m=4+r;yy=y-h*.3*r
        for i in range(m):
            sp=w*(1.0+.24*r);X=cx-sp/2+sp*(i+.5)/m;lw=sp/m*.55;lh=h*.44;x.move_to(X,yy);x.curve_to(X-lw*1.2,yy-lh*.4,X-lw*.9,yy-lh,X,yy-lh);x.curve_to(X+lw*.9,yy-lh,X+lw*1.2,yy-lh*.4,X,yy);x.set_source(gold(yy-lh,yy));x.fill_preserve();stroke('#6b4317',max(1.2,w*.02),.8)
    rect(a-w*.34,y-h-w*.16,w*1.68,w*.18,gold(y-h-w*.16,y-h));rect(a-w*.05,top-2,w*1.1,w*.09,gold(top,top+w*.09))
    # base
    for k,(e,hh) in enumerate(((.1,.12),(.2,.16),(.3,.34))):yy=bot+(0,.12,.28)[k]*w;rect(a-w*e,yy,w*(1+2*e),w*hh,gold(yy,yy+w*hh) if k<2 else lin(0,yy,0,yy+w*hh,(0,'#d9c1a4'),(1,'#7a604e')))
for X in(176,424,776,1024):column(X,46,225,F-86)
# floor in perspective
rect(0,F,W,H-F,lin(0,F,0,H,(0,'#f3d7a2'),(.35,'#c98f64'),(1,'#7c4636')));V=(W/2,F-160)
ys=[F+ (H-F)*(k/11)**1.75 for k in range(12)]
for j in range(11):
    y0,y1=ys[j],ys[j+1]
    for i in range(-11,11):
        def X(i,y):return V[0]+(i*118)*(y-V[1])/(H-V[1])*1.45
        if (i+j)%2:x.move_to(X(i,y0),y0);x.line_to(X(i+1,y0),y0);x.line_to(X(i+1,y1),y1);x.line_to(X(i,y1),y1);x.close_path();x.set_source_rgba(*col('#6e2f2c',.34));x.fill()
    x.move_to(0,y0);x.line_to(W,y0);stroke('#fff0cc',1.4,.28)
# carpet to the altar and light on the stone
x.move_to(W/2-92,F);x.line_to(W/2+92,F);x.line_to(W/2+250,H);x.line_to(W/2-250,H);x.close_path();x.set_source(lin(0,F,0,H,(0,'#b8433a'),(1,'#6d1a22')));x.fill()
for q in(-1,1):x.move_to(W/2+q*84,F);x.line_to(W/2+q*230,H);stroke('#e8bd66',8);x.move_to(W/2+q*76,F);x.line_to(W/2+q*210,H);stroke('#e8bd66',2)
rect(0,F,W,H-F,rad(W/2,F+20,430,(0,'#fff3c4',.75),(.5,'#ffdf98',.22),(1,'#ffdf98',0)))
for X in(298,902):rect(X-150,F,300,300,rad(X,F+24,150,(0,'#ffe9b4',.5),(1,'#ffe9b4',0)))
# hanging rings of candles
def ring(cx,cy,w):
    for q in(-.8,0,.8):x.move_to(cx,60);x.line_to(cx+q*w/2,cy);stroke('#8a5f28',2.4)
    for back in(1,0):
        for i in range(11):
            a=pi*(i+.5)/11;X=cx-math.cos(a)*w/2;Y=cy-(1 if back else -1)*math.sin(a)*w*.13;rect(X-3,Y-22,6,22,col('#fff6de'));x.arc(X,Y-31,15,0,7);x.set_source(rad(X,Y-31,15,(0,'#fff6c8',.95),(.4,'#ffc45a',.6),(1,'#ffb040',0)));x.fill();x.save();x.translate(X,Y-30);x.scale(1,2.1);x.arc(0,0,3.6,0,7);x.restore();x.set_source_rgba(*col('#fffbe0'));x.fill()
        if back:x.save();x.translate(cx,cy);x.scale(1,.26);x.arc(0,0,w/2,0,7);x.restore();stroke('#7d5420',13);x.save();x.translate(cx,cy-2);x.scale(1,.26);x.arc(0,0,w/2,0,7);x.restore();stroke('#eec56c',7)
ring(298,190,150);ring(902,190,150)
column(48,104,250,F+70,True);column(W-48,104,250,F+70,True)
im=Image.frombuffer('RGBA',(W,H),bytes(sf.get_data()),'raw','BGRA',0,1).convert('RGB')
# painterly surface: short strokes that follow the picture, then bloom
s2=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(s2);x.set_line_cap(1);px=im.load()
for i in range(52000):
    X,Y=R.randrange(W),R.randrange(H);r,g,b=px[X,Y];k=R.uniform(.86,1.13);x.set_source_rgba(min(1,r/255*k),min(1,g/255*k),min(1,b/255*k*.99),.5);a=R.gauss(0,.35)+(pi/2 if Y<F and R.random()<.6 else 0);L=R.uniform(3,8);x.set_line_width(R.uniform(1,3.2));x.move_to(X-math.cos(a)*L/2,Y-math.sin(a)*L/2);x.line_to(X+math.cos(a)*L/2,Y+math.sin(a)*L/2);x.stroke()
st=Image.frombuffer('RGBA',(W,H),bytes(s2.get_data()),'raw','BGRA',0,1);al=np.array(st).astype(np.float32);A=al[...,3:]/255;base=np.asarray(im,np.float32)*(1-A)+al[...,:3];im=Image.fromarray(np.clip(base,0,255).astype('uint8'))
hi=im.point(lambda v:max(0,v-150)*2).filter(ImageFilter.GaussianBlur(26));im=ImageChops.screen(im,hi.point(lambda v:int(v*.5)))
im.save(OUT,quality=84,method=6);print(len(open(OUT,'rb').read()))
