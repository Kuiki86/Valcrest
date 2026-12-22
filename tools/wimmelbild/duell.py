# Busts of the masters for the Waffengang (decision 102), cut from the existing portraits.
import cv2,numpy as np,sys
from PIL import Image
R='/tmp/zk/dev/img/npc_';OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/waffengang/'
# per portrait: figure certain (ellipses/polygons), background certain (polygons), 384 px
F={'aldric':('ser-aldric-morn',[('e',192,110,58,85),('p',[(40,384),(60,260),(130,200),(250,200),(330,260),(350,384)])],[[(0,0),(105,0),(105,150),(60,190),(0,200)],[(275,0),(384,0),(384,190),(320,190),(275,150)]]),
 'brakk':('brakk-eisenhauer',[('e',205,120,85,105),('p',[(60,384),(90,270),(130,220),(300,220),(350,290),(384,384)])],[[(0,0),(95,0),(95,85),(0,110)],[(100,0),(135,0),(100,70)]]),
 'theron':('hauptmann-theron-ash',[('e',192,110,68,90),('p',[(20,384),(60,240),(130,190),(255,190),(330,220),(370,384)])],[[(0,0),(95,0),(95,125),(40,165),(0,180)],[(295,0),(384,0),(384,190),(330,140),(295,120)]])}
import os;os.makedirs(OUT,exist_ok=True)
for k,(n,fg,bg) in F.items():
    im=cv2.imread(R+n+'.webp');m=np.full(im.shape[:2],cv2.GC_PR_BGD,np.uint8)
    pr=np.zeros_like(m);cv2.ellipse(pr,(192,120),(120,125),0,0,360,1,-1);cv2.fillPoly(pr,[np.array([(0,384),(0,215),(110,165),(280,165),(384,215),(384,384)])],1);m[pr>0]=cv2.GC_PR_FGD
    for s in fg:
        if s[0]=='e':cv2.ellipse(m,s[1:3],s[3:5],0,0,360,cv2.GC_FGD,-1)
        else:cv2.fillPoly(m,[np.array(s[1])],cv2.GC_FGD)
    for p in bg:cv2.fillPoly(m,[np.array(p)],cv2.GC_BGD)
    a,b=np.zeros((1,65)),np.zeros((1,65));cv2.grabCut(im,m,None,a,b,8,cv2.GC_INIT_WITH_MASK);q=np.isin(m,(1,3)).astype(np.uint8)
    q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((5,5)));q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9)));c,l,st,_=cv2.connectedComponentsWithStats(q);q=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
    q=cv2.GaussianBlur(cv2.erode(q,np.ones((3,3))),(0,0),1.6);o=np.dstack([cv2.cvtColor(im,cv2.COLOR_BGR2RGB),q]);Image.fromarray(o).resize((576,576),Image.LANCZOS).save(OUT+'meister_'+k+'.webp',quality=90,method=6)
from paint import *
from gelaende import rect
def save(p,name,box,w):
    im=p.image().crop(tuple(int(v*Z) for v in box));im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=90,method=6)
STEEL=('#9aa3ad','#eef3f7','#3a4048');GOLD=('#b8892f','#f3d684','#5a3c0e');LEDER=('#5a3a22','#94653c','#22130a')
def metall(p,q,tones,a=None,smooth=True,edge=2.2):
    # smooth plate: linear gradient with a sharp reflex, dark contour, thin light rim
    x=p.x;xs=[v[0] for v in q];ys=[v[1] for v in q];b,l,d=map(col,tones);x0,y0,x1,y1=a or (min(xs),min(ys),max(xs),max(ys));f=spline if smooth else poly
    g=c.LinearGradient(x0,y0,x1,y1)
    for t,k in((0,mix(b,l,.35)),(.28,l),(.36,mix(l,(1,1,1),.6)),(.44,mix(b,l,.4)),(.62,mix(b,d,.45)),(.8,b),(1,mix(d,b,.2))):g.add_color_stop_rgb(t,*k)
    f(x,q);x.set_source(g);x.fill_preserve();x.set_source_rgb(*mix(d,(0,0,0),.5));x.set_line_width(edge);x.stroke()
    x.save();f(x,q);x.clip();cx,cy=sum(xs)/len(xs),sum(ys)/len(ys);f(x,[(cx+(u-cx)*.93+1,cy+(v-cy)*.9+1) for u,v in q]);x.set_source_rgba(1,1,1,.22);x.set_line_width(1.4);x.stroke()
    for _ in range(int((max(xs)-min(xs))*.35)):u,v=p.r.uniform(min(xs),max(xs)),p.r.uniform(min(ys),max(ys));w=p.r.uniform(3,12);x.move_to(u,v);x.line_to(u+w,v+p.r.uniform(-3,3));x.set_source_rgba(*(d if p.r.random()<.6 else l),.3);x.set_line_width(.7);x.stroke()
    x.restore()
