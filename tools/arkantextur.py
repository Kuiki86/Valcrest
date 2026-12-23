# Boden der arkanen Entladung (eigene Zeichnung): geborstene Platten über blauem Licht, dazu Runen und Bannkreise; zwei von acht Bildern
# mit Runen, fünf mit lila Erdrissen von klein bis riesig. Bogen 2 x 8: Reihen 1-4 Boden, Reihen 5-8 nur das Leuchten derselben Bilder.
# Aufruf: python3 tools/arkantextur.py (braucht numpy, opencv-python, Pillow); schreibt assets/combat2/effects/arkan.webp
import pathlib,numpy as np,cv2
from PIL import Image
W,H,Q=448,240,3;w,h=W*Q,H*Q
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=(xx/w-.5)*2*1.48;Y=(yy/h-.5)*2*1.48      # Feldraute: |X|+|Y| <= 1
BLAU,WEISS,LILA=np.array([28,176,250],np.float32),np.array([206,248,255],np.float32),np.array([170,66,255],np.float32)
def rausch(r,n):
    q=r.random((n+3,n*2+3)).astype(np.float32);return cv2.resize(q,(w,h),interpolation=cv2.INTER_CUBIC)-.5
def misch(a,f,m):return a*(1-m[...,None])+f*m[...,None]
def zellen(r,n,U,V,m):
    g=int(np.ceil(np.sqrt(n)));P=[((i+.5+r.uniform(-.42,.42))/g*2*m-m,(j+.5+r.uniform(-.42,.42))/g*2*m-m) for i in range(g) for j in range(g)]
    a=np.full((h,w),9.,np.float32);b=a.copy();k=np.zeros((h,w),np.int32)
    for i,(p,q) in enumerate(P):
        d=np.sqrt((U-p)**2+(V-q)**2);n1=d<a;b=np.where(n1,a,np.minimum(b,d));k=np.where(n1,i,k);a=np.where(n1,d,a)
    return b-a,k,P
def px(a,b):return int((a/2.96+.5)*w*16),int((b/2.96+.5)*h*16)
def linie(B,P,d,c=1.):cv2.polylines(B,[np.array([px(*p) for p in P],np.int32)],False,c,max(1,int(d)),cv2.LINE_AA,4)
def kreis(B,m,r0,d,von=0,bis=6.2832):linie(B,[(m[0]+np.cos(a)*r0,m[1]+np.sin(a)*r0) for a in np.linspace(von,bis,72)],d)
# Frei erfundene Zeichen aus Dreiecken, Rauten und Balken, je in [-1,1]
ZEICHEN=[[[(0,-1),(.7,.1),(-.7,.1),(0,-1)],[(0,.1),(0,1)],[(-.45,.7),(.45,.7)]],[[(-.7,-.45),(0,-1),(.7,-.45)],[(-.7,.05),(0,-.5),(.7,.05)],[(0,.15),(.4,.58),(0,1),(-.4,.58),(0,.15)]],[[(0,-.8),(.55,0),(0,.8),(-.55,0),(0,-.8)],[(-1,0),(1,0)],[(-.95,-.3),(-.95,.3)],[(.95,-.3),(.95,.3)]],
 [[(-.65,-1),(.65,-1),(-.65,.55),(.65,.55),(-.65,-1)],[(-.8,1),(.8,1)]],[[(0,-1),(0,1)],[(-.42,-.6),(0,-1),(.42,-.6)],[(-.42,.6),(0,1),(.42,.6)],[(0,-.32),(.42,0),(0,.32),(-.42,0),(0,-.32)]],[[(-.7,-.9),(.7,-.9),(.45,-.1),(-.45,-.1),(-.7,-.9)],[(0,-.1),(0,1)],[(0,.45),(.6,.9)],[(0,.45),(-.6,.9)]]]
def rune(B,z,m,g,a,d,offen=0):
    # offen: Strich als Doppelkontur wie eingemeißelt
    c,s=np.cos(a),np.sin(a);L=[[(m[0]+(e*c-f*s)*g,m[1]+(e*s+f*c)*g) for e,f in l] for l in ZEICHEN[z]];T=np.zeros((h,w),np.float32)
    for l in L:linie(T,l,d)
    if offen:
        I=np.zeros((h,w),np.float32)
        for l in L:linie(I,l,offen)
        T*=1-I
    np.maximum(B,T,out=B)
def ring(r,B,m,R,n,strahl):
    # unterbrochener Doppelring, Zeichen dazwischen, innen ein Sechseck mit Achsen und Pfeilspitzen
    a0=r.uniform(0,6.28)
    for q,d in((R,6),(R*.93,4)):
        for i in range(n):kreis(B,m,q,d,a0+i*6.2832/n+.05,a0+(i+1)*6.2832/n-.05)
    kreis(B,m,R*.56,5)
    for i in range(n):a=a0+(i+.5)*6.2832/n;rune(B,int(r.integers(6)),(m[0]+np.cos(a)*R*.745,m[1]+np.sin(a)*R*.745),R*.135,a+1.571,5)
    P=lambda a,q:(m[0]+np.cos(a)*R*q,m[1]+np.sin(a)*R*q);linie(B,[P(a0+i*1.0472,.27) for i in range(7)],5)
    for i in range(strahl):a=a0+i*6.2832/strahl;linie(B,[P(a,.27),P(a,.5)],5);linie(B,[P(a-.22,.4),P(a,.55),P(a+.22,.4)],5)
