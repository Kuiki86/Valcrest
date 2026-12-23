# Eiskristalle für vereiste Kampffelder: eigene Körper in 3D, flächig schattiert wie Comiceis, als Bogen aus 4 x 2 Bildern.
# Aufruf: python3 tools/eiskristalle.py (braucht numpy, scipy, opencv-python, Pillow); schreibt assets/combat2/effects/eiskristalle.webp
import pathlib,numpy as np,cv2
from PIL import Image
from scipy.spatial import ConvexHull
Z=256;Q=4;S=Z*Q
BL=np.array([-.55,-.5,.72]);BL=BL/np.linalg.norm(BL)          # Licht von links oben vorn
E=np.radians(33);SICHT=np.array([0,-np.cos(E),np.sin(E)])      # Blick schräg von oben, wie auf das Kampffeld
def proj(p,m):return np.array([Z/2+p[0]*m,Z*.8-(p[2]*np.cos(E)+p[1]*np.sin(E))*m])*Q
def flaechen(P,grenze=24):
    # konvexe Hülle; benachbarte Dreiecke mit fast gleicher Neigung werden zu einer großen Facette
    h=ConvexHull(P);n=h.equations[:,:3];n=n/np.linalg.norm(n,axis=1)[:,None];T=h.simplices;G=[-1]*len(T);o=[]
    fl=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)
    for a in np.argsort(-fl):
        if G[a]>=0:continue
        g=len(o);G[a]=g;st=[a];m=[a]
        while st:
            q=st.pop()
            for k in h.neighbors[q]:
                if G[k]<0 and n[k]@n[a]>np.cos(np.radians(grenze)):G[k]=g;st.append(k);m.append(k)
        N=(n[m]*fl[m][:,None]).sum(0);o.append((N/np.linalg.norm(N),[P[T[k]] for k in m],[n[k] for k in m],[T[k] for k in m]))
    return o
def saeule(r,x,y,rad,h,lx,ly,n=6,spitz=.55,kappe=.16):
    w0=r.uniform(0,2*np.pi);P=[];ax=np.array([lx,ly,1.])
    ring=lambda f,z,k:[np.array([x,y,0])+ax*z+np.array([np.cos(w0+i*2*np.pi/n)*rad*f*k[i],np.sin(w0+i*2*np.pi/n)*rad*f*k[i],0]) for i in range(n)]
    k=r.uniform(.84,1.14,n);k2=k*r.uniform(.96,1.04,n)
    x*=.8;rad*=1.14;P+=ring(.82,0,k);P+=ring(1,h*.3,k);P+=[p+np.array([0,0,r.uniform(-.09,.09)*h]) for p in ring(1.0,h*.74,k2)]
    t=ring(spitz,h,r.uniform(.8,1.2,n));m=np.array([r.uniform(-.25,.25)*rad,r.uniform(-.3,.1)*rad,0]);P+=[p+m-np.array([0,0,r.uniform(0,kappe)*h]) for p in t]
    return np.array(P)
def brocken(r,x,y,a,b,h,n=15):
    P=[]
    for _ in range(n):
        v=r.normal(size=3);v/=np.linalg.norm(v);P.append([x+v[0]*a,y+v[1]*b,max(0,h*.42+v[2]*h*.58)])
    return np.array(P)
F=[np.array(c,np.float32) for c in((24,104,206),(30,148,226),(58,190,240),(124,226,248),(206,248,253))]
def farbe(v):
    v=np.clip(v,0,1)*(len(F)-1);i=np.minimum(v.astype(int),len(F)-2);f=(v-i)[...,None];A=np.array(F);return A[i]*(1-f)+A[i+1]*f
