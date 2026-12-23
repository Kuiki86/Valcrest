// View of the Hextech machine (Decision 107): drag parts from the tray, tap to turn, start.
import {STEP,W,H,GRID,KUGELN,TEILE,angle,ends,inside,plank,seat,build,tick,fits} from './hextech-maschine.mjs';
import {STUFEN,RAETSEL} from './hextech-raetsel.mjs';
const GOLD='#e7c06a',CYAN='#7fe9ff',INK='#1b130b';
const CSS=`.hxm{display:flex;flex-direction:column;gap:8px}.hxm p{margin:0}.hxm canvas.feld{display:block;margin:0 auto;width:min(100%,calc(min(58dvh,640px)*.857));height:auto;aspect-ratio:480/560;border:1px solid #a88b58;border-radius:10px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer}
.hxm-kiste{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.hxm-kiste button{position:relative;flex:1 1 84px;max-width:128px;min-height:84px;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:.78rem;line-height:1.1;touch-action:none;user-select:none;-webkit-user-select:none;white-space:normal}.hxm-kiste canvas{pointer-events:none}.hxm-kiste i{position:absolute;top:3px;right:6px;font:700 .85rem/1 system-ui;color:#f6e1b5}
.hxm-reihe{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.hxm-reihe button{min-height:44px}.hxm-reihe .gross{flex:1 1 120px}.hxm-wahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:8px}.hxm-wahl button{min-height:54px;white-space:normal;text-align:left}.hxm-geist{position:fixed;z-index:10000;pointer-events:none;transform:translate(-50%,-50%);opacity:.85}`;
export const DATEIEN=Object.freeze({halle:'integration/arcane-research/core/visuals/lab-art/n2-background-MEC.webp'});
export function mountMachine(root,{base,passed,onPassed,onBack,mentor='Mutter Wispel'}){
 const d=root.ownerDocument,win=d.defaultView,calm=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let over=false,run=0,frame=0,hall=null;
 {const i=new win.Image();i.src=new URL(DATEIEN.halle,base).href;i.decode().then(()=>{hall=i}).catch(()=>{})}
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.hxm=o.id;if(f)b.addEventListener('click',f);return b};
 const fresh=()=>{run++;win.cancelAnimationFrame(frame);const s=el('style');s.textContent=CSS;const w=el('div','hxm');root.replaceChildren(s,w);return w};
 const dispose=()=>{over=true;run++;win.cancelAnimationFrame(frame)};
 const before=stage=>STUFEN[stage-1].nach??stage-1,open=stage=>stage===1||RAETSEL.filter(r=>r.stufe===before(stage)).filter(r=>passed().includes(r.id)).length>=3;
 function menu(){
  const w=fresh(),done=passed();w.dataset.hxmState='menu';w.append(el('p',null,mentor+' wischt Öl von einer Messingplatte: „Eine Maschine ist nur ein langer Satz aus Ursache und Wirkung. Schreib ihn zu Ende.“'));
  STUFEN.forEach((s,i)=>{const n=i+1,ok=open(n),list=RAETSEL.filter(r=>r.stufe===n),box=el('div','card'),grid=el('div','hxm-wahl');box.append(el('b',null,['I','II','III','IV'][i]+' · '+s.name+' ('+list.filter(r=>done.includes(r.id)).length+'/'+list.length+')'),el('p','small mute',ok?s.text:'Löse drei Rätsel aus Kammer '+['I','II','III'][before(n)-1]+'.'));for(const r of list)grid.append(btn((done.includes(r.id)?'✓ ':'')+r.title,()=>play(r),{id:'raetsel-'+r.id,disabled:!ok}));box.append(grid);w.append(box)});
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 // ---- drawing, shared by board and tray
 const brass=(c,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#fbe7ae');g.addColorStop(.4,'#c9943f');g.addColorStop(1,'#6d441a');return g};
 function part(c,p,t,{glow=0,ghost=false,q=null}={}){
  const T=TEILE[p.type];c.save();if(ghost)c.globalAlpha=.45;c.translate(p.x,p.y);
  if(T.kind==='solid'){c.rotate(angle(p));const L=T.len/2;if(p.type==='brett'){c.fillStyle=brass(c,0,-7,0,7);c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.roundRect(-L-3,-5,2*L+6,10,5);c.fill();c.stroke();c.fillStyle='#fff3c8aa';c.fillRect(-L,-3.6,2*L,1.4);c.fillStyle='#4b2e12';for(const x of [-L+4,0,L-4]){c.beginPath();c.arc(x,1,1.9,0,7);c.fill()}}
   else if(p.type==='trampolin'){// a stretched cloth between two coils
    const sag=glow*7;c.lineCap='round';for(const s of [-1,1]){c.strokeStyle=INK;c.lineWidth=4.4;for(let k=0;k<2;k++){c.beginPath();for(let i=0;i<=6;i++)c[i?'lineTo':'moveTo'](s*(L-15+i*2.6),(i%2?5:-5));c.stroke();c.strokeStyle='#d9e2ee';c.lineWidth=2.2}c.fillStyle=brass(c,0,-9,0,9);c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.roundRect(s*(L+3)-4,-10,8,20,3);c.fill();c.stroke()}
    for(const [w,h] of [[9,INK],[6.4,'#c8452f'],[2,'#ffb08a']]){c.strokeStyle=h;c.lineWidth=w;c.beginPath();c.moveTo(-L+16,0);c.quadraticCurveTo(0,sag*2,L-16,0);c.stroke()}}
   else{c.shadowColor=CYAN;c.shadowBlur=10+glow*16;const g=c.createLinearGradient(0,-8,0,8);g.addColorStop(0,'#f4ffff');g.addColorStop(.5,'#74d6f2');g.addColorStop(1,'#2a6f9c');c.fillStyle=g;c.beginPath();c.moveTo(-L-5,0);c.lineTo(-L+6,-7);c.lineTo(L-6,-7);c.lineTo(L+5,0);c.lineTo(L-6,7);c.lineTo(-L+6,7);c.closePath();c.fill();c.shadowBlur=0;c.strokeStyle='#ffffffb0';c.lineWidth=1;for(const x of [-L/2,0,L/2]){c.beginPath();c.moveTo(x-6,-7);c.lineTo(x+6,7);c.stroke()}}}
  else if(T.kind==='ring'){c.rotate(angle(p));const beat=.5+.5*Math.sin(t*4);c.lineCap='round';for(let k=0;k<3;k++){const u=(t*.9+k/3)%1;c.globalAlpha=(ghost?.4:1)*(1-u)*.5;c.strokeStyle='#ffd27a';c.lineWidth=2;for(const s of [-1,1]){c.beginPath();c.ellipse(0,s*u*24,T.r*(1-u*.35),7*(1-u*.35),0,0,7);c.stroke()}}c.globalAlpha=ghost?.45:1;c.shadowColor='#ffb347';c.shadowBlur=10+beat*8+glow*18;for(const [w,h] of [[9,INK],[6.5,'#e29a35'],[2,'#fff0c2']]){c.strokeStyle=h;c.lineWidth=w;c.beginPath();c.ellipse(0,0,T.r,8,0,0,7);c.stroke();c.shadowBlur=0}c.fillStyle='#8ff0ff';for(let i=0;i<6;i++){const a=i/6*Math.PI*2+t*1.4;c.beginPath();c.arc(Math.cos(a)*T.r,Math.sin(a)*8,2.4,0,7);c.fill()}}
  else if(T.kind==='wippe'){c.fillStyle=brass(c,-16,0,16,30);c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.lineTo(20,34);c.lineTo(-20,34);c.closePath();c.fill();c.stroke();c.lineCap='round';const segs=plank({x:0,y:0},q?q.a:angle(p));for(const [w,h] of [[11,INK],[8,'#8a5a2b'],[2,'#e8bd7d']])for(const s of segs){c.strokeStyle=h;c.lineWidth=w;c.beginPath();c.moveTo(s.a,s.b);c.lineTo(s.c,s.d);c.stroke()}c.fillStyle=brass(c,-7,-7,7,7);c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.arc(0,0,7,0,7);c.fill();c.stroke()}
  else if(T.kind==='rad'){const w=q?{...q,p:{x:0,y:0}}:{p:{x:0,y:0},a:0,s:p.dir?-1:1},R=T.r;c.fillStyle=brass(c,-R,-R,R,R);c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();for(let i=0;i<48;i++){const a=i/48*Math.PI*2+w.s*w.a,r=i%2?R:R-3.5;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.stroke();for(let k=0;k<4;k++){const [x,y]=seat(w,k),[u,v]=seat(w,k,R+4);c.lineCap='round';c.strokeStyle='#1a120b';c.lineWidth=29;c.save();c.beginPath();c.arc(0,0,R+1,0,7);c.clip();c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.restore()}c.fillStyle='#fbe7ae';c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.arc(0,0,7,0,7);c.fill();c.stroke();
   // the arrow tells which way it can turn
   c.scale(w.s,1);c.strokeStyle=c.fillStyle=CYAN;c.lineWidth=2.6;c.beginPath();c.arc(0,0,R+8,-2.1,-1.05);c.stroke();c.translate(Math.cos(-1.05)*(R+8),Math.sin(-1.05)*(R+8));c.rotate(.55);c.beginPath();c.moveTo(9,0);c.lineTo(-3,-6);c.lineTo(-3,6);c.fill()}
  else if(T.kind==='portal'){c.shadowColor='#c08bff';c.shadowBlur=14;const g=c.createRadialGradient(0,0,2,0,0,T.r);g.addColorStop(0,'#f3e4ff');g.addColorStop(.5,'#8a4fe0');g.addColorStop(1,'#1c0b3a');c.fillStyle=g;c.beginPath();c.arc(0,0,T.r,0,7);c.fill();c.shadowBlur=0;c.strokeStyle='#e9d3ff';c.lineWidth=1.6;for(let k=0;k<3;k++){c.beginPath();for(let i=0;i<=24;i++){const a=i/24*4.2+k*2.1+t*2.4,r=T.r*(1-i/26);c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.stroke()}c.strokeStyle=brass(c,-T.r,-T.r,T.r,T.r);c.lineWidth=4;c.beginPath();c.arc(0,0,T.r+1,0,7);c.stroke()}
  else{const [a,b]=[T.w/2,T.h/2],col={schwebe:'127,233,255',anti:'190,140,255',kraft:'255,190,90'}[p.type],g=c.createLinearGradient(0,-b,0,b);g.addColorStop(0,'rgba('+col+',.34)');g.addColorStop(.5,'rgba('+col+',.14)');g.addColorStop(1,'rgba('+col+',.34)');c.fillStyle=g;c.beginPath();c.roundRect(-a,-b,2*a,2*b,8);c.fill();c.save();c.clip();
   c.fillStyle=c.strokeStyle='rgba('+col+',.95)';if(p.type==='schwebe'){for(let i=0;i<14;i++){const x=((i*53+t*9*(i%2?1:-1))%(2*a)+2*a)%(2*a)-a,y=((i*37)%(2*b))-b+Math.sin(t*1.7+i)*4;c.globalAlpha=(ghost?.4:1)*(.35+.4*Math.abs(Math.sin(t+i)));c.beginPath();c.arc(x,y,1.3+i%3*.7,0,7);c.fill()}}
   else{const q=p.type==='kraft'?angle(p):-Math.PI/2,s=p.type==='kraft'?46:30;c.rotate(q);c.lineWidth=2.6;c.lineCap='round';for(let i=-4;i<5;i++)for(const y of p.type==='kraft'?[-15,15]:[-22,0,22]){const x=i*s*.5+(t*s*.9)%(s*.5);c.globalAlpha=(ghost?.45:1)*.75;c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x,y);c.lineTo(x-6,y+6);c.stroke()}}
   c.restore();c.strokeStyle=brass(c,-a,-b,a,b);c.lineWidth=2.6;c.beginPath();c.roundRect(-a,-b,2*a,2*b,8);c.stroke();c.fillStyle='#fbe7ae';for(const [x,y] of [[-a,-b],[a,-b],[a,b],[-a,b]]){c.beginPath();c.arc(x,y,4,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=1;c.stroke()}
   if(p.type==='kraft'){c.save();c.rotate(angle(p));c.fillStyle='#fff1c4';c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();c.moveTo(24,0);c.lineTo(6,-12);c.lineTo(6,-4.5);c.lineTo(-20,-4.5);c.lineTo(-20,4.5);c.lineTo(6,4.5);c.lineTo(6,12);c.closePath();c.fill();c.stroke();c.restore()}}
  c.restore();
 }
 function ball(c,b){
  const K=KUGELN[b.kind],r=K.r;c.save();c.translate(b.x,b.y);c.fillStyle='#0006';c.beginPath();c.ellipse(2,r*.9,r*.9,r*.28,0,0,7);c.fill();
  const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r),set=(...s)=>s.forEach(([t,h])=>g.addColorStop(t,h));
  if(b.kind==='silber')set([0,'#fff'],[.4,'#c8d3e0'],[1,'#5d6b80']);else if(b.kind==='blei')set([0,'#a9adb8'],[.45,'#565b68'],[1,'#1f222b']);else if(b.kind==='kork')set([0,'#f0cd98'],[.5,'#c18d52'],[1,'#6f4720']);else set([0,'rgba(255,255,255,.95)'],[.3,'rgba(190,240,255,.35)'],[.8,'rgba(120,200,235,.35)'],[1,'rgba(200,245,255,.85)']);
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle=b.kind==='glas'?'#d8f6ff':INK;c.lineWidth=1.2;c.stroke();c.save();c.rotate((b.x+b.y)/r*.6);
  if(b.kind==='kork'){c.fillStyle='#6a431d99';for(let i=0;i<7;i++){c.beginPath();c.arc(Math.cos(i*2.4)*r*.6,Math.sin(i*2.4)*r*.55,1.3,0,7);c.fill()}}
  if(b.kind==='blei'){c.strokeStyle='#8f95a5';c.lineWidth=2;c.beginPath();c.moveTo(-r*.45,0);c.lineTo(r*.45,0);c.moveTo(0,-r*.45);c.lineTo(0,r*.45);c.stroke()}
  if(b.kind==='silber'){c.strokeStyle='#3b475a88';c.lineWidth=1.4;c.beginPath();c.arc(0,0,r*.62,.3,2.4);c.stroke()}c.restore();c.restore();
 }
 function play(L){
  const w=fresh(),mine=run,cv=el('canvas','feld'),c=cv.getContext('2d'),say=el('p',null,L.text),tray=el('div','hxm-kiste'),row=el('div','hxm-reihe'),end=el('div','hxm-reihe'),stock=Object.fromEntries(Object.entries(L.parts)),parts=[];
  let sim=null,acc=0,last=null,clock=0,drag=null,pick=null,fails=0,hint=null,trails=[],sparks=[],flash=[],result=null,arrows=false,hot=[];
  w.dataset.hxmState='active';w.dataset.hxmRaetsel=L.id;say.setAttribute('role','status');cv.setAttribute('role','img');cv.setAttribute('aria-label','Hextech-Maschine: '+L.title+'. '+L.text);cv.tabIndex=0;w.append(el('b',null,L.title),cv,say,tray,row,end);
  const go=btn('▶ Start',()=>sim?stop():begin(),{cls:'pri gross',id:'start'}),turn=btn('↻ Drehen',()=>rotate(pick),{cls:'gross',id:'drehen'}),back=btn('In die Kiste',()=>{if(pick)take(pick)},{cls:'gross',id:'weg'}),tip=btn('Rat',()=>{hint=L.solution[Math.min(L.solution.length-1,fails>5?1:0)];tell(mentor+' tippt auf die Platte: „Hier fehlt etwas.“');},{id:'rat'}),show=btn('Schwung zeigen',()=>{arrows=!arrows;show.setAttribute('aria-pressed',String(arrows));show.textContent=arrows?'Schwung ausblenden':'Schwung zeigen'},{id:'schwung'});
  row.append(go,turn,back,show,tip,btn('Andere Rätsel',()=>menu(),{cls:'ghost',id:'menu'}));
  const tell=x=>{say.textContent=x};
  function refresh(){turn.hidden=back.hidden=!pick||!!sim;if(pick&&TEILE[pick.type].turn<2)turn.hidden=true;tip.hidden=fails<2||!!sim;go.textContent=sim?'■ Anhalten':'▶ Start';for(const b of tray.children){const n=stock[b.dataset.teil];b.disabled=n<1||!!sim;b.querySelector('i').textContent=n+'×'}}
  for(const type of Object.keys(L.parts)){const b=btn('',null,{id:'teil-'+type}),k=el('canvas'),T=TEILE[type];k.width=140;k.height=88;k.style.cssText='width:70px;height:44px';const x=k.getContext('2d'),z=Math.min(120/(T.len??T.w??T.r*2),72/(T.h??(T.r?T.r*2+20:20)),2.1);x.translate(70,44);x.scale(z,z);part(x,{type,x:0,y:0,dir:type==='ring'?1:0},0);b.dataset.teil=type;b.append(k,el('span',null,T.name),el('i'));b.title=T.hint;
   b.addEventListener('pointerdown',e=>{if(b.disabled||drag)return;e.preventDefault();b.setPointerCapture?.(e.pointerId);const p={type,x:-99,y:-99,dir:{brett:1,ring:2}[type]??0};drag={id:e.pointerId,p,from:'kiste',sx:e.clientX,sy:e.clientY,moved:false,dx:0,dy:0};stock[type]--;pick=p;tell(T.name+': '+T.hint);refresh()});
   b.addEventListener('pointermove',move);b.addEventListener('pointerup',drop);b.addEventListener('pointercancel',cancel);tray.append(b)}
  const at=e=>{const b=cv.getBoundingClientRect(),z=b.width/W;return [(e.clientX-b.left)/z,(e.clientY-b.top)/z]},snap=v=>Math.round(v/GRID)*GRID;
  const hit=(x,y)=>[...parts].reverse().find(p=>{const T=TEILE[p.type];if(T.kind!=='solid')return inside(p,x,y);const [a,b,q,r]=ends(p),dx=q-a,dy=r-b,u=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));return Math.hypot(a+dx*u-x,b+dy*u-y)<20});
  function take(p){const i=parts.indexOf(p);if(i>=0)parts.splice(i,1);stock[p.type]++;if(pick===p)pick=null;refresh()}
  function rotate(p){if(!p||sim)return;p.dir=(p.dir+1)%TEILE[p.type].turn;if(!fits(L,parts,p))for(let i=0;i<8&&!fits(L,parts,p);i++)p.dir=(p.dir+1)%TEILE[p.type].turn}
  function move(e){if(drag?.id!==e.pointerId)return;const [x,y]=at(e);if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<7)return;drag.moved=true;const lift=e.pointerType==='touch'?26:0;drag.p.x=snap(x+drag.dx);drag.p.y=snap(y+drag.dy-(drag.from==='kiste'?lift:0));drag.ok=fits(L,parts,drag.p)}
  function drop(e){if(drag?.id!==e.pointerId)return;const q=drag;drag=null;
   if(!q.moved){if(q.from==='kiste'){// a tap in the tray lays the part on the first free spot in the middle
      outer:for(let r=0;r<20;r++)for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){Object.assign(q.p,{x:240+dx*r*20,y:280+dy*r*20});if(fits(L,parts,q.p))break outer}parts.push(q.p);pick=q.p}
     else{if(pick===q.p)rotate(q.p);pick=q.p;tell(TEILE[q.p.type].name+': '+TEILE[q.p.type].hint+(TEILE[q.p.type].turn>1?' Antippen dreht.':''))}}
   else if(fits(L,parts,q.p)){if(!parts.includes(q.p))parts.push(q.p);pick=q.p}
   else if(q.from==='kiste'||q.p.y>H-10||q.p.x<10||q.p.x>W-10||q.p.y<10)take(q.p);else Object.assign(q.p,q.old);
   refresh()}
  function cancel(e){if(drag?.id!==e.pointerId)return;const q=drag;drag=null;if(q.from==='kiste')take(q.p);else Object.assign(q.p,q.old);refresh()}
  cv.addEventListener('pointerdown',e=>{if(sim||drag)return;const [x,y]=at(e),p=hit(x,y);if(!p){pick=null;refresh();return}cv.setPointerCapture?.(e.pointerId);drag={id:e.pointerId,p,from:'feld',old:{x:p.x,y:p.y},sx:e.clientX,sy:e.clientY,dx:p.x-x,dy:p.y-y,moved:false,ok:true}});
  cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',cancel);
  w.addEventListener('keydown',e=>{if(!pick||sim||e.target.tagName==='BUTTON'&&e.key===' ')return;const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();const o={x:pick.x,y:pick.y};pick.x+=m[0]*GRID;pick.y+=m[1]*GRID;if(!fits(L,parts,pick))Object.assign(pick,o)}else if(e.key==='r'||e.key==='R')rotate(pick);else if(e.key==='Delete')take(pick)});
  function begin(){if(drag)return;pick=null;hint=null;result=null;trails=[];sim=build(L,parts.map(p=>({...p})));acc=0;tell('Die Maschine läuft …');refresh()}
  function stop(){sim=null;trails=[];result=null;tell(L.text);refresh()}
  function settle(){result=sim.status;if(result==='passed'){w.dataset.hxmState='passed';tray.remove();row.remove();tell(L.lehre);const t=onPassed(L.id,{raetsel:L.id,status:'passed',parts:parts.map(p=>({...p}))});if(t)end.append(el('p',null,t));const n=RAETSEL[RAETSEL.indexOf(L)+1];if(n&&open(n.stufe))end.append(btn('Nächstes Rätsel',()=>play(n),{cls:'pri',id:'weiter'}));end.append(btn('Andere Rätsel',()=>menu(),{id:'menu'}));for(let i=0;i<60&&!calm;i++)sparks.push({x:W/2+(Math.random()-.5)*W*.8,y:H*.25+Math.random()*60,vx:(Math.random()-.5)*160,vy:-60-Math.random()*120,t:1+Math.random(),c:[GOLD,CYAN,'#c08bff'][i%3]})}
   else{fails++;win.setTimeout(()=>{if(over||mine!==run||sim?.status!=='failed')return;sim=null;trails=trails.map(t=>({...t,old:true}));tell('Noch nicht. Die Leuchtspur zeigt, wo es hakt.');refresh()},700)}}
  function draw(dt){
   const z=cv.width/W;c.setTransform(z,0,0,z,0,0);
   if(hall){const q=Math.max(W/hall.width,H/hall.height);c.drawImage(hall,(W-hall.width*q)/2,(H-hall.height*q)/2,hall.width*q,hall.height*q)}else{c.fillStyle='#16110c';c.fillRect(0,0,W,H)}
   c.fillStyle='rgba(14,16,24,.84)';c.fillRect(0,0,W,H);c.strokeStyle='rgba(231,192,106,.07)';c.lineWidth=1;for(let i=40;i<W;i+=40){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}for(let i=40;i<H;i+=40){c.beginPath();c.moveTo(0,i);c.lineTo(W,i);c.stroke()}
   const S=sim??build(L,parts);
   for(const p of parts)if(TEILE[p.type].kind==='zone')part(c,p,clock);
   for(const t of trails){c.strokeStyle=t.c;c.lineCap=c.lineJoin='round';for(const [lw,a] of [[7,.12],[2.4,t.old?.45:.7]]){c.globalAlpha=a;c.lineWidth=lw;c.beginPath();t.p.forEach((q,i)=>c[i&&!q[2]?'lineTo':'moveTo'](q[0],q[1]));c.stroke()}}c.globalAlpha=1;
   for(const q of L.plates??[]){const down=S.plates.find(o=>o.opens===q.opens)?.down;c.fillStyle=down?'#8df0a2':brass(c,0,q.y-8,0,q.y);c.strokeStyle=INK;c.beginPath();c.roundRect(q.x-q.w/2,q.y-(down?3:9),q.w,down?4:9,3);c.fill();c.stroke();c.fillStyle='#fbe7ae';c.font='600 13px system-ui';c.textAlign='center';c.fillText('schwer',q.x,q.y-15);c.textAlign='start'}
   for(const s of S.segs){if(s.part)continue;const gone=s.door&&S.open.has(s.door);c.lineCap='round';if(s.door){c.strokeStyle=gone?'rgba(141,240,162,.25)':'#ff8f6a';c.lineWidth=gone?3:8;c.setLineDash(gone?[3,10]:[]);c.beginPath();c.moveTo(s.a,s.b);c.lineTo(s.c,s.d);c.stroke();c.setLineDash([]);continue}const inGoal=s.t===4;c.strokeStyle=INK;c.lineWidth=inGoal?9:12;c.beginPath();c.moveTo(s.a,s.b);c.lineTo(s.c,s.d);c.stroke();c.strokeStyle=inGoal?'#c9943f':'#6f7784';c.lineWidth=inGoal?6:8;c.stroke();c.strokeStyle=inGoal?'#fbe7ae':'#aeb7c4';c.lineWidth=1.6;c.stroke()}
   for(const g of S.goals){c.save();c.globalAlpha=g.done?.2:.5;ball(c,{kind:g.kind,x:g.x,y:g.y-6-KUGELN[g.kind].r});c.restore();const a=c.createLinearGradient(0,g.y-60,0,g.y);a.addColorStop(0,'rgba(141,240,162,0)');a.addColorStop(1,'rgba(141,240,162,'+(g.done?.7:.18+.08*Math.sin(clock*3))+')');c.fillStyle=a;c.fillRect(g.x-g.w/2,g.y-60,g.w,60)}
   if(hint)part(c,hint,clock,{ghost:true});
   for(const p of parts)if(TEILE[p.type].kind!=='zone')part(c,p,clock,{q:[...S.wippen,...S.raeder].find(q=>q.p.x===p.x&&q.p.y===p.y),glow:Math.max(0,...hot.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<60).map(q=>q.t))});
   if(drag?.moved&&!parts.includes(drag.p)){c.save();part(c,drag.p,clock,{ghost:!drag.ok});c.restore()}
   const sel=drag?.moved?drag.p:pick;if(sel&&!sim){const T=TEILE[sel.type],r=(T.len??Math.max(T.w??0,T.h??0,(T.r??0)*2))/2+12;c.strokeStyle=drag?.moved&&!drag.ok?'#ff7a5a':CYAN;c.setLineDash([6,6]);c.lineDashOffset=-clock*14;c.lineWidth=1.8;c.beginPath();c.arc(sel.x,sel.y,r,0,7);c.stroke();c.setLineDash([])}
   const waiting={};for(const b of S.balls){if(b.lost)continue;let y=b.y;if(S.t<b.wait||!sim&&b.wait){const k=b.kind+b.x;waiting[k]=(waiting[k]??0)+1;c.save();c.globalAlpha=.55;c.translate(b.x+30+22*(Object.values(waiting).reduce((a,v)=>a+v,0)-1),b.y-14);c.scale(.6,.6);ball(c,{...b,x:0,y:0});c.restore();continue}
    if(b.held){c.strokeStyle='#c08bff';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(b.x,b.y,b.r+7+Math.sin(clock*3)*2,i*2.1+clock,i*2.1+clock+1.3);c.stroke()}}
    ball(c,{...b,y});const v0=L.balls[b.id],vx=sim?b.vx:v0.vx??0,vy=sim?b.vy:v0.vy??0;if((arrows||!sim&&(vx||vy))&&Math.hypot(vx,vy)>12){const k=arrows?Math.min(110,Math.hypot(vx,vy)*b.m*.06):34,a=Math.atan2(vy,vx);c.save();c.translate(b.x,b.y);c.rotate(a);c.strokeStyle=c.fillStyle='#ffe08a';c.lineWidth=3.4;c.beginPath();c.moveTo(b.r,0);c.lineTo(b.r+k,0);c.stroke();c.beginPath();c.moveTo(b.r+k+9,0);c.lineTo(b.r+k-2,-6);c.lineTo(b.r+k-2,6);c.fill();c.restore()}}
   for(const o of hot)o.t-=dt*2.4;hot=hot.filter(o=>o.t>0);
   for(const s of sparks){s.t-=dt*1.4;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=160*dt;c.globalAlpha=Math.max(0,Math.min(1,s.t));c.fillStyle=s.c;c.beginPath();c.arc(s.x,s.y,2.1,0,7);c.fill()}c.globalAlpha=1;sparks=sparks.filter(s=>s.t>0).slice(-300);
   if(result==='passed'){const g=c.createRadialGradient(W/2,H*.4,20,W/2,H*.4,H*.7);g.addColorStop(0,'rgba(255,220,130,.22)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
  }
  const loop=t=>{
   if(over||mine!==run||!cv.isConnected)return;frame=win.requestAnimationFrame(loop);if(last===null)last=t;const dt=Math.min(.1,(t-last)/1000);last=t;if(d.hidden)return;clock+=dt;
   if(sim&&sim.status==='active'){acc+=dt;while(acc>=STEP&&sim.status==='active'){acc-=STEP;tick(sim);for(const e of sim.events){if(e.type==='wand'&&e.v<140)continue;hot.push({x:e.x,y:e.y,t:1});const n=calm?0:['platte','tor','ring'].includes(e.type)?16:7,q={wand:'#ffd9a0',kristall:CYAN,stoss:'#fff0b0',tor:'#c08bff',platte:'#8df0a2',ring:'#ffd27a',feder:'#ff9a7a',wippe:'#e8bd7d',rad:GOLD}[e.type];for(let i=0;i<n;i++)sparks.push({x:e.x,y:e.y,vx:(Math.random()-.5)*190,vy:(Math.random()-.7)*170,t:.5+Math.random()*.5,c:q})}
      if(!(Math.round(sim.t/STEP)%4))for(const b of sim.balls)if(!b.lost&&sim.t>=b.wait&&!b.held){const k=trails[b.id]??=({c:{silber:'#cfe3ff',blei:'#9aa3c4',kork:'#f3b46a',glas:'#9df0ff'}[b.kind],p:[]}),l=k.p.at(-1);k.p.push([b.x,b.y,!!l&&Math.hypot(l[0]-b.x,l[1]-b.y)>60])}}
    trails=Array.from(trails,x=>x??{c:'#0000',p:[]});if(sim.status!=='active')settle()}
   const r=Math.min(2,win.devicePixelRatio||1),q=cv.clientWidth;if(!q)return;if(cv.width!==Math.round(q*r)){cv.width=Math.round(q*r);cv.height=Math.round(q*r*H/W)}draw(dt);
  };
  refresh();cv.focus({preventScroll:true});frame=win.requestAnimationFrame(loop);if(win.__hxmTest)win.__hxmTest.view={L,parts,sim:()=>sim};
 }
 menu();return Object.freeze({dispose});
}
