# Portraits of the ranger's companions (decision 147): wolf, bear and falcon, painted with the brush of the forest animals.
import sys,os
from paint import *
pi=math.pi;OUT=sys.argv[1] if len(sys.argv)>1 else '../../assets/begleiter/'
def wald(seed,oben,unten,licht):
    # evening wood behind the head: soft trunks, light from the upper right, dust in the air
    R=random.Random(seed);S=N*Z;sf=c.ImageSurface(c.FORMAT_ARGB32,S,S);x=c.Context(sf);x.scale(Z,Z);g=c.LinearGradient(0,0,0,N);g.add_color_stop_rgb(0,*col(oben));g.add_color_stop_rgb(1,*col(unten));x.set_source(g);x.paint()
    def rad(u,v,r,k,a):
        q=c.RadialGradient(u,v,0,u,v,r);q.add_color_stop_rgba(0,*col(k),a);q.add_color_stop_rgba(1,*col(k),0);x.set_source(q);x.paint()
    rad(300,60,300,licht,.85)
    for i in range(26):
        t=i/26;u=R.uniform(-10,N+10);w=R.uniform(7,13)+t*22;k=mix(mix(col(oben),col(licht),.25),(.03,.05,.05),t);x.set_source_rgba(*k,.55+.4*t);x.move_to(u-w/2,-5);x.curve_to(u-w*.3,130,u-w*.45,270,u-w*.7,N+5);x.line_to(u+w*.7,N+5);x.curve_to(u+w*.4,270,u+w*.35,130,u+w/2,-5);x.close_path();x.fill()
    for _ in range(260):
        u,v=R.uniform(0,N),R.choice([R.uniform(-10,110),R.uniform(330,410)]);x.set_source_rgba(*mix(col('#0d1c16'),col(licht),R.random()**3*.6),.5);x.arc(u,v,R.uniform(4,15),0,7);x.fill()
    a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(S,S,4)[...,2::-1];im=Image.fromarray(a.copy()).filter(ImageFilter.GaussianBlur(9)).convert('RGBA')
    l=c.ImageSurface(c.FORMAT_ARGB32,S,S);y=c.Context(l);y.scale(Z,Z)
    for _ in range(46):u,v,r=R.uniform(0,N),R.uniform(20,N),R.uniform(.8,2.6);y.set_source_rgba(*col('#ffeebb'),R.uniform(.2,.75));y.arc(u,v,r,0,7);y.fill()
    b=np.frombuffer(bytes(l.get_data()),np.uint8).reshape(S,S,4);im.alpha_composite(Image.fromarray(np.dstack([np.full((S,S,3),(255,238,187),np.uint8),b[...,3]]),'RGBA').filter(ImageFilter.GaussianBlur(1.2)));return im
def spg(p):return [(400-x,y) for x,y in p][::-1]
def beide(f,p,*a,**k):
    f(p,*a,**k)
    if callable(k.get('ang')):g=k['ang'];k=dict(k,ang=lambda x,y:pi-g(400-x,y))
    elif 'ang' in k:k=dict(k,ang=pi-k['ang'])
    f(spg(p),*a,**k)
def auge(p,x,y,rx,ry,iris,tilt=0,sl=0):
    k=p.x;k.save();k.translate(x,y);k.rotate(tilt);k.scale(rx,ry);k.arc(0,0,1.32,0,7);k.restore();k.set_source_rgb(.05,.035,.03);k.fill()
    k.save();k.translate(x,y);k.rotate(tilt);k.scale(rx,ry);k.arc(0,0,1,0,7);k.restore();g=c.RadialGradient(x,y+ry*.3,1,x,y,rx);b=col(iris);g.add_color_stop_rgb(0,*mix(b,(1,1,.8),.45));g.add_color_stop_rgb(.7,*b);g.add_color_stop_rgb(1,*mix(b,(0,0,0),.6));k.set_source(g);k.fill()
    p.dot(x,y,rx*.44,'#070504');p.dot(x+rx*.3,y-ry*.42,rx*.24,'#ffffff');p.dot(x-rx*.34,y+ry*.4,rx*.11,'#ffffff',.7)
def haar(p,l,co,w,a=.9):
    for q in l:p.line(q,co,w,a)
