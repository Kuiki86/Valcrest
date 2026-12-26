# The man in the school robes: the finished cuts of the second heroine, brought to his shoulders, waist and hands. Head, neck and hands are his own.
import numpy as np,cv2
from zweite import ZWEITE
from dritte import maske_von,kopfmaske,MASS,HAND,SCHWARZ
VON=[(511,215),(471,215),(550,215),(452,244),(574,242),(378,256),(640,258),(340,320),(669,320),(337,380),(671,380),(396,367),(627,367),(511,367),(430,480),(590,480),(511,480),
 (317,480),(295,520),(270,600),(242,680),(233,720),(379,480),(355,560),(304,640),(280,680),(689,480),(709,520),(733,600),(758,680),(767,720),(630,480),(651,560),(699,640),(722,680),(230,800),(768,800),
 (354,640),(649,640),(355,720),(664,720),(511,700),(379,840),(639,840),(511,1000),(420,1476),(590,1476),(143,1422),(878,1422),(511,1437),(200,1100),(820,1100),(330,1300),(690,1300),(352,288),(660,288)]
NACH=[(508,240),(462,240),(554,240),(444,262),(576,262),(366,274),(656,274),(302,334),(713,334),(297,390),(715,390),(366,384),(656,384),(510,378),(390,498),(622,498),(508,498),
 (283,490),(266,530),(246,612),(230,694),(222,735),(350,490),(332,570),(286,652),(270,698),(728,490),(745,530),(764,612),(777,694),(784,735),(658,490),(678,570),(722,652),(740,698),(212,822),(794,822),
 (346,656),(664,656),(342,734),(674,734),(508,712),(366,860),(650,860),(508,1010),(404,1498),(610,1498),(136,1440),(880,1440),(508,1456),(196,1112),(820,1112),(322,1315),(694,1315),(326,298),(692,298)]
GESICHT=[(300,0),(720,0),(660,150),(585,190),(562,214),(545,230),(528,240),(508,243),(488,240),(472,230),(456,214),(432,190),(360,150)]
HAENDE=[[(195,660),(312,660),(312,880),(195,880)],[(702,660),(815,660),(815,880),(702,880)]]
STRAEHNEN_WEG=('bann_n','bann_a','beschw_m') # dark red hair on robes that have no red themselves
ZOPF={'erk_a':[[(300,280),(339,288),(334,298),(322,304),(308,312),(300,314)]],'erk_m':[[(318,252),(346,252),(336,277),(326,285),(316,290)],[(405,256),(420,258),(428,268),(424,272),(412,268)],[(618,245),(626,230),(655,238),(656,281),(594,279),(596,270)]],
 'nekro_n':[[(352,262),(374,254),(378,261),(366,276),(361,290),(350,290)]],'nekro_a':[[(618,248),(626,236),(652,262),(666,278),(646,276),(630,280),(612,284),(604,282)],[(320,290),(340,290),(336,297),(320,299)]],
 'nekro_m':[[(348,248),(378,246),(370,266),(362,276),(350,276)],[(623,246),(632,236),(642,262),(634,264),(622,258)]],'illu_m':[[(627,258),(642,250),(662,270),(664,296),(640,298),(630,291),(608,294),(600,288),(612,274)],[(396,272),(406,282),(404,294),(394,292)]],'illu_n':[[(330,280),(345,282),(342,300),(330,304)]]} # her plait beside the collar
yy,xx=np.mgrid[0:1536,0:1024]
KOPF=[(300,0),(720,0),(720,190),(660,236),(600,262),(576,268),(440,268),(410,262),(352,236),(300,190)]
def fertig(k,h,v,offen,un,aussen=None,arm=700,ab=660):
    base=np.float32(k.lade('char_basis_m'));ba=base[...,3]
    hand=(cv2.dilate((offen>128).astype(np.uint8),np.ones((26,31),np.uint8),anchor=(15,25))>0)&(ba>20)&(k.maske(HAENDE,0)>.5)&(yy>arm-60)
    v[...,3]*=1-cv2.GaussianBlur(hand.astype(np.float32),(0,0),.9);v[...,3]*=1-k.maske([GESICHT],.7)
    # everything of the body is inside the robe; what is seen of the neck is his
    hals=(k.maske([[(440,200),(576,200),(576,330),(440,330)]],0)>.5)&(v[...,3]<250);frei=(k.maske([KOPF],0)>.5)|hand|hals
    if aussen is not None: # below a closed cuff the whole hand is seen
        for x0,x1 in((195,312),(702,815)):
            r=np.where((aussen&(ba>128))[ab:860,x0:x1].sum(1)>10)[0]
            if len(r):frei|=(xx>=x0)&(xx<x1)&(yy>=ab+r[0])&(yy<880)
    un['m']=cv2.GaussianBlur((~frei).astype(np.float32),(0,0),.8)
    s=cv2.GaussianBlur(np.roll(ba,6,0),(0,0),8)/255;h[...,:3]*=(1-.35*s*(yy<400))[...,None];return h,v
