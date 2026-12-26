# Master robes of the schools that had none. A painted robe of another school lends the cut; cloth, metal, stones and emblem are new.
import numpy as np,cv2,cairocffi as cairo
from stuecke import ZOPF_W
KOPF_W=[(330,0),(650,0),(650,234),(551,234),(549,206),(470,206),(470,240),(410,250),(340,250)]
def stufe(x):return np.clip(x,0,1).astype(np.float32)
RUND=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
def weiter(m,n):return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1)))>0
def fuelle(q,m,tabu,weich=1.2):
    # paints cloth into a hole: the colours of the cloth around it, near ones first; metal (tabu) does not run into it
    gut=((q[...,3]>240)&~m&~weiter(tabu,2)).astype(np.float32);f=np.zeros(q.shape[:2]+(3,),np.float32);rest=np.ones(gut.shape,np.float32)
    for s in(5,12,28,70):
        a=cv2.GaussianBlur(q[...,:3]*gut[...,None],(0,0),s);b=cv2.GaussianBlur(gut,(0,0),s);w=stufe(b*6)*rest;f+=a/np.maximum(b,1e-4)[...,None]*w[...,None];rest-=w
    f/=np.maximum(1-rest,1e-3)[...,None];korn=cv2.GaussianBlur(np.random.default_rng(4).normal(0,1,gut.shape).astype(np.float32),(0,0),1.1)*.16;f*=(1+korn)[...,None];w=np.maximum(m,cv2.GaussianBlur(m.astype(np.float32),(0,0),weich))[...,None];q=q.copy();q[...,:3]=q[...,:3]*(1-w)+np.clip(f,0,255)*w;return q
def spiegelachse(q,frei,um,weite=3):
    # where the robe mirrors best onto itself
    g=q[...,:3].sum(-1);best=None
    for c in range(um-weite,um+weite+1):
        s=np.roll(g[:,::-1],c-1023,1);sf=np.roll(frei[:,::-1],c-1023,1);m=(frei&sf)[200:470,340:470];e=np.abs(g-s)[200:470,340:470][m].mean()
        if best is None or e<best[0]:best=(e,c)
    return best[1]
def schmiege(q,sp,frei,weite=26):
    # the mirrored half is never quite the same: its seams are pulled to where they run on beside the gap
    g=lambda a:cv2.GaussianBlur(np.uint8(np.clip((a[...,:3]*(a[...,3:]/255)).mean(-1)*1.6,0,255)),(0,0),1);s=g(sp);z=np.where(frei,g(q),s).astype(np.uint8);d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(1);f=d.calc(z,s,None);gut=(frei&(np.hypot(f[...,0],f[...,1])<weite)).astype(np.float32);f=cv2.medianBlur(f,5)
    n=np.zeros_like(f);rest=np.ones(gut.shape,np.float32)
    for w in(6,14,32,80):
        b=cv2.GaussianBlur(gut,(0,0),w);a=cv2.GaussianBlur(f*gut[...,None],(0,0),w);u=stufe(b*4)*rest;n+=a/np.maximum(b,1e-4)[...,None]*u[...,None];rest-=u
    y,x=np.mgrid[0:gut.shape[0],0:gut.shape[1]].astype(np.float32);return x+n[...,0],y+n[...,1]
