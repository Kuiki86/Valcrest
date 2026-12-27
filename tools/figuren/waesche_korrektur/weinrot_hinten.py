from neu import *
R3,R2,W2=lade('w3_r_basis_riemen'),lade('w2_r_basis_riemen'),frei(lade('w2_r_g2_05_weinrot'));K3,K2=lade('w3_r_g4_07_schwarzer_katzen_cutout'),lade('w2_r_g4_07_schwarzer_katzen_cutout')
U=hol(W2,abbild(K2,K3,(330,540,700,860)));O=hol(W2,abbild(R2,R3,(400,250,630,460)))
xs=np.arange(1024)[None];ys=np.arange(1536)[:,None]
def stoffmaske(q):
    r=q[...,:3].astype(np.float32);return np.maximum(neutral(q),np.clip((r[...,0]-3*r[...,1])/35,0,1)*(r[...,0]<225)*(q[...,3]/255.))
T=zwischen([(500,405),(560,370),(620,337),(740,320)],[(500,620),(560,645),(620,682),(740,700)]);B=misch(R3,K3,rampe(500,540)*(1-rampe(748,800))*T) # hips and bows from her cat set, legs and back from the harness set
g=weich(kasten((388,585,640,752)),2);a=rand(stoffmaske(U)*g);S=schatten(U,(a<.05)&(U[...,3]>250),6)
nk=neutral(B)*kasten((402,594,626,724));B=fuell(B,cv2.dilate(np.uint8((nk>.3)&(a<2)),np.ones((11,11)))>0);B=leg(B,U,a,1-(1-S)*weich(kasten((405,600,625,720)),6))
d=(neutral(R3)>.3)
strap=(xs<436+(ys-250)*.152)&(ys<395);ring=np.zeros(d.shape,np.uint8);cv2.polylines(ring,[np.array([[424,232],[508,322],[530,306]])],False,1,27);cv2.circle(ring,(512,324),18,1,-1);ring=(ring>0);haar=(hsv(R3)[...,2]>208)&(xs>524);ring&=~haar
F=fuell(B,ring|(strap&d&(ys>236)&(xs>415)));ring&=~strap;w=(weich(ring,.7)*~strap)[...,None];B[...,:3]=np.uint8(np.where(strap[...,None],B[...,:3],F[...,:3]*w+B[...,:3]*(1-w)))
Z=O.copy();sp=np.roll(O[:,::-1],1,1);Z[:,526:]=sp[:,526:];z=weich(kasten((411,394,616,422)),.8);ab=(rand(stoffmaske(Z)*z)*(R3[...,3]/255.)).astype(np.float32);B=fuell(B,(cv2.dilate(np.uint8(d&(z>.3)&(ab<.5)),np.ones((3,3)))>0)&(z>.3));B=leg(B,Z,ab)
Image.fromarray(B).save('aus/w3_r_g2_05_weinrot.png');zeig([B,lade('w3_f_g2_05_weinrot')],'w1.jpg',(290,220,740,840),900)
