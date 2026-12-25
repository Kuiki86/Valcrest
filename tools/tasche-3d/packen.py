# packs the renders into the files the game loads
from PIL import Image
import os,sys
D=os.path.dirname(os.path.abspath(__file__))+'/';Z=sys.argv[1].rstrip('/')+'/'
def lade(n):return Image.open(D+n+'.png').convert('RGBA').resize((1120,1120),Image.LANCZOS)
for n in ('grund','innen'):lade(n).convert('RGB').resize((840,840),Image.LANCZOS).save(Z+'tasche-'+n+'.webp',quality=84,method=6)
# layers of the first scene keep their place on the 560 canvas, cropped to what they show (see EBENE in tasche-ansicht.mjs)
for n,b in (('vorn',(130,220,430,500)),('klappe',(140,180,420,380)),('hand',(180,20,380,480))):lade(n).crop([v*2 for v in b]).resize([int((b[2]-b[0])*1.5),int((b[3]-b[1])*1.5)],Image.LANCZOS).save(Z+'tasche-'+n+'.webp',quality=86,alpha_quality=92,method=6)
# one sheet: ten cells of 140 units, then the open and the closing hand
t=lade('teile').resize((840,840),Image.LANCZOS);g=lade('griff').resize((840,840),Image.LANCZOS);b=Image.new('RGBA',(840,840));b.paste(t.crop((0,0,840,630)),(0,0));b.save(Z+'tasche-teile.webp',quality=88,alpha_quality=94,method=6)
g.crop((0,0,840,700)).save(Z+'tasche-griff.webp',quality=86,alpha_quality=92,method=6)
for n in ('grund','innen','vorn','klappe','hand','teile','griff'):print(n,os.path.getsize(Z+'tasche-'+n+'.webp')//1024,'KB')
