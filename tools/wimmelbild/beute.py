# Spoils of the forest (decision 131): what a hunt leaves, and four plants that are easily confused.
import sys
from paint import *
from motifs import M,motif,pi
from natur import ring,G,pilz
OUT=sys.argv[1] if len(sys.argv)>1 else '../../assets/beute/'
@motif
def eibe():
    # flat dark needles in two rows; red cups, open in front, with a dark seed inside
    p=P(81)
    for pts in([(200,350),(196,250),(180,150),(150,60)],[(197,270),(260,210),(330,170)],[(192,220),(130,190),(70,180)]):
        p.taper(pts,'#6a4326',8,4,'#a8744a')
        q=[];n=len(pts)-1
        for i in range(n):
            for k in range(9):t=k/9;q.append((pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t,math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0])))
        for x,y,a in q[3:]+[(*pts[-1],q[-1][2])]:
            for s in(-1,1):p.leaf(x,y,a+s*1.02,50,5.4,'#24502c','#5f9a52','#0f2a16')
    for x,y in((150,214),(228,236),(290,210),(172,120),(100,206),(206,176)):
        p.fur([(x-21,y-4),(x-15,y-19),(x,y-24),(x+15,y-19),(x+21,y-4),(x+15,y+17),(x,y+23),(x-15,y+17)],'#d8262a','#ff8a72','#7a0d16',pi/2,6)
        p.dot(x+2,y+5,12,'#5a0a12');p.dot(x+2,y+6,9,'#2a1f16');p.dot(x,y+3,2.6,'#8a7a5a');p.dot(x-11,y-10,3.6,'#ffd2c4',.85)
    return p
@motif
def hagebutte():
    # compound leaves with teeth; closed oval hips, each with a small dry crown
    p=P(82)
    for pts in([(200,354),(206,270),(190,180),(200,80)],[(200,280),(270,220),(320,140)],[(196,240),(130,190),(80,120)]):p.taper(pts,'#6e7a34',7,3,'#b4c46a')
    for x,y in((204,310),(200,150),(296,176),(110,150)):p.line([(x,y),(x+9,y-7)],'#8a4a2a',3)
    for x,y,a in((200,90,-1.57),(316,146,-.8),(84,124,-2.3),(200,200,-.2),(168,214,3.0)):
        ex,ey=x+math.cos(a)*84,y+math.sin(a)*84;p.taper([(x,y),(ex,ey)],'#7f9a44',3,2);p.leaf(ex-math.cos(a)*10,ey-math.sin(a)*10,a,50,19,*G,teeth=8)
        for t in(.35,.72):
            for s in(-1,1):p.leaf(x+(ex-x)*t,y+(ey-y)*t,a+s*1.1,42,16,*G,teeth=7)
    for x,y in((246,262),(286,236),(142,238),(232,150),(162,140),(330,196)):
        p.taper([(x-10,y-46),(x-2,y-26)],'#7f8a3a',4,3)
        p.fur([(x-17,y),(x-14,y-20),(x,y-29),(x+14,y-20),(x+17,y),(x+12,y+20),(x,y+27),(x-12,y+20)],'#cf3a1e','#ff9a5a','#7a1a0c',pi/2,7);p.dot(x-6,y-10,3.6,'#ffe0c4',.85)
        for k in range(5):p.leaf(x,y+25,pi/2+(k-2)*.45,15,3,'#5a4a2a','#8a744a','#2c2012',vein=False)
    return p
@motif
def champignon():
    p=pilz(P(83),('#e6ddcb','#ffffff','#94897a'),True)
    # pink gills, no cup at the foot
    for x,y,s in((168,350,1.0),(268,352,.62)):
        c=y-150*s;p.fur([(x-78*s,c+8*s),(x,c+2*s),(x+78*s,c+8*s),(x+40*s,c+21*s),(x-40*s,c+21*s)],'#c88a86','#e8b4ac','#7a4a48',pi/2,5)
        p.fur([(x-34*s,c+50*s),(x,c+42*s),(x+34*s,c+50*s),(x+38*s,c+62*s),(x,c+56*s),(x-38*s,c+62*s)],'#f0e9da','#ffffff','#a89f88',pi/2,5)
    return p
@motif
def knollenblaetterpilz():
    # greenish cap, white gills, ring and a white cup around the bulb
    p=pilz(P(84),('#93a052','#d6dc9a','#4c5628'))
    for x,y,s in((168,350,1.0),(268,352,.62)):
        c=y-150*s;p.fur([(x-78*s,c+8*s),(x,c+2*s),(x+78*s,c+8*s),(x+40*s,c+21*s),(x-40*s,c+21*s)],'#f4f1e2','#ffffff','#a8a48c',pi/2,5)
        p.fur([(x-40*s,y+3),(x-46*s,y-22*s),(x-34*s,y-44*s),(x-16*s,y-34*s),(x,y-46*s),(x+16*s,y-34*s),(x+34*s,y-44*s),(x+46*s,y-22*s),(x+40*s,y+3)],'#ece6d2','#ffffff','#948c76',pi/2,8)
    return p
