# The two yards of the dodge roll lesson: the painted district behind, a floor from the painted battle tiles in true perspective in front.
# python hof.py <repo> <out>
import cv2,numpy as np,sys
R,AUS=sys.argv[1],sys.argv[2];W,H=1000,1200;HOR=.27;rng=np.random.default_rng(4)
def lese(p,a=False):return cv2.imread(R+'/'+p,cv2.IMREAD_UNCHANGED if a else cv2.IMREAD_COLOR)
def platte(p,n=256):
    # the lozenge of a battle tile, straightened to a square (a little inside, without its soft rim)
    im=lese(p,True);h,w=im.shape[:2];ys,xs=np.nonzero(im[...,3]>128);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();cx,cy,rx,ry=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2*.955,(y1-y0)/2*.955
    M=cv2.getPerspectiveTransform(np.float32([[cx,cy-ry],[cx+rx,cy],[cx,cy+ry],[cx-rx,cy]]),np.float32([[0,0],[n,0],[n,n],[0,n]]));return cv2.warpPerspective(im[...,:3],M,(n,n),flags=cv2.INTER_AREA)
def boden(namen,anteile,nx=9,ny=9,n=256):
    P=[platte('assets/combat2/ground/'+x+'.webp',n) for x in namen];mitte=np.mean([p.reshape(-1,3).mean(0) for p in P[:2]],0);aus=np.zeros((ny*n,nx*n,3),np.float32);g=np.zeros((ny*n,nx*n,1),np.float32);r=26
    rampe=np.minimum(1,np.minimum(np.arange(n+2*r)+1,np.arange(n+2*r)[::-1]+1)/(2*r));m=np.outer(rampe,rampe)[...,None].astype(np.float32)
    for j in range(ny):
        for i in range(nx):
            p=P[rng.choice(len(P),p=anteile)].astype(np.float32);p=np.rot90(p,rng.integers(4)).copy();p=p+(mitte-p.reshape(-1,3).mean(0))*.7;p=cv2.copyMakeBorder(p,r,r,r,r,cv2.BORDER_REFLECT);y0,x0=j*n-r,i*n-r
            ya,xa=max(0,y0),max(0,x0);yb,xb=min(ny*n,y0+n+2*r),min(nx*n,x0+n+2*r);aus[ya:yb,xa:xb]+=(p*m)[ya-y0:yb-y0,xa-x0:xb-x0];g[ya:yb,xa:xb]+=m[ya-y0:yb-y0,xa-x0:xb-x0]
    return aus/np.maximum(g,1e-3)
def pflanze(aus,p,x,fuss,breite,ton,spiegel=False):
    # middle layer: a painted tree or bush of the battle fields behind the wall, in the light of the evening
    im=lese(p,True);ys,xs=np.nonzero(im[...,3]>20);im=im[ys.min():ys.max()+1,xs.min():xs.max()+1];im=im[:,::-1] if spiegel else im;h=round(breite*im.shape[0]/im.shape[1]);im=cv2.resize(im,(breite,h),interpolation=cv2.INTER_AREA).astype(np.float32)
    a=im[...,3:]/255;f=im[...,:3]*np.float32(ton);kante=np.clip(a-cv2.GaussianBlur(im[...,3],(0,0),5)[...,None]/255,0,1);f=f+kante*np.float32((70,120,215))*np.linspace(1.3,.2,h)[:,None,None] # a warm rim from the low sun
    x0,y0=int(x-breite/2),int(fuss-h);xa,xb,ya,yb=max(0,x0),min(W,x0+breite),max(0,y0),min(H,y0+h);s=(slice(ya-y0,yb-y0),slice(xa-x0,xb-x0));aus[ya:yb,xa:xb]=aus[ya:yb,xa:xb]*(1-a[s])+f[s]*a[s]
def baue(name,bild,schnitt,namen,anteile,kante,ton,licht,dunkel,gruen=()):
    x0,x1,y0,y1=schnitt;b=lese(bild)[y0:y1,x0:x1];ho=int(H*kante)+30;b=cv2.resize(b,(W,ho),interpolation=cv2.INTER_CUBIC);b=cv2.GaussianBlur(b,(0,0),1.1).astype(np.float32)
    F=boden(namen,anteile);n=256;fh,fw=F.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);hy=H*HOR;z=(H-hy)/np.maximum(1,Y-hy) # depth 1 at the lower edge
    u=(X-W/2)/W*z*2.9*n+fw/2;v=fh-((z-1)*3.1*n)%fh;G=cv2.remap(F,u,v%(fh-1),cv2.INTER_AREA if False else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    weit=np.clip((z-1.1)/2.2,0,1)[...,None];w=cv2.GaussianBlur(G,(0,0),1.6);G=G*(1-weit)+w*weit
    G*=np.float32(ton);G*=(.62+.50*np.exp(-(((X/W-.5)/.42)**2+((Y/H-.66)/.17)**2)))[...,None] # a pool of light where the hero stands
    G+=np.float32(licht)*(np.exp(-((X/W-.80)/.36)**2)*np.exp(-((Y/H-kante)/.13)**2))[...,None];G*=(1-.62*np.clip((Y/H-.80)/.2,0,1))[...,None]
    aus=np.zeros((H,W,3),np.float32);aus[:ho]=b;k=int(H*kante);m=np.clip((Y-k)/3,0,1)[...,None];aus=aus*(1-m)+G*m
    aus[:k]*=np.linspace(1,dunkel,k)[:,None,None]
    boden_=aus[k:].copy()
    for g in gruen:pflanze(aus,*g)
    aus[k:]=boden_
    # low wall at the end of the yard, cut from the same stones
    wh=int(H*.040);wand=cv2.resize(F[:220,:1500],(W,wh+14),interpolation=cv2.INTER_AREA)*np.float32(ton)*np.linspace(1.05,.42,wh+14)[:,None,None];oben=k-wh;aus[oben:k+14]=wand;aus[oben:oben+5]=aus[oben:oben+5]*.3+np.float32(licht)*1.6+60;aus[k+8:k+34]*=np.linspace(.38,1,26)[:,None,None]
    r=np.sqrt(((X/W-.5)/.72)**2+((Y/H-.52)/.70)**2);aus*=(1-.55*np.clip(r-.62,0,1))[...,None];aus=np.clip(aus,0,255).astype(np.uint8);aus=cv2.addWeighted(aus,1.22,cv2.GaussianBlur(aus,(0,0),2.2),-.22,0);cv2.imwrite(AUS+'/'+name+'.webp',aus,[cv2.IMWRITE_WEBP_QUALITY,84])
baue('hof_kronhuegel','img/bezirk_kronhuegel.webp',(742,1262,150,532),['cobble/02','cobble/07','cobble/03','cobble/08'],[.42,.26,.16,.16],.435,(1.02,1.12,1.30),(30,66,118),.9,[
 # the tree stands in front of the knight, of whom the wall would leave only the helmet
 ('assets/combat2/objects/bush.webp',985,545,230,(.62,.56,.74)),('assets/kampfgelaende-wege/baum_fichte.webp',852,560,285,(.66,.60,.78)),('assets/combat2/objects/bush.webp',742,540,170,(.60,.54,.72),True),('assets/combat2/objects/bush.webp',28,540,210,(.60,.54,.72)),('assets/combat2/objects/bush.webp',188,536,140,(.56,.51,.70),True)])
baue('hof_gosse','img/bezirk_gosse.webp',(330,930,60,500),['cobble/02','cobble/04','cobble/08','cobble/05'],[.42,.24,.29,.05],.435,(1.0,.96,1.06),(18,44,84),.85)
