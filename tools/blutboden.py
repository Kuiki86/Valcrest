# Boden der Blutranken (eigene Zeichnung): blutgetränkte Erde mit Wurzeladern und glänzenden Lachen, verschmilzt fleckenweise mit dem Untergrund (Bogen 2 x 2).
# Aufruf: python3 tools/blutboden.py (braucht numpy, opencv-python, Pillow); schreibt assets/combat2/effects/blutboden.webp
import numpy as np,cv2
from PIL import Image
import dampfboden as D
from dampfboden import X,Y,W,H,w,h,Q,F3,rausch,misch,keil,gang,zellen
def boden(k):
    r=np.random.default_rng(411+k*31);U=X+rausch(r,6)*.2;V=Y+rausch(r,6)*.2;rad=np.sqrt(X**2+Y**2);e,z,n=zellen(r,60,U,V)
    fl=np.clip((rausch(r,3)*1.1+rausch(r,8)*.8+rausch(r,22)*.35+.26-.34*rad)/.4+.5,0,1);fl=fl*fl*(3-2*fl)
    rgb=misch(np.zeros((h,w,3),np.float32)+F3([64,14,18]),F3([28,8,12]),np.clip(rausch(r,5)*1.6+.45,0,1))*(1+rausch(r,60)*.35)[...,None];rgb=misch(rgb,F3([12,4,8]),np.exp(-(e/.02)**2)*.8)
    # Lachen: glatte Fläche, dunkler Rand, Glanz an der oberen Kante
    p=cv2.GaussianBlur(((rausch(r,4)+rausch(r,9)*.55+.06-.12*rad)>.1).astype(np.float32),(0,0),6);L=np.clip((p-.5)*9+.5,0,1)*np.clip(1.25-rad,0,1);d=cv2.distanceTransform((L>.5).astype(np.uint8),cv2.DIST_L2,5)/Q;rgb=misch(rgb,misch(np.zeros((h,w,3),np.float32)+F3([82,6,14]),F3([126,12,20]),np.clip(d/12,0,1)),L);kante=np.clip(L-np.roll(L,6,0),0,1);rgb=misch(rgb,F3([236,120,112]),cv2.GaussianBlur(kante,(0,0),1.6)*.75);rgb=misch(rgb,F3([46,4,10]),np.clip(L-np.roll(L,-6,0),0,1)*.7)
    gl=np.clip((rausch(r,12)-.2)/.08,0,1)*np.clip((d-4)/3,0,1);rgb=misch(rgb,F3([255,176,164]),gl*.5)
    # Wurzeladern: verzweigte Stränge mit heller Oberkante
    M=np.zeros((h,w),np.float32);a0=r.uniform(0,6.28);n=int(r.integers(5,8))
    for i in range(n):
        P=gang(r,(r.uniform(-.12,.12),r.uniform(-.1,.1)),a0+i*6.283/n+r.uniform(-.3,.3),9,.125,.5);keil(M,P,(.03,.005))
        for j in range(2,8):
            if r.random()<.6:a=np.arctan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0])+r.choice([-1,1])*r.uniform(.5,1.1);keil(M,gang(r,P[j],a,4,r.uniform(.05,.09),.5),(.016,.002))
    M=np.clip(M,0,1);sch=np.clip(np.roll(np.roll(M,7,0),4,1)-M,0,1);rgb=rgb*(1-sch*.6)[...,None];rgb=misch(rgb,F3([92,24,26]),M);rgb=misch(rgb,F3([196,84,74]),np.clip(M-np.roll(M,4,0),0,1)*.8);rgb=misch(rgb,F3([34,8,12]),np.clip(M-np.roll(M,-4,0),0,1)*.8)
    saum=np.clip((1.2+rausch(r,9)*.34-np.abs(X)-np.abs(Y))/.26,0,1);a=saum*np.clip(np.maximum(np.maximum(.72*fl,L*.86),np.maximum(M*(.6+.4*fl),sch*.4)),0,1)
    p=cv2.resize(np.dstack([np.clip(rgb,0,255)*a[...,None],a*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
if __name__=='__main__':
    B=np.zeros((H*2,W*2,4),np.uint8)
    for k in range(4):B[k//2*H:(k//2+1)*H,k%2*W:(k%2+1)*W]=boden(k)
    Image.fromarray(B).save(D.ZIEL/'blutboden.webp',quality=78,alpha_quality=78,method=6)
