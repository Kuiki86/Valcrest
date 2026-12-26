# Dresses a player model without touching the model. Rules: docs/REGELN_SPIELERMODELLE_KLEIDUNG.md
# python kleide.py <job> [<job> ...]   jobs are described in stuecke.py; all coordinates on a sheet of 1024 x 1536
import sys,os,numpy as np,cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
HIER=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(HIER));B,H=1024,1536
def haarsaum(im,tief=16,hellste=None):
    # the dark ground the figure was cut from still hangs on her hair as a black fringe; only the outline changes, never a colour
    f=im.size[0]/1024;q=np.asarray(im.convert('RGBA')).copy();a=q[...,3].astype(np.float32);h=cv2.GaussianBlur(q[...,:3].max(-1).astype(np.float32),(0,0),.6*f);y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]/np.float32(f)
    aussen=a<128;z=(y<300)&(x>330)&(x<680);d=cv2.distanceTransform((~aussen).astype(np.uint8),cv2.DIST_L2,5)/f
    _,l=cv2.connectedComponents((((h<(hellste or np.where(x<510,74,60)))&(d<tief)&z)|aussen).astype(np.uint8),connectivity=4);w=cv2.GaussianBlur((l==l[0,0]).astype(np.float32),(0,0),.8*f)
    b=cv2.GaussianBlur(np.where(z,a*np.clip(1-(w-.25)/.5,0,1),a)/255,(0,0),2.2*f);na=np.where(z,np.minimum(a,255*np.clip((b-.40)/.32,0,1)),a)
    _,l,s,_=cv2.connectedComponentsWithStats((na>40).astype(np.uint8),connectivity=8);q[...,3]=np.where(z&(l!=s[1:,4].argmax()+1),0,na);return Image.fromarray(q,'RGBA')
def lade(name,gross=True):
    im=Image.open(f'{HIER}/vorlagen/{name}.webp' if name[:5]=='lang_' else f'{R}/img/{name}.webp').convert('RGBA') # lang_: the man before his neck was shortened, still the cut of older garments
    return im.resize((B,H),Image.LANCZOS) if gross and im.size!=(B,H) else im
