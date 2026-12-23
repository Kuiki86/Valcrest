# Map of the great field trial (decision 133): forest valley from above, trees and rocks from the existing art.
import sys,os
from paint import *
from motifs import pi
A='../../assets/';OUT=sys.argv[1] if len(sys.argv)>1 else A+'feldpruefung/';W,H=1000,1080
R=random.Random(11);sf=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(sf);x.set_line_cap(1);x.set_line_join(1)
RIVER=[(930,-20),(880,70),(800,170),(745,300),(800,430),(905,540),(870,690),(800,800),(880,930),(1020,1000)]
WEG=[(500,1100),(505,980),(480,860),(500,760),(470,640),(480,520),(455,400),(450,290),(340,236),(250,190),(190,140)]
WEG2=[(480,520),(330,470),(190,460)];WEG3=[(455,400),(560,352),(622,334)]
def sp(p):
    f=c.ImageSurface(c.FORMAT_A8,1,1);k=c.Context(f);spline(k,p,False);return [q[1] for q in k.copy_path_flat() if len(q[1])==2]
riv,ways=np.array(sp(RIVER)),[np.array(sp(p)) for p in(WEG,WEG2,WEG3)]
def fine(a):
    o=[]
    for p,q in zip(a[:-1],a[1:]):n=max(1,int(np.hypot(*(q-p))/6));o+=[p+(q-p)*i/n for i in range(n)]
    return np.array(o)
riv=fine(riv);ways=[fine(w) for w in ways];dr=lambda u,v:np.min(np.hypot(riv[:,0]-u,riv[:,1]-v));dw=lambda u,v:min(np.min(np.hypot(w[:,0]-u,w[:,1]-v)) for w in ways)
g=c.LinearGradient(0,0,W,H)
for t,k in((0,'#6f8f42'),(.5,'#5f8238'),(1,'#4a6c30')):g.add_color_stop_rgb(t,*col(k))
x.set_source(g);x.paint()
def strich(p,co,w,a):x.set_source_rgba(*col(co),a);x.set_line_width(w);spline(x,p,False);x.stroke()
strich(RIVER,'#3b4a24',74,.7);strich(RIVER,'#2c6f94',58,1);strich(RIVER,'#4fa3c6',40,.9);strich(RIVER,'#8fd4ea',15,.45)
# spring pond, wet hollow
for u,v,a,b,k in((715,305,92,58,'#2c6f94'),(712,300,76,44,'#4fa3c6'),(705,292,46,20,'#a7e2f2'),(782,842,118,64,'#35502a'),(782,846,92,44,'#2f4a34'),(776,840,44,14,'#5f8f9a')):
    x.save();x.translate(u,v);x.scale(a,b);x.arc(0,0,1,0,7);x.restore();x.set_source_rgba(*col(k),.9);x.fill()
# hill in three steps, each with a rocky edge towards the south
for i,k in enumerate(('#66833c','#83994c','#a5ab66')):
    u,v,a,b=182,176-i*34,168-i*42,104-i*28
    for d,co in((26-i*4,'#4a3d2a'),(20-i*3,'#8a7a5c')):x.save();x.translate(u,v+d*.8);x.scale(a,b);x.arc(0,0,1,0,7);x.restore();x.set_source_rgb(*col(co));x.fill()
    for _ in range(90):t=R.uniform(.12,pi-.12);X=u+math.cos(t)*a;Y=v+math.sin(t)*b;x.set_source_rgba(*col(R.choice(['#3a2f20','#b0a07c','#6a5c42'])),.8);x.set_line_width(R.uniform(1.4,3));x.move_to(X,Y);x.line_to(X+R.uniform(-2,2),Y+R.uniform(8,20)-i*3);x.stroke()
    x.save();x.translate(u,v);x.scale(a,b);x.arc(0,0,1,0,7);x.restore();x.set_source_rgb(*col(k));x.fill()
