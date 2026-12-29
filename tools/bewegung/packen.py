# Painted movement of the four heroes: the author's sheets (anim_<m|w|w2|w3>_<rolle|sprung|balken>.png, 1536 x 1024, six cells
# of 512, lowest point on row 470, standing height 380) become assets/bewegung/<figure>_<sheet>.webp.
# python packen.py <folder> ; only faint haze and loose specks around the figure are taken away, the figure stays as painted.
import sys,os,glob,numpy as np,cv2
from PIL import Image
Z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','bewegung');os.makedirs(Z,exist_ok=True);summe=0
for f in sorted(glob.glob(sys.argv[1]+'/anim_*.png')):
    _,g,b=os.path.splitext(os.path.basename(f))[0].split('_');q=np.array(Image.open(f).convert('RGBA'));assert q.shape==(1024,1536,4);weg=0
    for i in range(6):
        z=q[i//3*512:i//3*512+512,i%3*512:i%3*512+512];a=z[...,3];n,l,s,_=cv2.connectedComponentsWithStats(np.uint8(a>40),connectivity=8);gross=np.isin(l,1+np.nonzero(s[1:,4]>=60)[0]);nah=cv2.dilate(np.uint8(gross),np.ones((5,5)))>0;weg+=int(((a>0)&~nah).sum());a[~nah|(a<8)]=0
        y=np.nonzero((a>40).any(1))[0];assert abs(y[-1]-470)<=6,(f,i+1,y[-1])
    q[...,:3][q[...,3]==0]=0;p=f'{Z}/{g}_{b}.webp';Image.fromarray(q).save(p,quality=90,alpha_quality=100,method=6);kb=os.path.getsize(p)/1024;summe+=kb;print(f'{g}_{b}  {kb:.0f} KB  Reste entfernt: {weg}')
print(f'zusammen {summe/1024:.1f} MB')
