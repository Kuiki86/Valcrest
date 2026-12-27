# Three pictures of the blonde heroine's underwear showed other clothes than the opposite view. They are put together again
# from the author's own paintings: her skin and cloth from her other sets, the cut from the same set of the brunette.
# PAKET=<folder with w2_*.png and w3_*.png> python pfoten_vorn.py | nachtblau_hinten.py | weinrot_hinten.py  ->  ./aus/*.png
# then: KORREKTUR=<that folder> python ../waesche.py <package> --webp
import os,numpy as np,cv2
from PIL import Image
A=os.environ['PAKET']+'/'
def lade(n):
    i=Image.open(f'{A}{n}.png').convert('RGBA');return np.array(i if i.size==(1024,1536) else i.resize((1024,1536),Image.LANCZOS))
def grau(q):
    k=q[...,:3].astype(np.float32)*(q[...,3:]/255.)+120*(1-q[...,3:]/255.);return cv2.cvtColor(np.uint8(k),cv2.COLOR_RGB2GRAY)
def abbild(src,dst,box,M=None):
    """map: for each dst pixel the place in src; both wear the same set. Affine from features, then dense flow."""
    x0,y0,x1,y1=box;gs,gd=grau(src),grau(dst);m=np.zeros(gd.shape,np.uint8);m[y0:y1,x0:x1]=255;ms=cv2.dilate(m,np.ones((121,121)))
    s=cv2.SIFT_create(6000,contrastThreshold=.01);ks,ds=s.detectAndCompute(gs,ms);kd,dd=s.detectAndCompute(gd,m)
    if M is None:
     g=[a for a,b in cv2.BFMatcher().knnMatch(dd,ds,k=2) if a.distance<.8*b.distance];P=np.float32([kd[a.queryIdx].pt for a in g]);Q=np.float32([ks[a.trainIdx].pt for a in g])
     M,ok=cv2.estimateAffine2D(P,Q,ransacReprojThreshold=9,maxIters=20000);print('Paare',len(g),'gut',int(ok.sum()),M.round(3).tolist())
    Y,X=np.mgrid[0:gd.shape[0],0:gd.shape[1]].astype(np.float32);mx=M[0,0]*X+M[0,1]*Y+M[0,2];my=M[1,0]*X+M[1,1]*Y+M[1,2]
    mx,my=mx.astype(np.float32),my.astype(np.float32);w=cv2.remap(gs,mx,my,cv2.INTER_LINEAR);f=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);f.setFinestScale(1);fl=f.calc(gd,w,None);fl=cv2.GaussianBlur(cv2.medianBlur(fl,5),(0,0),9)
    X2,Y2=(X+fl[...,0]).astype(np.float32),(Y+fl[...,1]).astype(np.float32);return cv2.remap(mx,X2,Y2,cv2.INTER_LINEAR),cv2.remap(my,X2,Y2,cv2.INTER_LINEAR)
def hol(src,m):
    a=src[...,3:]/255.;p=np.dstack([src[...,:3]*a,src[...,3]]).astype(np.float32);p=cv2.remap(p,m[0],m[1],cv2.INTER_CUBIC);b=np.clip(p[...,3:],1,255);return np.uint8(np.clip(np.dstack([p[...,:3]/b*255,p[...,3]]),0,255))
def zeig(l,z,box,w=640):
    x0,y0,x1,y1=box;h=int(w*(y1-y0)/(x1-x0));S=Image.new('RGB',(w*len(l),h),(120,124,128))
    for i,q in enumerate(l):t=Image.fromarray(q).crop(box).resize((w,h),Image.LANCZOS);S.paste(t,(i*w,0),t)
    S.save(z,quality=92)
