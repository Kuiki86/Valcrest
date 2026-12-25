# Crops the renders and writes the game pictures: python packen.py <renders> <assets/ausweichrolle>
import sys,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
A,B=sys.argv[1],sys.argv[2]
for n,b in(('armbrust',400),('armbrust_leer',400),('linse',300),('fass',210),('fass_riss',210),('kiste',260),('bolzen',56)):
    im=Image.open(f'{A}/{n}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox())
    a=np.asarray(im).astype(float);r,g,bl,al=[a[...,i] for i in range(4)]
    k=np.clip((bl-r-12)/40,0,1)*np.clip((bl-120)/60,0,1);a[...,0]=r*(1-.72*k);a[...,1]=g*(1-.22*k);a[...,2]=np.minimum(255,bl*(1+.12*k)) # the crystal keeps its deep hextech blue
    im=Image.fromarray(a.astype('uint8'));rgb=ImageEnhance.Contrast(im.convert('RGB')).enhance(1.12);rgb=ImageEnhance.Brightness(rgb).enhance(1.12);rgb.putalpha(im.getchannel('A'));im=rgb.resize((b,round(im.height*b/im.width)),Image.LANCZOS)
    im.save(f'{B}/{n}.webp',quality=88,method=6);print(n,im.size)
