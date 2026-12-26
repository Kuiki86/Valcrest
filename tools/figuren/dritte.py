# The third heroine: every garment of the second one, fitted to her body. Her long lock falls over the left shoulder, in front of the cloth.
import numpy as np,cv2
from stuecke import JOBS
from zweite import ZWEITE
from fest import FEST
VON3=[(511,215),(471,215),(550,215),(452,244),(574,242),(378,256),(640,258),(340,320),(669,320),(337,380),(671,380),(396,367),(627,367),(511,367),(430,480),(590,480),(511,480),
 (317,480),(295,520),(270,600),(242,680),(233,720),(379,480),(355,560),(304,640),(280,680),(689,480),(709,520),(733,600),(758,680),(767,720),(630,480),(651,560),(699,640),(722,680),(230,800),(768,800),
 (354,640),(649,640),(355,720),(664,720),(511,700),(379,840),(639,840),(411,960),(603,960),(392,1080),(619,1080),(398,1200),(609,1200),(408,1320),(596,1320),(448,1320),(555,1320),(386,1440),(619,1440),(420,1476),(590,1476),(505,840),(513,840),(487,1080),(523,1080),
 (143,1422),(878,1422),(511,1437),(200,1100),(820,1100)]
NACH3=[(525,213),(486,213),(564,213),(468,244),(590,244),(385,258),(660,264),(345,320),(688,320),(341,380),(689,380),(405,370),(648,370),(527,370),(443,485),(602,485),(525,485),
 (322,480),(302,520),(280,600),(251,680),(243,720),(389,480),(365,560),(314,640),(293,680),(706,480),(726,520),(747,600),(772,680),(785,720),(641,480),(664,560),(713,640),(736,680),(243,802),(794,802),
 (362,640),(670,640),(352,720),(683,720),(521,702),(386,840),(652,840),(420,960),(616,960),(389,1080),(637,1080),(392,1200),(625,1200),(400,1330),(604,1330),(442,1330),(563,1330),(384,1460),(622,1460),(412,1502),(592,1502),(512,840),(523,840),(488,1080),(537,1080),
 (140,1444),(890,1444),(520,1460),(203,1108),(830,1108)]
LOCKE=[(296,150),(482,150),(478,215),(480,235),(474,250),(463,267),(441,271),(428,279),(420,290),(416,305),(414,320),(411,332),(405,342),(396,350),(386,357),(383,349),(384,335),(383,322),(375,311),(368,300),(358,308),(350,322),(349,334),(352,346),(347,352),(343,378),(330,388),(296,388)]
GESICHT3=[(300,0),(720,0),(640,110),(578,150),(566,176),(548,192),(528,197),(508,192),(486,176),(470,150),(300,150)]
HAENDE=[[(215,650),(305,650),(305,860),(215,860)],[(725,650),(812,650),(812,860),(725,860)]]
yy,xx=np.mgrid[0:1536,0:1024]
def dritte(job,von=VON3,nach=NACH3,dazu=[],weg=[]):
    liste=[];alt=[(a,b) for a,b in zip(von,nach) if not dazu or a not in((396,367),(627,367))];von,nach=(list(z) for z in zip(*(alt+dazu)))
    def bau(k):
        base=np.float32(k.lade('char_basis_w3'));ba=base[...,3];hinten,vorn=job['bau'](k);hinten=np.zeros_like(vorn) if hinten is None else hinten
        offen=((hinten[...,3]>128)&(vorn[...,3]<128)&(yy>560)).astype(np.float32)*255
        h=k.verzerre(np.float32(hinten),von,nach);v=k.verzerre(np.float32(vorn),von,nach);o=k.verzerre(np.dstack([offen]*3+[np.full(offen.shape,255,np.float32)]).astype(np.float32),von,nach)[...,0]
        # her hands lie in front of the cloth wherever the sleeve is open
        z=cv2.dilate((o>128).astype(np.uint8),np.ones((26,31),np.uint8),anchor=(15,25))>0;hand=z&(ba>20)&(k.maske(HAENDE,0)>.5);v[...,3]*=1-cv2.GaussianBlur(hand.astype(np.float32),(0,0),.9)
        v[...,3]*=1-k.maske([GESICHT3],.7);v=k.ueber(ohne_traeger(k,base),v)
        w=np.zeros((1536,1024),np.uint8)
        for p in job['verdeckt']:cv2.fillPoly(w,[np.int32(p)],1)
        w=k.verzerre(np.dstack([w*255.]*3+[np.full(w.shape,255.)]).astype(np.float32),von,nach)[...,0]>128;w&=~hand;w=cv2.dilate(w.astype(np.uint8),np.ones((5,5),np.uint8));ct,_=cv2.findContours(w,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);liste[:]=[[tuple(map(int,q[0])) for q in u] for u in ct if len(u)>40]+weg
        return h,v
    return dict(modell='char_basis_w3',verdeckt=liste,bau=bau,davor=[LOCKE],spiel=30)