def zieh(sp,m):v=np.dstack([sp[...,:3]*sp[...,3:]/255,sp[...,3:]]).astype(np.float32);v=np.clip(cv2.remap(v,*m,cv2.INTER_CUBIC),0,255);v[...,:3]=np.where(v[...,3:]>1,np.clip(v[...,:3]/np.maximum(v[...,3:],1)*255,0,255),0);return v
def hautton(q):r,g,b=rgb(q);return (r>88)&(r>g*1.22)&(g>b*1.02)&~((b<r*.40)&(g>r*.60))&(q[...,3]>60)
def zeichne(f):
    s=cairo.ImageSurface(cairo.FORMAT_A8,2048,3072);c=cairo.Context(s);c.scale(2,2);c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND);f(c);a=np.frombuffer(s.get_data(),np.uint8).reshape(3072,s.get_stride())[:,:2048];return cv2.resize(a,(1024,1536),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def praege(k,q,f,rampe,glut=None):
    # an emblem of raised metal thread: lit from the upper left, shadow on the cloth, a glow if it is magic
    m=zeichne(f)
    if glut is not None:
        g=stufe(cv2.GaussianBlur(m,(0,0),9)*1.3)[...,None]*.55;q=q.copy();q[...,:3]=255-(255-q[...,:3])*(1-g*np.float32(glut)/255)
    h=cv2.GaussianBlur(m,(0,0),1.6);gy,gx=np.gradient(h);l=stufe(.50-(-gx-gy)*-1.5);sch=stufe(cv2.GaussianBlur(np.roll(m,(3,2),(0,1)),(0,0),2)-m);q=q.copy();q[...,:3]*=(1-.6*sch)[...,None];rausch=cv2.GaussianBlur(np.random.default_rng(5).normal(0,1,m.shape).astype(np.float32),(0,0),1)*.10
    return k.misch(q,k.rampe(stufe(l+rausch),rampe),m)
def malen(k,c,licht=True):
    """The robe on the first heroine's body as one closed sheet: head, braid and hands of the pattern are gone, colours and emblem are new."""
    q=np.float32(k.lade(c['schnitt']));H,B=q.shape[:2];yy,xx=np.mgrid[0:H,0:B].astype(np.float32);base=np.float32(k.lade('char_basis_w'));ba=base[...,3]
    # --- cut: head, braid and hands of the pattern go, cloth is painted where they were
    linie=np.interp(np.arange(B),*zip(*c['kapuze']));q[...,3]*=np.where(yy<262,stufe(yy-cv2.GaussianBlur(np.float32(linie)[None],(0,0),4)+.5),1);haar=k.maske([KOPF_W,ZOPF_W],0)>.5
    tabu=c['metall'](q)>.3;hals=k.maske([[(470,196),(549,196),(551,234),(575,252),(560,262),(524,306),(500,306),(470,285),(461,262),(470,240)]],0)>.5;offen=k.maske([c['oeffnung']],0)>.5
    haare=weiter(haar&(ba>40)&~hals&~((xx>440)&(xx<556)&(yy<200)),4);r,g,b=rgb(q);strae=(k.maske([[(372,190),(470,190),(470,470),(372,470)],[(548,180),(612,180),(612,226),(566,226)]],0)>.5)&(r>95)&(r>g*1.7)&(g>b*1.15)&weiter(haar&(ba>40),26);haare|=weiter(strae,3);unter=yy>=linie[None]
    q[...,3]=np.where(unter&haare&(xx>c['kapuze'][0][0])&(xx<c['kapuze'][-1][0])&(yy<262),255,q[...,3]);kante=np.interp(xx[0],*zip(*c['kapuze']))[None];q[...,3]*=np.where((yy<262)&(xx>c['kapuze'][0][0])&(xx<c['kapuze'][-1][0]),stufe((yy-kante)*.6+.2),1);achse=c.get('achse2') if c.get('spiegel') and c.get('achse2') else spiegelachse(q,~haare&(q[...,3]>200),c['achse'],c.get('weite',3));sp=np.roll(q[:,::-1],achse-(B-1),1);sk=np.roll(haare[:,::-1],achse-(B-1),1)
    if c.get('spiegel'):zug_=schmiege(q,sp,(~weiter(haare,7))&(xx<achse/2)&(yy>240)&(yy<620)&~offen);sp=zieh(sp,zug_)
    zopf=haare&unter&~sk&(xx<462)&(yy>262);w=np.maximum(zopf,cv2.GaussianBlur(zopf.astype(np.float32),(0,0),2.2))[...,None];q=q*(1-w)+sp*w;q=fuelle(q,(haare&unter&~zopf)|(weiter(hals,3)&offen&unter),tabu)
    if c.get('spiegel'): # without a braid the left half must be whole: it is the mirrored right one, as far as the hood goes; the clasp in the middle stays
        ms=cv2.GaussianBlur(k.maske([c.get('spiegelfeld',[(348,0),(achse/2-38,0),(achse/2-38,300),(440,322),(400,300),(384,268),(348,258)])],0),(0,0),2.5);ms=ms[...,None];sp=zieh(np.roll(q[:,::-1],achse-(B-1),1),zug_);q=np.dstack([q[...,:3]*q[...,3:]/255,q[...,3:]]);sp=np.dstack([sp[...,:3]*sp[...,3:]/255,sp[...,3:]]);q=q*(1-ms)+sp*ms;q[...,:3]=np.where(q[...,3:]>1,q[...,:3]/np.maximum(q[...,3:],1)*255,0);c['achse_ist']=achse
    hand=np.zeros((H,B),bool)
    for l in(c['armL'],c['armR']):
        x,y=zip(*l);hand|=(yy>np.interp(np.arange(B),x,y)[None])&(yy<870)&(xx>x[0]-25)&(xx<x[-1]+20)
    # only what was skin of the old hand is painted anew; whether cloth or air lies there is told by the surroundings
    hand&=ba>20;r,g,b=rgb(q);haut=(r>88)&(r>g*1.22)&(g>b*1.02)&~((b<r*.40)&(g>r*.60));kern=cv2.morphologyEx(weiter(haut&weiter(hand,9),1).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))>0;loch=weiter(hand,2)|weiter(kern,2)
    for l in(c['armL'],c['armR']):x,y=zip(*l);loch&=~((yy<np.interp(np.arange(B),x,y)[None]+1)&(xx>x[0]-25)&(xx<x[-1]+20))
    a=np.zeros((H,B),np.float32);rest=np.ones((H,B),np.float32);gut=(~loch).astype(np.float32)
    for s in(3,8,20,45):v=cv2.GaussianBlur(q[...,3]*gut,(0,0),s);n=cv2.GaussianBlur(gut,(0,0),s);w=stufe(n*5)*rest;a+=v/np.maximum(n,1e-4)*w;rest-=w
    a=cv2.GaussianBlur(a/np.maximum(1-rest,1e-3),(0,0),2);q[...,3]=np.where(loch,stufe((a-112)/30)*255,q[...,3]);nah=cv2.GaussianBlur((weiter(hand,12)&~weiter(tabu,1)).astype(np.float32),(0,0),2);glatt=stufe((cv2.GaussianBlur(q[...,3],(0,0),3)-100)/55)*255;q[...,3]=q[...,3]*(1-nah)+glatt*nah;q=fuelle(q,loch,tabu)
    for p in c.get('linien',[]):m=k.maske([p],0)>.5;q=fuelle(q,weiter(m&(c['metall'](q)>.10),4)&m,c['metall'](q)>.10) # only the drawn lines go, folds and light stay
    for p in c.get('weg',[]):
        m=k.maske([p],0)>.5;q=fuelle(q,weiter(m&c['zeichen'](q),4)&m,c['metall'](q)>.12)
    if c.get('natur'):return q,base,hand # the painting keeps its own colours
    # --- new cloth, metal, stones
    l=k.hell(q);metall=cv2.GaussianBlur(c['metall'](q),(0,0),.5);stein=c['stein'](q)
    for p in c.get('steine',[]):stein=np.maximum(stein,k.maske([p],.8))
    stein=cv2.GaussianBlur(stein,(0,0),.6);eins=np.ones(l.shape,np.float32);o=k.misch(q,k.rampe(stufe(l*c.get('hell',1)),c['stoff']),eins)
    if c.get('zweit'):o=k.misch(o,k.rampe(l,c['zweit'][1]),cv2.GaussianBlur(c['zweit'][0](q),(0,0),1))
    for p,ra in c.get('bahnen',[]):o=k.misch(o,k.rampe(l,ra),k.maske([p],1.2))
    o=k.misch(o,k.rampe(l,c['metallfarbe']),metall);o=k.misch(o,k.rampe(l,c['steinfarbe']),stein)
    if c.get('schuhe'):o=k.misch(o,q[...,:3]*np.float32(c.get('schuhton',(1,1,1))),k.maske(c['schuhe'],1)*(1-metall if c.get('schuhton') is None else 1))
    for f,ra,gl in c.get('zeichnung',[]):o=praege(k,o,f,ra,gl)
    return k.randlicht(o,.55,koerper=base) if licht else o,base,hand
