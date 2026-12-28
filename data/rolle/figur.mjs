// The painted hero moves (decision 164). Every figure of the game stands in the same pose on a 2:3 sheet, so one skeleton fits every armour:
// the sheet is laid over a fine net, the net follows the bones, and each pose is painted once into a small sheet of frames.
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,weich=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const BLATT=[256,384];
// joints in sheet units, for the left half of the picture; the right half is mirrored at x 125
const K={kopf:[125,2],hals:[125,52],becken:[125,172],schulter:[94,66],ellbogen:[80,122],hand:[64,200],huefte:[108,178],knie:[101,262],fuss:[97,372]},S=p=>[250-p[0],p[1]];
// name, parent, from, to, thickness (for the weights), layer (painted from back to front)
const KNOCHEN=[['rumpf',null,K.becken,K.hals,30,1],['kopf','rumpf',K.hals,K.kopf,22,3],['oarmL','rumpf',K.schulter,K.ellbogen,11,2],['uarmL','oarmL',K.ellbogen,K.hand,10,2],['oarmR','rumpf',S(K.schulter),S(K.ellbogen),11,2],['uarmR','oarmR',S(K.ellbogen),S(K.hand),10,2],
 ['oberL',null,K.huefte,K.knie,17,4],['unterL','oberL',K.knie,K.fuss,14,5],['oberR',null,S(K.huefte),S(K.knie),17,4],['unterR','oberR',S(K.knie),S(K.fuss),14,5]].map(([n,e,a,b,d,z])=>({n,e,a,b,d,z,w:Math.atan2(b[1]-a[1],b[0]-a[0]),l:Math.hypot(b[0]-a[0],b[1]-a[1])}));
const NR=Object.fromEntries(KNOCHEN.map((k,i)=>[k.n,i]));
function abstand(p,k){const dx=k.b[0]-k.a[0],dy=k.b[1]-k.a[1],t=Math.max(0,Math.min(1,((p[0]-k.a[0])*dx+(p[1]-k.a[1])*dy)/(k.l*k.l)));return Math.hypot(p[0]-k.a[0]-dx*t,p[1]-k.a[1]-dy*t)/k.d}
/* A pose: turn and stretch of every bone, all relative to standing, and the way of the pelvis. Angles in radians, plus is clockwise. */
const RUHE=()=>({x:0,hoch:0,dreh:0,b:KNOCHEN.map(()=>[0,1])});
function setze(p,o){for(const k in o)if(k in NR)p.b[NR[k]]=o[k];else p[k]=o[k];return p}
const POSEN={
 // a natural stand: legs nearly straight and a hip's width apart, knees soft (shortened, not spread), arms a little away from the body
 bereit:()=>setze(RUHE(),{oberL:[.06,.94],unterL:[-.05,.96],oberR:[-.06,.94],unterR:[.05,.96],rumpf:[0,.98],oarmL:[.24,1],uarmL:[-.46,.94],oarmR:[-.24,1],uarmR:[.46,.94],kopf:[0,.98]}),
 // the push: weight on the far leg, the near leg and the arm already reach to the side (for a roll to the right of the picture)
 stoss:()=>setze(RUHE(),{x:14,rumpf:[.6,.88],kopf:[.2,.92],oberL:[.52,.97],unterL:[.02,1],oberR:[-.62,.74],unterR:[.66,.86],oarmL:[.9,1],uarmL:[-.8,.9],oarmR:[-1.1,1],uarmR:[-.25,1]}),
 // curled up: the knees are drawn to the chest, seen from the front they lie over the body, the arms hold the shins
 kugel:()=>setze(RUHE(),{rumpf:[.06,.8],kopf:[.3,.86],oberL:[2.55,.62],unterL:[-2.5,.6],oberR:[-2.55,.62],unterR:[2.5,.6],oarmL:[.45,.86],uarmL:[-1.55,.8],oarmR:[-.45,.86],uarmR:[1.55,.8]}),
 // back on the feet, deep in the knees, one hand near the ground
 landung:()=>setze(RUHE(),{rumpf:[-.16,.86],kopf:[.1,.95],oberL:[.34,.46],unterL:[-.36,.70],oberR:[-.26,.50],unterR:[.24,.74],oarmL:[.75,1],uarmL:[-.2,1],oarmR:[-.6,1],uarmR:[1.1,.88]}),
 getroffen:()=>setze(RUHE(),{x:-8,rumpf:[-.24,.95],kopf:[-.3,.95],oberL:[.16,.93],unterL:[-.10,.97],oberR:[-.08,.94],unterR:[.14,.95],oarmL:[1.0,1],uarmL:[-1.0,.9],oarmR:[-.85,1],uarmR:[.8,.9]})};
