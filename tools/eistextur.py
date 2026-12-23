# Eigene Eistextur (Farbe) mal eigene Frostmaske (Alpha), als Raute auf die Kampffeldperspektive gelegt.
import pathlib
import numpy as np, cv2
ZIEL=pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects/vereist.webp'
# Aufruf: python3 tools/eistextur.py (braucht numpy, opencv-python, Pillow); schreibt assets/combat2/effects/vereist.webp
S=1280; V=4; W,H=448,240
def fbm(r,base,okt=5,g=.55):
    o=np.zeros((S,S),np.float32);a=1;t=0
    for k in range(okt):
        n=base*2**k; q=r.random((n+3,n+3)).astype(np.float32)
        o+=a*cv2.resize(q,(S,S),interpolation=cv2.INTER_CUBIC);t+=a;a*=g
    o/=t;return (o-o.min())/(o.max()-o.min())
def farbe(r):
    y,x=np.mgrid[0:S,0:S].astype(np.float32)
    wx=(fbm(r,5)-.5)*190+(fbm(r,22,3)-.5)*34; wy=(fbm(r,5)-.5)*190+(fbm(r,22,3)-.5)*34
    n=17; g=int(np.ceil(n**.5)); P=np.array([[(i%g+r.uniform(.1,.9))*S/g,(i//g+r.uniform(.1,.9))*S/g] for i in range(g*g)],np.float32)
    d=np.stack([np.hypot(x+wx-p[0],y+wy-p[1]) for p in P]); i=np.argpartition(d,2,0)[:2]; ds=np.sort(np.partition(d,2,0)[:2],0); c=np.argmin(d,0); kante=ds[1]-ds[0]
    # Schollen in Blautönen, darin harte Aquarellflecken
    T=np.array([[36,142,190],[48,166,208],[86,192,222],[128,212,232],[172,230,240],[206,242,247]],np.float32)
    ton=r.uniform(.6,3.5,len(P))[c]+ (np.floor(fbm(r,4,6,.62)*7)/7-.5)*3.6+(np.floor(fbm(r,9,5,.6)*5)/5-.5)*1.7
    ton=np.clip(ton,0,4.99); k=np.floor(ton*1.6)/1.6; a=np.floor(k).astype(int); f=(k-a)[...,None]; rgb=T[a]*(1-f)+T[a+1]*f
    # Risse: weiß, ungleich dick, mit dunkler Kante
    dick=np.minimum(2+13*fbm(r,16,4)**2.6*2.2,9+3*fbm(r,40,2))
    riss=np.clip((dick-kante*.75)/2.2,0,1); tief=np.clip((dick*2.6-kante*.75)/16,0,1)*(1-riss)
    rgb=rgb*(1-.26*tief[...,None])
    L=np.zeros((S,S),np.uint8)
    ys,xs=np.where((kante<5));
    for _ in range(150):   # Splitter quer über den Rissen
        j=r.integers(len(xs));h=r.uniform(0,np.pi*2);l=r.uniform(25,150);w=r.uniform(1.5,5)
        p=np.array([xs[j],ys[j]],float);q=p+l*np.array([np.cos(h),np.sin(h)]);nq=np.array([-np.sin(h),np.cos(h)])*w
        cv2.fillPoly(L,[np.int32(np.array([p-nq,p+nq,q])*16)],255,cv2.LINE_AA,4)
    for _ in range(26):    # feine Sprünge durch die Schollen
        p=r.uniform(0,S,2);h=r.uniform(0,np.pi*2);pts=[p]
        for _ in range(r.integers(4,11)):h+=r.normal(0,.42);p=p+r.uniform(18,60)*np.array([np.cos(h),np.sin(h)]);pts.append(p)
        cv2.polylines(L,[np.int32(np.array(pts)*16)],False,200,int(r.integers(1,4)),cv2.LINE_AA,4)
    nah=np.exp(-kante/70)
    for _ in range(5200):  # Reifkörner, dicht an den Rissen
        a,b=r.integers(0,S,2)
        if r.random()<.1+.9*nah[b,a]: cv2.circle(L,(int(a),int(b)),int(r.choice([1,1,2,2,3,5])),int(r.integers(150,255)),-1,cv2.LINE_AA)
    weiss=np.maximum(riss,L/255.)[...,None]
    return rgb*(1-weiss)+np.array([246,253,255],np.float32)*weiss, weiss[...,0]
def zweig(M,p,h,l,w,st,r,tiefe=0):
    e=p+l*np.array([np.cos(h),np.sin(h)]); cv2.line(M,tuple(np.int32(p*16)),tuple(np.int32(e*16)),st,max(1,int(round(w))),cv2.LINE_AA,4)
    if tiefe>1 or l<14: return
    n=int(l/(9 if tiefe else 13))
    for i in range(1,n):
        v=i/n; b=l*(.46 if tiefe==0 else .38)*(1-v)**.8*(.35+.65*np.sin(np.pi*min(1,v*1.5+.12)))*r.uniform(.7,1.1)
        for s in(-1,1): zweig(M,p+(e-p)*v,h+s*np.pi/3*r.uniform(.94,1.06),b,w*.62,st*.9,r,tiefe+1)
def maske(r):
    y,x=np.mgrid[0:S,0:S].astype(np.float32); u=(x/S-.5)*2; v=(y/S-.5)*2
    # Feldkante liegt bei .74; Kristalle greifen bis an den Rand darüber hinaus
    rand=np.maximum(np.abs(u),np.abs(v))*.72+np.hypot(u,v)*.28
    rand=rand+(fbm(r,7,5)-.5)*.34
    grund=np.clip((.8-rand)/.26,0,1); grund=grund*grund*(3-2*grund)
    M=np.zeros((S,S),np.float32)
    for _ in range(120):
        a=r.uniform(0,2*np.pi);d=r.uniform(.05,.8)**.62; p=np.array([.5+.5*d*np.cos(a)*r.uniform(.85,1.1),.5+.5*d*np.sin(a)*r.uniform(.85,1.1)])*S
        l=r.uniform(60,190)*(1.12-.45*d); m=np.zeros((S,S),np.uint8); st=r.uniform(120,255); art=r.random(); h0=r.uniform(0,2*np.pi)
        if art<.5:
            for k in range(6): zweig(m,p,h0+k*np.pi/3,l*.62,2.6,st,r)
        else:
            for k in range(r.integers(1,4)): zweig(m,p,a+r.normal(0,.7)+k*.9,l*1.25,3,st,r)
        M=np.maximum(M,m/255.)
    M=np.maximum(M,.55*cv2.GaussianBlur(M,(0,0),5))
    aussen=np.clip((1.0-np.maximum(np.abs(u),np.abs(v)))/.1,0,1)
    fleck=.72+.28*np.clip((fbm(r,6,5)-.3)/.4,0,1)
    return np.clip(np.maximum(grund*.86*fleck+grund*.2*M, M*np.clip((1.14-rand)/.5,0,1)**.6),0,1)*aussen, M
def raute(I):   # Quadrat -> Raute (Felder sind Rauten); Zwischenschritt groß, dann flächig verkleinert
    w,h=W*3,H*3; A=cv2.getPerspectiveTransform(np.float32([[0,0],[S,0],[S,S],[0,S]]),np.float32([[w/2,0],[w,h/2],[w/2,h],[0,h/2]]))
    return cv2.warpPerspective(I,A,(w,h),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT)
B=np.zeros((H*2,W*2,4),np.uint8); X=[]
for k in range(V):
    r=np.random.default_rng(730+k*17); c,weiss=farbe(r); a,M=maske(r)
    c=c+(np.array([240,251,255])-c)*(np.clip(M*.55,0,1)[...,None]); a=np.clip(np.maximum(a,weiss*np.clip(a*1.5,0,1)),0,1)
    I=np.dstack([c[...,::-1]*a[...,None],a*255]).astype(np.float32)
    q=cv2.resize(raute(I),(W,H),interpolation=cv2.INTER_AREA); al=q[...,3:]/255.; q[...,:3]=np.where(al>.004,q[...,:3]/np.maximum(al,.004),0)
    B[(k//2)*H:(k//2+1)*H,(k%2)*W:(k%2+1)*W]=np.clip(q,0,255).astype(np.uint8)
from PIL import Image
im=Image.fromarray(cv2.cvtColor(B,cv2.COLOR_BGRA2RGBA)); im.save(ZIEL,quality=82,alpha_quality=80,method=6); print(im.size)