for u,v,a,b,k,o in((500,742,150,78,'#86a050',.75),(480,470,150,66,'#9ab25a',.55)):x.save();x.translate(u,v);x.scale(a,b);x.arc(0,0,1,0,7);x.restore();x.set_source_rgba(*col(k),o);x.fill()
for p in(WEG,WEG2,WEG3):strich(p,'#4b3a1e',38,.35);strich(p,'#a07c48',28,.9);strich(p,'#c9a468',17,.75)
for _ in range(52000):
    u,v=R.uniform(0,W),R.uniform(0,H);r=dr(u,v);w=dw(u,v)
    if r<30 or abs(u-710)<84 and abs(v-302)<48:
        if R.random()<.12:x.set_source_rgba(*col(R.choice(['#c4f0fa','#2a6a8c','#7cc6de'])),.35);x.set_line_width(1.6);x.move_to(u,v);x.line_to(u+R.uniform(4,14),v+R.uniform(-3,6));x.stroke()
        continue
    huegel=((u-182)/168)**2+((v-196)/118)**2<1
    if huegel and w>=15 and R.random()<.6:continue
    if w<15:co=R.choice(['#dcc08a','#8f6c3c','#b8935a']);L=R.uniform(3,9);a=R.uniform(0,pi)
    else:co=R.choice(['#7fa348','#4a6a2c','#93b558','#3c5826','#6d9140']);L=R.uniform(5,13);a=-pi/2+R.gauss(0,.35)
    x.set_source_rgba(*col(co),.5);x.set_line_width(R.uniform(.9,2));x.move_to(u,v);x.line_to(u+math.cos(a)*L,v+math.sin(a)*L);x.stroke()
for _ in range(220):
    q=riv[R.randrange(len(riv))];s=R.choice((-1,1))*R.uniform(28,40);u,v=q[0]+s,q[1]+R.uniform(-12,12);r=R.uniform(4,10)
    if abs(u-712)<96 and abs(v-304)<58 or abs(u-782)<112 and abs(v-842)<58:continue
    x.set_source_rgba(.1,.1,.08,.4);x.arc(u+2,v+3,r,0,7);x.fill();x.set_source_rgb(*col(R.choice(['#8e9488','#a7aca0','#6f776c'])));x.arc(u,v,r,0,7);x.fill();x.set_source_rgba(1,1,1,.25);x.arc(u-r*.3,v-r*.35,r*.4,0,7);x.fill()
# a trail of paws, flowers
for i in range(13):
    t=i/12;u,v=330+t*250+(i%2)*12,268-math.sin(t*pi)*52-t*40+(i%2)*14;x.set_source_rgba(*col('#2a1c0e'),.75);x.save();x.translate(u,v);x.rotate(-.25+t*.2);x.scale(1.15,1.15);x.save();x.scale(8,6);x.arc(0,0,1,0,7);x.restore();x.fill()
    for k in(-1.1,-.4,.3,1):x.arc(9*math.cos(k*.75),9*math.sin(k*.75)*1.1,2.6,0,7);x.fill()
    x.restore()
for _ in range(240):
    u,v=R.uniform(0,W),R.uniform(0,H)
    if dr(u,v)>46 and dw(u,v)>22:x.set_source_rgb(*col(R.choice(['#f4efe0','#ffd84d','#d98ad0','#f7a24d'])));x.arc(u,v,R.uniform(1.8,3.2),0,7);x.fill()
