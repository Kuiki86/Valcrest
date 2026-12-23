/* ============ Sternsplitter: Kristalle im Sternenboden, aufsteigender Sternenstaub, einschlagende Sternschnuppen ============ */
// Der Boden mit dem durchscheinenden Himmel ist eine Textur (tools/sternboden.py). Hier: Splitter, die beim Wirken einschlagen und leuchten,
// Staub, Glitzern und je Feld ab und zu eine Sternschnuppe mit Lichtring. Alles folgt aus Zeit und Feld; gemerkt wird nur der Beginn.
const SternSplitter=(()=>{
 const TAU=Math.PI*2,rnd=(s,i)=>{const v=Math.sin(s*83.3+i*197.9)*43758.5453;return v-Math.floor(v)},seit=new Map(),licht=new Map();
 const glut=c=>{let s=licht.get(c);if(!s){s=document.createElement('canvas');s.width=s.height=48;const x=s.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.16,`rgba(${c},.9)`);g.addColorStop(.5,`rgba(${c},.24)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,48,48);licht.set(c,s)}return s};
 const GOLD='255,206,112',BLAU='132,178,255',LILA='196,150,255';
 const fleck=(x,c,X,Y,rx,ry,a,d=0)=>{if(a<=.004)return;x.globalAlpha=Math.min(1,a);if(!d){x.drawImage(glut(c),X-rx,Y-ry,rx*2,ry*2);return}x.save();x.translate(X,Y);x.rotate(d);x.drawImage(glut(c),-rx,-ry,rx*2,ry*2);x.restore()};
 const stern=(x,c,X,Y,r,a,d=0)=>{fleck(x,c,X,Y,r*.5,r*.5,a);fleck(x,c,X,Y,r,r*.11,a,d);fleck(x,c,X,Y,r*.11,r,a,d)};
 const vieleck=(x,P,c)=>{x.fillStyle=c;x.beginPath();P.forEach(([a,b])=>x.lineTo(a,b));x.closePath();x.fill()};
 /* Ein Splitter: schief gebrochene, durchscheinende Nadel mit Lichtgrat, am Fuß dunkler; das Innere pulsiert */
 const FARBE=[['#fff6da','#e9bd72','#8a5a2c','#2c1a24',GOLD],['#f0f7ff','#86aef0','#2f4aa8','#101743',BLAU],['#f8efff','#ab86ea','#54329e','#1d1044',LILA]];
 const splitter=(x,k,u,t,a)=>{const{X,Y,g,n,s}=k,F=FARBE[k.f],b=g*(.12+.05*rnd(s,10)),H=g*k.auf,p=.5+.5*Math.sin(t*1.9+s);if(H<=0)return;
  x.save();x.translate(X,Y);x.globalAlpha=.42*a;x.fillStyle='#05060f';x.beginPath();x.ellipse(b*.9,b*.1,b*2.1,b*.62,0,0,TAU);x.fill();x.globalCompositeOperation='lighter';fleck(x,F[4],0,0,b*4.2,b*1.9,(.34+.3*p)*a);x.globalCompositeOperation='source-over';x.globalAlpha=a;x.beginPath();x.rect(-g*3,-g*4,g*6,g*4+b*.3);x.clip();x.rotate(n);
  // schiefe Bruchspitze: Grat versetzt, linke und rechte Schulter verschieden hoch
  const o=-H,sp=(rnd(s,11)-.5)*b*1.1,ql=-H*(.52+.26*rnd(s,12)),qr=-H*(.5+.3*rnd(s,13)),m=(rnd(s,14)-.5)*b*.7,bl=b*(.8+.3*rnd(s,15)),br=b*(.8+.3*rnd(s,16)),qm=Math.max(ql,qr)+b*1.1,V=(c1,c2,y1=o)=>{const v=x.createLinearGradient(0,y1,0,b);v.addColorStop(0,c1);v.addColorStop(1,c2);return v};
  x.globalAlpha=a*.95;vieleck(x,[[sp,o-b*.35],[-bl*1.22,ql],[-bl*.8,b],[br*.8,b],[br*1.22,qr]],F[3]);x.globalAlpha=a*.86;vieleck(x,[[sp,o],[-bl,ql+b*.2],[-bl*.64,b],[m*.6,b],[m,qm]],V(F[1],F[2]));vieleck(x,[[sp,o],[br,qr],[br*.64,b],[m*.6,b],[m,qm]],V(F[2],F[3]));vieleck(x,[[sp,o],[-bl,ql+b*.2],[m,qm]],F[0]);
  x.strokeStyle=F[0];x.lineWidth=Math.max(.6,b*.13);x.globalAlpha=a*.9;x.beginPath();x.moveTo(sp,o);x.lineTo(m,qm);x.lineTo(m*.6,b*.3);x.stroke();x.globalAlpha=a*.5;x.beginPath();x.moveTo(sp,o);x.lineTo(br,qr);x.lineTo(br*.64,b*.4);x.stroke();
  x.globalAlpha=a*.4;x.strokeStyle='#fff';x.lineWidth=Math.max(.4,b*.07);x.beginPath();x.moveTo(-bl*.7,ql*.62);x.lineTo(m*.5,ql*.44);x.moveTo(m*.6,qr*.34);x.lineTo(br*.6,qr*.5);x.stroke();
x.globalCompositeOperation='lighter';fleck(x,F[4],0,-H*.3,b*1.5,H*.6,(.1+.34*p)*a);x.restore();
  x.globalCompositeOperation='lighter';const tx=X+Math.sin(n)*H,ty=Y-Math.cos(n)*H,f=Math.max(0,Math.sin(t*(.9+.5*rnd(s,9))+s*3))**14;if(!k.neben)stern(x,F[4],tx,ty,u*(.13+.3*f),(.2+.8*f)*a);x.globalCompositeOperation='source-over';x.globalAlpha=1};
 /* Sternschnuppe: fällt schräg ein, Blitz, Lichtring am Boden, Funken mit Schwerkraft, kurzes Nachglimmen */
 const schnuppe=(x,f,w,h,u,t,a)=>{const T=6.5+rnd(f.s,20)*6,q=t/T+rnd(f.s,21),z=Math.floor(q)%71,s=(q-Math.floor(q))*T;if(s>2.1)return;const S=f.s+z*4.7,X=f.x+(rnd(S,22)-.5)*w*.5,Y=f.y+(rnd(S,23)-.5)*h*.5,c=[GOLD,BLAU,GOLD][Math.floor(rnd(S,24)*3)],fall=.5,vx=u*(1.1+.7*rnd(S,25)),vy=u*3.4;x.globalCompositeOperation='lighter';
  if(s<fall){const p=s/fall,k=1-p*p*.9-.1*p,PX=X+vx*k,PY=Y-vy*k,d=Math.atan2(vy,-vx),L=u*(.55+.7*p);fleck(x,c,PX-Math.cos(d)*L*.8,PY-Math.sin(d)*L*.8,L,u*.05,.85*a*Math.min(1,p*4),d);fleck(x,c,PX-Math.cos(d)*L*.35,PY-Math.sin(d)*L*.35,L*.5,u*.085,.9*a*Math.min(1,p*4),d);stern(x,c,PX,PY,u*.26,a*Math.min(1,p*4),p*2);for(let i=0;i<6;i++){const j=rnd(S,i+30);fleck(x,c,PX-Math.cos(d)*L*(.4+1.4*j)+(rnd(S,i+36)-.5)*u*.12,PY-Math.sin(d)*L*(.4+1.4*j),u*.022,u*.022,a*(1-j)*Math.min(1,p*4))}}
  else{const p=(s-fall)/1.6,b=1-p,e=1-b**3;fleck(x,c,X,Y-u*.06,u*(.5+.35*e),u*(.36+.2*e),Math.max(0,1-p*3.4)*.55*a);stern(x,c,X,Y-u*.05,u*(.75+.3*e),Math.max(0,1-p*2.6)*a,.4);fleck(x,c,X,Y,u*.42,u*.17,b**2*.6*a);
   for(const[v,l]of[[0,1],[.12,.5]]){const r=p-v;if(r<=0)continue;x.globalAlpha=(1-r)**2.2*l*a;x.strokeStyle=`rgb(${c})`;x.lineWidth=Math.max(.8,u*.045*(1-r));x.beginPath();x.ellipse(X,Y,u*.95*(1-(1-r)**2.4),u*.46*(1-(1-r)**2.4),0,0,TAU);x.stroke()}
   for(let i=0;i<13;i++){const g=rnd(S,i+50)*TAU,v=u*(.35+.75*rnd(S,i+64)),hz=u*(.5+.9*rnd(S,i+78)),X1=X+Math.cos(g)*v*p*1.5,Y1=Y+Math.sin(g)*v*p*.75-hz*(2.3*p-2.9*p*p);if(p<.85)fleck(x,i%3?c:'255,240,214',X1,Y1,u*.032*(1-p*.5),u*.032*(1-p*.5),(1-p/.85)*a)}}
  x.globalCompositeOperation='source-over';x.globalAlpha=1};
 const malen=(x,E,w,h,u,t,ruhig)=>{const da=new Set();E.forEach((f,i)=>{const k=f.l+'|'+f.o;da.add(k);if(!seit.has(k)||seit.get(k)>t+1)seit.set(k,t+.07*(i%8))});for(const k of[...seit.keys()])if(!da.has(k))seit.delete(k);if(!E.length)return;const n=E.length>10?2:3,K=[];
  for(const f of E){const alter=ruhig?9:t-seit.get(f.l+'|'+f.o);for(let i=0;i<n;i++){const b=i/n*TAU+rnd(f.s,1)*TAU+(rnd(f.s,i+2)-.5)*.9,d=.16+.22*rnd(f.s,i+8),X0=f.x+Math.cos(b)*d*w,Y0=f.y+Math.sin(b)*d*h,c=[1,2,1,0,2][Math.floor(rnd(f.s,i+14)*5)],m=2+Math.floor(rnd(f.s,i+20)*3);
    // je Stelle ein kleines Büschel: ein Hauptsplitter, Nebensplitter spreizen sich davon weg
    for(let j=0;j<m;j++){const s=f.s+i*11.3+j*3.7,z=alter-.1*i-.05*j-.15,p=Math.max(0,Math.min(1,z/.2)),sei=j?(j%2?-1:1)*(.7+.3*rnd(s,3)):0,g=u*(j?.13+.14*rnd(s,4):.3+.24*rnd(s,4));K.push({X:X0+sei*u*.085,Y:Y0+(j?u*.03*(rnd(s,7)*2-.6):0),s,g,n:(X0-f.x)/w*.8+sei*.42+(rnd(s,5)-.5)*.3,f:j&&rnd(s,6)<.25?(c+1)%3:c,auf:p<1?p*1.12:1+.12*Math.max(0,1-(z-.2)*5),z,a:f.aus?.72:1,neben:j})}}}
  for(const k of K.sort((a,b)=>a.Y-b.Y)){splitter(x,k,u,t,k.a);if(k.z>0&&k.z<.5){x.globalCompositeOperation='lighter';fleck(x,FARBE[k.f][4],k.X,k.Y,u*.5*(.4+k.z),u*.24*(.4+k.z),(1-k.z*2)*.8);x.globalCompositeOperation='source-over'}}
  // Sternenstaub: steigt langsam, funkelt, zieht in weiten Bögen
  x.globalCompositeOperation='lighter';for(const f of E){const m=f.aus?7:E.length>8?10:15;for(let i=0;i<m;i++){const p=(t/(4.5+rnd(f.s,i+100)*4)+rnd(f.s,i+120))%1,X=f.x+(rnd(f.s,i+140)-.5)*w*.8+Math.sin(p*5+i*1.7)*u*.12,Y=f.y+(rnd(f.s,i+160)-.5)*h*.7-u*p*(.7+1.1*rnd(f.s,i+180)),fu=.45+.55*Math.sin(t*(4+rnd(f.s,i+200)*5)+i*2.1),a=Math.min(1,p*6)*(1-p)*(.35+.65*fu),c=[GOLD,BLAU,LILA,'255,244,220'][i%4],r=u*(.03+.03*rnd(f.s,i+220));i%5?fleck(x,c,X,Y,r,r,a):stern(x,c,X,Y,r*3.6,a)}}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;if(!ruhig)for(const f of E)if(!f.aus||rnd(f.s,19)<.5)schnuppe(x,f,w,h,u,t,1)};
 return{malen,seit}})();
