# The vial of holy water (decision 145): our own mana potion, its blue turned into gold and light.
import sys
import numpy as np
from PIL import Image,ImageFilter
Q=sys.argv[1] if len(sys.argv)>1 else '../../img/'
im=Image.open(Q+'item_manatrank.webp').convert('RGB');a=np.asarray(im).astype(np.float32)/255
# how blue a pixel is, softened so that no edges appear; blue becomes a ramp from dusk brown over gold to white
w=np.clip((a[...,2]-a[...,0]*.92)*3.2,0,1);w=np.asarray(Image.fromarray((w*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)[...,None]/255
v=np.clip(a.max(2)*.8+a.mean(2)*.35,0,1);ziel=np.stack([np.interp(v,[0,.12,.35,.62,.85,1],k) for k in([0,.09,.38,.82,.99,1],[0,.07,.27,.62,.9,.99],[.01,.07,.13,.27,.62,.93])],2)
im=Image.fromarray(((a*(1-w)+ziel*w).clip(0,1)*255).astype(np.uint8))
im.save(Q+'item_weihwasser.webp',quality=86,method=6)
