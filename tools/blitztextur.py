# Elektrisches Feld: dunkler blauer Nebel, Lichtfäden und Funkenstaub (eigene Zeichnung), als Raute für die Kampffelder.
# Aufruf: python3 tools/blitztextur.py (braucht numpy, opencv-python, Pillow); schreibt assets/combat2/effects/elektrisch.webp
# Bogen 2 x 4: oben zwei Reihen Grund, darunter zwei Reihen nur das Leuchten (Fäden und Funken) zum Aufglimmen.
import pathlib,numpy as np,cv2
from PIL import Image
S=1280;V=4;W,H=448,240
def fbm(r,base,okt=5,g=.55):
    o=np.zeros((S,S),np.float32);a=1;t=0
    for k in range(okt):
        n=base*2**k;q=r.random((n+3,n+3)).astype(np.float32);o+=a*cv2.resize(q,(S,S),interpolation=cv2.INTER_CUBIC);t+=a;a*=g
    o/=t;return (o-o.min())/(o.max()-o.min())
def biegen(I,r,st,base):
    y,x=np.mgrid[0:S,0:S].astype(np.float32);return cv2.remap(I,x+(fbm(r,base,4)-.5)*st,y+(fbm(r,base,4)-.5)*st,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def bild(r):
    # Fäden: schmale Grate dort, wo zwei Rauschfelder gleich sind; fleckig hell
    f=np.zeros((S,S),np.float32)
    for base,br,st in((3,.013,1.),(5,.009,.75),(8,.006,.5)):
        d=np.abs(biegen(fbm(r,base,3)-fbm(r,base,3),r,120,6));f=np.maximum(f,np.exp(-(d/br)**1.15)*st*np.clip((fbm(r,4,3)-.28)/.4,0,1))
    dunst=cv2.GaussianBlur(f,(0,0),34)*3.2+cv2.GaussianBlur(f,(0,0),11)*1.1;neb=fbm(r,3,6,.6)
    # Funkenstaub: dicht an den Fäden, dazwischen vereinzelt
    P=np.zeros((S,S),np.float32);nah=np.clip(cv2.GaussianBlur(f,(0,0),7)*2.4,0,1);z=0
    while z<5200:
        a,b=r.integers(0,S,2)
        if r.random()<.03+.97*nah[b,a]:
            z+=1;R=float(r.choice([1.2,1.6,2.2,3.2,5,8],p=[.34,.3,.2,.1,.045,.015]));cv2.circle(P,(int(a*16),int(b*16)),int(R*16),float(r.uniform(.45,1)),-1,cv2.LINE_AA,4)
    P=np.maximum(P,cv2.GaussianBlur(P,(0,0),3)*1.3);glanz=np.clip(cv2.GaussianBlur(P,(0,0),9)*1.5,0,1)
    v=np.clip(neb*.42+dunst*.5-.06,0,1)[...,None]
    rgb=np.array([4,12,34],np.float32)*(1-v)+np.array([20,96,190],np.float32)*v+np.array([40,96,110],np.float32)*np.clip(v-.5,0,1)*1.6
    hell=np.clip(f*.55+P+glanz*.45,0,1)[...,None];licht=np.array([150,216,255],np.float32)*(1-hell)+np.array([244,252,255],np.float32)*hell
    rgb=rgb*(1-hell*.92)+licht*hell*.92
    y,x=np.mgrid[0:S,0:S].astype(np.float32);R=np.maximum(np.abs(x/S*2-1),np.abs(y/S*2-1))*.72+np.hypot(x/S*2-1,y/S*2-1)*.28
    form=np.clip((.86-R-(fbm(r,6,5)-.5)*.36)/.26,0,1);form=form*form*(3-2*form);rand=np.clip((1-np.maximum(np.abs(x/S*2-1),np.abs(y/S*2-1)))/.08,0,1)
    a=np.maximum(form*.86,hell[...,0]*np.clip(form*2.6,0,1))*rand
    g=np.clip(f*.8+P*.9+glanz*.5+dunst*.3,0,1)*np.clip(form*1.6,0,1)*rand
    return np.clip(rgb,0,255),a,np.clip(licht,0,255),g
def raute(c,a):
    w,h=W*3,H*3;A=cv2.getPerspectiveTransform(np.float32([[0,0],[S,0],[S,S],[0,S]]),np.float32([[w/2,0],[w,h/2],[w/2,h],[0,h/2]]))
    q=cv2.resize(cv2.warpPerspective(np.dstack([c*a[...,None],a*255]).astype(np.float32),A,(w,h),flags=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_AREA);al=q[...,3:]/255.
    q[...,:3]=np.where(al>.004,q[...,:3]/np.maximum(al,.004),0);return np.clip(q,0,255).astype(np.uint8)
B=np.zeros((H*4,W*2,4),np.uint8)
for k in range(V):
    c,a,l,g=bild(np.random.default_rng(1207+k*19));y,x=(k//2)*H,(k%2)*W;B[y:y+H,x:x+W]=raute(c,a);B[y+2*H:y+3*H,x:x+W]=raute(l,g)
if __name__=='__main__':Image.fromarray(B).save(pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects/elektrisch.webp',quality=80,alpha_quality=80,method=6)
