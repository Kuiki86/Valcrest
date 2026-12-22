# Finds for the gatherer's basket (decision 104): edible plants and their poisonous doubles.
import sys
from paint import *
from motifs import M,motif,pi
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/jagdspiele/'
G=('#4f7f35','#a3c96a','#1f3d1a')
def ring(cx,cy,r,ry=None,n=16):return [(cx+r*math.cos(a),cy+(ry or r)*math.sin(a)) for a in np.linspace(0,2*pi,n+1)[:-1]]
@motif
def heidelbeere():
    p=P(61)
    for pts in([(200,354),(190,270),(150,190),(120,120)],[(194,290),(230,210),(276,140)],[(190,270),(200,180),(196,100)]):p.taper(pts,'#6d5a34',7,3,'#a58f58')
    for x,y,a in((120,120,-2.2),(136,156,2.9),(152,192,-2.8),(172,232,2.7),(186,266,.2),(276,140,-.7),(258,166,.4),(238,198,-.3),(218,236,.5),(196,100,-1.8),(196,110,-1),(200,150,-2.7),(200,170,-.4),(130,140,-1.1),(262,150,-1.5)):p.leaf(x,y,a,p.r.uniform(40,54),14,*G,teeth=6)
    for x,y in((150,214),(166,226),(156,240),(236,226),(250,214),(214,196),(226,184),(262,190),(140,176),(204,262),(218,272)):
        p.dot(x,y,14.5,'#141c33');p.dot(x,y,13.2,'#3a4f86');p.dot(x+2,y+3,10,'#2a3a6b');p.dot(x-4,y-5,4.4,'#a9b8df',.75)
        for k in range(5):a=k*1.257;p.line([(x+2,y+2),(x+2+math.cos(a)*5,y+2+math.sin(a)*5)],'#141c33',1.7)
    return p
@motif
def walderdbeere():
    p=P(62)
    for x,y,s in((120,190,1),(284,180,1),(200,120,1.1)):
        p.taper([(200,354),((200+x)/2,300),(x,y+20)],'#7a8a42',5,3,'#b9c878')
        for a in(-1.57,-2.75,-.4):p.leaf(x,y+16,a,74*s,30*s,*G,teeth=10)
    for x,y in((160,280),(236,286),(268,256),(138,250)):
        p.taper([(200,350),((200+x)/2,y-10),(x,y-22)],'#8c9a4e',3,2)
        s=[(x-17,y-16),(x,y-21),(x+17,y-16),(x+14,y+6),(x,y+24),(x-14,y+6)];p.fur(s,'#c8242a','#ff7a62','#6e0d16',pi/2,6)
        for i in range(12):p.dot(x+p.r.uniform(-11,11),y+p.r.uniform(-12,10),1.6,'#ffe08a')
        for k in range(5):p.leaf(x,y-17,-pi*k/4,15,5,*G,vein=False)
    x,y=214,214
    for k in range(5):p.dot(x+math.cos(k*1.257)*10,y+math.sin(k*1.257)*10,8,'#fffdf2')
    p.dot(x,y,6,'#f0c33c');return p
def pilz(p,cap,flat=False,dots=False):
    for x,y,s in((168,350,1.0),(268,352,.62)):
        w=34*s if flat else 20*s;h=150*s
        p.fur([(x-w,y),(x-w*(1.12 if flat else 1.25),y-h*.25),(x-w*.7,y-h),(x+w*.7,y-h),(x+w*(1.12 if flat else 1.25),y-h*.25),(x+w,y)],*(('#d8c39a','#f8ecd0','#8f7448') if flat else ('#e9e2cf','#ffffff','#9c937c')),ang=pi/2,ln=12)
        if not flat:p.fur([(x-w*1.5,y-h*.72),(x,y-h*.8),(x+w*1.5,y-h*.72),(x+w*1.7,y-h*.55),(x,y-h*.6),(x-w*1.7,y-h*.55)],'#efe8d6','#ffffff','#a89f88',pi/2,7)
        c=y-h;p.fur([(x-92*s,c+6*s),(x-80*s,c-34*s),(x-40*s,c-68*s),(x,c-76*s),(x+40*s,c-68*s),(x+80*s,c-34*s),(x+92*s,c+6*s),(x+40*s,c+18*s),(x-40*s,c+18*s)],*cap,ang=.1,ln=11)
        if dots:
            for i in range(16):
                u,v=p.r.uniform(-.82,.82),p.r.uniform(-.8,.05);
                if u*u+v*v<.72:p.fur(ring(x+u*84*s,c+v*70*s,p.r.uniform(5,10)*s,p.r.uniform(4,7)*s,8),'#efe6d2','#ffffff','#a59a80',0,4)
    for i in range(60):x=p.r.uniform(90,330);p.line([(x,356),(x+p.r.uniform(-5,5),356-p.r.uniform(8,26))],p.r.choice(['#5f8a3c','#7da650','#41662a']),2)
    return p