def robe_w(c):
    tief=c.get('armtief',686)
    def bau(k):
        o,base,hand=malen(k,c);ba=base[...,3];l=k.hell(o);eins=np.ones(l.shape,np.float32);H,B=l.shape;yy,xx=np.mgrid[0:H,0:B].astype(np.float32)
        # --- shoes are a little wider than the feet in them
        yf,xf=np.arange(1400,H),np.arange(B);mx,my=np.meshgrid(xf.astype(np.float32),yf.astype(np.float32))
        for x0,x1 in((280,470),(540,730)):
            f=np.where((ba[1478:1496,x0:x1]>128).any(0))[0]+x0;s=np.where((o[1486:1498,x0:x1,3]>128).any(0))[0]+x0;f0,f1,s0,s1=f.min()-8,f.max()+8,s.min(),s.max();ziel,cx=(f0+f1)/2,(s0+s1)/2;d=mx-ziel;w=np.exp(-(d/66)**6)*stufe((my-1412)/26);mx=mx+w*(cx+d*(s1-s0)/(f1-f0)-mx)
        u=o[1400:].copy();u[...,:3]*=u[...,3:]/255;u=cv2.remap(u,mx.astype(np.float32),my-1400,cv2.INTER_CUBIC);u=np.clip(u,0,255);u[...,:3]=np.where(u[...,3:]>1,np.clip(u[...,:3]/np.maximum(u[...,3:],1)*255,0,255),0);o[1400:]=u
        # --- layers: everything behind the model, the front without neck and hands; a dark silk front closes the neck
        hinten=o.copy();hinten[...,:3]*=(1-.35*k.maske([[(380,180),(640,180),(640,262),(380,262)]],8))[...,None]
        vorn=o.copy();vorn[...,3]*=1-k.maske([c['oeffnung']],.7);hm=cv2.GaussianBlur(hand.astype(np.float32),(0,0),.9);vorn[...,3]*=1-hm
        a=k.maske([[(452,249),(480,263),(497,271),(513,274),(530,271),(552,260),(580,246),(580,330),(450,330)]],.6)*(ba>200);fa=.62+.16*np.sin((xx-513)*(.55-.002*(yy-260)))+.10*np.sin((xx-513)*.2+.5)-.35*stufe((np.abs(xx-513)-4)/46);la=np.dstack([k.rampe(stufe(fa*.42),c['einsatz']),a*255]).astype(np.float32)
        s=np.zeros(l.shape,np.uint8);cv2.polylines(s,[np.int32(np.float32([(452,251),(480,265),(497,273),(513,276),(530,273),(552,262),(580,248)])*16)],False,255,3,cv2.LINE_AA,4);la=k.misch(la,k.rampe(eins*.55,c['metallfarbe']),s/np.float32(255));la[...,:3]*=(1-.5*cv2.GaussianBlur(np.roll(vorn[...,3],3,0),(0,0),4)/255)[...,None]
        return hinten,k.ueber(la,vorn)
    koerper=[[(300,262),(396,250),(452,249),(480,263),(513,274),(552,260),(568,246),(600,250),(720,262),(790,tief-46),(774,tief),(704,tief),(720,1536),(300,1536),(316,tief),(232,tief),(215,tief-46)]]
    return dict(modell='char_basis_w',davor=[KOPF_W,ZOPF_W],verdeckt=koerper,bau=bau,c=c)
GOLD=[(0,(38,20,6)),(.16,(112,68,20)),(.38,(196,134,46)),(.62,(244,200,106)),(1,(255,246,210))]
MESSING=[(0,(26,18,10)),(.18,(98,68,34)),(.42,(178,134,74)),(.68,(232,200,142)),(1,(255,246,220))]
EISEN=[(0,(8,8,11)),(.18,(48,48,56)),(.42,(116,117,128)),(.68,(186,190,200)),(1,(246,248,252))]
BRONZE=[(0,(20,12,6)),(.18,(78,50,26)),(.42,(150,104,58)),(.70,(212,170,112)),(1,(250,232,196))]
def sonne(c):
    x,y,r=516,402,24
    for i in range(24):
        a=i*np.pi/12;l=(66,42,54,42)[i%4];w=.055 if i%2==0 else .035;c.move_to(x+np.cos(a-w*1.6)*(r+7),y+np.sin(a-w*1.6)*(r+7));c.line_to(x+np.cos(a)*l*(1 if abs(np.sin(a))>.3 or 1 else .8),y+np.sin(a)*l*.86);c.line_to(x+np.cos(a+w*1.6)*(r+7),y+np.sin(a+w*1.6)*(r+7));c.close_path();c.fill()
    c.set_line_width(4);c.arc(x,y,r,0,7);c.stroke();c.arc(x,y,r-8,0,7);c.fill()
def tropfen(c,innen=True):
    x,y=512,930
    def tr(x,y,s):c.move_to(x,y-s*1.75);c.curve_to(x+s*.25,y-s*.95,x+s,y-s*.35,x+s,y+s*.15);c.curve_to(x+s,y+s*.75,x+s*.55,y+s*1.1,x,y+s*1.1);c.curve_to(x-s*.55,y+s*1.1,x-s,y+s*.75,x-s,y+s*.15);c.curve_to(x-s,y-s*.35,x-s*.25,y-s*.95,x,y-s*1.75);c.close_path()
    if innen:
        tr(x,y,23);c.fill()
        for z,s in((660,6),(716,8),(780,10),(1032,9)):tr(x,z,s);c.fill()
        return
    c.set_line_width(4.2);tr(x,y+1,32);c.stroke()
    c.set_line_width(2.4);c.move_to(x,600);c.line_to(x,640);c.move_to(x,672);c.line_to(x,698);c.move_to(x,730);c.line_to(x,758);c.move_to(x,796);c.line_to(x,868);c.move_to(x,970);c.line_to(x,1012);c.stroke()
    for v in(-1,1): # thorned vines
        c.set_line_width(3);c.move_to(x,820);c.curve_to(x+v*46,850,x+v*52,905,x+v*44,950);c.curve_to(x+v*36,992,x+v*14,1000,x+v*4,1016);c.stroke();c.move_to(x,640);c.curve_to(x+v*30,670,x+v*32,720,x+v*8,752);c.stroke()
        for px,py,dx,dy in((40,866,9,-9),(48,905,11,-3),(44,948,10,6),(28,984,8,9),(24,672,8,-7),(29,712,9,3)):c.move_to(x+v*(px-3),py-5);c.line_to(x+v*(px+dx),py+dy);c.line_to(x+v*(px-3),py+5);c.close_path();c.fill()
def baum(c):
    x,y=519,1040
    c.set_line_width(3.6);c.arc(x,y,56,0,7);c.stroke();c.move_to(x-7,y+22);c.curve_to(x-3,y+2,x-5,y-10,x-3,y-24);c.line_to(x+3,y-24);c.curve_to(x+5,y-10,x+3,y+2,x+7,y+22);c.close_path();c.fill()
    def ast(x,y,w,l,t):
        a,b=x+np.cos(w)*l,y+np.sin(w)*l;c.set_line_width(max(1.3,t));c.move_to(x,y);c.curve_to(x+np.cos(w-.25)*l*.4,y+np.sin(w-.25)*l*.4,a-np.cos(w+.3)*l*.3,b-np.sin(w+.3)*l*.3,a,b);c.stroke()
        if l>7:
            for d in(-.52,.10,.55):ast(a,b,w+d,l*.66,t*.66)
        else:c.save();c.translate(a,b);c.rotate(w);c.scale(4.4,2.1);c.arc(.4,0,1,0,7);c.restore();c.fill()
    for w in(-2.62,-2.1,-1.57,-1.04,-.52):ast(x,y-18+abs(w+1.57)*6,w,15.5,3.2)
    def wurzel(v,s,t):c.set_line_width(t);c.move_to(x+v*3,y+17);c.curve_to(x+v*10*s,y+30,x+v*20*s,y+27,x+v*27*s,y+42/max(s,.8));c.stroke()
    for v in(-1,1):
        for s,t in((1.25,3),(.75,2.6),(.3,2.4)):wurzel(v,s,t)
