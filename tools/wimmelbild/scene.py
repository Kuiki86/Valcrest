import random,math,json,sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageEnhance,ImageOps
R='/tmp/zk/dev/assets/';W,H,CELL=1600,1067,10
def load(f):
    im=Image.open(f).convert('RGBA');return im.crop(im.getbbox())
from motifs import M
mot={k:(lambda im:im.crop(im.getbbox()))(f().image()) for k,f in M.items()}
S={'eiche':load(R+'kampfgelaende-wege/baum_eiche.webp'),'fichte':load(R+'kampfgelaende-wege/baum_fichte.webp'),'birke':load(R+'kampfgelaende-wege/baum_birke.webp'),'totholz':load(R+'kampfgelaende-wege/baum_totholz.webp'),
 'busch':load(R+'combat2/objects/bush.webp'),'fels':load(R+'combat2/objects/rock.webp'),'pilz':load(R+'combat2/objects/mushroom.webp'),'farn':mot.pop('farn'),'stumpf':mot.pop('stumpf'),'gras':mot.pop('gras')}
# base heights in px at the front edge
HT={'hirsch':330,'wolf':215,'wildschwein':205,'fuchs':150,'hase':140,'igel':95,'eule':150,'rabe':120,'brennnessel':170,'sauerampfer':150,'fingerhut':205,'tollkirsche':190,'schafgarbe':165,
 'eiche':620,'fichte':700,'birke':600,'totholz':520,'busch':185,'fels':165,'pilz':110,'farn':170,'stumpf':140,'gras':125}