/* Walking towards the viewer: one leg is drawn up after the other. For the beam the arms are spread, for the gust everything goes low (decision 182). */
const bein=(p,l)=>setze(p,l?{oberL:[.12,.80],unterL:[-.12,.84]}:{oberR:[-.12,.80],unterR:[.12,.84]}),breit=p=>setze(p,{oarmL:[1.18,1],uarmL:[.12,1],oarmR:[-1.18,1],uarmR:[-.12,1]});
const tiefer=()=>breit(setze(RUHE(),{rumpf:[0,.88],oberL:[.56,.62],unterL:[-.62,.72],oberR:[-.56,.62],unterR:[.62,.72]}));
/* Hanging from an edge or a rope with both hands, and braking a rope with the hands at the hip (decision 185). */
const haengend=s=>setze(RUHE(),{rumpf:[.05*s,.97],kopf:[-.10*s,.93],oarmL:[2.62,.80],uarmL:[.28,.80],oarmR:[-2.62,.80],uarmR:[-.28,.80],oberL:[.10+.09*s,.90],unterL:[-.08+.10*s,.88],oberR:[-.10+.09*s,.86],unterR:[.12+.10*s,.88]});
const bremsend=s=>setze(RUHE(),{rumpf:[.16+.03*s,.93],kopf:[-.10,.97],oarmL:[.30,.95],uarmL:[-1.32,.86],oarmR:[-.12,.95],uarmR:[.62,.90],oberL:[.42,.80],unterL:[-.40,.88],oberR:[-.34,.88],unterR:[.20,.92]});
const zwischen=(a,b,t)=>({x:mix(a.x,b.x,t),hoch:mix(a.hoch,b.hoch,t),dreh:mix(a.dreh,b.dreh,t),b:a.b.map((q,i)=>[mix(q[0],b.b[i][0],t),mix(q[1],b.b[i][1],t)])});
function folge(schritte,t){let i=0;while(i<schritte.length-2&&t>schritte[i+1][0])i++;const [a,p]=schritte[i],[b,q]=schritte[i+1];return zwischen(p,q,weich((t-a)/(b-a)))}
const P=n=>POSEN[n](),mitDreh=(p,d,hoch=0)=>({...p,dreh:d,hoch});
const ROLLE=[[0,P('bereit')],[.16,P('stoss')],[.32,mitDreh(P('kugel'),1.35,16)],[.55,mitDreh(P('kugel'),3.6,4)],[.76,mitDreh(P('kugel'),5.75)],[.88,mitDreh(P('landung'),TAU)],[1,mitDreh(P('bereit'),TAU)]];
const TREFFER=[[0,P('bereit')],[.25,P('getroffen')],[1,P('bereit')]];
const GANG=f=>[[0,f(bein(P('bereit'),true))],[.25,f(P('bereit'))],[.5,f(bein(P('bereit'),false))],[.75,f(P('bereit'))],[1,f(bein(P('bereit'),true))]],TIEF=[[0,tiefer()],[1,setze(tiefer(),{rumpf:[0,.9],oarmL:[1.32,1],oarmR:[-1.32,1]})]];
const ATEM=[[0,P('bereit')],[.5,setze(P('bereit'),{rumpf:[0,.985],oberL:[.065,.925],oberR:[-.065,.925]})],[1,P('bereit')]];
/* number of frames and the way through the poses */
export const ABLAUF={bereit:{n:6,f:t=>folge(ATEM,t)},rolle:{n:16,f:t=>folge(ROLLE,t)},treffer:{n:5,f:t=>folge(TREFFER,t)},gang:{n:8,f:t=>folge(GANG(p=>p),t)},balance:{n:8,f:t=>folge(GANG(breit),t)},tief:{n:3,f:t=>folge(TIEF,t)},haengt:{n:6,f:t=>haengend(Math.sin(t*TAU))},haelt:{n:4,f:t=>bremsend(Math.sin(t*TAU))}};
/* where every bone is in a pose: [cos*sx, ..] as an affine matrix from the sheet to the picture */
function stelle(p){
 const c=[125+p.x,K.becken[1]],aus=[];
 KNOCHEN.forEach((k,i)=>{const e=k.e?aus[NR[k.e]]:null,[dw,s]=p.b[i],w=k.w+dw+(e?e.w-KNOCHEN[NR[k.e]].w:0);
  // bones without a parent hang on the pelvis; hips and shoulders keep their place on it
  const a=e?anwenden(e.m,k.a):[c[0]+k.a[0]-125,c[1]+k.a[1]-K.becken[1]];
  const cw=Math.cos(k.w),sw=Math.sin(k.w),cn=Math.cos(w),sn=Math.sin(w),q=mix(1,s,.35); // along the bone stretched, across it only a little
  const m=[cn*s*cw+sn*q*sw,sn*s*cw-cn*q*sw,cn*s*sw-sn*q*cw,sn*s*sw+cn*q*cw,0,0];m[4]=a[0]-m[0]*k.a[0]-m[2]*k.a[1];m[5]=a[1]-m[1]*k.a[0]-m[3]*k.a[1];aus.push({m,w})});
 if(p.dreh){const o=[c[0],c[1]-46],co=Math.cos(p.dreh),si=Math.sin(p.dreh);for(const b of aus){const m=b.m,e=m[4]-o[0],f=m[5]-o[1];b.m=[co*m[0]-si*m[1],si*m[0]+co*m[1],co*m[2]-si*m[3],si*m[2]+co*m[3],o[0]+co*e-si*f,o[1]+si*e+co*f]}}
 return aus.map(b=>b.m)}
