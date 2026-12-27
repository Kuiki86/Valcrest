from neu import *
K3,K2,P2=lade('w3_f_g4_07_schwarzer_katzen_cutout'),lade('w2_f_g4_07_schwarzer_katzen_cutout'),lade('w2_f_g4_06_weisse_pfotenversion');M3,M2,P3=lade('w3_f_g4_04_marineblau_blumenborte'),lade('w2_f_g4_04_marineblau_blumenborte'),lade('w3_f_g4_06_weisse_pfotenversion')
P2,K2,M2=frei(P2),frei(K2),frei(M2)
# knots of the two pictures as the start: left (400,594)/(400,615), right (645,594)/(645,615), panel top and tip
D=np.float32([[402,595],[645,595],[520,632],[520,724]]);Q=np.float32([[397,615],[641,615],[520,645],[520,733]]);X=np.c_[D,np.ones(4)];M=np.linalg.lstsq(X,Q,rcond=None)[0].T;print(M.round(3).tolist())
U=hol(P2,abbild(K2,K3,(330,560,710,800),M));O=hol(P2,abbild(M2,M3,(390,230,650,500)))
def weiss(q):
    p=q[...,:3].astype(np.float32);v=p.max(2);s=(v-p.min(2))/np.maximum(v,1);return np.clip((.36-s)/.08,0,1)*np.clip((v-75)/30,0,1)*(q[...,3]/255.)

qm=aff(M3,K3,(330,250,700,1000));M=hol(M3,qm);O=hol(O,qm)
Y,X=np.mgrid[0:1536,0:1024].astype(np.float32);f=(1490-19)/(1505-14);P=hol(P3,((X-513)*f+513,(Y-14)*f+19))

T=zwischen([(500,405),(560,370),(620,337),(740,320)],[(500,620),(560,645),(620,682),(740,700)])
B=misch(M,K3,rampe(545,575)*T);TB=np.where(YS>765,zwischen([(700,320),(830,322),(900,250)],[(700,697),(830,700),(900,790)]),0).astype(np.float32);B=misch(B,P,rampe(768,799)*TB)
# old cloth: the blue top and its straps, the black bows
v=B[...,:3].max(2).astype(int);r=B[...,0].astype(int);bl=B[...,2].astype(int);streif=np.zeros(v.shape,np.uint8)
for l in ([[433,330],[469,246],[486,215]],[[614,330],[586,261],[566,225]]):cv2.polylines(streif,[np.array(l)],False,1,26)
tassen=np.zeros(v.shape,np.uint8);cv2.fillPoly(tassen,[np.array([[402,310],[430,300],[600,300],[634,312],[632,370],[622,440],[600,446],[560,448],[562,494],[468,494],[470,448],[425,440],[402,380]])],1)
oben=((bl>r-12)|(weiss(B)>.12)|(v<80))&(tassen>0)|((streif>0)&(bl>r+2)&(v<185)&(YS<335))
B=fuell(B,(cv2.dilate(np.uint8(oben),np.ones((13,13)))>0)|kasten((484,468,522,500),(594,426,616,442)),5)
R=hol(lade('w3_f_basis_riemen'),aff(lade('w3_f_basis_riemen'),K3,(330,250,700,1000)));R=fuell(R,(cv2.dilate(np.uint8((neutral(R)>.2)&kasten((335,560,720,752))),np.ones((9,9)))>0)|kasten((376,592,406,626)),5)
unten=cv2.dilate(np.uint8((neutral(K3)>.12)&kasten((345,580,705,745))),np.ones((15,15)))>0;B=misch(B,R,weich(cv2.dilate(np.uint8(unten),np.ones((3,3))),1.2)*(YS<760))
band=np.zeros(v.shape,np.uint8)
for l in ([[436,332],[484,240]],[[624,332],[576,238]]):cv2.polylines(band,[np.array(l)],False,1,17)
a=weiss(O)*weich(((band>0)&(YS<322))|(kasten((396,300,646,436))&(YS>312))|kasten((470,428,572,512)),.8)
for bx in ((396,312,512,430),(520,312,646,430)):
    m=np.uint8(a>.5)*np.uint8(kasten(bx));n,l,s,_=cv2.connectedComponentsWithStats(m);m=np.uint8(l==1+np.argmax(s[1:,4]));h=cv2.convexHull(cv2.findNonZero(m));o=np.zeros_like(m);cv2.fillConvexPoly(o,h,1);a=np.maximum(a,weich(o,.6))
n,l,s,_=cv2.connectedComponentsWithStats(np.uint8(a>.3));a=a*cv2.dilate(np.uint8(np.isin(l,1+np.nonzero(s[1:,4]>900)[0])),np.ones((3,3)))
b=loecher(weiss(U)*weich(kasten((345,575,705,745)),1),(440,620,600,745))
n,l,s,_=cv2.connectedComponentsWithStats(np.uint8(b>.3));b*=cv2.dilate(np.uint8(np.isin(l,1+np.nonzero(s[1:,4]>200)[0])),np.ones((3,3)));
def saum(q,m,klar=.9): # edge pixels take the colour of the cloth beside them, never of the old background
    vv=q[...,:3].max(2).astype(np.float32);k0=((weiss(q)>klar)&(m>klar)).astype(np.float32);hell=vv>.86*cv2.GaussianBlur(vv*k0,(0,0),3)/np.maximum(cv2.GaussianBlur(k0,(0,0),3),1e-3)
    k=((weiss(q)>klar)&(m>klar)&hell|(cv2.erode(np.uint8(m>klar),np.ones((7,7)))>0)).astype(np.float32);w=cv2.GaussianBlur(k,(0,0),1.6)[...,None];f=cv2.GaussianBlur(q[...,:3]*k[...,None],(0,0),1.6)/np.maximum(w,1e-3);o=q.copy();r=(k<.5)&(w[...,0]>.01);o[...,:3]=np.uint8(np.clip(np.where(r[...,None],f,q[...,:3]),0,255));o[...,3][r]=255;return o
U=saum(U,b)
a,b=rand(a),rand(b)
for Q,m in ((O,a),(U,b)):
    S=schatten(Q,(m<.03)&(Q[...,3]>250),6);S=1-(1-S)*weich(cv2.dilate(np.uint8(m>.5),np.ones((9,9))),3);B=leg(B,Q,m,S.astype(np.float32))
Image.fromarray(B).save('aus/w3_f_g4_06_weisse_pfotenversion.png');zeig([B,lade('w3_r_g4_06_weisse_pfotenversion')],'p1.jpg',(290,200,750,840),900);zeig([B],'p2.jpg',(230,0,800,1536),600)