def uhr(c):
    x,y=520,978;c.set_line_width(4.6);c.arc(x,y,55,0,7);c.stroke();c.set_line_width(1.8);c.arc(x,y,47,0,7);c.stroke();c.arc(x,y,31,0,7);c.stroke()
    for i in range(24): # gear teeth
        a=i*np.pi/12;c.save();c.translate(x,y);c.rotate(a);c.rectangle(55,-3.2,7,6.4);c.restore();c.fill()
    for i in range(12):
        a=i*np.pi/6;c.set_line_width(4 if i%3==0 else 2.2);c.move_to(x+np.cos(a)*34,y+np.sin(a)*34);c.line_to(x+np.cos(a)*44,y+np.sin(a)*44);c.stroke()
    for a,l,w in((-1.05,40,3.4),(-2.45,27,4.6)):c.move_to(x-np.cos(a)*9+np.sin(a)*w,y-np.sin(a)*9-np.cos(a)*w);c.line_to(x+np.cos(a)*l,y+np.sin(a)*l);c.line_to(x-np.cos(a)*9-np.sin(a)*w,y-np.sin(a)*9+np.cos(a)*w);c.close_path();c.fill()
    c.arc(x,y,6,0,7);c.fill()
def rgb(q):return q[...,0],q[...,1],q[...,2]
def gold_auf_dunkel(q):r,g,b=rgb(q);return stufe((g-b+2)/20)*stufe((r-40)/40)
def metall_silber(q):r,g,b=rgb(q);return stufe((r-g+3)/10)*stufe((r-44)/22)
def metall_grau(q):r,g,b=rgb(q);return stufe((r-b+4)/16)*stufe((r-26)/20)
def metall_rose(q):r,g,b=rgb(q);return stufe((g/np.maximum(np.maximum(r,b),1)-.46)/.12)*stufe((r-b+28)/30)*stufe((r-64)/30)
def metall_bein(q):r,g,b=rgb(q);return stufe((r-b-13)/18)*stufe((r-g+5)/9)*stufe((r-52)/36)
def metall_glut(q):r,g,b=rgb(q);return stufe((g/np.maximum(r,1)-.33)/.10)*stufe((r-b-46)/40)*stufe((r-84)/40)
def rot(q):r,g,b=rgb(q);return stufe((r-g-20)/26)*stufe((.40-g/np.maximum(r,1))/.08)
AUGE=[(452,355),(505,352),(512,372),(522,372),(530,352),(582,355),(582,442),(524,442),(517,436),(510,442),(452,442)]
STERNE=[(486,588),(550,588),(556,800),(563,1130),(517,1152),(473,1130),(480,800)]
RANKE=[(490,560),(536,560),(549,700),(562,860),(574,1000),(578,1062),(560,1086),(549,1096),(527,1081),(502,1096),(478,1086),(450,1062),(455,1000),(466,860),(481,700)]
RANKE_ILLU=[(490,560),(536,560),(549,700),(560,860),(572,1000),(574,1040),(552,1052),(530,1072),(518,1064),(506,1072),(484,1052),(462,1040),(462,1000),(470,860),(482,700)]
WIRBEL=[(469,962),(508,940),(526,940),(568,985),(577,1106),(560,1118),(519,1140),(478,1118),(460,1100)]
SCHILD=[(470,905),(520,884),(572,905),(572,1010),(520,1066),(470,1010)]
def zug(c,p,w):
    c.set_line_width(w);c.move_to(*p[0])
    for a in p[1:]:c.line_to(*a)
    c.stroke()
RUNEN=[[((0,-1),(0,1)),((0,-.85),(.55,-.35),(0,.1)),((0,.1),(-.55,.6))],[((-.45,-1),(-.45,1)),((.45,-1),(.45,1)),((-.45,-.4),(.45,.35))],[((0,-1),(0,1)),((-.55,-.45),(0,-1),(.55,-.45)),((-.4,.35),(.4,.65))],[((0,-1),(.6,0),(0,1),(-.6,0),(0,-1)),((-.35,.42),(-.7,1)),((.35,.42),(.7,1))],[((-.4,1),(-.4,-1),(.45,-.35),(-.4,.2)),((-.1,.35),(.5,1))]]
def rune(c,n,x,y,s,w):
    for p in RUNEN[n]:zug(c,[(x+a*s,y+b*s) for a,b in p],w)
def runen_zeichen(c):
    for n,y in((1,680),(2,790),(3,900),(4,1010)):rune(c,n,517,y,25,5)
    rune(c,0,516,402,19,4.6)
def runen_rahmen(c):
    p=[(516,350),(549,372),(556,415),(541,448),(516,456),(491,448),(476,415),(483,372)];zug(c,p+p[:2],4);p=[(516+(x-516)*.80,404+(y-404)*.80) for x,y in p];zug(c,p+p[:2],1.6)
    for y in(735,845,955,1065):c.move_to(517,y-8);c.line_to(523,y);c.line_to(517,y+8);c.line_to(511,y);c.close_path();c.fill();zug(c,[(492,y),(506,y)],2.2);zug(c,[(528,y),(542,y)],2.2)
def hexrahmen(c):
    x,y=520,978;h=lambda r,d=0:[(x+np.cos(a+d)*r,y+np.sin(a+d)*r) for a in np.arange(7)*np.pi/3+np.pi/6];zug(c,h(54),4.6);zug(c,h(45),1.8)
    for i in range(6):
        a=i*np.pi/3+np.pi/6;c.arc(x+np.cos(a)*54,y+np.sin(a)*54,6,0,7);c.fill();a+=np.pi/6;p=lambda r,s:(x+np.cos(a)*r-np.sin(a)*s,y+np.sin(a)*r+np.cos(a)*s);zug(c,[p(39,-9),p(33,-9),p(29,-4)],2);zug(c,[p(39,9),p(33,9),p(29,4)],2)
def blitz(c):
    x,y=520,978;p=[(6,-33),(-15,5),(-2,5),(-8,33),(16,-8),(3,-8),(12,-33)];c.move_to(x+p[0][0],y+p[0][1])
    for a,b in p[1:]:c.line_to(x+a,y+b)
    c.close_path();c.fill()
def finsternis(c):
    x,y=516,690;c.save();c.rectangle(0,0,1024,1536);c.new_sub_path();c.arc(x+7,y-5,21,0,7);c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD);c.clip();c.new_path();c.arc(x,y,27,0,7);c.fill();c.restore()
    for i in range(12):
        a=i*np.pi/6;l=46 if i%3==0 else 38;c.move_to(x+np.cos(a-.09)*31,y+np.sin(a-.09)*31);c.line_to(x+np.cos(a)*l*(.86 if i%6==0 else 1),y+np.sin(a)*l);c.line_to(x+np.cos(a+.09)*31,y+np.sin(a+.09)*31);c.close_path();c.fill()