@motif
def fleisch():
    p=P(85);p.leaf(60,300,-.12,290,70,'#5a8a3c','#a6cf6a','#25441c')
    p.fur([(90,236),(100,170),(160,128),(236,132),(290,172),(300,230),(262,278),(190,294),(120,280)],'#a83a34','#e07a66','#541616',.5,10)
    p.fur([(120,232),(128,186),(170,160),(228,164),(262,194),(266,228),(236,254),(184,262),(140,256)],'#c85a50','#f0a090','#7a2420',.7,9)
    p.fur([(100,170),(160,126),(236,130),(292,172),(280,176),(230,146),(164,144),(112,182)],'#f0dfc0','#fffaf0','#a8916a',.1,7)
    for a in(((150,210),(186,196),(214,214)),((172,240),(206,232),(240,240)),((204,184),(232,190),(246,206))):p.line(list(a),'#f6d8c4',5)
    p.fur(ring(296,238,26,20),'#efe6d0','#ffffff','#9c8f74',0,5);p.dot(298,238,9,'#c8867a');return p
@motif
def fisch():
    p=P(86);p.fur([(66,206),(104,170),(172,152),(248,164),(300,196),(300,214),(248,244),(172,256),(104,240)],'#7d8f8a','#dfe8dc','#33423e',.05,8)
    p.fur([(80,214),(120,226),(190,240),(250,232),(296,212),(250,246),(172,257),(104,241)],'#e8dcc0','#fffbee','#a89a78',.05,7)
    p.fur([(292,204),(346,160),(338,204),(350,250)],'#6f7f76','#b9c8ba','#2c3a34',.3,8);p.fur([(170,156),(206,120),(236,160)],'#6f7f76','#b9c8ba','#2c3a34',-.8,6)
    for i in range(34):x=p.r.uniform(120,284);p.dot(x,p.r.uniform(172,212),p.r.uniform(2.4,4.2),p.r.choice(['#b8402e','#2c3a34','#2c3a34']))
    p.dot(100,196,9,'#f0d060');p.dot(101,196,5,'#14181a');p.line([(68,212),(86,216)],'#33423e',3);p.line([(130,176),(138,204),(130,234)],'#4a5a54',3);return p
@motif
def fell():
    p=P(87);p.fur([(200,60),(226,74),(236,104),(300,84),(326,108),(286,150),(290,220),(336,276),(318,306),(252,280),(222,300),(200,352),(178,300),(148,280),(82,306),(64,276),(110,220),(114,150),(74,108),(100,84),(164,104),(174,74)],'#9a6236','#d8a068','#4a2a12',pi/2,20)
    p.fur([(200,110),(236,150),(240,220),(214,270),(200,280),(186,270),(160,220),(164,150)],'#6e4222','#a87444','#301808',pi/2,18);return p
@motif
def geweih():
    p=P(88);B=('#b8905a','#f2dcae')
    for s in(-1,1):
        X=lambda x:200+s*x
        p.taper([(X(18),330),(X(52),240),(X(96),160),(X(92),60)],B[0],17,5,B[1])
        for a,b,c in(((30,300),(70,284),(94,236)),((62,222),(116,206),(142,150)),((90,160),(132,130),(140,84)),((95,110),(66,86),(60,50))):p.taper([(X(a[0]),a[1]),(X(b[0]),b[1]),(X(c[0]),c[1])],B[0],10,3,B[1])
    p.fur([(160,330),(176,306),(224,306),(240,330),(226,356),(174,356)],'#8a6238','#c89c62','#43290f',pi/2,8);return p
@motif
def federn():
    p=P(89)
    for a,c in((-2.05,('#3a4a5e','#8aa2bc','#161e2a')),(-1.57,('#6a4a2c','#c09a68','#2e1c0c')),(-1.1,('#c8b898','#fff6e0','#6e5f44'))):
        x,y=200,344;p.leaf(x+math.cos(a)*50,y+math.sin(a)*50,a,226,33,*c);p.taper([(x,y),(x+math.cos(a)*270,y+math.sin(a)*270)],'#f2e8d0',6,2,'#ffffff')
        for k in range(5):
            t=90+k*32;px,py=x+math.cos(a)*t,y+math.sin(a)*t
            for s in(-1,1):p.line([(px,py),(px+math.cos(a+s*.7)*20,py+math.sin(a+s*.7)*20)],c[2],1.6)
    p.line([(180,322),(220,322)],'#b03a2e',9);return p
@motif
def honig():
    p=P(90);p.fur([(70,190),(120,110),(210,84),(300,120),(336,200),(300,280),(210,312),(116,280)],'#d8921e','#ffd66a','#7a4608',.3,8)
    for j in range(6):
        for i in range(7):
            x=106+i*34+(j%2)*17;y=130+j*30
            if ((x-203)/126)**2+((y-198)/104)**2<.86:p.fur(ring(x,y,15,15,6),'#a8640e' if (i*3+j)%4 else '#ffc83a','#ffe79a','#5a3206',0,3)
    p.taper([(168,304),(166,336),(168,360)],'#f0b030',12,16,'#ffe28a');p.taper([(252,300),(254,326)],'#f0b030',10,12,'#ffe28a');return p
if __name__=='__main__':
    import os
    os.makedirs(OUT,exist_ok=True)
    for k in('eibe','hagebutte','champignon','knollenblaetterpilz','fleisch','fisch','fell','geweih','federn','honig'):
        im=M[k]().image();im=im.crop(im.getbbox());s=230/max(im.size);im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).save(OUT+k+'.webp',quality=86,method=6)