def runen(r,B,k):
    if k==0:ring(r,B,(.02,-.03),.66,7,4)
    elif k==1:
        # großer Ringbogen, ein kleiner Kreis und freie Runen auf den Platten
        q=(.34,.16);ring(r,B,q,.36,5,3)
        for n,o in enumerate([(-.36,.16),(-.12,-.4),(.0,.62)]):rune(B,(k+n*2+1)%6,o,.2 if n==0 else .155,r.uniform(-.5,.5),17,9)
        c=(q[0]*2.4,q[1]*2.4);kreis(B,c,1.32,6);kreis(B,c,1.24,4)
# Erdrisse je Bild: Mitte, halbe Länge, halbe Breite, Steigung. Bild 0 und 1 tragen Runen, 3 nur blaue Spalten
RISSE={2:[(-.12,.08,.26,.06,.4)],4:[(.02,-.02,.5,.1,-.5)],5:[(-.34,-.16,.22,.05,.55),(.26,.24,.34,.085,-.25),(.36,-.3,.15,.035,.2)],6:[(0,0,.62,.16,.12)],7:[(0,.02,.74,.25,-.28)]}
def riss(r,x0,y0,l,b,dreh):
    # gezackte Öffnung, davon laufen spitze Haarrisse weg; hinten dunkle Gesteinsstufen, vorn und in Strähnen Glut
    n=max(7,int(l*24));f=lambda x:b*(1-(x/l/1.03)**2)+.012;xs=np.linspace(-l,l,n);ob=[(x0+x,y0+x*dreh-f(x)*r.uniform(.5,1.3)) for x in xs];un=[(x0+x,y0+x*dreh+f(x)*r.uniform(.5,1.3)) for x in xs];M=np.zeros((h,w),np.float32);cv2.fillPoly(M,[np.array([px(*p) for p in ob+un[::-1]],np.int32)],1.,cv2.LINE_AA,4);g=.45+.55*min(1,l/.6)
    for s in(-1,1):
        for a in np.linspace(-.75,.75,2+int(l*4)):
            x=s*l*r.uniform(.5,.95);p=np.array([x0+x,y0+x*dreh+a*b*.7]);d=(a*1.1 if s>0 else np.pi-a*1.1)+np.arctan(dreh)
            for j in range(9):
                q=p+np.array([np.cos(d),np.sin(d)])*r.uniform(.05,.1)*g;linie(M,[p,q],max(1,8*g-j));p=q;d+=r.uniform(-.55,.55)
                if j==3:linie(M,[p,p+np.array([np.cos(d+.8),np.sin(d+.8)])*.12*g],2)
    M=np.clip(M,0,1);k=min(1.25,.35+b/.2);st=np.array([r.uniform(16,46)*k for _ in range(60)])[(xx[0]/w*59).astype(int)].astype(np.float32);st=cv2.GaussianBlur(st[None],(0,0),6)[0];cy=np.where(M.max(0)>.5,np.argmax(M>.5,0),0).astype(np.float32);tiefe=np.clip((yy-cy[None])/st[None],0,1.6)
    offen=cv2.GaussianBlur(M,(0,0),3+4*k)>.55;wd=np.clip(1.15-tiefe,0,1)*M;u=np.clip((tiefe-.75)*1.1+rausch(r,16)*.9,0,1)*offen*M;return M,wd,u,np.clip(M*.16+u*.9,0,1)*np.clip(offen+.55,0,1)
