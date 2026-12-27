# Underwear of the blonde heroine (w3): the author's paintings, front and back, become pictures for the game.
# python waesche.py <folder with w3_f_*.png and w3_r_*.png> [--webp]
# KORREKTUR=<folder>: corrected paintings from waesche_korrektur/ go before the delivered ones.
# Only size, place, cut-out edge, compression and the tone of the skin are touched, never the figure or the cloth.
import sys,os,numpy as np,cv2
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));B,H=1024,1536;OBEN,UNTEN=15,1505 # head and soles of the front views, close to char_basis_w3
SETS={'elfenbein_satin':'elfenbein_satin','saphir_schwarz_silber':'saphir_schwarz_silber','amethyst_violett_gold':'amethyst_violett_gold','elfenbein_rueschenkorsage':'elfenbein_rueschenkorsage','basis_riemen':'riemchen','g2_01_lavendel':'lavendel','g2_02_gothic_schwarz':'gothic_schwarz','g2_03_nachtblau':'nachtblau','g2_04_schwarz_gold':'schwarz_gold','g2_05_weinrot':'weinrot','g2_07_elfenbein_gold':'elfenbein_gold','g2_08_schwarzer_neckholder':'schwarzer_neckholder','g3_01_standard':'standard','g3_02_crop_top_schwarz':'crop','g4_01_weisse_rueschen':'weisse_rueschen','g4_02_standard_schwarz_gold':'standard_schwarz_gold','g4_03_rotes_samtherz':'rotes_samtherz','g4_04_marineblau_blumenborte':'marineblau_blumenborte','g4_05_indigo_schnuerung':'indigo_schnuerung','g4_06_weisse_pfotenversion':'weisse_pfotenversion','g4_07_schwarzer_katzen_cutout':'schwarzer_katzen_cutout','g5_07_schwarze_spitze':'schwarze_spitze','schnallengewand_schwarz':'schnallengewand_schwarz','elfenbein_gold_mondsichel':'elfenbein_gold_mondsichel'}
SCHWARZER_RAND={('g2_07_elfenbein_gold','r')} # the front view comes from the picture the game had before (git show 18437450:img/char_uw_elfenbein_gold_w3.webp), put into KORREKTUR as PNG
def entrande(q):
    # remains of the black background: nearly black and at the outside, or shut in between the outer curls; no black cloth in this set
    a=q[...,3];hell=q[...,:3].max(2);aus=a<8;nah=cv2.distanceTransform((~aus).astype(np.uint8),cv2.DIST_L2,5)<70
    haar=np.zeros(a.shape,bool);haar[:640]=True;schwarz=(hell<48)&~aus&nah&haar
    n,l,st,_=cv2.connectedComponentsWithStats(schwarz.astype(np.uint8),connectivity=8);loch=np.isin(l,np.nonzero(st[:,4]>=25)[0])&schwarz
    weg=aus|loch
    for _ in range(9): # follow the soft dark edge up to the lit hair
        weg|=(cv2.dilate(weg.astype(np.uint8),np.ones((3,3)))>0)&(hell<92)
    k=cv2.GaussianBlur((~weg).astype(np.float32),(0,0),.9);a=np.minimum(a,np.clip((k-.4)/.55,0,1)*255)
    kern=((a>250)&(hell>110)).astype(np.float32);w=cv2.GaussianBlur(kern,(0,0),2.5)[...,None];f=cv2.GaussianBlur(q[...,:3]*kern[...,None],(0,0),2.5)/np.maximum(w,1e-3)
    saum=(cv2.dilate(weg.astype(np.uint8),np.ones((5,5)))>0)&(hell<110)&(w[...,0]>.02) # the thin edge takes the colour of the figure beside it
    return np.dstack([np.where(saum[...,None],f,q[...,:3]),a])
def passe(q):
    y=np.nonzero((q[...,3]>128).any(1))[0];s=(UNTEN-OBEN)/(y[-1]+1-y[0])
    if abs(s-1)<.003 and abs(y[0]-OBEN)<=3:return q,1
    x=np.nonzero((q[...,3]>128).any(0))[0];m=(x[0]+x[-1]+1)/2;p=np.dstack([q[...,:3]*q[...,3:]/255,q[...,3]]);p=cv2.warpAffine(p,np.float32([[s,0,m-s*m],[0,s,OBEN-s*y[0]]]),(B,H),flags=cv2.INTER_CUBIC);a=np.clip(p[...,3:],0,255);return np.dstack([np.clip(p[...,:3]/np.maximum(a,1)*255,0,255),a]),s
