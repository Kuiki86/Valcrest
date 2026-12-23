/* Brennende Felder: kleine Flammen, Funken und Rauch über der verkohlten Bodentextur.
   Eine Zeichenfläche je Kampffeld, unter den Figuren. Alles ergibt sich aus Uhrzeit und Feld (kein gespeicherter
   Teilchenzustand), deshalb läuft das Feuer nach jedem Neuzeichnen des Kampffelds ohne Sprung weiter.
   Ohne Bewegung (Systemeinstellung oder Kampfeffekte aus) steht ein ruhiges Bild. */
const FeldFeuer=(()=>{
 const HOCH=.16,TAU=Math.PI*2,rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 const ART={feuer:{f:7,k:[[150,34,10],[255,106,22],[255,186,58],[255,244,196]],rauch:6,funken:5},lava:{f:4,k:[[150,26,6],[255,84,14],[255,160,40],[255,236,170]],rauch:4,funken:7},heilig:{f:6,k:[[176,104,20],[255,190,70],[255,228,140],[255,253,236]],rauch:2,funken:7}};
 const BILD=new Map(),FN=6;
 // Eine Flamme: gerissener Tropfen in vier Schichten, sechs Zungenstellungen
 const flamme=(art,n)=>{const key=art+n;let c=BILD.get(key);if(c)return c;c=document.createElement('canvas');c.width=72;c.height=112;const x=c.getContext('2d'),p=n/FN*TAU,K=ART[art].k;x.translate(36,104);
  const form=(b,h,s)=>{const w=Math.sin(p+s)*b*.34,w2=Math.cos(p*1+s*1.7)*b*.26;x.beginPath();x.moveTo(0,4);x.bezierCurveTo(-b*1.15,4,-b*1.1,-h*.34,-b*.62+w2*.4,-h*.52);x.quadraticCurveTo(-b*.5,-h*.36,-b*.3,-h*.42);x.bezierCurveTo(-b*.5+w,-h*.66,-b*.05+w,-h*.8,w*1.5,-h);x.bezierCurveTo(b*.32+w,-h*.76,b*.12+w2,-h*.6,b*.46,-h*.4);x.quadraticCurveTo(b*.62,-h*.5,b*.7+w2*.5,-h*.64);x.bezierCurveTo(b*1.1,-h*.34,b*1.15,4,0,4);x.fill()};
  x.shadowColor=`rgba(${K[1]},.9)`;x.shadowBlur=10;[[25,96,0,.8],[20,78,.4,.95],[13,54,.9,.96],[7,30,1.4,.95]].forEach(([b,h,s,a],i)=>{x.fillStyle=`rgba(${K[i]},${a})`;form(b,h,s);x.shadowBlur=0});BILD.set(key,c);return c};
 const rauch=()=>{let c=BILD.get('rauch');if(c)return c;c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');for(let i=0;i<9;i++){const h=i*TAU/9,r=i?20+rnd(i,3)*9:0,R=i?20+rnd(i,5)*10:30,a=48+Math.cos(h)*r*.8,b=48+Math.sin(h)*r*.8,g=x.createRadialGradient(a-3,b-5,1,a,b,R);g.addColorStop(0,'rgba(128,120,118,.72)');g.addColorStop(.6,'rgba(72,67,68,.46)');g.addColorStop(1,'rgba(44,40,42,0)');x.fillStyle=g;x.fillRect(0,0,96,96)}BILD.set('rauch',c);return c};
 const schein=art=>{const key='s'+art;let c=BILD.get(key);if(c)return c;c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),k=ART[art].k[1];g.addColorStop(0,`rgba(${k},.55)`);g.addColorStop(.5,`rgba(${k},.2)`);g.addColorStop(1,`rgba(${k},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);BILD.set(key,c);return c};
 const malen=(cv,t)=>{const x=cv.getContext('2d'),F=cv._f,W=cv.width,H=cv.height/(1+HOCH),y0=H*HOCH;x.clearRect(0,0,cv.width,cv.height);if(!F?.length)return;const w=W*cv._tw,h=H*cv._th,u=w*.5;
  const L=F.map(f=>({...f,x:f.l/100*W,y:y0+f.o/100*H,s:f.l*7.3+f.o*3.1}));
  // Rauch zuerst: er steigt hinter den Flammen auf und verweht zur Seite
  const Q=rauch();for(const f of L){const A=ART[f.art],n=f.aus?2:A.rauch;for(let i=0;i<n;i++){const p=(t/(2.6+rnd(f.s,i)*1.4)+rnd(f.s,i+20))%1,r=u*(.2+.46*p)*(.85+.4*rnd(f.s,i+40)),a=Math.sin(Math.PI*Math.min(1,p*1.02))**.6*(1-p*.35)*(f.art==='heilig'?.4:1);x.globalAlpha=a;x.drawImage(Q,f.x+(rnd(f.s,i+9)-.5)*w*.5+Math.sin(p*4+i*2)*u*.12+p*u*.32-r,f.y-u*.18-p*u*2.2-r*.85,r*2,r*1.7)}}
  x.globalCompositeOperation='lighter';for(const f of L){x.globalAlpha=(f.aus?.4:.75)*(.86+.14*Math.sin(t*2.3+f.s));x.drawImage(schein(f.art),f.x-w*.62,f.y-h*.72,w*1.24,h*1.4)}x.globalCompositeOperation='source-over';
  // Flammen: fest verteilt auf der Raute, von hinten nach vorn
  const Z=[];for(const f of L){const n=f.aus?3:ART[f.art].f;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+rnd(f.s,i+60)*.8,d=i?.42+.32*rnd(f.s,i+70):.08,c=Math.cos(a)*d,s=Math.sin(a)*d,m=Math.max(1,Math.abs(c)+Math.abs(s)*1);Z.push([f.x+c/m*w*.46,f.y+s/m*h*.46+h*.05,f,i])}}Z.sort((a,b)=>a[1]-b[1]);
  for(const[a,b,f,i]of Z){const v=rnd(f.s,i+80),k=(.72+.2*Math.sin(t*(3.1+v*2)+v*9)+.12*Math.sin(t*(7.3+v*3)+v*4))*(f.aus?.62:1)*(.7+.6*v),q=u*.46*k*(f.art==='lava'?.8:1),bh=q*1.56*(1+.12*Math.sin(t*5.7+v*20));x.globalAlpha=.94;x.save();x.translate(a,b);if(v>.5)x.scale(-1,1);x.drawImage(flamme(f.art,Math.floor(t*9+v*FN)%FN),-q/2,-bh*.93,q,bh);x.restore()}
  // Funken
  x.globalCompositeOperation='lighter';for(const f of L){const A=ART[f.art];for(let i=0;i<(f.aus?2:A.funken);i++){const p=(t/(1.1+rnd(f.s,i+100)*1.3)+rnd(f.s,i+110))%1,r=u*(.022+.022*rnd(f.s,i+120))*(1-p*.6),a=f.x+(rnd(f.s,i+130)-.5)*w*.6+Math.sin(p*7+i*3)*u*.12,b=f.y-p*u*(1.1+rnd(f.s,i+140)*.8);x.globalAlpha=Math.min(1,p*8)*(1-p);x.fillStyle=`rgb(${A.k[p<.4?3:2]})`;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}}
  x.globalCompositeOperation='source-over';x.globalAlpha=1};
 let lauf=0,zuletzt=0,alt=null;
 const schritt=T=>{lauf=0;const cv=document.querySelector('.gb-in .feuerfl');if(!cv||!cv.dataset.f)return;const ruhig=!vfxOk();
  if(ruhig||T-zuletzt>=30){zuletzt=T;const r=cv.clientWidth,h=cv.clientHeight;if(r){const q=Math.min(2,devicePixelRatio||1),W=Math.round(r*q),Hh=Math.round(h*q);if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh}if(cv._d!==cv.dataset.f){cv._d=cv.dataset.f;cv._f=JSON.parse(cv._d)}const s=getComputedStyle(cv);cv._tw=(parseFloat(s.getPropertyValue('--gt-w'))||20)/100;cv._th=(parseFloat(s.getPropertyValue('--gt-h'))||18.5)/100;malen(cv,ruhig?2.4:T/1000);alt=cv}}
  if(!ruhig&&!document.hidden)lauf=requestAnimationFrame(schritt)};
 const start=()=>{if(!lauf)lauf=requestAnimationFrame(schritt)};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)start()});addEventListener('resize',start);
 return{start,malen,get aktiv(){return!!lauf},HOCH}})();
