# The man in the 24 great armours: the painted armour of the item picture itself is worn (vorlagen/, enlarged from the shop picture).
# It covers him from the collar to the soles, so only head and neck are looked at – and those stay the base picture.
import os
import numpy as np,cv2
from scipy.interpolate import PchipInterpolator
from PIL import Image
HIER=os.path.dirname(os.path.abspath(__file__))
def V(*a):return [(a[i],a[i+1]) for i in range(0,len(a),2)]
# m: middle of the body; rand: front edge of the collar (all in pixels of the 384 item picture); y: rows of the item picture -> rows of the sheet; sx: width; kappen: what the picture frame had cut off
R={
 1:dict(m=191,rand=V(171,13,176,18,183,23,191,27,198,24,206,18,211,13)),
 2:dict(m=194,rand=V(176,14,180,20,187,23,194,27,201,23,208,19,212,13)),
 3:dict(m=192,rand=V(173,9,178,15,186,19,192,20,198,19,206,14,211,9)),
 4:dict(m=190,rand=V(181,9,185,13,189,25,190,28,191,27,196,13,202,9)),
 5:dict(m=203,rand=V(181,14,186,22,196,26,207,29,214,27,221,21,225,14)),
 6:dict(m=195,rand=V(174,14,179,19,187,23,194,26,196,30,198,26,203,23,211,19,214,14)),
 7:dict(m=196,rand=V(174,9,178,15,192,19,196,30,199,19,207,16,213,9)),
 8:dict(m=202,sx=3.36,rand=V(191,9,199,16,202,18,205,16,212,9)),
 9:dict(m=192,rand=V(174,20,178,26,189,31,193,38,196,31,206,26,210,20)),
 10:dict(m=194,rand=V(177,21,180,26,189,30,194,38,197,29,206,26,211,20)),
 11:dict(m=191,sx=3.28,rand=V(183,9,187,13,191,22,195,13,198,9)),
 12:dict(m=191,rand=V(184,9,191,21,199,9)),
 13:dict(m=192,rand=V(172,14,177,20,190,23,193,24,200,22,207,19,212,13)),
 14:dict(m=189,rand=V(171,13,176,19,184,22,189,34,193,28,198,22,205,20,208,13)),
 15:dict(m=207,rand=V(184,7,195,11,208,13,221,11,230,7)),
 16:dict(m=192,rand=V(172,9,182,14,192,18,202,14,211,9)),
 17:dict(m=192,rand=V(172,14,177,20,185,25,193,28,201,24,209,19,213,14)),
 18:dict(m=192,rand=V(168,16,174,23,187,28,191,40,195,41,198,28,211,22,216,16)),
 19:dict(m=201,rand=V(190,9,196,20,201,30,206,20,211,9)),
 20:dict(m=195,rand=V(181,9,188,16,194,28,200,16,209,9)),
 21:dict(m=199,rand=V(178,15,183,21,195,26,205,27,214,22,219,15)),
 22:dict(m=190,rand=V(173,16,179,22,188,26,190,33,192,26,202,22,207,16)),
 23:dict(m=199,sx=3.14,rand=V(194,9,199,22,205,9)),
 24:dict(m=195,rand=V(190,9,193,13,195,20,198,12,202,9)),
}
GANZ=[(10,210),(27,268),(347,1512)];GEKAPPT=[(10,238),(373,1513)]
KOPF=[(300,0),(720,0),(720,184),(640,234),(590,270),(440,270),(390,234),(300,184)] # head and hair, 34 rows lower than in the first pictures
def bogen(a,b,h):t=np.linspace(0,np.pi,13);return [((a+b)/2-(b-a)/2*np.cos(w),10.8-h*np.sin(w)**.7) for w in t] # a rounded top on the line where the frame cut
def spitze(a,b,x,h):return [(a,10.8),((a+x)/2-.12*(b-a),10.8-h*.42),(x,10.8-h),((b+x)/2+.12*(b-a),10.8-h*.42),(b,10.8)]
def kurve(*p):x,y=zip(*V(*p));t=np.linspace(x[0],x[-1],25);return list(zip(t,PchipInterpolator(x,y)(t))) # an outline that takes a cut corner away as well
def paar(m,*f):return [g for p in f for g in (p,[(2*m-x,y) for x,y in p])]
KAPPEN={3:paar(192,kurve(118,20,126,13.5,136,8.6,146,6.4,152.5,8.4),bogen(155,168,3),bogen(167,175,3)),4:paar(190,spitze(151,160,156,5),bogen(170,182.5,6)),7:paar(194.5,kurve(128,24,132,15.5,140,9,151,6,161,8.5,168,15,172,24),bogen(173,180,3)),
 8:paar(202,bogen(171,194,4),spitze(187,199,191,5))+[kurve(148,17,158,12.5,165,8,169,5,172,13),kurve(229,13,232,5,236,8,243,12.5,253,17)],11:paar(191,spitze(147,155,148,3),spitze(153,163,156,4),bogen(171,185,6)),12:paar(191,kurve(126,22,131,15.5,138,10,146,7,154,7.6,159,11,162,17),bogen(167,185,6)),
 15:[bogen(128,137,4),bogen(135,146,6.5),bogen(145,155,5),bogen(153,164,3),bogen(176,188,3),bogen(227,240,3),bogen(183,233,3)],16:paar(192,kurve(104,24,108,15.5,116,10.6,127,7.8,138,7.6,146,10,150.5,15),bogen(166,175,3)),
 19:paar(201,spitze(185,197,190,5),spitze(174,183,177,4))+[spitze(119,128,123,4),spitze(126,136,130,6),spitze(134,147,141,8),spitze(145,156,149,5),spitze(156,167,160,5),spitze(233,244,240,5),spitze(243,253,248,4),spitze(251,263,257,6)],
 20:[bogen(111,118,2),bogen(120,132,3),bogen(137,151,3),spitze(161,178,165,6),spitze(211,229,224,6),spitze(176,189,180,5),spitze(201,212,208,5)],23:paar(199,spitze(160,172,162,5),bogen(178,196.5,6)),24:paar(195,spitze(156,169,164,5),bogen(170,192,6)),}