def faust(p,y):
    metall(p,[(172,y-24),(228,y-24),(238,y+2),(230,y+30),(172,y+30),(162,y+2)],STEEL)
    for i in range(4):
        u=167+i*17;metall(p,[(u,y-20),(u+16,y-20),(u+17,y),(u+15,y+18),(u+2,y+18),(u,y)],STEEL,edge=1.5);p.line([(u+3,y-3),(u+8,y-1),(u+14,y-3)],'#2c3238',1.2)
    metall(p,[(160,y+8),(182,y+2),(198,y+10),(194,y+24),(170,y+26)],STEEL,edge=1.6)
pi=math.pi
def schwert():
    p=P(61);x=p.x;b=[(200,4),(214,34),(213,268),(187,268),(186,34)]
    poly(x,b);g=c.LinearGradient(186,0,214,0);[g.add_color_stop_rgb(t,*col(k)) for t,k in((0,'#5f6973'),(.3,'#dfe7ee'),(.48,'#87929d'),(.52,'#58626c'),(.75,'#c3ccd5'),(1,'#454e57'))];x.set_source(g);x.fill_preserve();x.set_source_rgb(*col('#1c2126'));x.set_line_width(2.4);x.stroke()
    p.line([(200,30),(200,140),(200,262)],'#39424b',4);p.line([(198.6,30),(198.6,140),(198.6,262)],'#f4f8fb',1.2)
    for _ in range(26):y=p.r.uniform(40,260);xx=p.r.choice([188,212]);p.line([(xx,y),(xx+(4 if xx<200 else -4),y+p.r.uniform(-2,2)),(xx,y+3)],'#6d7780',.9)
    metall(p,[(128,270),(140,260),(160,264),(200,268),(240,264),(260,260),(272,270),(262,282),(240,280),(200,286),(160,280),(138,282)],GOLD,(200,258,200,286));p.fur(rect(191,284,209,362),*LEDER,ang=.5,ln=8,smooth=False)
    for y in range(290,360,9):p.line([(190,y),(200,y+4),(210,y)],'#c79a5a',1.6)
    metall(p,[(200+15*math.cos(a),374+15*math.sin(a)) for a in np.linspace(0,2*pi,13)[:-1]],GOLD);p.dot(200,374,5.5,'#2f58a6');faust(p,322);save(p,'schwert',(120,0,280,394),200)
def axt():
    p=P(62);p.fur(rect(190,30,210,392),*LEDER,ang=pi/2,ln=24,smooth=False)
    for y in range(250,390,12):p.line([(189,y),(200,y+5),(211,y)],'#a87442',2)
    for s in(-1,1):
        q=[(200+s*8,52),(200+s*42,44),(200+s*88,14),(200+s*108,76),(200+s*92,146),(200+s*46,112),(200+s*8,106)];metall(p,q,('#6f7881','#cfd8df','#262b30'),(200+s*8,20,200+s*100,140))
        p.line([(200+s*88,16),(200+s*107,76),(200+s*92,144)],'#f3f8fb',5);p.line([(200+s*76,30),(200+s*92,76),(200+s*80,132)],'#4b545c',1.6)
    metall(p,rect(182,46,218,112),('#4a4f55','#8b949c','#1a1d20'),smooth=False)
    for y in(58,79,100):p.dot(200,y,4.4,'#d9b45a')
    faust(p,322);save(p,'axt',(86,0,314,394),285)
def schild():
    p=P(63);q=[(90,70),(200,50),(310,70),(314,190),(272,300),(200,356),(128,300),(86,190)];p.fur(q,'#3a1a1e','#8a3a3e','#140708',pi/2,20);spline(p.x,q);p.x.set_source_rgb(*col('#8a6a2c'));p.x.set_line_width(17);p.x.stroke();spline(p.x,q);p.x.set_source_rgb(*col('#e6c878'));p.x.set_line_width(4);p.x.stroke()
    p.line([(200,64),(200,200),(200,342)],'#d9b45a',9);p.line([(98,176),(200,168),(302,176)],'#d9b45a',9)
    metall(p,[(200+34*math.cos(a),172+34*math.sin(a)) for a in np.linspace(0,2*pi,17)[:-1]],STEEL);save(p,'schild',(70,36,330,372),300)
schwert();axt();schild()
