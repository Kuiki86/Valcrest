"""Porträts auf Schwarz bekommen einen gemeinsamen, weichen Grund aus einer Stadtszene.
python portraetgrund.py <szene> <zielordner> <porträt.webp ...>   Die Figur selbst bleibt Pixel für Pixel gleich."""
import sys,os,cv2,numpy as np
from PIL import Image
def maske(a):
    # black that hangs together with the upper edge and sides is background, dark cloth inside the figure is not
    v=cv2.GaussianBlur(a.max(2),(3,3),0);h,w=v.shape;leer=(v<11).astype(np.uint8);leer=cv2.morphologyEx(leer,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,l=cv2.connectedComponents(leer);rand=set(l[0,:])|set(l[:int(h*.75),0])|set(l[:int(h*.75),-1]);rand.discard(0)
    m=np.isin(l,list(rand)).astype(np.uint8);m=cv2.dilate(m,np.ones((3,3),np.uint8));return cv2.GaussianBlur(m.astype(np.float32),(0,0),h/300)
def grund(szene,w,h,x):
    s=np.asarray(Image.open(szene).convert('RGB'));H,W=s.shape[:2];b=min(W,int(H*w/h));x0=int((W-b)*x);s=cv2.resize(s[:,x0:x0+b],(w,h),interpolation=cv2.INTER_AREA)
    s=cv2.GaussianBlur(s,(0,0),h/34).astype(np.float32);yy,xx=np.mgrid[0:h,0:w];r=np.hypot((xx/w-.5)*1.25,(yy/h-.38));return np.clip(s*(.92-.75*np.clip(r-.12,0,1))[...,None],0,255)
if __name__=='__main__':
    szene,ziel,*F=sys.argv[1:];os.makedirs(ziel,exist_ok=True)
    for i,f in enumerate(F):
        a=np.asarray(Image.open(f).convert('RGB'));h,w=a.shape[:2];m=maske(a)[...,None];x=(sum(map(ord,os.path.basename(f)))%7)/6
        # the figure keeps its pixels, light from behind only reaches where nothing stood
        Image.fromarray((a*(1-m)+np.maximum(a,grund(szene,w,h,x))*m).astype(np.uint8)).save(os.path.join(ziel,os.path.basename(f)),quality=88,method=6)