def vorlage(nr):return np.float32(np.asarray(Image.open(f'{HIER}/vorlagen/ix-b{nr:02d}.webp').convert('RGBA')))
def ruestung(nr):
    c=R[nr];voll=nr in(1,2,5,6,9,10,13,14,17,18,21,22);ys=c.get('y',GANZ if voll else GEKAPPT);sx=c.get('sx',3.42);mx=c.get('x',506)
    yi,ya=map(np.float32,zip(*ys))
    def zu(p):return [(mx+(x-c['m'])*sx,float(ya[0]+(y-yi[0])*(ya[1]-ya[0])/(yi[1]-yi[0])) if y<yi[0] else float(np.interp(y,yi,ya))) for x,y in p]
    rand=c['rand'] if voll else [(c['rand'][0][0]-1.5,2)]+c['rand']+[(c['rand'][-1][0]+1.5,2)];rand=zu(rand)
    def bau(k):
        q=vorlage(nr);f=q.shape[0]/384;yy,xx=np.mgrid[0:1536,0:1024].astype(np.float32);r=yy[:,0];s=np.interp(r,ya,yi);s=np.where(r<ya[0],yi[0]+(r-ya[0])*(yi[1]-yi[0])/(ya[1]-ya[0]),s);s=np.where(r>ya[-1],yi[-1]+(r-ya[-1])/3.6,s)
        if nr in KAPPEN: # the frame cut the top off: it goes on mirrored up to the drawn outline
            o=int(round(10.6*f));m=np.zeros(q.shape[:2],np.uint8)
            for p in KAPPEN[nr]:cv2.fillPoly(m,[np.int32(np.float32(p+[(p[-1][0],24),(p[0][0],24)] if p[0][1]>10.8 else p)*f*16)],255,cv2.LINE_AA,4)
            weg=np.zeros_like(m)
            for p in KAPPEN[nr]:
                if p[0][1]>10.8:cv2.fillPoly(weg,[np.int32(np.float32(p+[(p[-1][0],0),(p[0][0],0)])*f*16)],255,cv2.LINE_AA,4)
            if nr==7:z=cv2.GaussianBlur(np.random.default_rng(7).normal(0,1,m.shape).astype(np.float32),(0,0),sigmaX=1.0,sigmaY=3.2);z/=z.std();fell=lambda a:cv2.remap(a,np.mgrid[0:a.shape[0],0:a.shape[1]][1].astype(np.float32),(np.mgrid[0:a.shape[0],0:a.shape[1]][0]+z*2.6).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);w_=(np.abs(np.abs(np.arange(m.shape[1])/f-194.5)-44)<24)[None];m,weg=np.where(w_,fell(m),m),np.where(w_,fell(weg),weg) # single hairs
            q[...,3]*=1-weg.astype(np.float32)/255
            m[o:]=0;sp=q.copy();sp[:o]=vorlage(nr)[o:2*o][::-1];sp[:o,:,3]=np.minimum(255,sp[:o,:,3]*1.6)*m[:o]/255;q[:o]=sp[:o]
        v=q.copy();v[...,:3]*=v[...,3:]/255;v=cv2.remap(v,((xx-mx)/sx+c['m']+.5)*f-.5,(np.float32(s)[:,None]+.5)*np.ones_like(xx)*f-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0).clip(0,255);a=v[...,3:];v[...,:3]=np.where(a>1,v[...,:3]/np.maximum(a,1)*255,0);v=v.clip(0,255).astype(np.float32)
        if nr not in(4,11,21):v[...,3]=np.clip((v[...,3]/255-.30)/.45,0,1)*255 # no soft halo of the enlargement
        _,l,st,_=cv2.connectedComponentsWithStats((v[...,3]>50).astype(np.uint8),connectivity=8);v[...,3][np.isin(l,np.where(st[:,4]<1500)[0])]=0 # crumbs of what the frame had cut off
        v=k.randlicht(v,c.get('licht',.9));hinten=v.copy();vorn=v.copy();oeff=k.maske([[(rand[0][0]-4,0),(rand[-1][0]+4,0)]+rand[::-1]],.7);vorn[...,3]*=1-oeff
        hinten[...,3]*=k.maske([[(rand[0][0]-6,0),(rand[-1][0]+6,0),(rand[-1][0]+6,340),(rand[0][0]-6,340)]],.5);s_=cv2.GaussianBlur(np.roll(np.float32(k.lade('char_basis_m'))[...,3],6,0),(0,0),8)/255;hinten[...,:3]*=(1-.45*s_)[...,None]
        return hinten,vorn
    # everything below the collar is inside the armour
    hals=[(rand[0][0]-6,184),(rand[-1][0]+6,184)]+[(x,y+3) for x,y in rand[::-1]]
    def koerper(k):
        m=1-np.maximum(k.maske([KOPF[:3]+[(640,234),(rand[-1][0]+6,234),(rand[0][0]-6,234),(384,234),(300,184)]],0),k.maske([hals],0));return cv2.GaussianBlur(m,(0,0),.7)
    return bau,koerper
def job(nr):
    bau,koerper=ruestung(nr);un={}
    def erst(k):un['m']=koerper(k);return bau(k)
    return dict(modell='char_basis_m',bau=erst,unsichtbar=un,ruestung=nr)
MANN={f'char_rc11_b{n:02d}_m':job(n) for n in R}
