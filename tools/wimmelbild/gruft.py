# Banishing seals and relics (decision 110): the crypt, four undead, five relics in three metals.
import sys,os
from paint import *
from motifs import pi
from duell import metall,STEEL,GOLD,LEDER
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/zk/dev/assets/kirchenspiele/';os.makedirs(OUT,exist_ok=True)
def ring(cx,cy,r,ry=None,n=16,a0=0):return [(cx+r*math.cos(a),cy+(ry or r)*math.sin(a)) for a in np.linspace(a0,a0+2*pi,n+1)[:-1]]
def save(p,name,w,q=88):
    im=p.image();im=im.crop(im.getbbox());im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS);im.save(OUT+name+'.webp',quality=q,method=6);print(name,im.size)
BONE=('#d9cba4','#fbf4da','#6e5a38')
def glow(p,x,y,r,h):
    g=c.RadialGradient(x,y,0,x,y,r);g.add_color_stop_rgba(0,*col(h),.95);g.add_color_stop_rgba(.3,*col(h),.5);g.add_color_stop_rgba(1,*col(h),0);p.x.set_source(g);p.x.arc(x,y,r,0,7);p.x.fill()
def schaedel(p,x,y,s,h='#8df0ff',jaw=True):
    q=lambda *a:[(x+u*s,y+v*s) for u,v in a]
    if jaw:p.fur(q((-19,14),(19,14),(17,34),(8,42),(-8,42),(-17,34)),*BONE,ang=0,ln=3)
    p.fur(q((-30,-8),(-24,-32),(0,-42),(24,-32),(30,-8),(24,12),(14,20),(-14,20),(-24,12)),*BONE,ang=0,ln=3)
    for k in(-1,1):p.fur(q((k*5,-6),(k*22,-10),(k*24,4),(k*14,11),(k*6,6)),'#1a120c','#2e2218','#050302',0,4);glow(p,x+k*14*s,y,11*s,h);p.dot(x+k*14*s,y,2.6*s,'#ffffff')
    p.fur(q((-4,16),(0,7),(4,16)),'#1a120c','#2e2218','#050302',0,3)
    for i in range(-3,4):p.line(q((i*4.6,19),(i*4.4,28)),'#5b4828',1.3*s)
def rippen(p,x,y,s):
    p.taper([(x,y-10*s),(x+1,y+30*s),(x,y+74*s)],BONE[0],9*s,8*s,BONE[1])
    for i in range(5):
        for k in(-1,1):w=(34-i*3)*s;p.taper([(x+k*3,y+i*11*s),(x+k*w*.8,y+(i*11-3)*s),(x+k*w,y+(i*11+9)*s),(x+k*w*.5,y+(i*11+15)*s)],BONE[0],6*s,3.4*s,BONE[1])
def skelett():
    p=P(11)
    for k in(-1,1):p.taper([(200+k*16,262),(200+k*24,318),(200+k*20,378)],BONE[0],13,9,BONE[1]);p.fur([(200+k*14,372),(200+k*34,376),(200+k*40,390),(200+k*10,390)],*BONE,ang=0,ln=3)
    p.fur([(166,238),(200,250),(234,238),(238,268),(214,280),(200,272),(186,280),(162,268)],*BONE,ang=0,ln=3);p.fur([(158,250),(242,250),(248,322),(226,300),(212,332),(196,302),(176,330),(156,312)],'#4a3a4c','#7a6680','#1c1420',pi/2,12)
    rippen(p,200,146,1.15)
    for k in(-1,1):p.taper([(200+k*40,146),(200+k*62,196),(200+k*(54 if k<0 else 78),244)],BONE[0],11,8,BONE[1]);metall(p,[(200+k*34,134),(200+k*54,126),(200+k*66,144),(200+k*56,162),(200+k*38,156)],('#6d5a48','#b59a7a','#2a1e14'),edge=1.6)
    for i in range(4):p.taper([(146,244),(140+i*6,258),(138+i*7,270)],BONE[0],4,2.4,BONE[1])
    # rusty sword
    metall(p,[(272,246),(284,240),(322,122),(316,108),(304,118)],('#8a7a6a','#d8cbb6','#3a2c20'),smooth=False,edge=1.8);p.taper([(262,228),(280,244),(300,254)],'#7a5a34',9,8,'#b98a56');p.taper([(280,244),(272,270)],'#3a2418',9,8);p.dot(279,250,9,BONE[0])
    schaedel(p,200,92,1.12);save(p,'skelett',300)
