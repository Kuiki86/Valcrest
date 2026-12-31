# The veil cut of the school robes: painted figures of the author, aligned to the model, become pictures for the game.
# python schleier.py <w|w2|w3> <folder of the delivery> [--webp] [--ruecken] [school ...]   without --webp only a PNG to look at in $AUS (default /tmp/kl)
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
# the dark haired heroine wears pearls on forehead and ears in her paintings: they stay, only her features between brows and chin come from the model;
# her figure is painted a little larger than the model
W2_GESICHT=[[(460,112),(492,106),(512,113),(532,106),(560,112),(562,140),(551,172),(532,197),(512,206),(494,197),(474,172),(462,140)]]
FIGUR={'w':dict(datei='w1_f_robe_',gesicht=GESICHT,nur=NUR_GESICHT,mass=1,rand=.38),'w2':dict(datei='w_bruenette_f_robe_',gesicht=W2_GESICHT,nur=set(SCHNITTE),mass=.978,rand=.25,schleier={'bann','nekro'},name={'eldritch':'eldritch','illu':'eldritch_violett'})} # her violet dress for illusion came on its own
def groesse(q,b,s,feld):
    # scale the painting to the model and put face on face
    for _ in range(2):
        M=lage(q,b,feld);y,x=np.nonzero(feld>.5);c=np.float32([x.mean(),y.mean()]);z=M[:,:2]@c+M[:,2];k=np.dstack([q[...,:3]*q[...,3:]/255,q[...,3]])
        k=cv2.warpAffine(k,np.float32([[s,0,c[0]-s*z[0]],[0,s,c[1]-s*z[1]]]),(B,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC);a=np.clip(k[...,3:],0,255);q=np.dstack([np.clip(k[...,:3]/np.maximum(a,1)*255,0,255),a]);s=1
    return q
def entnebeln(q):
    # grey haze left over from cutting out: whatever is not nearly solid and lies away from the solid figure goes, the edge itself stays soft
    a=q[...,3];fest=(a>235).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(fest);fest=np.isin(l,[i for i in range(1,n) if st[i,4]>400]).astype(np.uint8)
    q=q.copy();q[...,3]=np.where(cv2.dilate(fest,np.ones((3,3)))>0,np.clip((a-150)/85*255,0,255),0);return q
def lies(p):return np.float32(Image.open(p).convert('RGBA'))
def decke(q,b,m):
    # head of the model and painted figure flow into each other, colour weighted by its opacity
    a=q[...,3:]*(1-m)+b[...,3:]*m;c=(q[...,:3]*q[...,3:]*(1-m)+b[...,:3]*b[...,3:]*m)/np.maximum(a,1e-3);return np.dstack([np.where(a>.5,c,0),a])
def lage(q,b,feld):
    # tiny shift and scale between painting and model, measured on the face
    s=cv2.SIFT_create(8000,contrastThreshold=.015);g=lambda x:cv2.cvtColor(x[...,:3].astype(np.uint8),cv2.COLOR_RGB2GRAY);m=cv2.dilate((feld>.5).astype(np.uint8)*255,np.ones((25,25)))
    k1,d1=s.detectAndCompute(g(b),m);k2,d2=s.detectAndCompute(g(q),cv2.dilate(m,np.ones((61,61))));p=[u for u,v in cv2.BFMatcher().knnMatch(d1,d2,k=2) if u.distance<.75*v.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([k1[u.queryIdx].pt for u in p]),np.float32([k2[u.trainIdx].pt for u in p]),ransacReprojThreshold=3);assert i.sum()>=12 and abs(np.hypot(M[0,0],M[1,0])-1)<.06,'the face does not fit the model';return M
def baue(fig,ordner,schule):
    F=FIGUR[fig];GESICHT=F['gesicht'];q=lies(f"{ordner}/{F['datei']}{F.get('name',{}).get(schule,SCHNITTE[schule])}.webp");b=lies(f'{R}/img/char_basis_{fig}.webp');assert q.shape==b.shape==(H,B,4)
    q[...,3]=np.clip(q[...,3]*255/254,0,255)
    if schule in F.get('schleier',()):q=entnebeln(q)
    if F['mass']!=1:q=groesse(q,b,F['mass'],maske(GESICHT,0))
    q=np.float32(randlicht(q,F['rand'],8));nur=schule in F['nur'];m=maske(GESICHT if nur else KOPF_JE.get(schule,KOPF),7 if nur else 9)[...,None]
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
# The backs come from the author ready made and aligned; two of the three deliveries name the cuts of nekro, eldritch and illu after another school.
RUECKEN={'w':('w1_r_robe_',{'nekro':'illusion','eldritch':'nekromantie','illu':'eldritch'}),'w2':('w_bruenette_r_robe_',{'nekro':'nekromantie','eldritch':'eldritch','illu':'illusion'}),'w3':('w3_r_robe_',{'nekro':'illusion','eldritch':'nekromantie','illu':'eldritch'})}
def ruecken(fig,ordner,schule):
    vor,name=RUECKEN[fig];q=lies(f"{ordner}/{vor}{name.get(schule,SCHNITTE[schule])}.webp");assert q.shape==(H,B,4);a=q[...,3]
    if ((a>4)&(cv2.dilate((a>200).astype(np.uint8),np.ones((9,9)))==0)).sum()>20000:q=entnebeln(q);print(schule,'entnebelt')
    a=q[...,3];q[...,3]=np.where(cv2.dilate((a>200).astype(np.uint8),np.ones((13,13)))>0,a,0) # crumbs far away from the figure
    q[...,:3]=np.where(q[...,3:]>0,q[...,:3],0);return np.rint(q).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    aus=os.environ.get('AUS','/tmp/kl');os.makedirs(aus,exist_ok=True);w=[a for a in sys.argv[1:] if a[0]!='-']
    for s in w[2:] or SCHNITTE:
        r='--ruecken' in sys.argv;x=(ruecken if r else baue)(w[0],w[1],s);n=f"{aus}/char_schleier_robe_{s}{'_back' if r else ''}_{w[0]}"
        if '--webp' in sys.argv:speichere(x,n+'.webp')
        else:Image.fromarray(x,'RGBA').save(n+'.png')
