"""Alle Gegenstandsbilder auf demselben weichen Grund: dunkles Petrol, in der Mitte heller, unten ein Hauch Laternenlicht.
Der alte Grund wird geschätzt und nur dort gegen den neuen getauscht, wo er zu sehen ist. Leuchten und Funken liegen darüber und bleiben,
der Gegenstand selbst bleibt Pixel für Pixel gleich.
python tools/items/gegenstandsgrund.py <zielordner> <bild.webp ...>"""
import sys,os,cv2,numpy as np
from PIL import Image
def grund(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);u,v=x/w-.5,y/h-.5;f=lambda cx,cy,rx,ry:np.exp(-(((u-cx)/rx)**2+((v-cy)/ry)**2))[...,None]
    g=np.array([5,15,19],np.float32)+f(0,-.04,.40,.40)*np.array([12,37,44],np.float32)+f(0,.44,.42,.13)*np.array([34,20,7],np.float32)
    g*=1-.55*np.clip(np.hypot(u,v)/.707-.55,0,1)[...,None]/.45
    n=cv2.GaussianBlur(np.random.default_rng(7).normal(0,1,(h,w)).astype(np.float32),(0,0),w/90);return np.clip(g*(1+n[...,None]*1.1),0,255)
def altgrund(a):
    # a smooth surface through everything that is dark and even, starting from the rim
    h,w=a.shape[:2];k=64;s=cv2.resize(a,(k,k),interpolation=cv2.INTER_AREA).astype(np.float32);y,x=np.mgrid[-1:1:k*1j,-1:1:k*1j];B=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1).reshape(-1,6);S=s.reshape(-1,3);r=np.maximum(abs(x),abs(y)).ravel()>.86
    g=r&(S.max(1)<np.percentile(S[r].max(1),70)+4)
    for _ in range(6):
        c,*_=np.linalg.lstsq(B[g],S[g],rcond=None);d=np.abs(S-B@c).max(1);g=(d<7)&(S.max(1)<90)
        if g.sum()<60:g=r;break
    Y,X=np.mgrid[-1:1:h*1j,-1:1:w*1j];return np.clip(np.stack([np.ones_like(X),X,Y,X*X,Y*Y,X*Y],-1)@c,0,255).astype(np.float32)
def maske(a,b):
    # where the old ground shows: like the estimate, even, and reachable from the rim
    h,w=a.shape[:2];f=a.astype(np.float32);d=np.abs(cv2.GaussianBlur(f,(0,0),w/300)-b).max(2);v=f.max(2);g=cv2.GaussianBlur(v,(0,0),w/220);rau=np.sqrt(np.maximum(cv2.GaussianBlur(v*v,(0,0),w/220)-g*g,0))
    s=((d<16)&(rau<3.2)).astype(np.uint8);s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));n,l=cv2.connectedComponents(s,connectivity=4);R=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}
    # gaps the rim does not reach (between bow and string) count when they match the old ground closely
    N,L,T,_=cv2.connectedComponentsWithStats(((s>0)&(d<6)&(rau<2)).astype(np.uint8),connectivity=4);R|={int(np.bincount(l[L==i]).argmax()) for i in range(1,N) if T[i,4]>w*h*.004}-{0};m=np.isin(l,list(R)).astype(np.uint8)
    e=cv2.distanceTransform(1-m,cv2.DIST_L2,5)/w;nah=np.clip(1-e/.055,0,1);x=np.clip((d-10)/60,0,1);return cv2.GaussianBlur(np.maximum(m.astype(np.float32),(1-x)**2*nah).astype(np.float32),(0,0),w/330)
def fleckig(a,b):
    # rusty or red clouds behind an item are part of the old ground, not a glow of its own: follow them closely instead of a smooth surface
    h,w=a.shape[:2];r=np.r_[a[:w//6].reshape(-1,3),a[:,:w//6].reshape(-1,3),a[:,-w//6:].reshape(-1,3)];c=np.percentile(r,75,0)
    if not(c[0]>c[2]+9 and c.max()<80):return b
    v=a.max(2);g=cv2.GaussianBlur(v,(0,0),w/220);rau=np.sqrt(np.maximum(cv2.GaussianBlur(v*v,(0,0),w/220)-g*g,0));s=((rau<4.2)&(v<175)&(a[...,0]+4>=a[...,1])&(v<95+80*(np.arange(h)[:,None]>h*.62))).astype(np.uint8)
    s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));n,l=cv2.connectedComponents(s,connectivity=4);m=np.isin(l,list(set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0})).astype(np.float32);q=cv2.GaussianBlur(m,(0,0),w/45)[...,None]
    return np.where(q>.02,cv2.GaussianBlur(a*m[...,None],(0,0),w/45)/np.maximum(q,.02),b).astype(np.float32)
def setze(pfad):
    i=Image.open(pfad);w,h=i.size;G=grund(w,h);A=np.asarray(i.convert('RGBA')).astype(np.float32);al=A[...,3:]/255
    if (al[[0,-1]]<.2).mean()>.4:
        # cut out: set it down with a soft shadow of its own
        sch=cv2.GaussianBlur(np.roll(al[...,0],int(h*.018),0),(0,0),w/45)[...,None]*.62+cv2.GaussianBlur(al[...,0],(0,0),w/130)[...,None]*.25
        return np.clip(G*(1-np.clip(sch,0,.85))*(1-al)+A[...,:3]*al,0,255).astype(np.uint8)
    a=A[...,:3];b=altgrund(a.astype(np.uint8));b=fleckig(a,b);m=maske(a,b)[...,None];o=a+(G-b)*m
    rand=np.r_[a[:w//12].reshape(-1,3),a[:,:w//12].reshape(-1,3),a[:,-w//12:].reshape(-1,3)].max(1)
    if np.percentile(rand,90)>75:
        # a painted street with lanterns behind it: it steps back into the dark towards the corners
        y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j];r=np.clip((np.hypot(x,y)-.72)/.52,0,1)[...,None];r=r*r*(3-2*r)*.86;o=o*(1-r)+G*r
    return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
    z=sys.argv[1];os.makedirs(z,exist_ok=True)
    for f in sys.argv[2:]:Image.fromarray(setze(f)).save(os.path.join(z,os.path.basename(f)),quality=88,method=6)
