from neu import *
G,L,F=lade('w3_r_g2_02_gothic_schwarz'),lade('w3_r_g2_01_lavendel'),lade('w3_f_g2_03_nachtblau')
def farbig(q,t=.80):
    p=q[...,:3].astype(np.float32);return np.clip((p[...,2]-t*p[...,0])/14,0,1)*(q[...,3]/255.)
sk=farbig(L)*kasten((295,560,735,765));sk=loecher(sk,(300,600,725,745),13);n,l,s,_=cv2.connectedComponentsWithStats(np.uint8(sk>.3));sk=sk*cv2.dilate(np.uint8(np.isin(l,1+np.nonzero(s[1:,4]>150)[0])),np.ones((3,3)))
# the flower on the right goes: pleats from beside it
c=L.copy();m=np.zeros(sk.shape,np.uint8);cv2.circle(m,(618,592),31,1,-1);cv2.fillPoly(m,[np.array([[612,600],[640,600],[648,722],[622,722],[620,700]])],1);c=misch(L,np.roll(np.roll(L,58,1),-7,0),weich(m,1.5));tail=(cv2.dilate(np.uint8((farbig(c)>.15)&kasten((622,723,662,756))),np.ones((7,7)))>0);c=fuell(c,tail|(kasten((620,722,666,752))&(farbig(L)<.1)&(YS>722+4)),5);sk=np.where(m>0,farbig(c),sk).astype(np.float32)
# her torso from the lace set, hips and skirt from the lavender set
T=zwischen([(500,405),(560,370),(620,337),(740,320),(840,320),(880,230)],[(500,620),(560,645),(620,682),(740,700),(840,700),(880,800)]);w=np.maximum(rampe(500,540)*T,sk);B=misch(G,c,w)
# colours of the front view
lab=cv2.cvtColor(np.float32(B[...,:3])/255,cv2.COLOR_RGB2LAB);k=rand(sk*np.where(YS>718,kasten((395,560,632,770)),1));d=lab[...,0]
A2=np.where(d<42,16,30)+0*d;t=np.clip((d-30)/25,0,1);ziel=np.dstack([d*(.80+.04*t),(14+18*t),(-20-24*t)]);kr=np.dstack([ziel[...,0],.35*lab[...,1]+.65*ziel[...,1],.35*lab[...,2]+.65*ziel[...,2]])
ks=(neutral(G,150,40,70)*kasten((385,150,640,470))*(1-(hsv(G)[...,2]>150)));ks=rand(ks)*.9*(1-w)
o=lab*(1-k[...,None])+kr*k[...,None];sp=np.dstack([o[...,0]*1.12+2,o[...,1]*.4+7,o[...,2]*.3-13]);o=o*(1-ks[...,None])+sp*ks[...,None]
B[...,:3]=np.uint8(np.clip(cv2.cvtColor(np.float32(o),cv2.COLOR_LAB2RGB)*255,0,255))
# the bow of the front view, mirrored
Q=np.ascontiguousarray(F[:,::-1]);D=lambda x,y:(290+(x-640)*.703,130+y*.703)
pol=np.array([D(*q) for q in ((740,688),(765,692),(800,706),(822,704),(870,688),(884,694),(885,752),(866,754),(836,752),(850,890),(806,904),(803,800),(800,790),(768,904),(730,890),(778,750),(744,744))]).astype(np.int32)
g=np.full(sk.shape,2,np.uint8);z=np.zeros_like(g);cv2.fillPoly(z,[pol],1);kern=cv2.erode(z,np.ones((13,13)));aus=cv2.dilate(z,np.ones((9,9)));sat=hsv(Q)[...,1];g[:]=0;g[aus>0]=2;g[z>0]=3;g[(kern>0)&(sat>165)]=1
cv2.grabCut(Q[...,:3].copy(),g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);b=np.uint8((g==1)|(g==3));b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((3,3)));n,l,st,_=cv2.connectedComponentsWithStats(b);b=np.uint8(l==1+np.argmax(st[1:,4]))
V=np.float32([[1,0,-4],[0,1,-42]]);b=cv2.warpAffine(weich(b,.8),V,(1024,1536));q=cv2.warpAffine(Q,V,(1024,1536));sch=1-.45*cv2.GaussianBlur(cv2.warpAffine(b,np.float32([[1,0,3],[0,1,5]]),(1024,1536)),(0,0),4);B[...,:3]=np.uint8(B[...,:3]*sch[...,None]);B=leg(B,q,b)
Image.fromarray(B).save('aus/w3_r_g2_03_nachtblau.png');zeig([B,F],'n1.jpg',(290,130,740,830),900)