ANIM=['hirsch','wolf','wildschwein','fuchs','hase','igel','eule','rabe'];PL=['brennnessel','sauerampfer','fingerhut','tollkirsche','schafgarbe']
STAGE=[dict(lo=.55,hi=.8,sc=.64,trees=20,extra=210),dict(lo=.42,hi=.66,sc=.58,trees=25,extra=290),dict(lo=.34,hi=.55,sc=.54,trees=28,extra=330)]
def ground(r,stage):
    n=np.random.default_rng(r.randrange(1<<30));y=np.linspace(0,1,H)[:,None,None];a=np.array([[74,98,58],[74,84,58],[66,82,72]][stage],float);b=np.array([[136,146,76],[116,112,62],[92,104,78]][stage],float)
    g=a+(b-a)*y**.8;g=np.repeat(g,W,1)
    for s,amp in((14,16),(40,14),(110,12)):
        z=Image.fromarray(n.integers(0,255,(H//s+2,W//s+2),dtype='uint8')).resize((W,H),Image.BICUBIC);g+=((np.asarray(z,float)/255-.5)*amp)[...,None]
    im=Image.fromarray(np.clip(g,0,255).astype('uint8')).convert('RGBA');d=ImageDraw.Draw(im,'RGBA')
    # a winding path, or still water in the third picture
    pts=[(W*(.5+.34*math.sin(t*2.3+r.random()*.2+stage)*(1-t*.25)),H*(.2+.85*t),30+150*t) for t in np.linspace(0,1,70)];L=Image.new('L',(W,H),0);q=ImageDraw.Draw(L)
    for x,yy,w in pts:q.ellipse((x-w,yy-w*.32,x+w,yy+w*.32),fill=255)
    L=L.filter(ImageFilter.GaussianBlur(9));c=[(166,146,100),(134,112,78),(58,82,88)][stage];im.paste(Image.new('RGBA',(W,H),c+(255,)),(0,0),L.point(lambda v:int(v*(.62 if stage<2 else .85))))
    for i in range(26000):
        yy=int(H*(.16+.84*r.random()**.8));x=r.randrange(W);h=3+11*yy/H*r.random();k=r.choice([(60,86,38),(120,142,66),(92,116,50),(150,150,84),(76,70,42)]);k=k if stage==0 else tuple(int(v*(.85 if stage==1 else .8)) for v in k)
        if L.getpixel((x,yy))>120:
            if stage==2:
                if r.random()<.05:d.line((x-12,yy,x+12,yy),fill=(150,178,176,60),width=1)
                continue
            if r.random()<.8:d.ellipse((x,yy,x+3,yy+2),fill=(112,94,64,60));continue
        d.line((x,yy,x+r.uniform(-3,3),yy-h),fill=k+(150,),width=1 if yy<H*.6 else 2)
    return im
def scene(stage,variant):
    P=STAGE[stage]
    for att in range(60):
        r=random.Random(1000*stage+100*variant+att*7919+5);im=ground(r,stage);ids=np.zeros((H,W),'uint8');full={};items=[]
        def add(name,x,y,sc=1,flip=None,mid=0,lift=0):items.append((y,name,x,sc,(r.random()<.5) if flip is None else flip,mid,lift))
        dep=lambda y:.38+.72*max(0,(y/H-.2)/.8)
        for i in range(17):add(r.choice(['fichte','fichte','eiche','birke']),(i+.5)/17*W+r.uniform(-40,40),H*r.uniform(.20,.27),r.uniform(.8,1.05))
        for i in range(64):add(r.choice(['busch','busch','farn','gras','farn']),r.uniform(0,W),H*r.uniform(.245,.30),r.uniform(.7,1.15))
        sp=[];cols=7;rows=2 if False else 3
        for j in range(rows):
            for i in range(cols):sp.append((W*((i+.5+(j%2-.5)*.4)/cols)+r.uniform(-45,45),H*(.40+.245*j)+r.uniform(-34,34)))
        r.shuffle(sp);names=ANIM+PL;r.shuffle(names);used=[]
        for n,(x,y) in zip(names,sp):
            x=min(W-150,max(150,x));m=names.index(n)+1;sc=P['sc'];used.append((x,y))
            if n=='eule':
                t=r.choice(['eiche','birke','totholz']);ty=max(y,H*.5);add(t,x,ty,.8,mid=-1);add(n,x+r.uniform(-25,25),ty+1,sc,mid=m,lift=HT[t]*.8*r.uniform(.48,.6)*dep(ty));full[m]=n;continue
            add(n,x,y,sc,mid=m);full[m]=n;h=HT[n]*sc
            cov=r.choice(['busch','gras','farn','fels','farn','gras'] if HT[n]>120 else ['gras','farn','gras']);want=1-r.uniform(P['lo']+.06,P['hi']);ch=h*(want*1.15+.12);side=r.choice([-1,1])
            add(cov,x+side*h*r.uniform(.12,.42)*dep(y),y+4,max(.3,ch/HT[cov]*1.25))
            if stage and r.random()<.6:add(r.choice(['gras','farn']),x-side*h*.4*dep(y),y+6,max(.3,ch/HT['farn']*.9))
        for t in range(P['trees']):
            e=r.choice([0,1]);x=r.choice([r.uniform(-20,W*.13),r.uniform(W*.87,W+20),r.uniform(0,W)]);mid_=W*.13<x<W*.87;y=H*(r.uniform(.28,.72) if mid_ else r.uniform(.3,1.05));add(r.choice(['fichte','eiche','birke','totholz']),x,y,r.uniform(.42,.6) if mid_ else r.uniform(.6,.85))
        for t in range(P['extra']):
            x,y=r.uniform(0,W),H*r.uniform(.3,1.04);k=r.choice(['gras','gras','gras','gras','gras','farn','farn','farn','farn','busch','busch','busch','pilz','pilz','fels','fels','stumpf']);add(k,x,y,r.uniform(.35,.72))
        items.sort(key=lambda i:i[0])
        def geo(it):
            y,n,x,sc,fl,mid,lift=it;q=S.get(n) or mot[n];h=max(60 if mid>0 else 8,int(HT[n]*sc*dep(y)));w=int(q.width*h/q.height);return q,w,h,int(x-w/2),int(y-h-lift)
        # Too deeply hidden: take away whatever covers most of it until enough shows.
        masks=[]
        for it in items:
            q,w,h,px,py=geo(it);z=q.getchannel('A').resize((max(1,w//4),max(1,h//4)));z=ImageOps.mirror(z) if it[4] else z;m=np.zeros((H//4+1,W//4+1),bool);al=np.asarray(z)>110;ox,oy=px//4,py//4
            X0,Y0,X1,Y1=max(0,ox),max(0,oy),min(m.shape[1],ox+al.shape[1]),min(m.shape[0],oy+al.shape[0])
            if X1>X0 and Y1>Y0:m[Y0:Y1,X0:X1]=al[Y0-oy:Y1-oy,X0-ox:X1-ox]
            masks.append((m,int(al.sum())))
        gone=set()
        for i,it in enumerate(items):
            if it[5]<1:continue
            m,n0=masks[i]
            while True:
                left=m.copy();cov=[]
                for k in range(i+1,len(items)):
                    if k in gone:continue
                    o=int((m&masks[k][0]).sum())
                    if o:cov.append((o,k));left&=~masks[k][0]
                if left.sum()/n0>=P['lo']+.02:break
                cov=[c for c in sorted(cov,reverse=True) if not items[c[1]][5]]
                if not cov:break
                gone.add(cov[0][1])
        items=[it for i,it in enumerate(items) if i not in gone];own={}
        for it in items:
            y,n,x,sc,fl,mid,lift=it;s,w,h,px,py=geo(it);q=s.resize((w,h),Image.LANCZOS);q=ImageOps.mirror(q) if fl else q
            if mid<1:
                a=np.asarray(q).astype(float);u=random.Random(int(x*7+y));a[...,:3]*=np.array([u.uniform(.9,1.06),u.uniform(.9,1.05),u.uniform(.84,1.05)])*u.uniform(.82,1.06);q=Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA')
            haze=max(0,1-(y/H-.2)/.55)*(.42 if stage<2 else .62)
            if haze>0:
                a=np.asarray(q).astype(float);a[...,:3]=a[...,:3]*(1-haze)+np.array([[128,150,128],[120,118,96],[128,146,146]][stage])*haze;q=Image.fromarray(a.astype('uint8'),'RGBA')
            if not lift:
                sh=Image.new('RGBA',(int(w*1.1)+20,int(h*.16)+20),(0,0,0,0));ImageDraw.Draw(sh).ellipse((10,10,sh.width-10,sh.height-10),fill=(18,24,12,120));sh=sh.filter(ImageFilter.GaussianBlur(5));im.alpha_composite(sh,(0,0)) if False else im.paste(sh,(px-int(w*.05)-10,int(y-sh.height*.55-(h*.12 if n in('eiche','fichte','birke','totholz') else 0))),sh)
            im.paste(q,(px,py),q);al=np.asarray(q)[...,3]>110
            X0,Y0,X1,Y1=max(0,px),max(0,py),min(W,px+w),min(H,py+h)
            if X1<=X0 or Y1<=Y0:continue
            sub=al[Y0-py:Y1-py,X0-px:X1-px];ids[Y0:Y1,X0:X1][sub]=max(0,mid)
            if mid>0:own[mid]=int(al.sum())
        vis={full[m]:float((ids==m).sum()/own.get(m,1)) for m in full}
        size={full[m]:int((ids==m).sum()) for m in full}
        bad=[n for n,v in vis.items() if v<P['lo'] or size[n]<520]
        if len(bad)==0:break
    else:raise SystemExit('no scene')
    a=np.asarray(im.convert('RGB')).astype(float);yy,xx=np.mgrid[0:H,0:W]
    if stage==0:
        ray=np.clip(np.sin((xx+yy*.7)/170)*.5+.5,0,1)**3*np.clip(1-yy/H*1.1,0,1);a=a*1.04+ray[...,None]*np.array([46,40,18])
    elif stage==1:a=a*np.array([1.05,.86,.72])*.92+np.array([22,6,10])*(1-yy/H)[...,None]
    else:
        n=np.random.default_rng(variant);f=np.asarray(Image.fromarray(n.integers(0,255,(7,9),dtype='uint8')).resize((W,H),Image.BICUBIC),float)/255;f=np.clip((f-.25)*.75,0,.42)[...,None];a=a*np.array([.86,.95,1.0])*.9;a=a*(1-f)+np.array([172,186,186])*f
    v=1-.34*(((xx-W/2)/(W/2))**2*.6+((yy-H/2)/(H/2))**2*.5)[...,None];a=a*v
    out=Image.fromarray(np.clip(a,0,255).astype('uint8'))
    # hit map: which motif is visible in each 10 px cell, run length encoded per row
    gw,gh=W//CELL,H//CELL;rows=[]
    for j in range(gh):
        row=''
        for i in range(gw):
            c=np.bincount(ids[j*CELL:(j+1)*CELL,i*CELL:(i+1)*CELL].ravel(),minlength=14);c[0]*=.5;k=int(c.argmax());row+=chr(96+k) if k else '.'
        rle='';p=0
        while p<gw:
            q=p
            while q<gw and row[q]==row[p]:q+=1
            rle+=row[p]+(str(q-p) if q-p>1 else '');p=q
        rows.append(rle)
    return out,{'stage':stage+1,'variant':variant,'motifs':[full[m] for m in sorted(full)],'visible':{k:round(x,2) for k,x in vis.items()},'rows':rows},att
if __name__=='__main__':
    todo=[(int(s),int(v)) for s,v in (a.split('.') for a in sys.argv[1:])] or [(s,v) for s in range(3) for v in range(3)]
    for s,v in todo:
        im,j,att=scene(s,v);im.save(f'/tmp/zk/art/szene_{s+1}{v+1}.png');json.dump(j,open(f'/tmp/zk/art/szene_{s+1}{v+1}.json','w'));print(s,v,'Versuche',att+1,j['visible'])
