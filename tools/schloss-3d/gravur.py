# engraving maps (white = raised, black = cut), 2240 px for 560 canvas units; own ornaments
from PIL import Image,ImageDraw,ImageFilter
import math
S=4;N=560*S
def neu(v=128):
    im=Image.new('L',(N,N),v);return im,ImageDraw.Draw(im)
def linie(d,pts,w,f):
    p=[(x*S,y*S) for x,y in pts];d.line(p,fill=f,width=max(1,int(w*S)),joint='curve')
    for x,y in (p[0],p[-1]):r=w*S/2;d.ellipse((x-r,y-r,x+r,y+r),fill=f)
def ranke(d,x,y,r,a0,dreh,wind,w,f,sp=1):
    # tapered spiral with leaves
    n=70;pts=[]
    for i in range(n+1):
        u=i/n;rr=r*(1-u)**.8;a=a0+dreh*wind*math.tau*u;pts.append((x+math.cos(a)*rr*sp,y+math.sin(a)*rr))
    for i in range(n):linie(d,pts[i:i+2],w*(1-.65*i/n),f)
    x1,y1=pts[-1];q=w*.9;d.ellipse(((x1-q)*S,(y1-q)*S,(x1+q)*S,(y1+q)*S),fill=f)
    for u in (.12,.27,.42):
        i=int(u*n);px,py=pts[i];dx,dy=pts[i+1][0]-px,pts[i+1][1]-py;l=math.hypot(dx,dy);nx,ny=dy/l*dreh,-dx/l*dreh;L=r*(.5-u*.6)
        t=(px+nx*L+dx/l*L*.7,py+ny*L+dy/l*L*.7);b=(px+dx/l*L*.45,py+dy/l*L*.45);m=(px+nx*L*.65-dx/l*L*.02,py+ny*L*.65-dy/l*L*.02)
        d.polygon([(px*S,py*S),(m[0]*S,m[1]*S),(t[0]*S,t[1]*S),(b[0]*S,b[1]*S)],fill=f)
def stern(d,x,y,r1,r2,n,f,rot=0):
    d.polygon([((x+math.sin(math.pi*i/n+rot)*(r1 if i%2==0 else r2))*S,(y-math.cos(math.pi*i/n+rot)*(r1 if i%2==0 else r2))*S) for i in range(2*n)],fill=f)
Z=[[[0,-1,0,1],[0,-.5,.7,-1],[0,.1,.7,-.4]],[[-.6,-1,-.6,1],[.6,-1,.6,1],[-.6,-.3,.6,.3]],[[0,-1,-.7,0],[-.7,0,0,1],[0,1,.7,0],[.7,0,0,-1]],[[-.6,1,0,-1],[0,-1,.6,1],[-.35,.2,.35,.2]],[[-.7,-1,.7,1],[.7,-1,-.7,1],[0,-1,0,1]],[[-.5,-1,-.5,1],[-.5,-1,.6,-.4],[.6,-.4,-.5,.2],[-.5,.2,.6,1]]]
def rune(d,n,x,y,s,w,f):
    for a,b,c,e in Z[n]:linie(d,[(x+a*s,y+b*s),(x+c*s,y+e*s)],w,f)
if __name__=='__main__':
    im,d=neu(95)
    # plate: scrolls either side of a compass star, vines down the flanks, a second pair in the tip
    for s in (-1,1):
        X=lambda x:280+s*x
        ranke(d,X(66),74,24,math.pi if s>0 else 0,-s,1.5,5.4,240);ranke(d,X(126),76,20,math.pi if s>0 else 0,s,1.4,4.6,240)
        for k,y in enumerate((150,196,242,286)):ranke(d,X(191),y,8,math.pi/2,s*(1 if k%2 else -1),1.2,2.8,235)
        ranke(d,X(58),503,17,0 if s>0 else math.pi,s,1.5,4.4,240);ranke(d,X(108),500,12,0 if s>0 else math.pi,-s,1.4,3.4,240)
    d.ellipse(((280-27)*S,(62-27)*S,(280+27)*S,(62+27)*S),outline=30,width=3*S);stern(d,280,62,24,7,4,250);stern(d,280,62,15,5,4,215,math.pi/4)
    d.ellipse((276*S,58*S,284*S,66*S),fill=40)
    stern(d,280,512,26,8,4,250);d.ellipse((275*S,507*S,285*S,517*S),fill=40)
    im.filter(ImageFilter.GaussianBlur(3.6)).save('grav_platte.png')
    im,d=neu(150)
    # plug: runes on both ends, a double line along top and bottom
    for y in (326,472):linie(d,[(52,y),(508,y)],1.6,30)
    for s in (-1,1):
        x=280+s*197
        d.ellipse(((x-21)*S,(372-21)*S,(x+21)*S,(372+21)*S),outline=30,width=int(2.4*S));rune(d,1 if s<0 else 3,x,372,11,3.4,20)
        for q in (-1,1):stern(d,x,372+q*34,6,2.2,4,20)
    im.filter(ImageFilter.GaussianBlur(2.2)).save('grav_kern.png')
    im,d=neu(150)
    for k,n in enumerate((0,4,2,5,1)):
        x=280+(k-2)*72
        for y,m in ((168,n),(232,(n+2)%6)):rune(d,m,x,y,10,3,25)
        for y in (134,200,264,340,392):stern(d,x,y,5.5,2,4,25)
    im.filter(ImageFilter.GaussianBlur(2)).save('grav_blind.png')
