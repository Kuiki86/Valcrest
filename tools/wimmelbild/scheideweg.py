# The crossroads (decision 136): a fork on the moor before dawn. Left the chapel, right the open road; undiscovered it lies in fog.
# A dark way (decision 140) opens as a narrow track into the wood, with a cold light far inside.
import sys,os
from paint import *
from motifs import pi
OUT=sys.argv[1] if len(sys.argv)>1 else '../../assets/scheideweg/';W,H=1000,640;HZ=330
def szene(offen,dunkel=False):
    R=random.Random(21);sf=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(sf);x.set_line_cap(1);x.set_line_join(1)
    def lin(y0,y1,*st):
        g=c.LinearGradient(0,y0,0,y1);[g.add_color_stop_rgb(t,*col(h)) for t,h in st];return g
    def rad(u,v,r,k,a,b=0):
        g=c.RadialGradient(u,v,b,u,v,r);g.add_color_stop_rgba(0,*col(k),a);g.add_color_stop_rgba(1,*col(k),0);x.set_source(g);x.paint()
    x.set_source(lin(0,HZ,(0,'#0b1230'),(.55,'#1f2c58'),(1,'#4a4a78')));x.paint()
    if offen:rad(860,HZ+10,420,'#ffb27a',.75);rad(880,HZ+6,190,'#ffe2a8',.8)
    for _ in range(170):x.set_source_rgba(1,.97,.86,R.uniform(.2,.9));x.arc(R.uniform(0,W*(.72 if offen else 1)),R.uniform(0,250),R.uniform(.5,1.7),0,7);x.fill()
    rad(395,105,170,'#cfdcff',.32);x.set_source_rgb(*col('#eef1ff'));A,B,ra,rb=(395,105),(410,97),34,30;d=math.dist(A,B);w=math.atan2(B[1]-A[1],B[0]-A[0]);p=math.acos((d*d+ra*ra-rb*rb)/(2*d*ra));q=math.acos((d*d+rb*rb-ra*ra)/(2*d*rb))
    x.arc(*A,ra,w+p,w-p+2*pi);x.arc_negative(*B,rb,w+pi+q,w+pi-q);x.close_path();x.fill()
    for y,h,k,s in((HZ-34,30,'#39406c',.006),(HZ-12,24,'#2a3154',.011)):
        x.move_to(0,H);[x.line_to(u,y+math.sin(u*s+y)*h*.6+math.sin(u*s*2.7)*h*.3) for u in range(0,W+10,10)];x.line_to(W,H);x.close_path();x.set_source_rgb(*col(k));x.fill()
    x.rectangle(0,HZ+8,W,H);x.set_source(lin(HZ,H,(0,'#2b3a45'),(.4,'#22343a'),(1,'#111c20')));x.fill()
    # wood in the middle, dark
    for _ in range(64):
        u=R.gauss(560,74);v=HZ+R.uniform(6,34);h=R.uniform(60,128)*(1-abs(u-560)/420);k=R.choice(['#0c141c','#101b24','#0a1118'])
        for i in range(5):w=h*(.13+.085*i);t=v-h+i*h*.19;x.move_to(u,t-h*.05);x.line_to(u-w,t+h*.24);x.line_to(u+w,t+h*.24);x.close_path();x.set_source_rgb(*col(k));x.fill()
    # hill and chapel on the left
    x.save();x.translate(190,HZ+58);x.scale(250,96);x.arc(0,0,1,pi,2*pi);x.restore();x.set_source(lin(HZ-40,HZ+60,(0,'#33464b'),(1,'#22333a')));x.fill()
    rad(196,HZ-66,190,'#ffc46a',.42)
    def eck(p,k):poly(x,p);x.set_source_rgb(*col(k));x.fill_preserve();x.set_source_rgba(0,0,0,.55);x.set_line_width(1.6);x.stroke()
    b=HZ-30;eck([(150,b),(242,b),(242,b-58),(150,b-58)],'#5d6276');eck([(140,b-56),(252,b-56),(232,b-94),(160,b-94)],'#33394f');eck([(118,b),(152,b),(152,b-92),(118,b-92)],'#6a7086');eck([(112,b-90),(158,b-90),(135,b-140)],'#2c3248')
    x.set_source_rgb(*col('#d8b45c'));x.set_line_width(3);x.move_to(135,b-140);x.line_to(135,b-152);x.stroke();x.arc(135,b-159,5.5,0,7);x.fill()
    for i in range(8):t=i*pi/4;x.set_line_width(2);x.move_to(135+math.cos(t)*8,b-159+math.sin(t)*8);x.line_to(135+math.cos(t)*12,b-159+math.sin(t)*12);x.stroke()
    for u in(170,196,222):x.move_to(u-7,b-12);x.line_to(u-7,b-34);x.arc(u,b-34,7,pi,2*pi);x.line_to(u+7,b-12);x.close_path();x.set_source_rgb(*col('#ffd98a'));x.fill()
    x.move_to(127,b);x.line_to(127,b-24);x.arc(135,b-24,8,pi,2*pi);x.line_to(143,b);x.close_path();x.set_source_rgb(*col('#ffb95a'));x.fill()
    # the ways
    def weg(l,k):poly(x,l);x.set_source(k);x.fill()
    spl=lambda a,d,e,n=40:[((1-t)**2*a[0]+2*(1-t)*t*d[0]+t*t*e[0],(1-t)**2*a[1]+2*(1-t)*t*d[1]+t*t*e[1]) for t in np.linspace(0,1,n)]
    k=lin(HZ,H,(0,'#7f7a78'),(.5,'#8a7d6c'),(1,'#6b5d4c'))
    weg(spl((388,H),(430,455),(186,HZ+2))+spl((206,HZ+2),(520,450),(620,H)),k)
    weg(spl((400,H),(500,430),(848,HZ+12))+spl((868,HZ+12),(640,470),(640,H)),lin(HZ,H,(0,'#d8a884' if offen else '#7f7a78'),(.5,'#97836c'),(1,'#6b5d4c')))
    def pfad(u,v):
        z=(v-HZ)/(H-HZ);return 388<u<632 and v>560
    for _ in range(9500):
        v=HZ+14+(H-HZ-14)*R.random()**.7;u=R.uniform(0,W);z=(v-HZ)/(H-HZ);d=x.get_target();L=4+20*z;kk=R.choice(['#3d5a55','#2b4542','#54705f','#1c2e30','#6a7f62']);a=-pi/2+R.gauss(0,.3)
        px=np.frombuffer(sf.get_data(),np.uint8).reshape(H,W,4)[min(H-1,int(v)),min(W-1,int(u))]
        if int(px[2])>int(px[0])+14:
            if R.random()<.35:x.set_source_rgba(*col(R.choice(['#c0a888','#5a4c3c'])),.35);x.set_line_width(.8+1.4*z);x.move_to(u,v);x.line_to(u+R.uniform(3,14)*z+2,v+R.uniform(-1,1));x.stroke()
            continue
        x.set_source_rgba(*col(kk),.55);x.set_line_width(.7+1.6*z);x.move_to(u,v);x.line_to(u+math.cos(a)*L,v+math.sin(a)*L);x.stroke()
    if dunkel:
        # the gap between the trees, black, with a violet gleam at its end
        spline(x,[(536,HZ+44),(540,HZ-22),(560,HZ-46),(582,HZ-20),(588,HZ+44)]);x.set_source_rgb(*col('#04050b'));x.fill()
        rad(561,HZ+10,74,'#9b7cff',.8);rad(561,HZ+14,20,'#efe6ff',.95)
        weg(spl((536,HZ+42),(528,455),(498,540))+spl((556,540),(580,455),(588,HZ+42)),lin(HZ+40,540,(0,'#6d5da0'),(.35,'#413c5c'),(1,'#6b5d4c')))
        for q in(-1,1):
            for i in range(3):a_=561+q*(27+i*9);x.set_source_rgb(*col('#05070c'));x.set_line_width(7-i);x.move_to(a_,HZ+48);x.curve_to(a_-q*4,HZ+4,a_+q*3,HZ-34,561+q*(4+i*7),HZ-60-i*9);x.stroke()
        for q in(-1,1):x.set_source_rgba(*col('#b49bff'),.5);x.set_line_width(1.2);x.move_to(561+q*24,HZ+44);x.curve_to(561+q*21,HZ+4,561+q*24,HZ-26,561+q*3,HZ-50);x.stroke()
    # signpost: two arms, nothing written on them
    u,v=505,560
    x.save();x.translate(u,v+4);x.scale(40,9);x.arc(0,0,1,0,7);x.restore();x.set_source_rgba(0,0,0,.4);x.fill()
    eck([(u-7,v),(u+7,v),(u+6,v-176),(u-6,v-176)],'#6b4c30');eck([(u+4,v-160),(u-92,v-154),(u-114,v-139),(u-92,v-124),(u+4,v-128)],'#8a6440');eck([(u-4,v-116),(u+92,v-112),(u+114,v-98),(u+92,v-84),(u-4,v-86)],'#7b5838' if offen else '#4a4038')
    for p,q,w in((u-86,u-4,v-143),(u+4,u+86,v-99)):
        for j in(-8,1,9):x.set_source_rgba(.1,.06,.03,.35);x.set_line_width(1.2);x.move_to(p,w+j);x.line_to(q,w+j+R.uniform(-2,2));x.stroke()
    # laid down at the foot of the post: the shield with the four cracks
    x.save();x.translate(u+44,v-20);x.rotate(.28);x.scale(.86,.86);spline(x,[(0,-34),(26,-27),(28,0),(16,24),(0,36),(-16,24),(-28,0),(-26,-27)]);x.set_source_rgb(*col('#24384a'));x.fill_preserve();x.set_source_rgb(*col('#a88c4e'));x.set_line_width(3.4);x.stroke();x.set_source_rgba(*col('#ffd873'),.4);x.arc(0,-2,8,0,7);x.fill()
    for l in([(0,-30),(4,-18),(-3,-10),(2,0)],[(24,-14),(12,-8),(14,3),(4,8)],[(-24,-10),(-12,-4),(-14,6),(-5,12)],[(3,33),(0,22),(6,14)]):x.set_source_rgb(*col('#05090c'));x.set_line_width(3);x.move_to(*l[0]);[x.line_to(*p) for p in l[1:]];x.stroke()
    x.restore()
    a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(H,W,4)[...,2::-1];im=Image.fromarray(a).convert('RGBA')
    nebel=np.zeros((H,W),float);yy,xx=np.mgrid[0:H,0:W]
    for _ in range(60 if offen else 120):
        u=R.uniform(0,W) if offen else R.uniform(560,1060);v=R.uniform(HZ-10,HZ+70) if offen else R.gauss(HZ+20,74);a_,b_=R.uniform(80,190),R.uniform(12,30 if offen else 42);nebel+=np.exp(-((xx-u)/a_)**2-((yy-v)/b_)**2)*(.1 if offen else .15)
    if dunkel:nebel*=1-.92*np.exp(-((xx-560)/86)**4)
    f=np.zeros((H,W,4),np.uint8);f[...,:3]=(150,164,190);f[...,3]=(np.clip(nebel,0,.35 if offen else .84)*255).astype(np.uint8);im.alpha_composite(Image.fromarray(f,'RGBA').filter(ImageFilter.GaussianBlur(6)));return im.convert('RGB')
os.makedirs(OUT,exist_ok=True)
for i,n in enumerate(('nebel','offen','dunkel','offen-dunkel')):szene(i%2,i>1).save(OUT+n+'.webp',quality=84,method=6);print(n,os.path.getsize(OUT+n+'.webp'))