liste_w2={**{k:v for k,v in {**JOBS,**ZWEITE,**FEST}.items() if k.endswith('_w2')}}
DRITTE={k[:-1]+'3':dritte(v) for k,v in liste_w2.items()}
# sleeveless: the breastplate reaches to her arms, nothing of the basic set beside it
DRITTE['char_kampfmagier_w3']=dritte(liste_w2['char_kampfmagier_w2'],dazu=[((616,340),(656,340)),((617,370),(658,370)),((612,402),(652,403)),((406,340),(396,340)),((405,370),(397,370)),((410,402),(402,403)),((392,570),(384,570)),((632,570),(658,570))],weg=[[(380,560),(402,560),(425,612),(380,608)],[(638,565),(662,565),(662,608),(632,610)]])
# ---- painted armour and robes of the second heroine: head and hands were cut out with a selection model (masken/), her own take their place
MASS={"heilig": {"x": 519.0, "kinn": 210.0, "sohle": 1481}, "jaeger": {"x": 518.0, "kinn": 210.0, "sohle": 1482}, "kette": {"x": 518.9, "kinn": 212.3, "sohle": 1502}, "leder": {"x": 517.9, "kinn": 213.3, "sohle": 1503}, "mantel": {"x": 518.0, "kinn": 210.0, "sohle": 1501}, "platte": {"x": 516.9, "kinn": 211.3, "sohle": 1466}, "schatten": {"x": 515.9, "kinn": 215.3, "sohle": 1500}, "rc11_b01": {"x": 520.0, "kinn": 209.0, "sohle": 1500}, "rc11_b02": {"x": 516.9, "kinn": 214.3, "sohle": 1500}, "rc11_b03": {"x": 518.0, "kinn": 228.0, "sohle": 1499}, "rc11_b04": {"x": 519.0, "kinn": 210.0, "sohle": 1499}, "rc11_b05": {"x": 517.0, "kinn": 210.0, "sohle": 1500}, "rc11_b06": {"x": 520.1, "kinn": 207.7, "sohle": 1499}, "rc11_b07": {"x": 517.9, "kinn": 210.3, "sohle": 1499}, "rc11_b08": {"x": 516.1, "kinn": 206.7, "sohle": 1500}, "rc11_b09": {"x": 517.9, "kinn": 215.3, "sohle": 1500}, "rc11_b10": {"x": 517.1, "kinn": 223.7, "sohle": 1500}, "rc11_b11": {"x": 518.0, "kinn": 209.0, "sohle": 1500}, "rc11_b12": {"x": 519.1, "kinn": 218.7, "sohle": 1499}, "rc11_b13": {"x": 519.0, "kinn": 207.0, "sohle": 1500}, "rc11_b14": {"x": 519.0, "kinn": 210.0, "sohle": 1500}, "rc11_b15": {"x": 520.0, "kinn": 209.0, "sohle": 1500}, "rc11_b16": {"x": 518.9, "kinn": 209.3, "sohle": 1500}, "rc11_b17": {"x": 516.9, "kinn": 211.3, "sohle": 1500}, "rc11_b18": {"x": 507.9, "kinn": 211.3, "sohle": 1499}, "rc11_b19": {"x": 518.1, "kinn": 226.7, "sohle": 1499}, "rc11_b20": {"x": 513.0, "kinn": 209.0, "sohle": 1500}, "rc11_b21": {"x": 518.0, "kinn": 211.0, "sohle": 1500}, "rc11_b22": {"x": 518.0, "kinn": 209.0, "sohle": 1500}, "rc11_b23": {"x": 520.1, "kinn": 207.7, "sohle": 1500}, "rc11_b24": {"x": 517.1, "kinn": 211.7, "sohle": 1500}, "robe_bann_n": {"x": 512.9, "kinn": 212.3, "sohle": 1504}, "robe_bann_a": {"x": 513.0, "kinn": 211.0, "sohle": 1504}, "robe_bann_m": {"x": 512.9, "kinn": 211.3, "sohle": 1507}, "robe_beschw_n": {"x": 513.0, "kinn": 212.0, "sohle": 1505}, "robe_beschw_a": {"x": 513.0, "kinn": 211.0, "sohle": 1504}, "robe_beschw_m": {"x": 513.0, "kinn": 211.0, "sohle": 1507}, "robe_erk_n": {"x": 512.9, "kinn": 212.3, "sohle": 1504}, "robe_erk_a": {"x": 512.0, "kinn": 210.0, "sohle": 1512}, "robe_erk_m": {"x": 512.9, "kinn": 212.3, "sohle": 1507}, "robe_illu_n": {"x": 514.0, "kinn": 211.0, "sohle": 1505}, "robe_illu_a": {"x": 512.9, "kinn": 212.3, "sohle": 1504}, "robe_illu_m": {"x": 513.0, "kinn": 211.0, "sohle": 1504}, "robe_nekro_n": {"x": 512.9, "kinn": 211.3, "sohle": 1512}, "robe_nekro_a": {"x": 512.0, "kinn": 211.0, "sohle": 1506}, "robe_nekro_m": {"x": 512.9, "kinn": 212.3, "sohle": 1505}, "robe_verz_n": {"x": 512.9, "kinn": 211.3, "sohle": 1505}, "robe_verz_a": {"x": 513.0, "kinn": 211.0, "sohle": 1511}, "robe_verz_m": {"x": 513.0, "kinn": 211.0, "sohle": 1506}, "robe_hervor_m": {"x": 513.0, "kinn": 211.0, "sohle": 1504}, "robe_verw_n": {"x": 512.9, "kinn": 212.3, "sohle": 1505}, "robe_n": {"x": 516.9, "kinn": 210.3, "sohle": 1503}}
HAND={"heilig_l": [272, 752, 689, 827], "heilig_r": [747, 755, 690, 827], "jaeger_l": [280, 740, 678, 814], "jaeger_r": [741, 742, 680, 816], "kette_l": [257, 765, 697, 844], "kette_r": [762, 769, 698, 845], "mantel_l": [273, 746, 664, 833], "mantel_r": [745, 747, 664, 833], "schatten_l": [267, 767, 703, 843], "schatten_r": [753, 770, 702, 843], "leder_l": [263, 736, 640, 843], "leder_r": [753, 740, 640, 845], "rc11_b01_l": [274, 774, 712, 842], "rc11_b01_r": [750, 774, 712, 842], "rc11_b10_l": [273, 775, 720, 836], "rc11_b10_r": [748, 775, 719, 837], "rc11_b23_l": [257, 721, 655, 799], "rc11_b23_r": [760, 724, 655, 799], "robe_n_l": [266, 745, 654, 843], "robe_n_r": [753, 748, 652, 845], "robe_verw_n_l": [268, 746, 673, 826], "robe_verw_n_r": [751, 745, 669, 826], "robe_hervor_m_l": [256, 751, 697, 817], "robe_hervor_m_r": [759, 754, 698, 821], "robe_bann_n_l": [276, 763, 701, 832], "robe_bann_n_r": [747, 761, 701, 830], "robe_bann_a_l": [273, 764, 707, 833], "robe_bann_a_r": [745, 764, 708, 833], "robe_bann_m_l": [267, 750, 693, 817], "robe_bann_m_r": [752, 750, 692, 817], "robe_beschw_n_l": [266, 758, 693, 830], "robe_beschw_n_r": [750, 757, 694, 828], "robe_beschw_a_l": [264, 769, 719, 831], "robe_beschw_a_r": [754, 769, 719, 830], "robe_beschw_m_l": [265, 755, 699, 823], "robe_beschw_m_r": [752, 756, 700, 823], "robe_erk_n_l": [266, 754, 690, 828], "robe_erk_n_r": [751, 754, 691, 827], "robe_erk_a_l": [265, 757, 705, 821], "robe_erk_a_r": [749, 758, 707, 822], "robe_illu_n_l": [267, 755, 704, 819], "robe_illu_n_r": [746, 755, 704, 819], "robe_illu_a_l": [258, 773, 724, 834], "robe_illu_a_r": [755, 775, 726, 834], "robe_nekro_n_l": [264, 763, 718, 821], "robe_nekro_n_r": [753, 763, 719, 822], "robe_verz_n_l": [263, 758, 707, 823], "robe_verz_n_r": [753, 759, 708, 823], "robe_verz_a_l": [267, 762, 706, 828], "robe_verz_a_r": [751, 763, 707, 828], "robe_verz_m_l": [264, 761, 706, 828], "robe_verz_m_r": [748, 762, 707, 829]}
import os
from PIL import Image
MASKEN=os.path.join(os.path.dirname(os.path.abspath(__file__)),'masken')
def maske_von(datei,x,y):
    m=np.zeros((1536,1024),np.uint8);f=f'{MASKEN}/{datei}.png'
    if os.path.exists(f):q=np.asarray(Image.open(f).convert('L'));m[y:y+q.shape[0],x:x+q.shape[1]]=q
    return m
