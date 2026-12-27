# The veil cut of the school robes: painted figures of the author, aligned to the model, become pictures for the game.
# python schleier.py <folder with w1_f_robe_*.webp> [--webp] [school ...]   without --webp only a PNG to look at in $AUS (default /tmp/kl)
import sys,os,glob,numpy as np,cv2
from PIL import Image
from kleide import R,B,H,maske,randlicht
# school of the game: file of the delivery (the author agreed to this distribution on 27.12.2026; his new eldritch cut goes by the name eldritch_neu)
SCHNITTE={'licht':'heilig','druide':'druidenmagie','verw':'verwandlung','hex':'hextech','voodoo':'voodoo','blut':'blutmagie','bann':'bann','kraft':'kraftmagie','hervor':'verzauberung','verz':'hervorrufung','nekro':'illusion','eldritch':'eldritch_neu','illu':'eldritch','erk':'dunkle_kuenste','dunkel':'beschwoerung','runen':'erkenntnis','scham':'runen','chrono':'schamanismus','beschw':'chronomantie'}
# the head of the model: hair and face down to the jaw; with a hood or a hat only the face
KOPF=[[(330,-20),(700,-20),(700,215),(612,215),(588,176),(556,190),(512,200),(470,186),(448,150),(330,150)]]
GESICHT=[[(478,82),(520,72),(556,84),(568,120),(562,150),(545,176),(515,194),(490,180),(473,150),(468,112)]]
NUR_GESICHT={'hex','nekro'}
KOPF_JE={'blut':[[(330,-20),(700,-20),(700,160),(606,176),(588,176),(556,190),(512,200),(470,186),(448,150),(330,150)]]} # the tips of the collar stand beside the hair
def lies(p):return np.float32(Image.open(p).convert('RGBA'))
def decke(q,b,m):
    # head of the model and painted figure flow into each other, colour weighted by its opacity
    a=q[...,3:]*(1-m)+b[...,3:]*m;c=(q[...,:3]*q[...,3:]*(1-m)+b[...,:3]*b[...,3:]*m)/np.maximum(a,1e-3);return np.dstack([np.where(a>.5,c,0),a])
def lage(q,b,feld):
    # tiny shift and scale between painting and model, measured on the face
    s=cv2.SIFT_create(4000);g=lambda x:cv2.cvtColor(x[...,:3].astype(np.uint8),cv2.COLOR_RGB2GRAY);m=(feld>.5).astype(np.uint8)*255
    k1,d1=s.detectAndCompute(g(b),m);k2,d2=s.detectAndCompute(g(q),cv2.dilate(m,np.ones((61,61))));p=[u for u,v in cv2.BFMatcher().knnMatch(d1,d2,k=2) if u.distance<.75*v.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([k1[u.queryIdx].pt for u in p]),np.float32([k2[u.trainIdx].pt for u in p]),ransacReprojThreshold=2.5);assert i.sum()>=12,'the face does not fit the model';return M
def baue(ordner,schule):
    q=lies(f'{ordner}/w1_f_robe_{SCHNITTE[schule]}.webp');b=lies(f'{R}/img/char_basis_w.webp');assert q.shape==b.shape==(H,B,4)
    q[...,3]=np.clip(q[...,3]*255/254,0,255);q=np.float32(randlicht(q,.38,8));nur=schule in NUR_GESICHT;m=maske(GESICHT if nur else KOPF_JE.get(schule,KOPF),7 if nur else 9)[...,None]
    M=lage(q,b,maske(GESICHT,0));z=q
    if nur: # the painted face sits a little differently under a hood: the model's face is moved there, not changed
        z=b.copy();z[...,:3]*=z[...,3:]/255;z=cv2.warpAffine(z,M,(B,H),flags=cv2.INTER_LANCZOS4);z[...,:3]=z[...,:3]/np.maximum(z[...,3:],1)*255;m=cv2.warpAffine(m[...,0],M,(B,H))[...,None];b=np.clip(z,0,255)
        l=lambda x:cv2.GaussianBlur(x[...,:3]*m,(0,0),22)/np.maximum(cv2.GaussianBlur(np.repeat(m,3,2),(0,0),22),1e-3);b[...,:3]=np.clip(b[...,:3]*np.clip(l(q)/np.maximum(l(b),1),.45,1.15),0,255) # and stands in its shadow
    print(schule,'<-',SCHNITTE[schule],'Kopf verschoben um',np.round(M[:,:2]@np.float32([515,130])+M[:,2]-np.float32([515,130]),1));return np.rint(decke(q,b,m)).clip(0,255).astype(np.uint8)
def speichere(bild,pfad):
    for g in(93,90,87,84,80):
        Image.fromarray(bild,'RGBA').save(pfad,quality=g,alpha_quality=100,method=6);kb=os.path.getsize(pfad)/1024
        if kb<=620:break
    assert kb<=700;print(f'  gespeichert: {kb:.0f} KB, Güte {g}')
if __name__=='__main__':
    aus=os.environ.get('AUS','/tmp/kl');os.makedirs(aus,exist_ok=True);w=[a for a in sys.argv[1:] if a[0]!='-']
    for s in w[1:] or SCHNITTE:
        x=baue(w[0],s);n=f'{aus}/char_schleier_robe_{s}_w'
        if '--webp' in sys.argv:speichere(x,n+'.webp')
        else:Image.fromarray(x,'RGBA').save(n+'.png')
