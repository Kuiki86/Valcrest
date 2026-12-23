// View of the night vigil (decision 105). One finger turns the light; letting go gathers strength.
import {STEP,STAGES,ALTAR,REACH,SPREAD,CANDLES,BURN,vigil,vigilStep,decide} from './nachtwache.mjs';
const PICS={altar:'assets/combat2/objects/altar.webp',kapelle:'assets/nachtwache/kapelle.webp'},CSS=`.wac{display:flex;flex-direction:column;gap:8px}.wac p{margin:0}.wac canvas{display:block;width:100%;height:min(54dvh,540px);border:1px solid #8d7a4a;border-radius:8px;background:#0b0d16;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.wac-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}.wac-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.wac-frage{display:grid;gap:8px}.wac-frage button{min-height:56px;text-align:left;white-space:normal}.wac-frage span{display:block}`;
export function mountVigil(root,{base,passed,onPassed,onBack,seed,mentor='Dein Meister'}){
 const d=root.ownerDocument,win=d.defaultView,pics={};let over=false,run=0,frame=0;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.wac=o.id;b.addEventListener('click',f);return b};
 const fresh=()=>{run++;win.cancelAnimationFrame(frame);const s=el('style');s.textContent=CSS;const w=el('div','wac');root.replaceChildren(s,w);root.scrollIntoView?.({block:'start'});return w};
 const dispose=()=>{over=true;run++;win.cancelAnimationFrame(frame)};
 function menu(note){
  const w=fresh(),done=passed();w.dataset.wacState='menu';if(note)w.append(el('p',null,note));
  w.append(el('p',null,mentor+' stellt dir die Laterne hin: „Bis zum Morgen kniest du hier. Vertreibe die Schatten. Aber sieh genau hin: Die blassen Lichter sind Seelen auf dem Heimweg, und dein Feuer würde sie verbrennen.“'));
  STAGES.forEach((s,i)=>{const n=i+1,open=n===1||done.includes(n-1),box=el('div','card'),row=el('div','wac-row');box.append(el('b',null,['I','II','III'][i]+' · '+s.name+(done.includes(n)?' ✓':'')),el('p','small mute',s.text));row.append(btn('Üben',()=>void start(n,'practice'),{id:'practice-'+n}),btn('Prüfung',()=>void start(n,'exam'),{id:'exam-'+n,cls:'pri',disabled:!open}));box.append(row);w.append(box)});
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 async function start(n,mode){
  const w=fresh(),mine=run;w.dataset.wacState='loading';w.append(el('p',null,'Einen Augenblick …'));
  try{await Promise.all(Object.entries(PICS).map(async([id,file])=>{if(pics[id])return;const i=new Image();i.src=new URL(file,base).href;await i.decode();pics[id]=i}))}catch(_){if(!over&&mine===run)menu('Die Bilder konnten nicht geladen werden.');return}
  if(!over&&mine===run)play(n,mode);
 }
 function play(n,mode){
  const w=fresh(),mine=run,s=STAGES[n-1],g=vigil(n,seed()),cv=el('canvas'),c=cv.getContext('2d'),bar=el('div','wac-bar'),right=el('span'),say=el('p',null,g.message),ask=el('div','wac-frage'),row=el('div','wac-row'),end=el('div','wac-row'),calm=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let W=0,H=0,last=null,acc=0,told=false,wait=.8,finger=null,ash=[],asked=-1,clock=0,key=0,night=null,shine=null,dawn=0;w.dataset.wacState='active';say.setAttribute('role','status');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Nachtwache. Ziehe das Licht gegen die Schatten, meide die Seelen.');
  bar.append(el('b',null,(mode==='exam'?'Prüfung ':'Übung ')+['I','II','III'][n-1]+': '+s.name),right);ask.hidden=true;w.append(bar,cv,say,ask,row,end);
  const at=e=>{const b=cv.getBoundingClientRect();return W?[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]:null};
  cv.addEventListener('pointerdown',e=>{finger=at(e);cv.setPointerCapture?.(e.pointerId)});cv.addEventListener('pointermove',e=>{if(finger)finger=at(e)});for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,()=>{finger=null});
  // keyboard: arrows turn the light, space rests
  let turn=-Math.PI/2;w.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();key=e.key==='ArrowLeft'?-1:1}else if(e.key===' '&&e.target===cv){e.preventDefault();key=0;finger=null}});w.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))key=0});
  row.append(btn('Abbrechen',()=>menu(),{cls:'ghost',id:'cancel'}));
  const finish=()=>{told=true;w.dataset.wacState=g.status;row.remove();ask.hidden=true;const ok=g.status==='passed';if(ok&&mode==='exam'){const t=onPassed(n,g);if(t)end.append(el('p',null,t))}else if(ok)end.append(el('p',null,'Gut gewacht. In der Prüfung zählt es.'));end.append(btn('Noch einmal',()=>void start(n,mode),{cls:'pri',id:'again'}),btn('Zur Übersicht',()=>menu(),{id:'menu'}))};
  const question=()=>{const q=g.fragen[g.wave-1];finger=null;say.textContent='';ask.replaceChildren(el('p',null,q.text),...q.wahl.map(x=>{const b=btn('',()=>{if(!decide(g,x.id))return;ask.hidden=true;asked=-1;wait=1;cv.focus({preventScroll:true})},{id:'wahl-'+x.id});b.append(el('b',null,x.name),el('span','small',x.price));return b}));ask.hidden=false;ask.scrollIntoView?.({block:'nearest'})};
  const wisp=(o,x,y,u)=>{
   const soul=o.kind==='seele'||o.kind==='maske'&&!o.seen,t=clock*3+o.way,r=u*(o.kind==='huscher'?.034:soul?.036:.046);c.save();c.translate(x,y);if(o.fade!=null)c.globalAlpha=Math.max(0,o.fade);
   const q=c.createRadialGradient(0,0,0,0,0,r*(soul?3.4:2.6));q.addColorStop(0,soul?'rgba(170,215,255,.6)':'rgba(120,60,170,.55)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.beginPath();c.arc(0,0,r*3.4,0,7);c.fill();
   // a hooded figure in a torn cloak; souls fade out towards the ground
   const low=r*2.1,body=c.createLinearGradient(0,-r*2,0,low);if(soul){body.addColorStop(0,'rgba(236,246,255,.95)');body.addColorStop(.5,'rgba(170,205,240,.6)');body.addColorStop(1,'rgba(140,180,230,0)')}else{body.addColorStop(0,'#1a1026');body.addColorStop(.6,'#0a0612');body.addColorStop(1,'rgba(30,12,50,.55)')}
   c.fillStyle=body;c.beginPath();c.moveTo(0,-r*2);c.bezierCurveTo(r*.75,-r*1.9,r*.85,-r*1.1,r*.6,-r*.65);c.quadraticCurveTo(r*1.15,-r*.3,r*1.1+Math.sin(t)*r*.12,low*.75);
   for(let i=0;i<6;i++){const x0=r*1.1-i*r*.367;c.lineTo(x0-r*.18,low*(.98+.16*Math.sin(t+i*2.1)));c.lineTo(x0-r*.367,low*(.68+.08*Math.cos(t*1.3+i)))}c.quadraticCurveTo(-r*1.15,-r*.3,-r*.6,-r*.65);c.bezierCurveTo(-r*.85,-r*1.1,-r*.75,-r*1.9,0,-r*2);c.closePath();c.fill();if(!soul){c.strokeStyle='#7a48b088';c.lineWidth=1.3;c.stroke()}
   c.fillStyle=soul?'rgba(70,105,150,.5)':'#000';c.beginPath();c.ellipse(0,-r*1.2,r*.44,r*.52,0,0,7);c.fill();
   if(soul){c.strokeStyle='#e9f5ff';c.lineWidth=1.3;for(const e of [-1,1]){c.beginPath();c.arc(e*r*.19,-r*1.22,r*.11,.2,2.9);c.stroke()}}else{c.fillStyle=o.kind==='maske'?'#ffb14a':'#ff5648';for(const e of [-1,1]){c.beginPath();c.ellipse(e*r*.19,-r*1.2,r*.11,r*.055,e*.35,0,7);c.fill()}}
   // a mask gives itself away: a thin dark seam and no trailing sparks
   if(o.kind==='seele'){c.fillStyle='#ffffffcc';for(let i=0;i<3;i++){c.beginPath();c.arc(Math.sin(t+i*2)*r*1.3,r*1.5+((t*.6+i)%1)*r*1.6,r*.09,0,7);c.fill()}}
   if(o.lit>0&&o.fade==null){c.strokeStyle=o.kind==='seele'?'#ff7a5a':'#ffd76a';c.lineWidth=2.4;c.beginPath();c.arc(0,-r*.1,r*2.5,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,o.lit/(o.kind==='seele'?BURN:o.hp)));c.stroke()}
   c.restore()};
  const draw=dt=>{
   // One bright chapel: night lies over it, and light uncovers it where the lantern shines.
   const u=Math.min(W,H),ax=ALTAR[0]*W,ay=ALTAR[1]*H,K=pics.kapelle,z=Math.max(W/K.width,H/K.height),kx=(W-K.width*z)/2,ky=(H-K.height*z)*.4,hall=q=>q.drawImage(K,kx,ky,K.width*z,K.height*z);
   if(!night||night.width!==Math.round(W)||night.height!==Math.round(H)){night=d.createElement('canvas');shine=d.createElement('canvas');night.width=shine.width=Math.round(W);night.height=shine.height=Math.round(H);const q=night.getContext('2d');hall(q);q.globalCompositeOperation='multiply';q.fillStyle='#232c55';q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';q.fillStyle='rgba(6,8,20,.28)';q.fillRect(0,0,W,H)}
   c.drawImage(night,0,0,W,H);
   const lamp=[ax,ay-u*.1],on=g.aim&&!g.dim&&g.phase==='wache'&&g.status==='active',q=shine.getContext('2d');dawn=g.status==='passed'?Math.min(1,dawn+dt*(calm?9:.7)):0;
   q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);
   const glow=q.createRadialGradient(ax,ay,0,ax,ay,u*(.16+.05*g.candles));glow.addColorStop(0,'rgba(0,0,0,.9)');glow.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=glow;q.fillRect(0,0,W,H);
   if(on){const a=Math.atan2(g.aim[1]-ALTAR[1],g.aim[0]-ALTAR[0]),w2=SPREAD+g.wide,P=q=>[(ALTAR[0]+Math.cos(q)*REACH)*W,(ALTAR[1]+Math.sin(q)*REACH)*H],R=Math.max(1,Math.hypot(REACH*W*Math.cos(a),REACH*H*Math.sin(a)));
    for(const [k,o] of [[1,.5],[.86,.35],[.7,.35]]){const l=q.createRadialGradient(...lamp,0,...lamp,R);l.addColorStop(0,'rgba(0,0,0,'+o+')');l.addColorStop(.65,'rgba(0,0,0,'+o*.8+')');l.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=l;q.beginPath();q.moveTo(...lamp);for(let i=0;i<=12;i++)q.lineTo(...P(a-w2*k+i*w2*k/6));q.fill()}}
   if(dawn){q.fillStyle='rgba(0,0,0,'+dawn+')';q.fillRect(0,0,W,H)}
   q.globalCompositeOperation='source-in';hall(q);c.drawImage(shine,0,0,W,H);
   const aw=u*.36;c.drawImage(pics.altar,ax-aw/2,ay-aw*.62,aw,aw);
   // The candles stand along the slanted top of the altar, smaller towards its far end; the far ones come first.
   const all=Math.max(g.candles,CANDLES);for(let i=all-1;i>=0;i--){const t=.1+.8*(all>1?i/(all-1):.5),x=ax-aw/2+(.243+.502*t)*aw,y=ay-aw*.62+(.438-.118*t)*aw,e=u*(1.08-.24*t)*(all>5?.85:1),lit=i<g.candles,h=e*(.05+.008*(i*7%3)),r=e*.0095;
    c.fillStyle='rgba(20,10,4,.4)';c.beginPath();c.ellipse(x+r*1.1,y+r*.35,r*2.5,r*.95,-.24,0,7);c.fill();
    c.fillStyle='#8a5f28';c.beginPath();c.ellipse(x,y+r*.3,r*2,r*.85,0,0,7);c.fill();c.fillStyle='#e3b95f';c.beginPath();c.ellipse(x,y,r*2,r*.8,0,0,7);c.fill();
    const wax=c.createLinearGradient(x-r,0,x+r,0);wax.addColorStop(0,lit?'#fff8e2':'#8b8376');wax.addColorStop(.55,lit?'#f0dfb8':'#6f685d');wax.addColorStop(1,lit?'#c4a673':'#4d473f');c.fillStyle=wax;c.beginPath();c.moveTo(x-r,y-h);c.lineTo(x-r,y);c.ellipse(x,y,r,r*.4,0,Math.PI,0,true);c.lineTo(x+r,y-h);c.fill();c.beginPath();c.ellipse(x+r*.55,y-h*.72,r*.3,h*.22,0,0,7);c.fill();
    c.fillStyle=lit?'#ffe9b0':'#7d766a';c.beginPath();c.ellipse(x,y-h,r,r*.42,0,0,7);c.fill();c.strokeStyle='#2a1c10';c.lineWidth=Math.max(1,r*.28);c.beginPath();c.moveTo(x,y-h);c.lineTo(x,y-h-r*.9);c.stroke();
    if(lit){const f=calm?0:Math.sin(clock*9+i*2)*e*.003,q=y-h-r*.7,l=c.createRadialGradient(x,q-e*.014,0,x,q-e*.014,e*.055);l.addColorStop(0,'rgba(255,200,100,.55)');l.addColorStop(1,'rgba(255,170,70,0)');c.fillStyle=l;c.beginPath();c.arc(x,q-e*.014,e*.055,0,7);c.fill();
     for(const [k,col] of [[1,'#ffb347'],[.55,'#fff3c4']]){const m=e*.034*k+f,v=r*.95*k;c.fillStyle=col;c.beginPath();c.moveTo(x+f,q-m);c.bezierCurveTo(x+v*.5,q-m*.6,x+v,q-m*.3,x,q);c.bezierCurveTo(x-v,q-m*.3,x-v*.5,q-m*.6,x+f,q-m);c.fill()}}}
   for(const o of g.fading??[]){if(!ash.some(q=>q.id===o.id))ash.push({...o,fade:1})}for(const o of ash){o.fade-=dt*2.2;o.y-=dt*.05;wisp(o,o.x*W,o.y*H,u*(o.gone==='driven'?1+(1-o.fade)*.6:1))}ash=ash.filter(o=>o.fade>0);if(g.fading)g.fading=[];
   for(const o of [...g.list].sort((a,b)=>a.y-b.y))wisp(o,o.x*W,o.y*H,u);
   // strength of the light
   const gx=W*.12,gw=W*.76,gy=H-15;c.fillStyle='#000a';c.fillRect(gx-2,gy-2,gw+4,12);c.fillStyle=g.dim?'#a14a34':'#ffcf6a';c.fillRect(gx,gy,gw*g.light/Math.max(100,g.max),8);if(g.max!==100){c.fillStyle='#fff';c.fillRect(gx+gw*Math.min(1,g.max/Math.max(100,g.max)),gy-3,2,14)}
   if(g.phase==='frage'){c.fillStyle='rgba(6,8,16,.55)';c.fillRect(0,0,W,H)}
   if(dawn){const m=c.createRadialGradient(W/2,H*.3,0,W/2,H*.3,u*.9);m.addColorStop(0,'rgba(255,226,150,'+.35*dawn+')');m.addColorStop(1,'rgba(255,200,110,0)');c.fillStyle=m;c.fillRect(0,0,W,H)}
  };
  const loop=t=>{
   if(over||mine!==run||!root.isConnected||!cv.isConnected)return;if(last===null)last=t;const dt=Math.min(.25,(t-last)/1000);last=t;if(d.hidden){frame=win.requestAnimationFrame(loop);return}
   clock+=dt;if(key){turn=Math.max(-Math.PI,Math.min(0,turn+key*dt*2.6));finger=[ALTAR[0]+Math.cos(turn)*.5,ALTAR[1]+Math.sin(turn)*.5]}
   if(wait>0)wait-=dt;else{acc+=dt;while(acc>=STEP){acc-=STEP;vigilStep(g,finger)}}
   const r=Math.min(2,win.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(W&&H){if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}c.setTransform(r,0,0,r,0,0);draw(dt)}
   const i='Welle '+Math.min(s.waves,g.wave+1)+' / '+s.waves+' · Kerzen '+g.candles+' · Seelen '+g.saved;if(right.textContent!==i)right.textContent=i;
   if(g.phase==='frage'&&g.status==='active'){if(asked!==g.wave){asked=g.wave;question()}}else if(say.textContent!==g.message)say.textContent=g.message;
   if(g.status!=='active'&&!told)finish();frame=win.requestAnimationFrame(loop);
  };
  cv.focus({preventScroll:true});frame=win.requestAnimationFrame(loop);if(win.__vigilTest)win.__vigilTest.game=g;
 }
 menu();return Object.freeze({dispose});
}
