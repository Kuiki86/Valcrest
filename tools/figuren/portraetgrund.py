"""Porträts auf reinem Schwarz bekommen den Grund der übrigen Porträts: links warmes Laternenlicht, rechts blaues Licht,
dahinter dunkel und weich eine Szene der Stadt, die zur Person passt. Die Figur selbst bleibt Pixel für Pixel gleich.
python tools/figuren/portraetgrund.py <zielordner> [name ...]      gelesen wird img/npc_<name>.webp"""
import sys,os,cv2,zlib,numpy as np
from PIL import Image
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img')
SZENE={'gosse':'bote fips informant lio-nebel nyx zeuge vermittler mann-ohne-wappen sprecherin-der-schattenhand sprecher-der-stillen-klinge',
 'messing':'adrian hagan-rost ole-kettenbrecher rika-zwirn schreiber','hafen':'jessa-moewenschritt navigatorin piratenunterhaendler schiffskapitaen lagermeister',
 'gildenring':'buchhalterin pfandleiher zahlmeister quartiermeisterin finnian baeckerin','hain':'natursprecherin heiler','kronhuegel':'hofmeister gesandter parlamentaer orlan-kest soldat',
 'arkanum':'elementarsprecher elin lyra uebersetzerin','steinbezirk':'ada-fenn ratsschreiberin malachias malachias-veyr','tiefe':'grabungsleiterin'}
ORT={n:s for s,l in SZENE.items() for n in l.split()}
# one picture carries a faint glow on its black ground: there the ground is what is dim and smooth
SCHEIN={'zahlmeister':46,'vermittler':11}
# gaps inside the outline, looked up by eye: black there is ground too (between hand and gear, spokes, strands of hair)
LUECKE={'elin':[(235,312),(236,333),(327,489),(700,460)],'finnian':[(846,316)],'jessa-moewenschritt':[(748,154)],'lyra':[(688,482)],'natursprecherin':[(954,356),(640,407)],
 'navigatorin':[(330,345),(903,516),(932,525),(841,561),(828,636)],'piratenunterhaendler':[(987,1161)],'rika-zwirn':[(339,1134)],'sprecherin-der-schattenhand':[(671,447)]}
def leer(a,hell=0,luecke=()):
    # the ground is exactly black; dark cloth never quite is. Everything black that reaches the edge belongs to it
    v=a.max(2);h,w=v.shape;s=(cv2.GaussianBlur(v,(5,5),0)<=3).astype(np.uint8)
    if hell:
        f=v.astype(np.float32);g=cv2.GaussianBlur(f,(0,0),5);rau=np.sqrt(np.maximum(cv2.GaussianBlur(f*f,(0,0),5)-g*g,0));s|=((g<hell)&(rau<2.6)&(np.arange(w)[None]<w*.45)&(np.arange(h)[:,None]<h*.62)).astype(np.uint8)
    s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));n,l=cv2.connectedComponents(s,connectivity=4)
    m=np.isin(l,list(set(np.unique(np.r_[l[0],l[:,0],l[:,-1]]))-{0})).astype(np.uint8)
    if luecke:
        n,l=cv2.connectedComponents((cv2.GaussianBlur(v,(5,5),0)<=3).astype(np.uint8),connectivity=4)
        for x,y in luecke:
            q=l[y-4:y+5,x-4:x+5];q=q[q>0]
            assert len(q),(x,y)
            t=np.zeros_like(m);f=np.s_[max(y-150,0):y+150,max(x-110,0):x+110];t[f]=l[f]==np.bincount(q).argmax();m|=t
    if hell:m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    # along the rim the picture fades into black: the darker a pixel and the closer to the ground, the more light comes through
    d=cv2.distanceTransform(1-m,cv2.DIST_L2,5);nah=np.clip(1-d/(h*.013),0,1);x=np.clip((cv2.GaussianBlur(v,(3,3),0).astype(np.float32)-6)/44,0,1);durch=(1-x*x*(3-2*x))*np.sqrt(nah)
    return cv2.GaussianBlur(np.maximum(m.astype(np.float32),durch).astype(np.float32),(0,0),1.1)
def grund(ort,name,w,h):
    r=np.random.default_rng(zlib.crc32(name.encode()));s=np.asarray(Image.open(f'{W}/bezirk_{ort}.webp').convert('RGB'));H,B=s.shape[:2];z=r.uniform(.78,.96);hh=int(H*z);b=int(hh*w/h);x=int((B-b)*r.uniform(.05,.95));y=int((H-hh)*.4)
    s=cv2.resize(s[y:y+hh,x:x+b],(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    if r.random()<.5:s=s[:,::-1].copy()
    s=cv2.GaussianBlur(s,(0,0),h/210)*.72+cv2.GaussianBlur(s,(0,0),h/38)*.28
    l=(s@np.array([.3,.59,.11],np.float32))[...,None];s=l+(s-l)*.6;s=s/max(l.mean(),.05)*.155;s=np.clip(s,0,None)**1.45*1.75
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);u=xx/w;t=np.clip((u-.12)/.76,0,1);t=(t*t*(3-2*t))[...,None]
    warm,kalt=np.array([1.40,.90,.52],np.float32),np.array([.48,.94,1.42],np.float32);s=s*(warm*(1-t)+kalt*t)
    # a lantern outside the picture on the left, arcane light on the right
    def schein(cx,cy,rr,f,k):
        d=np.hypot((xx-cx*w),(yy-cy*h))/h;return np.exp(-(d/rr)**2)[...,None]*np.array(f,np.float32)*k
    s=s+schein(r.uniform(-.02,.10),r.uniform(.12,.30),.20,(1,.50,.14),.30)+schein(r.uniform(.92,1.04),r.uniform(.14,.36),.24,(.10,.46,.95),.24)
    dunkel=1-.62*np.clip((yy/h-.30)/.70,0,1)[...,None];return np.clip(s*dunkel,0,.80)*255
def setze(name):
    a=np.asarray(Image.open(f'{W}/npc_{name}.webp').convert('RGB'));h,w=a.shape[:2];m=leer(a,SCHEIN.get(name,0),LUECKE.get(name,()))
    # over black the edge already carries its own transparency, so light simply adds up there
    return np.clip(a+grund(ORT[name],name,w,h)*m[...,None],0,255).astype(np.uint8)
if __name__=='__main__':
    z=sys.argv[1];os.makedirs(z,exist_ok=True)
    for n in sys.argv[2:] or sorted(ORT):
        Image.fromarray(setze(n)).save(f'{z}/npc_{n}.webp',quality=88,method=6);print(n,ORT[n],flush=True)
