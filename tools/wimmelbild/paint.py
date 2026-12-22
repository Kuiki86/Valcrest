# Painter for the Oculus motifs: smooth silhouettes filled with thousands of short
# brush strokes that follow the coat, shaded from the upper left like the tree art.
import cairocffi as c,math,random,numpy as np
from PIL import Image,ImageFilter
Z=2;N=400
def spline(ctx,p,closed=True):
    n=len(p);ctx.move_to(*p[0]);rng=range(n if closed else n-1)
    for i in rng:
        a=p[(i-1)%n] if closed or i>0 else p[i];b=p[i];d=p[(i+1)%n];e=p[(i+2)%n] if closed or i+2<n else d
        ctx.curve_to(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,*d)
    if closed:ctx.close_path()
def poly(ctx,p):
    ctx.move_to(*p[0]);[ctx.line_to(*q) for q in p[1:]];ctx.close_path()
def col(h):return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
class P:
    def __init__(s,seed=1):
        s.sf=c.ImageSurface(c.FORMAT_ARGB32,N*Z,N*Z);s.x=c.Context(s.sf);s.x.scale(Z,Z);s.x.set_line_cap(1);s.x.set_line_join(1);s.r=random.Random(seed);s.seam=.13
    def mask(s,p,smooth=True):
        m=c.ImageSurface(c.FORMAT_A8,N,N);k=c.Context(m);(spline if smooth else poly)(k,p);k.fill();st=m.get_stride()
        return np.frombuffer(bytes(m.get_data()),np.uint8).reshape(N,st)[:,:N]
    # region: outline p, base colour, light and dark; dirn(x,y) gives the coat angle
    def fur(s,p,base,light,dark,ang=0,ln=9,n=None,w=1.3,shade=1,smooth=True,var=.35,edge=True,belly=0):
        x=s.x;b,l,d=map(col,(base,light,dark));m=s.mask(p,smooth);ys,xs=np.nonzero(m>120)
        if len(xs)==0:return
        x0,x1,y0,y1=map(int,(xs.min(),xs.max(),ys.min(),ys.max()))
        dist=np.array(Image.fromarray(((m>120)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(float(max(3,(y1-y0)*.13)))),float)/255
        gy,gx=np.gradient(dist)
        x.save();(spline if smooth else poly)(x,p);x.set_source_rgb(*mix(b,d,.35));x.fill()
        n=n or int(len(xs)/ (ln*.32))
        order=s.r.choices(range(len(xs)),k=n)
        for i in order:
            px,py=int(xs[i]),int(ys[i]);a=ang(px,py) if callable(ang) else ang
            a+=s.r.gauss(0,.22);L=ln*s.r.uniform(.6,1.25)
            lit=(gx[py,px]+gy[py,px])*22*shade; lit+= .28*(1-2*(py-y0)/max(1,y1-y0))*shade; lit+=s.r.gauss(0,var*.45)
            cc=mix(b,l,min(1,lit)) if lit>0 else mix(b,d,min(1,-lit))
            x.set_source_rgba(*cc,.75);x.set_line_width(w*s.r.uniform(.6,1.4));x.move_to(px-math.cos(a)*L/2,py-math.sin(a)*L/2)
            x.curve_to(px-math.cos(a)*L/6,py-math.sin(a)*L/6-L*.06,px+math.cos(a)*L/6,py+math.sin(a)*L/6-L*.06,px+math.cos(a)*L/2,py+math.sin(a)*L/2);x.stroke()
        x.restore()
        if edge and s.seam:
            x.save();(spline if smooth else poly)(x,p);x.set_source_rgba(*mix(d,(0,0,0),.3),s.seam);x.set_line_width(1.6);x.stroke();x.restore()
    def line(s,p,co,w,a=1):
        s.x.set_source_rgba(*col(co),a);s.x.set_line_width(w);spline(s.x,p,False);s.x.stroke()
    def taper(s,p,co,w0,w1,light=None):
        # thick to thin line (antlers, stems, legs)
        pts=[]
        for i in range(len(p)-1):
            for k in range(12):t=k/12;pts.append((p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t))
        pts.append(p[-1]);m=len(pts)
        for dw,cc,o in((1.8,mix(col(co),(0,0,0),.6),0),(0,col(co),0))+(((-.55,col(light),1),) if light else ()):
            for i in range(m-1):
                w=w0+(w1-w0)*i/m;w=max(.5,w*(.35 if o else 1)+(0 if o else dw));s.x.set_source_rgb(*cc);s.x.set_line_width(w);off=-w0*.18 if o else 0
                s.x.move_to(pts[i][0]+off,pts[i][1]+off);s.x.line_to(pts[i+1][0]+off,pts[i+1][1]+off);s.x.stroke()
    def dot(s,x,y,r,co,a=1):s.x.set_source_rgba(*col(co),a);s.x.arc(x,y,r,0,7);s.x.fill()
    def eye(s,x,y,r=3.4,co='#1b1410',ring=None):
        if ring:s.dot(x,y,r*1.7,ring)
        s.dot(x,y,r,co);s.dot(x-r*.35,y-r*.4,r*.34,'#fff7e0')
    def leaf(s,x,y,a,L,W,base,light,dark,teeth=0,vein=True):
        k=s.x;k.save();k.translate(x,y);k.rotate(a);b,l,d=map(col,(base,light,dark));j=s.r.uniform(-.18,.18);b=mix(b,l if j>0 else d,abs(j)*2)
        def side(sg):
            pts=[(0,0)];n=max(6,teeth*2)
            for i in range(1,n):
                t=i/n;w=W*math.sin(math.pi*t**.75)*sg*(1 if not teeth or i%2 else .78);pts.append((L*t,w))
            pts.append((L,0));return pts
        up,dn=side(-1),side(1)
        for pts,cc in((up,mix(b,l,.45)),(dn,mix(b,d,.35))):
            poly(k,pts);k.set_source_rgb(*cc);k.fill()
        poly(k,up+dn[::-1]);k.set_source_rgba(*mix(d,(0,0,0),.4),.75);k.set_line_width(1);k.stroke()
        if vein:
            k.set_source_rgba(*mix(l,(1,1,.8),.2),.65);k.set_line_width(.9);k.move_to(0,0);k.line_to(L*.95,0);k.stroke()
            for i in range(1,5):
                t=i/5.2;w=W*math.sin(math.pi*t**.75)*.7
                for sg in(-1,1):k.set_line_width(.5);k.move_to(L*t*.9,0);k.line_to(L*(t+.1),w*sg);k.stroke()
        k.restore()
    def image(s):
        a=np.frombuffer(bytes(s.sf.get_data()),np.uint8).reshape(N*Z,N*Z,4).astype(float);al=a[...,3:4];rgb=np.where(al>0,a[...,2::-1]*255/np.maximum(al,1),0)
        im=Image.fromarray(np.concatenate([np.clip(rgb,0,255),al],2).astype('uint8'),'RGBA')
        # one dark contour around the whole figure instead of one per body part
        a=Image.fromarray(al[...,0].astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8));o=Image.new('RGBA',im.size,(26,18,12,0));o.putalpha(a.point(lambda v:int(v*.85)));o.alpha_composite(im);return o