def wolf():
    p=P(21);p.seam=0;B=('#7c7f86','#d2d4d4','#26282f');von=lambda x,y:math.atan2(y-190,x-200)
    p.fur([(200,250),(300,262),(352,330),(372,420),(28,420),(48,330),(100,262)],'#6b6d74','#b5b6b6','#1e2027',lambda x,y:pi/2+(200-x)*.004,24,w=1.7,var=.6)
    beide(p.fur,[(118,150),(92,40),(108,28),(150,72),(182,122),(160,160)],'#565860','#a4a6a8','#191a20',ang=-1.9,ln=13)
    beide(p.fur,[(126,136),(108,62),(116,52),(146,86),(166,126)],'#8d7468','#c9ab98','#3c2a26',ang=-1.9,ln=10)
    p.fur([(200,92),(252,102),(292,146),(318,208),(352,262),(318,268),(326,306),(284,300),(262,336),(200,352),(138,336),(116,300),(74,306),(82,268),(48,262),(82,208),(108,146),(148,102)],*B,ang=von,ln=17,w=1.5,var=.55)
    beide(p.fur,[(122,214),(152,232),(160,276),(142,318),(112,292),(84,296),(92,260),(66,254)],'#c9cac6','#ffffff','#6a6c72',ang=lambda x,y:von(x,y)+.1,ln=17,w=1.4)
    p.fur([(200,96),(216,150),(220,214),(200,226),(180,214),(184,150)],'#4c4e56','#85878c','#191a20',-pi/2,13,shade=.4)
    beide(p.fur,[(136,164),(160,150),(184,164),(180,184),(158,176)],'#d6d7d3','#ffffff','#84868b',ang=-.5,ln=9)
    p.fur([(200,190),(230,212),(246,262),(238,306),(200,330),(162,306),(154,262),(170,212)],'#d9d9d3','#ffffff','#7f8186',lambda x,y:pi/2+(x-200)*-.012,10,w=1.1)
    p.fur([(200,186),(218,204),(222,250),(200,262),(178,250),(182,204)],'#8e9095','#c5c6c6','#4a4c53',pi/2,9,w=1.1,shade=.4)
    p.fur([(200,318),(226,300),(216,336),(200,346),(184,336),(174,300)],'#b8b8b2','#eeeeea','#5b5d63',pi/2,8)
    for q in([(200,288),(200,300),(182,312),(164,304)],[(200,300),(218,312),(236,304)]):p.line(q,'#16130f',3.4)
    p.fur([(200,248),(224,252),(228,268),(212,284),(200,290),(188,284),(172,268),(176,252)],'#1d1b1d','#6c6a70','#000000',0,5,w=1);p.dot(190,258,4.4,'#c9ccd6',.55);p.dot(188,273,3.6,'#000000');p.dot(212,273,3.6,'#000000')
    for s in(1,-1):
        X=lambda u:200+s*u;p.line([(X(76),180),(X(56),182),(X(30),206)],'#17181d',8);auge(p,X(51),194,14,11,'#e2a32c',s*.32);p.line([(X(70),178),(X(50),178),(X(32),196)],'#0c0c10',4.6)
        for i in range(4):p.dot(X(26+i*5),276+i%2*8,1.3,'#34343a')
        haar(p,[[(X(34),282),(X(80),284+i*9),(X(116),276+i*15)] for i in range(3)],'#f1f1ee',.9,.6)
    return p,wald(3,'#24405a','#0c171d','#7fc3e8')
def baer():
    p=P(5);p.seam=0;B=('#6b4529','#b5814e','#20120a');von=lambda x,y:math.atan2(y-200,x-200)
    p.fur([(200,240),(324,250),(382,330),(396,420),(4,420),(18,330),(76,250)],'#54341e','#93663c','#160c06',lambda x,y:pi/2+(200-x)*.003,22,w=1.9,var=.6)
    for s in(1,-1):
        X=lambda u:200+s*u;p.fur([(X(94)+36*math.cos(a),98+36*math.sin(a)) for a in np.linspace(0,2*pi,13)[:-1]],'#54341e','#9a6b40','#160c06',lambda x,y:math.atan2(y-98,x-X(94)),12);p.fur([(X(90)+20*math.cos(a),104+20*math.sin(a)) for a in np.linspace(0,2*pi,11)[:-1]],'#7d5638','#b98d64','#2f1c10',lambda x,y:math.atan2(y-104,x-X(90)),9)
    p.fur([(200,74),(262,84),(306,128),(326,190),(334,252),(300,308),(252,342),(200,352),(148,342),(100,308),(66,252),(74,190),(94,128),(138,84)],*B,ang=von,ln=15,w=1.6,var=.6)
    p.fur([(200,80),(236,112),(232,176),(200,200),(168,176),(164,112)],'#7d5434','#c08b58','#3a2212',-pi/2,13,shade=.4)
    p.fur([(200,196),(240,206),(262,244),(256,292),(228,320),(200,326),(172,320),(144,292),(138,244),(160,206)],'#b48a5f','#e8c598','#5a3a22',lambda x,y:pi/2+(x-200)*-.013,10,w=1.2)
    p.fur([(200,300),(228,296),(222,330),(200,338),(178,330),(172,296)],'#96704a','#cda678','#432a18',pi/2,8)
    for q in([(200,272),(200,292),(176,304),(156,296)],[(200,292),(224,304),(244,296)]):p.line(q,'#140b06',4)
    p.fur([(200,212),(232,216),(238,238),(220,262),(200,270),(180,262),(162,238),(168,216)],'#1c1512','#6a5d56','#000000',0,6,w=1);p.dot(186,226,6,'#d2c6c0',.5);p.dot(182,244,5,'#000000');p.dot(218,244,5,'#000000')
    for s in(1,-1):
        X=lambda u:200+s*u;p.line([(X(78),166),(X(58),160),(X(40),176)],'#1a0e07',9);auge(p,X(58),178,11.5,10.5,'#8a5320',s*.1);p.line([(X(76),168),(X(58),164),(X(42),176)],'#120904',4.4)
    return p,wald(8,'#4a4222','#14130b','#ffd07a')
