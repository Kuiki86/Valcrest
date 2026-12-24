# packs the renders into the three files the game loads
from PIL import Image,ImageFilter,ImageDraw
import os,sys
D=os.path.dirname(os.path.abspath(__file__))+'/';Z=sys.argv[1].rstrip('/')+'/'
Image.open(D+'platte.png').save(Z+'schloss-platte.webp',quality=86,alpha_quality=92,method=6)
t=Image.open(D+'teile.png').copy();t.paste(Image.open(D+'blind.png').crop((508,216,612,860)),(1016,420));t.save(Z+'schloss-teile.webp',quality=88,alpha_quality=94,method=6)
h=Image.open(D+'tuer.png').convert('RGB').filter(ImageFilter.GaussianBlur(8)).resize((560,560),Image.LANCZOS)
m=Image.new('L',(560,560),0);ImageDraw.Draw(m).ellipse((-160,-240,500,400),fill=135);m=Image.eval(m.filter(ImageFilter.GaussianBlur(110)),lambda v:min(255,v+30))
Image.composite(h,Image.new('RGB',(560,560),(9,7,8)),m).save(Z+'schloss-tuer.webp',quality=80,method=6)
for n in ('platte','teile','tuer'):print(n,os.path.getsize(Z+'schloss-'+n+'.webp')//1024,'KB')
