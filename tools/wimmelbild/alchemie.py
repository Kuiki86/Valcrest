# Alchemica (decision 112): the laboratory floor with its bench, six reactions as creatures, four flasks.
import sys,os
from paint import *
from motifs import pi
from duell import metall,STEEL,GOLD
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/alchemie/';os.makedirs(OUT,exist_ok=True)
def ring(cx,cy,r,ry=None,n=18,f=0,seed=0):
    R=random.Random(seed);return [(cx+r*(1+R.uniform(-f,f))*math.cos(a),cy+(ry or r)*(1+R.uniform(-f,f))*math.sin(a)) for a in np.linspace(0,2*pi,n+1)[:-1]]
def save(p,name,w):
    im=p.image();im=im.crop(im.getbbox());im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=88,method=6);print(name,im.size)
def soft(p,q,h,a0,a1,box):
    x0,y0,r=box;g=c.RadialGradient(x0-r*.3,y0-r*.4,r*.05,x0,y0,r);[g.add_color_stop_rgba(t,*col(hh),aa) for t,hh,aa in h];spline(p.x,q);p.x.set_source(g);p.x.fill()
def augen(p,x,y,d,r,wild=False,iris='#1b1410'):
    for k in(-1,1):
        p.dot(x+k*d,y,r,'#fffdf2');p.dot(x+k*(d-r*.18),y+r*.12,r*.5,iris);p.dot(x+k*d-r*.3,y-r*.3,r*.2,'#ffffff')
        if wild:p.line([(x+k*(d+r*1.1),y-r*1.5),(x+k*(d-r*.9),y-r*.8)],'#1b1410',r*.36)
def schleim(name,a,b,d,mund):
    p=P(5);q=[(64,330),(70,270),(96,206),(140,150),(200,122),(262,150),(306,208),(330,272),(338,330),(300,352),(256,344),(222,366),(180,346),(140,364),(100,346)]
    p.fur(q,a,b,d,.1,7,var=.18);soft(p,q,[(0,'#ffffff',.55),(.35,b,.35),(1,d,.25)],0,0,(200,250,170))
    p.x.set_source_rgba(1,1,1,.7);p.x.save();p.x.translate(142,196);p.x.rotate(-.7);p.x.scale(1,.42);p.x.arc(0,0,30,0,7);p.x.fill();p.x.restore()
    for x0,y0,r in((110,300,13),(290,290,16),(256,320,9),(150,322,8),(270,200,9)):p.dot(x0,y0,r,b,.55);p.dot(x0-r*.3,y0-r*.3,r*.3,'#ffffff',.9)
    augen(p,200,236,42,24,True)
    if mund:p.fur([(150,284),(200,274),(250,284),(236,316),(200,324),(164,316)],'#2a3a10','#506a22','#0c1404',0,5);[p.taper([(164+i*18,282),(166+i*18,298)],'#f6fbe0',6,1.4,'#ffffff') for i in range(5)]
    else:p.line([(160,300),(180,288),(200,300),(220,288),(240,300)],'#1a1430',7)
    save(p,name,300)
def flamme(p,x,y,s,tones,seed):
    R=random.Random(seed)
    for k,(b,l,d) in enumerate(tones):
        z=s*(1-k*.27);q=[(x-70*z,y),(x-92*z,y-70*z),(x-60*z,y-130*z),(x-64*z,y-190*z),(x-24*z,y-160*z),(x+4*z,y-250*z),(x+34*z,y-164*z),(x+66*z,y-206*z),(x+62*z,y-128*z),(x+92*z,y-68*z),(x+70*z,y),(x,y+16*z)];p.fur(q,b,l,d,pi/2,12,var=.2)
def glut():
    p=P(6);flamme(p,200,330,1.18,(('#d8481a','#ff8a3a','#8a1c08'),('#f58a24','#ffc45a','#c2481a'),('#ffd45a','#fff3b0','#f0982a')),1)
    p.fur([(132,312),(268,312),(286,350),(262,372),(138,372),(114,350)],'#3a2418','#7a4a2a','#140a06',0,9);[p.line([(130+i*30,330),(142+i*30,346),(134+i*30,362)],'#ff9a3a',3) for i in range(5)]
    augen(p,200,250,32,19,True);p.line([(172,290),(200,302),(228,290)],'#5a1a08',7);save(p,'glut',280)
