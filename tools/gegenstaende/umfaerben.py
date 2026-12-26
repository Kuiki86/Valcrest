# Items that shared a picture get their own: same painting, other cloth, other stones. python umfaerben.py
import os,numpy as np,cv2,cairocffi as cairo
from PIL import Image
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img')
def lade(n):return np.asarray(Image.open(f'{IMG}/item_{n}.webp').convert('RGB')).astype(np.float32)
def sp(q,n):Image.fromarray(q.clip(0,255).astype(np.uint8)).save(f'{IMG}/item_{n}.webp',quality=88,method=6);print(n,os.path.getsize(f'{IMG}/item_{n}.webp')//1024,'KB')
def rampe(l,st):x=[s[0] for s in st];return np.dstack([np.interp(l,x,[s[1][i] for s in st]) for i in range(3)]).astype(np.float32)
def st(x):return np.clip(x,0,1).astype(np.float32)
def farben(q):
    h=cv2.cvtColor(cv2.GaussianBlur(q,(0,0),.5)/255,cv2.COLOR_RGB2HSV);H,S,V=h[...,0],h[...,1],h[...,2];band=lambda a,b,w=10:st((H-a+w)/w)*st((b-H+w)/w)
    stein=band(182,214)*st((V-.52)/.2)*st((S-.25)/.2);blau=band(205,268)*st((S-.22)/.15)*(1-stein);rot=np.maximum(band(318,360),band(0,9,5))*st((S-.35)/.15);rot=np.maximum(rot,band(0,17,4)*st((S-.68)/.1));return cv2.GaussianBlur(stein,(0,0),.6),blau,rot
UM={}
def umriss(n):
    if n not in UM:
        from rembg import remove,new_session
        UM[n]=np.asarray(remove(Image.fromarray(lade(n).astype(np.uint8)),session=new_session('isnet-general-use')))[...,3].astype(np.float32)/255
    return UM[n]
def kleid(name,ziel,blau,rot,stein,grund=(1,1,1)):
    q=lade(name);s,b,r=farben(q);l=(q@np.float32([.25,.45,.30]))/255;v=q.max(-1)/255
    dunkel=st((v-.10)/.12)[...,None];o=q.copy()
    for m,ra,w in((b,blau,v*.95),(r,rot,v*.95),(s,stein,v**2.4*.9)):
        if ra is not None:c=rampe(w,ra);o=o*(1-m[...,None])+c*m[...,None]
    a=cv2.GaussianBlur(umriss(name),(0,0),.7)[...,None];n=q.shape[0];yy,xx=np.mgrid[0:n,0:n]/n;f=np.float32((stein or blau)[2][1]);schein=np.clip(cv2.GaussianBlur(a[...,0],(0,0),n*.03)*1.1-.1,0,1)[...,None]*.16
    hinten=np.float32([15,15,19])*(1.25-np.hypot(xx-.5,yy-.45))[...,None]+f*schein;o=o*dunkel+q.mean(-1,keepdims=True)*(1-dunkel);sp(o*a+hinten*(1-a),ziel)
R=lambda *c:[(i/(len(c)-1),x) for i,x in enumerate(c)]
K={'feuer':(R((6,4,4),(52,18,12),(120,34,16),(214,84,30),(255,206,140)),R((14,3,0),(130,34,6),(226,92,14),(255,168,54),(255,236,180)),R((60,10,0),(190,50,6),(255,130,24),(255,214,110),(255,250,220))),
 'frost':(R((6,14,24),(40,86,122),(104,164,200),(186,226,242),(248,254,255)),R((8,14,26),(52,72,104),(128,150,182),(206,220,236),(255,255,255)),None),
 'blitz':(R((8,4,22),(48,28,110),(92,62,190),(158,136,246),(236,230,255)),R((22,14,0),(120,86,8),(220,170,24),(255,226,90),(255,252,214)),R((70,50,0),(200,150,10),(255,226,60),(255,246,160),(255,255,240))),
 'erde':(R((8,8,4),(46,48,22),(92,94,44),(156,150,84),(232,222,170)),R((16,8,2),(92,52,20),(160,102,46),(214,160,92),(250,226,180)),R((30,40,4),(90,120,14),(160,200,40),(214,240,110),(248,255,220))),
 'licht':(R((40,32,24),(140,122,96),(216,200,170),(246,236,214),(255,253,246)),R((60,36,8),(170,118,38),(236,188,92),(255,226,150),(255,250,226)),R((110,70,10),(230,170,50),(255,226,130),(255,246,206),(255,255,250))),
 'schatten':(R((4,3,7),(22,16,32),(48,36,68),(92,72,126),(186,166,220)),R((10,3,16),(60,18,84),(112,42,150),(170,92,214),(232,196,255)),R((40,4,70),(120,24,190),(184,70,255),(222,150,255),(250,234,255)))}
E={'sterne':(R((3,6,22),(14,28,84),(36,66,160),(104,144,226),(226,238,255)),R((6,8,20),(44,54,92),(108,122,168),(186,198,230),(250,252,255)),None),
 'abgrund':(R((3,2,5),(20,8,28),(48,18,64),(100,44,128),(206,150,232)),R((10,0,10),(74,4,58),(140,16,104),(206,60,156),(255,190,234)),R((50,0,40),(150,10,130),(230,50,210),(255,140,240),(255,230,255))),
 'zeit':(R((4,12,12),(14,52,54),(30,98,98),(92,164,156),(214,242,232)),R((16,8,4),(88,50,26),(158,98,54),(216,158,102),(252,228,194)),R((40,30,0),(150,110,20),(240,196,60),(255,232,140),(255,252,226)))}
def flicken():
    # a worn jerkin with sewn-on patches
    q=lade('lederwams');h=cv2.cvtColor(q/255,cv2.COLOR_RGB2HSV);l=q.max(-1)/255;braun=st((h[...,1]-.35)/.2)*st((l-.10)/.1);o=q*(1-braun[...,None]*.55)+rampe(l*.9,R((8,6,5),(64,50,40),(122,100,80),(180,156,128),(240,226,204)))*braun[...,None]*.55
    P=[([(98,150),(150,142),(156,196),(104,206)],(78,98,62)),([(222,96),(268,104),(262,150),(216,142)],(134,58,40)),([(232,196),(280,190),(286,244),(238,252)],(150,120,62)),([(112,246),(164,238),(172,296),(118,300)],(70,84,110)),([(236,270),(276,264),(284,318),(244,322)],(104,66,92))]
    for p,c in P:
        s=cairo.ImageSurface(cairo.FORMAT_A8,384,384);x=cairo.Context(s);r=np.random.default_rng(p[0][0]);pk=[]
        for i,a in enumerate(p):
            b=p[(i+1)%4]
            for t in np.arange(0,1,.2):pk.append((a[0]+(b[0]-a[0])*t+r.normal(0,1.1),a[1]+(b[1]-a[1])*t+r.normal(0,1.1)))
        x.move_to(*pk[0]);[x.line_to(*k) for k in pk[1:]];x.close_path();x.fill();m=np.ndarray((384,384),np.uint8,s.get_data(),strides=(s.get_stride(),1)).astype(np.float32)/255
        yy,xx=np.mgrid[0:384,0:384];web=1+.10*np.sin(xx*2.1)*np.sin(yy*2.1)+.05*np.sin(xx*.9+yy*.3);li=np.clip(cv2.GaussianBlur(l,(0,0),3)*1.35+.22,.25,1.15);tuch=np.float32(c)*(li*web)[...,None]
        sch=cv2.GaussianBlur(np.roll(m,(2,2),(0,1)),(0,0),2)*(1-m)*.55;o=o*(1-sch[...,None]);o=o*(1-m[...,None])+tuch*m[...,None]
        s=cairo.ImageSurface(cairo.FORMAT_A8,384,384);x=cairo.Context(s);x.set_line_width(1.5);mx,my=np.mean(p,0) # stitches over the edge
        for i in range(len(pk)):
            a=np.float32(pk[i]);z=np.float32([mx,my])-a;z/=np.hypot(*z);x.move_to(*(a-z*2.6));x.line_to(*(a+z*3.4));x.stroke()
        n=np.ndarray((384,384),np.uint8,s.get_data(),strides=(s.get_stride(),1)).astype(np.float32)[...,None]/255;o=o*(1-np.roll(n,1,0)*.5);o=o*(1-n)+np.float32([214,192,150])*(li[...,None]*.8+.1)*n
    sp(o,'flickenwams')
def klein():
    # the small one: the same maker, plain canvas, without lantern glow and stones underneath
    q=lade('rucksack');a=umriss('rucksack')*255;l=q.max(-1)/255;h=cv2.cvtColor(q/255,cv2.COLOR_RGB2HSV);leder=st((h[...,1]-.32)/.15)*(np.maximum(st((22-h[...,0])/6),st((h[...,0]-335)/6)));o=q*(1-leder[...,None])+rampe(l,R((8,8,5),(66,62,40),(124,116,76),(184,174,122),(240,232,196)))*leder[...,None]
    G=384;f=.66;M=np.float32([[f,0,G/2-G/2*f],[0,f,G*.56-G/2*f]]);v=cv2.warpAffine(cv2.GaussianBlur(np.dstack([o*a[...,None]/255,a]),(0,0),.5),M,(G,G),flags=cv2.INTER_AREA);yy,xx=np.mgrid[0:G,0:G]/G;b=np.float32([17,16,18])*(1.25-np.hypot(xx-.5,yy-.45))[...,None]+np.exp(-((xx-.5)/.34)**2-((yy-.86)/.07)**2)[...,None]*np.float32([50,29,13]);b*=(1-.8*np.exp(-((xx-.5)/.27)**2-((yy-.875)/.022)**2))[...,None];sp(v[...,:3]+b*(1-v[...,3:]/255),'rucksack_klein')
def novize():
    q=lade('robe_n');h=cv2.cvtColor(q/255,cv2.COLOR_RGB2HSV);l=q.max(-1)/255;m=st((l-.16)/.12)*(1-st((h[...,0]-160)/20)*st((230-h[...,0])/20)*st((h[...,1]-.45)/.2));o=q*(1-m[...,None])+rampe(l,R((8,8,12),(46,54,74),(92,106,134),(156,170,194),(236,242,252)))*m[...,None];sp(o*.92+q*.08,'novizengewand')
if __name__=='__main__':
    for n,(b,r,s) in K.items():kleid('kampfmagier','kampfmagier_'+n,b,r,s,(1.05,1,.98))
    for n,(b,r,s) in E.items():kleid('erzmagier','erzmagier_'+n,b,r,s,(1.05,1,.98))
    flicken();novize();klein()