def geist():
    p=P(12);G=('#9ad4e6','#f0fdff','#3a7896');w=lambda x,y:pi/2+math.sin(x*.05)*.3
    p.fur([(148,150),(168,104),(200,86),(232,104),(252,150),(266,232),(280,318),(262,356),(246,322),(230,376),(210,334),(192,388),(176,338),(156,366),(142,326),(122,348),(132,240)],*G,ang=w,ln=20)
    for k in(-1,1):p.fur([(200+k*44,168),(200+k*76,190),(200+k*110,176),(200+k*128,190),(200+k*104,206),(200+k*70,222),(200+k*44,206)],*G,ang=.2*k,ln=12);[p.taper([(200+k*112,188),(200+k*(134+i*4),180+i*9),(200+k*(140+i*2),190+i*10)],G[0],5,1.6,G[1]) for i in range(3)]
    p.fur([(160,126),(178,94),(200,84),(222,94),(240,126),(232,168),(200,186),(168,168)],'#2a5268','#5f9cb4','#0c2430',w,12);p.fur(ring(200,136,26,34),'#d5f2fa','#ffffff','#6aa6be',pi/2,8)
    for k in(-1,1):p.fur(ring(200+k*11,130,7,10),'#0c2430','#17384a','#02080c',0,3);glow(p,200+k*11,130,12,'#aef6ff');p.dot(200+k*11,130,2.4,'#ffffff')
    p.fur(ring(200,156,7,11),'#0c2430','#17384a','#02080c',0,3);save(p,'geist',300)
    im=Image.open(OUT+'geist.webp').convert('RGBA');a=np.array(im).astype(float);h=a.shape[0];a[...,3]*=np.clip(1.12-(np.arange(h)/h)[:,None]**2.2*.85,0,1)*.92;Image.fromarray(a.astype('uint8')).save(OUT+'geist.webp',quality=88,method=6)
def ghul():
    p=P(13);H=('#7d8f5c','#b9c98c','#2c3820')
    for k in(-1,1):p.fur([(200+k*10,290),(200+k*44,286),(200+k*56,334),(200+k*48,384),(200+k*66,392),(200+k*20,392),(200+k*24,340)],*H,ang=pi/2,ln=4)
    p.fur([(150,150),(200,130),(250,150),(268,216),(252,292),(200,308),(148,292),(132,216)],*H,ang=pi/2,ln=4);p.fur([(146,250),(200,264),(254,250),(262,310),(240,298),(222,332),(200,304),(178,336),(158,300),(136,314)],'#5a4430','#8a6c4a','#20150c',pi/2,11)
    for i in range(4):
        for k in(-1,1):p.line([(200+k*6,176+i*16),(200+k*28,172+i*16),(200+k*42,182+i*15)],'#3a4828',2.4,.7)
    for k in(-1,1):
        p.fur([(200+k*52,152),(200+k*78,160),(200+k*100,226),(200+k*98,286),(200+k*80,290),(200+k*76,232),(200+k*50,194)],*H,ang=pi/2,ln=4)
        for i in range(4):p.taper([(200+k*(82+i*6),284),(200+k*(80+i*9),304),(200+k*(74+i*9),322)],'#e4dcb8',5,1.2,'#fffbe6')
    p.fur([(158,96),(172,66),(200,56),(228,66),(242,96),(234,136),(214,158),(186,158),(166,136)],*H,ang=0,ln=4)
    for k in(-1,1):p.fur([(200+k*40,92),(200+k*66,72),(200+k*58,110),(200+k*40,114)],*H,ang=0,ln=4);p.fur(ring(200+k*17,96,11,9),'#14180c','#262c18','#040502',0,4);glow(p,200+k*17,96,15,'#ffd24a');p.dot(200+k*17,96,3.4,'#fff6c0')
    p.fur([(176,124),(200,118),(224,124),(218,148),(200,154),(182,148)],'#3a0f10','#6a2220','#120304',0,5)
    for i in range(6):x0=180+i*8;p.taper([(x0,124),(x0+1,134)],'#f0e8c4',5,1,'#ffffff');p.taper([(x0,148),(x0+1,139)],'#f0e8c4',4,1,'#ffffff')
    save(p,'ghul',320)