def gemalt(job,ab=660):
    un={}
    def bau(k):
        hinten,vorn=job['bau'](k);hinten=np.zeros_like(vorn) if hinten is None else hinten;offen=((hinten[...,3]>128)&(vorn[...,3]<128)&(yy>560)).astype(np.float32)*255
        w=lambda a:k.verzerre(np.float32(a),VON,NACH);drin=np.zeros((1536,1024),np.uint8)
        for p in job['verdeckt']:cv2.fillPoly(drin,[np.int32(p)],1)
        z=w(np.dstack([offen,drin*255.,drin*0.,np.full(offen.shape,255,np.float32)]));return fertig(k,w(hinten),w(vorn),z[...,0],un,cv2.dilate((z[...,1]>128).astype(np.uint8),np.ones((5,5),np.uint8))==0,ab=ab)
    return dict(modell='char_basis_m',unsichtbar=un,bau=bau)
def natur(n):
    un={};c=MASS[n]
    def bau(k):
        q=np.float32(k.lade(f'char_{n}_w2'));K=kopfmaske(n);Z=(np.maximum(maske_von(f'h_{n}_l',190,640),maske_von(f'h_{n}_r',660,640))>128).astype(np.uint8);hz=cv2.dilate((maske_von(f'haar_{n}',0,0)>128).astype(np.uint8),np.ones((5,5),np.uint8))
        if n=='robe_n':q[...,3]*=1-cv2.GaussianBlur((k.maske(SCHWARZ,0)>.5)*(q[...,:3].max(-1)<46)*1.,(0,0),.8)
        raus=cv2.dilate(K|Z,np.ones((5,5),np.uint8));rest=q[...,3]*(1-cv2.GaussianBlur(raus.astype(np.float32),(0,0),.8))
        _,l,s,_=cv2.connectedComponentsWithStats((rest>60).astype(np.uint8),connectivity=8);weg=np.isin(l,np.where(s[:,4]<900)[0]);rest[weg|((l==0)&(yy<300)&(cv2.dilate((l>0).astype(np.uint8)&(~weg).astype(np.uint8),np.ones((5,5),np.uint8))==0))]=0
        # strands of her hair beside the shoulders: only what lies on cloth stays, as cloth
        ell=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r));w8=cv2.GaussianBlur(q,(0,0),1);rotbraun=(w8[...,0]>w8[...,2]*1.3)&(w8[...,0]<150)&(yy<345);ohne=((rest>128)&(hz==0)).astype(np.uint8);dick=cv2.dilate(cv2.morphologyEx(ohne,cv2.MORPH_OPEN,ell(11)),ell(5));tuch=cv2.morphologyEx(dick,cv2.MORPH_CLOSE,ell(25));rest[(hz>0)&(tuch==0)&(yy<620)]=0;rest[rotbraun&(dick==0)&(tuch==0)]=0
        klein=q[...,:3].clip(0,255).astype(np.uint8);f=cv2.inpaint(cv2.resize(klein,(512,768),interpolation=cv2.INTER_AREA),cv2.resize(raus|hz,(512,768),interpolation=cv2.INTER_NEAREST),4,cv2.INPAINT_TELEA);f=cv2.resize(f,(1024,1536),interpolation=cv2.INTER_CUBIC)
        vorn=np.dstack([np.where(hz[...,None]>0,f,q[...,:3]),rest]).astype(np.float32);voll=(rest>128).astype(np.uint8);zu=cv2.morphologyEx(voll,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))&cv2.dilate(Z,np.ones((9,9),np.uint8))&(1-voll)
        hinten=np.dstack([np.where(raus[...,None]>0,f,q[...,:3]),cv2.GaussianBlur(np.maximum(voll,zu).astype(np.float32),(0,0),.8)*255]).astype(np.float32);hinten[(yy<560)&(raus>0)]=0
        dx=c['x']-511;dy=c['kinn']-210;von=[(x+dx,y+dy*max(0,min(1,(420-y)/200))) for x,y in VON];nach=list(NACH)
        for s,zx in(('l',250),('r',758)):
            a=HAND.get(n+'_'+s)
            if a:von.append((a[0],a[3]));nach.append((zx,852))
        w=lambda a:k.verzerre(np.float32(a),von,nach);z=w(np.dstack([Z*255.]*3+[np.full(Z.shape,255.)]))[...,0];h,v=w(hinten),w(vorn)
        if n[5:] in STRAEHNEN_WEG:
            for l in(h,v):g=cv2.GaussianBlur(l,(0,0),1.2);r=(g[...,0]>g[...,2]*1.25)&(g[...,1]<g[...,0]*.68)&(g[...,0]>26)&(yy>190)&(yy<325)&(((xx>290)&(xx<448))|((xx>572)&(xx<720)))&(g[...,3]>20);r=cv2.morphologyEx(r.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));r=cv2.dilate(r,np.ones((5,5),np.uint8));l[...,3]*=1-cv2.GaussianBlur(r.astype(np.float32),(0,0),.8)
        if n[5:] in ZOPF:
            for l in(h,v):l[...,3]*=1-k.maske(ZOPF[n[5:]],.7)
        return fertig(k,h,v,z,un)
    return dict(modell='char_basis_m',unsichtbar=un,bau=bau)
SCHULROBEN={}
for s in('bann','beschw','erk','hervor','illu','nekro','verw','verz','licht','runen','hex','blut','dunkel','voodoo','scham','druide','eldritch','chrono','kraft'):
    for t in 'nam':
        n=f'robe_{s}_{t}';SCHULROBEN[f'char_{n}_m']=natur(n) if n in MASS else gemalt(ZWEITE[f'char_{n}_w2'])
from fest import FEST
FESTMANN={f'char_gar_{i:02d}_m':gemalt(FEST[f'char_gar_{i:02d}_w2'],570 if i==5 else 660) for i in range(1,17)}