def puppe(c):
    x,y=522,950;c.arc(x,y-42,19,0,7);c.fill();c.set_line_width(17);c.move_to(x,y-20);c.line_to(x,y+22);c.stroke();c.set_line_width(24);c.move_to(x,y-8);c.line_to(x,y+16);c.stroke();c.set_line_width(12)
    for v in(-1,1):c.move_to(x+v*6,y-12);c.line_to(x+v*31,y+3);c.stroke();c.move_to(x+v*7,y+22);c.line_to(x+v*14,y+54);c.stroke()
    c.set_operator(cairo.OPERATOR_CLEAR)
    for v in(-1,1):zug(c,[(x+v*8-4,y-49),(x+v*8+4,y-41)],2.2);zug(c,[(x+v*8+4,y-49),(x+v*8-4,y-41)],2.2)
    zug(c,[(x-9,y-33),(x+9,y-33)],1.8)
    for i in(-6,0,6):zug(c,[(x+i,y-36),(x+i,y-30)],1.6)
    for i in(4,12,20):zug(c,[(x-4,y+i),(x+4,y+i)],1.8)
    zug(c,[(x,y+1),(x,y+24)],1.6);c.set_operator(cairo.OPERATOR_OVER)
def nadeln(c):
    x,y=522,950
    for a,b,d,e in((-38,-40,-8,-8),(38,-34,8,-4),(34,34,6,14)):zug(c,[(x+a,y+b),(x+d,y+e)],2.6);c.arc(x+a,y+b,5,0,7);c.fill()
    c.move_to(x,y+3);c.curve_to(x-14,y-8,x-7,y-17,x,y-9);c.curve_to(x+7,y-17,x+14,y-8,x,y+3);c.fill()
def federkreis(c):
    x,y,R=519,1010,40;c.set_line_width(5);c.arc(x,y,R,0,7);c.stroke();p=[[(x+np.cos(a+i*np.pi/8*z)*r,y+np.sin(a+i*np.pi/8*z)*r) for a in np.arange(9)*np.pi/4] for i,(r,z) in enumerate(((R,0),(28,1),(17,2),(9,3)))]
    for n in range(3):
        for i in range(8):zug(c,[p[n][i],p[n+1][i],p[n][(i+1)%8]],1.6)
    for a,l in((-27,34),(0,50),(27,34)):
        u=x+a;v=y+np.sqrt(R*R-a*a);zug(c,[(u,v),(u,v+12)],2);c.arc(u,v+12,3.4,0,7);c.fill();c.save();c.translate(u,v+14);c.rotate(-a*.006);c.move_to(0,0);c.curve_to(10,l*.25,9,l*.7,0,l);c.curve_to(-9,l*.7,-10,l*.25,0,0);c.fill();c.set_operator(cairo.OPERATOR_CLEAR);zug(c,[(0,5),(0,l-6)],1.4)
        for h in(.45,.65):zug(c,[(0,l*h),(7,l*h-6)],1.2);zug(c,[(0,l*h+4),(-7,l*h-2)],1.2)
        c.restore()
def lid(c,x,y,b,h,w):c.set_line_width(w);c.move_to(x-b,y);c.curve_to(x-b*.4,y-h*1.3,x+b*.4,y-h*1.3,x+b,y);c.curve_to(x+b*.4,y+h*1.3,x-b*.4,y+h*1.3,x-b,y);c.close_path();c.stroke()
def augen(c): # one opens wider than the one above
    for x,y,b in((517,690,18),(517,795,23),(517,910,28),(517,1040,34)):
        lid(c,x,y,b,b*.55,3.4)
        for a in np.linspace(-2.5,-.64,5):zug(c,[(x+np.cos(a)*b*.86,y+np.sin(a)*b*.70),(x+np.cos(a)*b*1.22,y+np.sin(a)*b*1.08)],1.9)
def pupillen(c):
    for x,y,b in((516,399,15),(517,690,7),(517,795,9),(517,910,11),(517,1040,13.5)):c.save();c.translate(x,y);c.scale(1,1);c.arc(0,0,b,0,7);c.restore();c.fill();c.set_operator(cairo.OPERATOR_CLEAR);c.save();c.translate(x,y);c.scale(b*.24,b*.86);c.arc(0,0,1,0,7);c.restore();c.fill();c.set_operator(cairo.OPERATOR_OVER)
def hand_zeichen(c):
    x,y=516,905;c.set_line_width(20);c.move_to(x-7,y+8);c.line_to(x+7,y+8);c.stroke();c.set_line_width(24);c.move_to(x,y+4);c.line_to(x,y+18);c.stroke()
    for a,b,l,w in((-12,-2,24,7.2),(-4,-6,31,7.4),(5,-6,29,7.2),(13,-1,21,6.6)):zug(c,[(x+a,y+b),(x+a*1.32,y+b-l)],w)
    zug(c,[(x+12,y+16),(x+27,y-2)],7.4)
def kraftringe(c):
    x,y=516,903
    for r,w in((47,3.6),(39,1.6)):
        for i in range(3):a=i*2*np.pi/3-1.35;c.set_line_width(w);c.arc(x,y,r,a,a+1.72);c.stroke()
    for z,d in((700,-1),(745,-1),(790,-1)):
        zug(c,[(x-16,z+12),(x,z),(x+16,z+12)],3.6)
    for z in(990,1022):zug(c,[(x-14,z-10),(x,z),(x+14,z-10)],3.2)
def falter(c):
    x,y=512,900
    for v in(-1,1):
        c.move_to(x+v*3,y-8);c.curve_to(x+v*12,y-46,x+v*44,y-56,x+v*46,y-34);c.curve_to(x+v*47,y-14,x+v*28,y+2,x+v*3,y+2);c.close_path();c.fill();c.move_to(x+v*3,y+4);c.curve_to(x+v*26,y+2,x+v*38,y+14,x+v*31,y+30);c.curve_to(x+v*25,y+42,x+v*20,y+56,x+v*17,y+58);c.curve_to(x+v*14,y+44,x+v*6,y+30,x+v*3,y+14);c.close_path();c.fill();c.set_line_width(2);c.move_to(x+v*1,y-16);c.curve_to(x+v*4,y-34,x+v*12,y-40,x+v*17,y-46);c.stroke()
    c.set_operator(cairo.OPERATOR_CLEAR)
    for v in(-1,1):
        c.arc(x+v*32,y-33,6.5,0,7);c.fill();c.arc(x+v*21,y+20,5,0,7);c.fill();zug(c,[(x+v*5,y-4),(x+v*24,y-28)],1.7);zug(c,[(x+v*6,y-2),(x+v*32,y-16)],1.7);zug(c,[(x+v*6,y+8),(x+v*16,y+44)],1.7);zug(c,[(x+v*1.5,y-10),(x+v*1.5,y+20)],1.4)
    c.set_operator(cairo.OPERATOR_OVER);c.set_line_width(6);c.move_to(x,y-14);c.line_to(x,y+22);c.stroke()
def stadien(c): # egg, caterpillar, chrysalis lead to the butterfly
    x=512;c.arc(x,655,7,0,7);c.fill()
    for i in range(6):c.arc(x+np.sin(i*1.2)*8,700+i*9,6.4,0,7);c.fill()
    c.save();c.translate(x,802);c.scale(10,21);c.arc(0,0,1,0,7);c.restore();c.fill();c.set_operator(cairo.OPERATOR_CLEAR)
    for i in(-9,-2,5,12):zug(c,[(x-10,802+i-2),(x,802+i+3),(x+10,802+i-2)],1.6)
    c.set_operator(cairo.OPERATOR_OVER);zug(c,[(x,668),(x,688)],2);zug(c,[(x,762),(x,780)],2);zug(c,[(x,825),(x,842)],2)
