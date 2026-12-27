from kor import *
import os
os.makedirs('aus',exist_ok=True)
def aff(src,dst,box): # two pictures of the same heroine: only place and size differ
    x0,y0,x1,y1=box;m=np.zeros(dst.shape[:2],np.uint8);m[y0:y1,x0:x1]=255;s=cv2.SIFT_create(6000,contrastThreshold=.01);ks,ds=s.detectAndCompute(grau(src),cv2.dilate(m,np.ones((61,61))));kd,dd=s.detectAndCompute(grau(dst),m)
    g=[a for a,b in cv2.BFMatcher().knnMatch(dd,ds,k=2) if a.distance<.75*b.distance];M,ok=cv2.estimateAffinePartial2D(np.float32([kd[a.queryIdx].pt for a in g]),np.float32([ks[a.trainIdx].pt for a in g]),ransacReprojThreshold=4,maxIters=20000);print('gleich',len(g),int(ok.sum()),M.round(3).tolist())
    Y,X=np.mgrid[0:1536,0:1024];return (M[0,0]*X+M[0,1]*Y+M[0,2]).astype(np.float32),(M[1,0]*X+M[1,1]*Y+M[1,2]).astype(np.float32)
def misch(a,b,w): # w=1 takes b; premultiplied
    w=w[...,None].astype(np.float32);pa=np.dstack([a[...,:3]*(a[...,3:]/255.),a[...,3]]);pb=np.dstack([b[...,:3]*(b[...,3:]/255.),b[...,3]]);p=pa*(1-w)+pb*w;al=np.maximum(p[...,3:],1);return np.uint8(np.clip(np.dstack([p[...,:3]/al*255,p[...,3]]),0,255))
def weich(m,s):return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def rampe(y0,y1):return np.tile(np.clip((np.arange(1536)-y0)/(y1-y0),0,1)[:,None],(1,1024)).astype(np.float32)
def kasten(*b):
    m=np.zeros((1536,1024),bool)
    for x0,y0,x1,y1 in b:m[y0:y1,x0:x1]=True
    return m
def hsv(q):return cv2.cvtColor(q[...,:3],cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
def fuell(q,m,r=6): # skin over removed cloth, with the fine grain of the painting
    f=cv2.inpaint(q[...,:3],np.uint8(m)*255,r,cv2.INPAINT_TELEA).astype(np.float32);k=cv2.GaussianBlur(f,(0,0),3);w=weich(m,1.2)[...,None];rng=np.random.default_rng(3);n=cv2.GaussianBlur(rng.normal(0,1,m.shape).astype(np.float32),(0,0),.9)[...,None]*3.5
    o=q.copy();mm=m[...,None];o[...,:3]=np.uint8(np.clip(np.where(mm,k+n,q[...,:3]),0,255));return o
def leg(basis,stoff,a,schatten=None): # cloth over skin, with its own contact shadow
    o=basis[...,:3].astype(np.float32)
    if schatten is not None:o*=schatten[...,None]
    a=a[...,None];o=o*(1-a)+stoff[...,:3]*a;al=np.maximum(basis[...,3].astype(np.float32),255*a[...,0]*(stoff[...,3]/255.));return np.uint8(np.clip(np.dstack([o,al]),0,255))
def schatten(q,haut,r=9):
    l=q[...,:3].mean(2).astype(np.float32);w=weich(haut,16);g=cv2.GaussianBlur(l*haut,(0,0),16)/np.maximum(w,.02);s=np.clip(l/np.maximum(g,1),.45,1);nah=cv2.dilate(np.uint8(~haut),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2));return cv2.GaussianBlur(np.where(haut&(nah>0),s,1).astype(np.float32),(0,0),1)
def frei(q,v=9): # the brunette's pictures stand on black: cut the outside away
    d=np.uint8(q[...,:3].max(2)<=v);d[q[...,3]<20]=1;n,l=cv2.connectedComponents(d,connectivity=4);r=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]);ks=np.bincount(l.ravel())>1500;a=(np.isin(l,r)|ks[l])&(d>0);o=q.copy();o[...,3]=np.uint8(255*np.clip((weich(~a,.8)-.45)/.5,0,1));return o
def neutral(q,v0=118,b=34,c=52): # black cloth, not brown shadow
    p=q[...,:3].astype(np.float32);return np.clip((v0-p.max(2))/b,0,1)*np.clip((c+14-(p.max(2)-p.min(2)))/14,0,1)*(q[...,3]/255.)
XS=np.arange(1024)[None];YS=np.arange(1536)[:,None]
def rand(a):return np.maximum(a,cv2.GaussianBlur(cv2.dilate(a.astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))),(0,0),.8)).astype(np.float32)
def loecher(a,box,zu=0): # close holes in the cloth mask inside box
    m=np.uint8(a>.4)*np.uint8(kasten(box))
    if zu:m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(zu,zu)))
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);o=np.zeros_like(m);cv2.drawContours(o,c,-1,1,-1);return np.maximum(a,weich(o,.6)*(o>0)).astype(np.float32)
def zwischen(l,r): # 1 between two border lines, points (y,x)
    y=np.arange(1536);lo=np.interp(y,*zip(*l))[:,None];hi=np.interp(y,*zip(*r))[:,None];return ((XS>lo)&(XS<hi)).astype(np.float32)