a=np.frombuffer(bytes(sf.get_data()),np.uint8).reshape(H,W,4)[...,2::-1];im=Image.fromarray(a).convert('RGBA')
def bild(n):return Image.open(A+n+'.webp').convert('RGBA')
B={k:bild('kampfgelaende-wege/baum_'+k) for k in('eiche','birke','fichte','totholz')};B|={'busch':bild('combat2/objects/bush'),'fels':bild('combat2/objects/rock'),'findling':bild('wildnis/findling'),'puppe':bild('bogenpruefung/puppe'),'wurzel':bild('kampfgelaende-wege/ux-cand-016')}
D=[]
def setz(n,u,v,w,flip=False):D.append((v,n,u,w,flip))
FREI=[(180,140,120),(715,300,105),(880,90,60),(150,455,110),(450,225,150),(480,470,150),(782,840,130),(215,770,130),(500,740,165),(500,1010,70)]
n=0
while n<150:
    u,v=R.uniform(-20,W+20),R.uniform(-10,H+30);rand=min(u,W-u,v+60,H-v)
    if dr(u,v)<58 or dw(u,v)<48 or any(math.hypot(u-a,(v-b)*1.2)<r for a,b,r in FREI) or R.random()>(1 if rand<120 else .4):n+=.05;continue
    n+=1;setz(R.choice(['eiche','fichte','fichte','birke','eiche']),u,v,R.uniform(84,128),R.random()<.5)
for u,v,w in((95,430,88),(165,408,96),(230,440,84),(110,498,92),(196,502,92)):setz('busch',u,v,w)
setz('totholz',215,790,230);setz('findling',560,742,130);setz('puppe',425,480,62);setz('puppe',535,470,62);setz('fels',120,112,70);setz('fels',236,112,54);setz('fels',640,268,60);setz('fels',800,330,64)
D.sort()
for v,n_,u,w,f in D:
    b=B[n_];h=int(w*b.height/b.width);b=b.resize((int(w),h),Image.LANCZOS);b=b.transpose(0) if f else b;s=Image.new('RGBA',im.size,(0,0,0,0));sh=Image.new('L',(int(w*1.0),int(w*.36)),0);from PIL import ImageDraw as ID;ID.Draw(sh).ellipse((2,2,w*1.0-3,w*.36-3),fill=95);sh=sh.filter(ImageFilter.GaussianBlur(4));s.paste((14,20,8,255),(int(u-w*.5),int(v-w*.2)),sh);im.alpha_composite(s);s=Image.new('RGBA',im.size,(0,0,0,0));s.paste(b,(int(u-w/2),int(v-h+w*.1)),b);im.alpha_composite(s)
k=c.ImageSurface(c.FORMAT_ARGB32,W,H);x=c.Context(k);x.set_line_cap(1)
for u,v in((95,430),(165,408),(230,440),(110,498),(196,502)):
    for _ in range(13):
        a,b=u+R.uniform(-32,32),v-R.uniform(-2,44);x.set_source_rgb(*col('#3a0c12'));x.arc(a,b,5,0,7);x.fill();x.set_source_rgb(*col('#d23a3e'));x.arc(a-.6,b-.6,3.8,0,7);x.fill();x.set_source_rgba(1,.9,.9,.8);x.arc(a-1.6,b-1.8,1.2,0,7);x.fill()
for _ in range(120):
    t=R.uniform(0,2*pi);a,b=782+math.cos(t)*R.uniform(80,122),850+math.sin(t)*R.uniform(34,60);L=R.uniform(24,46);s=R.uniform(-5,5);x.set_source_rgb(*col(R.choice(['#5d7a34','#7f9a48','#48602a'])));x.set_line_width(2.6);x.move_to(a,b);x.line_to(a+s,b-L);x.stroke()
    if R.random()<.35:x.set_source_rgb(*col('#6a4222'));x.set_line_width(6);x.move_to(a+s,b-L);x.line_to(a+s*1.1,b-L-11);x.stroke()
q=np.frombuffer(bytes(k.get_data()),np.uint8).reshape(H,W,4).astype(float);al=q[...,3:4];rgb=np.where(al>0,q[...,2::-1]*255/np.maximum(al,1),0);im.alpha_composite(Image.fromarray(np.concatenate([rgb,al],2).clip(0,255).astype('uint8'),'RGBA'))
os.makedirs(OUT,exist_ok=True);im.convert('RGB').save(OUT+'karte.webp',quality=80,method=6);print(os.path.getsize(OUT+'karte.webp'))