def fett():
    p=P(7);p.fur([(96,262),(304,262),(296,330),(262,362),(138,362),(104,330)],'#3c4148','#8b949e','#14171a',0,9);p.line([(304,276),(378,262)],'#2a2e33',18);p.line([(306,272),(374,259)],'#8b949e',4)
    p.fur(ring(200,262,106,24),'#e0a92a','#fff0a0','#8a5a0c',0,8);flamme(p,200,264,.86,(('#c84a14','#ff9440','#7a1c06'),('#f0a02a','#ffdc70','#c2601a'),('#fff0a0','#ffffff','#f6c040')),2)
    for k in(-1,1):p.taper([(200+k*58,130),(200+k*84,104),(200+k*82,74)],'#5a1a10',16,3,'#b0442a')
    augen(p,200,196,30,18,True);p.fur([(166,226),(200,232),(234,226),(222,248),(200,254),(178,248)],'#4a0e06','#8a2a14','#1a0402',0,4);save(p,'fett',330)
def rost():
    p=P(8)
    for k in(-1,1):
        for i,y in enumerate((190,240,290)):p.taper([(200+k*70,y),(200+k*128,y-22+i*12),(200+k*150,y+26+i*14)],'#5a3420',11,4,'#b0703c')
    p.fur([(200,128),(270,150),(304,220),(292,300),(244,350),(200,360),(156,350),(108,300),(96,220),(130,150)],'#a8501f','#e8935a','#4a1c08',lambda x,y:pi/2+(x-200)*.006,8,var=.7);p.line([(200,132),(198,240),(200,358)],'#3a1608',6)
    for _ in range(40):p.dot(p.r.uniform(120,280),p.r.uniform(160,340),p.r.uniform(2,8),p.r.choice(['#6d2c0c','#f0b070','#8a96a0','#3a1608']),.7)
    p.fur([(152,140),(164,96),(200,80),(236,96),(248,140),(200,158)],'#6d7680','#c3ccd4','#2a3036',0,7);augen(p,200,116,24,15,True)
    for k in(-1,1):p.taper([(200+k*18,82),(200+k*40,46),(200+k*66,40)],'#5a3420',6,3);p.taper([(200+k*14,146),(200+k*26,170),(200+k*8,180)],'#3a4048',9,3,'#c3ccd4')
    save(p,'rost',310)
def magnesium():
    p=P(9);g=c.RadialGradient(200,210,20,200,210,190);g.add_color_stop_rgba(0,1,1,1,1);g.add_color_stop_rgba(.35,.85,.95,1,.65);g.add_color_stop_rgba(1,.6,.8,1,0);p.x.set_source(g);p.x.arc(200,210,190,0,7);p.x.fill()
    q=[];[q.append((200+(150 if i%2 else 78)*math.cos(i*pi/9),210+(150 if i%2 else 78)*math.sin(i*pi/9))) for i in range(18)];p.fur(q,'#dfefff','#ffffff','#7fb0ea',0,7,smooth=False);p.fur(ring(200,210,72),'#ffffff','#ffffff','#b8d8ff',0,6);augen(p,200,200,28,18,True,'#2a4a8a');p.line([(174,236),(200,248),(226,236)],'#2a4a8a',7);save(p,'magnesium',300)
def flasche(n,a,b,d):
    p=P(35);q=[(168,120),(176,176),(120,290),(122,336),(150,356),(250,356),(278,336),(280,290),(224,176),(232,120)];p.fur(q,'#b8d4dc','#f4fdff','#5d8794',pi/2,6,var=.12);p.fur([(146,250),(254,250),(276,300),(272,334),(246,350),(154,350),(128,334),(124,300)],a,b,d,0,8,var=.25);p.fur(ring(200,250,55,9),b,'#ffffff',a,0,6)
    p.fur([(170,92),(230,92),(226,132),(174,132)],'#8a5f36','#c99a63','#3c2412',0,5,smooth=False);p.x.set_source_rgba(1,1,1,.6);p.x.move_to(182,190);p.x.line_to(142,284);p.x.set_line_width(9);p.x.stroke();save(p,'flasche_'+n,130)
