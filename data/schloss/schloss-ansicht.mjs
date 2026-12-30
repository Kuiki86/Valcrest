// View of the Lock & Seal Engine (decision 147): a side cut through the lock, and the rune circles of a seal.
// Everything on the canvas shows the real state of the round in schloss.mjs; nothing here decides anything.
import {TAU,ROEM,MECH,MAGIE,FEDERN,KREISE,runde,weiter,druecke,loslassen,teil,fortschritt,imSpalt,runeAn,zielAn,winkel,sprung,waechterAn,steinFarbe,FARB_FRIST,schlickAn,SCHLICK,lauererAn,LAUERER,wandAn,streifeAn,zeitlupe,abbruch,LABYRINTH,TOR_VORHER,WAECHTER} from './schloss.mjs';
import {herz} from '../spiele/gefuehl.mjs';
// the lock always has five chambers; locks with fewer pins have blind inserts in the others
const KAMMERN=[[],[2],[1,3],[1,2,3],[0,1,3,4],[0,1,2,3,4]];
// where circle i (and its inner track or lane) is drawn once the rings have settled
export const bahnRadius=(p,i,bahn=0)=>{const n=p.kreise.length;if(p.kreise[i].art==='labyrinth')return[230,172,114,40][bahn];return 230-58*(i-(n<=3?0:Math.max(0,Math.min(i-1,n-3)))+bahn)};
export const kammerX=(i,n)=>280+((KAMMERN[n]||KAMMERN[5])[i]-2)*72;
// the lock itself is modelled and rendered for the game (tools/schloss-3d): plate, moving parts, door behind it
let teile=null;function bilder(win){if(teile)return teile;const t=teile={fertig:false};let n=3;for(const k of ['platte','teile','tuer']){const b=t[k]=new win.Image();b.onload=()=>{if(!--n)t.fertig=true};b.onerror=()=>{if(teile===t)teile=null};b.src=new URL('./schloss-'+k+'.webp',import.meta.url).href}return t}
// the seal in the same manner (tools/siegel-3d): plate with gold setting and petrol enamel, and a sheet of six cells
let siegelBild=null;function siegelBilder(win){if(siegelBild)return siegelBild;const t=siegelBild={fertig:false};let n=3;for(const k of ['platte','fassung','teile']){const b=t[k]=new win.Image();b.onload=()=>{if(!--n)t.fertig=true};b.onerror=()=>{if(siegelBild===t)siegelBild=null};b.src=new URL('./siegel-'+k+'.webp',import.meta.url).href}return t}
const W=560,H=560,INK='#1a110a',GOLD='#e7c06a',CYAN='#8ff0ff';
const CSS=`.vsl{display:flex;flex-direction:column;gap:8px}.vsl p{margin:0}.vsl canvas{display:block;margin:0 auto;width:min(100%,52dvh,560px);aspect-ratio:1;border:1px solid #a88b58;border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer;outline-offset:2px}.vsl-kopf{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.vsl-info{min-height:2.7em}.vsl .row button{min-height:44px;flex:1 1 130px}`;
// six angular signs, drawn as strokes in a square from -1 to 1
const ZEICHEN=[[[0,-1,0,1],[0,-.5,.7,-1],[0,.1,.7,-.4]],[[-.6,-1,-.6,1],[.6,-1,.6,1],[-.6,-.3,.6,.3]],[[0,-1,-.7,0],[-.7,0,0,1],[0,1,.7,0],[.7,0,0,-1]],[[-.6,1,0,-1],[0,-1,.6,1],[-.35,.2,.35,.2]],[[-.7,-1,.7,1],[.7,-1,-.7,1],[0,-1,0,1]],[[-.5,-1,-.5,1],[-.5,-1,.6,-.4],[.6,-.4,-.5,.2],[-.5,.2,.6,1]]];
export function mountSchloss(root,{p,titel='Schloss',spruch='',hilfe=0,fort=null,grenze=0,ton=()=>{},aktiv=()=>true,zweiterWeg=null,gespuer=0,lesen=0,zeit=null,fehlerName='Fehler',verlorenText='Das Schloss klemmt. Atme durch und fang noch einmal an.',onFehler=null,onTeil=()=>{},onOffen=()=>'',onNochmal=null,onBack=()=>{}}){
 const d=root.ownerDocument,win=d.defaultView,calm=!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(t,f,id,cls)=>{const b=el('button',cls,t);b.type='button';b.dataset.vsl=id;b.addEventListener('click',f);return b};
 let g=runde(p,{hilfe,fort,grenze}),t=0,frame=0,letzte=0,pause=false,ende=null,wahl=Math.max(0,g.stifte.findIndex(s=>!s.fest)),zu=null,aus=false,bahn=0,farbe=0,ringA=0,kr=null,rr=null,koppelT=9,zeiger=null,funken=[],blitz=0,ruettel=0,dreh=0,offenT=0,gelesen='';const an=[],glanz=p.stifte.map(()=>0),tasten=new Set();
 const box=el('div','vsl'),stil=el('style');stil.textContent=CSS;root.replaceChildren(stil,box);box.dataset.vslState='spielt';
 if(spruch)box.append(el('p',null,spruch));
 if(lesen>0&&p.kreise.length>1)box.append(el('p','small mute vsl-folge','Runenlesen: '+p.kreise.map(q=>KREISE[q.art].name).join(' · ')));
 const kopf=el('div','vsl-kopf small mute'),links=el('span'),rechts=el('span');kopf.append(links,rechts);const cv=el('canvas');cv.tabIndex=0;cv.setAttribute('role','application');const info=el('p','vsl-info');info.setAttribute('role','status');const reihe=el('div','row');box.append(kopf,cv,info,reihe);
 const k=Math.min(2,win.devicePixelRatio||1);cv.width=W*k;cv.height=H*k;let c=cv.getContext('2d');
 // the host may add a consequence to a mistake (a broken pick) and end the round with it
 let schluss='';const patzer=(art,text)=>{const f=onFehler?.(art,g);sage(text+(f?.text?' '+f.text:''));if(f?.ende){schluss=f.text;abbruch(g)}};
 let zeitKnopf=null;const dehne=()=>{if(ende||!zeit||g.lupe>0||pause)return;if(zeit.los()){zeitlupe(g,zeit.dauer);ton('zeit')}zeigeZeit()};
 const zeigeZeit=()=>{if(!zeitKnopf)return;const an=g.lupe>0;if(zeitKnopf.disabled!==an){zeitKnopf.disabled=an;zeitKnopf.textContent=an?'Die Zeit dehnt sich …':zeit.name}};
 const knoepfe=()=>{reihe.replaceChildren();zeitKnopf=null;if(!ende&&zeit)reihe.append(zeitKnopf=btn(zeit.name,dehne,'zeit','ghost'));if(ende&&onNochmal&&ende==='verloren')reihe.append(btn('Noch einmal',()=>{dispose();onNochmal()},'nochmal'));if(!ende&&zweiterWeg)reihe.append(btn(zweiterWeg.name,()=>{dispose();zweiterWeg.los()},'wuerfel','ghost'));reihe.append(btn(ende==='offen'?'Weiter':'Aufhören',()=>{dispose();onBack(ende)},'zurueck',ende==='offen'?'':'ghost'))};knoepfe();
 const sage=s=>{if(s!==gelesen){gelesen=s;info.textContent=s}};
 function erklaere(){if(ende)return;if(teil(g)==='kreise'){const q=p.kreise[g.kreis];sage((g.k.je?'':''+(q.art==='waechter'||q.art==='labyrinth'?'':'Ziehe den Kristall auf seiner Bahn. '))+KREISE[q.art].text+(q.farben?' Neue Farbe im Stein? Tippe auf ihn oder mit dem zweiten Finger.':'')+(q.streifen?' Wächter und Strahlen werfen dich eine Bahn zurück.':q.lauerer?' Glüht eine Bucht rot auf, verlass sie: Gleich trifft sie ein Strahl.':'')+(q.schlick?' Violetter Schlick bremst.':''))}else sage(gelesenStift>=0?FEDERN[p.stifte[gelesenStift].art]+' Lass los, wenn die Fuge des Stifts die Scherlinie trifft.':'Kammer halten, der Stift steigt. Loslassen, wenn seine Fuge auf der hellen Linie liegt.')}
 let gelesenStift=-1;
 // once all pins hold, the seal is what the player looks at; when it breaks, the lock comes back and its bolt slides
 const amSiegel=()=>p.kreise.length>0&&g.stifte.every(s=>s.fest),BRUCH=1.5,riegelT=()=>ende==='offen'?Math.max(0,offenT-(p.kreise.length&&!nurRiegel?BRUCH:0)):0;let nurRiegel=false;
 function beschrifte(){const kr=p.kreise.length,st=p.stifte.length;links.textContent=[st?'Mechanisch '+ROEM[p.mech]+' · '+MECH[p.mech].name:'',kr?'Magisch '+ROEM[p.magie]+' · '+MAGIE[p.magie].name:''].filter(Boolean).join(' | ');
  const a=teil(g)==='kreise'?'Kreis '+(g.kreis+1)+' von '+kr+': '+KREISE[p.kreise[g.kreis].art].name:st&&!amSiegel()?'Stifte '+g.stifte.filter(s=>s.fest).length+' von '+st:'Kreise '+g.kreis+' von '+kr;rechts.textContent=a+(grenze?' · '+fehlerName+' '+g.fehler+' von '+grenze:'');cv.setAttribute('aria-label',titel+'. '+a+'. '+(teil(g)==='kreise'?'Pfeiltasten links und rechts bewegen den Kristall, hoch und runter wechseln Bahn oder Bucht.'+(p.kreise[g.kreis].farben?' Die Leertaste wechselt die Farbe.':''):'Pfeiltasten wählen die Kammer, die Leertaste halten hebt den Stift.'))}

 // ---- static layers, painted once
 const flaeche=mal=>{const e=d.createElement('canvas');e.width=W*k;e.height=H*k;const x=e.getContext('2d');x.scale(k,k);mal(x);return e};
 let samen=7;const zufall=()=>{samen=samen*16807%2147483647;return samen/2147483647};
 const verlauf=(x,x0,y0,x1,y1,...s)=>{const v=x.createLinearGradient(x0,y0,x1,y1);s.forEach((f,i)=>v.addColorStop(i/(s.length-1),f));return v};
 const kratzer=(x,n,x0,y0,w,h,f)=>{x.save();x.strokeStyle=f;for(let i=0;i<n;i++){x.globalAlpha=.05+zufall()*.13;x.lineWidth=.5+zufall()*1.1;const a=x0+zufall()*w,b=y0+zufall()*h,l=8+zufall()*46,q=(zufall()-.5)*.5;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(q)*l,b+Math.sin(q)*l);x.stroke()}x.restore()};
 const niete=(x,a,b,r=6)=>{const v=x.createRadialGradient(a-r*.4,b-r*.4,.5,a,b,r);v.addColorStop(0,'#fff0c0');v.addColorStop(.5,'#b98a3e');v.addColorStop(1,'#4d3212');x.fillStyle=v;x.strokeStyle=INK;x.lineWidth=1.2;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.stroke()};
 const SY=312,HUB=112,ZW=50,OB=108,kx=i=>kammerX(i,p.stifte.length),bild=p.stifte.length?bilder(win):null;
 const kasten=!p.stifte.length?null:flaeche(x=>{
  x.fillStyle=verlauf(x,0,0,0,H,'#3a2818','#1d130b');x.fillRect(0,0,W,H);for(let i=0;i<7;i++){x.fillStyle=i%2?'#00000022':'#ffd59a08';x.fillRect(0,i*82,W,80);x.fillStyle='#0006';x.fillRect(0,i*82+80,W,2)}kratzer(x,90,0,0,W,H,'#e0b070');
  x.save();x.shadowColor='#000c';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle=verlauf(x,30,40,530,500,'#d9b469','#9a7134','#c79a4c','#6d4a1e');x.beginPath();x.roundRect(34,38,492,470,26);x.fill();x.restore();x.strokeStyle=INK;x.lineWidth=3;x.stroke();
  x.strokeStyle='#ffe9b0a0';x.lineWidth=1.5;x.beginPath();x.roundRect(41,45,478,456,20);x.stroke();kratzer(x,150,44,48,470,450,'#3a2408');kratzer(x,60,44,48,470,450,'#fff6d8');
  for(const [a,b] of [[60,64],[500,64],[60,482],[500,482]])niete(x,a,b,8);
  // the plug below the shear line: colder iron, with the keyway cut into it
  x.fillStyle=verlauf(x,0,SY,0,SY+168,'#aab0b4','#6e7478','#8b9195','#43484c');x.beginPath();x.roundRect(78,SY,436,168,[0,0,16,16]);x.fill();x.strokeStyle=INK;x.lineWidth=2.4;x.stroke();kratzer(x,110,80,SY+4,430,160,'#111');kratzer(x,50,80,SY+4,430,160,'#fff');
  x.fillStyle=verlauf(x,0,SY+112,0,SY+150,'#0c0806','#2a1d12');x.beginPath();x.roundRect(34,SY+112,470,40,[0,10,10,0]);x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke();
  p.stifte.forEach((s,i)=>{const a=kx(i);x.fillStyle=verlauf(x,a-ZW/2,0,a+ZW/2,0,'#070403','#2c2016','#2c2016','#070403');x.beginPath();x.roundRect(a-ZW/2,78,ZW,SY+36,6);x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke();
   x.fillStyle=verlauf(x,a-ZW/2,66,a+ZW/2,86,'#ffe7a8','#9c7030','#573a14');x.beginPath();x.roundRect(a-ZW/2-4,68,ZW+8,16,5);x.fill();x.stroke()})});
 const M=280,RA=[230,172,114];
 // more than three circles do not fit side by side: solved ones move out to the rim as golden bands, the next ones move up
 const ringZiel=()=>{const n=p.kreise.length;if(n<=3||g.kreis>=n)return n<=3?0:ringA;return p.kreise[g.kreis].art==='labyrinth'?g.kreis:Math.max(0,Math.min(g.kreis-1,n-3))};
 ringA=ringZiel();
 const R=i=>{const u=i-ringA;if(p.kreise.length<=3)return RA[i];if(u<0)return 230+16.5*Math.min(1,-u);return 230-58*u};
 const siegel=!p.kreise.length?null:flaeche(x=>{const v=x.createRadialGradient(M,M,20,M,M,400);v.addColorStop(0,'#2b2a4a');v.addColorStop(.55,'#171528');v.addColorStop(1,'#0a0810');x.fillStyle=v;x.fillRect(0,0,W,H);for(let i=0;i<130;i++){x.globalAlpha=.1+zufall()*.4;x.fillStyle='#cfe4ff';x.beginPath();x.arc(zufall()*W,zufall()*H,.4+zufall()*1.1,0,TAU);x.fill()}x.globalAlpha=1;
  const scheibe=(r,f)=>{const u=x.createRadialGradient(M-r*.4,M-r*.5,r*.1,M,M,r);f.forEach((q,i)=>u.addColorStop(i/(f.length-1),q));x.fillStyle=u;x.beginPath();x.arc(M,M,r,0,TAU);x.fill()};
  x.save();x.shadowColor='#000';x.shadowBlur=26;scheibe(266,['#8d7440','#5a4522','#2f2210']);x.restore();x.strokeStyle='#d8b766';x.lineWidth=2;x.beginPath();x.arc(M,M,262,0,TAU);x.stroke();
  for(let i=0;i<72;i++){const a=i/72*TAU,l=i%6?5:10;x.strokeStyle='#e9cf90';x.globalAlpha=i%6?.4:.8;x.lineWidth=i%6?1:2;x.beginPath();x.moveTo(M+Math.cos(a)*260,M+Math.sin(a)*260);x.lineTo(M+Math.cos(a)*(260-l),M+Math.sin(a)*(260-l));x.stroke()}x.globalAlpha=1;
  scheibe(248,['#34304f','#1f1c33','#131020']);for(const r of [201,143,85]){x.strokeStyle='#c9a65a';x.lineWidth=2.4;x.beginPath();x.arc(M,M,r,0,TAU);x.stroke();x.strokeStyle='#0008';x.lineWidth=1;x.beginPath();x.arc(M,M,r-2.4,0,TAU);x.stroke()}
  for(const r of RA)for(let i=0;i<24;i++){const a=(i+.5)/24*TAU;x.save();x.translate(M+Math.cos(a)*r,M+Math.sin(a)*r);x.rotate(a+Math.PI/2);x.globalAlpha=.13;zeichen(x,(i*5+r)%6,5,'#e9d6a0',1.2);x.restore()}});
 function zeichen(x,n,s,f,b){x.strokeStyle=f;x.lineWidth=b;x.lineCap='round';x.beginPath();for(const [a,e,q,w] of ZEICHEN[n%6]){x.moveTo(a*s,e*s);x.lineTo(q*s,w*s)}x.stroke()}
 const glut=(x,y,r,f,a=1)=>{c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';const v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,f);v.addColorStop(1,'transparent');c.fillStyle=v;c.fillRect(x-r,y-r,2*r,2*r);c.restore()};
 const spruehe=(x,y,n,f,v=150)=>{if(calm)n=Math.min(4,n);for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());funken.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,t:.35+Math.random()*.5,f:f[i%f.length],r:1+Math.random()*2.2})}};

 // ---- the side cut
 function feder(a,y0,y1,s,laut){const n=s.art==='hart'?9:s.art==='zaeh'?6:7,b=ZW*.34,f={weich:['#dfe5ea','#7d868e'],hart:['#f2dba0','#8a6424'],zaeh:['#c98a5e','#5f3620'],zitter:['#cfeaff','#5b86ad'],kerbe:['#dfe5ea','#7d868e']}[s.art],w=s.art==='hart'?5:s.art==='zitter'?2.6:3.6;c.lineCap='round';c.lineJoin='round';
  for(const [q,z] of [[w+2.6,INK],[w,f[1]],[w*.42,f[0]]]){c.strokeStyle=z;c.lineWidth=q;c.beginPath();for(let i=0;i<=n*2;i++){const y=y0+(y1-y0)*i/(n*2),x=a+(i%2?b:-b)+(laut?Math.sin(t*70+i)*laut:0);c[i?'lineTo':'moveTo'](x,y)}c.stroke()}}
 function metall(a,y,h,f,rund){const b=ZW/2-5;c.fillStyle=verlauf(c,a-b,0,a+b,0,...f);c.strokeStyle=INK;c.lineWidth=1.8;c.beginPath();if(rund){c.moveTo(a-b,y);c.lineTo(a+b,y);c.lineTo(a+b,y+h-b*.7);c.quadraticCurveTo(a+b*.6,y+h,a,y+h);c.quadraticCurveTo(a-b*.6,y+h,a-b,y+h-b*.7);c.closePath()}else c.roundRect(a-b,y,2*b,h,3);c.fill();c.stroke()}
 function maleStifte(dt){if(bild.fertig){box.dataset.vslOptik='3d';return maleSchloss(dt)}c.drawImage(kasten,0,0,W,H);const h=g.halte,auf=Math.min(1,riegelT()*1.6);
  // bolt on the right: slides back when the lock opens
  c.save();c.fillStyle=verlauf(c,0,196,0,252,'#e6eaec','#8b9296','#3f4447');c.strokeStyle=INK;c.lineWidth=2.4;c.beginPath();c.roundRect(500-auf*70,196,58,56,6);c.save();c.beginPath();c.rect(527-auf*0,180,40,90);c.clip();c.beginPath();c.roundRect(500-auf*70,196,58,56,6);c.fill();c.stroke();c.restore();c.restore();
  p.stifte.forEach((s,i)=>{const z=g.stifte[i],a=kx(i),x=z.fest?s.mitte:z.x,fuge=SY+(s.mitte-x)*HUB,lang=118-s.mitte*HUB,drin=!z.fest&&imSpalt(s,z.x,g.tol)&&(h===i),fall=z.fest?Math.min(14,(glanz[i]?1-glanz[i]:1)*14):0;glanz[i]=Math.max(0,glanz[i]-dt*1.8);
   const laut=h===i&&s.art==='zitter'&&!calm?1.4:0;feder(a,86,fuge-46,s,laut);
   metall(a,fuge-46,44,z.fest?['#7a5a20','#ffe9a8','#d9a63f','#6b4812']:['#4a5054','#e9eef0','#9aa2a7','#33383b']);if(s.art==='kerbe'){c.fillStyle='#120c07';for(const q of [-1,1]){c.beginPath();c.moveTo(a+q*(ZW/2-4),fuge-32);c.lineTo(a+q*(ZW/2-13),fuge-24);c.lineTo(a+q*(ZW/2-4),fuge-16);c.fill()}}
   metall(a,fuge+fall,lang,['#6a3f14','#ffd890','#c98a35','#5a3410'],true);
   if(drin){glut(a,SY,ZW*1.2,'#ffe9a0',.85);blitz=Math.max(blitz,.2)}
   // brackets at the shear line show how exact it has to be; rank III goes without them
   const o=s.zone*g.tol*HUB;c.strokeStyle=z.fest?'#fff2b8':drin?'#fffbe0':'#ffd97a';c.lineWidth=z.fest||drin?5:2.6;c.globalAlpha=z.fest||drin?1:.85;c.beginPath();c.moveTo(a-ZW/2-3,SY);c.lineTo(a+ZW/2+3,SY);c.stroke();c.globalAlpha=1;
   if((p.mech<3||gespuer>2)&&!z.fest){c.lineWidth=2;c.strokeStyle='#ffe6a8c0';for(const q of [-1,1]){const u=a+q*(ZW/2+1);c.beginPath();c.moveTo(u+q*4,SY-o);c.lineTo(u,SY-o);c.lineTo(u,SY+o);c.lineTo(u+q*4,SY+o);c.stroke()}}
   if(z.fest){c.fillStyle='#2f7a3a';c.strokeStyle='#f4ffe4';c.lineWidth=2;c.beginPath();c.arc(a,SY+72,11,0,TAU);c.fill();c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(a-5,SY+72);c.lineTo(a-1,SY+76);c.lineTo(a+6,SY+67);c.stroke();if(glanz[i])glut(a,SY,70*glanz[i]+20,'#fff0b0',glanz[i])}});
  if(!ende){const a=kx(wahl),y=SY+186+(calm?0:Math.sin(t*4)*3);c.fillStyle='#fff0c0';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(a,y-10);c.lineTo(a+11,y+6);c.lineTo(a-11,y+6);c.closePath();c.fill();c.stroke()}
  // the pick follows the pin it carries; the wrench turns with every pin that holds
  const i=h>=0?h:wahl,s=p.stifte[i],z=g.stifte[i],sp=kx(i),unten=h>=0?SY+(s.mitte-z.x)*HUB+118-s.mitte*HUB:SY+134,hy=SY+140+(h>=0?z.x*9:0);dreh+=((g.stifte.filter(q=>q.fest).length/p.stifte.length)*.32-dreh)*Math.min(1,dt*5);
  if(!ende)for(const [w,f] of [[9,INK],[6,'#8c949a'],[2,'#f3f7f9']]){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-10,hy+20);c.lineTo(Math.max(40,sp-46),hy);c.lineTo(sp-14,hy-2);c.quadraticCurveTo(sp-4,hy-2,sp,Math.min(hy-4,unten+3));c.stroke()}
  c.save();c.translate(92,SY+146);c.rotate(dreh);for(const [w,f] of [[11,INK],[7.5,'#a9793a'],[2.4,'#ffe3a0']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(0,62);c.lineTo(-54,70);c.stroke()}c.restore();
  if(auf){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=auf*.8;c.fillStyle=verlauf(c,0,SY-26,0,SY+26,'transparent','#ffe28a','transparent');c.fillRect(40,SY-26,480,52);c.restore()}}

 // ---- the rendered lock. Sheet coordinates are canvas units times two.
 const FEDER={weich:0,kerbe:0,hart:1,zaeh:2,zitter:3},teil3d=(x,y,w,h,dx,dy,dw=w,dh=h)=>c.drawImage(bild.teile,x*2,y*2,w*2,h*2,dx,dy,dw,dh);
 function draht(pfad,stark,hell){c.lineCap='round';c.lineJoin='round';c.save();c.translate(3,5);c.strokeStyle='#0009';c.lineWidth=stark+1;pfad();c.stroke();c.restore();for(const [w,f,v] of [[1,'#0e0c0b',0],[.8,'#4b4f53',0],[.5,'#9aa1a6',-.09],[.18,hell,-.2]]){c.save();c.translate(v*stark,v*stark);c.strokeStyle=f;c.lineWidth=stark*w;pfad();c.stroke();c.restore()}}
 function maleSchloss(dt){const h=g.halte,auf=Math.min(1,riegelT()*1.6),sanft=auf*auf*(3-2*auf),n=p.stifte.length,belegt=KAMMERN[n]||KAMMERN[5];
  c.drawImage(bild.tuer,0,0,W,H);if(!calm){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.05+.03*Math.sin(t*7.3)*Math.sin(t*2.9);c.fillStyle='#ff9a40';c.fillRect(0,0,W,H);c.restore()}
  // the latch looks out behind the plate and slides back when the lock opens
  teil3d(308,38,158,64,390-sanft*66,201);c.save();c.shadowColor='#000d';c.shadowBlur=20;c.shadowOffsetX=9;c.shadowOffsetY=13;c.drawImage(bild.platte,0,0,W,H);c.restore();
  c.fillStyle=verlauf(c,46,0,140,0,'#000c','#0007');c.fillRect(47,SY+107,68,33);
  for(let i=0;i<5;i++)if(!belegt.includes(i))teil3d(508,210,52,322,280+(i-2)*72-26,108);
  p.stifte.forEach((s,i)=>{const z=g.stifte[i],a=kx(i),x=z.fest?s.mitte:z.x,fuge=SY+(s.mitte-x)*HUB,lang=118-s.mitte*HUB,drin=!z.fest&&h===i&&imSpalt(s,z.x,g.tol),fall=z.fest?Math.min(14,(glanz[i]?1-glanz[i]:1)*14):0;glanz[i]=Math.max(0,glanz[i]-dt*1.8);
   const laut=h===i&&s.art==='zitter'&&!calm?Math.sin(t*70)*1.3:0,fy=OB+6,fl=fuge-46-fy,q=fl>205?[12,244]:fl>140?[262,170]:[438,112];
   teil3d(77+FEDER[s.art]*50,q[0],46,q[1],a-23+laut,fy,46,fl);teil3d(17,(s.art==='kerbe'?80:20)+(z.fest?120:0),46,44,a-23,fuge-46);
   const sp=Math.max(8,lang-14);teil3d(17,270,46,15,a-23,fuge+fall);teil3d(17,360-sp,46,sp,a-23,fuge+fall+14,46,lang-14);
   // the bore swallows the light at its sides and top
   c.fillStyle=verlauf(c,a-25,0,a+25,0,'#000d','#0003','#0000','#0004','#000d');c.fillRect(a-25,OB+7,50,SY+110-OB);c.fillStyle=verlauf(c,0,OB+8,0,OB+76,'#000b','#0000');c.fillRect(a-25,OB+8,50,68);
   if(z.fest||drin){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=z.fest?.3+glanz[i]*.5:.55;c.fillStyle=verlauf(c,0,SY-40,0,SY+40,'#0000',z.fest?'#d9962e':'#ffe9a0','#0000');c.fillRect(a-25,SY-40,50,80);c.restore();if(drin){glut(a,SY,64,'#ffe9a0',.8);blitz=Math.max(blitz,.12)}}
   // the shear line runs on across the bore; the brackets show how exact it has to be, rank III goes without them
   c.lineCap='butt';c.lineWidth=z.fest||drin?4.5:2;c.strokeStyle=z.fest?'#ffe08a':drin?'#fffbe0':'#e2ac4c';c.globalAlpha=z.fest||drin?1:.8;c.beginPath();c.moveTo(a-25,SY);c.lineTo(a+25,SY);c.stroke();c.globalAlpha=1;
   if((p.mech<3||gespuer>2)&&!z.fest){const o=s.zone*g.tol*HUB;for(const [w,f] of [[4,'#000a'],[2,'#ffe6a8']]){c.lineWidth=w;c.strokeStyle=f;for(const v of [-1,1]){const u=a+v*24;c.beginPath();c.moveTo(u-v*6,SY-o);c.lineTo(u,SY-o);c.lineTo(u,SY+o);c.lineTo(u-v*6,SY+o);c.stroke()}}}
   // a feeling for locks: which spring it is, then where a false notch would hold
   if(gespuer>1&&s.art==='kerbe'&&!z.fest){const y=SY+(s.mitte-s.halt)*HUB;c.fillStyle='#ff6a4a';c.strokeStyle=INK;c.lineWidth=1.5;for(const v of [-1,1]){c.beginPath();c.moveTo(a+v*14,y);c.lineTo(a+v*25,y-7);c.lineTo(a+v*25,y+7);c.closePath();c.stroke();c.fill()}}
   if(gespuer>0&&!z.fest){c.save();c.translate(a,OB+3);c.fillStyle='#17110b';c.strokeStyle='#ffd98a';c.lineWidth=1.8;c.beginPath();c.arc(0,0,12,0,TAU);c.fill();c.stroke();c.strokeStyle=s.art==='kerbe'&&gespuer>1?'#ff8a6a':'#ffe9b8';c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.beginPath();const w=s.art==='kerbe'&&gespuer<2?'weich':s.art;
    if(w==='weich'){c.moveTo(-7,1);c.quadraticCurveTo(-3.5,-6,0,1);c.quadraticCurveTo(3.5,8,7,1)}else if(w==='hart')for(const v of [-4.5,0,4.5]){c.moveTo(-6,v);c.lineTo(6,v)}else if(w==='zaeh'){c.moveTo(-7,5);c.lineTo(-2.5,5);c.lineTo(-2.5,0);c.lineTo(2.5,0);c.lineTo(2.5,-5);c.lineTo(7,-5)}else if(w==='zitter'){c.moveTo(-7,3);c.lineTo(-4,-5);c.lineTo(-1,5);c.lineTo(2,-5);c.lineTo(5,5);c.lineTo(7,-1)}else{c.moveTo(-6,-6);c.lineTo(-1,0);c.lineTo(-6,6);c.moveTo(6,-6);c.lineTo(1,0);c.lineTo(6,6)}c.stroke();c.restore()}
   if(z.fest){c.fillStyle='#24602f';c.strokeStyle='#ffe9a8';c.lineWidth=1.6;c.beginPath();c.arc(a,SY+34,8.5,0,TAU);c.fill();c.stroke();c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(a-4,SY+34);c.lineTo(a-1,SY+37);c.lineTo(a+4.5,SY+30);c.stroke();if(glanz[i])glut(a,SY,70*glanz[i]+20,'#fff0b0',glanz[i])}});
  if(!ende){const a=kx(wahl),y=SY+160+(calm?0:Math.sin(t*4)*2);c.fillStyle='#ffe3a0';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(a,y-9);c.lineTo(a+11,y+6);c.lineTo(a-11,y+6);c.closePath();c.stroke();c.fill()}
  // the pick follows the pin it carries; the wrench turns with every pin that holds
  const i=h>=0?h:wahl,s=p.stifte[i],z=g.stifte[i],sp=kx(i),unten=h>=0?SY+118-z.x*HUB:SY+126,hy=SY+130+(h>=0?z.x*4:0);dreh+=(g.stifte.filter(q=>q.fest).length/n*.3-dreh)*Math.min(1,dt*5);
  c.save();c.translate(66,SY+134);c.rotate(dreh);teil3d(336,428,104,112,-94,-2);c.restore();
  if(!ende)draht(()=>{c.beginPath();c.moveTo(-10,hy+13);c.lineTo(60,hy+2);c.lineTo(sp-20,hy);c.quadraticCurveTo(sp-3,hy,sp-1,Math.min(hy-5,unten+12));c.lineTo(sp,Math.min(hy-7,unten+3))},7,'#ffffff');
  if(auf){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=auf*.75;c.fillStyle=verlauf(c,0,SY-24,0,SY+24,'transparent','#ffd97a','transparent');c.fillRect(44,SY-24,472,48);c.restore();glut(280,SY,230,'#ffb84a',.3*auf)}
  // always on top: the seal at the end of the cylinder. Its stone sleeps while the pins are worked, one light burns for every circle that is solved;
  // when all are, only the spent, cracked stone is left
  if(p.kreise.length){const x=480,y=370,k=p.kreise.length,puls=calm?.6:.55+.3*Math.sin(t*1.7),tot=g.kreis>=k;teil3d(tot?436:346,296,68,68,x-36,y-36,72,72);glut(x,y,34,'#2f8cff',.3+puls*.35);
   c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';if(tot)for(const [w,f,o] of [[3,'#1a5cff',.5],[1.1,'#c8f2ff',.6+puls*.4]]){c.strokeStyle=f;c.globalAlpha=o;c.lineWidth=w;c.beginPath();for(const l of [[[-3,-15],[1,-6],[-4,0],[2,6],[-1,15]],[[-4,0],[-14,4]],[[1,-6],[12,-9]],[[2,6],[11,9]]])l.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.stroke()}
   for(let i=0;i<k;i++){const a=Math.PI/2+(i-(k-1)/2)*.62,u=Math.cos(a)*43,v=Math.sin(a)*43;c.globalAlpha=1;c.fillStyle='#0b1c3a';c.beginPath();c.arc(u,v,4.4,0,TAU);c.fill();if(i>=g.kreis)continue;c.fillStyle='#a8eaff';c.beginPath();c.arc(u,v,2.6,0,TAU);c.fill();glut(u,v,11,'#4fb8ff',.7)}c.restore()}}

 // ---- the stone in the middle: own cut, eight sides. Its facets catch a slowly moving light, brighten with every circle and drift apart when the seal opens.
 const SR=p.kreise.length?Math.min(134,RA[Math.min(3,p.kreise.length)-1]-31):0,ST=SR*.71,eck=(r,i)=>[Math.cos((i+.5)*TAU/8)*r,Math.sin((i+.5)*TAU/8)*r];
 const FACETTEN=[];for(let i=0;i<8;i++){const T=eck(ST*.5,i),T2=eck(ST*.5,i+1),A=eck(ST*.79,i+.5),A0=eck(ST*.79,i-.5),O=eck(ST,i),O2=eck(ST,i+1);
  for(const [q,steil] of [[[[0,0],T,T2],.12],[[T,T2,A],.5],[[T,A,O,A0],.72],[[O,O2,A],1]]){const x=q.reduce((u,v)=>u+v[0],0)/q.length,y=q.reduce((u,v)=>u+v[1],0)/q.length;FACETTEN.push({q,x,y,a:Math.atan2(y,x),steil,eigen:zufall(),innen:steil===.12})}}
 const BLAU=[[6,18,92],[16,58,186],[34,116,236],[84,190,255],[214,248,255]];
 // every colour has its own sign, so that nobody has to tell them apart by hue
 const FARBEN=[{name:'Blau',k:'#5ab8ff',hell:'#8ff0ff',pal:BLAU,glut:'#55c8ff'},{name:'Bernstein',k:'#ffa838',hell:'#ffe08a',pal:[[78,24,4],[164,66,8],[232,124,22],[255,192,84],[255,242,204]],glut:'#ffa030'},{name:'Grün',k:'#4fd884',hell:'#b8ffcc',pal:[[4,48,34],[10,104,68],[28,166,102],[112,234,160],[224,255,234]],glut:'#40e890'}];
 let PAL=BLAU,steinGlut='#55c8ff';const blau=v=>{v=Math.max(0,Math.min(.999,v))*(PAL.length-1);const i=Math.floor(v),f=v-i;return'rgb('+PAL[i].map((q,j)=>Math.round(q+(PAL[i+1][j]-q)*f)).join()+')'};
 const marke=(x,y,n,b,f='#ffffff',rand='#0a0a18')=>{c.save();c.translate(x,y);c.lineJoin='round';c.beginPath();if(n===0){c.moveTo(0,-b);c.lineTo(b*.8,0);c.lineTo(0,b);c.lineTo(-b*.8,0);c.closePath()}else if(n===1){c.moveTo(0,-b);c.lineTo(b*.95,b*.72);c.lineTo(-b*.95,b*.72);c.closePath()}else c.arc(0,0,b*.82,0,TAU);c.strokeStyle=rand;c.lineWidth=b*.55;c.stroke();c.strokeStyle=f;c.lineWidth=b*.24;c.stroke();c.restore()};
 const fassung=!SR?null:flaeche(x=>{x.translate(M,M);const ring=(r,b,...f)=>{const v=x.createLinearGradient(-r*.7,-r,r*.7,r);f.forEach((q,i)=>v.addColorStop(i/(f.length-1),q));x.strokeStyle=v;x.lineWidth=b;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()};
  x.save();x.shadowColor='#000c';x.shadowBlur=18;x.shadowOffsetY=5;ring(SR*.89,SR*.22,'#fff3c0','#e0ae48','#9a6a1e','#f3cf74','#6b4410');x.restore();
  ring(SR*.995,SR*.035,'#6b4410','#fff0b4','#a8741f','#fff0b4');ring(SR*.785,SR*.045,'#5a380c','#ffeaa0','#7a5116','#ffe594');
  for(const r of [SR*1.012,SR*.765]){x.strokeStyle=INK;x.lineWidth=1.4;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()}
  const m=Math.round(SR*.5);for(let i=0;i<m;i++){const a=i/m*TAU,u=Math.cos(a)*SR*.955,w=Math.sin(a)*SR*.955,r=SR*.026;const v=x.createRadialGradient(u-r*.4,w-r*.4,.2,u,w,r);v.addColorStop(0,'#fffbe2');v.addColorStop(.55,'#d9a63f');v.addColorStop(1,'#6b4410');x.fillStyle=v;x.beginPath();x.arc(u,w,r,0,TAU);x.fill()}
  // the dark bed under the stone
  const v=x.createRadialGradient(0,0,2,0,0,SR*.76);v.addColorStop(0,'#1b3f86');v.addColorStop(1,'#060a22');x.fillStyle=v;x.beginPath();x.arc(0,0,SR*.762,0,TAU);x.fill()});
 function glanzstern(x,y,r,a){if(a<=0)return;c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(.35);c.fillStyle='#ffffff';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-r*(i%2?.62:1));c.lineTo(r*.07,0);c.lineTo(-r*.07,0);c.fill()}c.restore();glut(x,y,r*.55,'#cfefff',a*.8)}
 function maleFassung(){if(sb.fertig){const q=SR*560/250;c.save();c.shadowColor='#000c';c.shadowBlur=16;c.shadowOffsetY=5;c.drawImage(sb.fassung,M-q/2,M-q/2,q,q);c.restore()}else c.drawImage(fassung,0,0,W,H);}
 function maleStein(o,ladung){const zeit=calm?0:t,licht=-2.2+Math.sin(zeit*.35)*.55,weg=1-(1-o)*(1-o);c.save();c.translate(M,M);
  // signs engraved in the gold; those of solved circles glow
  const n=p.kreise.length,z=n*2;for(let j=0;j<z;j++){const a=j/z*TAU-Math.PI/2+TAU/z/2,an=ende==='offen'||j%n<g.kreis;c.save();c.rotate(a+Math.PI/2);c.translate(0,-SR*.862);c.shadowColor=an?'#bff4ff':'transparent';c.shadowBlur=an?10:0;zeichen(c,p.kreise[j%n].rune+j,SR*.05,an?'#0d4a78':'#3a2408',SR*.034);zeichen(c,p.kreise[j%n].rune+j,SR*.05,an?'#d8fbff':'#7a5316',SR*.017);c.restore()}
  if(o)glut(0,0,ST*(1+weg*1.5),'#9fe6ff',.95);
  for(const f of FACETTEN){const hell=Math.cos(f.a-licht)*f.steil*.36+(f.innen?.5:.42)+(f.eigen-.5)*.34+Math.sin(zeit*(.5+f.eigen*.6)+f.eigen*20)*.07+ladung*.17-f.y/ST*.12;
   c.save();c.globalAlpha=1-weg*.35;c.translate(f.x*weg*(.5+f.eigen*.4),f.y*weg*(.5+f.eigen*.4));if(weg){c.translate(f.x,f.y);c.rotate((f.eigen-.5)*weg*1.1);c.scale(1-weg*.22,1-weg*.22);c.translate(-f.x,-f.y)}
   c.beginPath();f.q.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();const v=c.createLinearGradient(f.x-ST*.25,f.y-ST*.25,f.x+ST*.25,f.y+ST*.25);v.addColorStop(0,blau(hell+.13));v.addColorStop(1,blau(hell-.13));c.fillStyle=v;c.fill();c.strokeStyle=f.innen?'#bfeaff20':'#d8f6ff40';c.lineWidth=f.innen?.8:1.1;c.stroke();c.restore()}
  if(!o){// deep glow, a curved reflection over the upper half, two glints that take turns
   glut(0,ST*.12,ST*(.45+ladung*.5),steinGlut,.25+ladung*.5);c.save();c.beginPath();for(let i=0;i<8;i++)c[i?'lineTo':'moveTo'](...eck(ST,i));c.closePath();c.clip();c.globalAlpha=.2;const v=c.createLinearGradient(0,-ST,0,ST*.1);v.addColorStop(0,'#ffffff');v.addColorStop(1,'#ffffff00');c.fillStyle=v;c.beginPath();c.ellipse(-ST*.12,-ST*.72,ST*1.15,ST*.72,-.18,0,TAU);c.fill();c.restore();
   const u=zeit*.55;glanzstern(...eck(ST*.5,4),ST*.36,calm?.7:Math.max(0,Math.sin(u*TAU/2.4)));glanzstern(...eck(ST*.79,.5),ST*.42,calm?.7:Math.max(0,Math.sin(u*TAU/2.4+Math.PI)))}
  // eight claws hold the stone and let go when the seal opens
  for(let i=0;i<8;i++){const [x,y]=eck(ST*(1.03+weg*.2),i);c.save();c.translate(x,y);c.rotate(Math.atan2(y,x)+Math.PI/2);if(sb.fertig){zelle(6,SR*.3*(1-weg*.35));c.restore();continue}const b=SR*.05,h=SR*.085*(1-weg*.35),v=c.createLinearGradient(-b,0,b,0);for(const [q,f] of [[0,'#7a5116'],[.35,'#fff3c4'],[.65,'#e2b14c'],[1,'#5a380c']])v.addColorStop(q,f);c.fillStyle=v;c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.roundRect(-b,-h*.7,2*b,h*1.75,b);c.fill();c.stroke();c.restore()}
  c.restore()}

 // ---- the seal
 const auf=(r,a)=>[M+Math.cos(a)*r,M+Math.sin(a)*r];
 const sb=p.kreise.length?siegelBilder(win):null,zelle=(i,g,x=-g/2,y=-g/2)=>c.drawImage(sb.teile,i%4*210,Math.floor(i/4)*210,210,210,x,y,g,g),toene=new Map();
 // the crystal is rendered without colour; every tint is mixed once and kept
 const getoent=f=>{let e=toene.get(f);if(!e){e=d.createElement('canvas');e.width=e.height=210;const x=e.getContext('2d'),m=()=>x.drawImage(sb.teile,0,0,210,210,0,0,210,210);m();x.globalCompositeOperation='multiply';x.fillStyle=f;x.fillRect(0,0,210,210);x.globalCompositeOperation='lighter';x.globalAlpha=.42;x.fillRect(0,0,210,210);x.globalCompositeOperation='screen';x.globalAlpha=.42;m();x.globalAlpha=1;x.globalCompositeOperation='destination-in';m();toene.set(f,e)}return e};
 // a soft edge around the current path in stacked strokes; blurring whole rings every frame is far too slow on small devices
 const saum=(f,b)=>{c.save();c.setLineDash([]);c.strokeStyle=f;for(const [w,al] of [[2.3,.07],[1.6,.1],[1,.15],[.5,.2]]){c.globalAlpha=al;c.lineWidth=b*w;c.stroke()}c.restore()};
 // a band with soft edges along a track, and a rounded golden ring: both are radial gradients, so nothing shows steps
 const klar=(f,al)=>f+Math.round(Math.max(0,Math.min(1,al))*255).toString(16).padStart(2,'0');
 const bogen=(r,b,stops,a0=0,a1=TAU,rund=false)=>{const v=c.createRadialGradient(M,M,Math.max(0,r-b/2),M,M,r+b/2);for(const [q,f] of stops)v.addColorStop(q,f);c.save();c.setLineDash([]);c.strokeStyle=v;c.lineWidth=b;c.lineCap=rund?'round':'butt';c.beginPath();c.arc(M,M,r,a0,a1);c.stroke();c.restore()};
 const weich=(r,b,f,al,a0,a1)=>bogen(r,b,[[0,klar(f,0)],[.2,klar(f,al*.3)],[.38,klar(f,al*.85)],[.5,klar(f,al)],[.62,klar(f,al*.85)],[.8,klar(f,al*.3)],[1,klar(f,0)]],a0,a1);
 let lichtRing=null;const goldring=(r,b,a0,a1)=>{const rund=a0!==undefined;bogen(r+1,b+7,[[0,'#00000000'],[.3,'#000000a0'],[.7,'#000000a0'],[1,'#00000000']],a0,a1);bogen(r,b,[[0,'#2c1a07'],[.14,'#7a5320'],[.36,'#d9ad5a'],[.5,'#ffeeba'],[.64,'#c8963f'],[.88,'#6b4517'],[1,'#241505']],a0,a1,rund);
  if(!lichtRing){lichtRing=c.createLinearGradient(M-r*.7,M-r*.8,M+r*.7,M+r*.8);lichtRing.addColorStop(0,'#fff4d050');lichtRing.addColorStop(.45,'#00000000');lichtRing.addColorStop(1,'#1a0d0296')}c.save();c.strokeStyle=lichtRing;c.lineWidth=b;c.lineCap=rund?'round':'butt';c.beginPath();c.arc(M,M,r,a0??0,a1??TAU);c.stroke();c.restore()};
 // whatever stands still is painted once on a sheet of its own and only painted again when its key changes
 let blatt=null,blattKey='';const ruhend=(key,mal)=>{if(blattKey!==key){blattKey=key;blatt||=flaeche(()=>{});const vorn=c;c=blatt.getContext('2d');c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);try{mal()}finally{c=vorn}}c.drawImage(blatt,0,0,W,H)};
 // the groove that fills with light while a circle is being solved
 const rinne=r=>{goldring(r,12);bogen(r,6.5,[[0,'#120b04'],[.3,'#04161c'],[.7,'#04161c'],[1,'#3a2509']])},rille=(r,u)=>{if(u>.004){const a=-Math.PI/2,e=a+TAU*Math.min(1,u);weich(r,24,'#5fe4ff',.55,a,e);bogen(r,5,[[0,'#2bb7e0'],[.5,'#f2ffff'],[1,'#2bb7e0']],a,e,true)}};
 function kristall(x,y,a,f,al=1){if(sb.fertig){glut(x,y,44,f,al);c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(a+Math.PI/2);c.drawImage(getoent(f),-37,-37,74,74);c.restore();return}c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(a+Math.PI/2);c.scale(.86,.86);c.shadowColor=f;c.shadowBlur=18;const v=verlauf(c,-14,-20,14,20,'#ffffff',f,'#1c4f86');c.fillStyle=v;c.beginPath();for(const [i,q] of [[0,-25],[14,-8],[11,13],[0,24],[-11,13],[-14,-8]].entries())c[i?'lineTo':'moveTo'](q[0],q[1]);c.closePath();c.fill();c.shadowBlur=0;c.strokeStyle='#f4ffff';c.lineWidth=1.5;c.stroke();c.globalAlpha=al*.65;c.beginPath();for(const [m,n] of [[[0,-25],[0,24]],[[-14,-8],[14,-8]],[[0,-8],[11,13]],[[0,-8],[-11,13]]]){c.moveTo(...m);c.lineTo(...n)}c.stroke();c.restore()}
 const NISCHE=29;
 // an armoured eye that looks where it goes
 function auge(x,y,w,vor,nahe,gr){glut(x,y,38*gr,'#ff5a2a',.8);c.save();c.translate(x,y);c.rotate(w+(vor>0?Math.PI/2:-Math.PI/2));c.scale(gr,gr);if(sb.fertig){zelle(1,64);if(nahe)glut(4,0,22,'#ffd070',.9);c.restore();return}c.fillStyle=verlauf(c,-20,-20,20,20,'#ffd08a','#c2542a','#4a1410');c.strokeStyle=nahe?'#fff0b0':'#ffb878';c.lineWidth=1.8;c.beginPath();c.moveTo(24,0);c.lineTo(8,-14);c.lineTo(-10,-20);c.lineTo(-5,-9);c.lineTo(-22,-8);c.lineTo(-14,0);c.lineTo(-22,8);c.lineTo(-5,9);c.lineTo(-10,20);c.lineTo(8,14);c.closePath();c.fill();c.stroke();c.fillStyle='#1a0805';c.beginPath();c.ellipse(4,0,10,8,0,0,TAU);c.fill();c.fillStyle=nahe?'#fff0a0':'#ff9a4a';c.beginPath();c.arc(6,0,5,0,TAU);c.fill();c.fillStyle='#200';c.fillRect(5,-4.5,2,9);c.restore()}
 function maleWache(q,z,r,dt){const ort=w=>q.start+q.dreh*w,da=calm?0:t;
  // arrows on the track show the only way allowed
  for(let i=0;i<24;i++){const a=ort(i/24*TAU+(da*.16)%(TAU/24)),[x,y]=auf(r,a),d=((a-z.a)*q.dreh%TAU+TAU)%TAU;c.save();c.translate(x,y);c.rotate(a+q.dreh*Math.PI/2);c.globalAlpha=d<1.2?.95-d*.5:.28;c.strokeStyle='#bfe0ff';c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-4,-6);c.lineTo(3,0);c.lineTo(-4,6);c.stroke();c.restore()}
  for(const f of q.schlick||[])schlick(r,ort(f.a),f,z.t,28);
  if(z.weg>.02){c.save();const a0=ort(0),a1=ort(z.weg);weich(r,34,'#8ff0ff',.42,Math.min(a0,a1),Math.max(a0,a1));c.restore()}
  // the bays: niches in the outer edge, with a lamp that burns green once visited
  q.buchten.forEach((b,i)=>{const a=ort(b),[x,y]=auf(r+NISCHE,a),besucht=b<=z.weg+.01,hier=z.bucht===i,nah=!hier&&z.bucht<0&&Math.abs(b-z.weg)<=WAECHTER.bucht;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);if(sb.fertig)zelle(besucht?5:4,74,-37,-37);c.fillStyle=sb.fertig?'#0000':besucht?'#17452f':'#23305c';c.strokeStyle=sb.fertig?'#0000':INK;c.lineWidth=7;c.beginPath();c.moveTo(-21,16);c.lineTo(-21,-2);c.arc(0,-2,21,Math.PI,0);c.lineTo(21,16);c.fill();c.stroke();c.strokeStyle=hier||nah?'#fff3b8':sb.fertig?'#0000':'#e0b456';c.lineWidth=hier||nah?5:3.6;c.stroke();if(nah){c.fillStyle='#fff3b8';const u=calm?0:Math.sin(t*9)*3;c.beginPath();c.moveTo(0,-12-u);c.lineTo(8,-1-u);c.lineTo(-8,-1-u);c.fill()}
   if(i===0){c.fillStyle='#ffe9a8';c.fillRect(-2,-20,4,17);c.beginPath();c.moveTo(2,-20);c.lineTo(15,-15);c.lineTo(2,-10);c.fill()}
   if(!sb.fertig){c.fillStyle=besucht?'#8df0a0':'#6a5a30';c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();c.arc(0,-24,4.5,0,TAU);c.fill();c.stroke()}c.restore();if(besucht)glut(...auf(r+NISCHE+24,a),14,'#7dffa0',.7)});
  (q.lauerer||[]).forEach((_,j)=>maleLauerer(q,lauererAn(q,j,z.t),r));
  // guards
  for(const w of waechterAn(q,z.t)){const [x,y]=auf(r,w),vor=-q.dreh,nahe=z.bucht<0&&Math.abs(winkel(w-z.a))<.9;c.save();c.globalCompositeOperation='lighter';const v=c.createRadialGradient(x,y,8,x,y,r*.62);v.addColorStop(0,nahe?'#ff7a4acc':'#ff8a3a88');v.addColorStop(1,'transparent');c.fillStyle=v;c.beginPath();c.arc(M,M,r+15,w,w+vor*.55,vor<0);c.arc(M,M,r-15,w+vor*.55,w,vor>0);c.fill();c.restore();
   auge(x,y,w,vor,nahe,1.14)}
  kr=kr===null?r+NISCHE:kr+((z.bucht>=0?r+NISCHE:r)-kr)*Math.min(1,dt*16);const [x,y]=auf(kr,z.a);if(!z.schutz||calm||Math.sin(t*40)>-.2)kristall(x,y,z.a,z.bucht>=0?'#9ff5c0':'#5ab8ff');if(!z.je&&!calm){c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.beginPath();c.arc(x,y,28+Math.sin(t*5)*5,0,TAU);c.stroke()}}
 // mire: violet and bubbling while it holds, a dotted outline while it sleeps, flickering just before it wakes
 function schlick(r,a,f,zt,b){const s=schlickAn(f,zt),bald=!s.an&&s.bis<SCHLICK.vorher,da=calm?0:t;c.save();c.lineCap='butt';if(s.an){const w=calm?0:Math.sin(da*5)*.012,q=b*.5/r*.8,al=Math.min(1,s.bis*4);bogen(r,b+4,[[0,'#2a0d4000'],[.12,klar('#2a0d40',.9*al)],[.32,klar('#6a2a9c',.92*al)],[.5,klar('#a558e0',.92*al)],[.7,klar('#5a2288',.92*al)],[.9,klar('#220a35',.9*al)],[1,'#220a3500']],a-f.halb-w+q,a+f.halb+w-q,true);
   for(let i=0;i<9;i++){const u=calm?.5:(da*(.5+i%3*.17)+i*.37)%1,x=auf(r+((i*7)%5-2)*b*.17,a-f.halb*.9+f.halb*1.8*((i*.618)%1));c.globalAlpha=(1-u)*.9;c.strokeStyle='#f0c8ff';c.lineWidth=1.5;c.beginPath();c.arc(...x,1.5+u*5,0,TAU);c.stroke()}}
  else{c.strokeStyle='#c890ff';c.globalAlpha=bald?(calm?.8:.5+.45*Math.sin(da*26)):.32;c.lineWidth=bald?3:1.8;c.setLineDash([3,6]);for(const v of [-1,1]){c.beginPath();c.arc(M,M,r+v*b*.46,a-f.halb,a+f.halb);c.stroke()}}
  c.restore()}
 function linse(x,y,a,zielt,feuer){c.save();c.translate(x,y);c.rotate(a);if(sb.fertig){zelle(2,56);if(feuer)glut(-3,0,16,'#fff4e0',1);c.restore();if(zielt||feuer)glut(x,y,30,'#ff3a3a',.8);return}c.fillStyle=verlauf(c,-16,-16,16,16,'#8a8f9c','#3a3d48','#15161d');c.strokeStyle=zielt||feuer?'#ff9a8a':'#c9a65a';c.lineWidth=2;c.beginPath();c.moveTo(-19,0);c.lineTo(-5,-15);c.lineTo(16,-20);c.lineTo(11,0);c.lineTo(16,20);c.lineTo(-5,15);c.closePath();c.fill();c.stroke();c.fillStyle='#16060a';c.beginPath();c.arc(-3,0,8.5,0,TAU);c.fill();c.fillStyle=feuer?'#fff4e0':zielt?'#ff5a4a':'#9a2430';c.beginPath();c.arc(-3,0,feuer?6.5:5,0,TAU);c.fill();c.restore();if(zielt||feuer)glut(x,y,26,'#ff3a3a',.7)}
 // lurker: a hooded lens on the rim. It travels, takes aim while the bay glows, then fires into it.
 function maleLauerer(q,l,r){const a=q.start+q.dreh*l.weg,[x,y]=auf(254,a),ziel=q.start+q.dreh*q.buchten[l.ziel],[bx,by]=auf(r+NISCHE,ziel),zielt=l.phase==='zielt',feuer=l.phase==='feuert',da=calm?0:t;
  if(lesen>1&&l.phase==='fahrt'&&l.bis<1){c.save();c.strokeStyle='#ffb09a';c.globalAlpha=.75;c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.arc(bx,by,30,0,TAU);c.stroke();c.restore()}
  if(zielt){const u=l.bis/LAUERER.zielt;glut(bx,by,40,'#ff2a3a',.45+(1-u)*.5);c.save();c.strokeStyle='#ff5a5a';c.globalAlpha=.55+(calm?.2:.4*Math.sin(da*(14+20*(1-u))));c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(bx,by);c.stroke();c.lineWidth=3;c.globalAlpha=.95;c.strokeStyle='#ffd0c0';c.beginPath();c.arc(bx,by,18+u*20,0,TAU);c.stroke();c.restore()}
  if(feuer){const l2=Math.hypot(bx-x,by-y)+10;c.save();c.translate(x,y);c.rotate(Math.atan2(by-y,bx-x));c.globalCompositeOperation='lighter';const z=calm?0:Math.sin(da*41)*2;for(const [w,h,al] of [[30+z,'#ff1a2a',.35],[17+z,'#ff6a3a',.7],[7,'#fff0d8',1]]){c.strokeStyle=h;c.globalAlpha=al;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(l2,0);c.stroke()}fleck(l2,0,34,30,'#ff8a4a',.9);fleck(l2,0,13,13,'#ffffff',.9);c.restore();if(!calm&&Math.random()<.5)funken.push({x:bx,y:by,vx:(Math.random()-.5)*190,vy:(Math.random()-.5)*190,t:.25+Math.random()*.25,f:'#ffc89a',r:1.5})}
  linse(x,y,a,zielt,feuer)}
 // the labyrinth: three lanes, turning walls whose gaps lead inwards, bars across the lanes
 function maleLabyrinth(q,z,dt){const WR=[201,143,88],da=calm?0:t,knapp=z.siegel<.3;c.save();if(!sb.fertig){c.fillStyle='#051218';c.beginPath();c.arc(M,M,246,0,TAU);c.fill()}
  RA.forEach((r,j)=>{for(const f of q.schlick[j])schlick(r,f.a,f,z.t,j===2?38:42)});
  WR.forEach((w,j)=>{const luecken=wandAn(q,j,z.t).map(a=>winkel(a)).sort((a,b)=>a-b),h=q.waende[j].halb*g.tol,dran=j===z.bahn;luecken.forEach((a,i)=>{const von=a+h,bis=(luecken[i+1]??luecken[0]+TAU)-h;goldring(w,11,von+.02,bis-.02);if(knapp)weich(w,26,'#ff7a3a',.4,von,bis)});
   for(const a of luecken){for(const s of [-1,1])glut(...auf(w,a+s*h),dran?22:12,'#7fe9ff',dran?1:.5);if(dran)for(let i=0;i<3;i++){const u=calm?i/3:(da*1.1+i/3)%1,[x,y]=auf(w+20-u*40,a);c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.globalAlpha=Math.sin(u*Math.PI);c.strokeStyle='#c8f8ff';c.lineWidth=3.4;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-8,-4);c.lineTo(0,4);c.lineTo(8,-4);c.stroke();c.restore()}}});
  q.riegel.forEach((l,j)=>{for(const a of l){const b=j===2?20:23,[x1,y1]=auf(RA[j]-b,a),[x2,y2]=auf(RA[j]+b,a);if(sb.fertig){const [u,v]=auf(RA[j],a);c.save();c.translate(u,v);c.rotate(a);const e=(b*2+7)*1.1;zelle(7,e,-e/2,-e/2);c.restore()}else for(const [w,f] of [[15,INK],[11,'#5d6470'],[6,'#a9b0bc'],[2,'#ffffff']]){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}const [x,y]=auf(RA[j],a);glut(x,y,15,'#ff8a4a',.8);if(!sb.fertig){c.fillStyle='#ffd08a';c.beginPath();c.arc(x,y,3.4,0,TAU);c.fill()}}});
  c.restore();
  // lurkers fire straight through all lanes; the thin line shows where, before it happens
  q.lauerer.forEach((_,j)=>{const l=lauererAn(q,j,z.t),a=l.weg,[x,y]=auf(256,a),zielt=l.phase==='zielt',feuer=l.phase==='feuert',L2=256-SR*1.02;if(lesen>1&&l.phase==='fahrt'&&l.bis<1){const b=q.orte[l.ziel];c.save();c.strokeStyle='#ffb09a';c.globalAlpha=.7;c.lineWidth=2;c.setLineDash([4,7]);c.beginPath();c.moveTo(...auf(250,b));c.lineTo(...auf(SR*1.04,b));c.stroke();c.restore()}
    if(zielt||feuer){c.save();c.translate(x,y);c.rotate(a+Math.PI);c.lineCap='round';if(zielt){const u=l.bis/LAUERER.zielt;const v=c.createLinearGradient(0,-30,0,30);v.addColorStop(0,'#ff2a3a00');v.addColorStop(.5,'#ff2a3a');v.addColorStop(1,'#ff2a3a00');c.fillStyle=v;c.globalAlpha=.3+(1-u)*.35;c.fillRect(0,-30,L2,60);c.strokeStyle='#ff6a6a';c.lineWidth=2.4;c.globalAlpha=.6+(calm?.2:.4*Math.sin(da*(14+20*(1-u))));c.beginPath();c.moveTo(0,0);c.lineTo(L2,0);c.stroke();c.strokeStyle='#ffd0c0';c.globalAlpha=.8;c.lineWidth=2;for(const v of [-1,1]){c.beginPath();c.moveTo(0,v*(24+u*14));c.lineTo(L2,v*(24+u*14));c.stroke()}}
    else{c.globalCompositeOperation='lighter';const b=calm?0:Math.sin(da*41)*3;{const h=32+b,v=c.createLinearGradient(0,-h,0,h);for(const [q,f] of [[0,'#ff1a2a00'],[.25,'#ff2a2a60'],[.4,'#ff6a3ad0'],[.47,'#fff0d8'],[.53,'#fff0d8'],[.6,'#ff6a3ad0'],[.75,'#ff2a2a60'],[1,'#ff1a2a00']])v.addColorStop(q,f);c.fillStyle=v;c.fillRect(6,-h,L2-6,2*h)}fleck(L2,0,30,34,'#ff8a4a',.9)}c.restore()}linse(x,y,a,zielt,feuer)});
  // guards on patrol, with a trace of the stretch they keep to
  for(const s of q.streifen){const r=RA[s.bahn],w=streifeAn(s,z.t),vor=Math.cos(s.puls*z.t+s.phase)>0?1:-1,nahe=z.bahn===s.bahn&&Math.abs(winkel(w-z.a))<.8,gr=[1.05,.95,.85][s.bahn];c.save();c.strokeStyle='#ff9a5a';c.globalAlpha=.3;c.lineWidth=2;c.setLineDash([2,7]);c.beginPath();c.arc(M,M,r,s.mitte-s.weite,s.mitte+s.weite);c.stroke();c.restore();auge(...auf(r,w),w,vor,nahe,gr)}
  const rz=z.bahn>2?SR*.6:RA[z.bahn];kr=kr===null?rz:kr+(rz-kr)*Math.min(1,dt*14);const [x,y]=auf(kr,z.a);if(knapp)glut(M,M,SR*1.5,'#ff5a2a',.25+(calm?.2:.2*Math.sin(da*9)));if(!z.schutz||calm||Math.sin(t*40)>-.2)kristall(x,y,z.a,'#6ac4ff');if(!z.je&&!calm){c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.beginPath();c.arc(x,y,28+Math.sin(t*5)*5,0,TAU);c.stroke()}}
 // ---- beam and muzzle flash, drawn along the x axis: the crystal sits at 0, the stone is hit at e
 const fleck=(x,y,rx,ry,f,al)=>{if(al<=0||rx<=0)return;c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha=Math.min(1,al);const v=c.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,f);v.addColorStop(.45,f+'88');v.addColorStop(1,f+'00');c.fillStyle=v;c.fillRect(-1,-1,2,2);c.restore()};
 function strahl(e){c.globalCompositeOperation='lighter';c.lineCap='round';const m=9;for(const [w,h,al] of [[14,'#3fd8b0',.18],[6,'#7fe8c8',.4],[2,'#ffffff',.95]]){c.strokeStyle=h;c.globalAlpha=al;c.lineWidth=w;c.beginPath();c.moveTo(0,0);for(let i=1;i<=m;i++){const u=i/m;c.lineTo(e*u,calm||i===m?0:Math.sin(t*23+i*2.1)*4.2*Math.sin(u*Math.PI))}c.stroke()}
  // where the beam hits: a short spray that never stands still
  fleck(e,0,24,20,'#c8ffe8',.8);c.strokeStyle='#e4ffc8';c.lineWidth=1.6;for(let i=0;i<8;i++){const q=calm?.6:(t*3.1+i*.37)%1,a=Math.PI+(i-3.5)*.36+Math.sin(i*5+Math.floor(calm?0:t*3.1+i*.37)*2.3)*.25;c.globalAlpha=1-q;c.beginPath();c.moveTo(e+Math.cos(a)*(4+q*14),Math.sin(a)*(4+q*14));c.lineTo(e+Math.cos(a)*(9+q*25),Math.sin(a)*(9+q*25));c.stroke()}}
 function muendung(e,seit){const zeit=calm?0:t,stoss=calm?1:1+.75*Math.exp(-seit*7),L=Math.min(128,Math.max(40,e*.86))*stoss,B=Math.min(31,12+L*.147)*stoss,zuck=n=>calm?0:Math.sin(zeit*17+n*2.4)*.5+Math.sin(zeit*29+n*4.1)*.3+Math.sin(zeit*7.3+n)*.2;c.globalCompositeOperation='lighter';
  fleck(L*.3,0,L*.86,B*1.75,'#2fdc9a',.42);fleck(-B*.1,0,B*1.5,B*1.5,'#5ff0e0',.4);
  // three nested tongues: round at the crystal, pulled to a point by the beam, their edges licking
  for(const [n,l,b,al,f0,f1,f2] of [[0,1,1,.4,'#35d8c0','#35d860','#8ae02a00'],[1,.86,.7,.4,'#4be0b0','#78e838','#d8e82a00'],[2,.62,.36,.5,'#d8ffe0','#f0e84a','#ffd23a00']]){const v=c.createLinearGradient(-B*b,0,L*l,0);v.addColorStop(0,f0+'00');v.addColorStop(.16,f0);v.addColorStop(.5,f1);v.addColorStop(1,f2);c.fillStyle=v;c.globalAlpha=al;c.beginPath();const p1=[];for(let i=0;i<=9;i++){const u=i/9,h=B*b*Math.sin(Math.PI*Math.pow(u,.48))*(1-u*.35);p1.push([-B*b*.8+(L*l+B*b*.8)*u,h,i])}c.moveTo(p1[0][0],0);for(const seite of [1,-1]){const q=seite>0?p1:[...p1].reverse();for(let i=1;i<q.length;i++){const w=k=>q[k][1]*seite*(1+.3*zuck(q[k][2]*1.3+n*3+(seite>0?0:9)));c.quadraticCurveTo(q[i-1][0],w(i-1),(q[i-1][0]+q[i][0])/2,(w(i-1)+w(i))/2)}c.lineTo(seite>0?L*l:p1[0][0],0)}c.fill()}
  // billows roll off the flash towards the stone and fade
  for(let i=0;i<9;i++){const u=calm?i/9:(zeit*(.9+i%3*.22)+i*.618)%1,s=i%2?1:-1,o=Math.sin(u*Math.PI);fleck(u*L*.95-B*.15,s*B*(.62-.5*u)*(.6+.4*Math.sin(i*7)),B*(.75-.4*u),B*(.52-.26*u),['#2fdc80','#7ce83a','#e4dc3a','#38d8c8'][i%4],o*.55)}
  // hot core and the long flat glint through it
  const h=1+.18*zuck(3);fleck(0,0,B*.5*h,B*.38*h,'#ffffff',.9);fleck(L*.3,0,B*.8,B*.16,'#ffe860',.7);fleck(0,0,L*.95,2.6,'#a8c8ff',.8);fleck(0,0,3,B*1.25*h,'#dffff4',.5);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 function maleSiegel(dt){if(sb.fertig)box.dataset.vslOptik='3d';const n=p.kreise.length;
  ringA+=(ringZiel()-ringA)*Math.min(1,dt*5);if(Math.abs(ringZiel()-ringA)<.004)ringA=ringZiel();
  const laby=!ende&&p.kreise[g.kreis]?.art==='labyrinth';const rinneR=ende||laby||!p.kreise[g.kreis]?0:(p.kreise[g.kreis].art==='sphaere'?R(g.kreis+1):R(g.kreis))-29;
  ruhend([sb.fertig,g.kreis,ringA,ende,laby&&g.k?.bahn].join(),()=>{c.drawImage(sb.fertig?sb.platte:siegel,0,0,W,H);
  if(sb.fertig&&!laby)for(const r of [201,143,85])if(r>SR+6)goldring(r,7);
  for(let i=n-1;i>=0;i--){const r=R(i),fertig=i<g.kreis,band=i-ringA<-.45;if(r<SR+20)continue;const jetzt=!ende&&(i===g.kreis||i===g.kreis+1&&p.kreise[g.kreis]?.art==='sphaere');
   if(fertig){if(band&&laby)continue;weich(r,band?16:44,'#ffc65a',band?.45:.38);bogen(r,3.4,[[0,'#b07a28'],[.5,'#fff6d2'],[1,'#b07a28']]);}
   else if(jetzt)weich(r,58,'#4fc3d0',.36);else weich(r,58,'#01080b',.42)}
  if(laby)RA.forEach((r,j)=>{if(j===g.k?.bahn)weich(r,58,'#4fc3d0',.34);else weich(r,58,'#01080b',j<g.k?.bahn?.25:.5)});
  if(rinneR)rinne(rinneR);maleFassung()});
  if(!laby)for(let i=0;i<Math.min(n,g.kreis);i++){const r=R(i);if(i-ringA<-.45||r<SR+20)continue;for(let j=0;j<8;j++){const a=j/8*TAU+(calm?0:t*.12*(i%2?-1:1)),[x,y]=auf(r,a);glut(x,y,17,'#ffcf6a',.55);c.save();c.translate(x,y);c.rotate(a+Math.PI/2);zeichen(c,p.kreise[i].rune+j,8,'#3a2206',5.4);zeichen(c,p.kreise[i].rune+j,8,'#fff3c4',2.4);c.restore()}}
  const kq=!ende&&teil(g)==='kreise'?p.kreise[g.kreis]:null,sf=kq?.farben?steinFarbe(kq,g.k.t):null;PAL=BLAU;steinGlut=FARBEN[0].glut;if(sf){const neu=FARBEN[sf.farbe],alt=FARBEN[(sf.farbe+kq.farben.zahl-1)%kq.farben.zahl],u=Math.min(1,sf.seit/.25);PAL=neu.pal.map((q,i)=>q.map((v,j)=>alt.pal[i][j]+(v-alt.pal[i][j])*u));steinGlut=neu.glut}
  if(kq?.art==='labyrinth')maleLabyrinth(kq,g.k,dt);
  maleStein(ende==='offen'?Math.min(1,offenT/1.3):0,ende?1:(g.kreis+(g.k?g.k.sync:0))/n);
  if(ende||teil(g)!=='kreise')return;
  if(sf){const falsch=sf.farbe!==farbe,u=sf.seit/(FARB_FRIST*g.tol);{const gleich=(sf.farbe+1)%kq.farben.zahl,bald=lesen>1&&sf.bis<.8&&(calm||Math.sin(t*22)>0);marke(M,M,bald?gleich:sf.farbe,ST*.36);if(lesen>2){c.save();c.globalAlpha=.9;c.fillStyle='#0a0a18';c.beginPath();c.arc(M+ST*.62,M+ST*.62,ST*.24,0,TAU);c.fill();c.restore();marke(M+ST*.62,M+ST*.62,gleich,ST*.13,FARBEN[gleich].hell)}}if(falsch){// the time left to follow runs around the setting
    c.save();c.strokeStyle=FARBEN[sf.farbe].hell;c.lineWidth=6;c.lineCap='round';c.globalAlpha=.55+(calm?.3:.4*Math.sin(t*16));c.beginPath();c.arc(M,M,SR*1.02,-Math.PI/2,-Math.PI/2+TAU*Math.max(.02,1-u));c.stroke();c.restore();glut(M,M,SR*1.35,FARBEN[sf.farbe].glut,.5)}}
  const q=p.kreise[g.kreis],z=g.k,r=q.art==='labyrinth'?RA[Math.min(2,z.bahn)]:R(g.kreis),nah=(v,n,f)=>v===null?n:v+(n-v)*Math.min(1,dt*f);
  if(q.art==='waechter')maleWache(q,z,r,dt);else if(q.art!=='labyrinth'){
  const ra=runeAn(q,z.t),sp=q.art==='spiegel',gp=q.art==='gegenpol',sj=q.art==='sphaere',j=sj?sprung(q,z.t):null,bahnR=n=>R(g.kreis+n),kf=q.farben?FARBEN[farbe]:null;
  rr=sj?nah(rr,bahnR(j.bahn),14):r;kr=sj?nah(kr,bahnR(z.bahn),18):r;const [rx,ry]=auf(rr,ra),[kx1,ky1]=auf(kr,z.a);
  const vorher=TOR_VORHER*(lesen>1?1.6:1);if(sj&&j.bis<vorher&&z.je){// the gate opens where the rune will arrive, on the other track; its ring closes like a countdown
   const [tx,ty]=auf(bahnR(1-j.bahn),j.tor),u=j.bis/vorher;glut(tx,ty,52,'#b77cff',.75*(1-u)+.2);c.save();c.translate(tx,ty);c.lineCap='round';for(let i=0;i<3;i++){c.save();c.rotate((calm?0:t*(2.2+i))*(i%2?-1:1));c.strokeStyle=['#f0dcff','#b77cff','#7a4bd0'][i];c.lineWidth=3-i*.6;c.beginPath();c.arc(0,0,13+i*5,0,TAU*.68);c.stroke();c.restore()}c.strokeStyle='#ffffff';c.lineWidth=2.5;c.beginPath();c.arc(0,0,27+u*26,0,TAU);c.stroke();c.restore();
   const [fx,fy]=auf(bahnR(j.bahn),j.tor);c.save();c.strokeStyle='#d9b8ff';c.globalAlpha=.8*(1-u)+.2;c.lineWidth=3;c.setLineDash([5,6]);c.lineDashOffset=calm?0:-t*30;c.beginPath();c.moveTo(fx,fy);c.lineTo(tx,ty);c.stroke();c.restore()}
  if(sp){const [a,b]=auf(258,q.achse),[a2,b2]=auf(258,q.achse+Math.PI);c.save();c.strokeStyle='#d9b8ff';c.lineWidth=3;c.setLineDash([14,9]);c.lineDashOffset=calm?0:-t*24;c.beginPath();c.moveTo(a,b);c.lineTo(a2,b2);saum('#b77cff',10);c.stroke();c.restore()}
  if(sp||gp){// the crystal's own mirror image, or its shadow on the far side, has to lie on the rune
   const sa=sp?2*q.achse-z.a:z.a+Math.PI,[sx,sy]=auf(r,sa);c.save();c.globalAlpha=.55;c.strokeStyle=sp?'#d9b8ff':'#ffc58a';c.lineWidth=1.8;c.setLineDash([4,7]);c.beginPath();if(gp){const [m,n]=auf(SR+4,z.a),[o,u]=auf(SR+4,sa);c.moveTo(kx1,ky1);c.lineTo(m,n);c.moveTo(o,u)}else c.moveTo(kx1,ky1);c.lineTo(sx,sy);c.stroke();c.restore();kristall(sx,sy,sa,sp?'#c79bff':'#ffb066',.55)}
  const tol=q.toleranz*g.tol;c.save();c.lineCap='round';c.strokeStyle=z.drin?'#fff3b8':'#9fc4ff';c.globalAlpha=z.drin?.95:.5;c.lineWidth=z.drin?6:3;for(const s of [-1,1]){c.beginPath();c.arc(M,M,rr+s*17,ra-tol,ra+tol);c.stroke()}c.restore();
  c.save();c.translate(rx,ry);const f=z.drin?'#fff3b8':'#ffd27a';glut(0,0,46,z.drin?'#ffe48a':'#a8742a',.8);if(sb.fertig)zelle(3,58);else{c.fillStyle='#1c1428';c.strokeStyle=f;c.lineWidth=3;c.beginPath();c.arc(0,0,20,0,TAU);c.fill();c.stroke()}zeichen(c,q.rune,10,f,3.2);c.restore();
  if(z.drin){koppelT+=dt;const dx=M-kx1,dy=M-ky1,l=Math.hypot(dx,dy),e=l-ST*.86;c.save();c.translate(kx1,ky1);c.rotate(Math.atan2(dy,dx));strahl(e);muendung(e,koppelT);c.restore();if(!calm&&Math.random()<.45){const a=Math.atan2(dy,dx)+(Math.random()-.5)*.9,v=120+Math.random()*190;funken.push({x:kx1,y:ky1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.2+Math.random()*.3,f:['#d8ffb0','#fff6b0','#a8ffe0'][Math.floor(Math.random()*3)],r:.8+Math.random()*1.3})}}else koppelT=0;
  kristall(kx1,ky1,z.a,kf?(z.drin?kf.hell:kf.k):z.drin?'#8ff0ff':'#5aa7e8');if(kf)marke(kx1,ky1,farbe,8.5);if(!z.je&&!calm){c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.beginPath();c.arc(kx1,ky1,28+Math.sin(t*5)*5,0,TAU);c.stroke()}}
  if(q.art==='labyrinth'){maleSterne(z);return}
  const fr=(q.art==='sphaere'?R(g.kreis+1):r)-29;
  // progress as a filling ring, the seal's strength as eight studs that go out one by one
  rille(fr,z.sync);
  maleSterne(z)}
 // eight lamps in the foot of the ring
 function maleSterne(z){for(let i=0;i<8;i++){const an=i<Math.ceil(z.siegel*8),[x,y]=auf(257.3,Math.PI/2+(3.5-i)*.085);if(sb.fertig){c.save();c.translate(x,y);zelle(an?8:9,23);c.restore();if(an)glut(x,y,17,'#ffb84a',.75);continue}c.fillStyle=an?'#ffd56a':'#2a2236';c.strokeStyle=an?'#fff2c0':'#6a5a7a';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y-9);c.lineTo(x+7,y);c.lineTo(x,y+9);c.lineTo(x-7,y);c.closePath();c.fill();c.stroke()}}

 // what the hand feels: the game's own switch decides, alone the view asks the device
 function fuehl(n){try{if(win.vcFuehl)win.vcFuehl(n);else if(!calm)win.navigator.vibrate?.(n)}catch{}}
 // a pin rattles past the fine teeth of its chamber while it is pressed
 let zahn=-1;function rattere(){const i=g.halte;if(i<0||teil(g)!=='stifte'){zahn=-1;return}const z=Math.floor(g.stifte[i].x*14);if(z!==zahn){if(zahn>=0&&!g.stifte[i].fest)fuehl(z>zahn?5:3);zahn=z}}
 function ereignisse(){for(const e of g.neu.splice(0)){const v=fuehl;
   if(e.art==='fest'){glanz[e.i]=1;ton('fest');v(18);spruehe(kx(e.i),SY,24,['#ffe9a0','#fff','#d9a63f']);wahl=g.stifte.findIndex(s=>!s.fest);if(wahl<0)wahl=e.i;onTeil(fortschritt(g),g.stifte.every(s=>s.fest));if(teil(g)==='kreise'){blitz=1;ton('kreis');v(30);zu=null;zeiger=null;spruehe(480,370,40,[CYAN,'#fff','#5ab8ff'],240);erklaere();sage('Die Stifte sitzen, der Zylinder dreht. Jetzt erwacht das Siegel. '+gelesen)}}
   else if(e.art==='daneben'){ruettel=1;ton('daneben');v([12,40,12]);spruehe(kx(e.i),SY,7,['#b9c0c4','#6d7478'],90);patzer(e.art,e.wie==='spaet'?'Zu spät: Der Stift stand schon über der Scherlinie.':'Zu früh: Die Fuge war noch unter der Scherlinie.')}
   else if(e.art==='kerbe'){ton('kerbe');v(8);sage('Falsche Kerbe! Der Stift hält kurz an. Weiter halten.')}
   else if(e.art==='gekoppelt'){ton('koppel');sage('Gekoppelt. Halte die Verbindung.')}
   else if(e.art==='verloren_kurz')erklaere();
   else if(e.art==='sprung')ton('sprung');
   else if(e.art==='bucht'){ton('koppel');v(10);sage('Hier bist du sicher. Zurück, wenn der Weg frei ist.')}
   else if(e.art==='getroffen'){ruettel=1;ton('daneben');v([20,40,20]);const irr=p.kreise[g.kreis]?.art==='labyrinth';spruehe(...auf(irr?RA[Math.min(2,g.k.bahn)]:R(g.kreis),g.k.a),26,['#ff8a4a','#ffd9a0','#fff'],200);sage(irr?'Getroffen! Eine Bahn zurück, und das Siegel brennt schneller ab.':e.von==='strahl'?'Der Strahl hat dich in der Bucht getroffen. Verlass sie, sobald sie rot glüht.':'Der Wächter hat dich erwischt. Zurück zur letzten Bucht.')}
   else if(e.art==='farbe'){ton('farbe');v(14)}
   else if(e.art==='tor'){ton('sprung');v(16);if(g.k&&p.kreise[g.kreis]?.art==='labyrinth'){spruehe(...auf(RA[Math.min(2,g.k.bahn)],g.k.a),14,['#8ff0ff','#fff'],120);if(e.rein)sage('Durch! Noch '+(3-g.k.bahn)+(g.k.bahn===2?' Ring':' Ringe')+' bis zum Stein.')}}
   else if(e.art==='kreis'){blitz=1;ton('kreis');v(30);spruehe(M,M,46,['#ffe08a',CYAN,'#fff'],260);zu=null;zeiger=null;aus=false;bahn=0;farbe=0;kr=rr=null;onTeil(fortschritt(g),g.stifte.every(s=>s.fest));erklaere()}
   else if(e.art==='zurueck'){ruettel=1;ton('daneben');farbe=0;kr=null;patzer(e.art,'Das Siegel wirft dich zurück. Dieser Kreis beginnt neu, gelöste Kreise bleiben.')}
   else if(e.art==='verloren'){ende='verloren';box.dataset.vslState=ende;ton('daneben');sage((schluss?schluss+' ':'')+verlorenText);knoepfe()}
   else if(e.art==='offen'){ende='offen';box.dataset.vslState=ende;blitz=1;ton('offen');v([20,40,60]);spruehe(M,amSiegel()?M:SY,70,['#ffe9a0','#fff',GOLD],300);const s=onOffen(g);sage(s||'Das Schloss ist offen.');knoepfe()}
  }beschrifte()}
 function male(dt){c.save();c.setTransform(k,0,0,k,0,0);if(ruettel&&!calm)c.translate(Math.sin(t*60)*5*ruettel,0);const kreise=amSiegel()&&!(p.stifte.length&&(nurRiegel||ende==='offen'&&offenT>=BRUCH));cv.dataset.teil=kreise?'kreise':'stifte';(kreise?maleSiegel:maleStifte)(dt);
  c.globalCompositeOperation='lighter';for(const f of funken){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt;c.globalAlpha=Math.max(0,Math.min(1,f.t*2.4));c.fillStyle=f.f;c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.fill()}funken=funken.filter(f=>f.t>0);if(blitz>.02){c.globalAlpha=blitz*(calm?.12:.28);c.fillStyle='#fff3cf';c.fillRect(0,0,W,H)}c.restore();
  if(g.lupe>0&&!ende){// time is stretched: a cool veil and a clock around the rim that runs out
   const u=Math.min(1,g.lupe/(zeit?.dauer||6));c.save();c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='screen';c.fillStyle='#16307a';c.globalAlpha=.34;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';c.globalAlpha=.9;c.strokeStyle='#cfe0ff';c.lineWidth=5;c.lineCap='round';c.beginPath();c.roundRect(5,5,W-10,H-10,14);c.setLineDash([(4*W-66)*u,9999]);c.stroke();c.restore()}
  if(pause){c.save();c.setTransform(k,0,0,k,0,0);c.fillStyle='#0a0705c8';c.fillRect(0,0,W,H);c.fillStyle='#f6e7c4';c.textAlign='center';c.font='700 34px Georgia,serif';c.fillText('Pause',M,M-6);c.font='18px system-ui,sans-serif';c.fillText('Tippen zum Weiterspielen',M,M+28);c.restore()}}
 const schlag=herz(ton);function tick(ts){if(!root.isConnected||!aktiv()){dispose();return}const dt=letzte?Math.min(.1,(ts-letzte)/1000):0;letzte=ts;if(!pause){zeigeZeit();t+=dt;if(ende)offenT+=dt;blitz=Math.max(0,blitz-dt*2.2);ruettel=Math.max(0,ruettel-dt*3);
   if(!ende&&teil(g)==='kreise'&&tasten.size){const q=p.kreise[g.kreis],hoch=tasten.has('ArrowUp'),tief=tasten.has('ArrowDown'),frei=q.art!=='sphaere'&&q.art!=='waechter'&&q.art!=='labyrinth',s=(tasten.has('ArrowRight')||frei&&tief?1:0)-(tasten.has('ArrowLeft')||frei&&hoch?1:0);if(q.art==='sphaere'&&(hoch||tief))bahn=tief?1:0;if(q.art==='waechter'){aus=hoch;zu=s||hoch||tief?g.k.a+q.dreh*(s?.3:0):null}else if(q.art==='labyrinth'){bahn=g.k.bahn+(tief?1:hoch?-1:0);zu=s||hoch||tief?g.k.a+s*.3:null}else zu=s?g.k.a+s*.045*dt*60:null}
   weiter(g,dt,{zu,aus,bahn,farbe});rattere();if(g.neu.length)ereignisse();schlag(!ende&&teil(g)==='kreise'&&g.k?.je&&!g.k.drin?(.35-g.k.siegel)/.35:0,dt)}male(dt);frame=win.requestAnimationFrame(tick)}
 const ort=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]},lass=()=>{if(g.halte>=0){loslassen(g);ereignisse()}},hebeAn=i=>{if(druecke(g,i)){wahl=i;gelesenStift=i;erklaere();ton('klick')}};
 // the finger's angle moves the crystal, its distance from the middle picks the track or a bay
 const farbeWeiter=()=>{const q=p.kreise[g.kreis];if(ende||teil(g)!=='kreise'||!q?.farben)return false;farbe=(farbe+1)%q.farben.zahl;ton('klick');return true};
 const fuehre=(x,y)=>{const d=Math.hypot(x-M,y-M),q=p.kreise[g.kreis],r=R(g.kreis);if(q.art==='labyrinth')bahn=d>201?0:d>143?1:d>92?2:3;if(d<=14)return;zu=Math.atan2(y-M,x-M);if(q.art==='waechter')aus=d>r+(aus?9:15);if(q.art==='sphaere')bahn=d<(r+R(g.kreis+1))/2?1:0};
 const hoere=(z,n,f,o)=>{z.addEventListener(n,f,o);an.push(()=>z.removeEventListener(n,f,o))};
 hoere(cv,'pointerdown',e=>{e.preventDefault();cv.focus({preventScroll:true});if(pause){pause=false;return}if(ende)return;{const [x,y]=ort(e);if((zeiger!==null&&zeiger!==e.pointerId||zeiger===null&&Math.hypot(x-M,y-M)<SR)&&farbeWeiter())return}if(zeiger!==null)return;zeiger=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch{}const [x,y]=ort(e);if(teil(g)==='kreise')fuehre(x,y);else{let b=0;p.stifte.forEach((_,i)=>{if(Math.abs(kx(i)-x)<Math.abs(kx(b)-x))b=i});hebeAn(b)}});
 hoere(cv,'pointermove',e=>{if(e.pointerId!==zeiger||teil(g)!=='kreise')return;fuehre(...ort(e))});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])hoere(cv,n,e=>{if(e.pointerId!==zeiger)return;zeiger=null;zu=null;lass()});
 hoere(cv,'contextmenu',e=>e.preventDefault());
 hoere(cv,'keydown',e=>{if(e.key==='z'||e.key==='Z'){dehne();return}const pf=e.key.startsWith('Arrow'),raum=e.key===' '||e.key==='Enter';if(!pf&&!raum)return;e.preventDefault();if(pause){pause=false;return}if(ende)return;if(teil(g)==='kreise'){if(pf)tasten.add(e.key);else if(!e.repeat)farbeWeiter();return}if(e.repeat)return;if(raum)hebeAn(wahl);else if(g.halte<0){const s=['ArrowRight','ArrowDown'].includes(e.key)?1:-1,n=p.stifte.length;for(let i=1;i<=n;i++){const j=(wahl+s*i+n*n)%n;if(!g.stifte[j].fest){wahl=j;break}}}});
 hoere(cv,'keyup',e=>{if(tasten.delete(e.key)&&!tasten.size)zu=null;if(e.key===' '||e.key==='Enter')lass()});
 const halt=()=>{if(ende)return;pause=true;zeiger=null;zu=null;tasten.clear();g.halte=-1};hoere(win,'blur',halt);hoere(d,'visibilitychange',()=>{if(d.hidden)halt()});
 function dispose(){win.cancelAnimationFrame(frame);an.splice(0).forEach(f=>f())}
 beschrifte();erklaere();if(g.status==='offen'){ende='offen';nurRiegel=true;box.dataset.vslState=ende;sage('Das Schloss ist offen.');knoepfe()}frame=win.requestAnimationFrame(tick);
 return{dispose,stand:()=>g};
}
