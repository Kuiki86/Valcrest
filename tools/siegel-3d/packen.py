# packs the renders of the seal into the two files the game loads
from PIL import Image
import os,sys
D=os.path.dirname(os.path.abspath(__file__))+'/';Z=sys.argv[1].rstrip('/')+'/'
Image.open(D+'platte.png').convert('RGB').save(Z+'siegel-platte.webp',quality=84,method=6)
Image.open(D+'teile.png').convert('RGBA').crop((0,0,1120,560)).resize((840,420),Image.LANCZOS).save(Z+'siegel-teile.webp',quality=88,alpha_quality=94,method=6)
for n in ('platte','teile'):print(n,os.path.getsize(Z+'siegel-'+n+'.webp')//1024,'KB')
