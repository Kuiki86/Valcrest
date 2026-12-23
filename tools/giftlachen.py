# Giftlachen für das Feld der Giftschwaden (eigene Zeichnung): flache grüne Schlieren mit ausgezogenen Fingern und Blasen.
# Aufruf: python3 tools/giftlachen.py (braucht numpy, opencv-python, Pillow); schreibt nach assets/combat2/effects
# giftlachen.webp (Bogen 2 x 4) und giftlachen2.webp (Bogen 2 x 2, verbundene Lachen über zwei Nachbarfelder)
import numpy as np,cv2
import pfuetzen as P
F3=lambda c:np.array(c,np.float32)
def misch(a,f,m):return a*(1-m[...,None])+f*m[...,None]
def lache(r,M0=P.EINS):
    X,Y,w,h,Q=P.X,P.Y,P.w,P.h,P.Q;dx=P.rausch(r,3)*.16;dy=P.rausch(r,3)*.12;U=X+dx;V=Y+dy;f=P.steg(U,V,M0)*1.1
    # waagerechte Finger um eine Mitte
    for mx,my in M0:
        U=(X-mx)/1.32+mx+dx;V=(Y-my)/1.42+my+dy;f=f+.95*np.exp(-(((U-mx)/.4)**2+((V-my)/.33)**2));n=int(r.integers(4,6))
        for i in range(n):
            cy=my+(i-(n-1)/2)*.56/(n-1)*1.15+r.uniform(-.04,.04);l=(.66-abs(cy-my))*r.uniform(.62,1);cx=mx+r.uniform(-.3,.3);f=np.maximum(f,1.25*np.exp(-(np.clip((np.abs(U-cx)-l*.62)/.17,0,9)**2+((V-cy)/r.uniform(.085,.12))**2)))
    M=f>.62
    for _ in range(int(r.integers(3,6))):
        mx,my=M0[int(r.integers(len(M0)))];a=r.uniform(0,6.28);n=abs(np.cos(a))+abs(np.sin(a));d=r.uniform(.8,.95);k=r.uniform(.024,.044);M|=((np.clip(np.abs(X-mx-np.cos(a)/n*d)-k*2.2,0,9)/k)**2+((Y-my-np.sin(a)/n*d)/k)**2)<1
    g=lambda b,s,k=12:np.clip((cv2.GaussianBlur(b.astype(np.float32),(0,0),s)-.5)*k+.5,0,1);A=g(M&(P.raute(M0)<1.24),9);B=(A>.5).astype(np.uint8);D=cv2.distanceTransform(B,cv2.DIST_L2,5)/Q
    # Grün nach Petrol, quer verlaufend; dunkle Unterlippe, helle Fläche mit feiner Innenlinie
    a=r.uniform(-.5,.5)+(3.14 if r.random()<.5 else 0);v=np.clip(.30+.62*(np.cos(a)*X/np.abs(X).max()*1.5+np.sin(a)*Y)+P.rausch(r,4)*.5,0,1);v=v*v*(3-2*v);rgb=misch(np.zeros((h,w,3),np.float32)+F3([146,222,52]),F3([22,124,98]),v*.92);rgb=misch(rgb,F3([204,246,104]),np.clip((P.rausch(r,5)-.08)/.2,0,1)*(1-v)*.4)
    lippe=np.clip(B-np.roll(B,-5*Q//2,0)*1.,0,1);lippe=cv2.GaussianBlur(lippe.astype(np.float32),(0,0),1.5);rgb=misch(rgb,F3([20,84,52]),np.clip(lippe,0,1)*.85);rgb=misch(rgb,F3([44,132,58]),np.exp(-((D-6.2)/.75)**2)*.75*(1-lippe));kante=np.clip(np.roll(B,5,0)*-1.+B,0,1).astype(np.float32);rgb=misch(rgb,F3([214,252,140]),cv2.GaussianBlur(kante,(0,0),1.5)*.75)
    # Blasen: kleine Kuppeln mit Lichtpunkt
    c=np.argwhere(D>7)
    for i in r.choice(len(c),min(len(c),int(r.integers(7,12))*len(M0)),replace=False):
        by,bx=c[i];R=r.uniform(2.2,6.2)*Q*min(1,D[by,bx]/11);x0,x1,y0,y1=int(max(0,bx-R*2)),int(bx+R*2),int(max(0,by-R*2)),int(by+R*2);t=np.s_[y0:y1,x0:x1];yy,xx=np.mgrid[0:h,0:w][0][t],np.mgrid[0:h,0:w][1][t];d=np.sqrt(((xx-bx)/R)**2+((yy-by)/(R*.78))**2);K=np.clip((1-d)*R/1.5,0,1).astype(np.float32);l=np.clip(1-np.sqrt(((xx-bx+R*.3)/R)**2+((yy-by+R*.34)/R)**2),0,1).astype(np.float32);s=rgb[t];s=misch(s,F3([18,86,48]),np.clip((1.32-np.sqrt(((xx-bx)/R)**2+((yy-by-R*.2)/(R*.8))**2))*2,0,1).astype(np.float32)*.5);s=misch(s,misch(np.zeros_like(s)+F3([84,176,54]),F3([226,255,150]),l),K);rgb[t]=misch(s,F3([255,255,240]),np.clip((.24-np.sqrt(((xx-bx+R*.36)/R)**2+((yy-by+R*.36)/R)**2))*R/1.2,0,1).astype(np.float32))
    al=A*.93;sch=np.clip(cv2.GaussianBlur(A,(0,0),16)-A,0,1)*.42;n=np.maximum(al+sch*(1-al),1e-4);rgb=(rgb*al[...,None]+F3([10,46,20])*(sch*(1-al))[...,None])/n[...,None]
    p=cv2.resize(np.dstack([rgb*n[...,None],n*255]).astype(np.float32),(P.W,P.H),interpolation=cv2.INTER_AREA);q=p[...,3:]/255.;p[...,:3]=np.where(q>.004,p[...,:3]/np.maximum(q,.004),0);return np.clip(p,0,255).astype(np.uint8)
if __name__=='__main__':
    ab=lambda b,n:b.save(P.ZIEL/n,quality=82,alpha_quality=82,method=6);ab(P.bogen(lache,P.EINS,8,1201,0),'giftlachen.webp');P.feld(636,340,2.1);ab(P.bogen(lache,P.ZWEI,4,1501,0),'giftlachen2.webp')
