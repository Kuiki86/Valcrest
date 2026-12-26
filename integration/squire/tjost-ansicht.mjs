// View of the jousting (decision 109): from the own saddle. Tap in the beat, drag the lance, let go to strike.
import {STEP,RUNS,GEGNER,SCHLAEGE,TAKT,MOMENT,ZONEN,rider,tilt,spur,tiltStep,beatTime,point} from './tjost.mjs';
const PICS=['platz','quintana','dorian','ysolde','hals'],CSS=`.tjo{display:flex;flex-direction:column;gap:8px}.tjo p{margin:0}.tjo canvas{display:block;width:100%;height:min(56dvh,560px);border:1px solid #8d7a4a;border-radius:8px;background:#7a9ab8;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.tjo-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}.tjo-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}`;
export function mountTilt(root,{base,passed,onPassed,onBack,seed,mentor='Dame Ysolde Varr'}){
 const d=root.ownerDocument,win=d.defaultView,pics={};let over=false,run=0,frame=0;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.tjo=o.id;b.addEventListener('click',f);return b};
 const fresh=()=>{run++;win.cancelAnimationFrame(frame);const s=el('style');s.textContent=CSS;const w=el('div','tjo');root.replaceChildren(s,w);root.scrollIntoView?.({block:'start'});return w};
 const dispose=()=>{over=true;run++;win.cancelAnimationFrame(frame)};
 function menu(note){
  const w=fresh(),done=passed();w.dataset.tjoState='menu';if(note)w.append(el('p',null,note));w.append(el('p',null,mentor+' prüft den Sattelgurt: „Drei Anritte. Erst der Takt der Hufe, dann die ruhige Hand, und im letzten Augenblick der Stoß. Und wehe dir, du triffst das Ross.“'),el('p','small mute','Helm 3 · Schild 2 · Leib 1 · ein Punkt mehr, wenn die Lanze bricht.'));
  GEGNER.forEach((s,i)=>{const n=i+1,open=n===1||done.includes(n-1),box=el('div','card'),row=el('div','tjo-row');box.append(el('b',null,['I','II','III'][i]+' · '+s.name+(done.includes(n)?' ✓':'')),el('p','small mute',s.text));row.append(btn('Üben',()=>void start(n,'practice'),{id:'practice-'+n}),btn('Prüfung',()=>void start(n,'exam'),{id:'exam-'+n,cls:'pri',disabled:!open}));box.append(row);w.append(box)});
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 async function start(n,mode){
  const w=fresh(),mine=run;w.dataset.tjoState='loading';w.append(el('p',null,'Einen Augenblick …'));
  try{await Promise.all(PICS.map(async id=>{if(pics[id])return;const i=new win.Image();i.src=new URL('assets/tjost/'+id+'.webp',base).href;await i.decode();pics[id]=i}))}catch(_){if(!over&&mine===run)menu('Die Bilder konnten nicht geladen werden.');return}
  if(!over&&mine===run)play(n,mode);
 }
 function play(n,mode){
  const w=fresh(),mine=run,s=GEGNER[n-1],g=tilt(n,seed()),cv=el('canvas'),c=cv.getContext('2d'),bar=el('div','tjo-bar'),right=el('span'),say=el('p',null,g.message),row=el('div','tjo-row'),end=el('div','tjo-row'),calm=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let W=0,H=0,last=null,acc=0,told=false,wait=.9,finger=null,clock=0,way=0,bits=[],shake=0,flash=0,hit=null,feel=[],spin=0;w.dataset.tjoState='active';say.setAttribute('role','status');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Lanzenstechen gegen '+s.name+'. Erst im Takt tippen, dann mit der Lanze zielen und im rechten Augenblick loslassen.');
  bar.append(el('b',null,(mode==='exam'?'Prüfung ':'Übung ')+['I','II','III'][n-1]+': '+s.name),right);w.append(bar,cv,say,row,end);
  const at=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height-(e.pointerType==='touch'?.07:0)]};
  const tap=()=>{if(wait>0)return;const r=spur(g);if(r!==null)feel.push({t:.5,ok:r})};
  cv.addEventListener('pointerdown',e=>{if(!W)return;if(g.phase==='takt'){tap();return}finger=at(e);cv.setPointerCapture?.(e.pointerId)});cv.addEventListener('pointermove',e=>{if(finger)finger=at(e)});for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,()=>{finger=null});
  // keyboard: space taps the beat, arrows aim, space strikes
  const held=new Set();let key=null;w.addEventListener('keydown',e=>{if(e.key===' '&&e.target===cv){e.preventDefault();if(e.repeat)return;if(g.phase==='takt')tap();else{key=null;finger=null}}else if(e.key.startsWith('Arrow')){e.preventDefault();held.add(e.key)}});w.addEventListener('keyup',e=>held.delete(e.key));
  row.append(btn('Abbrechen',()=>menu(),{cls:'ghost',id:'cancel'}));
  const finish=()=>{told=true;w.dataset.tjoState=g.status;row.remove();const ok=g.status==='passed';if(ok&&mode==='exam'){const t=onPassed(n,g);if(t)end.append(el('p',null,t))}else if(ok)end.append(el('p',null,'Gut geritten. In der Prüfung zählt es.'));end.append(btn('Noch einmal',()=>void start(n,mode),{cls:'pri',id:'again'}),btn('Zur Übersicht',()=>menu(),{id:'menu'}))};
  function lance(tip){// from the saddle, lower right, to the tip
   const x0=W*.86,y0=H*1.04,x1=tip[0]*W,y1=tip[1]*H,a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0),u=Math.min(W,H),b0=u*.04,b1=u*.011,cut=g.phase==='stoss'&&g.last?.broke?.55:1;c.save();c.translate(x0,y0);c.rotate(a);c.lineJoin='round';
   const N=11;for(let i=0;i<N*cut;i++){const p=i/N,q=Math.min(cut,(i+1)/N),r0=b0+(b1-b0)*p,r1=b0+(b1-b0)*q,gr=c.createLinearGradient(0,-r0,0,r0);const [h,m,k]=i%2?['#ffe9b4','#d8ac52','#7a5320']:['#f08a70','#b03a2e','#571411'];gr.addColorStop(0,h);gr.addColorStop(.45,m);gr.addColorStop(1,k);c.fillStyle=gr;c.beginPath();c.moveTo(l*p,-r0);c.lineTo(l*q+(i%2?6:0),-r1);c.lineTo(l*q-(i%2?0:6),r1);c.lineTo(l*p,r0);c.fill()}
   if(cut<1){c.fillStyle='#f3dcae';c.beginPath();c.moveTo(l*cut,-b0*.5);for(let i=0;i<6;i++)c.lineTo(l*cut+(i%2?4:u*.05),-b0*.5+i*b0*.2);c.lineTo(l*cut,b0*.5);c.fill()}
   else{c.fillStyle='#e6ebf1';c.strokeStyle='#2a3038';c.lineWidth=1.4;c.beginPath();c.arc(l,0,b1*1.5,0,7);c.fill();c.stroke();for(const q of [-.7,0,.7]){c.beginPath();c.moveTo(l+b1*.6,q*b1*1.4-b1*.5);c.lineTo(l+b1*3.1,q*b1*2.1);c.lineTo(l+b1*.6,q*b1*1.4+b1*.5);c.fill();c.stroke()}}
   // hand guard
   const v=c.createLinearGradient(0,-b0*2.4,0,b0*2.4);v.addColorStop(0,'#f4f7fa');v.addColorStop(.5,'#9aa3ad');v.addColorStop(1,'#3a4048');c.fillStyle=v;c.strokeStyle='#20262c';c.lineWidth=2;c.beginPath();c.ellipse(l*.13,0,b0*.8,b0*2.5,0,0,7);c.fill();c.stroke();c.restore();
  }
  function draw(dt){
   const u=Math.min(W,H),pace=g.phase==='takt'?.35+g.speed*.5:g.phase==='ritt'?.8+g.speed*.7:Math.max(0,1.2-g.t*1.1);way+=dt*pace;const bob=calm?0:Math.sin(way*13)*u*.011*pace,P=pics.platz,z=Math.max(W/P.width,H/P.height)*1.12;
   shake=Math.max(0,shake-dt*2.6);c.save();if(shake&&!calm)c.translate(Math.sin(clock*70)*shake*u*.02,Math.cos(clock*57)*shake*u*.02);
   c.drawImage(P,W/2-P.width*z*.5,H*.415-P.height*z*.42+bob*.6,P.width*z,P.height*z);
   // the wooden barrier runs beside us into the depth
   const V=[W*.5,H*.415+bob*.6],Q=k=>[V[0]-W*.1*k,V[1]+H*.86*k],T=k=>[V[0]-W*.1*k,V[1]+H*.36*k];const plank=(k0,k1,col)=>{const a=Q(k0),b=Q(k1),e=T(k1),f=T(k0);c.fillStyle=col;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...e);c.lineTo(...f);c.fill()};
   const r=rider(g),far=()=>{for(let i=26;i>=0;i--){const q=(i-(way*3)%1)/3.2+.32,k0=.3/(q+.31),k1=.3/(q+.01);if(q<0)continue;plank(Math.min(2.4,k0),Math.min(2.4,k1),(i+Math.floor(way*3))%2?'#a8322c':'#efe4c8')}const a=T(.04),b=T(2.4);c.fillStyle='#5a3c22';c.beginPath();c.moveTo(...a);c.lineTo(b[0]-u*.05,b[1]);c.lineTo(b[0]+u*.05,b[1]);c.fill()};
   const pic=pics[s.id],k=r.k*H*(n===1?.86:1.02),ww=k*pic.width/pic.height;let X=r.x*W,Y=r.y*H+bob*.4;
   if(g.phase==='stoss'){const q=Math.min(1,g.t*1.3);X-=W*.55*q*q;c.save();c.globalAlpha=1-q*.9}else c.save();
   {const foot=Y+k*.5;c.fillStyle='rgba(40,26,10,.3)';c.beginPath();c.ellipse(X,foot,ww*.42,k*.035,0,0,7);c.fill();if(n>1&&g.phase==='ritt'&&!calm&&Math.random()<.7)bits.push({x:X+(Math.random()-.5)*ww*.5,y:foot,vx:(Math.random()-.5)*40,vy:-20-Math.random()*40,t:.6,r:k*.012+1,c:'#d8bd86'});c.translate(X,Y+(n>1?Math.sin(g.t*14)*k*.012:0));if(n===1)c.rotate(Math.sin(clock*1.7)*.012+spin);else if(g.phase==='stoss'&&g.last?.points>=2)c.rotate(-g.t*.35);c.drawImage(pic,-ww/2,-k*.5,ww,k)}c.restore();
   far();
   if(mode!=='exam'&&g.phase==='ritt'){c.save();c.lineWidth=2;for(const q of ZONEN){if(q.id==='leib')continue;c.strokeStyle={helm:'#ffd76a',schild:'#9be08a',ross:'#ff6a5a'}[q.id];c.globalAlpha=.75;c.beginPath();c.ellipse((r.x+q.dx*r.k)*W,(r.y+q.dy*r.k)*H+bob*.4,q.rx*r.k*W,q.ry*r.k*H,0,0,7);c.stroke()}c.restore()}
   const N=pics.hals,nh=H*.5,nw=nh*N.width/N.height;c.drawImage(N,W*.56-nw/2,H*.66+bob*2.1,nw,nh);
   const tip=g.phase==='stoss'&&g.last?g.last.tip:point(g);if(g.phase!=='takt')lance(tip);else lance([.6,.5+Math.sin(way*13)*.006]);
   if(g.phase==='ritt'){const left=s.ride-g.t,x=tip[0]*W,y=tip[1]*H,R=u*(.035+.16*Math.max(0,left/s.ride)),now=left<=MOMENT;c.strokeStyle=now?'#8df0a2':'#ffffffcc';c.lineWidth=now?5:2.6;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.strokeStyle='#ffd76a';c.lineWidth=2;c.beginPath();c.arc(x,y,u*.035,0,7);c.stroke();if(now){c.fillStyle='#fff';c.strokeStyle='#20140a';c.lineWidth=5;c.font='700 '+Math.round(u*.06)+'px Georgia,serif';c.textAlign='center';c.strokeText('Loslassen!',W/2,H*.16);c.fillText('Loslassen!',W/2,H*.16);c.textAlign='start'}}
   if(g.phase==='takt'){// hoof beats run towards the ring
    const y=H*.9,x0=W*.5,w0=W*.4;c.fillStyle='rgba(18,12,6,.72)';c.beginPath();c.roundRect(W*.06,y-u*.06,W*.88,u*.12,u*.06);c.fill();c.strokeStyle='#ffd76a';c.lineWidth=4;c.beginPath();c.arc(x0,y,u*.045,0,7);c.stroke();for(let i=0;i<SCHLAEGE;i++){const q=beatTime(i)-g.t,x=x0+q/1.5*w0;if(x<W*.08||x>W*.92)continue;const got=g.taps[i];c.globalAlpha=got?.9:q<-TAKT?.25:1;c.fillStyle=got?'#8df0a2':'#f4efe5';c.lineWidth=u*.014;c.strokeStyle=c.fillStyle;c.save();c.translate(x,y);c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,u*.024,.7,Math.PI*2-.7);c.stroke();c.restore();c.globalAlpha=1}
    for(const f of feel){f.t-=dt;c.fillStyle=f.ok?'#8df0a2':'#ff8a6a';c.globalAlpha=Math.max(0,f.t*2);c.font='700 '+Math.round(u*.05)+'px Georgia,serif';c.textAlign='center';c.fillText(f.ok?'Hopp!':'Daneben',W/2,y-u*(.1+.1*(.5-f.t)));c.textAlign='start';c.globalAlpha=1}feel=feel.filter(f=>f.t>0)}
   // speed
   c.fillStyle='#000a';c.fillRect(W*.06,12,W*.3,10);c.fillStyle=g.speed>=.55?'#8df0a2':'#ffcf6a';c.fillRect(W*.06,12,W*.3*g.speed,10);c.fillStyle='#fff';c.fillRect(W*.06+W*.3*.55,9,2,16);
   if(g.phase==='stoss'&&hit!==g.last){hit=g.last;if(hit.zone){flash=1;shake=1;if(n===1)spin=.001;const m=hit.broke?46:16;for(let i=0;i<m&&!calm;i++)bits.push({x:tip[0]*W,y:tip[1]*H,vx:(Math.random()-.5)*W*1.1,vy:(Math.random()-.75)*H*.9,t:.7+Math.random()*.6,r:2+Math.random()*4,c:['#f3dcae','#b03a2e','#d8ac52','#fff'][i%4],l:hit.broke&&i%2})}}if(n===1)spin=g.phase==='stoss'&&hit?.points>0?spin+dt*5:0;
   for(const b of bits){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=H*1.1*dt*(b.l||b.r>2?1:.1);c.globalAlpha=Math.max(0,Math.min(1,b.t*1.6));c.fillStyle=b.c;c.save();c.translate(b.x,b.y);c.rotate(b.t*9);if(b.l)c.fillRect(-b.r*3,-1.6,b.r*6,3.2);else{c.beginPath();c.arc(0,0,b.r,0,7);c.fill()}c.restore()}c.globalAlpha=1;bits=bits.filter(b=>b.t>0).slice(-220);
   if(flash>0){flash-=dt*4;const gl=c.createRadialGradient(tip[0]*W,tip[1]*H,0,tip[0]*W,tip[1]*H,u*.6);gl.addColorStop(0,'rgba(255,250,220,'+Math.max(0,flash)*.95+')');gl.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=gl;c.fillRect(0,0,W,H)}
   if(g.phase==='stoss'){c.fillStyle='#fff6dc';c.strokeStyle='#20140a';c.lineWidth=6;c.textAlign='center';c.font='700 '+Math.round(u*.09)+'px Georgia,serif';const x=!hit?.zone?'Vorbei':hit.points<0?'Schande!':hit.points+(hit.points===1?' Punkt':' Punkte');c.strokeText(x,W/2,H*.2);c.fillText(x,W/2,H*.2);if(hit?.broke){c.font='600 '+Math.round(u*.05)+'px Georgia,serif';c.strokeText('Lanzenbruch',W/2,H*.27);c.fillText('Lanzenbruch',W/2,H*.27)}c.textAlign='start'}
   c.restore();
  }
  const loop=t=>{
   if(over||mine!==run||!root.isConnected||!cv.isConnected)return;frame=win.requestAnimationFrame(loop);if(last===null)last=t;const dt=Math.min(.2,(t-last)/1000);last=t;if(d.hidden)return;clock+=dt;
   if(held.size&&g.phase==='ritt'){key??=[.6,.6];key[0]=Math.max(0,Math.min(1,key[0]+(held.has('ArrowRight')-held.has('ArrowLeft'))*dt*.42));key[1]=Math.max(0,Math.min(1,key[1]+(held.has('ArrowDown')-held.has('ArrowUp'))*dt*.42));finger=[...key]}if(g.phase!=='ritt'){key=null;finger=null}
   if(wait>0)wait-=dt;else{acc+=dt;while(acc>=STEP){acc-=STEP;tiltStep(g,finger)}}
   const r=Math.min(2,win.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(W&&H){if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}c.setTransform(r,0,0,r,0,0);draw(dt)}
   const i='Anritt '+Math.min(RUNS,g.run+1)+' / '+RUNS+' · Punkte '+g.points+' / '+s.need;if(right.textContent!==i)right.textContent=i;if(say.textContent!==g.message)say.textContent=g.message;if(g.status!=='active'&&!told)finish();
  };
  cv.focus({preventScroll:true});frame=win.requestAnimationFrame(loop);win.vcSpuere?.(g);if(win.__tiltTest)win.__tiltTest.game=g;
 }
 menu();return Object.freeze({dispose});
}
