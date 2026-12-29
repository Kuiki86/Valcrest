// View of the dodge roll lesson (decision 164). It draws the real state of the round in rolle.mjs and decides nothing.
// Seen from the practice engines: the player's own painted hero stands opposite in the yard and rolls aside (figur.mjs).
import {STEP,BAHNEN,ROLLZEIT,PAUSE,HERZEN,ROEM,STUFEN,runde,rolle,schritt,nebenbahn} from './rolle.mjs';
import {male,zeige} from './figur.mjs';
import {lade as ladeBewegung,haltung,ablauf} from './bewegung.mjs';
const CSS=`.vro{display:flex;flex-direction:column;gap:8px}.vro p{margin:0}.vro-kopf{display:flex;justify-content:space-between;gap:8px}.vro-feld{position:relative;margin:0 auto;width:min(100%,58dvh,560px);aspect-ratio:1/1.2;background:#14101a;border-radius:12px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;box-shadow:0 0 0 2px #8a6236}.vro-feld canvas{display:block;width:100%;height:100%}.vro-info{min-height:2.7em}.vro-tasten{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vro .vro-tasten button{min-height:52px;font-size:1.05rem;touch-action:none}
.vro-start{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;padding:18px;text-align:center;background:#120c07b8;color:#f6e7c6}@media (orientation:landscape) and (max-height:520px){.vro-feld{width:min(100%,62dvh)}}`;
const HOR=.27,ZH=1.9,ROT=['255,86,60','255,196,150'],BLAU=['70,170,255','190,236,255']; // horizon as in tools/rolle-3d/hof.py, depth of the hero's row
export function mountRolle(root,{id,stufe,figur,ersatz=null,modell='',spruch='',base='assets/',hof='kronhuegel',effekt=()=>null,ton=()=>{},aktiv=()=>true,onFertig=()=>'',onDaneben=()=>'',onNochmal=null,onBack=()=>{}}){
 const d=root.ownerDocument,win=d.defaultView,el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(t,f,k,cls)=>{const b=el('button',cls,t);b.type='button';b.dataset.vro=k;b.addEventListener('click',f);return b};
 const g=runde(id,stufe),s=STUFEN[stufe],ruhig=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let frame=0,letzte=0,rest=0,laeuft=false,pause=false,ende=false,W=0,H=0,dpr=1,uhr=0,staub=[],truemmer=[],blitze=[],stecken=[],wackel=0,rot=0,langsam=0,ruf=null,treffer=0,gelesen='',F=null,tot=false;
 const box=el('div','vro'),stil=el('style');stil.textContent=CSS;root.replaceChildren(stil,box);if(spruch)box.append(el('p',null,spruch));
 const kopf=el('div','vro-kopf small mute'),herz=el('span');kopf.append(el('span',null,'Ausweichrolle '+ROEM[stufe-1]+': '+s.name),herz);
 const feld=el('div','vro-feld'),cv=el('canvas'),c=cv.getContext('2d'),info=el('p','vro-info'),tasten=el('div','vro-tasten'),reihe=el('div','row');info.setAttribute('role','status');cv.setAttribute('role','img');cv.setAttribute('aria-label','Übungshof mit fünf Bahnen. Drei Geschütze im Vordergrund schießen auf deine Figur, du rollst nach links oder rechts.');feld.append(cv);box.append(kopf,feld,info,tasten,reihe);
 const sage=t=>{if(t!==gelesen){gelesen=t;info.textContent=t}},bilder={},bild=u=>new Promise(ok=>{if(!u)return ok(null);const b=new win.Image();b.onload=()=>ok(b);b.onerror=()=>ok(null);b.src=u}),lade=async(k,u)=>{bilder[k]=await bild(u)},pfad=n=>new URL(base+'ausweichrolle/'+n+'.webp',d.baseURI).href;
 // ---- the yard: lane 0..4, depth 1 at the lower edge, ZH in the row of the hero
 const P=(b,z=ZH,h=0)=>({x:W/2+(b-(BAHNEN-1)/2)*.338*W/z,y:H*HOR+H*(1-HOR)/z-h*H/z,k:1/z});
 const ORT=[.175,.5,.825],mund=i=>({x:W*ORT[i],y:H*(i===1&&s.magie?.80:.812)});
 const neben=z=>z.flug==null?nebenbahn(g,z):z.bahnen[1]??null,haupt=z=>z.flug==null?g.x:z.bahnen[0];
 // who fires where: in a pincer the engine on the side of the second lane takes that lane
 function schuesse(z){const b=haupt(z),n=neben(z);if(z.zange&&n!=null){const l=n<b;return[{von:l?2:0,b},{von:l?0:2,b:n}]}return[{von:z.zange?(z.seite<0?2:0):z.puppe,b:z.magie&&n!=null?(b+n)/2:b}]}
 function groesse(){const r=feld.getBoundingClientRect();dpr=Math.min(2,win.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingQuality='high'}
 function setz(b,x,y,w,{alpha=1,dreh=0,um=1}={}){if(!b)return;const h=w*b.height/b.width;c.save();c.globalAlpha*=alpha;c.translate(x,y);if(dreh){c.translate(0,-h*(1-um));c.rotate(dreh);c.translate(0,h*(1-um))}c.drawImage(b,-w/2,-h,w,h);c.restore()}
 const schatten=(x,y,r,a=.5)=>{const v=c.createRadialGradient(0,0,0,0,0,r);v.addColorStop(0,'rgba(8,4,14,'+a+')');v.addColorStop(1,'rgba(8,4,14,0)');c.save();c.translate(x,y);c.scale(1,.26);c.fillStyle=v;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()};
 const schein=(x,y,r,f,a=1)=>{const v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(${f},${a})`);v.addColorStop(.4,`rgba(${f},${a*.4})`);v.addColorStop(1,`rgba(${f},0)`);c.fillStyle=v;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 // a lane under fire glows along the stones, strongest where the hero stands
 function bahn(b,p,f){const z0=1,z1=3.1,q=[P(b-.5,z0),P(b+.5,z0),P(b+.5,z1),P(b-.5,z1)],pfadB=()=>{c.beginPath();q.forEach((e,i)=>i?c.lineTo(e.x,e.y):c.moveTo(e.x,e.y));c.closePath()},v=c.createLinearGradient(0,q[2].y,0,q[0].y),a=.30+.5*p;v.addColorStop(0,`rgba(${f[0]},0)`);v.addColorStop(.32,`rgba(${f[0]},${a})`);v.addColorStop(.62,`rgba(${f[0]},${a*.75})`);v.addColorStop(1,`rgba(${f[0]},${a*.12})`);
  c.save();c.globalCompositeOperation='screen';pfadB();c.fillStyle=v;c.fill();c.restore();const u=c.createLinearGradient(0,q[2].y,0,q[0].y);u.addColorStop(0,`rgba(${f[1]},0)`);u.addColorStop(.35,`rgba(${f[1]},.95)`);u.addColorStop(1,`rgba(${f[1]},.1)`);c.strokeStyle=u;c.lineWidth=1.8;for(const [m,n]of[[0,3],[1,2]]){c.beginPath();c.moveTo(q[m].x,q[m].y);c.lineTo(q[n].x,q[n].y);c.stroke()}}
 function wolke(x,y,n,f,v=60,gl=false){if(ruhig)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2;staub.push({x:x+(Math.random()-.5)*14,y,vx:Math.cos(a)*v*Math.random(),vy:-Math.abs(Math.sin(a))*v*Math.random(),t:0,l:.4+Math.random()*.5,r:gl?1.2+Math.random()*2:4+Math.random()*9,f,gl})}}
 // the picture of a crate or barrel breaks along its boards
 function zersplittert(b,was,magie){const m=bilder[was==='fass'?'fass_riss':'kiste'],q=P(b,ZH-.06);if(!m)return;const w=W*(was==='fass'?.135:.165),h=w*m.height/m.width,sp=was==='fass'?6:3,ze=was==='fass'?3:6;
  for(let i=0;i<sp;i++)for(let j=0;j<ze;j++){const sw=m.width/sp,sh=m.height/ze,x=q.x-w/2+(i+.5)*w/sp,y=q.y-h+(j+.5)*h/ze;truemmer.push({m,sx:i*sw,sy:j*sh,sw,sh,x,y,w:w/sp,h:h/ze,vx:(x-q.x)*(3.2+Math.random()*3)+(Math.random()-.5)*70,vy:-70-Math.random()*190+(y-q.y+h/2)*1.2,o:0,vo:(Math.random()-.5)*15,t:0,l:.9+Math.random()*.5,grund:q.y+2+Math.random()*16})}
  wolke(q.x,q.y-h*.35,16,'150,112,74',95);wolke(q.x,q.y-h*.4,12,magie?BLAU[1]:'255,190,110',170,true)}
 function blitz(k,x,y,w){const m=bilder['fx_'+k];if(m&&!ruhig)blitze.push({m,x,y,w,t:0,n:Math.max(1,Math.round(m.width/m.height))})}
 function geschoss(z,q){
  const v=1-z.flug/z.gesamt,a=mund(q.von),e=P(q.b,ZH,.30),m=t=>{const w=1/(1+(ZH*1.02-1)*t),k=(1-w)/(1-1/(ZH*1.02));return{x:a.x+(e.x-a.x)*k,y:a.y+(e.y-a.y)*k-Math.sin(Math.PI*k)*H*.018,k:1-k*.52}},p=m(v),r=Math.atan2(e.x-a.x,a.y-e.y);
  if(z.magie){c.save();c.globalCompositeOperation='screen';for(let i=7;i>0;i--){const t=m(Math.max(0,v-i*.045));schein(t.x,t.y,W*.075*t.k*(1-i*.09),BLAU[0],.42)}schein(p.x,p.y,W*.15*p.k*(1+.08*Math.sin(uhr*34)),BLAU[0],.95);schein(p.x,p.y,W*.055*p.k,'240,252,255',1);c.strokeStyle='rgba(200,240,255,.85)';c.lineWidth=1.4;for(let i=0;i<3;i++){const o=uhr*9+i*2.1,l=W*.085*p.k;c.beginPath();c.moveTo(p.x,p.y);for(let j=1;j<4;j++)c.lineTo(p.x+Math.cos(o+Math.sin(uhr*50+j*i))*l*j/3,p.y+Math.sin(o+Math.cos(uhr*43+j))*l*j/3);c.stroke()}c.restore();return}
  const t=m(Math.max(0,v-.16)),l=c.createLinearGradient(t.x,t.y,p.x,p.y);l.addColorStop(0,'rgba(255,190,120,0)');l.addColorStop(1,'rgba(255,214,160,.6)');c.strokeStyle=l;c.lineWidth=W*.012*p.k;c.lineCap='round';c.beginPath();c.moveTo(t.x,t.y);c.lineTo(p.x,p.y);c.stroke();
  const b=bilder.bolzen;if(b){const w=W*.062*p.k,h=w*b.height/b.width;c.save();c.translate(p.x,p.y);c.rotate(r);c.drawImage(b,-w/2,-h*.35,w,h);c.restore()}}
 function geschuetz(i){
  const linse=i===1&&!!s.magie,m=mund(i),akt=g.ziele.map(z=>({z,q:schuesse(z).find(q=>q.von===i)})).filter(x=>x.q),zi=akt.find(x=>x.z.flug==null),fl=akt.find(x=>x.z.flug!=null&&x.z.gesamt-x.z.flug<.42),ziel=(zi||fl)?.q,e=ziel?P(ziel.b,ZH,.3):{x:W/2,y:H*.5};
  const soll=Math.atan2(e.x-m.x,m.y-e.y)*.34;richt[i]+=(soll-richt[i])*.18;const stoss=fl?Math.max(0,1-(fl.z.gesamt-fl.z.flug)/.22):0,b=bilder[linse?'linse':fl?'armbrust_leer':'armbrust'],w=W*(linse?.25:.37);if(!b)return;const h=w*b.height/b.width,y=(linse?H*.80+h*.30:H*.812+h*.09)+stoss*H*.012;
  schatten(m.x,H*.99,W*.16,.6);setz(b,m.x,y+h*(linse?.70:.91),w,{dreh:richt[i],um:.35});
  if(zi){const a=1-zi.z.ziel/zi.z.zielGesamt,f=zi.z.magie?BLAU:['255,196,90','255,236,180'],r=W*(linse?.088:.032),yy=linse?y+h*.0:y+h*.09;c.save();c.globalCompositeOperation='screen';schein(m.x,yy,r*(1.6+a*1.6),f[0],.25+.6*a);c.restore();c.lineWidth=3;c.strokeStyle='rgba(10,6,16,.55)';c.beginPath();c.arc(m.x,yy,r*1.35,0,7);c.stroke();c.strokeStyle=`rgb(${f[1]})`;c.beginPath();c.arc(m.x,yy,r*1.35,-Math.PI/2,-Math.PI/2+Math.PI*2*a);c.stroke()}
  if(stoss>0){c.save();c.globalCompositeOperation='screen';schein(m.x,m.y,W*.17*stoss,fl.z.magie?BLAU[1]:'255,214,150',stoss);c.restore()}}
 const richt=[0,0,0];let M=null,nach=0;
 function zeichne(dt){
  c.save();if(wackel>0&&!ruhig)c.translate(Math.sin(uhr*70)*wackel*8,Math.cos(uhr*55)*wackel*5);
  const hg=bilder.hof;if(hg)c.drawImage(hg,-8,-8,W+16,H+16);else{c.fillStyle='#241c2c';c.fillRect(0,0,W,H)}
  for(let i=0;i<=BAHNEN;i++){const a=P(i-.5,2.9),e=P(i-.5,1.15),v=c.createLinearGradient(0,a.y,0,e.y);v.addColorStop(0,'rgba(240,208,150,0)');v.addColorStop(.4,'rgba(240,208,150,.26)');v.addColorStop(1,'rgba(240,208,150,0)');c.strokeStyle=v;c.lineWidth=1.2;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.stroke()}
  for(const z of g.ziele)if(z.flug!=null)for(const b of z.bahnen)bahn(b,1-z.flug/z.gesamt,z.magie?BLAU:ROT);
  for(const f of stecken){f.t+=dt;const b=bilder.bolzen,q=P(f.b,2.35),w=W*.03;c.save();c.globalAlpha=Math.max(0,1-f.t/1.8);c.translate(q.x+f.o,q.y);c.rotate(Math.PI+.35+Math.sin(f.t*46)*.1*Math.max(0,1-f.t*3));if(b)c.drawImage(b,-w/2,0,w,w*b.height/b.width);c.restore()}stecken=stecken.filter(f=>f.t<1.8);
  const fall=Math.max(0,g.kistenNeu-uhr);for(const b of g.kisten){const fass=g.art[b]==='fass',q=P(b,ZH-.06),w=W*(fass?.135:.165);schatten(q.x,q.y,W*.12,.65);setz(bilder[fass?(g.ganz[b]<2?'fass_riss':'fass'):'kiste'],q.x,q.y+3-fall*fall*H*1.6,w,{alpha:Math.min(1,1-fall*2)})}
  // the hero in practice clothes, painted in every phase of the roll; without the sheets his standing picture is bent instead
  const q=P(g.x),h=H*.47;schatten(q.x,q.y,W*.115,.7);
  if(M){const s=h*.85,roll=ROLLZEIT+PAUSE,an=g.rollt>0||g.ruhe>0&&g.zuletzt,wohin=g.richtung||1;if(an)nach=.16;else nach=Math.max(0,nach-dt);
   if(an){const u=(ROLLZEIT-g.rollt+(g.rollt>0?0:PAUSE-g.ruhe))/roll;if(g.rollt>0&&!ruhig)for(const [z,a]of[[.16,.10],[.08,.2]])if(u>z){const x=P(g.x-wohin*z*3);ablauf(c,M,'ausweichen',u-z,x.x,x.y,s,{richtung:wohin,alpha:a})}ablauf(c,M,'ausweichen',u,q.x,q.y,s,{richtung:wohin,ruhig})}
   else if(treffer>0)haltung(c,M,'balken',6,q.x,q.y,s,{richtung:wohin,alpha:Math.floor(uhr*18)%2?.65:1});
   else if(nach>0)haltung(c,M,'rolle',6,q.x,q.y,s,{richtung:wohin});
   else haltung(c,M,'rolle',1,q.x+(g.ruhe>.05?Math.sin(uhr*60)*3:0),q.y,s,{atem:ruhig?0:Math.sin(uhr*2.4)*.006})}
  else if(F){if(g.rollt>0||g.ruhe>0&&g.zuletzt){const roll=ROLLZEIT+PAUSE,u=g.rollt>0?(ROLLZEIT-g.rollt)/roll:(ROLLZEIT+PAUSE-g.ruhe)/roll;if(g.rollt>0&&!ruhig)for(const [z,a]of[[.16,.10],[.08,.2]]){const x=P(g.x-g.richtung*z*3);zeige(c,F,'rolle',Math.max(0,u-z),x.x,x.y,h,{richtung:g.richtung,alpha:a})}zeige(c,F,'rolle',Math.min(1,u),q.x,q.y,h,{richtung:g.richtung})}
   else if(treffer>0)zeige(c,F,'treffer',1-treffer/.45,q.x,q.y,h,{alpha:Math.floor(uhr*18)%2?.65:1});else zeige(c,F,'bereit',ruhig?0:uhr*.55,q.x+(g.ruhe>.05?Math.sin(uhr*60)*3:0),q.y,h)}
  for(const z of g.ziele)if(z.flug==null)for(const x of schuesse(z)){const a=mund(x.von),e=P(x.b,ZH,.3),f=z.magie?BLAU[1]:'255,214,130',v=c.createLinearGradient(a.x,a.y,e.x,e.y),p=1-z.ziel/z.zielGesamt;v.addColorStop(0,`rgba(${f},${.25+.5*p})`);v.addColorStop(1,`rgba(${f},${.55+.45*p})`);c.setLineDash([5,8]);c.lineDashOffset=-uhr*46;c.strokeStyle=v;c.lineWidth=2.2;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.stroke();c.setLineDash([]);c.lineWidth=1.8;c.beginPath();c.arc(e.x,e.y,W*(.052-.026*p),0,7);c.stroke();for(let i=0;i<4;i++){const o=i*Math.PI/2+uhr,r=W*(.052-.026*p);c.beginPath();c.moveTo(e.x+Math.cos(o)*r*.7,e.y+Math.sin(o)*r*.7);c.lineTo(e.x+Math.cos(o)*r*1.35,e.y+Math.sin(o)*r*1.35);c.stroke()}}
  for(const f of truemmer){f.t+=dt;f.vy+=760*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.o+=f.vo*dt;if(f.y>f.grund){f.y=f.grund;f.vy*=-.32;f.vx*=.55;f.vo*=.4}c.save();c.globalAlpha=Math.min(1,Math.max(0,(f.l-f.t)/.35));c.translate(f.x,f.y);c.rotate(f.o);c.drawImage(f.m,f.sx,f.sy,f.sw,f.sh,-f.w/2,-f.h/2,f.w,f.h);c.restore()}truemmer=truemmer.filter(f=>f.t<f.l);
  for(const z of [...g.ziele].sort((a,b)=>(a.flug??9)-(b.flug??9)))if(z.flug!=null)for(const x of schuesse(z))geschoss(z,x);
  for(const f of blitze){f.t+=dt;const i=Math.floor(f.t/.045);if(i<f.n){const k=f.m.height;c.save();c.globalCompositeOperation='screen';c.drawImage(f.m,i*k,0,k,k,f.x-f.w/2,f.y-f.w/2,f.w,f.w);c.restore()}else f.weg=true}blitze=blitze.filter(f=>!f.weg);
  for(const p of staub){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.gl?260:-14)*dt;const a=Math.max(0,1-p.t/p.l);if(p.gl){c.fillStyle=`rgba(${p.f},${a})`;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}else schein(p.x,p.y,p.r*(1+p.t*2.4),p.f,a*.5)}staub=staub.filter(p=>p.t<p.l);
  for(const i of[0,2,1])geschuetz(i);
  c.restore();if(rot>0){const v=c.createRadialGradient(W/2,H/2,W*.25,W/2,H/2,W*.85);v.addColorStop(0,'rgba(150,14,10,0)');v.addColorStop(1,'rgba(150,14,10,'+Math.min(.8,rot)+')');c.fillStyle=v;c.fillRect(0,0,W,H)}
  if(ruf){ruf.t+=dt;const a=Math.max(0,1-ruf.t/.9);if(!a)ruf=null;else{c.globalAlpha=a;c.font='700 '+Math.round(W*.064)+'px Georgia,serif';c.textAlign='center';c.lineWidth=5;c.lineJoin='round';c.strokeStyle='rgba(16,8,20,.85)';c.strokeText(ruf.s,W/2,H*.15-ruf.t*18);c.fillStyle=ruf.f;c.fillText(ruf.s,W/2,H*.15-ruf.t*18);c.globalAlpha=1}}
  c.fillStyle='rgba(10,6,16,.6)';c.fillRect(0,0,W,5);c.fillStyle='#e0b458';c.fillRect(0,0,W*(g.vorbei+g.treffer)/s.schuesse,5);
  const l='♥'.repeat(HERZEN-g.treffer)+'♡'.repeat(g.treffer);if(herz.textContent!==l){herz.textContent=l;herz.setAttribute('aria-label',(HERZEN-g.treffer)+' von '+HERZEN+' Leben')}
 }
 function melde(){for(const e of g.neu.splice(0)){const q=P(g.x);
  if(e.art==='rolle'){g.zuletzt=true;ton('rolle');wolke(q.x,q.y,10,'196,164,124',70);sage('')}
  else if(e.art==='versperrt'){g.zuletzt=false;ton('stoss');const b=g.bahn+e.richtung;if(b>=0&&b<BAHNEN){const k=P(b);wolke(k.x,k.y-20,5,'170,130,90')}ruf={s:'Versperrt!',f:'#ffcf8a',t:0};sage('Dort ist kein freies Feld. Rolle zur anderen Seite.')}
  else if(e.art==='knapp'){if(!ruhig)langsam=.16;ruf={s:'Knapp!',f:'#9fe6ff',t:0}}
  else if(e.art==='ziel')ton(e.magie?'laden':'spannen');else if(e.art==='schuss'){ton(e.magie?'magie':'schuss');if(e.zange){ton('schuss');ruf={s:'Zange!',f:'#ffb38a',t:0}}}
  else if(e.art==='finte'){ton('finte');ruf={s:'Finte!',f:'#f0dcb0',t:0}}
  else if(e.art==='riss'){ton('riss');const k=P(e.bahn);wolke(k.x,k.y-H*.07,8,'160,120,80',80);wolke(k.x,k.y-H*.07,6,'255,190,110',130,true)}
  else if(e.art==='splitter'){ton('splitter');zersplittert(e.bahn,e.was,false);if(!ruhig)wackel=Math.max(wackel,.45)}
  else if(e.art==='vorbei'){ton('vorbei');for(const b of e.bahnen){const k=P(b,ZH,.3);if(e.magie){blitz('blitz',k.x,k.y,W*.34);wolke(k.x,k.y,10,BLAU[1],150,true)}else if(b===e.bahnen[0])stecken.push({b,o:(Math.random()-.5)*14,t:0})}}
  else if(e.art==='treffer'){g.zuletzt=false;ton('treffer');rot=.85;wackel=1;treffer=.45;const k=P(g.x,ZH,.3);blitz(e.magie?'arkan':'hurt',k.x,k.y,W*.42);wolke(k.x,k.y,12,e.magie?BLAU[1]:'255,150,110',170,true);ruf={s:'Getroffen!',f:'#ff9a86',t:0};sage(g.treffer===1&&stufe===1?'Zu früh zählt nicht: Das Geschütz zielt mit. Warte, bis deine Bahn rot aufglüht, dann roll.':'Getroffen. Warte den Schuss ab, dann roll auf eine freie Bahn.')}
  else if(e.art==='kisten'){g.kistenNeu=uhr+.4;ton('kisten')}
  else if(e.art==='ende'){ende=true;laeuft=false;box.dataset.vroState=g.status;ton(g.status==='passed'?'fertig':'verloren');tasten.replaceChildren();sage(g.status==='passed'?onFertig(g):onDaneben(g)||'Dreimal getroffen. Atme durch und versuche es noch einmal.');reihe.replaceChildren();if(g.status!=='passed'&&onNochmal)reihe.append(btn('Noch einmal',()=>{dispose();onNochmal()},'nochmal'));reihe.append(btn('Weiter',()=>{dispose();onBack()},'weiter',g.status==='passed'?'pri':'ghost'));reihe.querySelector('button').focus({preventScroll:true})}}}
 const los=r=>{if(laeuft&&!pause)rolle(g,r);melde()};
 const schleife=now=>{if(!root.isConnected||!aktiv()){dispose();return}frame=win.requestAnimationFrame(schleife);let dt=letzte?Math.min(.1,(now-letzte)/1000):0;letzte=now;if(pause)return;
  if(langsam>0){langsam-=dt;dt*=.35}wackel=Math.max(0,wackel-dt*3);rot=Math.max(0,rot-dt*1.6);treffer=Math.max(0,treffer-dt);uhr+=dt;
  if(laeuft){rest+=dt;while(rest>=STEP&&laeuft){rest-=STEP;schritt(g);if(g.neu.length)melde()}}else if(ende&&g.rollt>0)g.rollt=0;
  zeichne(dt);if(ende&&!staub.length&&!stecken.length&&!truemmer.length&&!blitze.length&&!ruf&&rot<=0&&treffer<=0){win.cancelAnimationFrame(frame);frame=0}};
 // a swipe counts as soon as its direction is clear, a tap by the half of the field
 let start=null;feld.addEventListener('pointerdown',e=>{if(!laeuft)return;e.preventDefault();start={x:e.clientX,y:e.clientY,id:e.pointerId};feld.setPointerCapture?.(e.pointerId)});
 feld.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;const w=e.clientX-start.x;if(Math.abs(w)>16){start=null;los(Math.sign(w))}});
 feld.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;start=null;const r=feld.getBoundingClientRect();los(e.clientX<r.left+r.width/2?-1:1)});feld.addEventListener('pointercancel',()=>{start=null});feld.addEventListener('contextmenu',e=>e.preventDefault());
 for(const [r,t] of[[-1,'◀ Links rollen'],[1,'Rechts rollen ▶']]){const b=btn(t,()=>{},r<0?'links':'rechts','ghost');b.disabled=true;b.addEventListener('pointerdown',e=>{e.preventDefault();los(r)});b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();los(r)}});tasten.append(b)}
 const taste=e=>{if(!laeuft||e.repeat)return;const r={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1}[e.key];if(r){e.preventDefault();los(r)}};d.addEventListener('keydown',taste);
 const versteckt=()=>{pause=d.hidden;letzte=0;start=null};d.addEventListener('visibilitychange',versteckt);const mass=()=>{groesse();if(!frame&&!tot)zeichne(0)};win.addEventListener('resize',mass);
 function dispose(){tot=true;laeuft=false;if(frame)win.cancelAnimationFrame(frame);frame=0;d.removeEventListener('keydown',taste);d.removeEventListener('visibilitychange',versteckt);win.removeEventListener('resize',mass);box.dataset.vroState??='zu'}
 const auftakt=el('div','vro-start');auftakt.append(el('b',null,s.text),el('span','small','Die Geschütze zielen mit, wohin du auch gehst. Erst wenn deine Bahn rot oder blau aufglüht, ist geschossen: Dann wische oder tippe zur freien Seite. Kisten zerbrechen beim ersten Treffer, Fässer beim zweiten.'));const lb=btn('Los!',()=>{auftakt.remove();laeuft=true;letzte=0;box.dataset.vroState='spielt';for(const b of tasten.children)b.disabled=false;reihe.replaceChildren();sage('')},'los','pri');lb.disabled=true;auftakt.append(lb);feld.append(auftakt);
 reihe.append(btn('Lieber nicht',()=>{dispose();onBack()},'zurueck','ghost'));sage('Drei Treffer beenden die Lektion.');box.dataset.vroState='bereit';
 groesse();(async()=>{const held=(async()=>{M=await ladeBewegung(base,modell,['rolle','balken'],d);box.dataset.vroFigur=M?'gemalt':'gebogen';if(M||tot)return;const b=await bild(figur)||await bild(ersatz);if(b&&!tot)try{F=await male(b,{hoehe:Math.round(Math.min(430,H*.47*dpr)),d})}catch(e){}})();
  await Promise.all([lade('hof',pfad('hof_'+hof)),...['armbrust','armbrust_leer','linse','bolzen','kiste','fass','fass_riss'].map(n=>lade(n,pfad(n))),...['blitz','arkan','hurt'].map(n=>lade('fx_'+n,effekt(n))),held]);if(tot)return;groesse();lb.disabled=false;frame=win.requestAnimationFrame(schleife)})();
 return{dispose,get runde(){return g}};
}
