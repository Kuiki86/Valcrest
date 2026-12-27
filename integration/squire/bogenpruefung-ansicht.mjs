// View of the bow examination (decision 99): canvas, camera, aiming by drawing the string like a slingshot, or by keys.
import {TASKS,STAGES,ARROWS,WIDTH,GROUND,BOW,createGame,shoot,split,advance,preview,standing,busy,global} from './bogenpruefung.mjs';
import {STEP,step} from './wurfphysik.mjs';
export const ASSETS='assets/bogenpruefung/';
const HEIGHT=800,PICS=['gelaende','kiste','brett','balken','stein','fass','scheibe','pulver','heu','puppe','puppe_getroffen','bogen'];
const CSS=`.bog{display:flex;flex-direction:column;gap:8px}.bog p{margin:0}.bog canvas{display:block;width:100%;height:min(46dvh,460px);border:1px solid #8d7a4a;border-radius:8px;background:#8fb0c4;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab}
.bog-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}.bog-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}`;
export function mountBow(root,{base,passed,onPassed,onBack,mentor='Deine Meisterin'}){
 const d=root.ownerDocument,win=d.defaultView;let pics=null,over=false,run=0,frame=0;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.bog=o.id;b.addEventListener('click',f);return b};
 const fresh=()=>{run++;win.cancelAnimationFrame(frame);const s=el('style');s.textContent=CSS;const w=el('div','bog');root.replaceChildren(s,w);root.scrollIntoView?.({block:'start'});return w};
 const dispose=()=>{over=true;run++;win.cancelAnimationFrame(frame)};
 function menu(note){
  const w=fresh(),done=passed();w.dataset.bogState='menu';if(note)w.append(el('p',null,note));
  w.append(el('p',null,mentor+' reicht dir einen Bogen: „Triff alle Strohpuppen und Scheiben. Wie sie fallen, ist mir gleich: durch deinen Pfeil, einen Stoß oder das, was auf sie stürzt.“'));
  for(const s of STAGES){const open=s.id===1||done.includes(s.id-1),box=el('div','card'),row=el('div','bog-row');
   box.append(el('b',null,'Stufe '+['I','II','III'][s.id-1]+' · '+s.name+(done.includes(s.id)?' · bestanden':'')),el('p','small mute',s.text+' Prüfung: alle drei Aufgaben nacheinander, ein Fehlversuch ist erlaubt.'));
   TASKS.filter(t=>t.stage===s.id).forEach((t,i)=>row.append(btn('Üben '+(i+1),()=>void start(t,null),{disabled:!open,id:'practice'+t.id})));
   row.append(btn(done.includes(s.id)?'Prüfung wiederholen':'Prüfung ablegen',()=>void exam(s.id),{disabled:!open,cls:'pri',id:'exam'+s.id}));
   if(!open)box.append(el('p','small mute','Erst nach bestandener Stufe '+['I','II'][s.id-2]+'.'));box.append(row);w.append(box)}
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 const exam=stage=>start(TASKS.find(t=>t.stage===stage),{stage,index:0,spare:1,results:[]});
 async function start(task,ex){
  const w=fresh(),mine=run;w.dataset.bogState='loading';w.append(el('p',null,'Das Übungsgelände wird aufgebaut …'));
  try{if(!pics){const list=await Promise.all(PICS.map(async n=>{const i=new Image();i.src=new URL(n+'.webp',base).href;await i.decode();return [n,i]}));pics=Object.fromEntries(list)}}
  catch(_){if(!over&&mine===run)menu('Das Übungsgelände konnte nicht geladen werden. Versuche es erneut.');return}
  if(!over&&mine===run)field(task,ex);
 }
 function field(task,ex){
  const w=fresh(),mine=run,g=createGame(task),cv=el('canvas'),c=cv.getContext('2d'),bar=el('div','bog-bar'),row=el('div','bog-row'),say=el('p'),end=el('div','bog-row');say.setAttribute('role','status');
  const quiet=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let angle=.35,power=.9,cam=null,want=null,drag=null,last=null,acc=0,told=false,look=1.5,sparks=[],shake=0,scale=1,view=WIDTH;
  w.dataset.bogState='active';w.dataset.bogTask=task.id;cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',task.name+'. '+task.tip+' Ziehe die Sehne mit dem Finger zurück und lass los. Tastatur: Pfeiltasten ändern Winkel und Zugkraft, Eingabe schießt.');
  const info=el('b',null,(ex?'Prüfung '+['I','II','III'][ex.stage-1]+', Aufgabe '+(ex.index+1)+'/3: ':'Übung: ')+task.name),count=el('span');bar.append(info,count);
  row.append(btn('Gelände zeigen',()=>{look=2.2;want=null},{id:'look'}),...(ex?[]:[btn('Neu aufbauen',()=>void start(task,null),{id:'reset'})]),btn('Abbrechen',()=>menu(),{cls:'ghost',id:'cancel'}));
  w.append(bar,cv,say,row,end);
  const aim=()=>{want=off();look=0};
  const release=()=>{if(g.flying.some(f=>f.type==='dreifach'&&!f.split)){split(g);return}if(busy(g)||g.status!=='active'||!g.left.length)return;if(shoot(g,angle,power)){look=0;update()}};
  const update=()=>{const n=g.left[0],k={};g.left.forEach(t=>{k[t]=(k[t]??0)+1});count.textContent='Ziele: '+standing(g)+' · '+(g.left.length?Object.entries(k).map(([t,n])=>n+'× '+ARROWS[t].name).join(', '):'keine Pfeile mehr');
   w.dataset.bogReady=String(!busy(g)&&g.left.length>0&&g.status==='active');
   const t=g.flying.some(f=>f.type==='dreifach'&&!f.split)?'Tippe jetzt, um den Pfeil zu teilen!':g.status==='active'?(n?ARROWS[n].name+': '+ARROWS[n].text+(g.left.length===task.arrows.length?' '+task.tip:''):'Warte, bis alles still steht.')+(task.wind?' Wind: '+(task.wind<0?'von rechts':'von links')+'.':''):say.textContent;if(say.textContent!==t)say.textContent=t};
  const finish=()=>{
   if(told)return;told=true;w.dataset.bogState=g.status;row.remove();const ok=g.status==='passed';
   if(!ex){say.textContent=ok?'Geschafft mit '+(task.arrows.length-g.left.length)+' von '+task.arrows.length+' Pfeilen.':'Es steht noch etwas. Versuche einen anderen Winkel.';const i=TASKS.indexOf(task),nx=TASKS[i+1];end.append(btn('Noch einmal',()=>void start(task,null),{cls:'pri',id:'again'}));if(ok&&nx?.stage===task.stage)end.append(btn('Nächste Aufgabe',()=>void start(nx,null),{id:'next'}));end.append(btn('Zur Übersicht',()=>menu(),{id:'menu'}));return}
   if(ok){ex.results.push({task:task.id,status:g.status});if(ex.index<2){say.textContent='Aufgabe gelöst.';end.append(btn('Nächste Aufgabe',()=>void start(TASKS.filter(t=>t.stage===ex.stage)[ex.index+1],{...ex,index:ex.index+1}),{cls:'pri',id:'next'}))}
    else{say.textContent='Alle drei Aufgaben gelöst.';w.dataset.bogState='exam-passed';const note=onPassed(ex.stage,ex.results);if(note)end.append(el('p',null,note));end.append(btn('Zur Übersicht',()=>menu(),{cls:'pri',id:'menu'}))}return}
   if(ex.spare>0){say.textContent='Nicht alle Ziele getroffen. Du hast noch einen Fehlversuch frei.';end.append(btn('Aufgabe wiederholen',()=>void start(task,{...ex,spare:ex.spare-1}),{cls:'pri',id:'retry'}))}
   else{w.dataset.bogState='exam-failed';say.textContent='Prüfung nicht bestanden. Üben hilft, du kannst es jederzeit erneut versuchen.'}
   end.append(btn('Zur Übersicht',()=>menu(),{id:'menu'}));
  };
  // Like a slingshot: touch near the bow (or left of it), pull back, let go. Elsewhere the finger moves the view.
  const bowAt=()=>({x:(BOW.x-cam)*scale,y:cv.clientHeight-(HEIGHT-BOW.y)*scale}),full=()=>Math.max(70,Math.min(150,bowAt().x*.88)),off=()=>-Math.max(0,Math.min(330,view*.34-BOW.x));
  const pos=e=>{const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}};
  cv.addEventListener('pointerdown',e=>{if(g.status!=='active')return;if(g.flying.some(f=>f.type==='dreifach'&&!f.split)){split(g);update();return}cv.setPointerCapture?.(e.pointerId);const p=pos(e),q=bowAt();look=0;
   drag=!busy(g)&&g.left.length&&(Math.hypot(p.x-q.x,p.y-q.y)<115||p.x<q.x&&p.y>q.y-150)?{kind:'bow',p,pull:0}:{kind:'cam',x:e.clientX,cam}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;if(drag.kind==='cam'){cam=drag.cam-(e.clientX-drag.x)/scale;want=null;return}
   const p=pos(e),dx=drag.p.x-p.x,dy=p.y-drag.p.y,l=Math.hypot(dx,dy);drag.pull=l;if(l<8)return;angle=Math.max(-.35,Math.min(1.4,Math.atan2(dy,Math.max(dx,.001))));power=Math.max(.25,Math.min(1,l/full()))});
  const up=e=>{const q=drag;drag=null;if(q?.kind==='bow'&&q.pull>=20&&e.type==='pointerup')release()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('keydown',e=>{const k={ArrowUp:[.02,0],ArrowDown:[-.02,0],ArrowRight:[0,.02],ArrowLeft:[0,-.02]}[e.key];if(e.key==='Enter'||e.key===' '){e.preventDefault();release();return}if(!k)return;e.preventDefault();angle=Math.max(-.35,Math.min(1.4,angle+k[0]));power=Math.max(.25,Math.min(1,power+k[1]));aim();update()});
  const draw=dt=>{
   const r=Math.min(2,win.devicePixelRatio||1),cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||!ch)return;if(cv.width!==Math.round(cw*r)||cv.height!==Math.round(ch*r)){cv.width=Math.round(cw*r);cv.height=Math.round(ch*r)}
   scale=Math.max(cw/WIDTH,ch/HEIGHT);view=cw/scale;const max=WIDTH-view,home=off(),first=cam===null;if(first)cam=quiet?home:max;
   const f=g.flying[0];if(f)want=f.x-view*.45;else if(look>0){look-=dt;want=max}else if(!drag&&g.status==='active'&&!busy(g)&&want!==null)want=home;
   if(want!==null)cam+=(want-cam)*(1-Math.exp(-dt*(f?11:5)));cam=Math.max(home,Math.min(max,cam));
   const jit=shake>0&&!quiet?Math.sin(shake*90)*shake*9:0;shake=Math.max(0,shake-dt);
   c.setTransform(r*scale,0,0,r*scale,-cam*scale*r+jit*r,(ch-HEIGHT*scale)*r);c.drawImage(pics.gelaende,0,0,WIDTH,HEIGHT);if(cam<0){c.save();c.scale(-1,1);c.drawImage(pics.gelaende,0,0,WIDTH,HEIGHT);c.restore()}
   if(task.wind){c.save();c.strokeStyle='#ffffff77';c.lineWidth=2.5;for(let i=0;i<9;i++){const x=((i*211+g.world.time*task.wind*(quiet?0:1.4))%WIDTH+WIDTH)%WIDTH,y=90+(i*67)%330;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+35,y-9,x+80,y);c.stroke()}c.restore()}
   for(const p of g.world.ropes){if(p.cut)continue;const q=global(p.body,p.at);c.strokeStyle='#4a3218';c.lineWidth=6;c.beginPath();c.moveTo(p.pin.x,p.pin.y);c.lineTo(q.x,q.y);c.stroke();c.strokeStyle='#c79d5c';c.lineWidth=2.5;c.stroke();c.fillStyle='#3c3e43';c.beginPath();c.arc(p.pin.x,p.pin.y,8,0,7);c.fill()}
   const arrow=(x,y,a,t,len=58)=>{c.save();c.translate(x,y);c.rotate(a);c.lineWidth=t==='schwer'?6:3.5;c.strokeStyle='#5a3a1c';c.beginPath();c.moveTo(-len,0);c.lineTo(-6,0);c.stroke();c.fillStyle='#c9cdd2';c.beginPath();c.moveTo(4,0);c.lineTo(-12,-5);c.lineTo(-12,5);c.fill();c.fillStyle={pfeil:'#b23a2c',schwer:'#3b4a6b',brand:'#e08a1e',dreifach:'#3f7a4a'}[t];c.beginPath();c.moveTo(-len,0);c.lineTo(-len-9,-7);c.lineTo(-len+12,-6);c.lineTo(-len+18,0);c.lineTo(-len+12,6);c.lineTo(-len-9,7);c.fill();if(t==='brand'){c.fillStyle='#ffb52e';c.beginPath();c.arc(-6,0,7+Math.sin(g.world.time*40)*2,0,7);c.fill();c.fillStyle='#fff0a8';c.beginPath();c.arc(-4,0,3.5,0,7);c.fill()}c.restore()};
   for(const b of g.world.bodies){if(b.dead||b.id==='boden')continue;c.save();c.translate(b.x,b.y);c.rotate(b.a);const W=b.w0,H=b.h0;
    if(b.kind==='fest'){c.fillStyle='#6f6a62';c.fillRect(-W/2,-H/2,W,H);const t=pics[H<40?'balken':'stein'],k=H<40?W:Math.max(30,Math.min(W,H)/Math.max(1,Math.round(Math.min(W,H)/50)));if(H<40)c.drawImage(t,-W/2,-H/2,W,H);else for(let x=0;x<W;x+=k)for(let y=0;y<H;y+=k)c.drawImage(t,-W/2+x,-H/2+y,Math.min(k,W-x),Math.min(k,H-y))}
    else if(b.kind==='puppe'){const p=pics[b.down?'puppe_getroffen':'puppe'];c.drawImage(p,-W*.72,-H*.62,W*1.44,H*1.12+4)}
    else c.drawImage(pics[b.kind],-W/2,-H/2,W,H);
    if(b.kind==='scheibe'&&b.down){c.fillStyle='#ffe28a66';c.beginPath();c.arc(0,0,W/2,0,7);c.fill()}
    if(b.burn>0){c.fillStyle='#ff9d2ecc';for(let i=0;i<5;i++){c.beginPath();c.arc((i-2)*W/6,-H/2-6-8*Math.abs(Math.sin(g.world.time*13+i*2)),9,0,7);c.fill()}}c.restore()}
   for(const s of g.stuck){if(s.body.dead)continue;if(s.loose&&g.world.time-s.t>1.1)continue;const p=global(s.body,s.at);arrow(p.x,p.y,s.body.a+s.a,s.type)}
   for(const f of g.flying)arrow(f.x,f.y,Math.atan2(f.vy,f.vx),f.type);
   // bow with drawn string
   const drawn=drag?.kind==='bow'&&drag.pull>=8,pull=g.left.length&&g.status==='active'?(drawn?14+power*66:8):0;c.save();c.translate(BOW.x,BOW.y);c.rotate(-angle);c.drawImage(pics.bogen,-18,-84,62,168);c.strokeStyle='#efe6cf';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-79);c.lineTo(-pull,0);c.lineTo(0,79);c.stroke();c.restore();
   if(g.left.length&&g.status==='active'&&!g.flying.length){const ca=Math.cos(angle),sa=Math.sin(angle);arrow(BOW.x+(34-pull)*ca+24*ca,BOW.y-(34-pull)*sa-24*sa,-angle,g.left[0]);
    if(!busy(g)&&!drawn){c.save();c.translate(BOW.x-70-14*Math.sin(g.world.time*4+performance.now()/260),BOW.y+34);c.fillStyle='#fff8dc';c.strokeStyle='#2a1a10';c.lineWidth=3;c.beginPath();c.moveTo(-34,0);c.lineTo(-8,-20);c.lineTo(-8,-8);c.lineTo(26,-8);c.lineTo(26,8);c.lineTo(-8,8);c.lineTo(-8,20);c.closePath();c.fill();c.stroke();c.restore()}
    if(drawn){c.font='bold 26px serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#000a';c.fillStyle='#ffe9a8';const q=Math.round(angle*180/Math.PI)+'° · '+Math.round(power*100)+' %';c.strokeText(q,BOW.x,BOW.y-120);c.fillText(q,BOW.x,BOW.y-120);c.textAlign='start'}
    if(!busy(g)&&(drawn||d.activeElement===cv)){preview(g,angle,power,ex?.45:.95).forEach((p,i)=>{c.fillStyle='rgba(255,250,225,'+Math.max(.25,.95-i*.06)+')';c.strokeStyle='#2a1a10aa';c.lineWidth=1;c.beginPath();c.arc(p.x,p.y,Math.max(2.4,5-i*.2),0,7);c.fill();c.stroke()})}}
   for(const x of g.fx.splice(0)){const n={ziel:14,bruch:12,knall:40,asche:16,seil:6,treffer:5}[x.kind]??6;if(x.kind==='knall')shake=.5;for(let i=0;i<n;i++){const a=Math.random()*7,v=(x.kind==='knall'?420:170)*Math.random();sparks.push({x:x.x,y:x.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:.5+Math.random()*.5,c:{ziel:'#ffd76a',bruch:'#a87c4c',knall:i%3?'#ff9d2e':'#584e46',asche:'#4a443c',seil:'#d9b984',treffer:'#e8dcc0'}[x.kind],r:x.kind==='knall'?11:4})}}
   sparks=sparks.filter(s=>(s.t-=dt)>0);for(const s of sparks){s.vy+=360*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;c.globalAlpha=Math.min(1,s.t*2);c.fillStyle=s.c;c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill()}c.globalAlpha=1;
  };
  let was='';
  const loop=t=>{
   if(over||mine!==run||!root.isConnected||!cv.isConnected)return;
   if(last===null)last=t;const dt=Math.min(.5,(t-last)/1000);acc+=Math.min(.25,dt);last=t;/* camera in real time, physics at most 0.25 s per picture */while(acc>=STEP){acc-=STEP;if(g.status==='active')advance(g);else step(g.world)} // what already falls keeps falling
   draw(dt);const key=g.status+standing(g)+g.left.length+busy(g)+g.flying.length+g.flying.some(f=>f.split);if(key!==was){was=key;update()}
   if(g.status!=='active'){g.flying.length=0;finish()}frame=win.requestAnimationFrame(loop);
  };
  update();frame=win.requestAnimationFrame(loop);
  win.vcSpuere?.(g);if(win.__bowTest){win.__bowTest.game=g;win.__bowTest.atBow=()=>cam!==null&&Math.abs(cam-off())<4&&look<=0;win.__bowTest.pull=()=>({...bowAt(),full:full()})}
 }
 menu();return Object.freeze({dispose});
}
