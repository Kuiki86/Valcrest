# Core icons of the pact (decision 143): faceted dark stone with a cold violet light, like the other Eldritch cores.
import sys,os
from paint import *
from motifs import pi
OUT=sys.argv[1] if len(sys.argv)>1 else '../../assets/zauberkern-rest/';S=512
def neu():
    sf=c.ImageSurface(c.FORMAT_ARGB32,S,S);x=c.Context(sf);x.set_line_cap(1);x.set_line_join(1);return sf,x
def glut(x,u,v,r,k,a):
    g=c.RadialGradient(u,v,0,u,v,r);g.add_color_stop_rgba(0,*col(k),a);g.add_color_stop_rgba(.35,*col(k),a*.42);g.add_color_stop_rgba(1,*col(k),0);x.set_source(g);x.paint()
def stein(x,p,R,n=9,licht=(256,256)):
    # a shard: triangles around an off-centre ridge, lit from the violet core and faintly from above
    cx=sum(q[0] for q in p)/len(p);cy=sum(q[1] for q in p)/len(p);m=(cx+R.uniform(-5,5),cy+R.uniform(-5,5));e=[]
    for a,b in zip(p,p[1:]+p[:1]):k=max(1,int(math.dist(a,b)/26));e+=[(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(k)]
    for a,b in zip(e,e[1:]+e[:1]):
        t=((a[0]+b[0])/2+(m[0]-(a[0]+b[0])/2)*R.uniform(.42,.62),(a[1]+b[1])/2+(m[1]-(a[1]+b[1])/2)*R.uniform(.42,.62))
        for tri in((a,b,t),(a,t,m),(t,b,m)):
            u=sum(q[0] for q in tri)/3;v=sum(q[1] for q in tri)/3;w=math.atan2(v-cy,u-cx);h=.5+.5*math.cos(w+2.2);n_=max(0,1-math.dist((u,v),licht)/230)
            k=mix(col('#06050e'),col('#6a68a6'),min(1,max(0,h**2.1*.8+R.uniform(-.09,.12))));k=mix(k,col('#7a4cff'),n_*.55*R.uniform(.25,1));poly(x,tri);x.set_source_rgb(*k);x.fill_preserve();x.set_line_width(.8);x.stroke()
        if R.random()<.5:x.move_to(*a);x.line_to(*t);x.set_source_rgba(*col('#a9a2e8'),.35);x.set_line_width(1.1);x.stroke()
    x.save();poly(x,p);x.clip()
    for _ in range(int(len(e)*9)):a=R.choice(e);t=R.random()**.6;u=a[0]+(cx-a[0])*t+R.uniform(-9,9);v=a[1]+(cy-a[1])*t+R.uniform(-9,9);x.set_source_rgba(*col(R.choice(['#02020a','#0a0818','#8f8ad8','#4b3a9c'])),R.uniform(.15,.5));x.set_line_width(R.uniform(.7,2.2));x.move_to(u,v);x.line_to(u+R.uniform(-10,10),v+R.uniform(-7,7));x.stroke()
    x.restore();poly(x,p);x.set_source_rgba(*col('#8d86d6'),.4);x.set_line_width(1.6);x.stroke()
def riss(x,p,w=5):
    for k,b,a in(('#5a22d8',w*3.4,.35),('#9a5cff',w*1.6,.8),('#f3eaff',w*.55,1)):
        x.move_to(*p[0]);[x.line_to(*q) for q in p[1:]];x.set_source_rgba(*col(k),a);x.set_line_width(b);x.stroke()
def fertig(sf,n):
    a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(S,S,4).astype(np.float32);al=a[...,3:4];rgb=np.where(al>0,a[...,2::-1]*255/np.maximum(al,1),0).clip(0,255);im=Image.fromarray(np.concatenate([rgb,al],2).astype(np.uint8),'RGBA');im.save(OUT+n,quality=86,method=6);print(n,os.path.getsize(OUT+n))
def abgrundruf():
    R=random.Random(4);sf,x=neu();glut(x,256,262,240,'#6a35f0',.26);x.save();x.translate(256,262);x.scale(1,.8);x.arc(0,0,122,0,7);x.restore();x.set_source_rgb(*col('#05030c'));x.fill()
    for i in range(5):
        x.save();x.translate(256,262+i*5);x.scale(1,.8);r=112-i*22;x.arc(0,0,r,i*.9,i*.9+4.7);x.restore();x.set_source_rgba(*col(['#6b3df2','#7d4dff','#9a6bff','#bd9bff','#efe6ff'][i]),.55+.09*i);x.set_line_width(7-i);x.stroke()
    glut(x,256,276,70,'#d9c4ff',.95);n=9
    for i in range(n):
        w=i*2*pi/n+.2+R.uniform(-.08,.08);d=R.uniform(.24,.31);a,b=124+R.uniform(-5,6),R.uniform(196,234);f=lambda g,r:(256+math.cos(g)*r,262+math.sin(g)*r*.86)
        stein(x,[f(w-d,a),f(w+d*.8,a+4),f(w+d*.55,(a+b)/2+8),f(w+R.uniform(-.05,.12),b),f(w-d*.7,(a+b)/2)],R,licht=(256,262))
    for _ in range(7):w=R.uniform(0,7);u,v,s=256+math.cos(w)*R.uniform(205,238),262+math.sin(w)*R.uniform(180,215),R.uniform(6,12);stein(x,[(u,v-s*1.6),(u+s*.7,v),(u,v+s*1.5),(u-s*.7,v-s*.2)],R)
    return sf
def namenlos():
    R=random.Random(9);sf,x=neu();glut(x,258,300,235,'#6a35f0',.26)
    def glied(a,b,w1,w2):
        d=math.atan2(b[1]-a[1],b[0]-a[0]);n=(-math.sin(d),math.cos(d));return [(a[0]+n[0]*w1,a[1]+n[1]*w1),(b[0]+n[0]*w2,b[1]+n[1]*w2),(b[0]+math.cos(d)*w2*.55,b[1]+math.sin(d)*w2*.55),(b[0]-n[0]*w2,b[1]-n[1]*w2),(a[0]-n[0]*w1,a[1]-n[1]*w1),(a[0]-math.cos(d)*w1*.4,a[1]-math.sin(d)*w1*.4)]
    finger=[[(176,268),(134,196),(142,128),(172,84)],[(222,240),(206,152),(222,82),(250,40)],[(272,238),(286,146),(306,82),(330,48)],[(318,260),(356,184),(376,126),(384,86)],[(190,352),(120,322),(92,268),(104,222)]]
    for g in finger:
        for j,(a,b) in enumerate(zip(g,g[1:])):w=23-j*5;stein(x,glied(a,b,w,w-4 if j<2 else 3),R,licht=(256,318))
        for q in g[1:3]:glut(x,*q,26,'#a274ff',.8)
    stein(x,[(166,262),(214,232),(276,230),(326,256),(334,320),(306,382),(212,390),(178,342)],R,licht=(256,318))
    for i in range(2):y=404+i*38;w=48-i*15;stein(x,[(256-w,y-18),(256+w,y-14),(256+w-14,y+14),(268-i*20,y+34),(256-w+12,y+8)],R,licht=(256,318))
    glut(x,256,316,86,'#8a50ff',.85);x.save();x.translate(256,316);x.scale(1,.55);x.arc(0,0,42,0,7);x.restore();x.set_source_rgb(*col('#07040f'));x.fill()
    for l in([(214,316),(236,304),(256,316),(278,304),(300,316)],[(256,316),(248,350),(262,378)],[(232,300),(222,268)],[(284,300),(296,266)]):riss(x,l,4)
    glut(x,256,316,26,'#ffffff',1)
    for _ in range(9):u,v,s=R.uniform(70,440),R.uniform(60,440),R.uniform(5,10);(abs(u-256)>150) and stein(x,[(u,v-s*1.6),(u+s*.7,v),(u,v+s*1.5),(u-s*.7,v-s*.2)],R)
    return sf
if __name__=='__main__':fertig(abgrundruf(),'zauber_abgrundruf.webp');fertig(namenlos(),'zauber_namenlos.webp')
