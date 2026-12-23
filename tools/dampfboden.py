# Boden der Dampffelder (eigene Zeichnung): ausgedörrte, rissige Erde mit dunklen Spalten, in deren Mitte es rot glüht (Bogen 2 x 2),
# und das geborstene Rohr, aus dem der Strahl kommt (zwei Bilder nebeneinander).
# Aufruf: python3 tools/dampfboden.py (braucht numpy, opencv-python, Pillow); schreibt dampfboden.webp und dampfrohr.webp nach assets/combat2/effects
import pathlib,numpy as np,cv2
from PIL import Image
ZIEL=pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects';W,H,Q=448,240,3;w,h=W*Q,H*Q
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=(xx/w-.5)*2*1.48;Y=(yy/h-.5)*2*1.48      # Feldraute: |X|+|Y| <= 1
F3=lambda c:np.array(c,np.float32)
def rausch(r,n,g=None):
    q=r.random((n+3,n*2+3)).astype(np.float32);return cv2.resize(q,g or (w,h),interpolation=cv2.INTER_CUBIC)-.5
def misch(a,f,m):return a*(1-m[...,None])+f*m[...,None]
def zellen(r,n,U,V,m=1.75):
    g=int(np.ceil(np.sqrt(n)));a=np.full((h,w),9.,np.float32);b=a.copy();k=np.zeros((h,w),np.int32)
    for i in range(g*g):
        p,q=(((i%g)+.5+r.uniform(-.42,.42))/g*2-1)*m,(((i//g)+.5+r.uniform(-.42,.42))/g*2-1)*m;d=np.sqrt((U-p)**2+(V-q)**2);n1=d<a;b=np.where(n1,a,np.minimum(b,d));k=np.where(n1,i,k);a=np.where(n1,d,a)
    return b-a,k,g*g
px=lambda a,b:(int((a/2.96+.5)*w*16),int((b/2.96+.5)*h*16))
def keil(B,P,D):      # Linienzug, der von D[0] auf D[1] Dicke zuläuft (Feldmaß)
    P=np.array(P,np.float32);n=len(P);t=np.gradient(P,axis=0);t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-5);N=np.stack([-t[:,1],t[:,0]],1);d=np.linspace(D[0],D[1],n)[:,None]
    cv2.fillPoly(B,[np.array([px(*p) for p in np.concatenate([P+N*d,(P-N*d)[::-1]])],np.int32)],1.,cv2.LINE_AA,4)
def gang(r,p,a,n,s,k=.45):
    L=[tuple(p)]
    for _ in range(n):p=(p[0]+np.cos(a)*s*r.uniform(.7,1.3),p[1]+np.sin(a)*s*r.uniform(.7,1.3));L.append(p);a+=r.uniform(-k,k)
    return L
def boden(k):
    r=np.random.default_rng(131+k*23);U=X+rausch(r,7)*.16+rausch(r,18)*.05;V=Y+rausch(r,7)*.16+rausch(r,18)*.05;e,z,n=zellen(r,34,U,V);e2,z2,n2=zellen(r,260,U,V)
    ton=np.array([r.uniform(.9,1.1) for _ in range(n)],np.float32)[z]*np.array([r.uniform(.94,1.06) for _ in range(n2)],np.float32)[z2]*(1+rausch(r,14)*.22+rausch(r,70)*.16);rad=np.sqrt(X**2+Y**2);rgb=F3([204,160,100])*(ton*np.clip(1.12-.42*rad,.5,1.1))[...,None]
    tinte=F3([30,24,26]);oben=np.clip(1-np.abs(np.roll(e,-3,0)-.02)/.02,0,1);rgb=misch(rgb,F3([238,204,148]),oben*.35)
    rgb=misch(rgb,tinte,np.exp(-(e2/.011)**2)*np.clip((rausch(r,6)+.16)/.2,0,1)*.72);rgb=misch(rgb,tinte,np.clip((.02+.03*np.clip(rausch(r,5)+.1,0,1)-e)/.012,0,1)*.95)
    # Hauptspalten: dicke Arme aus der Mitte, mit Dornen; Seitenwand heller, innen Tuschestriche und rote Glut
    M=np.zeros((h,w),np.float32);a0=r.uniform(0,6.28);n=int(r.integers(4,6));m=(r.uniform(-.1,.1),r.uniform(-.08,.08))
    for i in range(n):
        L=gang(r,m,a0+i*6.283/n+r.uniform(-.3,.3),9,.13);keil(M,L,(.075,.012))
        for j in range(1,9):
            if r.random()<.75:q=L[j];a=np.arctan2(L[j][1]-L[j-1][1],L[j][0]-L[j-1][0])+r.choice([-1,1])*r.uniform(.8,1.5);keil(M,gang(r,q,a,3,r.uniform(.03,.075),.3),(.026*(1-j/12),.001))
    M=np.clip(M,0,1);D=cv2.distanceTransform((M>.5).astype(np.uint8),cv2.DIST_L2,5)/Q;rand=np.clip(np.roll(M,5,0)-0,0,1)*0+np.clip(M-np.roll(M,7,0),0,1)
    rgb=misch(rgb,F3([22,26,36]),M);rgb=misch(rgb,F3([104,82,72]),rand*.85);tief=np.clip(1-rad/.62,0,1)**.8*np.clip((D-2.2)/2.5,0,1);strich=np.clip((np.sin((U*1.2-V)*150+rausch(r,9)*22)+.35)*1.6,0,1);glut=np.clip(tief*1.6,0,1)*(1-rand)*(.35+.65*strich)*np.clip((rausch(r,8)+.32)/.2,0,1)
    rgb=misch(rgb,F3([196,56,30]),glut);rgb=misch(rgb,F3([255,136,64]),np.clip(glut*1.4-.75,0,1)*np.clip((D-4)/3,0,1));hof=cv2.GaussianBlur(glut,(0,0),22);rgb=rgb+F3([120,34,10])*(hof*1.1*(1-M))[...,None]
    saum=np.clip((1.2+rausch(r,9)*.34-np.abs(X)-np.abs(Y))/.26,0,1);a=np.zeros((h,w),np.float32)
    # Fleckenweise mit dem Untergrund verschmelzen: mal deckt die Erde, mal scheint das Pflaster durch; Spalten halten länger als die Erde
    fl=np.clip((rausch(r,3)*1.1+rausch(r,7)*.75+rausch(r,20)*.3+[.12,.02,.2,-.04][k])/.34+.5,0,1);fl=fl*fl*(3-2*fl);riss=np.maximum(M,np.clip((.022-e)/.012,0,1)*.7);a=saum*np.clip(np.maximum(.04+.84*fl,riss*(.5+.5*fl)*np.clip(1.25-rad*.75,.25,1)),0,1)
    p=cv2.resize(np.dstack([np.clip(rgb,0,255)*a[...,None],a*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
def rohr(k):
    # Zylinder schräg aus dem Boden: Achse von (cx,gy) nach oben rechts, Mündung als Ellipse mit gezacktem Riss, Muffe, Rost, Steine am Fuß
    r=np.random.default_rng(71+k*5);G=240;q=3;n=G*q;y,x=np.mgrid[0:n,0:n].astype(np.float32)/q;nei=[.42,.3][k];d=np.array([np.sin(nei),-np.cos(nei)]);c=np.array([92.,196.]);R=34.;L0=[112.,92.][k]
    s=(x-c[0])*d[0]+(y-c[1])*d[1];t=((x-c[0])*-d[1]+(y-c[1])*d[0])/R;ra=lambda m:cv2.resize(r.random((m,m)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)-.5
    zack=lambda:np.interp(t,np.sort(np.r_[-1,1,r.uniform(-.92,.92,8)]),np.where(np.arange(10)%2,1,-1)*r.uniform(1,15,10)+r.uniform(-7,6,10)).astype(np.float32);wu=np.sqrt(np.clip(1-t*t,0,1));vorn=L0-.42*R*wu+zack()*.9;hint=L0+.42*R*wu+zack()*.9;voll=np.abs(t)<1
    wand=voll&(s<vorn)&(s>-20);muffe=(np.abs(t)<1.2)&(np.abs(s-34+.42*R*np.sqrt(np.clip(1-(t/1.2)**2,0,1)))<9);innen=voll&(s>=vorn)&(s<hint)
    metall=lambda t:np.clip(.34+.75*np.exp(-((t+.38)/.26)**2)+.2*np.exp(-((t-.72)/.2)**2)-.3*np.clip(t,0,1),.12,1.2)
    rgb=np.zeros((n,n,3),np.float32);a=np.zeros((n,n),np.float32);rost=np.clip((ra(9)+ra(26)*.6-.02)/.16,0,1);far=misch(np.zeros((n,n,3),np.float32)+F3([122,132,142]),F3([164,84,40]),rost*.9)*(1+ra(70)*.3)[...,None]
    rgb[innen]=(F3([58,40,38])*(np.clip(1.25-(hint-s)/30,.25,1.2))[...,None])[innen];rgb[wand]=(far*metall(t)[...,None])[wand];lippe=voll&(np.abs(s-vorn)<2.6);rgb[lippe]=F3([206,200,190]);hl=voll&(np.abs(s-hint)<2.2)&(s>=vorn);rgb[hl]=F3([132,112,100])
    rgb[muffe]=(far*(metall(t/1.2)*1.12)[...,None])[muffe]
    for u in(-.85,-.3,.3,.85):b=((t-u)*R)**2+(s-34+.42*R*np.sqrt(np.clip(1-(u/1.2)**2,0,1)))**2;rgb[b<14]=F3([70,62,60]);rgb[b<5]=F3([190,184,176])
    a[innen|wand|muffe|lippe|hl]=1;K=lambda m,z:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(z,z)))
    kanten=((K(muffe,7)>0)&~muffe&wand)|((K(wand,5)>0)&innen&~lippe);rgb[kanten]=F3([24,20,24])
    # Steine und aufgeworfene Erde am Fuß
    st=[(c[0]+np.cos(v)*r.uniform(34,56),c[1]+6+np.sin(v)*r.uniform(8,17),r.uniform(9,19)) for v in np.linspace(.1,6.1,13)];st+=[(c[0]+v,c[1]+15+r.uniform(-3,5),r.uniform(12,20)) for v in(-28,-8,14,32)]
    for mx,my,g in sorted(st,key=lambda e:e[1]):
        m=int(r.integers(5,8));P=[(mx+np.cos(v)*g*r.uniform(.75,1.15),my+np.sin(v)*g*.68*r.uniform(.75,1.15)) for v in np.linspace(0,6.283,m,False)];f=lambda P:[np.array([[int(u*q*16),int(v*q*16)] for u,v in P],np.int32)];cv2.fillPoly(a,f(P),1.,cv2.LINE_AA,4);gr=r.uniform(.72,1.05);cv2.fillPoly(rgb,f(P),tuple(float(v*gr) for v in(120,88,56)),cv2.LINE_AA,4);O=[(mx+(u-mx)*.72-g*.1,my+(v-my)*.6-g*.2) for u,v in P];cv2.fillPoly(rgb,f(O),tuple(float(v*gr) for v in(206,162,104)),cv2.LINE_AA,4);cv2.polylines(rgb,f(P),True,(26.,21.,24.),7,cv2.LINE_AA,4);cv2.polylines(a,f(P),True,1.,7,cv2.LINE_AA,4)
    um=(K(a>.5,11)>0)&(a<.5);rgb[um]=F3([22,19,24]);a[um]=1;a=np.clip(cv2.GaussianBlur(a,(0,0),1.2),0,1);p=cv2.resize(np.dstack([rgb.clip(0,255)*a[...,None],a*255]).astype(np.float32),(G,G),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0)
    m=c+d*L0;return np.clip(p,0,255).astype(np.uint8),(round(float(m[0]/G),3),round(float(m[1]/G),3),round(float(nei),3))
if __name__=='__main__':
    B=np.zeros((H*2,W*2,4),np.uint8)
    for k in range(4):B[k//2*H:(k//2+1)*H,k%2*W:(k%2+1)*W]=boden(k)
    Image.fromarray(B).save(ZIEL/'dampfboden.webp',quality=78,alpha_quality=78,method=6);A=[rohr(k) for k in range(2)];Image.fromarray(np.concatenate([a[0] for a in A],1)).save(ZIEL/'dampfrohr.webp',quality=86,alpha_quality=86,method=6);print('Mündungen',[a[1] for a in A])
