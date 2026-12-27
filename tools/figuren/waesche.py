# Underwear of the blonde heroine (w3): the author's paintings, front and back, become pictures for the game.
# python waesche.py <folder with w3_f_*.png and w3_r_*.png> [--webp]
# Only size, place, cut-out edge and compression are touched, never the figure or the cloth.
import sys,os,numpy as np,cv2
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));B,H=1024,1536;OBEN,UNTEN=15,1505 # head and soles of the front views, close to char_basis_w3
SETS={'elfenbein_satin':'elfenbein_satin','saphir_schwarz_silber':'saphir_schwarz_silber','amethyst_violett_gold':'amethyst_violett_gold','elfenbein_rueschenkorsage':'elfenbein_rueschenkorsage','basis_riemen':'riemchen','g2_01_lavendel':'lavendel','g2_02_gothic_schwarz':'gothic_schwarz','g2_03_nachtblau':'nachtblau','g2_04_schwarz_gold':'schwarz_gold','g2_05_weinrot':'weinrot','g2_07_elfenbein_gold':'elfenbein_gold','g2_08_schwarzer_neckholder':'schwarzer_neckholder','g3_01_standard':'standard','g3_02_crop_top_schwarz':'crop','g4_01_weisse_rueschen':'weisse_rueschen','g4_02_standard_schwarz_gold':'standard_schwarz_gold','g4_03_rotes_samtherz':'rotes_samtherz','g4_04_marineblau_blumenborte':'marineblau_blumenborte','g4_05_indigo_schnuerung':'indigo_schnuerung','g4_06_weisse_pfotenversion':'weisse_pfotenversion','g4_07_schwarzer_katzen_cutout':'schwarzer_katzen_cutout','g5_07_schwarze_spitze':'schwarze_spitze','schnallengewand_schwarz':'schnallengewand_schwarz','elfenbein_gold_mondsichel':'elfenbein_gold_mondsichel'}
BLEIBT={('g2_07_elfenbein_gold','f')} # the game already has this very painting without the black rim
OFFEN={('g2_03_nachtblau','r'),('g2_05_weinrot','r'),('g4_06_weisse_pfotenversion','r')} # front and back show different clothes; until the author's new pictures arrive only the front is shown
SCHWARZER_RAND={('g2_07_elfenbein_gold','r')}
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
def baue(ordner,alt,seite):
    q=np.float32(Image.open(f'{ordner}/w3_{seite}_{alt}.png').convert('RGBA'));assert q.shape==(H,B,4)
    if (alt,seite) in SCHWARZER_RAND:q=entrande(q)
    q[...,3]=np.clip(q[...,3]*255/254,0,255);q,s=passe(q);q[...,:3][q[...,3]<1]=0;return np.rint(q).clip(0,255).astype(np.uint8),s
if __name__=='__main__':
    aus=f'{R}/img' if '--webp' in sys.argv else os.environ.get('AUS','/tmp/kl');os.makedirs(aus,exist_ok=True);summe=0
    for alt,neu in SETS.items():
        for seite in 'fr':
            if (alt,seite) in BLEIBT|OFFEN:continue
            x,s=baue(sys.argv[1],alt,seite);ziele=[f"char_uw_{neu}{'_back' if seite=='r' else ''}_w3"]
            if (neu,seite)==('marineblau_blumenborte','r'):ziele.append('char_basis_back_w3') # char_basis_w3 wears this set
            for z in ziele:
                Image.fromarray(x,'RGBA').save(f'{aus}/{z}.webp',quality=88,alpha_quality=100,method=6);kb=os.path.getsize(f'{aus}/{z}.webp')/1024;summe+=kb;assert kb<=260,(z,kb);print(f'{z}  Maß {s:.3f}  {kb:.0f} KB')
    print(f'zusammen {summe/1024:.1f} MB')