def kopfmaske(n):
    m=(maske_von('k_'+n,330,0)>128).astype(np.uint8);o=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));_,l,s,_=cv2.connectedComponentsWithStats(o,connectivity=4);g=l==s[1:,4].argmax()+1;return m&cv2.dilate(g.astype(np.uint8),np.ones((11,11),np.uint8))
def paare(n):
    c=MASS[n];x,kinn,sohle=c['x'],c['kinn'],c['sohle'];von=[(x,kinn+15),(x-45,kinn+40),(x+45,kinn+40)];nach=[(526,kinn+9),(481,kinn+36),(571,kinn+36)]
    for dx,y,zx,zy in((-150,290,-146,288),(150,290,150,288),(-80,500,-79,498),(80,500,81,498),(-150,680,-150,680),(150,680,154,680),(-150,1000,-150,1002),(150,1000,155,1002),(-110,1420,-116,1422),(110,1420,106,1422),(-400,1400,-408,1402),(400,1400,404,1402),(-400,800,-402,800),(400,800,404,800)):von.append((x+dx,y));nach.append((526+zx if abs(dx)<300 else 522+zx,zy))
    for dx in(-90,90):von.append((x+dx,sohle));nach.append((519+dx,1502))
    if n in('leder','jaeger'):von+=[(x-118,350),(x+118,350),(x-80,485),(x+80,485)];nach+=[(403,352),(651,352),(441,485),(604,485)]
    if n=='leder':von+=[(x+126,372),(x+120,408),(x-126,372),(x-120,408)];nach+=[(671,372),(661,410),(389,372),(398,410)]
    if n=='schatten':nach=[(a,236 if y==kinn+36 else 216 if y==kinn+9 else 272 if y==288 else b) for (a,b),(_,y) in zip(nach,[(p[0],p[1]) for p in nach])]
    for s,zx,zy in(('l',268,834),('r',765,838)):
        h=HAND.get(n+'_'+s)
        if h:von+=[(h[0],h[3]),(h[0],h[3]-90),(h[0]+(30 if s=='l' else -30),h[3]-190)];nach+=[(zx,zy),(zx,zy-90),(zx+(30 if s=='l' else -30),zy-190)]
    return von,nach
