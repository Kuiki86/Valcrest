# packs the renders of the seal into the two files the game loads
from PIL import Image
import os,sys
D=os.path.dirname(os.path.abspath(__file__))+'/';Z=sys.argv[1].rstrip('/')+'/'
Image.open(D+'platte.png').convert('RGB').save(Z+'siegel-platte.webp',quality=84,method=6)
t=Image.open(D+'teile.png').convert('RGBA').resize((1120,1120),Image.LANCZOS).crop((0,0,1120,840)).resize((840,630),Image.LANCZOS)
# steeper tones for the crystal, so that its facets survive the tint
k=t.crop((0,0,210,210));*f,h=k.split();t.paste(Image.merge('RGBA',[x.point([max(0,min(255,int((v-105)*1.75+60))) for v in range(256)]) for x in f]+[h]),(0,0));t.save(Z+'siegel-teile.webp',quality=88,alpha_quality=94,method=6)
Image.open(D+'fassung.png').convert('RGBA').resize((560,560),Image.LANCZOS).save(Z+'siegel-fassung.webp',quality=88,alpha_quality=94,method=6)
for n in ('platte','fassung','teile'):print(n,os.path.getsize(Z+'siegel-'+n+'.webp')//1024,'KB')