def fuerst():
    p=P(14);R=('#4a1f4e','#8d4f92','#170818');D=('#2a2630','#5c5668','#0a080e')
    p.fur([(120,170),(160,130),(240,130),(280,170),(306,280),(322,392),(270,378),(238,396),(200,380),(162,396),(130,378),(78,392),(94,280)],*R,ang=pi/2,ln=18)
    p.fur([(164,140),(236,140),(246,250),(236,372),(200,384),(164,372),(154,250)],*D,ang=pi/2,ln=14);rippen(p,200,168,1.12);p.line([(158,146),(160,260),(168,370)],'#d9b04e',4);p.line([(242,146),(240,260),(232,370)],'#d9b04e',4)
    for k in(-1,1):
        metall(p,[(200+k*40,140),(200+k*66,112),(200+k*98,130),(200+k*102,166),(200+k*72,176),(200+k*46,168)],('#54506a','#a9a4c8','#1a1826'),edge=2);p.taper([(200+k*84,122),(200+k*96,98),(200+k*92,84)],'#a9a4c8',9,1.5,'#ffffff')
        p.fur([(200+k*74,172),(200+k*98,170),(200+k*116,236),(200+k*108,262),(200+k*84,250)],*R,ang=pi/2,ln=11);p.taper([(200+k*98,250),(200+k*106,268)],BONE[0],10,8,BONE[1])
        for i in range(4):p.taper([(200+k*(98+i*5),268),(200+k*(98+i*7),288),(200+k*(92+i*7),302)],BONE[0],4.4,1.8,BONE[1])
    # chains of the binding
    for y0,q in((206,8),(286,-6)):
        for i in range(13):x0=136+i*10.6;yy=y0+math.sin(i/12*pi)*16+q*i/12;p.x.save();p.x.translate(x0,yy);p.x.rotate(.3);p.x.scale(1,.62 if i%2 else 1);p.x.arc(0,0,6,0,7);p.x.restore();p.x.set_source_rgb(*col('#1b1626'));p.x.set_line_width(5);p.x.stroke_preserve();p.x.set_source_rgb(*col('#c9a7ff'));p.x.set_line_width(2.4);p.x.stroke()
    schaedel(p,200,96,1.2,'#d58cff')
    metall(p,[(162,62),(156,18),(176,42),(188,8),(200,38),(212,8),(224,42),(244,18),(238,62),(200,54)],GOLD,smooth=False,edge=2)
    for x0,h in((176,'#d5405a'),(200,'#9a5cff'),(224,'#d5405a')):p.dot(x0,52,4.4,h);p.dot(x0-1.4,50.6,1.4,'#ffffff')
    save(p,'fuerst',400)
