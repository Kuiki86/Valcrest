// View of the Waffengang (decision 102): the master stands before you, swipe to parry, tap to strike.
import {STEP,LIVES,MASTERS,SPOTS,createDuel,answer,strike,duelStep} from './waffengang.mjs';
const DIR='assets/waffengang/',YARD='assets/szenen-hk01-hk26/knappe/loc-hk01-s01.webp';
const CSS=`.wag{display:flex;flex-direction:column;gap:8px}.wag p{margin:0}.wag canvas{display:block;width:100%;height:min(54dvh,560px);border:1px solid #8d7a4a;border-radius:8px;background:#2b2622;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.wag-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.wag-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}`;
// weapon: where the hand is (percent of the field), angle of the blade (0 = up), size
const POSE={idle:[70,96,-.34,1],left:[15,56,-1.05,1],right:[85,56,1.05,1],up:[56,30,.5,1],down:[50,82,0,.62]},BLOW={left:[62,80,.95,1.25],right:[38,80,-.95,1.25],up:[50,98,.05,1.45],down:[50,104,0,1.9]};
export function mountDuel(root,{base,masters,passed,onPassed,onBack,seed}){
 const d=root.ownerDocument,win=d.defaultView,pics={};let over=false,run=0,frame=0;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.wag=o.id;b.addEventListener('click',f);return b};
 const fresh=()=>{run++;win.cancelAnimationFrame(frame);const s=el('style');s.textContent=CSS;const w=el('div','wag');root.replaceChildren(s,w);root.scrollIntoView?.({block:'start'});return w};
 const dispose=()=>{over=true;run++;win.cancelAnimationFrame(frame)},roman=n=>['I','II','III'][n-1];
 function menu(note){
  const w=fresh(),done=passed();w.dataset.wagState='menu';if(note)w.append(el('p',null,note));w.append(el('p',null,'Lies die Waffe deines Meisters. Wische im letzten Augenblick in die Richtung, aus der sie kommt, und tippe dann auf die Blöße.'));
  for(const m of MASTERS){const open=m.id===1||done.includes(m.id-1),box=el('div','card'),row=el('div','wag-row');box.append(el('b',null,'Stufe '+roman(m.id)+' · '+masters[m.key]+' · '+m.name+(done.includes(m.id)?' · bestanden':'')),el('p','small mute',m.text));
   if(!open)box.append(el('p','small mute','Erst nach bestandener Stufe '+roman(m.id-1)+'.'));row.append(btn('Üben',()=>void start(m.id,'practice'),{disabled:!open,id:'practice'+m.id}),btn(done.includes(m.id)?'Prüfung wiederholen':'Prüfung ablegen',()=>void start(m.id,'exam'),{disabled:!open,cls:'pri',id:'exam'+m.id}));box.append(row);w.append(box)}
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 async function start(id,mode){
  const w=fresh(),mine=run,m=MASTERS[id-1];w.dataset.wagState='loading';w.append(el('p',null,masters[m.key]+' betritt den Hof …'));
  const need={hof:YARD,meister:DIR+'meister_'+m.key+'.webp',waffe:DIR+m.weapon+'.webp',schwert:DIR+'schwert.webp',schild:DIR+'schild.webp'};
  try{await Promise.all(Object.values(need).map(async u=>{if(pics[u])return;const i=new Image();i.src=new URL(u,base).href;await i.decode();pics[u]=i}))}catch(_){if(!over&&mine===run)menu('Der Übungshof konnte nicht geladen werden. Versuche es erneut.');return}
  if(!over&&mine===run)duel(m,mode,need);
 }
 function duel(m,mode,need){
  const w=fresh(),mine=run,g=createDuel(m.id,seed()),cv=el('canvas'),c=cv.getContext('2d'),bar=el('div','wag-bar'),info=el('b',null,(mode==='exam'?'Prüfung ':'Übung ')+roman(m.id)+': '+masters[m.key]),count=el('span'),say=el('p'),row=el('div','wag-row'),end=el('div','wag-row'),calm=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let W=0,H=0,last=null,acc=0,told=false,from=null,sparks=[],shake=0,flash=0,slash=null,shown=null,guard=null,pose=[...POSE.idle];
  w.dataset.wagState='active';say.setAttribute('role','status');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Zweikampf gegen '+masters[m.key]+'. Pfeiltasten parieren, Pfeil nach unten weicht zurück, Leertaste trifft die Blöße.');bar.append(info,count);w.append(bar,cv,say,row,end);
  const at=e=>{const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}};
  const defend=x=>{const r=answer(g,x);if(r)guard={dir:x,t:.38}},spot=i=>{if(strike(g,i)==='hit'){const [x,y]=SPOTS[i];slash={x:x/100*W,y:y/100*H,t:.25};burst(x/100*W,y/100*H,'#ffe29a',16);shake=.16}};
  const burst=(x,y,col,n)=>{for(let i=0;i<n;i++){const a=Math.random()*7,v=60+Math.random()*300;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:.25+Math.random()*.35,c:col})}};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture?.(e.pointerId);const p=at(e);from={...p,used:false};if(g.phase==='open'){let b=-1,m=1e9;for(const i of g.spots){const q=Math.hypot(p.x-SPOTS[i][0]/100*W,p.y-SPOTS[i][1]/100*H);if(q<m){m=q;b=i}}if(b>=0&&m<Math.max(46,Math.min(W,H)*.16)){spot(b);from.used=true}}});
  cv.addEventListener('pointermove',e=>{if(!from||from.used)return;const p=at(e),dx=p.x-from.x,dy=p.y-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;from.used=true;defend(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')});for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,()=>{from=null});
  cv.addEventListener('keydown',e=>{const x={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(x){e.preventDefault();if(!e.repeat)defend(x)}else if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();if(g.spots.length)spot(g.spots[0]);else strike(g,0)}});
  row.append(btn('Abbrechen',()=>menu(),{cls:'ghost',id:'cancel'}));
  const mixp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
  const draw=dt=>{
   const now=g.t,wind=g.phase==='wind';let goal=POSE.idle,fast=9;if(wind){const k=1-g.left/g.total;if(g.left<.1){goal=BLOW[g.show];fast=34}else{goal=POSE[g.show];fast=k<.5?9:13}}else if(g.phase==='idle'&&g.note?.t>now-.18&&g.note.kind!=='hit'){goal=pose;fast=0}
   pose=fast?mixp(pose,goal,1-Math.exp(-dt*fast)):pose;const heavy=wind&&g.show==='down',S=Math.min(W*.0035,H*.0031)*100/100;
   const jx=shake>0&&!calm?Math.sin(shake*120)*shake*40:0;shake=Math.max(0,shake-dt);c.save();c.translate(jx,0);
   const yard=pics[need.hof],q=Math.max(W/1280,H/720)*1.12;c.drawImage(yard,(W-1280*q)/2,(H-720*q)*.62,1280*q,720*q);c.fillStyle='#120d0a55';c.fillRect(-20,0,W+40,H);
   // the master: breathes, leans into the blow, staggers when open
   const mb=pics[need.meister],bw=Math.min(W*1.02,H*1.04),open=g.phase==='open',lean=wind?(1-g.left/g.total)*.03:0,hurt=g.note?.kind==='hit'&&now-g.note.t<.25,bx=W/2+(wind?{left:-1,right:1}[g.show]??0:0)*W*.02+(hurt?(Math.random()-.5)*10:0),by=H*1.02+Math.sin(now*2.1)*H*.006+(open?H*.035:0),bs=bw*(1+lean);
   c.save();if(open){c.translate(bx,by);c.rotate(Math.sin(now*5)*.02+.03);c.translate(-bx,-by)}
   layer(mb,bx-bs/2,by-bs*.93,bs,bs);if(hurt){c.globalAlpha=.35;c.globalCompositeOperation='lighter';layer(mb,bx-bs/2,by-bs*.93,bs,bs)}c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';
   if(m.key==='theron'){const s=pics[need.schild],h=H*.5,sw=h*s.width/s.height,ox=open?W*.09:W*.2,oy=open?H*.68:H*.5;c.save();c.translate(ox,oy);c.rotate(open?-.5:-.06);c.drawImage(s,-sw/2,-h/2,sw,h);c.restore()}
   // weapon
   const pic=pics[need.waffe],L=Math.min(H*.86,W*1.15)*pose[3],lw=L*pic.width/pic.height,tr=wind&&!calm?Math.sin(now*44)*.012*(1-g.left/g.total):0;c.save();c.translate(pose[0]/100*W,pose[1]/100*H);c.rotate(pose[2]+tr);
   if(heavy){c.scale(1,.72);c.shadowColor='#ff3a1e';c.shadowBlur=28}else if(wind&&m.id===1){c.shadowColor='#ffe08a';c.shadowBlur=14}
   c.drawImage(pic,-lw/2,-L*.82,lw,L);c.restore();c.shadowBlur=0;
   if(heavy){const r=c.createRadialGradient(W/2,H*.45,10,W/2,H*.45,W*.5);r.addColorStop(0,'rgba(255,60,30,'+(.18+.22*(1-g.left/g.total))+')');r.addColorStop(1,'rgba(255,40,20,0)');c.fillStyle=r;c.fillRect(0,0,W,H)}
   // stage I shows the side in addition
   if(wind&&m.id===1&&g.left>.05){const [ax,ay,rot]={left:[.1,.5,Math.PI],right:[.9,.5,0],up:[.5,.1,-Math.PI/2],down:[.5,.9,Math.PI/2]}[g.show],near=g.left<=.42;c.save();c.translate(ax*W,ay*H);c.rotate(rot);c.fillStyle=near?'#ffe08aee':'#ffffff77';c.strokeStyle='#000a';c.lineWidth=3;const z=near?1.25:1;c.scale(z,z);c.beginPath();c.moveTo(20,0);c.lineTo(-8,-20);c.lineTo(-2,0);c.lineTo(-8,20);c.closePath();c.fill();c.stroke();c.restore()}
   // own guard
   if(guard){guard.t-=dt;if(guard.t<=0)guard=null;else if(guard.dir!=='down'){const s=pics[need.schwert],h=H*.78,sw=h*s.width/s.height,[x,y,a]={left:[.36,1.04,-.62],right:[.64,1.04,.62],up:[.24,.86,1.18]}[guard.dir];c.save();c.translate(x*W,y*H);c.rotate(a);c.globalAlpha=Math.min(1,guard.t*6);c.drawImage(s,-sw/2,-h*.82,sw,h);c.restore()}}
   for(const i of g.spots){const [x,y]=SPOTS[i],r=Math.max(24,Math.min(W,H)*.075)*(1+Math.sin(now*9)*.1);c.strokeStyle='#ffd76a';c.lineWidth=4;c.beginPath();c.arc(x/100*W,y/100*H,r,0,7);c.stroke();c.fillStyle='#ffd76a44';c.fill();c.strokeStyle='#fff';c.lineWidth=3;const f=Math.max(0,g.left/(g.s.open*(g.count===g.perfect?1.35:1)));c.beginPath();c.arc(x/100*W,y/100*H,r+7,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,f));c.stroke()}
   if(slash){slash.t-=dt;if(slash.t<=0)slash=null;else{c.strokeStyle='rgba(255,255,255,'+slash.t*4+')';c.lineWidth=6;c.beginPath();c.moveTo(slash.x-W*.16,slash.y+H*.1);c.quadraticCurveTo(slash.x,slash.y-10,slash.x+W*.16,slash.y-H*.12);c.stroke()}}
   sparks=sparks.filter(s=>(s.t-=dt)>0);for(const s of sparks){s.vy+=500*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;c.globalAlpha=Math.min(1,s.t*4);c.fillStyle=s.c;c.fillRect(s.x-2,s.y-2,4,4)}c.globalAlpha=1;c.restore();
   if(flash>0){flash-=dt;c.fillStyle='rgba(190,20,10,'+Math.max(0,flash*1.4)+')';c.fillRect(0,0,W,H)}
   // strength of the master, own standing
   const bwid=W*.72;c.fillStyle='#000a';c.fillRect(W*.14-3,9,bwid+6,14);for(let i=0;i<m.foe;i++){c.fillStyle=i<g.foe?'#c8463a':'#3a2a26';c.fillRect(W*.14+i*bwid/m.foe+1,12,bwid/m.foe-2,8)}
   for(let i=0;i<LIVES;i++){c.fillStyle=i<g.lives?'#e8c86a':'#4a4038';c.strokeStyle='#1a120c';c.lineWidth=2;const x=18+i*22,y=H-20;c.beginPath();c.moveTo(x-8,y-9);c.lineTo(x+8,y-9);c.lineTo(x+8,y);c.quadraticCurveTo(x+6,y+8,x,y+11);c.quadraticCurveTo(x-6,y+8,x-8,y);c.closePath();c.fill();c.stroke()}
  };
  // the portraits end at their frame: soften its sides
  const soft=new Map(),layer=(img,x,y,ww,hh)=>{let s=soft.get(img);if(!s){s=d.createElement('canvas');s.width=img.width;s.height=img.height;const k=s.getContext('2d');k.drawImage(img,0,0);k.globalCompositeOperation='destination-in';const l=k.createLinearGradient(0,0,img.width,0);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(.07,'#000');l.addColorStop(.93,'#000');l.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=l;k.fillRect(0,0,s.width,s.height);soft.set(img,s)}c.drawImage(s,x,y,ww,hh)};
  const finish=()=>{told=true;w.dataset.wagState=g.status;row.remove();const ok=g.status==='passed';if(ok&&mode==='exam'){const t=onPassed(m.id,g);if(t)end.append(el('p',null,t))}else if(ok)end.append(el('p',null,'Gut gefochten. In der Prüfung zählt es.'));end.append(btn('Noch einmal',()=>void start(m.id,mode),{cls:'pri',id:'again'}),btn('Zur Übersicht',()=>menu(),{id:'menu'}))};
  const loop=t=>{
   if(over||mine!==run||!root.isConnected||!cv.isConnected)return;if(last===null)last=t;const dt=Math.min(.1,(t-last)/1000);last=t;if(d.hidden){frame=win.requestAnimationFrame(loop);return}
   acc+=dt;while(acc>=STEP){acc-=STEP;duelStep(g)}
   if(g.note&&g.note!==shown){shown=g.note;if(g.note.kind==='hurt'){flash=.4;shake=.3}else if(g.note.kind!=='hit'){if(g.note.dir!=='down')burst(W*({left:.36,right:.64}[g.note.dir]??.5),H*.45,g.note.kind==='perfect'?'#bfe6ff':'#ffd98a',g.note.kind==='perfect'?34:18);shake=.1}}
   W=cv.clientWidth;H=cv.clientHeight;if(W&&H){const r=Math.min(2,win.devicePixelRatio||1);if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}c.setTransform(r,0,0,r,0,0);draw(dt)}
   const i='Treffer '+(m.foe-g.foe)+' / '+m.foe;if(count.textContent!==i)count.textContent=i;if(say.textContent!==g.message)say.textContent=g.message;if(g.status!=='active'&&!told)finish();frame=win.requestAnimationFrame(loop);
  };
  cv.focus({preventScroll:true});frame=win.requestAnimationFrame(loop);win.vcSpuere?.(g);if(win.__duelTest)win.__duelTest.game=g;
 }
 menu();return Object.freeze({dispose});
}
