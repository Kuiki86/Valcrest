# Ölflecken (eigene Zeichnung, Bogen 2 x 4) und der Schillerfilm, der bei Licht durchscheint.
# Aufruf: python3 tools/oelflecken.py (braucht numpy, opencv-python, Pillow); schreibt oelflecken.webp, oelflecken2.webp (über zwei Felder) und oelschiller.webp nach assets/combat2/effects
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
def rausch(r,n,g=None):
    g=g or (w,h);q=r.random((n+3,n*2+3)).astype(np.float32);return cv2.resize(q,g,interpolation=cv2.INTER_CUBIC)-.5
def auf(a,f,m):return a*(1-m[...,None])+np.array(f,np.float32)*m[...,None]
def weich(M,s,k=10):return np.clip((cv2.GaussianBlur(M.astype(np.float32),(0,0),s)-.5)*k+.5,0,1)
def fleck(r,M0=EINS):
    # dicke, runde Lappen um eine Mitte, dazu bohnenförmige Spritzer
    dx=rausch(r,2)*.4+rausch(r,4)*.16;dy=rausch(r,2)*.24+rausch(r,4)*.1;f=steg(X+dx,Y+dy,M0)
    for mx,my in M0:
        U=(X-mx)/1.22+dx;V=(Y-my)/1.36+dy;f=f+1.1*np.exp(-((U/.5)**2+(V/.36)**2));a0=r.uniform(0,6.28);n=int(r.integers(4,6))
        for i in range(n):
            a=a0+i*6.28/n+r.uniform(-.35,.35);d=r.uniform(.42,.66);c,s=np.cos(a)*d,np.sin(a)*d*.72;f+=r.uniform(.6,.95)*np.exp(-(((U-c)/r.uniform(.2,.34))**2+((V-s)/r.uniform(.12,.2))**2))
    M=f>.6
    for _ in range(int(r.integers(2,5))):
        mx,my=M0[int(r.integers(len(M0)))];U=(X-mx)/1.22+dx;V=(Y-my)/1.36+dy;a=r.uniform(0,6.28);n=abs(np.cos(a))+abs(np.sin(a));d=r.uniform(.74,.9);k=r.uniform(.035,.1);p=r.uniform(-.5,.5);u=U-np.cos(a)/n*d;v=V-np.sin(a)/n*d;M|=((u/(k*1.8))**2+((v-p*u*u/k*.4)/k)**2)<1
    A=weich(M&(raute(M0)<1.24),13,12);B=(A>.5).astype(np.uint8);D=cv2.distanceTransform(B,cv2.DIST_L2,5)/Q
    hoehe=cv2.GaussianBlur(np.clip(D/10,0,1),(0,0),6);gy=cv2.Sobel(hoehe,cv2.CV_32F,0,1,ksize=5);gx=cv2.Sobel(hoehe,cv2.CV_32F,1,0,ksize=5);k=np.abs(np.concatenate([gx,gy])).max();unten=np.clip(-gy/k*1.5+gx/k*.35,0,1);oben=np.clip(gy/k*1.5,0,1)
    rgb=np.zeros((h,w,3),np.float32)+np.array([11,11,13],np.float32)
    # zwei graue Spiegelflächen, nach oben versetzt, mit klaren Kanten
    G1=np.roll(weich((D>7)&(D+rausch(r,3)*30>9),9),-7*Q//2,0);G2=np.roll(weich(D+rausch(r,4)*26>17,8),-5*Q,0)*G1;rgb=auf(rgb,[36,36,40],G1);rgb=auf(rgb,[56,57,64],G2*.8)
    # schmaler Glanz an der Unterkante, in Stücke gerissen und spitz auslaufend; oben nur ein Hauch
    s=np.clip((rausch(r,5)+.12)/.16,0,1);g=np.exp(-((D-3.2)/(.35+.75*s))**2)*np.clip((unten-.3)*4,0,1)*s;rgb=auf(rgb,[250,252,255],np.clip(g*1.3,0,1));rgb=auf(rgb,[120,126,142],np.exp(-((D-2)/.9)**2)*np.clip((oben-.25)*2,0,1)*.6)
    a=A*.95;sch=np.clip(cv2.GaussianBlur(A,(0,0),16)-A,0,1)*.4;n=np.maximum(a+sch*(1-a),1e-4);rgb=rgb*(a/n)[...,None]
    p=cv2.resize(np.dstack([rgb*n[...,None],n*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
def schiller():
    # eine gewundene Strömung: quer zu ihr wechselt die Schichtdicke, darüber die Farbfolge dünner Filme; feine Fäden laufen mit
    r=np.random.default_rng(41);g=(1280,800);yy,xx=np.mgrid[0:g[1],0:g[0]].astype(np.float32);u=xx/g[0];v=yy/g[1]
    q=.9*v+.4*u+.17*np.sin(u*6.2+v*3+.6)+.62*rausch(r,2,g)+.16*rausch(r,4,g)+.03*rausch(r,11,g);q-=q.min();q/=q.max()
    def faden(n):
        z=r.random(n+2);return np.interp(q*n,np.arange(n+2),z).astype(np.float32)-.5
    a,b,c=faden(26),faden(90),faden(260);t=np.clip(q*3.1+a*.3+b*.16+c*.07,0,3.4)%1
    K=np.array([[34,60,110],[36,130,226],[40,206,226],[136,222,206],[236,212,140],[246,160,110],[230,96,176],[120,96,226],[44,120,206],[34,60,110]],np.float32);bild=np.dstack([np.interp(t,np.linspace(0,1,len(K)),K[:,i]) for i in range(3)]).astype(np.float32)
    bild*=np.clip(.92+b*.45+c*.5,.4,1.3)[...,None];dunkel=np.clip((rausch(r,3,g)-.12)/.2,0,1)*.75;bild=auf(bild,[14,15,24],dunkel)
    P=r.random((g[1]//4,g[0]//4))>.9985;S=cv2.GaussianBlur(cv2.resize(P.astype(np.float32),g,interpolation=cv2.INTER_NEAREST),(0,0),1.6);bild=auf(bild,[255,255,255],np.clip(S*1.2,0,1))
    return np.clip(cv2.resize(bild,(512,320),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8)
if __name__=='__main__':
    def ab(b,n,**k):b.save(ZIEL/n,method=6,**k)
    ab(Image.fromarray(schiller()),'oelschiller.webp',quality=74);ab(bogen(fleck,EINS,8,911,0),'oelflecken.webp',quality=84,alpha_quality=84);feld(636,340,2.1);ab(bogen(fleck,ZWEI,4,611,0),'oelflecken2.webp',quality=84,alpha_quality=84)