const anwenden=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
const NX=24,NY=36;
// inner edge of the hanging arm, left half of the sheet
const grenze=y=>y<122?mix(99,94,(y-80)/42):y<150?mix(94,80,(y-122)/28):mix(80,76,Math.min(1,(y-150)/50));
/* Two layers, so that nothing is stretched between them: the hanging arms, and everything else. Around the shoulder both overlap. */
const ARM_OBEN=78,ARM_UNTEN=212;
function lagen(bild,d,hoehe){
 const f=Math.min(4,Math.max(1,hoehe/RAHMEN[1]*1.35)),b=Math.round(BLATT[0]*f),h=Math.round(BLATT[1]*f),neu=()=>{const cv=d.createElement('canvas');cv.width=b;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.scale(f,f);return[cv,c]};
 const pfad=(c,oben)=>{c.beginPath();for(const s of[1,-1]){const x=v=>s>0?v:250-v;c.moveTo(x(-20),oben);for(let y=oben;y<=ARM_UNTEN;y+=3)c.lineTo(x(grenze(y)),y);c.lineTo(x(-20),ARM_UNTEN);c.closePath()}};
 const [arm,a]=neu(),[leib,l]=neu();a.save();pfad(a,ARM_OBEN-10);a.clip();a.drawImage(bild,0,0,...BLATT);a.restore();l.drawImage(bild,0,0,...BLATT);l.globalCompositeOperation='destination-out';pfad(l,ARM_OBEN+8);l.fill();return[{cv:leib,arm:false},{cv:arm,arm:true}]}
function netz(bild,d,hoehe){
 const ecken=[],felder=[];
 for(const L of lagen(bild,d,hoehe)){
  const cv=d.createElement('canvas');cv.width=BLATT[0];cv.height=BLATT[1];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(L.cv,0,0,...BLATT);let px=null;try{px=c.getImageData(0,0,...BLATT).data}catch(e){}
  const basis=ecken.length;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const p=[i/NX*BLATT[0],j/NY*BLATT[1]],w=KNOCHEN.map(k=>{const arm=/arm/.test(k.n);let a=abstand(p,k);
    // left limbs belong to the left half, right limbs to the right one; the head ends at the collar
    if(/L$/.test(k.n)&&p[0]>129||/R$/.test(k.n)&&p[0]<121)a+=2.2;if(k.n==='kopf'&&p[1]>58)a+=2;if(/^ober/.test(k.n)&&p[1]<170)a+=(170-p[1])/12;
    if(L.arm){if(!arm)a+=Math.max(0,p[1]-70)/9}else if(arm)a+=Math.max(0,p[1]-84)/6;return 1/(Math.pow(a,4)+.02)}),s=w.reduce((x,y)=>x+y,0);ecken.push({p,w:w.map(x=>x/s)})}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){if(px){let voll=false;for(let y=Math.floor(j/NY*BLATT[1]);!voll&&y<(j+1)/NY*BLATT[1];y+=2)for(let x=Math.floor(i/NX*BLATT[0]);x<(i+1)/NX*BLATT[0];x+=2)if(px[(y*BLATT[0]+x)*4+3]>12){voll=true;break}if(!voll)continue}
   const a=basis+j*(NX+1)+i,q=[a,a+1,a+NX+1,a+NX+2],z=KNOCHEN.map((k,n)=>q.reduce((s,e)=>s+ecken[e].w[n],0)),h=z.indexOf(Math.max(...z));felder.push({t:[[q[0],q[1],q[2]],[q[3],q[2],q[1]]],z:KNOCHEN[h].z+(L.arm?.5:0),j,cv:L.cv})}}
 felder.sort((a,b)=>a.z-b.z||a.j-b.j);return{ecken,felder,benutzt:[...new Set(felder.flatMap(f=>f.t.flat()))]}}