MET={'gold':('#c08f32','#ffe79a','#5a3a0c'),'silber':('#a3adb8','#fafdff','#3f4853'),'kupfer':('#b06038','#ffc09a','#4a1d0c')}
def stueck(name,m):
    T=MET[m];p=P(21);x=p.x;grav=lambda q,w=2.2:(p.line(q,T[2],w,.75),p.line([(a+1,b+1.4) for a,b in q],T[1],w*.5,.8))
    def fass(cx,cy,r):metall(p,ring(cx,cy,r),T,edge=2);p.dot(cx,cy,r*.72,'#1a1410')
    if name=='kelch':
        metall(p,[(128,384),(150,352),(182,336),(218,336),(250,352),(272,384),(200,392)],T);metall(p,[(186,340),(190,262),(210,262),(214,340)],T);metall(p,ring(200,292,32,20),T);metall(p,[(96,86),(304,86),(294,170),(258,238),(214,266),(186,266),(142,238),(106,170)],T);metall(p,ring(200,86,104,20),T);p.fur(ring(200,87,94,14),'#3a0f14','#7a2a2c','#12040a',0,8)
        for i in range(9):a=.35+i*.306;grav([(200+92*math.cos(a)*.98,116+4),(200+76*math.cos(a),200),(200+30*math.cos(a),246)],2)
        grav([(104,128),(200,146),(296,128)],3);fass(200,184,30)
    if name=='amulett':
        for i in range(30):
            t=i/29;a=pi+t*pi;u,v=200+118*math.cos(a),190+168*math.sin(a);x.save();x.translate(u,v);x.rotate(a+pi/2);x.scale(1,.55 if i%2 else .9);x.arc(0,0,9,0,7);x.restore();x.set_source_rgb(*col(T[2]));x.set_line_width(6);x.stroke_preserve();x.set_source_rgb(*col(T[1]));x.set_line_width(2.6);x.stroke()
        metall(p,ring(200,268,118,n=24),T,edge=3);metall(p,ring(200,268,94,n=24),T,(110,360,290,180));
        for i in range(12):a=i*pi/6;metall(p,[(200+58*math.cos(a-.13),268+58*math.sin(a-.13)),(200+90*math.cos(a),268+90*math.sin(a)),(200+58*math.cos(a+.13),268+58*math.sin(a+.13))],T,smooth=False,edge=1.4)
        fass(200,268,40)
    if name=='schrein':
        metall(p,[(72,196),(328,196),(328,366),(72,366)],T,smooth=False,edge=3);metall(p,[(56,196),(120,96),(280,96),(344,196)],T,smooth=False,edge=3);metall(p,[(60,364),(340,364),(348,388),(52,388)],T,smooth=False);metall(p,[(112,84),(288,84),(284,102),(116,102)],T,smooth=False)
        for i in range(4):
            a=92+i*58;x.move_to(a,350);x.line_to(a,252);x.curve_to(a,216,a+42,216,a+42,252);x.line_to(a+42,350);x.close_path();x.set_source_rgb(*mix(col(T[2]),(0,0,0),.45));x.fill_preserve();x.set_source_rgb(*col(T[1]));x.set_line_width(3);x.stroke()
            p.fur([(a+12,344),(a+14,280),(a+21,268),(a+28,280),(a+30,344)],T[0],T[1],T[2],pi/2,8);p.dot(a+21,258,8,T[1])
        for i in range(7):grav([(94+i*32,188),(130+i*22,108)],2)
        fass(200,150,30)
    if name=='stab':
        metall(p,[(186,392),(188,190),(212,190),(214,392)],T,(186,190,214,190),smooth=False)
        for y in(214,300,352):metall(p,ring(200,y,22,9),T)
        pts=[(200+(74-t*46)*math.cos(pi/2+t*pi*2.1),104+(74-t*46)*math.sin(pi/2+t*pi*2.1)) for t in np.linspace(0,1,26)];p.taper([(200,196)]+pts,T[0],24,12,T[1])
        for i in range(8):t=.06+i*.1;a=pi/2+t*pi*2.1;r0=84-t*46;p.leaf(200+r0*math.cos(a),104+r0*math.sin(a),a,20,6,*T,vein=False)
        fass(pts[-1][0],pts[-1][1],26)
    if name=='buch':
        p.fur([(84,52),(322,46),(330,376),(92,386)],'#efe2be','#fffbea','#a08a5a',0,14,smooth=False);p.fur([(70,44),(306,40),(312,378),(76,384)],'#5a2a24','#93504a','#210c0a',.6,12,smooth=False)
        for a,b,s,t in((70,44,1,1),(306,40,-1,1),(76,384,1,-1),(312,378,-1,-1)):metall(p,[(a,b),(a+s*70,b),(a+s*52,b+t*22),(a+s*22,b+t*52),(a,b+t*70)],T,smooth=False);p.dot(a+s*22,b+t*22,6,T[1])
        metall(p,[(190,70),(200,58),(210,70),(214,352),(200,364),(186,352)],T,smooth=False,edge=1.6);metall(p,[(96,202),(286,198),(298,212),(286,226),(96,230),(84,216)],T,smooth=False,edge=1.6);metall(p,ring(200,212,56,n=20),T);fass(200,212,32)
        for y in(118,306):metall(p,[(296,y),(338,y-2),(342,y+18),(296,y+20)],T,smooth=False)
    im=p.image();im=im.crop((40*Z,0,360*Z,400*Z)).resize((320,400),Image.LANCZOS);im.save(OUT+name+'_'+m+'.webp',quality=86,method=6)
