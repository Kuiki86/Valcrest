# Boden der Sternsplitter (eigene Zeichnung): zersprungenes Pflaster, durch das ein Stück Sternenhimmel schimmert, mit goldenen Bruchkanten (Bogen 2 x 2).
# Aufruf: python3 tools/sternboden.py (braucht numpy, opencv-python, Pillow); schreibt assets/combat2/effects/sternboden.webp
import numpy as np,cv2
from PIL import Image
import dampfboden as D
from dampfboden import X,Y,W,H,w,h,Q,F3,rausch,misch,px
def boden(k):
    r=np.random.default_rng(907+k*41);U=X+rausch(r,9)*.05;V=Y+rausch(r,9)*.05;rad=np.sqrt(X**2+Y**2)
    # Himmel: Nachtblau, Nebelbahnen in Violett, Türkis und etwas Rosé, viele Sterne
    a=np.clip(rausch(r,3)*1.5+rausch(r,7)*.8+.5,0,1);b=np.clip(rausch(r,3)*1.6+rausch(r,8)*.8+.3,0,1);c=np.clip(rausch(r,4)*1.6+rausch(r,10)*.7+.12,0,1);fein=1+rausch(r,34)*.5
    rgb=np.zeros((h,w,3),np.float32)+F3([10,12,40]);rgb=misch(rgb,F3([64,42,150]),a**1.6*.9);rgb=misch(rgb,F3([34,128,190]),b**2*.75);rgb=misch(rgb,F3([214,120,190]),c**2.4*.6);rgb*=fein[...,None]
    S=np.zeros((h,w),np.float32);G=np.zeros((h,w),np.float32);O=[]
    for _ in range(260):
        p=(r.uniform(-1.1,1.1),r.uniform(-1.1,1.1))
        if abs(p[0])+abs(p[1])>1.15:continue
        g=r.random()**5;x,y=px(*p);cv2.circle(S,(x,y),int((1.1+g*4.4)*16),float(.45+.55*r.random()),-1,cv2.LINE_AA,4)
        if g>.22:
            O.append(p);l=(5+g*17)
            for dx,dy in((1,0),(0,1)):cv2.line(G,(int(x-dx*l*16*1.4),int(y-dy*l*16)),(int(x+dx*l*16*1.4),int(y+dy*l*16)),.85,1,cv2.LINE_AA,4)
            cv2.circle(G,(x,y),int((3+g*7)*16),.6,-1,cv2.LINE_AA,4)
    # Sternbild: feine goldene Linien zwischen hellen Sternen
    L=np.zeros((h,w),np.float32);O=sorted(O,key=lambda p:p[0])[:9]
    for p,q in zip(O,O[1:]):
        if np.hypot(p[0]-q[0],p[1]-q[1])<.75:cv2.line(L,px(*p),px(*q),.7,2,cv2.LINE_AA,4)
    rgb=misch(rgb,F3([255,214,130]),cv2.GaussianBlur(L,(0,0),.8)*.6);rgb=misch(rgb,F3([244,247,255]),np.clip(cv2.GaussianBlur(G,(0,0),5)*1.1,0,1)*.6);rgb=misch(rgb,F3([255,255,255]),np.clip(S+cv2.GaussianBlur(G,(0,0),1)*.9,0,1))
    # Bruchstücke: gezackte Zellen; je Zelle offen, halb offen oder heil
    g=7;m=1.5;d1=np.full((h,w),9.,np.float32);d2=d1.copy();z=np.zeros((h,w),np.int32);P=[]
    for i in range(g*g):
        p,q=(((i%g)+.5+r.uniform(-.45,.45))/g*2-1)*m,(((i//g)+.5+r.uniform(-.45,.45))/g*2-1)*m;P.append((p,q));d=np.sqrt((U-p)**2+(V-q)**2);n1=d<d1;d2=np.where(n1,d1,np.minimum(d2,d));z=np.where(n1,i,z);d1=np.where(n1,d,d1)
    e=d2-d1;offen=np.array([1. if (s:=abs(p)+abs(q)+r.uniform(-.3,.24))<.62 else .5 if s<.86 else 0. for p,q in P],np.float32);f=offen[z];of=cv2.GaussianBlur(f,(0,0),2.2)
    # Kanten: dunkle Tiefe an der Oberseite der Öffnung, goldenes Licht an den Brüchen
    tief=np.clip(np.roll(1-of,11,0)-(1-of),0,1);rgb=rgb*(1-tief*.8)[...,None];kante=np.exp(-(e/.016)**2)*np.clip(cv2.GaussianBlur((f>0).astype(np.float32),(0,0),10)*1.6,0,1);hof=np.exp(-(e/.07)**2)*np.clip(cv2.GaussianBlur((f>0).astype(np.float32),(0,0),14)*1.3,0,1)
    rgb=misch(rgb,F3([255,196,96]),hof*.34);rgb=misch(rgb,F3([255,240,196]),kante*.92);al=np.maximum(np.where(f>.7,.96,f*1.15)*np.clip(of*1.4,0,1),np.maximum(kante*.95,hof*.4));saum=np.clip((1.22-np.abs(X)-np.abs(Y))/.2,0,1);al=np.clip(al*saum,0,1)
    p=cv2.resize(np.dstack([np.clip(rgb,0,255)*al[...,None],al*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);q=p[...,3:]/255.;p[...,:3]=np.where(q>.004,p[...,:3]/np.maximum(q,.004),0);return np.clip(p,0,255).astype(np.uint8)
if __name__=='__main__':
    B=np.zeros((H*2,W*2,4),np.uint8)
    for k in range(4):B[k//2*H:(k//2+1)*H,k%2*W:(k%2+1)*W]=boden(k)
    Image.fromarray(B).save(D.ZIEL/'sternboden.webp',quality=80,alpha_quality=80,method=6)