@motif
def steinpilz():return pilz(P(63),('#8a5630','#c98f5a','#43260f'),True)
@motif
def fliegenpilz():return pilz(P(64),('#c22a1c','#ff7a50','#6b0f0a'),False,True)
@motif
def baerlauch():
    # broad single leaves, each on its own stalk, and one ball of star flowers
    p=P(65)
    for x,a,L in((150,-2.05,190),(178,-1.78,215),(226,-1.32,212),(252,-1.08,185),(200,-1.6,160)):
        ex,ey=x+math.cos(a)*56,354+math.sin(a)*56;p.taper([(x,354),(ex,ey)],'#8fae5a',5,4,'#c5da8c');p.leaf(ex,ey,a,L-40,30,'#4f8c3a','#a6d272','#1f4720')
    p.taper([(202,354),(206,220),(204,96)],'#86a552',5,3,'#c5da8c')
    for i in range(17):
        a=i*2.4;r=6+i*2.1;x,y=204+math.cos(a)*r,84+math.sin(a)*r*.85;p.line([(204,96),(x,y)],'#a9c274',1.6)
        for k in range(6):p.leaf(x,y,k*1.047+i,11,3,'#f6f6ee','#ffffff','#c4c8b8',vein=False)
        p.dot(x,y,2,'#b9c56a')
    return p
@motif
def maigloeckchen():
    # two leaves from one stalk and a row of hanging bells
    p=P(66);p.taper([(200,356),(200,300)],'#7a5a6a',9,7,'#b48a9c')
    p.leaf(198,306,-2.0,240,38,'#3f7d3c','#8cc468','#173a1c');p.leaf(204,306,-1.2,236,38,'#3f7d3c','#8cc468','#173a1c')
    p.taper([(202,306),(214,200),(232,120),(262,84)],'#7fa552',4,2,'#bcd88a')
    for i in range(8):
        t=i/7;x=211+52*t**1.2;y=218-t*132;sg=-1 if i%2 else 1;bx,by=x+sg*18,y+14;p.line([(x,y),(x+sg*13,y-3),(bx,by)],'#9dbb68',1.8)
        s=13-t*4;p.fur([(bx-s*.55,by),(bx,by-s*.35),(bx+s*.55,by),(bx+s*.85,by+s*1.2),(bx+s*1.05,by+s*1.6),(bx,by+s*1.35),(bx-s*1.05,by+s*1.6),(bx-s*.85,by+s*1.2)],'#f2f2ea','#ffffff','#a9ad9c',pi/2,5)
    return p
@motif
def haselnuss():
    p=P(67);p.taper([(90,130),(170,170),(250,176),(330,140)],'#6b4a2c',9,5,'#a98258')
    for x,y,a in((110,140,-2),(150,160,-1.4),(210,176,-1.8),(270,170,-1),(320,146,-.4),(180,172,2.2)):p.leaf(x,y,a,88,38,*G,teeth=12)
    for x,y in((160,250),(206,276),(248,246)):
        p.taper([(206,176),((206+x)/2,214),(x,y-26)],'#7d6a3c',4,3)
        p.fur([(x-24,y-6),(x-18,y-28),(x,y-36),(x+18,y-28),(x+24,y-6),(x+18,y+20),(x,y+32),(x-18,y+20)],'#b1703a','#eeb87c','#55300f',pi/2,10)
        for k in range(-3,4):p.leaf(x+k*6,y-16,1.57-k*.24,34,7,'#7fa552','#c0da86','#35541f',vein=False)
    return p
if __name__=='__main__':
    for k in('heidelbeere','walderdbeere','steinpilz','fliegenpilz','baerlauch','maigloeckchen','haselnuss','brennnessel','sauerampfer','fingerhut','tollkirsche'):
        im=M[k]().image();im=im.crop(im.getbbox());s=230/max(im.size);im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).save(OUT+'fund_'+k+'.webp',quality=86,method=6)
    for k in('hirsch','wildschwein','hase','fuchs','wolf','rabe'):
        im=M[k]().image();im=im.crop(im.getbbox());s=170/max(im.size);im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).save(OUT+'tier_'+k+'.webp',quality=84,method=6)
