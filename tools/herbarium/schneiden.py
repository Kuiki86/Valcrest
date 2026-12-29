# The author's herbarium sheets become pictures for the game.
# python schneiden.py <sheet of volume I> <sheet of volume VI> <sheet of the six garden plants>
# python schneiden.py <folder with herbarium_02.png ... herbarium_10.png>
# Volumes: 4 x 4 plates in the order of the book -> assets/herbarium/<volume>_<01..16>.webp (parchment stays, only the grid line goes).
# Garden: 3 x 2 plants, cut out of the parchment -> assets/herbarium/<material>.webp, used by ico() for the materials.
import sys,os,glob,numpy as np,cv2
from PIL import Image
Z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','herbarium');os.makedirs(Z,exist_ok=True);summe=0
def sichere(b,n,q):
    global summe
    p=f'{Z}/{n}.webp';b.save(p,quality=q,alpha_quality=100,method=6);summe+=os.path.getsize(p)
ordner=os.path.isdir(sys.argv[1])
for f,band in([(p,p[-6:-4]) for p in sorted(glob.glob(sys.argv[1]+'/herbarium_[01][0-9].png'))] if ordner else [(sys.argv[1],'01'),(sys.argv[2],'06')]):
    b=Image.open(f).convert('RGB');assert b.size==(1024,1536)
    for i in range(16):x,y=i%4*256,i//4*384;sichere(b.crop((x+3,y+3,x+253,y+381)),f'{band}_{i+1:02d}',92)
def frei(z):
    """plant from parchment: painted lines and colour against the local ground, then GrabCut for a closed outline"""
    lab=cv2.cvtColor(np.float32(z)/255,cv2.COLOR_RGB2LAB);h,w=z.shape[:2];r=np.ones((h,w),bool);r[14:-14,14:-14]=False
    klein=cv2.resize(z,(w//8,h//8),interpolation=cv2.INTER_AREA);grund=cv2.cvtColor(cv2.resize(cv2.medianBlur(klein,31),(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255,cv2.COLOR_RGB2LAB)
    rand=np.median(lab[r],0);d=np.hypot(lab[...,1]-rand[1],(lab[...,2]-rand[2])*.7);dunkel=rand[0]-lab[...,0]
    sicher=(d>17)|(dunkel>26);moeglich=(d>9)|(dunkel>14);g=np.full((h,w),cv2.GC_PR_BGD,np.uint8);g[moeglich]=cv2.GC_PR_FGD;g[sicher]=cv2.GC_FGD
    fern=cv2.dilate(np.uint8(sicher),np.ones((23,23)))==0;g[fern|r]=cv2.GC_BGD;cv2.grabCut(cv2.cvtColor(z,cv2.COLOR_RGB2BGR),g,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
    m=np.uint8((g==1)|(g==3));n,l,s,_=cv2.connectedComponentsWithStats(m);m=np.uint8(np.isin(l,1+np.nonzero(s[1:,4]>300)[0]));return m
BOHNE=[(124,290),(132,264),(151,252),(180,249),(215,254),(250,252),(281,237),(306,217),(330,204),(354,206),(366,223),(367,250),(357,284),(333,313),(299,336),(255,351),(210,355),(166,343),(137,319)]
if __name__=='__main__'and ordner:print(f'zusammen {summe/1e6:.2f} MB')
elif __name__=='__main__':
    b=np.array(Image.open(sys.argv[3]).convert('RGB'));assert b.shape==(1024,1536,3)
    for i,n in enumerate(('saatgut','glutkraut','blutkraut','nachtkraut','giftkraut','daemmerbluete')):
        x,y=i%3*512,i//3*512;z=b[y+4:y+508,x+4:x+508].copy();m=frei(z)
        if n=='saatgut':cv2.fillPoly(m,[np.array(BOHNE)-4],1) # the bean has the colour of the parchment: its body is outlined by hand
        a=np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),1)-.35)/.5,0,1)
        q=Image.fromarray(np.dstack([z,np.uint8(a*255)]));k=q.getchannel('A').point(lambda v:255*(v>40)).getbbox();q=q.crop(k);s=248/max(q.size);q=q.resize((round(q.width*s),round(q.height*s)),Image.LANCZOS);o=Image.new('RGBA',(256,256));o.alpha_composite(q,((256-q.width)//2,(256-q.height)//2));sichere(o,n,90)
    print(f'zusammen {summe/1e6:.2f} MB')