RUMPF=[(420,250),(405,330),(403,400),(425,440),(441,485),(400,560),(362,640),(670,640),(640,560),(604,485),(622,440),(651,390),(650,330),(632,250)]
TRAEGER=[[(486,238),(474,236),(438,298),(420,335),(432,340),(452,305)],[(561,236),(573,234),(640,335),(628,344),(596,300)]]
ECKE={'leder':[('arml',230,250),('armr',600,250)],'jaeger':[('arml',290,380),('armr',590,380)],'heilig':[('bein',330,960)],'schatten':[('fuss',360,1340)],'robe_n':[('fuss',360,1260)]}
BLOND=[(0,(24,12,6)),(.10,(96,56,26)),(.26,(178,118,58)),(.5,(234,178,106)),(1,(255,234,184))]
SCHWARZ=[[(408,395),(420,440),(428,480),(425,500),(440,520),(420,545),(395,570),(400,500)],[(612,395),(630,440),(640,500),(650,560),(620,540),(604,500)]]
TIEFER=[(350,552),(398,552),(392,575),(380,596),(350,606)]
# crowned armours: her head reaches higher than the old one, the figure stands a little lower in the picture to make room
KRONE={'rc11_b10':(380,0,(-5,7),[(418,165),(425,140),(440,118),(455,95),(475,75),(500,70),(500,170)]),'rc11_b12':(360,0,(-6,12),[(430,150),(437,110),(452,84),(480,66),(500,60),(500,150)]),'rc11_b19':(380,0,(-5,5),None)}
OEFFNUNG=[(508,56),(540,62),(565,84),(590,119),(615,159),(628,194),(630,214),(618,240),(600,256),(590,262),(560,280),(470,285),(442,276),(405,272),(396,262),(400,250),(383,226),(382,206),(398,176),(420,146),(440,111),(462,81),(485,62)]
MASSSTAB=.972
def setze(q,dx,dy,s=1.):return cv2.warpAffine(q,np.float32([[s,0,dx],[0,s,dy]]),(1024,1536),flags=cv2.INTER_CUBIC if s!=1 else cv2.INTER_NEAREST,borderValue=0)
def kleiner(b):
    v=b.astype(np.float32);v[...,:3]*=v[...,3:]/255;v=np.clip(setze(v,512*(1-MASSSTAB),1502*(1-MASSSTAB),MASSSTAB),0,255);v[...,:3]=np.where(v[...,3:]>.5,v[...,:3]/np.maximum(v[...,3:],.5)*255,0);return np.rint(v.clip(0,255)).astype(np.uint8)