def labor():
    W,H=1000,1120;R=random.Random(12);sf=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(sf);x.set_source_rgb(*col('#2a3038'));x.paint();s=100
    for j in range(-1,13):
        for i in range(-1,11):
            X,Y=i*s+(s/2 if j%2 else 0),j*s*.93;t=mix(col('#4a545e'),col('#626e78'),R.random());x.rectangle(X+2,Y+2,s-4,s*.93-4);g=c.LinearGradient(X,Y,X+s,Y+s);g.add_color_stop_rgb(0,*mix(t,(1,1,1),.12));g.add_color_stop_rgb(1,*mix(t,(0,0,0),.25));x.set_source(g);x.fill()
            for _ in range(7):x.move_to(X+R.uniform(8,90),Y+R.uniform(8,82));x.rel_line_to(R.uniform(-16,16),R.uniform(-8,8));x.set_source_rgba(0,0,0,.16);x.set_line_width(1.4);x.stroke()
    cx,cy=W*.5,H*.5
    # brass circle with alchemical signs
    for r,w,h in((410,10,'#7a5a24'),(410,4,'#e0b860'),(338,7,'#7a5a24'),(338,2.6,'#e0b860')):x.arc(cx,cy,r,0,7);x.set_source_rgba(*col(h),.8);x.set_line_width(w);x.stroke()
    for i in range(12):
        a=i*pi/6;u,v=cx+374*math.cos(a),cy+374*math.sin(a);x.save();x.translate(u,v);x.rotate(a+pi/2);x.set_source_rgba(*col('#e0b860'),.8);x.set_line_width(4);k=i%4
        if k<2:x.move_to(0,-16);x.line_to(16,12);x.line_to(-16,12);x.close_path();x.stroke();(k and (x.move_to(-10,2),x.line_to(10,2),x.stroke()))
        elif k==2:x.move_to(0,16);x.line_to(16,-12);x.line_to(-16,-12);x.close_path();x.stroke()
        else:x.arc(0,-3,11,0,7);x.stroke();x.move_to(0,8);x.line_to(0,20);x.stroke()
        x.restore()
    # the bench, seen a little from above
    g=c.RadialGradient(cx,cy+20,60,cx,cy+20,190);g.add_color_stop_rgba(0,0,0,0,.6);g.add_color_stop_rgba(1,0,0,0,0);x.set_source(g);x.arc(cx,cy+20,190,0,7);x.fill()
    x.arc(cx,cy+16,104,0,7);x.set_source_rgb(*col('#3a2212'));x.fill();g=c.LinearGradient(cx-100,cy-100,cx+100,cy+100);g.add_color_stop_rgb(0,*col('#b5834e'));g.add_color_stop_rgb(1,*col('#6b4524'));x.arc(cx,cy,104,0,7);x.set_source(g);x.fill()
    for i in range(-5,6):x.move_to(cx+i*19,cy-math.sqrt(max(0,104**2-(i*19)**2)));x.line_to(cx+i*19,cy+math.sqrt(max(0,104**2-(i*19)**2)));x.set_source_rgba(0,0,0,.25);x.set_line_width(2);x.stroke()
    x.arc(cx,cy,104,0,7);x.set_source_rgb(*col('#d9a94e'));x.set_line_width(7);x.stroke()
    im=Image.frombuffer('RGBA',(W,H),bytes(sf.get_data()),'raw','BGRA',0,1).convert('RGBA')
    # apparatus on the bench
    p=P(50);metall(p,[(120,330),(280,330),(292,352),(108,352)],GOLD,smooth=False);p.line([(140,330),(150,240)],'#8a6a34',9);p.line([(260,330),(250,240)],'#8a6a34',9)
    p.fur([(176,60),(224,60),(226,130),(276,196),(278,250),(236,284),(164,284),(122,250),(124,196),(174,130)],'#b8d4dc','#f4fdff','#5d8794',pi/2,6,var=.12);p.fur([(128,206),(272,206),(272,248),(234,278),(166,278),(128,248)],'#8a4ad0','#d6a8ff','#3a1470',0,8,var=.3);p.fur(ring(200,206,72,10),'#d6a8ff','#ffffff','#8a4ad0',0,6)
    p.fur([(178,330),(222,330),(214,300),(200,282),(186,300)],'#4a9ad8','#d6f0ff','#1a3a7a',pi/2,6);p.x.set_source_rgba(1,1,1,.6);p.x.arc(168,216,22,2.6,3.9);p.x.set_line_width(8);p.x.stroke()
    q=p.image().resize((230,230),Image.LANCZOS);im.alpha_composite(q,(int(cx-115),int(cy-150)))
    v=np.asarray(im.convert('RGB')).astype(np.float32);yy,xx=np.mgrid[0:H,0:W];v*=np.clip(1.18-(np.hypot((xx-cx)/W,(yy-cy)/H)*1.25)**2,0.25,1.15)[...,None];Image.fromarray(np.clip(v,0,255).astype('uint8')).save(OUT+'labor.webp',quality=82,method=6);print('labor')
if __name__=='__main__':
    schleim('saeure','#8ac22e','#e4ff8a','#36600c',True);schleim('lauge','#7a6ae0','#cfc8ff','#2a1f7a',False);glut();fett();rost();magnesium();labor()
    for n,a,b,d in(('lauge','#7a6ae0','#cfc8ff','#2a1f7a'),('saeure','#8ac22e','#e4ff8a','#36600c'),('wasser','#3a9ae0','#c4ecff','#0e3e7a'),('sand','#d6ae62','#fbe6b0','#7a5620')):flasche(n,a,b,d)