# skin: every picture gets the tone of char_basis_w3, which her armour, robes and festive clothes share
ZONEN={'gesicht':(455,70,570,190),'arm':(290,330,400,600),'arm2':(620,330,740,600),'rumpf':(440,480,590,570),'schenkel':(350,760,670,800),'wade':(350,1050,670,1300)}
def _lab(q):return cv2.cvtColor(np.float32(q[...,:3])/255,cv2.COLOR_RGB2LAB)
def _haut(l,a): # how much a pixel is skin: warm hue, coloured, neither black nor white; red velvet and gold fall out
    c=np.hypot(l[...,1],l[...,2]);w=np.degrees(np.arctan2(l[...,2],l[...,1]));return np.clip((c-20)/14,0,1)*np.clip((w-34)/7,0,1)*np.clip((71-w)/8,0,1)*np.clip((l[...,0]-14)/16,0,1)*(a>0)
def zonen(q):
    l=_lab(q);m=(_haut(l,q[...,3])>.95)&(q[...,3]>250)&(l[...,0]>48);r={}
    for n,(x0,y0,x1,y1) in ZONEN.items():
        t=m[y0:y1,x0:x1]
        if t.mean()>.12:r[n]=np.median(l[y0:y1,x0:x1][t],0)
    return r
_ziel=None
def hautton(q,rueck):
    global _ziel
    if _ziel is None:_ziel=zonen(np.array(Image.open(f'{R}/img/char_basis_w3.webp').convert('RGBA')))
    ist=zonen(q);ist.pop('gesicht',None) if rueck else None;d={n:_ziel[n]-v for n,v in ist.items()};mitte=np.median([d[n] for n in d if n.startswith('arm')],0)
    d={n:v for n,v in d.items() if np.abs(v-mitte).max()<7} # a zone under sheer cloth or stockings is no measure
    if rueck:d['nacken']=mitte
    y,x=np.mgrid[0:H,0:B].astype(np.float32);G=np.zeros((H,B),np.float32);S=np.zeros((H,B,3),np.float32)
    for n,v in d.items():
        x0,y0,x1,y1=ZONEN.get(n,(455,170,570,260));g=np.exp(-(((x-(x0+x1)/2)/150)**2+((y-(y0+y1)/2)/150)**2)/2)+1e-6/(1+((x-(x0+x1)/2)**2+(y-(y0+y1)/2)**2)/1e4);G+=g;S+=g[...,None]*np.float32(v)
    l=_lab(q);w=cv2.GaussianBlur(np.float32(_haut(l,q[...,3])),(0,0),1)[...,None];l+=S/G[...,None]*np.float32([.8,1,1])*w;o=q.copy();o[...,:3]=np.rint(np.clip(cv2.cvtColor(l,cv2.COLOR_LAB2RGB),0,1)*255);return o
def baue(ordner,alt,seite):
    neu=f"{os.environ.get('KORREKTUR','')}/w3_{seite}_{alt}.png";q=np.float32(Image.open(neu if os.path.exists(neu) else f'{ordner}/w3_{seite}_{alt}.png').convert('RGBA'));assert q.shape==(H,B,4)
    if (alt,seite) in SCHWARZER_RAND:q=entrande(q)
    q[...,3]=np.clip(q[...,3]*255/254,0,255);q,s=passe(q);q[...,:3][q[...,3]<1]=0;return hautton(np.rint(q).clip(0,255).astype(np.uint8),seite=='r'),s
if __name__=='__main__':
    aus=f'{R}/img' if '--webp' in sys.argv else os.environ.get('AUS','/tmp/kl');os.makedirs(aus,exist_ok=True);summe=0
    for alt,neu in SETS.items():
        for seite in 'fr':
            x,s=baue(sys.argv[1],alt,seite);ziele=[f"char_uw_{neu}{'_back' if seite=='r' else ''}_w3"]
            if (neu,seite)==('marineblau_blumenborte','r'):ziele.append('char_basis_back_w3') # char_basis_w3 wears this set
            for z in ziele:
                Image.fromarray(x,'RGBA').save(f'{aus}/{z}.webp',quality=88,alpha_quality=100,method=6);kb=os.path.getsize(f'{aus}/{z}.webp')/1024;summe+=kb;assert kb<=260,(z,kb);print(f'{z}  Maß {s:.3f}  {kb:.0f} KB')
    print(f'zusammen {summe/1024:.1f} MB')