def gruft():
    W,H=1100,1100;R=random.Random(9);sf=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(sf);HZ=430;V=(550,400)
    def lin(y0,y1,*st):
        g=c.LinearGradient(0,y0,0,y1);[g.add_color_stop_rgb(t,*col(h)) for t,h in st];return g
    def rad(u,v,r,h,a):
        g=c.RadialGradient(u,v,0,u,v,r);g.add_color_stop_rgba(0,*col(h),a);g.add_color_stop_rgba(1,*col(h),0);return g
    x.set_source(lin(0,H,(0,'#171a26'),(.4,'#2c3144'),(1,'#14161f')));x.paint()
    # vaulted passage: arches towards the open tomb at the end
    for i,k in enumerate(np.linspace(1,.2,7)):
        w,h=560*k,560*k;y=V[1]+260*k;L0=mix(col('#3b4157'),col('#6b7490'),i/6)
        for q in(-1,1):
            X=V[0]+q*w;pw=70*k;g=c.LinearGradient(X-pw,0,X+pw,0);g.add_color_stop_rgb(0,*mix(L0,(0,0,0),.55));g.add_color_stop_rgb(.4 if q>0 else .6,*L0);g.add_color_stop_rgb(1,*mix(L0,(0,0,0),.6));x.rectangle(X-pw,V[1]-150*k,2*pw,y-V[1]+150*k+90*k);x.set_source(g);x.fill()
            for j in range(9):yy=V[1]-150*k+j*56*k;x.move_to(X-pw,yy);x.line_to(X+pw,yy+R.uniform(-3,3)*k);x.set_source_rgba(0,0,0,.45);x.set_line_width(2.6*k);x.stroke()
            for h0,o in((-168,1.35),(330,1.3)):x.rectangle(X-pw*o,V[1]+h0*k,2*pw*o,30*k);x.set_source_rgb(*mix(L0,(1,1,1),.12));x.fill_preserve();x.set_source_rgba(0,0,0,.5);x.set_line_width(2);x.stroke()
        x.save();x.translate(V[0],V[1]-150*k);x.scale(1,.82);x.arc(0,0,w,pi,0);x.restore();x.set_source_rgb(*mix(L0,(0,0,0),.15));x.set_line_width(74*k);x.stroke()
        for j in range(15):a=pi+(j+.5)*pi/15;x.move_to(V[0]+(w-37*k)*math.cos(a),V[1]-150*k+(w-37*k)*.82*math.sin(a));x.line_to(V[0]+(w+37*k)*math.cos(a),V[1]-150*k+(w+37*k)*.82*math.sin(a));x.set_source_rgba(0,0,0,.4);x.set_line_width(2.4*k);x.stroke()
    # floor slabs in perspective
    x.move_to(V[0]-130,HZ+22);x.line_to(V[0]+130,HZ+22);x.line_to(W+500,H);x.line_to(-500,H);x.close_path();x.set_source(lin(HZ,H,(0,'#4b536b'),(1,'#23273a')));x.fill()
    ys=[HZ+22+(H-HZ-22)*(t/9)**2.1 for t in range(10)];lx=lambda s,y:V[0]+s*(130+(y-HZ-22)/(H-HZ-22)*920)
    for j,y in enumerate(ys[:-1]):
        for i in range(8):
            s0,s1=-1+i/4,-1+(i+1)/4;q=[(lx(s0,y),y),(lx(s1,y),y),(lx(s1,ys[j+1]),ys[j+1]),(lx(s0,ys[j+1]),ys[j+1])];poly(x,q);x.set_source_rgba(*((1,1,1) if R.random()<.5 else (0,0,0)),R.uniform(.02,.12));x.fill_preserve();x.set_source_rgba(0,0,0,.5);x.set_line_width(1+j*.5);x.stroke()
    # end wall with the open tomb and cold light
    x.save();x.arc(V[0],V[1]-20,112,pi,0);x.line_to(V[0]+112,HZ+24);x.line_to(V[0]-112,HZ+24);x.close_path();x.set_source(lin(V[1]-130,HZ+24,(0,'#0a1420'),(.6,'#1f5a66'),(1,'#7fe6df')));x.fill();x.restore();x.set_source(rad(V[0],V[1]+20,330,'#7ff0e6',.42));x.paint()
    for q in(-1,1):# candles and sarcophagi along the walls
        for k,y0 in((.42,520),(.8,720)):
            X=V[0]+q*(250+470*k);w,h=170*k,92*k;x.rectangle(X-w/2,y0,w,h);x.set_source(lin(y0,y0+h,(0,'#8a93ab'),(1,'#333a50')));x.fill_preserve();x.set_source_rgba(0,0,0,.6);x.set_line_width(3);x.stroke();x.rectangle(X-w*.56,y0-18*k,w*1.12,22*k);x.set_source_rgb(*col('#a7b0c6'));x.fill_preserve();x.set_source_rgba(0,0,0,.6);x.stroke()
            for j in range(3):
                u=X-w*.3+j*w*.3;hh=(26+j%2*12)*k;x.rectangle(u-5*k,y0-18*k-hh,10*k,hh);x.set_source_rgb(*col('#efe0bc'));x.fill();x.set_source(rad(u,y0-24*k-hh,120*k,'#ffb552',.34));x.paint();x.save();x.translate(u,y0-24*k-hh);x.scale(.5,1);x.arc(0,0,9*k,0,7);x.restore();x.set_source_rgb(*col('#fff0b0'));x.fill()
    g=c.RadialGradient(V[0],V[1]+160,260,V[0],V[1]+160,860);g.add_color_stop_rgba(0,0,0,0,0);g.add_color_stop_rgba(1,.02,.02,.05,.72);x.set_source(g);x.paint()
    a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(H,W,4)[:,:,2::-1].astype(float);a+=np.random.default_rng(3).normal(0,5,a.shape[:2])[...,None];im=Image.fromarray(np.clip(a,0,255).astype('uint8'));im.save(OUT+'gruft.webp',quality=82,method=6);print('gruft',im.size)
if __name__=='__main__':
    skelett();geist();ghul();fuerst();gruft()
    for n in('kelch','amulett','schrein','stab','buch'):[stueck(n,m) for m in MET]
