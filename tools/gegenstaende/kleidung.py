# Shop pictures of the school robes: the garment of the drawn figure hangs alone in the dark, like the older pictures of this kind.
# python kleidung.py   -> img/item_robe_<school>_<rank>.webp for every robe that has none of its own; and the recoloured mage armours
import sys,os,numpy as np,cv2
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','figuren'));IMG=os.path.join(H,'..','..','img')
import kleide as k,zweite
from PIL import Image
G=512
def speichern(q,n):Image.fromarray(q.clip(0,255).astype(np.uint8)).save(f'{IMG}/item_{n}.webp',quality=86,method=6);print(n,os.path.getsize(f'{IMG}/item_{n}.webp')//1024,'KB',flush=True)
def dunkel(q):
    # q: garment on the big sheet -> square picture with a warm floor and a soft shadow
    a=q[...,3];y=np.where((a>60).any(1))[0];x=np.where((a>60).any(0))[0];y0,y1,mx=y[0],y[-1],(x[0]+x[-1])/2;f=G*.86/(y1-y0);M=np.float32([[f,0,G/2-mx*f],[0,f,G*.055-y0*f]]);v=q.copy();v[...,:3]*=v[...,3:]/255;s=max(.3,.5/f);v=cv2.GaussianBlur(v,(0,0),s);v=cv2.warpAffine(v,M,(G,G),flags=cv2.INTER_AREA if 0 else cv2.INTER_CUBIC).clip(0,255);al=v[...,3:]/255
    yy,xx=np.mgrid[0:G,0:G]/G;b=np.float32([17,16,18])*(1.25-1.0*np.hypot(xx-.5,(yy-.45)*.9))[...,None];b=b+np.exp(-((xx-.5)/.34)**2-((yy-.925)/.055)**2)[...,None]*np.float32([48,27,12]);u=np.exp(-((xx-.5)/.22)**2-((yy-.93)/.016)**2)[...,None]*.75;b=b*(1-u)
    o=v[...,:3]*1.06+b*(1-al);g=cv2.GaussianBlur(np.clip(v[...,:3]-150,0,None),(0,0),7)*.35;return 255-(255-o.clip(0,255))*(255-g)/255
def robe(n):
    s=zweite.ZWEITE[f'char_{n}_w2'];c=s['c'];alt=zweite.stiefel,c['einsatz'];zweite.stiefel=lambda k_,*a:np.zeros((1536,1024,4),np.float32);c['einsatz']=[(0,(2,2,3)),(1,(26,22,24))]
    try:h,v=s['bau'](k)
    finally:zweite.stiefel,c['einsatz']=alt
    h=np.float32(h).copy();yy=np.mgrid[0:1536,0:1024][0];h[...,:3]*=np.where(yy<330,np.clip(.62-(yy-196)/130*.5,.10,.62),1)[...,None]
    q=k.ueber(h,np.float32(v)) # behind the opening the hood goes on in the dark
    m=(q[...,3]>40).astype(np.uint8);_,l,st,_=cv2.connectedComponentsWithStats(m);q[...,3]*=l==st[1:,4].argmax()+1
    zu=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))[:330];loch=(zu>0)&(q[:330,:,3]<250);innen=np.zeros_like(q);innen[:330][loch]=(7,6,8,255);innen[...,3]=cv2.GaussianBlur(innen[...,3],(0,0),1.2);return dunkel(k.ueber(innen,q))
SCHULEN='licht runen hex blut dunkel voodoo scham druide eldritch chrono kraft'.split()
if __name__=='__main__':
    L=sys.argv[1:] or [f'robe_{s}_{t}' for s in SCHULEN for t in 'nam']+['robe_verw_a','robe_verw_m']
    for n in L:speichern(robe(n),n)