def falke():
    p=P(12);p.seam=0
    p.fur([(150,226),(232,214),(282,250),(312,330),(320,420),(56,420),(70,330),(104,264)],'#e6d8bd','#fff8e6','#8c7a5e',lambda x,y:pi/2+.1,14,w=1.4)
    for i in range(120):
        u,v=p.r.uniform(110,306),p.r.uniform(262,398)
        if u>150+(v-262)*-.2:p.line([(u,v-6),(u+.8,v+1),(u,v+7)],'#4a3524',3.3,.85)
    p.fur([(150,216),(116,250),(80,320),(52,420),(196,420),(188,340),(178,270)],'#4d5a6b','#8d9cae','#151b24',lambda x,y:pi/2+.28,18,w=1.6)
    for i in range(16):v=262+i*10;p.line([(150-i*5.2,v),(128-i*5.4,v+18),(118-i*5,v+38)],'#a9b6c4',1.6,.5)
    p.fur([(206,74),(258,86),(290,122),(298,168),(286,214),(248,250),(190,258),(140,244),(122,196),(128,138),(160,92)],'#3f4b5b','#8292a5','#10151d',lambda x,y:math.atan2(y-150,x-300),13,w=1.4,var=.5)
    p.fur([(262,186),(282,206),(272,238),(232,258),(186,254),(168,226),(196,204),(222,214),(236,190)],'#efe3c9','#fffdf2','#9a8868',.4,10,w=1.2)
    p.fur([(238,176),(262,182),(260,214),(246,244),(228,238),(230,206)],'#1d242e','#4d5a6a','#05080c',pi/2,10,w=1.3)
    k=p.x;s=[(284,140),(318,140),(346,160),(352,196),(340,218),(334,192),(312,184),(284,186)];spline(k,s);g=c.LinearGradient(284,140,350,210);g.add_color_stop_rgb(0,*col('#a9bccb'));g.add_color_stop_rgb(.55,*col('#51606f'));g.add_color_stop_rgb(1,*col('#12161c'));k.set_source(g);k.fill_preserve();k.set_source_rgb(*col('#0c0f14'));k.set_line_width(2.4);k.stroke()
    p.line([(290,186),(312,190),(328,204)],'#2a333d',7);p.line([(300,148),(322,150),(338,166)],'#e6eff5',2.4,.6)
    p.fur([(272,136),(294,138),(298,164),(290,184),(272,182)],'#e9b62c','#ffe58a','#8f6410',0,6);p.dot(288,156,3.4,'#3a2708')
    p.dot(240,152,25,'#e9b62c');p.dot(240,152,21,'#8f6410',.5);auge(p,240,152,16,16,'#4b2a12');p.line([(206,142),(232,126),(268,136)],'#0c1016',7.5)
    return p,wald(15,'#5d7ea6','#1b2a38','#ffe9b8')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for n,f in(('wolf',wolf),('baer',baer),('falke',falke)):
        p,bg=f();bg.alpha_composite(p.image());S=N*Z;y,x=np.mgrid[0:S,0:S];d=np.hypot(x-S/2,y-S/2)/(S*.72);a=np.asarray(bg.convert('RGB')).astype(np.float32)*np.clip(1.08-d[...,None]**2.4*.85,0,1.08);Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((384,384),Image.LANCZOS).save(OUT+n+'.webp',quality=86,method=6);print(n,os.path.getsize(OUT+n+'.webp'))
