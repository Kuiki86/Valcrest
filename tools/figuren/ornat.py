# The black silver gown (silberornat): painted for the third heroine, worn by the others. Source picture is char_silberornat_w3 itself, cut out with masken/z_silberornat_w3.png.
import os,numpy as np,cv2
from PIL import Image
from roben import KOPF_W,ZOPF_W
from fest import GESICHT
HIER=os.path.dirname(os.path.abspath(__file__));H,B=1536,1024;yy,xx=np.mgrid[0:H,0:B]
Q=[(495,218),(570,218),(533,265),(533,285),(584,250),(482,250),(426,340),(640,340),(410,380),(650,380),(445,335),(623,335),(533,430),(500,395),(566,395),(580,302),(615,326),(486,302),(451,326),(430,432),(630,432),(482,510),(580,510),(533,510),(430,555),(628,568),(400,600),(655,615),(530,610),
 (354,700),(693,700),(345,800),(713,800),(548,900),(565,1050),(662,1100),(650,950),(690,850),(540,1240),(585,1300),(632,1350),(395,1250),(437,1250),(390,1400),(447,1400),(580,1470),(650,1470),(70,1460),(945,1460),(263,1110),(762,1095)]
ZIEL={'w2':[(476,219),(546,219),(511,261),(512,298),(560,247),(462,247),(409,342),(613,340),(396,375),(627,375),(423,341),(603,338),(512,390),(487,381),(537,383),(553,307),(594,331),(471,310),(431,331),(415,440),(607,440),(468,510),(565,510),(512,510),(410,555),(613,572),(385,602),(640,616),(510,610),
 (343,700),(676,700),(340,800),(690,800),(514,900),(522,1040),(628,1095),(612,945),(650,845),(500,1225),(550,1290),(604,1340),(405,1235),(455,1235),(398,1385),(457,1385),(552,1450),(628,1450),(80,1440),(920,1440),(255,1100),(738,1085)],
 'w':[(480,213),(547,213),(513,261),(514,308),(561,243),(465,243),(420,344),(612,344),(397,380),(625,380),(436,342),(594,341),(514,388),(488,379),(540,383),(553,317),(590,335),(474,319),(441,335),(412,445),(609,445),(462,510),(558,510),(512,510),(402,555),(617,570),(378,602),(646,616),(511,610),
 (334,700),(682,700),(328,800),(698,800),(528,900),(545,1050),(655,1100),(645,950),(672,850),(520,1250),(574,1310),(638,1360),(350,1255),(402,1255),(342,1410),(400,1410),(575,1480),(668,1480),(50,1472),(955,1472),(235,1115),(765,1105)]}
ARM=[(704,350),(652,385),(702,390),(644,460),(706,460),(663,540),(737,540),(702,620),(758,620),(738,700),(784,706)]
ARMZIEL={'w2':[(675,343),(622,385),(674,388),(616,460),(688,460),(639,540),(721,540),(682,620),(743,620),(723,698),(768,702)],'w':[(682,343),(622,385),(677,388),(618,460),(691,460),(641,540),(723,540),(682,620),(743,620),(717,696),(765,700)]}
AERMEL=[(651,350),(715,338),(795,722),(733,722),(640,480),(635,440),(650,408)]
# cloth that hangs behind the legs
DAHINTER=[[(392,1216),(416,1196),(437,1172),(438,1300),(442,1385),(474,1425),(474,1490),(338,1490),(345,1370),(318,1300),(322,1278),(355,1240)],[(566,860),(552,900),(543,960),(543,1246),(496,1292),(520,1350),(505,1420),(462,1490),(765,1490),(742,1180),(735,1062),(690,1030),(671,980),(693,957),(684,850),(672,790),(650,800),(610,800)]]
def kleid(k):
    im=np.asarray(Image.open(f'{k.R}/img/char_silberornat_w3.webp').convert('RGBA')).astype(np.float32);m=(np.asarray(Image.open(HIER+'/masken/z_silberornat_w3.png').convert('L'))>128)
    for p in ([(585,470),(625,470),(632,566),(608,570),(585,540)],[(606,438),(640,438),(628,470),(604,470)],[(485,200),(500,200),(500,216),(485,216)],[(664,730),(690,730),(690,850),(676,850)]):
        z=k.maske([p],0)>.5;m&=~(z&(im[...,0]>im[...,2]*1.25)&(im[...,0]>95)) # last slivers of skin
    m&=~(k.maske([[(430,1392),(456,1396),(456,1440),(446,1462),(430,1462)]],0)>.5);m=m.astype(np.uint8);_,l,s,_=cv2.connectedComponentsWithStats(m);m&=np.isin(l,np.where(s[:,4]>900)[0]).astype(np.uint8)
    im[...,3]=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.7)*255;return im