def malen(K,m,r):
    C=np.zeros((S,S,3),np.float32);A=np.zeros((S,S),np.float32)
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32)
    # Schatten und Reif am Fuß
    P=np.concatenate(K);c=proj([P[:,0].mean(),P[:,1].min()*.4+P[:,1].mean()*.6,0],m);b=(P[:,0].max()-P[:,0].min())*m*Q*.5
    d=np.hypot((xx-c[0])/(b*1.12),(yy-c[1])/(b*.42));sh=np.clip(1.15-d,0,1)**1.4*.55;C[:]=(10,44,86);A=sh.copy()
    def leg(mask,rgb,a=1.):
        zy=np.flatnonzero(mask.max(1)>0);zx=np.flatnonzero(mask.max(0)>0)
        if not len(zy):return
        w=np.s_[zy[0]:zy[-1]+1,zx[0]:zx[-1]+1];al=(mask[w]*a).astype(np.float32);A0=A[w];n=al+A0*(1-al);c=rgb[w] if rgb.ndim==3 else rgb
        C[w]=np.where(n[...,None]>1e-4,(c*al[...,None]+C[w]*(A0*(1-al))[...,None])/np.maximum(n,1e-4)[...,None],C[w]);A[w]=n
    # hinten zuerst
    for P in sorted(K,key=lambda P:-P[:,1].mean()):
        hz=P[:,2].max();kan={}
        for n,TT,nn,II in flaechen(P):
            sicht=[k for k in range(len(TT)) if nn[k]@SICHT>.01]
            if not sicht:continue
            M=np.zeros((S,S),np.uint8);p=[]
            for k in sicht:
                q=np.array([proj(v,m) for v in TT[k]]);p.append(q);cv2.fillConvexPoly(M,np.int32(np.round(q*16)),255,cv2.LINE_AA,4)
                for e in range(3):kan.setdefault(tuple(sorted((II[k][e],II[k][(e+1)%3]))),[]).append((n,q[e],q[(e+1)%3]))
            M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))/255.;p=np.concatenate(p);V=np.concatenate([TT[k] for k in sicht])
            hell=.04+.8*max(0,n@BL)**1.15+.3*max(0,n[2])**2
            lo,hi=p.min(0),p.max(0);v=np.clip((hi[1]-yy)/max(hi[1]-lo[1],1),0,1);u=np.clip((xx-lo[0])/max(hi[0]-lo[0],1),0,1)
            fuss=np.clip(1-V[:,2].mean()/(hz*.6),0,1)
            t=hell+.3*(v-.45)-.14*fuss+.1*(u-.5)*r.choice([-1,1])
            leg(M,farbe(t).astype(np.float32))
            if hell>.4 and (hi-lo).min()>15*Q:
                w=r.uniform(.5,1.1);sv=xx*np.sin(w)+yy*np.cos(w);o=r.uniform(0,60*Q);per=r.uniform(26,44)*Q;q=((sv+o)%per)/per
                leg(M*np.clip(np.minimum(q-.12,.46-q)*60,0,1),np.array([232,253,255],np.float32),.26+.2*hell);leg(M*np.clip(np.minimum(q-.56,.66-q)*60,0,1),np.array([232,253,255],np.float32),.24)
            for _ in range(int(r.integers(2,6))):
                a,bb=r.uniform(lo,hi);R=r.uniform(.8,2.3)*Q;leg(M*np.clip((R-np.hypot(xx-a,yy-bb))/Q+.5,0,1),np.array([224,252,255],np.float32),r.uniform(.25,.6))
        # helle Kanten: zur Mitte dick, an den Enden spitz; Außenkante dunkler
        for k,L in kan.items():
            a,b=L[0][1],L[0][2];l=np.hypot(*(b-a))
            if l<4*Q or(len(L)>1 and L[0][0]@L[1][0]>.9999):continue
            nq=np.array([-(b-a)[1],(b-a)[0]])/l;M=np.zeros((S,S),np.uint8)
            if len(L)>1:
                h=max(L[0][0]@BL,L[1][0]@BL);w=(1+1.9*max(0,h))*Q;q=np.array([a,a+(b-a)*.3+nq*w*.5,a+(b-a)*.7+nq*w*.5,b,a+(b-a)*.7-nq*w*.5,a+(b-a)*.3-nq*w*.5]);cv2.fillPoly(M,[np.int32(np.round(q*16))],255,cv2.LINE_AA,4);leg(M/255.,np.array([246,254,255],np.float32),.5+.45*max(0,h))
            else:
                cv2.line(M,tuple(np.int32(a*16)),tuple(np.int32(b*16)),255,int(1.1*Q),cv2.LINE_AA,4);leg(M/255.,np.array([14,86,170],np.float32),.55)
        # Glanzpunkt an einer oberen Ecke
        g=proj(P[np.argmax(P[:,2]-P[:,0]*.5)],m);s=r.uniform(7,11)*Q;d=np.hypot(xx-g[0],yy-g[1]);leg(np.clip(1-d/s,0,1)**2,np.array([255,255,255],np.float32),.75)
        leg(np.clip(1-np.abs(xx-g[0])/(s*1.6),0,1)**2*np.clip(1-np.abs(yy-g[1])/(1.1*Q),0,1),np.array([255,255,255],np.float32),.9);leg(np.clip(1-np.abs(yy-g[1])/(s*1.6),0,1)**2*np.clip(1-np.abs(xx-g[0])/(1.1*Q),0,1),np.array([255,255,255],np.float32),.9)
    pm=cv2.resize(np.dstack([C*A[...,None],A*255]).astype(np.float32),(Z,Z),interpolation=cv2.INTER_AREA);al=pm[...,3:]/255.;pm[...,:3]=np.where(al>.004,pm[...,:3]/np.maximum(al,.004),0);return np.clip(pm,0,255).astype(np.uint8)