def glut(q):r,g,b=rgb(q);return stufe((g-r-3)/18)*stufe((g-b-26)/36)
def leucht_lila(q):r,g,b=rgb(q);return stufe(((r+b)/2-g-84)/40)*stufe((np.maximum(r,b)-176)/40)
KUPFER=[(0,(24,10,5)),(.18,(98,46,22)),(.42,(178,98,54)),(.68,(236,170,116)),(1,(255,238,214))]
SILBER=[(0,(12,16,22)),(.18,(66,76,90)),(.42,(138,150,166)),(.68,(206,216,228)),(1,(252,254,255))]
BEIN=[(0,(24,18,12)),(.18,(92,76,56)),(.42,(170,150,118)),(.68,(228,212,180)),(1,(255,250,234))]
DUNKELKUPFER=[(0,(18,7,4)),(.3,(78,32,16)),(.55,(138,68,36)),(.8,(206,130,84)),(1,(250,214,176))]
PATINA=[(0,(10,12,10)),(.18,(54,62,50)),(.42,(124,134,108)),(.68,(196,200,164)),(1,(248,250,226))]
NACHTGLUT=[(0,(12,6,18)),(.18,(58,32,88)),(.40,(124,78,184)),(.64,(196,150,250)),(1,(252,242,255))]
ERK=dict(schnitt='char_robe_erk_m_w',achse=1048,kapuze=[(375,231),(378,224),(395,212),(420,206),(470,200),(560,200),(592,203),(612,210),(628,221)],
  oeffnung=[(0,0),(1024,0),(1024,190),(632,190),(624,218),(605,226),(580,236),(555,252),(537,270),(526,290),(518,284),(508,294),(497,270),(478,249),(462,240),(430,240),(400,234),(378,226),(370,190),(0,190)],
  armL=[(222,716),(230,697),(245,691),(262,695),(278,706),(292,728)],armR=[(710,735),(722,712),(738,700),(752,695),(766,695),(774,703),(780,715)])
VERZ=dict(schnitt='char_robe_verz_m_w',achse=1014,kapuze=[(366,222),(372,212),(385,204),(410,196),(430,192),(560,190),(600,194),(625,204),(642,216)],
  oeffnung=[(0,0),(1024,0),(1024,185),(560,185),(553,205),(549,235),(566,256),(552,285),(535,305),(524,306),(512,292),(500,306),(486,300),(470,280),(461,262),(440,250),(425,215),(425,185),(0,185)],
  armL=[(215,712),(228,692),(245,684),(262,683),(278,690),(290,708)],armR=[(706,730),(714,708),(725,694),(742,686),(758,688),(772,698),(788,718)])
BESCHW=dict(schnitt='char_robe_beschw_m_w',achse=1021,kapuze=[(383,215),(391,202),(410,193),(430,189),(560,183),(590,185),(615,194),(631,209)],
  oeffnung=[(0,0),(1024,0),(1024,185),(640,185),(632,212),(622,226),(600,237),(572,250),(560,262),(545,280),(532,300),(522,302),(513,288),(503,300),(492,306),(478,288),(462,262),(440,262),(400,240),(385,222),(383,185),(0,185)],
  armL=[(224,712),(238,700),(255,697),(272,698),(288,708),(300,722)],armR=[(704,725),(720,708),(738,699),(755,698),(770,704),(785,716)])
BANN=dict(schnitt='char_robe_bann_m_w',achse=1028,kapuze=[(354,210),(362,202),(375,195),(400,189),(430,185),(560,181),(590,183),(625,193),(649,209)],
  oeffnung=[(545,150),(549,222),(541,243),(531,262),(522,288),(515,290),(508,288),(499,266),(486,247),(468,231),(440,215),(440,150)],
  armL=[(228,700),(240,703),(256,700),(275,700),(292,706)],armR=[(714,704),(730,700),(745,700),(760,702),(772,704)])
ILLU=dict(schnitt='char_robe_illu_m_w',achse=1022,kapuze=[(368,222),(373,209),(392,203),(420,199),(560,196),(590,198),(620,204),(643,216)],
  oeffnung=[(0,0),(1024,0),(1024,185),(560,185),(553,205),(552,235),(566,256),(548,274),(528,294),(520,297),(512,284),(503,297),(488,285),(470,262),(461,255),(440,250),(425,215),(425,185),(0,185)],
  armL=[(218,712),(232,696),(248,688),(265,688),(282,697),(295,714)],armR=[(706,722),(718,706),(732,695),(748,687),(762,687),(778,697),(788,712)])
NEKRO=dict(schnitt='char_robe_nekro_m_w',achse=1043,kapuze=[(383,228),(385,213),(395,205),(420,200),(470,196),(560,196),(590,199),(612,206),(625,216)],
  oeffnung=[(0,0),(1024,0),(1024,185),(560,185),(552,205),(551,232),(565,254),(546,275),(531,293),(521,287),(511,295),(494,280),(476,262),(461,256),(440,250),(425,215),(425,185),(0,185)],
  armL=[(216,716),(232,699),(246,693),(262,694),(280,703),(294,720)],armR=[(712,722),(724,708),(738,697),(754,693),(768,697),(782,710),(790,722)])
HERVOR=dict(schnitt='char_robe_hervor_m_w',achse=1026,armtief=662,kapuze=[(345,213),(356,202),(375,191),(400,182),(430,175),(560,171),(590,175),(620,185),(645,199),(659,213)],
  oeffnung=[(545,150),(549,228),(540,246),(528,264),(519,282),(513,290),(506,282),(494,262),(481,247),(466,235),(440,215),(440,150)],
  armL=[(226,694),(240,676),(254,667),(270,664),(288,669),(300,680)],armR=[(706,690),(718,677),(732,668),(748,663),(764,667),(780,682)])
