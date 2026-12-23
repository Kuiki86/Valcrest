# Verkohlter, gerissener Boden mit Glut in den Fugen (eigene Zeichnung), als Raute für die Kampffelder.
# Aufruf: python3 tools/gluttextur.py (braucht numpy, opencv-python, Pillow); schreibt assets/combat2/effects/verkohlt.webp
import pathlib,numpy as np,cv2
from PIL import Image
S=1280;V=4;W,H=448,240
def fbm(r,base,okt=5,g=.55):
    o=np.zeros((S,S),np.float32);a=1;t=0
    for k in range(okt):
        n=base*2**k;q=r.random((n+3,n+3)).astype(np.float32);o+=a*cv2.resize(q,(S,S),interpolation=cv2.INTER_CUBIC);t+=a;a*=g
    o/=t;return (o-o.min())/(o.max()-o.min())
def zellen(r,g,warp,feld=None):
    y,x=np.mgrid[0:S,0:S].astype(np.float32);x=x+(fbm(r,8,4)-.5)*warp;y=y+(fbm(r,8,4)-.5)*warp
    P=np.array([[(i+r.uniform(.08,.92))*S/g,(j+r.uniform(.08,.92))*S/g] for j in range(-1,g+1) for i in range(-1,g+1)],np.float32)
    best=np.full((2,S,S),1e9,np.float32);c=np.zeros((S,S),np.int32)
    for k,p in enumerate(P):
        d=np.hypot(x-p[0],y-p[1]);m=d<best[0];best[1]=np.where(m,best[0],np.minimum(best[1],d));c[m]=k;best[0]=np.where(m,d,best[0])
    return c,best[1]-best[0],P
def bild(r):
    c,k1,P=zellen(r,7,70); c2,k2,_=zellen(r,17,46)
    w1=7+15*fbm(r,9,3)**1.6; fuge=np.clip((w1-k1*.8)/5,0,1); fein=np.clip((3.6*fbm(r,11,3)**1.2+.6-k2*.7)/2.2,0,1)*(r.random(len(P)+1)[c]*.7+.3)
    # Platten: gewölbt, rau, Licht von rechts oben
    h=np.clip(k1/70,0,1)**.55*34+np.clip(k2/40,0,1)**.6*9+fbm(r,40,4)*13+fbm(r,120,2)*5
    h=cv2.GaussianBlur(h,(0,0),1.6);gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8
    licht=np.clip(.62-gx*.34+gy*.4,.12,1.75); ton=(.75+.5*r.random(len(P)))[c]*(.8+.4*fbm(r,5,4))
    rgb=np.array([88,86,90],np.float32)*(licht*ton)[...,None]; warm=fbm(r,4,3)[...,None]; rgb=rgb*(1-warm*.3)+rgb*np.array([1.22,.98,.74],np.float32)*warm*.3
    rgb*=(1-.86*np.maximum(fuge,fein*.75))[...,None]
    # Glut: sitzt fleckig in den Fugen und leckt an den Plattenkanten hoch
    fl=np.clip((fbm(r,5,4)-.4)/.26,0,1); kern=np.clip((w1*.62-k1*.8)/4,0,1)*fl; saum=np.exp(-np.maximum(k1-w1*.6,0)/15)*fl*(.45+.55*fbm(r,30,3)); fk=fein*fl*.8
    glut=np.clip(saum*.95+fk,0,1)[...,None]
    rgb=rgb*(1-glut*.55)+np.array([232,94,18],np.float32)*glut*.92
    rgb+=np.array([255,170,60],np.float32)*(kern*(.55+.45*fbm(r,24,3)))[...,None]+np.array([90,70,36],np.float32)*(kern**3)[...,None]
    rgb+=np.array([120,38,4],np.float32)*(cv2.GaussianBlur((kern+saum*.4).astype(np.float32),(0,0),26))[...,None]*1.1
    # Rand: Platte für Platte brechen Schollen weg, dahinter nur noch Ruß
    y,x=np.mgrid[0:S,0:S].astype(np.float32);R=lambda a,b:np.maximum(np.abs(a/S*2-1),np.abs(b/S*2-1))*.75+np.hypot(a/S*2-1,b/S*2-1)*.25
    pr=R(P[:,0],P[:,1])+r.uniform(-.05,.05,len(P)); fest=np.clip((.77-pr)/.05,0,1)[c]; fest=cv2.GaussianBlur(fest.astype(np.float32),(0,0),3.5)
    russ=np.clip((.93-R(x,y)-(fbm(r,8,4)-.5)*.3)/.3,0,1)**1.3
    a=np.maximum(fest*(.88+.1*np.clip(saum+kern,0,1)),russ*.6); rgb=rgb*fest[...,None]+np.array([20,16,14],np.float32)*(1-fest[...,None])+np.array([200,70,10],np.float32)*(saum*(1-fest)*.35)[...,None]
    return np.clip(rgb,0,255),a*np.clip((1-R(x,y))/.08,0,1)
def raute(I):
    w,h=W*3,H*3;A=cv2.getPerspectiveTransform(np.float32([[0,0],[S,0],[S,S],[0,S]]),np.float32([[w/2,0],[w,h/2],[w/2,h],[0,h/2]]));return cv2.warpPerspective(I,A,(w,h),flags=cv2.INTER_AREA)
B=np.zeros((H*2,W*2,4),np.uint8)
for k in range(V):
    r=np.random.default_rng(910+k*13);c,a=bild(r);q=cv2.resize(raute(np.dstack([c*a[...,None],a*255]).astype(np.float32)),(W,H),interpolation=cv2.INTER_AREA);al=q[...,3:]/255.
    q[...,:3]=np.where(al>.004,q[...,:3]/np.maximum(al,.004),0);B[(k//2)*H:(k//2+1)*H,(k%2)*W:(k%2+1)*W]=np.clip(q,0,255).astype(np.uint8)
im=Image.fromarray(B);im.save(pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects/verkohlt.webp',quality=80,alpha_quality=80,method=6)