def ohne_riemen(k,base,modell):
    # the harness of the basic picture is not the model: where the gown is open there is skin
    h=cv2.GaussianBlur(base,(0,0),.8);dunkel=(h[...,:3].max(-1)<118)&(h[...,0]<h[...,2]*1.9+14);gold=(h[...,0]>h[...,2]*2.1)&(h[...,1]>h[...,2]*1.5)&(h[...,0]>120)
    ringe=k.maske([[(490,268),(538,268),(538,308),(490,308)],[(486,384),(542,384),(542,424),(486,424)]]+([[(588,322),(614,322),(614,352),(588,352)],[(430,330),(446,330),(446,352),(430,352)]] if modell=='w' else []),0)>.5
    z=(k.maske([[(566,240),(600,240),(606,262),(566,262)] if modell=='w' else [(562,247),(579,247),(590,264),(566,264)],[(449,248),(463,248),(446,264),(434,264)],[(434,263),(606 if modell=='w' else 590,263),(612,300),(632,350),(632,440),(606,470),(630,560),(660,640),(660,690),(370,690),(372,640),(404,566),(434,520),(438,490),(424,448),(400,420),(397,350),(404,330)]],0)>.5)&(base[...,3]>(60 if modell=='w' else 250))
    m=cv2.dilate(((dunkel|(gold&ringe))&z).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))&z.astype(np.uint8);f=cv2.inpaint(base[...,:3].clip(0,255).astype(np.uint8),m,7,cv2.INPAINT_TELEA);f=cv2.GaussianBlur(f,(0,0),1.2)
    # the grain of her own skin, from the upper arm
    haut=base[296:356,346:390,:3];korn=haut-cv2.GaussianBlur(haut,(0,0),2.5);korn=np.pad(korn,((0,60),(0,44),(0,0)),mode='symmetric');korn=np.tile(korn,(13,12,1))[:H,:B]*(modell=='w') # freckles; the other one has smooth skin
    f=f.astype(np.float32);w=m.astype(np.float32)
    # beside the neck the strap touches hair or the outline: skin from the shoulder next to it
    for p,(x,y) in ([([(556,238),(592,244),(612,258),(612,275),(560,275)],(618,284))] if modell=='w' else [([(448,256),(464,254),(460,268),(438,268)],(404,282)),([(562,254),(573,256),(584,268),(564,268)],(612,282))]):
        z=k.maske([p],1.5)*(base[...,3]>60)*((h[...,:3].max(-1)<125)|(m>0));z=cv2.GaussianBlur(cv2.dilate((z>.5).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.6);c=base[y-6:y+7,x-6:x+7,:3].reshape(-1,3).mean(0)*.94;f=f*(1-z[...,None])+c*z[...,None];w=np.maximum(w,z*(base[...,3]>60))
    return np.dstack([np.clip(f+korn,0,255),cv2.GaussianBlur(w,(0,0),1)*255]).astype(np.float32)
def brosche(k,q,x,y,s):
    b=q.copy();b[...,3]*=k.maske([[(504,262),(518,254),(533,244),(547,254),(563,262),(548,277),(533,291),(518,277)]],.8);v=b.copy();v[...,:3]*=v[...,3:]/255
    v=np.clip(cv2.warpAffine(v,np.float32([[s,0,x-s*533],[0,s,y-s*267]]),(B,H),flags=cv2.INTER_CUBIC),0,255);v[...,:3]=np.where(v[...,3:]>1,np.clip(v[...,:3]/np.maximum(v[...,3:],1)*255,0,255),0);return v
def frau(modell):
    liste=[]
    def bau(k):
        q=kleid(k);base=np.float32(k.lade(f'char_basis_{modell}'))
        # collar, strap and cup of the left side were hidden by her hair: the right side is used twice, its cold edge light turned warm
        teil=k.maske([[(533,200),(600,200),(662,335),(654,420),(640,437),(612,441),(585,436),(560,424),(533,440)]],.6)*(1-k.maske([AERMEL],.6));f=lambda x:cv2.remap(x,(1066-xx).astype(np.float32),yy.astype(np.float32),cv2.INTER_LINEAR)
        sp=f(q);sp[...,3]*=f(teil)*(xx<=533);kalt=np.clip((sp[...,2]-sp[...,0])/24,0,1)[...,None];sp[...,:3]=sp[...,:3]*(1-kalt)+sp[...,2::-1]*np.float32([1.04,.96,.88])*kalt
        weg=k.maske([[(380,190),(533,190),(533,430),(507,424),(480,436),(454,441),(426,440),(380,430)]],.6);q=q.copy();q[...,3]*=1-weg*(xx<533);q=k.ueber(q,sp)
        a=k.maske([AERMEL],.7);arm=q.copy();arm[...,3]*=a;leib=q.copy();leib[...,3]*=1-a
        d=k.maske(DAHINTER,.7);vorn=leib.copy();vorn[...,3]*=1-d;loch=((k.maske(DAHINTER,0)>.5)&(leib[...,3]<200)).astype(np.uint8);f=cv2.inpaint(cv2.resize(leib[...,:3].clip(0,255).astype(np.uint8),(512,768),interpolation=cv2.INTER_AREA),cv2.resize(cv2.dilate(loch,np.ones((9,9),np.uint8)),(512,768),interpolation=cv2.INTER_NEAREST),4,cv2.INPAINT_TELEA);f=cv2.resize(f,(1024,1536),interpolation=cv2.INTER_CUBIC).astype(np.float32);f*=np.minimum(1,44/np.maximum(f.max(-1),1))[...,None] # shadow, never the silver beside it
        lz=cv2.GaussianBlur(cv2.dilate(loch,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),1)[...,None];saum=np.interp(xx[0],[330,446,462,765],[1478,1478,1480,1482])[None]
        weit=cv2.GaussianBlur(cv2.dilate((d>.5).astype(np.uint8),np.ones((15,15),np.uint8)).astype(np.float32),(0,0),1)
        hinten=np.dstack([leib[...,:3]*(1-lz)+f*lz*.8,np.maximum(leib[...,3]*weit,lz[...,0]*(yy<saum)*255.)]).astype(np.float32)
        w=lambda x:k.verzerre(np.float32(x),Q,ZIEL[modell]);h,v=w(hinten),w(vorn);s=k.verzerre(arm,ARM,ARMZIEL[modell]);v=k.ueber(k.ueber(v,s),brosche(k,q,*((513,276,1.36) if modell=='w' else (511.5,273,1.2))))
        v[...,3]*=1-k.maske([GESICHT[modell]],.7);t=ohne_riemen(k,base,modell);t[...,3]*=(1-k.maske([GESICHT[modell]],.7));sch=np.dstack([t[...,:3]*0,cv2.GaussianBlur(np.roll(v[...,3],5,0),(0,0),4)*.4*(base[...,3]/255)]).astype(np.float32)
        return h,k.ueber(k.ueber(t,sch),v)
    j=dict(modell=f'char_basis_{modell}',bau=bau)
    if modell=='w':j['davor']=[KOPF_W,ZOPF_W]
    return j
SCHWARZ=[(0,(6,5,7)),(.12,(24,20,24)),(.28,(62,52,54)),(.45,(126,112,108)),(.7,(204,190,180)),(1,(248,240,232))]
QM=[(430,555),(628,568),(410,590),(655,615),(530,610),(533,575),(354,700),(693,700),(345,800),(713,800),(263,1110),(762,1095),(70,1460),(945,1460),(395,1250),(437,1250),(533,1478),(548,900),(540,1240),(650,950),(660,1300)]
ZM=[(383,530),(630,542),(376,574),(641,596),(508,582),(510,548),(341,695),(668,700),(318,800),(694,800),(250,1105),(756,1100),(140,1478),(862,1478),(372,1250),(424,1250),(510,1488),(535,900),(525,1240),(640,950),(650,1300)]
def mann():
    # his gown is closed: the cut of his adept's robe in black, with belt, chains and draped skirt of the gown
    def bau(k):
        r=np.float32(k.lade('lang_robe_a_m'));h=cv2.GaussianBlur(r,(0,0),1.2);haut=(h[...,0]>h[...,2]*1.45)&(h[...,0]>58);frei=k.maske([[(330,0),(700,0),(700,205),(560,222),(520,258),(518,345),(504,345),(500,258),(455,222),(330,205)]],0)>.5
        ecke=k.maske([[(205,705),(300,705),(300,870),(205,870)],[(695,705),(790,705),(790,870),(695,870)],[(270,1455),(400,1455),(400,1536),(270,1536)],[(600,1455),(730,1455),(730,1536),(600,1536)]],0)>.5
        haut=cv2.morphologyEx((haut&ecke).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));aus=cv2.GaussianBlur(((haut>0)|frei).astype(np.float32),(0,0),.8);l=k.hell(r);stoff=np.dstack([k.rampe(np.clip(l*1.12,0,1),SCHWARZ),r[...,3]*(1-aus)]).astype(np.float32)
        q=kleid(k);a=k.maske([AERMEL],.7);u=k.maske([[(420,540),(470,573),(500,572),(533,560),(566,580),(632,556),(720,650),(990,1536),(0,1536),(300,700),(390,620)]],.8);s=q.copy();s[...,3]*=u*(1-a);s=k.verzerre(s,QM,ZM)
        s[...,3]*=1-cv2.GaussianBlur(((haut>0)&(yy<900)).astype(np.float32),(0,0),.8);b=q.copy();b[...,3]*=k.maske([[(506,262),(522,252),(533,246),(545,252),(561,262),(548,276),(533,290),(519,276)]],.8)
        M=np.float32([[1.5,0,510-1.5*533],[0,1.5,405-1.5*267]]);v=b.copy();v[...,:3]*=v[...,3:]/255;v=np.clip(cv2.warpAffine(v,M,(B,H),flags=cv2.INTER_CUBIC),0,255);v[...,:3]=np.where(v[...,3:]>1,np.clip(v[...,:3]/np.maximum(v[...,3:],1)*255,0,255),0)
        sch=np.dstack([s[...,:3]*0,cv2.GaussianBlur(np.roll(s[...,3],6,0),(0,0),6)*.45*(stoff[...,3]/255)]).astype(np.float32);return None,k.ueber(k.ueber(k.ueber(stoff,sch),s),v)
    from hals import kuerzer
    return dict(modell='lang_robe_a_m',bau=bau,nachher=lambda k,b,g:(kuerzer(b),kuerzer(g))) # painted on him with the long neck, then brought to the new place
ORNAT={'char_silberornat_w':frau('w'),'char_silberornat_w2':frau('w2'),'char_silberornat_m':mann()}