function dreieck(c,bild,q,z,fx,fy){
 const [[x0,y0],[x1,y1],[x2,y2]]=q,[[u0,v0],[u1,v1],[u2,v2]]=z,D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!D)return;
 const a=((u1-u0)*(y2-y0)-(u2-u0)*(y1-y0))/D,b=((v1-v0)*(y2-y0)-(v2-v0)*(y1-y0))/D,cc=((u2-u0)*(x1-x0)-(u1-u0)*(x2-x0))/D,dd=((v2-v0)*(x1-x0)-(v1-v0)*(x2-x0))/D,mx=(u0+u1+u2)/3,my=(v0+v1+v2)/3,r=([x,y])=>{const l=Math.hypot(x-mx,y-my)||1;return[x+(x-mx)/l*.9,y+(y-my)/l*.9]};
 c.save();c.beginPath();c.moveTo(...r(z[0]));c.lineTo(...r(z[1]));c.lineTo(...r(z[2]));c.closePath();c.clip();c.transform(a,b,cc,dd,u0-a*x0-cc*y0,v0-b*x0-dd*y0);c.drawImage(bild,0,0,BLATT[0],BLATT[1]);c.restore()}
/* Rand: room around the sheet, because arms and the roll leave it. The feet stand at FUSS of the frame's height, the middle at one half. */
export const RAHMEN=[380,430],FUSS=410/430;const OX=RAHMEN[0]/2-125,OY=410-376;
/* paints the frames; hoehe = height of a frame in real pixels. Works in slices, so the page stays alive. */
export async function male(bild,{hoehe=300,was=['bereit','rolle','treffer'],d=document}={}){
 const n=netz(bild,d,hoehe),f=hoehe/RAHMEN[1],b=Math.ceil(RAHMEN[0]*f),aus={hoehe,breite:b},atem=()=>new Promise(r=>setTimeout(r,0));let t=performance.now();
 for(const w of was){const A=ABLAUF[w],cv=d.createElement('canvas');cv.width=b*A.n;cv.height=hoehe;const c=cv.getContext('2d');c.imageSmoothingQuality='high';
  for(let i=0;i<A.n;i++){const ms=stelle(A.f(A.n>1?i/(w==='bereit'?A.n:A.n-1):0)),z=n.ecken.map(e=>{let x=0,y=0;for(let k=0;k<ms.length;k++){const g=e.w[k];if(g<.004)continue;const q=anwenden(ms[k],e.p);x+=q[0]*g;y+=q[1]*g}return[x+OX,y+OY]});
   // the lowest used corner stands on the ground, so no pose floats or sinks
   const p=A.f(A.n>1?i/(w==='bereit'?A.n:A.n-1):0),tief=n.benutzt.reduce((m,e)=>Math.max(m,z[e][1]),0),hub=OY+376-p.hoch-tief;for(const q of z)q[1]+=hub;
   c.save();c.beginPath();c.rect(i*b,0,b,hoehe);c.clip();c.translate(i*b,0);c.scale(f,f);for(const g of n.felder)for(const q of g.t)dreieck(c,g.cv,q.map(e=>n.ecken[e].p),q.map(e=>z[e]));c.restore();if(performance.now()-t>14){await atem();t=performance.now()}}
  aus[w]={cv,n:A.n}}
 return aus}
/* t from 0 to 1; richtung -1 turns the movement to the left of the picture by mirroring it */
export function zeige(c,F,was,t,x,fuss,hoehe,{richtung=1,alpha=1}={}){const q=F?.[was];if(!q)return;const i=was==='bereit'?Math.floor(((t%1)+1)%1*q.n):Math.max(0,Math.min(q.n-1,Math.round(t*(q.n-1)))),h=hoehe,w=h*RAHMEN[0]/RAHMEN[1];c.save();c.globalAlpha*=alpha;c.translate(x,fuss-h*FUSS);if(richtung<0)c.scale(-1,1);c.drawImage(q.cv,i*F.breite,0,F.breite,F.hoehe,-w/2,0,w,h);c.restore()}