SCHUHE=[[(296,1440),(414,1440),(414,1536),(296,1536)],[(560,1440),(700,1440),(700,1536),(560,1536)]]
SCHWARZ=[(0,(3,3,4)),(.10,(12,11,13)),(.22,(32,29,33)),(.42,(70,64,70)),(1,(210,204,212))]
BAHN_VERZ=[(484,545),(542,545),(556,700),(570,860),(588,1072),(552,1110),(527,1086),(502,1110),(442,1072),(460,860),(474,700)]
SCHULTER_VERZ=[[(262,240),(300,270),(395,275),(404,310),(398,342),(372,368),(336,386),(290,403),(262,428),(256,360)],[(740,240),(700,270),(622,275),(610,310),(618,345),(650,374),(690,395),(728,414),(744,428),(748,350)],[(402,500),(602,500),(608,536),(400,536)]]
STEINE_VERZ=[[(512,488),(530,522),(512,558),(494,522)],[(614,304),(628,325),(614,346),(600,325)],[(400,304),(414,325),(400,346),(386,325)],[(512,314),(539,350),(512,394),(487,350)],[(526,1108),(546,1138),(526,1176),(506,1138)]]
STEINE_BESCHW=[[(513,306),(531,326),(514,350),(496,326)],[(456,322),(466,336),(457,349),(447,336)],[(565,322),(575,336),(566,350),(556,336)],[(604,306),(618,322),(606,340),(594,322)],[(520,1183),(531,1207),(520,1240),(509,1207)],[(514,495),(532,525),(514,555),(497,525)]]
STEINE_ERK=[[(602,297),(614,315),(602,335),(590,315)],[(447,300),(459,317),(448,336),(436,317)],[(518,507),(533,526),(519,548),(503,526)]]
ROBEN={
 'char_robe_licht_m_w':robe_w(dict(**ERK,steine=STEINE_ERK,
  weg=[[(452,355),(505,352),(512,372),(522,372),(530,352),(582,355),(582,442),(524,442),(517,436),(510,442),(452,442)]],zeichen=lambda q:gold_auf_dunkel(q)>.25,metall=gold_auf_dunkel,stein=lambda q:stufe((rgb(q)[2]-rgb(q)[0]-55)/25)*stufe((rgb(q)[2]-130)/40),
  stoff=[(0,(58,42,32)),(.045,(136,112,88)),(.09,(192,171,142)),(.15,(228,214,188)),(.25,(245,237,218)),(.5,(253,249,238)),(1,(255,253,248))],metallfarbe=GOLD,steinfarbe=[(0,(90,40,4)),(.3,(214,130,24)),(.6,(255,206,92)),(1,(255,252,226))],einsatz=[(0,(90,72,54)),(.2,(206,190,160)),(.45,(248,240,222)),(1,(255,255,250))],zeichnung=[(sonne,GOLD,(255,196,90))])),
 'char_robe_blut_m_w':robe_w(dict(**VERZ,
  weg=[[(490,560),(536,560),(549,700),(562,860),(574,1000),(578,1062),(560,1086),(549,1096),(527,1081),(502,1096),(478,1086),(450,1062),(455,1000),(466,860),(481,700)]],zeichen=lambda q:gold_auf_dunkel(q)>.12,metall=gold_auf_dunkel,stein=lambda q:stufe((rgb(q)[0]-rgb(q)[1]-120)/40)*stufe((rgb(q)[2]-150)/40),
  steine=STEINE_VERZ,
  stoff=[(0,(3,2,3)),(.07,(11,4,6)),(.14,(34,5,9)),(.24,(74,8,14)),(.42,(128,18,24)),(1,(236,130,116))],bahnen=[(BAHN_VERZ,SCHWARZ),([(450,258),(474,262),(490,334),(458,334)],SCHWARZ)]+[(p,SCHWARZ) for p in SCHULTER_VERZ],metallfarbe=EISEN,steinfarbe=[(0,(40,0,4)),(.25,(168,4,18)),(.5,(246,40,44)),(1,(255,226,216))],einsatz=[(0,(6,4,6)),(.2,(44,34,38)),(.45,(110,96,100)),(1,(220,210,210))],
  schuhe=SCHUHE,schuhton=(.55,.42,.45),zeichnung=[(lambda c:tropfen(c,False),EISEN,None),(tropfen,[(0,(70,0,6)),(.35,(178,10,20)),(.6,(240,44,44)),(1,(255,196,180))],(255,30,24))])),
 'char_robe_druide_m_w':robe_w(dict(**BESCHW,steine=STEINE_BESCHW,
  weg=[[(469,962),(508,940),(526,940),(568,985),(577,1106),(560,1118),(519,1140),(478,1118),(460,1100)]],zeichen=lambda q:(stufe((rgb(q)[0]-rgb(q)[1]+4)/10)>.2)|(q[...,1]>105),metall=lambda q:stufe((rgb(q)[0]-rgb(q)[1]+3)/10)*stufe((rgb(q)[0]-44)/22),stein=lambda q:stufe((rgb(q)[1]-rgb(q)[0]-95)/40)*stufe((rgb(q)[1]-165)/40),
  stoff=[(0,(4,8,4)),(.07,(12,28,13)),(.15,(26,58,26)),(.27,(54,98,42)),(.45,(110,152,72)),(1,(232,244,190))],metallfarbe=BRONZE,steinfarbe=[(0,(60,50,4)),(.35,(150,170,30)),(.6,(226,232,96)),(1,(255,255,226))],einsatz=[(0,(26,18,10)),(.2,(92,72,46)),(.45,(178,154,112)),(1,(244,232,204))],zeichnung=[(baum,BRONZE,(170,190,60))])),
 'char_robe_chrono_m_w':robe_w(dict(**BANN,
  weg=[[(470,905),(520,884),(572,905),(572,1010),(520,1066),(470,1010)]],zeichen=lambda q:(stufe((rgb(q)[0]-rgb(q)[2]+6)/16)>.15)|(rgb(q)[2]>120),metall=lambda q:stufe((rgb(q)[0]-rgb(q)[2]+4)/16)*stufe((rgb(q)[0]-26)/20),stein=lambda q:stufe((rgb(q)[2]-rgb(q)[0]-38)/26)*stufe((rgb(q)[2]-128)/40),
  stoff=[(0,(9,5,8)),(.08,(34,18,26)),(.17,(70,38,46)),(.28,(112,66,66)),(.45,(170,116,102)),(1,(250,224,200))],metallfarbe=MESSING,steinfarbe=[(0,(2,50,54)),(.35,(18,150,152)),(.62,(96,232,222)),(1,(236,255,252))],einsatz=[(0,(16,10,14)),(.2,(74,54,58)),(.45,(168,146,138)),(1,(240,228,214))],
  schuhe=SCHUHE,zeichnung=[(uhr,MESSING,(60,190,190))])),
 'char_robe_runen_m_w':robe_w(dict(**ERK,steine=STEINE_ERK,weg=[AUGE,STERNE],zeichen=lambda q:gold_auf_dunkel(q)>.2,metall=gold_auf_dunkel,stein=lambda q:stufe((rgb(q)[2]-rgb(q)[0]-55)/25)*stufe((rgb(q)[2]-130)/40),
  stoff=[(0,(7,9,12)),(.05,(26,31,38)),(.11,(56,64,75)),(.20,(94,105,118)),(.38,(146,158,170)),(1,(234,240,245))],metallfarbe=KUPFER,steinfarbe=[(0,(80,26,2)),(.3,(224,104,14)),(.6,(255,188,70)),(1,(255,248,214))],einsatz=[(0,(14,14,16)),(.2,(64,62,64)),(.45,(146,142,140)),(1,(236,232,226))],zeichnung=[(runen_rahmen,KUPFER,None),(runen_zeichen,[(0,(196,72,8)),(.4,(255,150,40)),(.7,(255,214,120)),(1,(255,250,220))],(255,120,20))])),
 'char_robe_hex_m_w':robe_w(dict(**BANN,weg=[SCHILD],zeichen=lambda q:(metall_grau(q)>.15)|(rgb(q)[2]>120),metall=metall_grau,stein=lambda q:stufe((rgb(q)[2]-rgb(q)[0]-38)/26)*stufe((rgb(q)[2]-128)/40),
  stoff=[(0,(3,7,14)),(.08,(10,24,44)),(.17,(22,48,82)),(.28,(42,82,126)),(.45,(94,142,186)),(1,(220,240,255))],metallfarbe=GOLD,steinfarbe=[(0,(0,54,90)),(.35,(10,152,220)),(.62,(110,230,255)),(1,(240,255,255))],einsatz=[(0,(20,22,28)),(.2,(92,98,110)),(.45,(186,192,204)),(1,(250,252,255))],
  schuhe=SCHUHE,zeichnung=[(hexrahmen,GOLD,None),(blitz,[(0,(20,150,220)),(.45,(110,226,255)),(1,(245,255,255))],(40,180,255))])),
 'char_robe_dunkel_m_w':robe_w(dict(**HERVOR,metall=metall_glut,stein=lambda q:np.zeros(q.shape[:2],np.float32),zweit=(rot,[(0,(8,3,12)),(.08,(28,10,42)),(.18,(66,26,98)),(.32,(112,56,156)),(1,(220,180,250))]),
  stoff=[(0,(4,3,6)),(.12,(17,15,22)),(.24,(42,38,52)),(.42,(82,76,98)),(1,(214,208,230))],metallfarbe=NACHTGLUT,steinfarbe=NACHTGLUT,einsatz=[(0,(6,4,10)),(.2,(40,32,54)),(.45,(104,90,130)),(1,(220,210,240))],zeichnung=[(finsternis,NACHTGLUT,(130,60,255))])),
 'char_robe_voodoo_m_w':robe_w(dict(**NEKRO,weg=[[(484,790),(560,790),(570,1000),(576,1090),(552,1120),(526,1132),(502,1120),(474,1090),(480,900)]],zeichen=lambda q:np.ones(q.shape[:2],bool),metall=metall_bein,stein=glut,
  stoff=[(0,(8,3,10)),(.09,(30,13,34)),(.18,(62,28,64)),(.30,(100,54,98)),(.48,(152,98,144)),(1,(238,208,232))],metallfarbe=BEIN,steinfarbe=[(0,(40,10,2)),(.2,(140,48,6)),(.45,(244,132,24)),(.7,(255,206,96)),(1,(255,250,220))],einsatz=[(0,(18,12,8)),(.2,(76,56,40)),(.45,(160,130,98)),(1,(240,224,196))],zeichnung=[(puppe,BEIN,(230,110,30)),(nadeln,[(0,(170,20,30)),(.45,(236,60,50)),(1,(255,214,190))],None)])),
 'char_robe_scham_m_w':robe_w(dict(**BESCHW,steine=STEINE_BESCHW,weg=[WIRBEL],zeichen=lambda q:(stufe((rgb(q)[0]-rgb(q)[1]+4)/10)>.2)|(q[...,1]>105),metall=metall_silber,stein=lambda q:stufe((rgb(q)[1]-rgb(q)[0]-95)/40)*stufe((rgb(q)[1]-150)/40),
  stoff=[(0,(14,8,4)),(.07,(44,26,14)),(.15,(94,58,31)),(.27,(148,100,57)),(.45,(200,156,102)),(1,(250,232,200))],metallfarbe=BEIN,steinfarbe=[(0,(2,60,70)),(.35,(20,150,160)),(.6,(110,226,220)),(1,(240,255,252))],einsatz=[(0,(28,18,12)),(.2,(112,72,48)),(.45,(196,150,108)),(1,(250,230,204))],zeichnung=[(federkreis,[(0,(60,48,34)),(.3,(170,148,114)),(.55,(236,222,192)),(1,(255,252,238))],None)])),
 'char_robe_eldritch_m_w':robe_w(dict(**ERK,steine=STEINE_ERK,weg=[STERNE],zeichen=lambda q:gold_auf_dunkel(q)>.2,metall=gold_auf_dunkel,stein=lambda q:stufe((rgb(q)[2]-rgb(q)[0]-55)/25)*stufe((rgb(q)[2]-130)/40),
  stoff=[(0,(2,4,8)),(.05,(6,13,22)),(.11,(13,29,42)),(.20,(27,54,70)),(.38,(70,106,120)),(1,(196,226,232))],metallfarbe=PATINA,steinfarbe=[(0,(50,4,80)),(.3,(150,40,210)),(.6,(214,130,255)),(1,(252,238,255))],einsatz=[(0,(4,8,10)),(.2,(30,46,50)),(.45,(92,118,118)),(1,(214,232,228))],zeichnung=[(augen,PATINA,None),(pupillen,[(0,(120,20,190)),(.45,(200,96,255)),(1,(255,232,255))],(170,50,255))])),
 'char_robe_kraft_m_w':robe_w(dict(**ILLU,weg=[RANKE_ILLU],zeichen=lambda q:(q[...,1]>78)|(q[...,0]>132),metall=metall_rose,stein=leucht_lila,
  stoff=[(0,(10,15,26)),(.07,(32,46,70)),(.14,(66,88,122)),(.25,(112,140,176)),(.42,(170,194,220)),(1,(246,251,255))],metallfarbe=SILBER,steinfarbe=[(0,(40,90,170)),(.35,(110,180,250)),(.6,(196,232,255)),(1,(255,255,255))],einsatz=[(0,(10,12,18)),(.2,(48,54,70)),(.45,(120,130,152)),(1,(232,238,248))],zeichnung=[(kraftringe,SILBER,None),(hand_zeichen,[(0,(110,180,250)),(.45,(196,232,255)),(1,(255,255,255))],(90,170,255))])),
 'char_robe_verw_m_w':robe_w(dict(**VERZ,weg=[RANKE],zeichen=lambda q:gold_auf_dunkel(q)>.12,metall=gold_auf_dunkel,stein=lambda q:stufe((rgb(q)[0]-rgb(q)[1]-120)/40)*stufe((rgb(q)[2]-150)/40),steine=STEINE_VERZ,bahnen=[(BAHN_VERZ,[(0,(30,14,4)),(.07,(104,54,16)),(.13,(178,104,34)),(.24,(222,154,66)),(1,(255,238,194))])],
  stoff=[(0,(10,6,4)),(.07,(36,21,13)),(.14,(74,45,27)),(.25,(118,76,46)),(.42,(170,122,80)),(1,(246,226,194))],metallfarbe=KUPFER,steinfarbe=[(0,(4,56,30)),(.3,(24,150,84)),(.58,(120,230,150)),(1,(240,255,236))],einsatz=[(0,(34,16,6)),(.2,(134,76,30)),(.45,(222,154,82)),(1,(255,238,196))],zeichnung=[(stadien,DUNKELKUPFER,None),(falter,DUNKELKUPFER,None)]))}
