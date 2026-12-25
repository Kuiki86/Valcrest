# engraving maps for the seal, 2240 px for 560 canvas units (white = raised); own ornaments, drawn with the pens of schloss-3d
import sys,os,math
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','schloss-3d'))
from gravur import *
O=os.path.dirname(os.path.abspath(__file__))+'/'
def drehen(r,a):return 280+math.cos(a)*r,280+math.sin(a)*r
def rune_rund(d,n,r,a,s,w,f):
    x,y=drehen(r,a);c,q=math.cos(a+math.pi/2),math.sin(a+math.pi/2)
    for x1,y1,x2,y2 in Z[n%6]:linie(d,[(x+(x1*c-y1*q)*s,y+(x1*q+y1*c)*s),(x+(x2*c-y2*q)*s,y+(x2*q+y2*c)*s)],w,f)
def bogen(d,r,w,f):d.ellipse(((280-r)*S,(280-r)*S,(280+r)*S,(280+r)*S),outline=f,width=max(1,int(w*S)))
# enamel: faint signs along every track, fine lines beside them, a web of stars behind
im,d=neu(150)
for r,n in ((230,30),(172,22),(114,14)):
    for i in range(n):rune_rund(d,(i*5+r)%6,r,(i+.5)/n*math.tau,5.6,1.5,70)
    for q in (-19,19):bogen(d,r+q,1.1,95)
im.filter(ImageFilter.GaussianBlur(1.6)).save(O+'grav_email.png')
# outer ring: 12 signs in lozenges, vines between them
im,d=neu(110)
for i in range(12):
    if i==3:continue # the lamps sit here
    a=i/12*math.tau;x,y=drehen(257,a);stern(d,x,y,8,3,4,245,a+math.pi/2)
    for s in (-1,1):
        for k in range(1,4):b=a+s*k*.058;x,y=drehen(257+(1.6 if k%2 else -1.6),b);d.ellipse(((x-(2.7-k*.45))*S,(y-(2.7-k*.45))*S,(x+(2.7-k*.45))*S,(y+(2.7-k*.45))*S),fill=235)
im.filter(ImageFilter.GaussianBlur(1.8)).save(O+'grav_ring.png')
# corners: scrolls around a small star
im,d=neu(100)
for sx in (-1,1):
    for sy in (-1,1):
        X=lambda v:280+sx*v;Y=lambda v:280+sy*v
        stern(d,X(243),Y(243),15,4.5,4,250);stern(d,X(243),Y(243),9,3,4,215,math.pi/4)
        ranke(d,X(206),Y(256),15,0 if sx>0 else math.pi,-sx*sy,1.5,3.6,240);ranke(d,X(256),Y(206),15,math.pi/2*sy,sx*sy,1.5,3.6,240)
im.filter(ImageFilter.GaussianBlur(2.2)).save(O+'grav_ecke.png')
