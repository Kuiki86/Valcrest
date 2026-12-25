// View of the dodge roll lesson (decision 163). It draws the real state of the round in rolle.mjs and decides nothing.
import {STEP,BAHNEN,ROLLZEIT,HERZEN,ROEM,STUFEN,runde,rolle,schritt} from './rolle.mjs';
const CSS=`.vro{display:flex;flex-direction:column;gap:8px}.vro p{margin:0}.vro-kopf{display:flex;justify-content:space-between;gap:8px}.vro-feld{position:relative;margin:0 auto;width:min(100%,58dvh,560px);aspect-ratio:1/1.12;border-radius:12px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;box-shadow:0 0 0 2px #8a6236}.vro-feld canvas{display:block;width:100%;height:100%}.vro-info{min-height:2.7em}.vro-tasten{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vro .vro-tasten button{min-height:52px;font-size:1.05rem;touch-action:none}
.vro-start{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;padding:18px;text-align:center;background:#120c07b8;color:#f6e7c6}@media (orientation:landscape) and (max-height:520px){.vro-feld{width:min(100%,62dvh)}}`;
const A={bereit:h=>h+'_bereit',kugel:h=>h+'_kugel'},GLUT=[['#ff9a3c','#ffe9b0','#c23a10'],['#7fd6ff','#f0fdff','#2a6fb0'],['#c79bff','#f7ecff','#6a35c0']];
export function mountRolle(root,{id,stufe,held='jaeger',lehrer='Kira Falkenaug',spruch='',base='assets/',kulisse=null,messer=false,ton=()=>{},aktiv=()=>true,onFertig=()=>'',onDaneben=()=>'',onNochmal=null,onBack=()=>{}}){
 const d=root.ownerDocument,win=d.defaultView,el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(t,f,k,cls)=>{const b=el('button',cls,t);b.type='button';b.dataset.vro=k;b.addEventListener('click',f);return b};
 const g=runde(id,stufe),s=STUFEN[stufe],ruhig=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let frame=0,letzte=0,rest=0,laeuft=false,pause=false,ende=false,W=0,H=0,staub=[],stecken=[],wackel=0,rot=0,langsam=0,ruf=null,hoch=0,gelesen='';
 const box=el('div','vro'),stil=el('style');stil.textContent=CSS;root.replaceChildren(stil,box);if(spruch)box.append(el('p',null,spruch));
 const kopf=el('div','vro-kopf small mute'),herz=el('span');kopf.append(el('span',null,'Ausweichrolle '+ROEM[stufe-1]+': '+s.name),herz);
 const feld=el('div','vro-feld'),cv=el('canvas'),c=cv.getContext('2d'),info=el('p','vro-info'),tasten=el('div','vro-tasten'),reihe=el('div','row');info.setAttribute('role','status');cv.setAttribute('role','img');cv.setAttribute('aria-label','Übungsplatz mit fünf Bahnen. Puppen schießen von vorn, du rollst nach links oder rechts.');feld.append(cv);box.append(kopf,feld,info,tasten,reihe);
 const sage=t=>{if(t!==gelesen){gelesen=t;info.textContent=t}},bilder={},lade=(k,u)=>new Promise(ok=>{const b=new win.Image();b.onload=()=>{bilder[k]=b;ok()};b.onerror=()=>ok();b.src=u}),pfad=n=>new URL(base+n+'.webp',d.baseURI).href;
 const fertigGeladen=Promise.all([lade('bereit',pfad('ausweichrolle/'+A.bereit(held))),lade('kugel',pfad('ausweichrolle/'+A.kugel(held))),lade('armbrust',pfad('ausweichrolle/puppe_armbrust')),lade('magie',pfad('ausweichrolle/puppe_magie')),lade('kiste',pfad('bogenpruefung/kiste')),lade('fass',pfad('bogenpruefung/fass')),lade('hinten',kulisse||pfad('bogenpruefung/gelaende'))]);
 // ---- the field in perspective: lane 0..4, depth 0 (hero) to 1 (dummies)
 const HOR=.31,P=(b,u,h=0)=>{const k=1/(1+u*2.5),y=H*HOR+(H*.87-H*HOR)*k;return{x:W/2+(b-(BAHNEN-1)/2)*W*.186*k,y:y-h*W*k,k}};
 const PUPPEN=[-1.1,2,5.1],puppe=z=>PUPPEN[z.puppe];
 function groesse(){const r=feld.getBoundingClientRect(),q=Math.min(2,win.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*q);cv.height=Math.round(H*q);c.setTransform(q,0,0,q,0,0)}
 const streifen=(b0,b1,f,rand)=>{const a=P(b0-.5,1.02),e=P(b1+.5,1.02),n=P(b1+.5,-.12),m=P(b0-.5,-.12);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.lineTo(n.x,n.y);c.lineTo(m.x,m.y);c.closePath();if(f){c.fillStyle=f;c.fill()}if(rand){c.strokeStyle=rand;c.lineWidth=2;c.stroke()}};
 const bild=(k,x,y,w,alpha=1,spiegel=false,dreh=0,mitte=false)=>{const b=bilder[k];if(!b)return;const h=w*b.height/b.width;c.save();c.globalAlpha=alpha;c.translate(x,mitte?y:y-h/2);if(dreh)c.rotate(dreh);if(spiegel)c.scale(-1,1);c.drawImage(b,-w/2,-h/2,w,h);c.restore()};
 const schatten=(x,y,r,a=.34)=>{c.fillStyle='rgba(0,0,0,'+a+')';c.beginPath();c.ellipse(x,y,r,r*.24,0,0,7);c.fill()};
 const wolke=(x,y,n,f,v=60)=>{if(ruhig)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2;staub.push({x,y,vx:Math.cos(a)*v*Math.random(),vy:-Math.abs(Math.sin(a))*v*Math.random(),t:0,l:.35+Math.random()*.35,r:2+Math.random()*5,f})}};
 function boden(){
  const b=bilder.hinten,hy=H*(HOR+.015);c.fillStyle='#7fa7bd';c.fillRect(0,0,W,H);
  if(b){const k=Math.max(W/b.width,hy/(b.height*(kulisse?.62:.78)));c.drawImage(b,(W-b.width*k)/2,kulisse?-b.height*k*.14:hy-b.height*k*.78,b.width*k,b.height*k)}
  const v=c.createLinearGradient(0,hy,0,H);(kulisse?[[0,'#5a4a3c'],[.4,'#75624f'],[1,'#54463a']]:[[0,'#7d8a4c'],[.35,'#a08a58'],[1,'#8a7146']]).forEach(q=>v.addColorStop(...q));c.fillStyle=v;c.fillRect(0,hy,W,H-hy);
  c.strokeStyle=kulisse?'#241c1666':'#5d482a55';c.lineWidth=1.5;for(let i=0;i<=BAHNEN;i++){const a=P(i-.5,1.02),e=P(i-.5,-.3);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.stroke()}
  if(kulisse){ // cobbles, and a low wall where the yard ends
   for(let z=0;z<15;z++){const u0=1.02*(1-z/15)**1.5-.12*(z/15),u1=1.02*(1-(z+1)/15)**1.5-.12*((z+1)/15);for(let i=-9;i<20;i++){const n=Math.sin(i*12.9+z*78.2)*43758.5,f=n-Math.floor(n),b0=(i+(z%2)*.5)*.42-.5,a=P(b0+.03,u0-.012),e=P(b0+.39,u0-.012),m=P(b0+.39,u1+.008),o=P(b0+.03,u1+.008);if(e.x<0||a.x>W)continue;c.fillStyle=f<.33?'#2c221a3a':f<.66?'#c9ad8626':'#8f785c2e';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.lineTo(m.x,m.y);c.lineTo(o.x,o.y);c.closePath();c.fill()}}
   const w=H*.035;c.fillStyle='#3a2d24';c.fillRect(0,hy-w,W,w+3);c.fillStyle='#8a7259';c.fillRect(0,hy-w,W,3);c.strokeStyle='#1f1711';c.lineWidth=1;for(let i=0;i<18;i++){const x=(i+.5)*W/18;c.beginPath();c.moveTo(x,hy-w+3);c.lineTo(x,hy-w/2);c.moveTo(x+W/36,hy-w/2);c.lineTo(x+W/36,hy+2);c.stroke()}c.beginPath();c.moveTo(0,hy-w/2);c.lineTo(W,hy-w/2);c.stroke()}
  else{c.fillStyle='#6b7c3a66';for(let i=0;i<46;i++){const u=((i*37)%100)/100,q=P(((i*61)%60)/10-.5,u*u*1.02-.05);c.fillRect(q.x,q.y,5*q.k,1.8*q.k)}}
 }
 function geschoss(z){
  const u=Math.max(-.08,z.flug/z.gesamt),v=1-z.flug/z.gesamt,ziel=z.bahnen.reduce((a,b)=>a+b,0)/z.bahnen.length,b=puppe(z)+(ziel-puppe(z))*v,q=P(b,u,.17),n=P(b+(ziel-puppe(z))*.0,Math.min(1.1,u+.16),.17);
  if(z.magie){const f=GLUT[z.nr%3],r=W*.1*q.k*(1+.08*Math.sin(g.t*30));for(let i=5;i>0;i--){const t=P(b-(ziel-puppe(z))*i*.022,Math.min(1.05,u+i*.035),.17);c.globalAlpha=.16;c.fillStyle=f[0];c.beginPath();c.arc(t.x,t.y,W*.1*t.k*(1-i*.1),0,7);c.fill()}c.globalAlpha=1;const h=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r*1.9);h.addColorStop(0,f[1]);h.addColorStop(.35,f[0]);h.addColorStop(.6,f[2]+'aa');h.addColorStop(1,f[2]+'00');c.fillStyle=h;c.beginPath();c.arc(q.x,q.y,r*1.9,0,7);c.fill();return}
  schatten(P(b,u).x,P(b,u).y,W*.03*q.k,.3);c.lineCap='round';
  if(messer){c.save();c.translate(q.x,q.y);c.rotate(g.t*22);const l=W*.115*q.k;c.fillStyle='#eef3f8';c.beginPath();c.moveTo(0,-l);c.lineTo(l*.24,-l*.1);c.lineTo(-l*.24,-l*.1);c.closePath();c.fill();c.strokeStyle='#2a2f36';c.lineWidth=1.4;c.stroke();c.fillStyle='#5a3a1c';c.fillRect(-l*.13,-l*.1,l*.26,l*.72);c.restore();return}
  c.strokeStyle='#3a2412';c.lineWidth=Math.max(3,W*.024*q.k);c.beginPath();c.moveTo(n.x,n.y);c.lineTo(q.x,q.y);c.stroke();for(const w of[-1,1]){c.strokeStyle='#e9e2d0';c.lineWidth=Math.max(2,W*.018*q.k);c.beginPath();c.moveTo(n.x,n.y);c.lineTo(n.x+w*W*.036*q.k,n.y-W*.02*q.k);c.stroke()}
  const l=W*.046*q.k;c.fillStyle='#e8edf3';c.strokeStyle='#23282f';c.lineWidth=1.4;c.beginPath();c.moveTo(q.x,q.y+l);c.lineTo(q.x+l*.75,q.y-l*.7);c.lineTo(q.x-l*.75,q.y-l*.7);c.closePath();c.fill();c.stroke();
 }
 function zeichne(dt){
  c.save();if(wackel>0&&!ruhig)c.translate(Math.sin(g.t*70)*wackel*9,Math.cos(g.t*55)*wackel*6);boden();
  const sort=[...g.ziele].sort((a,b)=>(b.flug??9)-(a.flug??9));
  for(const z of sort)if(z.flug!=null){const p=1-z.flug/z.gesamt,a=Math.round(70+110*p).toString(16).padStart(2,'0');for(const b of z.bahnen)streifen(b,b,(z.magie?'#8a4be0':'#d8382a')+a,z.magie?'#e3ccff':'#ffd0c4')}
  for(const z of sort)if(z.flug==null){const q=P(puppe(z),1,.13),h=P(g.x,0,.16);c.setLineDash([7,7]);c.lineDashOffset=-g.t*40;c.strokeStyle=z.magie?'#d9b8ff':'#ffd36a';c.lineWidth=2.5;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(h.x,h.y);c.stroke();c.setLineDash([])}
  PUPPEN.forEach((b,i)=>{const z=g.ziele.find(z=>z.puppe===i&&(z.flug==null||z.gesamt-z.flug<.25)),q=P(b,1),spannt=z&&z.flug==null?1-z.ziel/z.zielGesamt:0,stoss=z&&z.flug!=null?1-(z.gesamt-z.flug)/.25:0;schatten(q.x,q.y,W*.06);
   bild(i===1&&s.magie?'magie':'armbrust',q.x,q.y+3-stoss*4,W*.2*(1+spannt*.12),1);
   if(z&&z.flug==null){const y=q.y-W*.2*(i===1&&s.magie?1.86:1.52);c.strokeStyle='#0009';c.lineWidth=5;c.beginPath();c.arc(q.x,y,W*.02,0,7);c.stroke();c.strokeStyle=z.magie?'#d9b8ff':'#ffd36a';c.lineWidth=4;c.beginPath();c.arc(q.x,y,W*.02,-Math.PI/2,-Math.PI/2+Math.PI*2*spannt);c.stroke()}
   if(stoss>0){c.globalAlpha=stoss;c.fillStyle=z.magie?'#f3e6ff':'#fff3c8';c.beginPath();c.arc(q.x,q.y-W*.12,W*.06*(1.4-stoss),0,7);c.fill();c.globalAlpha=1}});
  for(const z of sort)if(z.flug!=null&&z.flug/z.gesamt>.12)geschoss(z);
  const fall=Math.max(0,g.kistenNeu-g.t);for(const b of g.kisten){const q=P(b,0);schatten(q.x,q.y,W*.08);bild(b%2?'fass':'kiste',q.x,q.y+4-fall*fall*W*2.4,W*.165)}
  for(const f of stecken){f.t+=dt;const q=P(f.b,-.02+f.o);c.globalAlpha=Math.max(0,1-f.t/1.6);c.strokeStyle='#3a2412';c.lineWidth=4;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x+5+Math.sin(f.t*40)*3*Math.max(0,1-f.t*3),q.y-W*.07);c.stroke();c.strokeStyle='#e9e2d0';c.lineWidth=5;c.beginPath();c.moveTo(q.x+4,q.y-W*.055);c.lineTo(q.x+5,q.y-W*.07);c.stroke();c.globalAlpha=1}stecken=stecken.filter(f=>f.t<1.6);
  const q=P(g.x,0);schatten(q.x,q.y,W*.075);
  if(g.rollt>0){const u=1-g.rollt/ROLLZEIT;bild('kugel',q.x,q.y-W*.085-Math.sin(u*Math.PI)*W*.07,W*.19,1,g.richtung<0,g.richtung*u*Math.PI*2,true)}
  else{const atmen=ruhig?0:Math.sin(g.t*5)*.012,hart=rot>0?.03:0;bild('bereit',q.x+(g.ruhe>.12?Math.sin(g.t*60)*3:0),q.y+5,W*(.215+atmen+hart),rot>0&&Math.floor(g.t*16)%2?.5:1)}
  for(const z of sort)if(z.flug!=null&&z.flug/z.gesamt<=.12)geschoss(z);
  for(const p of staub){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;c.globalAlpha=Math.max(0,1-p.t/p.l)*.8;c.fillStyle=p.f;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}c.globalAlpha=1;staub=staub.filter(p=>p.t<p.l);
  c.restore();if(rot>0){const v=c.createRadialGradient(W/2,H/2,W*.25,W/2,H/2,W*.85);v.addColorStop(0,'#c0201000');v.addColorStop(1,'rgba(200,30,16,'+Math.min(.75,rot)+')');c.fillStyle=v;c.fillRect(0,0,W,H)}
  if(ruf){ruf.t+=dt;const a=Math.max(0,1-ruf.t/.9);if(!a)ruf=null;else{c.globalAlpha=a;c.font='700 '+Math.round(W*.062)+'px Georgia,serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#1a0f07';c.strokeText(ruf.s,W/2,H*.56-ruf.t*30);c.fillStyle=ruf.f;c.fillText(ruf.s,W/2,H*.56-ruf.t*30);c.globalAlpha=1}}
  c.fillStyle='#0006';c.fillRect(0,0,W,5);c.fillStyle='#e7c06a';c.fillRect(0,0,W*(g.vorbei+g.treffer)/s.schuesse,5);
  const l='♥'.repeat(HERZEN-g.treffer)+'♡'.repeat(g.treffer);if(herz.textContent!==l){herz.textContent=l;herz.setAttribute('aria-label',(HERZEN-g.treffer)+' von '+HERZEN+' Leben')}
 }
 function melde(){for(const e of g.neu.splice(0)){const q=P(g.x,0);
  if(e.art==='rolle'){ton('rolle');wolke(q.x,q.y,9,kulisse?'#8d7c6a':'#d9c08a');sage('')}
  else if(e.art==='versperrt'){ton('stoss');const k=P(g.bahn+e.richtung,0);if(g.bahn+e.richtung>=0&&g.bahn+e.richtung<BAHNEN)wolke(k.x,k.y-20,5,'#c59a62');ruf={s:'Versperrt!',f:'#ffcf8a',t:0};sage('Dort ist kein freies Feld. Rolle zur anderen Seite.')}
  else if(e.art==='knapp'){hoch++;if(!ruhig)langsam=.16;ruf={s:'Knapp!',f:'#8ff0ff',t:0}}
  else if(e.art==='ziel')ton(e.magie?'laden':'spannen');else if(e.art==='schuss')ton(e.magie?'magie':'schuss');
  else if(e.art==='finte'){ton('finte');ruf={s:'Finte!',f:'#e6d3ff',t:0}}
  else if(e.art==='vorbei'){ton('vorbei');for(const b of e.bahnen){const k=P(b,-.02);if(e.magie)wolke(k.x,k.y,16,['#ff9a3c','#7fd6ff','#c79bff'][(g.vorbei+g.treffer)%3],130);else if(!messer)stecken.push({b,o:0,t:0});else wolke(k.x,k.y,5,'#dfe6ee',90)}}
  else if(e.art==='treffer'){ton('treffer');rot=.8;wackel=1;wolke(q.x,q.y-40,14,e.magie?'#c79bff':'#d9b45a',150);ruf={s:'Getroffen!',f:'#ff9a86',t:0};sage(g.treffer===1&&stufe===1?'Zu früh zählt nicht: Die Puppe zielt mit. Warte, bis deine Bahn rot wird, dann roll.':'Getroffen. Warte den Schuss ab, dann roll auf eine freie Bahn.')}
  else if(e.art==='kisten'){g.kistenNeu=g.t+.35;ton('kisten')}
  else if(e.art==='ende'){ende=true;laeuft=false;box.dataset.vroState=g.status;ton(g.status==='passed'?'fertig':'verloren');tasten.replaceChildren();sage(g.status==='passed'?onFertig(g):onDaneben(g)||'Dreimal getroffen. Atme durch und versuche es noch einmal.');reihe.replaceChildren();if(g.status!=='passed'&&onNochmal)reihe.append(btn('Noch einmal',()=>{dispose();onNochmal()},'nochmal'));reihe.append(btn('Weiter',()=>{dispose();onBack()},'weiter',g.status==='passed'?'pri':'ghost'));reihe.querySelector('button').focus({preventScroll:true})}}}
 const los=r=>{if(laeuft&&!pause)rolle(g,r);melde()};
 const schleife=now=>{if(!root.isConnected||!aktiv()){dispose();return}frame=win.requestAnimationFrame(schleife);let dt=letzte?Math.min(.1,(now-letzte)/1000):0;letzte=now;if(pause)return;
  if(langsam>0){langsam-=dt;dt*=.35}wackel=Math.max(0,wackel-dt*3);rot=Math.max(0,rot-dt*1.6);
  if(laeuft){rest+=dt;while(rest>=STEP&&laeuft){rest-=STEP;schritt(g);if(g.neu.length)melde()}}else if(!ende)g.t+=dt;
  zeichne(dt);if(ende&&!staub.length&&!stecken.length&&!ruf&&rot<=0){win.cancelAnimationFrame(frame);frame=0}};
 // a swipe counts as soon as its direction is clear, a tap by the half of the field
 let start=null;feld.addEventListener('pointerdown',e=>{if(!laeuft)return;e.preventDefault();start={x:e.clientX,y:e.clientY,id:e.pointerId};feld.setPointerCapture?.(e.pointerId)});
 feld.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;const w=e.clientX-start.x;if(Math.abs(w)>16){start=null;los(Math.sign(w))}});
 feld.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;start=null;const r=feld.getBoundingClientRect();los(e.clientX<r.left+r.width/2?-1:1)});feld.addEventListener('pointercancel',()=>{start=null});feld.addEventListener('contextmenu',e=>e.preventDefault());
 for(const [r,t] of[[-1,'◀ Links rollen'],[1,'Rechts rollen ▶']]){const b=btn(t,()=>{},r<0?'links':'rechts','ghost');b.disabled=true;b.addEventListener('pointerdown',e=>{e.preventDefault();los(r)});b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();los(r)}});tasten.append(b)}
 const taste=e=>{if(!laeuft||e.repeat)return;const r={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1}[e.key];if(r){e.preventDefault();los(r)}};d.addEventListener('keydown',taste);
 const versteckt=()=>{pause=d.hidden;letzte=0;start=null};d.addEventListener('visibilitychange',versteckt);const mass=()=>{groesse();if(!frame&&!tot)zeichne(0)};win.addEventListener('resize',mass);let tot=false;
 function dispose(){tot=true;laeuft=false;if(frame)win.cancelAnimationFrame(frame);frame=0;d.removeEventListener('keydown',taste);d.removeEventListener('visibilitychange',versteckt);win.removeEventListener('resize',mass);box.dataset.vroState??='zu'}
 const auftakt=el('div','vro-start');auftakt.append(el('b',null,s.text),el('span','small','Die Puppe zielt mit, wohin du auch gehst. Erst wenn deine Bahn rot oder violett wird, ist geschossen: Dann wische oder tippe zur freien Seite.'));const lb=btn('Los!',()=>{auftakt.remove();laeuft=true;letzte=0;box.dataset.vroState='spielt';for(const b of tasten.children)b.disabled=false;reihe.replaceChildren();sage('')},'los','pri');lb.disabled=true;auftakt.append(lb);feld.append(auftakt);
 reihe.append(btn('Lieber nicht',()=>{dispose();onBack()},'zurueck','ghost'));sage('Drei Treffer beenden die Lektion.');box.dataset.vroState='bereit';
 fertigGeladen.then(()=>{if(tot)return;groesse();lb.disabled=false;frame=win.requestAnimationFrame(schleife)});
 return{dispose,get runde(){return g}};
}