s=saeule;b=brocken
def bogen():
    r=np.random.default_rng(41);O=[
     ([s(r,-.2,.12,.27,1.35,-.1,0),s(r,.27,.1,.23,.95,.16,0),s(r,.04,-.24,.2,.55,.02,-.06),s(r,-.52,-.08,.15,.42,-.22,0),b(r,.55,-.16,.19,.15,.2)],112),
     ([s(r,.12,.14,.25,1.5,.12,0,5,.35),s(r,-.3,.08,.21,1.05,-.24,0,5,.35),s(r,.5,.02,.16,.8,.4,0,5,.3),s(r,-.05,-.22,.15,.6,-.06,-.1,5,.35),b(r,-.52,-.2,.2,.14,.2),b(r,.4,-.26,.17,.13,.17)],108),
     ([s(r,0,.08,.4,.85,.03,0,7,.72,.1),s(r,-.5,-.02,.21,.5,-.15,0),s(r,.48,-.04,.2,.62,.18,0),b(r,-.12,-.36,.24,.15,.22),b(r,.32,-.32,.18,.13,.18)],108),
     ([s(r,-.36,.08,.18,1.1,-.34,0,5,.22),s(r,-.04,.16,.2,1.62,.02,0,5,.2),s(r,.32,.06,.17,1.2,.32,0,5,.22),s(r,.12,-.2,.13,.66,.14,-.1,5,.24),s(r,-.2,-.18,.13,.56,-.2,-.1,5,.24)],108),
     ([b(r,0,0,.5,.36,.62,18),b(r,.5,-.18,.2,.15,.24)],118),
     ([s(r,-.14,.02,.2,.6,-.12,0),s(r,.22,-.04,.15,.4,.2,0),b(r,-.42,-.16,.15,.12,.16,12)],150),
     ([b(r,-.12,.04,.64,.36,.2,22),b(r,.34,.02,.34,.22,.34,16),b(r,.1,-.3,.22,.13,.17,12)],108),
     ([b(r,-.26,.04,.26,.2,.32),b(r,.2,.1,.2,.16,.24),b(r,.06,-.2,.15,.12,.16,12)],150)]
    B=np.zeros((Z*2,Z*4,4),np.uint8)
    for i,(K,m) in enumerate(O):B[i//4*Z:(i//4+1)*Z,i%4*Z:(i%4+1)*Z]=malen(K,m,r)
    return Image.fromarray(B)
if __name__=='__main__':
    bogen().save(pathlib.Path(__file__).resolve().parent.parent/'assets/combat2/effects/eiskristalle.webp',quality=86,alpha_quality=88,method=6)
