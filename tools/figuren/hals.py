# The man was painted with too long a neck. His head stands 17 rows lower now; every picture of him was brought to the same place with this.
# Head and everything from the chest down keep their pixels, only the rows between chin and collar bone are pressed together.
# python hals.py <name> ...   once for a newly delivered picture with the long neck
import sys,os,numpy as np,cv2
from PIL import Image
KINN,BRUST,TIEFER=101,138,17
def kuerzer(a,d=TIEFER,o=KINN,u=BRUST):
    v=a.astype(np.float32);v[...,:3]*=v[...,3:]/255;h,w=a.shape[:2];assert (w,h)==(512,768);y=np.arange(h,dtype=np.float32);t=np.clip((y-(o+d))/(u-o-d),0,1);s=np.where(y<=o+d,y-d,np.where(y>=u,y,o+t*(u-o)))
    r=cv2.remap(v,np.tile(np.arange(w,dtype=np.float32),(h,1)),np.repeat(s[:,None],w,1).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0).clip(0,255);al=r[...,3:];r[...,:3]=np.where(al>.5,r[...,:3]/np.maximum(al,.5)*255,0);r=r.clip(0,255).round().astype(np.uint8);r[d:o+d]=a[:o];r[u:]=a[u:];r[:d]=0;return r
if __name__=='__main__':
    R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img')
    for n in sys.argv[1:]:
        f=f'{R}/{n}.webp';frei=b'VP8L' in open(f,'rb').read(64);a=np.asarray(Image.open(f).convert('RGBA'));oben=int(np.where((a[...,3]>60).any(1))[0][0])
        if oben>=KINN//5:print(n,'ist schon kurz');continue
        Image.fromarray(kuerzer(a),'RGBA').save(f,**(dict(lossless=True,quality=75) if frei else dict(quality=93,alpha_quality=100)),method=6);print(n,oben,os.path.getsize(f)//1024,'KB')