def bild(k):
    r=np.random.default_rng(521+k*17);lila=k in RISSE;U=X+rausch(r,5)*.2+rausch(r,14)*.07;V=Y+rausch(r,5)*.2+rausch(r,14)*.07
    e,z,P=zellen(r,30,U,V,1.75);e2,_,_=zellen(r,170,U+rausch(r,9)*.08,V,1.75)
    spalt=np.clip(.05+.13*rausch(r,3)+.09*np.exp(-(X**2+Y**2)/.09),.018,.17);drin=np.ones((h,w),bool)
    platte=cv2.GaussianBlur(((e>spalt)&drin).astype(np.float32),(0,0),1.6);platte=np.clip((platte-.5)*4+.5,0,1)
    # Lage: weich auslaufend, außen bleiben einzelne Platten stehen
    rand=np.clip((1.22-np.abs(X)-np.abs(Y))/.26,0,1);lage=np.clip(rand*1.25,0,1)
    tief=11*Q//3+4;w0=np.zeros_like(platte)
    for s in range(2,tief,2):w0=np.maximum(w0,np.roll(platte,s,0)*(1-s/tief*.75))
    wand=np.clip(w0*(1-platte),0,1);licht=np.clip(1-platte-wand*1.05,0,1)
    # Stein: je Platte eigener Ton und eigene Neigung, Kante oben hell, unten dunkel, feine Risse und Poren
    ton=np.array([r.uniform(.78,1.25) for _ in P],np.float32)[z];nx=np.array([r.uniform(-1,1) for _ in P],np.float32)[z];ny=np.array([r.uniform(-1,1) for _ in P],np.float32)[z];mx=np.array([p for p,_ in P],np.float32)[z];my=np.array([q for _,q in P],np.float32)[z]
    v=ton*(1+.5*((U-mx)*nx+(V-my)*ny))*(1+rausch(r,20)*.35+rausch(r,60)*.3);hoch=cv2.GaussianBlur(platte,(0,0),4);gy=cv2.Sobel(hoch,cv2.CV_32F,0,1,ksize=5);gx=cv2.Sobel(hoch,cv2.CV_32F,1,0,ksize=5);kk=np.abs(gy).max()
    rgb=np.array([62,64,80],np.float32)*v[...,None];kante=np.clip((gy*.9+gx*.4)/kk,-1,1);rgb*=(1+1.5*np.clip(kante,0,1)-.75*np.clip(-kante,0,1))[...,None]
    fein=np.exp(-(e2/.013)**2)*np.clip((rausch(r,6)+.2)/.2,0,1);rgb=misch(rgb,np.array([16,16,24],np.float32),fein*.8);hell=np.exp(-((np.roll(e2,-3,0))/.012)**2)*np.clip((rausch(r,6)+.1)/.2,0,1);rgb=misch(rgb,np.array([112,116,140],np.float32),hell*.22*(1-fein))
    rgb=misch(rgb,np.array([20,22,34],np.float32)*(.7+.6*np.clip(rausch(r,40)+.5,0,1))[...,None],wand)
    # Licht aus der Tiefe: im Spalt am hellsten, streift Wände und Plattenkanten
    kern=np.exp(-(e/np.maximum(spalt*.42,.008))**2)*licht;G=np.clip(licht*(.75+.6*rausch(r,8)),0,1);halo=cv2.GaussianBlur(licht*drin,(0,0),13);farbe=misch(np.zeros((h,w,3),np.float32)+BLAU*np.array([.7,.8,.95],np.float32),WEISS,np.clip(kern,0,1)*.85)
    Z=np.zeros((h,w),np.float32)
    runen(r,Z,k);Z=cv2.GaussianBlur(Z,(0,0),1.1)*np.clip(1.15+rausch(r,9)*.9,.45,1)*(platte*.92+.08)
    L=np.clip(G+Z,0,1);farbe=misch(farbe,np.array([120,222,255],np.float32),Z);T=np.zeros((h,w),np.float32);daempf=1.
    if lila:
        E=[riss(r,*q) for q in RISSE[k]];M,wd,u,glut=(np.maximum.reduce([e[i] for e in E]) for i in range(4));daempf={2:.85,4:.7,5:.7}.get(k,.5);innen=misch(np.zeros((h,w,3),np.float32)+np.array([44,10,82],np.float32),LILA,np.clip(u*1.2,0,1));innen=misch(innen,np.array([246,206,255],np.float32),np.clip((u-.7)*1.6,0,1)*.8*(1-wd))
        rgb=misch(rgb,innen*(1-wd*.55)[...,None],M);L=np.clip(np.maximum(L*daempf,Z*.85)*(1-M),0,1);T=glut;saum=np.clip(np.roll(M,4,0)-M,0,1);rgb=misch(rgb,np.array([150,150,176],np.float32),saum*.5)
    out=misch(rgb,farbe,np.clip(L*1.05,0,1)*(1-T));hl=np.clip(halo*2.1,0,1)*(daempf if lila else 1)*platte;out=out+BLAU*hl[...,None]*.4+LILA*(cv2.GaussianBlur(T,(0,0),16)*.55*(1-T))[...,None]
    a=np.clip(np.maximum(np.maximum(platte,wand),np.clip(licht,0,1)*.96)*lage,0,1);a=np.maximum(a*np.clip(rand*2,0,1),0)
    # Leuchten allein, mit weichem Hof
    l=np.clip(L+cv2.GaussianBlur(L,(0,0),9)*.8,0,1)*lage;t=np.clip(T+cv2.GaussianBlur(T,(0,0),14)*.9,0,1)*lage;s=np.maximum(l+t,1e-4);fl=(misch(np.zeros((h,w,3),np.float32)+BLAU,WEISS,np.clip(kern+Z*.5,0,1)*.8)*l[...,None]+misch(np.zeros((h,w,3),np.float32)+LILA,np.array([240,200,255],np.float32),np.clip(T-.6,0,1))*t[...,None])/s[...,None]
    def fertig(c,a):
        p=cv2.resize(np.dstack([np.clip(c,0,255)*a[...,None],a*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
    return fertig(out,a),fertig(fl,np.clip(l+t,0,1))
if __name__=='__main__':
    B=np.zeros((H*8,W*2,4),np.uint8)
    for k in range(8):
        for j,b in enumerate(bild(k)):y=(k//2+j*4)*H;B[y:y+H,k%2*W:(k%2+1)*W]=b
    Image.fromarray(B).save(pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects/arkan.webp',quality=74,alpha_quality=70,method=6)