def gekroent(n):
    x,y,(dx,dy),frei=KRONE[n]
    def f(k,bild,basis):
        q=np.float32(k.lade(f'char_{n}_w2'));m=(maske_von(f'z_{n}_krone',x,y)>128).astype(np.uint8)
        if frei:cv2.fillPoly(m,[np.int32(frei)],0)
        q[...,3]*=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.8);return np.rint(k.ueber(np.float32(kleiner(bild)),setze(q,dx,dy))).clip(0,255).astype(np.uint8),kleiner(basis)
    return f
def kapuze(k,bild,basis):
    q=np.float32(k.lade('char_schatten_w2'));off=k.maske([OEFFNUNG],.8);ring=q.copy();ring[...,3]*=(1-off)*(k.maske([[(330,0),(690,0),(690,262),(618,268),(600,256),(570,240),(470,240),(400,252),(380,268),(330,262)]],.8));futter=np.dstack([np.full(q.shape[:2]+(3,),(13,10,9),np.float32),k.maske([OEFFNUNG],.8)*255*(yy<300)]).astype(np.float32)
    t=ohne_traeger(k,np.float32(k.lade('char_basis_w3')));t[...,3]*=off_unten(k)*(yy<266);bild=k.ueber(np.float32(bild),t) # the straps came back with the opening
    b=k.ueber(setze(futter,-3,16),np.float32(kleiner(bild)));return np.rint(k.ueber(b,setze(ring,-3,16))).clip(0,255).astype(np.uint8),kleiner(basis)
