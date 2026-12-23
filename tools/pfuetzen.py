# Pfützen für nasse Kampffelder (eigene Zeichnung), durchscheinend, schon in der flachen Feldperspektive.
# Aufruf: python3 tools/pfuetzen.py (braucht numpy, opencv-python, Pillow); schreibt nach assets/combat2/effects pfuetzen.webp (Bogen 2 x 4)
# und pfuetzen2.webp (Bogen 2 x 2, verbundene Pfützen über zwei Nachbarfelder)
import pathlib,numpy as np,cv2
from PIL import Image
ZIEL=pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects'
def feld(W_,H_,R):      # Bildgröße und Ausschnitt in Feldrauten: ein Feld ist |X|+|Y| <= 1
    global W,H,w,h,xx,yy,X,Y
    W,H=W_,H_;w,h=W*Q,H*Q;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=(xx/w-.5)*2*R;Y=(yy/h-.5)*2*R
Q=4;feld(448,240,1.48);EINS=((0.,0.),);ZWEI=((-.5,-.5),(.5,.5))      # ZWEI: verbundene Lache über zwei Nachbarfelder, Achse nach rechts unten
raute=lambda M:np.minimum.reduce([np.abs(X-a)+np.abs(Y-b) for a,b in M])
steg=lambda U,V,M:0 if len(M)<2 else .95*np.exp(-(((U+V)/1.41/.62)**2+((U-V)/1.41/.24)**2))
def bogen(f,M,n,s,k0):
    B=np.zeros((H*n//2,W*2,4),np.uint8)
    for k in range(n):B[k//2*H:(k//2+1)*H,k%2*W:(k%2+1)*W]=f(np.random.default_rng(s+(k+k0)*7),M)
    return Image.fromarray(B)
def rausch(r,n):
    q=r.random((n+3,n*2+3)).astype(np.float32);return cv2.resize(q,(w,h),interpolation=cv2.INTER_CUBIC)-.5
def pfuetze(r,M0=EINS):
    dx=rausch(r,2)*.55+rausch(r,4)*.2;dy=rausch(r,2)*.3+rausch(r,4)*.14;f=np.zeros((h,w),np.float32)+steg(X+dx,Y+dy,M0)
    # Hauptlache aus wenigen flachen Kissen, dazu ausgezogene Zungen und einzelne Spritzer am Rand
    for mx,my in M0:
        U=X-mx+dx;V_=Y-my+dy
        for i in range(r.integers(4,6)):
            a=r.uniform(0,6.28);d=r.uniform(.05,.42);f+=np.exp(-(((U-np.cos(a)*d)/r.uniform(.36,.54))**2+((V_-np.sin(a)*d*.8)/r.uniform(.24,.36))**2))
        for _ in range(2):
            a=r.uniform(0,6.28);c,s=np.cos(a),np.sin(a);p,q=U*c+V_*s-.4,-U*s+V_*c;f+=.8*np.exp(-((p/.34)**2+(q/.07)**2))
    M=(f>.62)
    for _ in range(r.integers(4,7)):
        a=r.uniform(0,6.28);d=r.uniform(.62,.8);n=abs(np.cos(a))+abs(np.sin(a));k=r.uniform(.03,.085);mx,my=M0[int(r.integers(len(M0)))];M|=(((X-mx-np.cos(a)/n*d)/(k*1.7))**2+((Y-my-np.sin(a)/n*d)/k)**2)<1
    M=cv2.GaussianBlur((M&(raute(M0)<1.12)).astype(np.float32),(0,0),11);A=np.clip((M-.5)*13+.5,0,1);D=cv2.distanceTransform((M>.5).astype(np.uint8),cv2.DIST_L2,5)/Q
    # Wölbung am Rand: Licht von oben links, dunkle Kante unten, heller Saum innen
    hoehe=cv2.GaussianBlur(np.clip(D/9,0,1)**.6,(0,0),4);gx=cv2.Sobel(hoehe,cv2.CV_32F,1,0,ksize=5);gy=cv2.Sobel(hoehe,cv2.CV_32F,0,1,ksize=5);k=np.abs(np.concatenate([gx,gy])).max();gx/=k;gy/=k
    licht=np.clip(gx*.55+gy*1.0,0,1);dunkel=np.clip(-gy*1.0-gx*.3,0,1);v=np.clip((yy/h-.28)/.46,0,1)[...,None]
    rgb=np.array([60,150,246],np.float32)*(1-v)+np.array([36,212,255],np.float32)*v
    glanz=np.clip((rausch(r,4)+rausch(r,9)*.5-.1)/.22,0,1)*np.clip((D-5)/8,0,1);rgb=rgb*(1-glanz[...,None]*.3)+np.array([150,226,255],np.float32)*glanz[...,None]*.3
    rgb=rgb*(1-dunkel[...,None]*.5)+np.array([10,64,160],np.float32)*dunkel[...,None]*.5
    saum=np.exp(-((D-2.4)/1.3)**2)*(.35+.65*np.clip(licht*2.4,0,1));rgb=rgb*(1-saum[...,None]*.75)+np.array([206,244,255],np.float32)*saum[...,None]*.75
    # Glanzflecken: kurze weiße Striche nah am oberen Rand
    G=np.zeros((h,w),np.float32);c=np.argwhere((D>4.5)&(D<9)&(licht>.12))
    for i in r.choice(len(c),min(len(c),int(r.integers(4,8))),replace=False):
        b,a=c[i];cv2.ellipse(G,(int(a),int(b)),(int(r.uniform(4,15)*Q*.6),int(r.uniform(1.4,2.6)*Q*.7)),float(r.uniform(-12,12)),0,360,1.,-1,cv2.LINE_AA)
    G=cv2.GaussianBlur(G,(0,0),1.6)*A;rgb=rgb*(1-G[...,None])+255*G[...,None]
    # Durchscheinend: in der Mitte sieht man den Boden, Rand und Glanz sind kräftiger
    a=A*np.clip(.5+.32*np.exp(-D/5)+.3*saum+.12*glanz+.5*G,0,.95);sch=np.clip(cv2.GaussianBlur(A,(0,0),16)-A,0,1)*.34
    n=np.maximum(a+sch*(1-a),1e-4);rgb=(rgb*a[...,None]+np.array([8,24,44],np.float32)*(sch*(1-a))[...,None])/n[...,None]
    p=cv2.resize(np.dstack([rgb*n[...,None],n*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
if __name__=='__main__':
    def ab(b,n):b.save(ZIEL/n,quality=82,alpha_quality=82,method=6)
    ab(bogen(pfuetze,EINS,8,301,0),'pfuetzen.webp');feld(636,340,2.1);ab(bogen(pfuetze,ZWEI,4,801,0),'pfuetzen2.webp')
