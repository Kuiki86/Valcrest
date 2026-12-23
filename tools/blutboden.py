# Boden der Blutranken (eigene Zeichnung): rotes Zellgeflecht aus Bläschen und Membranfäden, darüber ein Netz dünner Ranken (Bogen 2 x 2),
# und die glühenden Geschwülste (zwei Bilder nebeneinander).
# Aufruf: python3 tools/blutboden.py (braucht numpy, opencv-python, Pillow); schreibt blutboden.webp und bluttumor.webp nach assets/combat2/effects
import numpy as np,cv2
from PIL import Image
import dampfboden as D
from dampfboden import X,Y,W,H,w,h,Q,F3,rausch,misch,gang,zellen,px
def rampe(t):
    K=F3([[30,3,8],[92,8,16],[158,18,22],[222,58,30],[255,136,62],[255,214,140]]);p=np.linspace(0,1,len(K));return np.dstack([np.interp(t,p,K[:,i]) for i in range(3)]).astype(np.float32)
def boden(k):
    r=np.random.default_rng(611+k*37);rad=np.sqrt(X**2+Y**2);U=X+rausch(r,6)*.22+rausch(r,16)*.05;V=Y+rausch(r,6)*.22+rausch(r,16)*.05
    # Membranfäden: Zellgrenzen in drei Größen, weich und unterschiedlich kräftig
    G=np.zeros((h,w),np.float32)
    for n,b,s in((26,.022,.75),(90,.013,.6),(320,.009,.42)):
        e,_,_=zellen(r,n,U,V,1.6);G+=s*np.exp(-(e/b)**2)*np.clip(.35+rausch(r,7)*2.2,0,1)+s*.22*np.exp(-(e/(b*4))**2)
    # Bläschen: einzelne große Ringe und Trauben kleiner, jeder mit dünner heller Haut und schwachem Inneren
    R=np.zeros((h,w),np.float32);I=np.zeros((h,w),np.float32);Z=[]
    for _ in range(20):
        c=(r.uniform(-.85,.85),r.uniform(-.85,.85));
        if abs(c[0])+abs(c[1])>1.05:continue
        g=r.uniform(.06,.17);Z.append((*c,g))
        for _ in range(int(r.integers(6,16))):a=r.uniform(0,6.28);d=g*r.uniform(.3,1.7);Z.append((c[0]+np.cos(a)*d,c[1]+np.sin(a)*d,g*r.uniform(.12,.5)))
    for a,b,g in Z:
        m=px(a,b);ax=(int(g/2.96*w*16),int(g/2.96*h*16));L=np.zeros((h,w),np.float32);cv2.ellipse(L,m,ax,0,0,360,1.,max(1,int(1+g*22)),cv2.LINE_AA,4);R=np.maximum(R,L*r.uniform(.55,1));cv2.ellipse(I,m,ax,0,0,360,float(r.uniform(.1,.34)),-1,cv2.LINE_AA,4)
    R=np.maximum(R,cv2.GaussianBlur(R,(0,0),4)*.8);kern=np.zeros((h,w),np.float32)
    for a,b,g in Z:
        if g>.05 and r.random()<.6:kern=np.maximum(kern,r.uniform(.7,1)*np.exp(-(((X-a)/(g*.42))**2+((Y-b)/(g*.42))**2)))
    dicht=np.clip((rausch(r,3)*1.2+rausch(r,9)*.7+.42-.42*rad)/.5+.5,0,1);wert=np.clip(.14+.10*rausch(r,5)+G*.5+R*.52+I*.55+kern*.62,0,1)*(.55+.45*dicht);rgb=rampe(wert)*(1+rausch(r,50)*.22)[...,None]
    haut=np.clip(np.maximum(np.maximum(G*.95,R),np.maximum(I*1.4,kern)),0,1)
    # Rankennetz: viele dünne Stränge mit Schatten und Lichtkante, dichter in der Mitte
    N=np.zeros((h,w),np.float32);S=np.zeros((h,w),np.float32)
    for i in range(92):
        p=(r.normal(0,.42),r.normal(0,.42))
        if abs(p[0])+abs(p[1])>1.02:continue
        P=gang(r,p,r.uniform(0,6.28),int(r.integers(5,11)),.055,.62);c=r.uniform(.45,1);d=int(r.integers(3,6));Q1=[np.array([px(*q) for q in P],np.int32)]
        M=np.zeros((h,w),np.uint8);cv2.polylines(M,Q1,False,255,d,cv2.LINE_AA,4);m=M.astype(np.float32)/255;s=np.roll(np.roll(m,5,0),3,1);rgb=misch(rgb,F3([18,2,6]),np.clip(s-m,0,1)*.62);S=np.maximum(S,s);licht=np.clip(m-np.roll(m,2,0),0,1);t=F3([150,34,20])*c+F3([30,2,8]);rgb=misch(rgb,t,m);rgb=misch(rgb,F3([255,142,84])*c,licht*.85);N=np.maximum(N,m)
    # Ein Teil der Bläschen liegt über den Ranken
    ob=np.clip(R*1.15,0,1)*np.clip((rausch(r,4)+.12)/.15,0,1);rgb=misch(rgb,rampe(np.clip(.5+kern*.4+I*.4,0,1)),ob*.85);N=np.maximum(N,ob)
    saum=np.clip((1.24+rausch(r,8)*.4-np.abs(X)-np.abs(Y))/.24,0,1);a=saum*np.clip(np.maximum(np.maximum(haut*(.55+.45*dicht),.16+.62*dicht),np.maximum(N,S*.5)),0,.97)
    p=cv2.resize(np.dstack([np.clip(rgb,0,255)*a[...,None],a*255]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
def tumor(k):
    # Kugel aus durchscheinenden Platten mit dunklen Nähten, innen ein gelbweißes Licht; unten geht sie in Wurzeln über
    r=np.random.default_rng(83+k*7);G=200;q=3;n=G*q;y,x=(np.mgrid[0:n,0:n].astype(np.float32)/q-100)/84;y=(y+.02)/.96;d2=x*x+y*y;beule=1+.05*np.sin(np.arctan2(y,x)*5+k*2)+.03*np.sin(np.arctan2(y,x)*9+k);D2=d2/beule**2;innen=D2<1;z=np.sqrt(np.clip(1-D2,0,1));P=np.stack([x/beule,y/beule,z],-1)
    ru=lambda m:cv2.resize(r.random((m,m)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)-.5;S=r.normal(size=(150,3)).astype(np.float32);S/=np.linalg.norm(S,axis=1,keepdims=True);S=S[S[:,2]>-.35];P2=P+np.stack([ru(9),ru(9),ru(9)],-1)*.16;a=np.full((n,n),9.,np.float32);b=a.copy();c=np.zeros((n,n),np.int32)
    for i,s in enumerate(S):d=np.sqrt(((P2-s)**2).sum(-1));m=d<a;b=np.where(m,a,np.minimum(b,d));c=np.where(m,i,c);a=np.where(m,d,a)
    e=b-a;naht=np.exp(-(e/.055)**2);pl=np.array([r.uniform(-.24,.24) for _ in S],np.float32)[c];l=np.exp(-(((x+.12)/.5)**2+((y+.2)/.46)**2));t=np.clip(.36+.92*l+pl-.34*np.clip(y,0,1)+ru(26)*.22-.26*(1-z)**1.5,.05,1);rgb=rampe(t);rgb=misch(rgb,F3([112,8,10])+F3([110,34,0])*l[...,None],naht*(.9-.35*l));wulst=np.clip((np.roll(e,-4,0)-e)*9,-1,1);rgb*=(1+wulst*.3)[...,None]
    gl=np.exp(-(((x+.34)/.13)**2+((y+.52)/.07)**2));rgb=misch(rgb,F3([255,248,226]),gl*.75);rand=np.clip((1-np.sqrt(np.clip(D2,0,2)))/.03,0,1);rgb=misch(rgb,F3([40,2,6]),np.clip(1-rand*.8,0,1)*innen*.7);A=np.clip((1-np.sqrt(D2))*n*.42*.5/3+.5,0,1)
    p=cv2.resize(np.dstack([np.clip(rgb,0,255)*A[...,None],A*255]).astype(np.float32),(G,G),interpolation=cv2.INTER_AREA);al=p[...,3:]/255.;p[...,:3]=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0);return np.clip(p,0,255).astype(np.uint8)
if __name__=='__main__':
    B=np.zeros((H*2,W*2,4),np.uint8)
    for k in range(4):B[k//2*H:(k//2+1)*H,k%2*W:(k%2+1)*W]=boden(k)
    Image.fromarray(B).save(D.ZIEL/'blutboden.webp',quality=76,alpha_quality=76,method=6);Image.fromarray(np.concatenate([tumor(0),tumor(1)],1)).save(D.ZIEL/'bluttumor.webp',quality=88,alpha_quality=88,method=6)