def ohne_traeger(k,base):
    # the straps of the basic garment are not the model: where a neckline is open there is skin
    m=(k.maske(TRAEGER,0)>.3).astype(np.uint8);q=cv2.inpaint(base[...,:3].clip(0,255).astype(np.uint8),m,6,cv2.INPAINT_TELEA);return np.dstack([cv2.GaussianBlur(q,(0,0),1.2),cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)*255*(yy>np.where(xx>550,243,236))*(yy<318)]).astype(np.float32)
def off_poly():return [((x-3-512*(1-MASSSTAB))/MASSSTAB,(y+16-1502*(1-MASSSTAB))/MASSSTAB) for x,y in OEFFNUNG]
def off_unten(k):return k.maske([off_poly()],0)
def natur(n,locke=LOCKE):
    un={}
    def bau(k):
        q=np.float32(k.lade(f'char_{n}_w2'));K=kopfmaske(n);Z=np.maximum(maske_von(f'h_{n}_l',190,640),maske_von(f'h_{n}_r',660,640))>128
        E=np.zeros_like(Z)
        for t_,x_,y_ in ECKE.get(n,[]):E|=maske_von(f'z_{n}_{t_}',x_,y_)>128
        E&=~Z
        if n=='schatten':K=np.maximum(K,((yy<275)&(k.maske([[(330,0),(690,0),(690,255),(612,262),(590,262),(560,240),(548,236),(520,250),(478,236),(462,225),(440,262),(405,275),(372,275),(330,262)]],0)>.5)).astype(np.uint8))
        hz=(maske_von(f'haar_{n}',0,0)>128).astype(np.uint8)
        if hz.any():
            q8=cv2.GaussianBlur(q,(0,0),1.2);tz=np.zeros_like(hz)
            if n in('kette','platte','rc11_b02','rc11_b12','rc11_b16','rc11_b05','rc11_b07'):cv2.fillPoly(tz,[np.int32(TIEFER)],1);hz|=tz&((q[...,3]>60)&(q8[...,:3].max(-1)<120)&(q8[...,0]>q8[...,2]*1.5)).astype(np.uint8)
            q=k.misch(q,k.rampe(k.hell(q),BLOND),cv2.GaussianBlur(hz.astype(np.float32),(0,0),.9))
        if n=='robe_n':q[...,3]*=1-cv2.GaussianBlur((k.maske(SCHWARZ,0)>.5)*(q[...,:3].max(-1)<46)*1.,(0,0),.8)
        if n in('leder','platte'):q[...,3]*=yy<1468 if n=='platte' else yy<1504
        if n=='mantel':q[...,3]*=1-cv2.GaussianBlur(((q[...,:3].max(-1)<30)&(k.maske([[(496,895),(526,895),(526,990),(496,990)],[(436,1265),(490,1265),(490,1325),(436,1325)],[(632,940),(690,940),(690,1335),(632,1335)]],0)>.5))*1.,(0,0),.8)
        if n in('leder','platte'):q[...,3]*=~((q[...,:3].max(-1)<45)&(yy>(1487 if n=='leder' else 1436)))
        Z=Z.astype(np.uint8);E=E.astype(np.uint8);raus=cv2.dilate(E,np.ones((5,5),np.uint8))|cv2.dilate(K,np.ones((5,5),np.uint8))|cv2.dilate(Z,np.ones((5,5),np.uint8));al=q[...,3].copy();rest=al*(1-cv2.GaussianBlur(raus.astype(np.float32),(0,0),.8))
        # loose hairs around the old head
        _,l,s,_=cv2.connectedComponentsWithStats((rest>60).astype(np.uint8),connectivity=8);weg=np.isin(l,np.where(s[:,4]<900)[0]);rest[weg|((l==0)&(yy<300)&(cv2.dilate((l>0).astype(np.uint8)&(~weg).astype(np.uint8),np.ones((5,5),np.uint8))==0))]=0
        vorn=np.dstack([q[...,:3],rest]).astype(np.float32)
        # behind the hands the cloth goes on
        voll=(rest>128).astype(np.uint8);zu=cv2.morphologyEx(voll,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))&cv2.dilate(Z,np.ones((9,9),np.uint8))&(1-voll);klein=q[...,:3].clip(0,255).astype(np.uint8);f=cv2.inpaint(cv2.resize(klein,(512,768),interpolation=cv2.INTER_AREA),cv2.resize(raus,(512,768),interpolation=cv2.INTER_NEAREST),4,cv2.INPAINT_TELEA);f=cv2.resize(f,(1024,1536),interpolation=cv2.INTER_CUBIC)
        hinten=np.dstack([np.where(raus[...,None]>0,f,q[...,:3]),cv2.GaussianBlur(np.maximum(voll,zu).astype(np.float32),(0,0),.8)*255]).astype(np.float32);hinten[(yy<560)&(raus>0)]=0
        von,nach=paare(n);w=lambda a:k.verzerre(np.float32(a),von,nach);h,v=w(hinten),w(vorn);z=w(np.dstack([Z*255.,K*255.,E*255.,np.full(Z.shape,255.)]))
        v[...,3]*=1-k.maske([GESICHT3],.7);h[...,3]*=(yy>250)
        base=np.float32(k.lade('char_basis_w3'));ba=base[...,3]
        frei=(cv2.dilate((z[...,0]>128).astype(np.uint8),np.ones((24,27),np.uint8),anchor=(13,23))>0)&((xx<312)|(xx>718))|((cv2.dilate((z[...,2]>128).astype(np.uint8),np.ones((9,9),np.uint8))>0)&((k.maske([RUMPF],0)<.5)|((cv2.erode((k.maske([RUMPF],0)>.5).astype(np.uint8),np.ones((31,31),np.uint8))==0)&(cv2.GaussianBlur(base,(0,0),1)[...,0]>1.35*cv2.GaussianBlur(base,(0,0),1)[...,2]))))
        hand=frei&(ba>20);v[...,3]*=1-cv2.GaussianBlur((hand&(yy>560)).astype(np.float32),(0,0),.9)
        schulter=np.interp(xx[0],[560,566,585,600,615,640],[262,238,249,255,261,262])[None]
        kopf=(yy<np.where(xx>560,schulter,262))|((cv2.dilate((z[...,1]>128).astype(np.uint8),np.ones((9,9),np.uint8))>0)&(yy<345)&(np.abs(xx-526)<60));
        if n=='schatten':kopf=setze(np.float32(off_unten(k)),0,0)>.5
        un['m']=cv2.GaussianBlur((~(kopf|frei)).astype(np.float32),(0,0),.8)
        v=k.ueber(ohne_traeger(k,base),v)
        return h,v
    j=dict(modell='char_basis_w3',unsichtbar=un,bau=bau,davor=[locke])
    if n in KRONE:j['nachher']=gekroent(n)
    if n=='schatten':j['nachher']=kapuze;j['davor']=[[(x_,min(y_,265)) for x_,y_ in off_poly()]]
    return j
NATUR={f'char_{n}_w3':natur(n) for n in MASS}
DRITTE.update(NATUR)