def maske(polys,weich=1.0):
    m=np.zeros((H*2,B*2),np.uint8)
    for p in polys:cv2.fillPoly(m,[np.int32(np.float32(p)*2)],255)
    m=cv2.resize(m,(B,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    return cv2.GaussianBlur(m,(0,0),weich) if weich else m
def verzerre(rgba,von,nach):
    # thin plate spline from the target back to the source; the frame stays where it is
    rand=[(x,y) for x in(-200,B/2,B+200) for y in(-200,H/2,H+200) if (x,y)!=(B/2,H/2)]
    ziel=np.float32(list(nach)+rand);quelle=np.float32(list(von)+rand);f=RBFInterpolator(ziel,quelle,kernel='thin_plate_spline',smoothing=2)
    gy,gx=np.mgrid[0:H+8:8,0:B+8:8];q=f(np.column_stack([gx.ravel(),gy.ravel()]).astype(np.float32)).reshape(gx.shape+(2,)).astype(np.float32)
    ys,xs=np.mgrid[0:H,0:B].astype(np.float32);kx=cv2.remap(q[...,0],xs/8,ys/8,cv2.INTER_LINEAR);ky=cv2.remap(q[...,1],xs/8,ys/8,cv2.INTER_LINEAR)
    v=rgba.astype(np.float32);v[...,:3]*=v[...,3:]/255;w=cv2.remap(v,kx,ky,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0);a=np.clip(w[...,3:],0,255);w[...,:3]=np.where(a>1,w[...,:3]/np.maximum(a,1)*255,0);w[...,3:]=a;return np.clip(w,0,255)
def ueber(unten,oben):
    a=oben[...,3:]/255;b=unten[...,3:]/255;o=a+b*(1-a);c=np.where(o>0,(oben[...,:3]*a+unten[...,:3]*b*(1-a))/np.maximum(o,1e-6),0);return np.dstack([c,o*255])
def klein(x,gr):
    if (x.shape[1],x.shape[0])==gr:return x
    v=x.copy();v[...,:3]*=v[...,3:]/255;v=cv2.resize(v,gr,interpolation=cv2.INTER_AREA);a=v[...,3:];v[...,:3]=np.where(a>.5,v[...,:3]/np.maximum(a,.5)*255,0);return v
# ---- cloth: a new colour or stuff keeps the folds and the light of the cut it is painted on
def hell(q):return (q[...,:3]@np.float32([.299,.587,.114]))/255
def rampe(l,stufen):
    x=[s[0] for s in stufen];return np.dstack([np.interp(l,x,[s[1][i] for s in stufen]) for i in range(3)]).astype(np.float32)
def misch(q,neu,m):q=q.copy();q[...,:3]=q[...,:3]*(1-m[...,None])+neu*m[...,None];return q
GOLD=[(0,(44,24,8)),(.18,(120,74,22)),(.42,(206,146,52)),(.7,(250,212,120)),(1,(255,246,206))]
def randlicht(q,staerke=1,breit=9,koerper=None):
    # every painting is lit by a warm fire from the left and cold light from the right: new cloth gets the same edges
    a=q[...,3] if koerper is None else np.maximum(q[...,3],np.float32(koerper)[...,3]);a=cv2.GaussianBlur(a/255,(0,0),breit*.6);gx=cv2.Sobel(a,cv2.CV_32F,1,0,ksize=3)*breit*.35;l=np.clip(hell(cv2.GaussianBlur(q,(0,0),1.2))*2.2+.22,0,1);w=np.clip(gx,0,1)*l*staerke;k=np.clip(-gx,0,1)*l*staerke;q=q.copy();q[...,:3]=255-(255-q[...,:3])*(1-w[...,None]*np.float32([1,.60,.16])*.85)*(1-k[...,None]*np.float32([.16,.50,1])*.85);return q
def damast(gr=46):
    # a quiet woven pattern: leaves in a diamond net
    y,x=np.mgrid[0:H,0:B].astype(np.float32);u,v=x/gr,y/(gr*1.35);u2=np.where(np.floor(v)%2==1,u+.5,u);a,b=(u2%1-.5)*2,(v%1-.5)*2;r=np.hypot(a,b);w=np.arctan2(b,a);bl=.62*np.abs(np.cos(2*w))**.5*(.72+.28*np.cos(8*w));kern=np.hypot(a,b)<.10;netz=np.abs(np.abs(a)+np.abs(b)-1)<.05;m=((r<bl)&(r>bl*.55)|kern|netz).astype(np.float32);return cv2.GaussianBlur(m,(0,0),.8)
def pruefe(basis,aus,vorn,weg):
    """The model is untouched: wherever no cloth lies in front and nothing covered was hidden, every pixel equals the base picture."""
    frei=(vorn[...,3]<.5)&(weg<.002)&(basis[...,3]>0);d=np.abs(aus.astype(int)-basis.astype(int)).max(-1);return int(frei.sum()),int((d[frei]>0).sum())
def speichere(bild,basis,pfad):
    # stored without loss, so the model stays exact; only the cloth is rounded to steps of 6 tones or a little more, which halves the file
    stoff=~(bild==basis).all(-1)
    for st in(6,8,10,12):
        c=bild.astype(int);c[...,:3]=np.where(stoff[...,None],np.clip((c[...,:3]+st//2)//st*st,0,255),c[...,:3]);c[...,3]=np.where(stoff&(c[...,3]>247),255,c[...,3]);Image.fromarray(c.astype(np.uint8),'RGBA').save(pfad,lossless=True,quality=75,method=6);kb=os.path.getsize(pfad)/1024
        if kb<=690:break
    d=np.asarray(Image.open(pfad).convert('RGBA'));s=~stoff&(basis[...,3]>0);assert (d[s]==basis[s]).all();assert kb<=700;print(f'  gespeichert: {kb:.0f} KB, Stufe {st}, Modell nach dem Laden unverändert')
STRAEHNEN={'char_basis_w2':(((352,400,440,464,476),(250,250,238,216,208),(352,400,464),(.40,.40,.10)),((556,582,612,634),(216,238,248,248),(556,600,634),(-.10,-.36,-.36))),
 'char_basis_w3':(((566,580,596,612,626),(226,238,247,253,256),(566,596,626),(-.10,-.22,-.30)),)}
def haar_weiter(q,straehnen):
    # every strand goes on in its own direction from the line where it was cut
    y,x=np.mgrid[0:H,0:B].astype(np.float32);aus=np.zeros_like(q);v=q.copy();v[...,:3]*=v[...,3:]/255
    for xs,ys,nx,neig in straehnen:
        Y=np.interp(x[0],xs,ys).astype(np.float32)[None];d=y-Y;f=cv2.remap(v,x+np.interp(x[0],nx,neig).astype(np.float32)[None]*d,np.broadcast_to(Y,x.shape).astype(np.float32)-1,cv2.INTER_LINEAR);g=((d>=0)&(x>=xs[0])&(x<=xs[-1]))*np.clip((46-d)/12,0,1);f*=g[...,None].astype(np.float32);aus+=f
    al=aus[...,3:];aus[...,:3]=np.where(al>1,aus[...,:3]/np.maximum(al,1)*255,0);return aus
def mache(job,aus):
    basis=np.asarray(lade(job['modell'],False));gr=(basis.shape[1],basis.shape[0]);lagen=job['bau'](sys.modules[__name__]) # -> hinten, vorn on the big sheet
    hinten,vorn=[None if l is None else klein(np.float32(l),gr) for l in lagen];grund=np.float32(basis).copy();weg=np.zeros(basis.shape[:2],np.float32)
    if job.get('grundkleid'): # the basic garment is not the model: it is taken off, skin and hair stay
        weg=cv2.resize(maske(job['grundkleid'],.8),gr,interpolation=cv2.INTER_AREA)
    if job.get('unsichtbar'):weg=np.maximum(weg,cv2.resize(job['unsichtbar']['m'],gr,interpolation=cv2.INTER_AREA)) # body under painted armour, as a mask
    if job.get('verdeckt'): # limbs inside boots, sleeves or a skirt cannot be seen; what looks out must be a sliver, otherwise the cloth is too tight
        v=cv2.resize(maske(job['verdeckt'],.8),gr,interpolation=cv2.INTER_AREA);blitzt=(v>.5)&(basis[...,3]>128)&(np.maximum(vorn[...,3],0 if hinten is None else hinten[...,3])<128)&(weg<.5)&(basis[...,0]>basis[...,2]*1.25)&(basis[...,0]>105)
        if job.get('davor'):blitzt&=cv2.resize(maske(job['davor'],.6),gr)<.05
        dick=cv2.distanceTransform(blitzt.astype(np.uint8),cv2.DIST_L2,5).max()*2*B/gr[0];print(f"  {job['name']}: unter der Kleidung schauen {int(blitzt.sum())} Hautpunkte hervor, höchstens {dick:.0f} breit"+(f', dickste Stelle bei {[int(v*B/gr[0]) for v in np.unravel_index(cv2.distanceTransform(blitzt.astype(np.uint8),cv2.DIST_L2,5).argmax(),blitzt.shape)][::-1]}' if dick>4 else ''));assert dick<=job.get('spiel',10) or '--probe' in sys.argv,'the cloth is too tight';weg=np.maximum(weg,v)
    if job['modell'] in STRAEHNEN: # her long hair ends on the bare shoulders; it runs on until the cloth covers it
        h=klein(haar_weiter(np.float32(lade(job['modell'])),STRAEHNEN[job['modell']]),gr);hinten=h if hinten is None else ueber(h,hinten)
    grund[...,3]*=1-weg
    bild=grund if hinten is None else ueber(hinten,grund);bild=np.rint(ueber(bild,vorn)).clip(0,255).astype(np.uint8)
    vm=np.zeros(basis.shape[:2],np.float32)
    if job.get('davor'): # hair that falls over the chest lies in front of the cloth
        vm=cv2.resize(maske(job['davor'],.6),gr,interpolation=cv2.INTER_AREA);z=np.float32(basis).copy();z[...,3]*=vm;bild=np.rint(ueber(np.float32(bild),z)).clip(0,255).astype(np.uint8);ganz=(vm>.995)&(basis[...,3]>250);bild[ganz]=basis[ganz]
    unberuehrt=(vorn[...,3]<.5)&(weg<.002)&(basis[...,3]>0)&((basis[...,3]==255)|(hinten is None or hinten[...,3]<.5));bild[unberuehrt]=basis[unberuehrt]
    # half transparent hair in front of cloth behind the model is blended, its own colour is kept
    vor=vorn.copy();
    if hinten is not None:vor[...,3]=np.maximum(vor[...,3],np.where(basis[...,3]<255,hinten[...,3],0))
    fest=(vm>.995)&(basis[...,3]>250);vor[...,3][fest]=0;weg=np.where(fest,0,weg)
    n,falsch=pruefe(basis,bild,vor,weg);print(f"{job['name']}: {n} sichtbare Punkte des Modells, {falsch} verändert");assert falsch==0
    if job.get('nachher'):bild,basis=job['nachher'](sys.modules[__name__],bild,basis) # head-dress; the finished figure stands a little lower
    if "--webp" in sys.argv:speichere(bild,basis,f"{aus}/{job['name']}.webp")
    else:Image.fromarray(bild,'RGBA').save(f"{aus}/{job['name']}.png")
    return bild
if __name__=='__main__':
    from stuecke import JOBS
    from roben import ROBEN
    from einfach import EINFACH
    from zweite import ZWEITE
    from fest import FEST
    from dritte import DRITTE
    from ornat import ORNAT
    from mann import MANN
    from mannroben import SCHULROBEN,FESTMANN
    JOBS={**JOBS,**ROBEN,**EINFACH,**ZWEITE,**FEST,**DRITTE,**ORNAT,**MANN,**SCHULROBEN,**FESTMANN}
    aus=os.environ.get('AUS','/tmp/kl')
    for n in [a for a in sys.argv[1:] if a[0]!='-'] or JOBS:mache(dict(JOBS[n],name=n),aus)
