// View of the hunters' examinations (decision 100): fire, quick shooting, forest run.
import {STEP,GAMES,FAILS,PLACES,fire,fireStep,shooting,shootingStep,shootAt,visible,forest,runStep,steer,height} from './jagdspiele.mjs';
export const ASSETS=Object.freeze({jagd:'assets/jagdspiele/',bogen:'assets/bogenpruefung/',wald:'assets/kampfgelaende-wege/',ding:'assets/combat2/objects/'});
const PICS={feuer:['bogen:gelaende','bogen:heu','jagd:hand'],schuss:['bogen:gelaende','bogen:puppe','bogen:puppe_getroffen','jagd:freund','ding:bush','ding:rock','bogen:fass','bogen:kiste'],lauf:['jagd:lauf_links','jagd:lauf_rechts','jagd:lauf_sprung','jagd:lauf_rutschen','jagd:ast','jagd:dickicht','jagd:stamm','wald:baum_eiche','wald:baum_fichte','wald:baum_birke','ding:bush','ding:rock']};
const CSS=`.jag{display:flex;flex-direction:column;gap:8px}.jag p{margin:0}.jag canvas{display:block;width:100%;height:min(46dvh,460px);border:1px solid #8d7a4a;border-radius:8px;background:#2a3a22;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.jag-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}.jag-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.jag-row button.big{flex:1 1 60px;min-height:52px;touch-action:none;user-select:none;-webkit-user-select:none}`;
export function mountHunts(root,{base,passed,onPassed,onBack,seed,mentor='Deine Meisterin'}){
 const d=root.ownerDocument,win=d.defaultView,pics={};let over=false,run=0,frame=0;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.jag=o.id;if(f)b.addEventListener('click',f);return b};
 const fresh=()=>{run++;win.cancelAnimationFrame(frame);const s=el('style');s.textContent=CSS;const w=el('div','jag');root.replaceChildren(s,w);return w};
 const dispose=()=>{over=true;run++;win.cancelAnimationFrame(frame)};
 function menu(note){
  const w=fresh();w.dataset.jagState='menu';if(note)w.append(el('p',null,note));w.append(el('p',null,mentor+' nickt dir zu: „Schießen allein macht keinen Jäger. Feuer, schnelle Augen und flinke Füße gehören dazu.“'));
  for(const [k,g] of Object.entries(GAMES)){const done=passed(k),box=el('div','card');box.append(el('b',null,g.name+' ('+done.length+'/3)'),el('p','small mute',g.intro));
   g.stages.forEach((s,i)=>{const n=i+1,open=n===1||done.includes(n-1),row=el('div','jag-row');row.append(el('span','small',['I','II','III'][i]+' · '+s.name+(done.includes(n)?' ✓':'')),btn('Üben',()=>void start(k,n,'practice'),{disabled:!open,id:'practice-'+k+n}),btn('Prüfung',()=>void start(k,n,'exam'),{disabled:!open,cls:'pri',id:'exam-'+k+n}));box.append(row)});w.append(box)}
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 async function start(k,n,mode){
  const w=fresh(),mine=run;w.dataset.jagState='loading';w.append(el('p',null,'Einen Augenblick …'));
  try{await Promise.all(PICS[k].map(async id=>{if(pics[id])return;const [dir,name]=id.split(':'),i=new Image();i.src=new URL(ASSETS[dir]+name+'.webp',base).href;await i.decode();pics[id]=i}))}catch(_){if(!over&&mine===run)menu('Die Prüfung konnte nicht geladen werden. Versuche es erneut.');return}
  if(!over&&mine===run)play(k,n,mode);
 }
 function play(k,n,mode){
  const w=fresh(),mine=run,G=GAMES[k],s=G.stages[n-1],g={feuer:fire,schuss:shooting,lauf:forest}[k](n,seed()),cv=el('canvas'),c=cv.getContext('2d'),bar=el('div','jag-bar'),left=el('b',null,(mode==='exam'?'Prüfung ':'Übung ')+['I','II','III'][n-1]+': '+s.name),right=el('span'),say=el('p'),row=el('div','jag-row'),end=el('div','jag-row');
  const keys=x=>win.matchMedia?.('(hover: hover)').matches?[el('span','small mute','Tastatur: '+x)]:[],calm=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let W=0,H=0,last=null,acc=0,since=0,told=false,wait=k==='lauf'?1.6:.8,parts=[];
  w.dataset.jagState='active';w.dataset.jagGame=k;say.setAttribute('role','status');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',G.name+'. '+G.intro);bar.append(left,right);w.append(bar,cv,say,row,end);
  const at=e=>{const b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height}};
  const puff=(x,y,col,m=1,r=.02)=>{for(let i=0;i<m;i++)parts.push({x,y,vx:(Math.random()-.5)*.12,vy:-.08-Math.random()*.16,t:1,r:r*(.6+Math.random()),c:col})};
  let tools={};
  // ---- one block per game: input and drawing
  if(k==='feuer'){
   let hand=.5,travel=0,share=0,grab=null,blow=false,turn=0;const b=btn('Pusten (halten)',null,{cls:'pri big',id:'blow'});
   const on=e=>{e.preventDefault();blow=true},off=()=>{blow=false};b.addEventListener('pointerdown',on);for(const t of ['pointerup','pointercancel','pointerleave'])b.addEventListener(t,off);
   cv.addEventListener('pointerdown',e=>{grab=at(e).x;cv.setPointerCapture?.(e.pointerId);if(g.phase==='pusten')blow=true});cv.addEventListener('pointermove',e=>{if(grab===null)return;const x=at(e).x;travel+=Math.abs(x-grab);turn+=(x-grab)*22;hand=Math.max(.15,Math.min(.85,x));grab=x});for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,()=>{grab=null;blow=false});
   let side=0;w.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.repeat)return;const q=e.key==='ArrowLeft'?-1:1;if(q!==side){side=q;travel+=.42;turn+=q*7;hand=.5+q*.2}}else if(e.key===' '&&g.phase==='pusten'){e.preventDefault();blow=true}});w.addEventListener('keyup',e=>{if(e.key===' '){e.preventDefault();blow=false}});
   row.append(b,...keys('Pfeiltasten links und rechts im Wechsel, Leertaste pustet.'));
   // The way of the hand is spread over the real time it took, so a slow device does not see a faster hand.
   tools={before(real){share=real>0?travel*STEP/real:0;travel=0},step(){fireStep(g,share,blow&&g.phase==='pusten')},info:()=>'Noch '+Math.max(0,Math.ceil(s.seconds-g.t))+' s',
    draw(dt){
     c.drawImage(pics['bogen:gelaende'],150,430,620,370,0,0,W,H);c.fillStyle='rgba(14,16,34,'+(.42+.2*Math.min(1,g.t/s.seconds))+')';c.fillRect(0,0,W,H);
     if(s.gust){c.strokeStyle=g.gust>0?'#dfe9ffcc':'#c3d2ee55';c.lineWidth=1.4;for(let i=0;i<40;i++){const x=((i*97+g.t*(g.gust>0?-500:-160))%W+W)%W,y=(i*53+g.t*420)%H;c.beginPath();c.moveTo(x,y);c.lineTo(x-(g.gust>0?16:5),y+14);c.stroke()}}
     const y=H*.74,x=W*.5,u=Math.min(W,H*1.4),lit=g.phase==='pusten';
     if(lit||g.heat>40){const a=lit?.35+.4*g.flame/100:(g.heat-40)/220,r=u*(lit?.36:.2),q=c.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'rgba(255,170,60,'+a+')');q.addColorStop(1,'rgba(255,120,20,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}
     c.drawImage(pics['bogen:heu'],x-u*.13,y-u*.03,u*.26,u*.13);c.fillStyle='#4f3520';c.fillRect(x-u*.3,y-u*.015,u*.6,u*.05);c.fillStyle='#8a6238';c.fillRect(x-u*.3,y-u*.015,u*.6,u*.018);c.fillStyle='#17100a';c.beginPath();c.ellipse(x,y-u*.008,u*.028,u*.01,0,0,7);c.fill();
     if(!lit){c.save();c.beginPath();c.rect(x-u*.02,y-u*.42,u*.04,u*.412);c.clip();c.fillStyle='#a47a48';c.fillRect(x-u*.02,y-u*.42,u*.04,u*.42);c.strokeStyle='#5a3a1c';c.lineWidth=2;for(let i=-12;i<30;i++){const yy=y-u*.42+((i*14+turn*3)%(u*.7));c.beginPath();c.moveTo(x-u*.02,yy);c.lineTo(x+u*.02,yy+12);c.stroke()}c.restore();
      // two palms with the spindle between them; they move against each other
      const pic=pics['jagd:hand'],hh=u*.4,hw=hh*pic.width/pic.height,sh=(hand-.5)*u*.22;for(const q of [-1,1]){c.save();c.translate(x+q*u*.012,y-u*.03+q*sh);c.scale(q,1);c.rotate(.12);if(q<0)c.globalAlpha=.98;c.drawImage(pic,-hw*.18,-hh*.98,hw,hh);c.restore()}
      if(g.heat>25&&Math.random()<g.heat/90)puff(.5+(Math.random()-.5)*.04,.73,'rgba(205,205,205,.5)',1,.016+g.heat/6000)}
     else{const f=g.flame/100;for(let i=0;i<7;i++){const fl=Math.sin(g.t*11+i*1.7)*u*.008,hh=u*(.05+.24*f)*(1-Math.abs(i-3)*.2);c.fillStyle=['#ff8a1ecc','#ffb52ecc','#ffe27acc'][i%3];c.beginPath();c.moveTo(x+(i-3)*u*.022-u*.02,y);c.quadraticCurveTo(x+(i-3)*u*.02+fl-u*.02,y-hh*.6,x+(i-3)*u*.014+fl*2,y-hh);c.quadraticCurveTo(x+(i-3)*u*.02+fl+u*.02,y-hh*.6,x+(i-3)*u*.022+u*.02,y);c.fill()}if(blow)puff(.4,.7,'rgba(230,240,255,.35)',1,.012)}
     // gauge
     const gx=W*.08,gw=W*.84,gy=H*.06,gh=16;c.fillStyle='#0009';c.fillRect(gx-3,gy-3,gw+6,gh+6);if(lit){c.fillStyle='#5b7f3a';c.fillRect(gx+gw*.45,gy,gw*.35,gh);c.fillStyle='#ffd76a';c.fillRect(gx+gw*g.flame/100-3,gy-4,6,gh+8);c.fillStyle='#fff';c.font='13px sans-serif';c.fillText('Flamme · gehalten '+g.held.toFixed(1)+' / '+s.flame+' s',gx,gy+gh+18)}else{const q=c.createLinearGradient(gx,0,gx+gw,0);q.addColorStop(0,'#58606a');q.addColorStop(.6,'#c96a28');q.addColorStop(1,'#ffcf5a');c.fillStyle=q;c.fillRect(gx,gy,gw*g.heat/100,gh);c.fillStyle='#fff';c.font='13px sans-serif';c.fillText('Hitze',gx,gy+gh+18)}
     b.disabled=g.phase!=='pusten';
    }};
  }else if(k==='schuss'){
   const cover=['ding:bush','bogen:fass','ding:rock','bogen:kiste','ding:bush','ding:rock','bogen:fass','ding:bush','bogen:kiste'],marks=[],numbers=keys('').length>0;
   const size=p=>Math.min(W*.2,H*.26)*(.62+.38*(PLACES[p][1]-38)/50);
   const fire1=p=>{const r=shootAt(g,p);if(!r)return;const [x,y]=PLACES[p];marks.push({x:x/100,y:y/100,t:.6,r});if(r!=='miss')puff(x/100,y/100-.08,r==='hit'?'#e9c877':'#7fa8ff',9,.012)};
   cv.addEventListener('pointerdown',e=>{const q=at(e);let best=-1,m=1e9;PLACES.forEach(([x,y],i)=>{const u=size(i),dx=(q.x-x/100)*W,dy=(q.y-y/100)*H+u*.62,v=Math.hypot(dx/(u*.62),dy/(u*.85));if(v<m){m=v;best=i}});if(m<1)fire1(best);else{g.miss++;marks.push({x:q.x,y:q.y,t:.5,r:'miss'})}});
   w.addEventListener('keydown',e=>{const i='123456789'.indexOf(e.key);if(i>=0&&!e.repeat){e.preventDefault();fire1(i)}});row.append(...keys('Ziffern 1 bis 9 wie im Bild.'));
   tools={step:()=>shootingStep(g),info:()=>'Puppen '+g.hits+' / '+s.need+' · Kameraden '+g.bad+' / '+FAILS+' · noch '+g.fig.filter(f=>f.at>g.t).length,
    draw(dt){
     const q=Math.max(W/620,H/372);c.drawImage(pics['bogen:gelaende'],440,428,620,372,(W-620*q)/2,H-372*q,620*q,372*q);
     const live=visible(g);[...PLACES.keys()].sort((a,b)=>PLACES[a][1]-PLACES[b][1]).forEach(i=>{const [px,py]=PLACES[i],u=size(i),x=px/100*W,y=py/100*H,f=live.find(f=>f.place===i)??g.fig.find(f=>f.place===i&&f.hit!==null&&g.t-f.hit<.45);
      if(f){const up=f.hit!==null?1-(g.t-f.hit)/.45:Math.min(1,(g.t-f.at)/.12,(f.until-g.t)/.12),pic=pics[f.friend?'jagd:freund':f.hit!==null?'bogen:puppe_getroffen':'bogen:puppe'],h=u*1.75,ww=h*pic.width/pic.height;c.save();c.beginPath();c.rect(0,0,W,y);c.clip();c.drawImage(pic,x-ww/2,y-h*.98*up,ww,h);c.restore()}
      const cp=pics[cover[i]],cw=u*1.35,ch=cw*(cover[i].startsWith('ding')?1:cp.height/cp.width);if(cover[i].startsWith('ding'))c.drawImage(cp,x-cw*.72,y-cw*.93,cw*1.44,cw*1.44);else c.drawImage(cp,x-cw*.36,y-ch*.28,cw*.72,ch*.72);
      c.fillStyle='#fff9';c.font='11px sans-serif';if(numbers)c.fillText(String(i+1),x-3,y+u*.42)});
     for(const m of marks){m.t-=dt;c.globalAlpha=Math.max(0,m.t*2);c.strokeStyle={hit:'#ffd76a',friend:'#ff5a4a',miss:'#ffffff'}[m.r];c.lineWidth=3;c.beginPath();const r=10+(.6-m.t)*40;c.arc(m.x*W,m.y*H-(m.r==='miss'?0:H*.1),r,0,7);c.stroke();c.globalAlpha=1}while(marks[0]?.t<=0)marks.shift();
    }};
  }else{
   let from=null;const go=x=>{if(wait<=0)steer(g,x)};
   cv.addEventListener('pointerdown',e=>{from={x:e.clientX,y:e.clientY,used:false};cv.setPointerCapture?.(e.pointerId)});
   cv.addEventListener('pointermove',e=>{if(!from||from.used)return;const dx=e.clientX-from.x,dy=e.clientY-from.y;if(Math.max(Math.abs(dx),Math.abs(dy))<26)return;from={x:e.clientX,y:e.clientY,used:true};go(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')});for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,()=>{from=null});
   w.addEventListener('keydown',e=>{const x={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'up'}[e.key];if(x){e.preventDefault();if(!e.repeat)go(x)}});
   for(const [t,x,l] of [['←','left','Nach links'],['↑','up','Springen'],['↓','down','Rutschen'],['→','right','Nach rechts']]){const b=btn(t,null,{cls:'big',id:x});b.setAttribute('aria-label',l);b.addEventListener('pointerdown',e=>{e.preventDefault();go(x)});row.append(b)}
   const trees=[];for(let z=0;z<g.total+90;z+=2.6)for(const q of [-1,1])trees.push({z:z+((z*7.3+q*3)%1.7),x:q*(2.7+((z*13.7+q*5)%10+10)%10*.33),p:['wald:baum_fichte','wald:baum_eiche','wald:baum_birke','ding:bush'][Math.floor(((z*3.1+q*11)%4+4)%4)]});
   tools={step(){if(wait<=0)runStep(g)},info:()=>'Noch '+Math.max(0,Math.ceil(g.total-g.z))+' Schritte · Stürze '+g.falls+' / '+FAILS,
    draw(dt){
     // road in perspective: the camera stands behind the runner, z ahead grows into the wood
     const hy=H*.3,near=2.6,P=(x,z,y=0)=>{const k=near/(z+near);return {x:W/2+(x-g.x*.55)*Math.min(W*.34,H*.42)*k,y:hy+(H*.86-hy)*k-y*H*.42*k,k}};
     const sky=c.createLinearGradient(0,0,0,H*.4);sky.addColorStop(0,'#22402f');sky.addColorStop(1,'#a9bd84');c.fillStyle=sky;c.fillRect(0,0,W,H*.4);const gr=c.createLinearGradient(0,hy,0,H);gr.addColorStop(0,'#7d9156');gr.addColorStop(1,'#3f5a2c');c.fillStyle=gr;c.fillRect(0,hy,W,H-hy);
     const a=P(-1.62,60),b=P(1.62,60),e=P(1.62,-1.2),f=P(-1.62,-1.2);c.fillStyle='#8d7147';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(e.x,e.y);c.lineTo(f.x,f.y);c.fill();
     for(let i=0;i<34;i++){const z=i*2-(g.z%2),q=P(((i+Math.floor(g.z/2))*37%29)/10-1.4,z);if(z<-1)continue;c.fillStyle=i%2?'#6f573599':'#b1936188';c.beginPath();c.ellipse(q.x,q.y,26*q.k,5*q.k,0,0,7);c.fill()}
     for(const x of [-.5,.5]){const q=P(x,50),r=P(x,-1.2);c.strokeStyle='#5f7a3a66';c.lineWidth=3;c.setLineDash([10,16]);c.beginPath();c.moveTo(r.x,r.y);c.lineTo(q.x,q.y);c.stroke();c.setLineDash([])}
     const L=[];for(const t of trees)if(t.z>g.z-1.5&&t.z<g.z+46)L.push({z:t.z-g.z,d:()=>{const q=P(t.x,t.z-g.z),pic=pics[t.p],u=(t.p==='ding:bush'?1.5:3.6)*Math.min(W*.34,H*.42)*q.k;c.globalAlpha=Math.min(1,(46-(t.z-g.z))/10);c.drawImage(pic,q.x-u/2,q.y-u*.93,u,u);c.globalAlpha=1}});
     for(const r of g.rows)if(r.z>g.z-1.2&&r.z<g.z+46)for(const o of r.row)L.push({z:r.z-g.z-.01,d:()=>{const z=r.z-g.z,q=P(o.lane,z),m=Math.min(W*.34,H*.42)*q.k;c.globalAlpha=Math.min(1,(46-z)/8);
      if(o.kind==='dicht'){c.drawImage(pics['jagd:dickicht'],q.x-m*.56,q.y-m*1.02,m*1.12,m*1.06)}
      else if(o.kind==='tief'){const pic=pics[o.look?'jagd:stamm':'ding:rock'];if(o.look)c.drawImage(pic,q.x-m*.52,q.y-m*.34,m*1.04,m*.38);else c.drawImage(pic,q.x-m*.5,q.y-m*.9,m,m)}
      else{c.fillStyle='#5a3a1c';for(const s of [-.5,.5])c.fillRect(q.x+s*m-m*.035,q.y-m*1.12,m*.07,m*1.12);c.drawImage(pics['jagd:ast'],q.x-m*.6,q.y-m*1.24,m*1.2,m*.42)}c.globalAlpha=1}});
     const hero={z:0,d:()=>{const q=P(g.x,0),m=Math.min(W*.34,H*.42),jump=height(g),st=g.slide>0?'jagd:lauf_rutschen':jump?'jagd:lauf_sprung':Math.floor(g.z/1.15)%2?'jagd:lauf_links':'jagd:lauf_rechts',pic=pics[st],h=m*(g.slide>0?.5:1.02),ww=h*pic.width/pic.height;c.fillStyle='#0005';c.beginPath();c.ellipse(q.x,q.y,m*.3*(1-jump*.4),m*.07,0,0,7);c.fill();if(g.safe>0&&Math.floor(g.t*14)%2)c.globalAlpha=.45;c.drawImage(pic,q.x-ww/2,q.y-h-jump*m*.62-(st.includes('links')||st.includes('rechts')?Math.abs(Math.sin(g.z*1.35))*m*.05:0),ww,h);c.globalAlpha=1}};
     L.push(hero);L.sort((a,b)=>b.z-a.z);for(const o of L)o.d();
     c.fillStyle='#0008';c.fillRect(W*.08,10,W*.84,8);c.fillStyle='#ffd76a';c.fillRect(W*.08,10,W*.84*Math.min(1,g.z/g.total),8);
     if(wait>0&&!told){c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=5;c.font='bold 40px serif';c.textAlign='center';const t=wait>1?'Bereit?':'Los!';c.strokeText(t,W/2,H*.4);c.fillText(t,W/2,H*.4);c.textAlign='start'}
    }};
  }
  row.append(btn('Abbrechen',()=>menu(),{cls:'ghost',id:'cancel'}));
  const finish=()=>{told=true;w.dataset.jagState=g.status;row.remove();const ok=g.status==='passed';if(ok&&mode==='exam'){const t=onPassed(k,n,g);if(t)end.append(el('p',null,t))}else if(ok)end.append(el('p',null,'Gut geübt. In der Prüfung zählt es.'));end.append(btn('Noch einmal',()=>void start(k,n,mode),{cls:'pri',id:'again'}),btn('Zur Übersicht',()=>menu(),{id:'menu'}))};
  const loop=t=>{
   if(over||mine!==run||!root.isConnected||!cv.isConnected)return;if(last===null)last=t;const real=(t-last)/1000,dt=Math.min(.25,real);last=t;
   if(d.hidden){frame=win.requestAnimationFrame(loop);return}if(wait>0)wait-=dt;if(wait<=0||k==='lauf'){acc+=dt;if(acc>=STEP){tools.before?.(since+real);since=0}else since+=real;while(acc>=STEP){acc-=STEP;if(g.status==='active')tools.step()}}
   const r=Math.min(2,win.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(W&&H){if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W,H);tools.draw(dt);
    if(!calm){parts=parts.filter(p=>(p.t-=dt)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=p.t*.8;c.fillStyle=p.c;c.beginPath();c.arc(p.x*W,p.y*H,p.r*W*(1.6-p.t*.6),0,7);c.fill()}c.globalAlpha=1}else parts.length=0}
   const i=tools.info();if(right.textContent!==i)right.textContent=i;if(say.textContent!==g.message)say.textContent=g.message;if(g.status!=='active'&&!told)finish();frame=win.requestAnimationFrame(loop);
  };
  cv.focus({preventScroll:true});frame=win.requestAnimationFrame(loop);if(win.__huntTest)win.__huntTest.game=g;
 }
 menu();return Object.freeze({dispose});
}
