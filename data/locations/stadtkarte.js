/* Stadtkarte: zoombarer Stadtplan mit allen Orten aus der Ortsdatenbank (orte.js).
   Reine Anzeige: liest Entdeckungen, schreibt keinen Spielstand. Namen und Texte folgen der eingestellten Sprache. */
(function(root){'use strict';
const P=()=>root.ValcrestPlaces;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RATIO=1.28,MIN=1,MAX=9,Z2=2,Z3=3.6;                       // ab Z2 Orte des Stadtteils, ab Z3 entdeckte Kleinorte
const IMG='img/stadtplan_uebersicht.webp',TILES=[1,2,3,4].map(n=>'img/stadtplan_'+n+'.webp'),LINES='data/locations/hoehenlinien.svg';
const G={ // 24×24, eine Linie
 gast:'M6 8h9v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3zM15 10h2.5a2 2 0 0 1 0 6H15M6 8c0-3 3-4 4.500-3 1.500-1.500 4.500 0 4.500 3',markt:'M5 9l1.500-4h11L19 9M5 9a2.300 2.300 0 0 0 4.600 0 2.400 2.400 0 0 0 4.800 0A2.300 2.300 0 0 0 19 9M6.500 12v7h11v-7',
 werk:'M5 7h8l3 2v2h-3l-2-1H9v1H5zM10 11l-1 9h3l-1-9',heil:'M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z',bad:'M12 4c3 4 5 6.500 5 9.500a5 5 0 0 1-10 0C7 10.500 9 8 12 4zM9.500 14a2.500 2.500 0 0 0 2 2.500',schule:'M12 7c-2-1.500-4.500-2-7-1.500V18c2.500-.5 5 0 7 1.500 2-1.500 4.500-2 7-1.500V5.500C16.500 5 14 5.500 12 7zM12 7v12.500',
 kultur:'M5 6c4 1.500 10 1.500 14 0 .5 7-2 12-7 13C7 18 4.500 13 5 6zM8.500 10.500h2M13.500 10.500h2M9 14.500c2 1.500 4 1.500 6 0',wache:'M12 4l7 2.500c0 6-2 10.500-7 13-5-2.500-7-7-7-13zM12 8v8M9 11h6',gilde:'M7 4v16M7 5h11l-2.500 3.500L18 12H7',tempel:'M12 4c2.500 3 3.500 4.500 3.500 6.500a3.500 3.500 0 0 1-7 0C8.500 8.500 10.500 7.500 12 4zM8 17h8M10 14.500v2.500M14 14.500v2.500M7 20h10',
 wohnen:'M4.500 12L12 5l7.500 7M7 10v9h10v-9M10.500 19v-5h3v5',platz:'M12 4v16M12 6h6l2 2-2 2h-6M12 12H6l-2 2 2 2h6',natur:'M12 20v-7M12 13c-5 0-7-3-6.500-8 5 0 7 3 6.500 8zM12 15c4 0 6-2.500 5.500-6.500-3.500 0-5.500 2-5.500 6.500z',hafen:'M12 8v12M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8.500 11h7M5 14c.5 4 3.500 6 7 6s6.500-2 7-6',
 industrie:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 4v3M12 17v3M4 12h3M17 12h3M6.300 6.300l2.200 2.200M15.500 15.500l2.200 2.200M17.700 6.300l-2.200 2.200M8.500 15.500l-2.200 2.200',magie:'M12 3.500l2 6.500 6.500 2-6.500 2-2 6.500-2-6.500-6.500-2 6.500-2z',hof:'M5 17l-1-9 4.500 3.500L12 6l3.500 5.500L20 8l-1 9zM5 19.500h14',ruine:'M5 20v-9a7 7 0 0 1 14 0v9M9.500 20v-7a2.500 2.500 0 0 1 5 0v7'};
const st={x:0,y:0,k:1,sel:'',layer:0,kind:'',q:'',all:true,lines:false,facts:null,raw:null,opt:{}};   // nur Ansicht, nie im Spielstand
let marks=[],size=0,raf=0;
const every=()=>!!(st.opt.admin&&st.all);
const visibleState=()=>{const R=root.ValcrestMapReveal,m=new Map();if(R)for(const r of R.visible(st.raw,st.facts||{}))m.set(r.id,r);return m};
/* Was die Heldin kennt: Stufe 1/2 allgemein, 3/4 nach Entdeckung, 5 nur entdeckt, 6 nur während des Ereignisses. */
function status(r,known){const s=known.get(r.id),adult=r.id==='HAF-001'||r.id==='KIR-002'||r.id==='GIL-053';
 if(adult&&st.facts?.mature!==true)return'';
 if(r.e===6)return(st.opt.events||[]).includes(r.id)||every()?'open':'';
 if(s)return s.blocked?'blocked':s.state;
 if(r.u===undefined&&r.e<=2)return'open';
 return every()?'unknown':''}
function list(known=visibleState()){const db=P();return db.rows.map(r=>({r,s:status(r,known)})).filter(o=>o.s)}
const onLayer=r=>st.layer?r.u===st.layer:r.u===undefined;
const T=(k,v)=>P().text(k,v);
const icon=(a,c='')=>'<svg viewBox="0 0 24 24" class="'+c+'" aria-hidden="true"><path d="'+(G[a]||G.platz)+'"/></svg>';
function render(raw,facts,opt={}){if(!P())return'';st.raw=raw;st.facts=facts;st.opt=opt;const db=P();
 const L=[0,1,2,3].map(n=>'<button type="button" class="sm'+(st.layer===n?' pri':'')+'" data-vk="layer" data-v="'+n+'" aria-pressed="'+(st.layer===n)+'">'+esc(n?T('u'+n):T('city'))+'</button>').join('');
 const K='<option value="">'+esc(T('kinds'))+'</option>'+Object.entries(db.KINDS).map(([k,v])=>'<option value="'+k+'"'+(st.kind===k?' selected':'')+'>'+esc(db.pick(v.n))+'</option>').join('');
 setTimeout(mount,0);
 return '<section class="card vk" data-geo-panel lang="'+db.lang()+'"><h3>'+esc(T('title'))+'</h3><p class="small mute vk-note">'+esc(T('draft'))+'</p>'+
 '<div class="vk-bar">'+L+'</div>'+
 '<div class="vk-bar"><input type="search" data-vk-find placeholder="'+esc(T('find'))+'" aria-label="'+esc(T('find'))+'" value="'+esc(st.q)+'" autocomplete="off"><select data-vk-kind aria-label="'+esc(T('kinds'))+'">'+K+'</select></div><div class="vk-hits" data-vk-hits></div>'+
 '<div class="vk-view" data-vk-view tabindex="0" role="application" aria-label="'+esc(T('title'))+'. '+esc(T('hint'))+'"><div class="vk-plane" data-vk-plane><div class="vk-base"><img src="'+IMG+'" alt="" draggable="false" decoding="async">'+TILES.map((t,i)=>'<img class="vk-t vk-t'+(i+1)+'" data-src="'+t+'" alt="" draggable="false" decoding="async">').join('')+'</div><img class="vk-lines" src="'+LINES+'" alt="" draggable="false"><svg class="vk-tunnel" viewBox="0 0 1000 1280" aria-hidden="true"></svg></div><div class="vk-marks" data-vk-marks></div>'+
 '<div class="vk-zoom"><div role="button" tabindex="0" data-vk="in" aria-label="'+esc(T('zoomIn'))+'">+</div><div role="button" tabindex="0" data-vk="out" aria-label="'+esc(T('zoomOut'))+'">−</div><div role="button" tabindex="0" data-vk="home" aria-label="'+esc(T('whole'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></div></div></div>'+
 '<div data-vk-card></div><div class="vk-bar"><label class="small"><input type="checkbox" data-vk-lines'+(st.lines?' checked':'')+'> '+esc(T('heights'))+'</label>'+(opt.admin?'<label class="small"><input type="checkbox" data-vk-all'+(st.all?' checked':'')+'> '+esc(T('all'))+'</label>':'')+'</div><p class="small mute vk-note" data-vk-hint></p></section>'}
const $=s=>root.document?.querySelector(s);
function clamp(){const m=size*(st.k-1);st.x=Math.min(0,Math.max(-m,st.x));st.y=Math.min(0,Math.max(-m*RATIO,st.y))}
function mount(){const v=$('[data-vk-view]');if(!v)return;const old=size;size=v.clientWidth||old||360;if(old&&old!==size){st.x*=size/old;st.y*=size/old}build();paint();card()}
/* Marker nach Vorrang; beim Setzen gewinnt der wichtigere Ort, wenn sich zwei überdecken. */
function build(){const box=$('[data-vk-marks]');if(!box)return;const db=P(),all=list();marks=[];let h='';
 if(!st.layer)for(const[k,d]of Object.entries(db.DISTRICTS))if(k!=='tiefe')h+='<div role="button" tabindex="0" class="vk-dist" data-vk="district" data-v="'+k+'">'+esc(db.pick(d.n))+'</div>';
 const L=all.filter(o=>onLayer(o.r)&&o.r.x!==undefined&&o.r.e!==4&&(!st.kind||o.r.a===st.kind)).sort((a,b)=>a.r.e-b.r.e);
 for(const{r,s}of L){const c=db.KINDS[r.a]?.c||'#6f6242';h+='<div role="button" tabindex="0" class="vk-m vk-e'+r.e+(s==='unknown'?' vk-un':s==='blocked'?' vk-bl':s==='rumored'?' vk-ru':'')+'" data-geo-place="'+r.id+'" style="--c:'+c+'" title="'+esc(db.pick(r.n))+'">'+icon(r.a)+'<span>'+esc(db.pick(r.n))+'</span></div>'}
 box.innerHTML=h;const el=box.children;let i=0;
 if(!st.layer)for(const[k,d]of Object.entries(db.DISTRICTS))if(k!=='tiefe')marks.push({t:'d',x:d.x,y:d.y,el:el[i++]});
 for(const{r}of L)marks.push({t:'m',id:r.id,e:r.e,x:r.x,y:r.y,el:el[i++]});
 for(const m of marks){const b=m.el.getBoundingClientRect();m.w=b.width;m.h=b.height;if(m.t==='m')m.lw=m.el.lastChild.getBoundingClientRect().width}
 tunnels(all);const hint=$('[data-vk-hint]');if(hint)hint.textContent=T(st.layer?'under':'hint');
 const v=$('[data-vk-view]');v.classList.toggle('deep',!!st.layer);v.classList.toggle('lines',st.lines&&!st.layer)}
/* Gänge unter der Stadt: kürzestes Netz zwischen den bekannten Orten einer Ebene. */
function tunnels(all){const g=$('.vk-tunnel');if(!g)return;const N=st.layer?all.filter(o=>o.r.u===st.layer).map(o=>o.r):[];let d='';const inn=N.slice(0,1),out=N.slice(1);
 while(out.length){let b=null;for(const a of inn)for(const c of out){const q=Math.hypot(a.x-c.x,a.y-c.y);if(!b||q<b[0])b=[q,a,c]}const[,a,c]=b,mx=(a.x+c.x)/2+(c.y-a.y)*.14,my=(a.y+c.y)/2-(c.x-a.x)*.14;d+='M'+a.x+' '+a.y+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+c.x+' '+c.y;inn.push(c);out.splice(out.indexOf(c),1)}
 g.innerHTML=d?'<path class="a" d="'+d+'"/><path class="b" d="'+d+'"/>':''}
function paint(){raf=0;const pl=$('[data-vk-plane]');if(!pl||!size)return;clamp();pl.style.transform='translate('+st.x+'px,'+st.y+'px) scale('+st.k+')';
 if(size*st.k*(root.devicePixelRatio||1)>1300)for(const t of pl.querySelectorAll('img[data-src]')){t.src=t.dataset.src;t.removeAttribute('data-src')}   // scharfe Kacheln erst beim Heranzoomen
 const u=size/1000*st.k,taken=[],hit=(a)=>taken.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]),top=!!(st.kind||st.layer);
 const order=marks.slice().sort((a,b)=>(b.id===st.sel)-(a.id===st.sel)||(a.t==='m')-(b.t==='m')||(a.e||0)-(b.e||0));
 for(const m of order){const x=st.x+m.x*u,y=st.y+m.y*u;let on=x>-30&&y>-30&&x<size+30&&y<size*RATIO+30,lab=false;const s=m.id===st.sel;
  if(m.t==='d'){on=on&&st.k<Z2+.6;if(on)taken.push([x-m.w/2+4,y-m.h/2+2,x+m.w/2-4,y+m.h/2-2])}
  else{on=on&&(s||top||m.e===1||(m.e===2||m.e===6)&&st.k>=Z2||st.k>=Z3);const r=m.e===1?12:10,b=[x-r,y-r,x+r,y+r];if(on&&!s&&hit(b))on=false;
   if(on){taken.push(b);if(s||m.e===1&&st.k>=1.5||st.k>=Z2+.5||top&&st.k>=1.5){const q=[x-m.lw/2,y+r,x+m.lw/2,y+r+13];lab=s||(!hit(q)&&q[0]>-4&&q[2]<size+4);if(lab)taken.push(q)}}}
  m.el.style.display=on?'':'none';if(on){m.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';m.el.classList.toggle('lab',lab);m.el.classList.toggle('sel',s)}}}
const later=()=>{if(!raf)raf=requestAnimationFrame(paint)};
function zoomAt(k,cx=size/2,cy=size*RATIO/2){k=Math.min(MAX,Math.max(MIN,k));const f=k/st.k;st.x=cx-(cx-st.x)*f;st.y=cy-(cy-st.y)*f;st.k=k;later()}
function flyTo(x,y,k){st.k=Math.min(MAX,Math.max(MIN,k));const u=size/1000*st.k;st.x=size/2-x*u;st.y=size*RATIO/2-y*u;clamp();const p=$('[data-vk-plane]');if(p&&!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){p.classList.add('fly');setTimeout(()=>p.classList.remove('fly'),260)}later()}
function select(id,go){const r=P().get(id);if(!r)return;st.sel=id;const s=r.x===undefined?P().get(r.in):r;
 if(s&&(s.u||0)!==st.layer&&go){st.layer=s.u||0;refresh();}
 if(go&&s?.x!==undefined)flyTo(s.x,s.y,Math.max(st.k,s.e===1?2.6:4.2));else later();card()}
function card(){const c=$('[data-vk-card]');if(!c)return;const db=P(),r=db.get(st.sel);if(!r){c.innerHTML='';return}
 const known=visibleState(),s=status(r,known);if(!s){c.innerHTML='';return}const l=db.lang(),par=r.in&&db.get(r.in),D=db.DISTRICTS[r.d],rooms=db.rows.filter(q=>q.in===r.id),seen=rooms.map(q=>({q,s:status(q,known)})).filter(o=>o.s&&o.s!=='rumored'),here=st.facts?.district===r.d,m=st.opt.travel?.(r.d);
 c.innerHTML='<div class="vk-card" style="--c:'+(db.KINDS[r.a]?.c||'#6f6242')+'"><button type="button" class="vk-x" data-vk="deselect" aria-label="'+esc(T('close'))+'">×</button><div class="vk-ct">'+icon(r.a,'vk-ci')+'<div><strong>'+esc(db.pick(r.n))+'</strong><p class="small mute">'+esc(db.pick(db.KINDS[r.a]?.n))+' · '+esc(db.pick(D?.n))+(r.h!==undefined&&!r.u?' · '+esc(T('height',{h:r.h})):'')+'</p></div></div>'+
 (l!=='de'&&r.n.de!==db.pick(r.n)?'<p class="small mute">'+esc(T('de',{n:r.n.de}))+'</p>':'')+'<p class="small">'+esc(T(s))+(par?' · '+esc(T('inside',{p:db.pick(par.n)})):'')+'</p>'+
 (seen.length?'<p class="small"><b>'+esc(T('rooms'))+'</b></p><div class="vk-rooms">'+seen.map(({q})=>'<button type="button" class="sm" data-geo-place="'+q.id+'">'+esc(db.pick(q.n))+'</button>').join('')+'</div>':'')+(rooms.length>seen.length?'<p class="small mute">'+esc(T('hidden'))+'</p>':'')+
 (here?'<p class="small mute">'+esc(T('here'))+'</p>':st.opt.canGo&&Number.isFinite(m)?'<button type="button" class="pri" data-a="go" data-d="'+r.d+'">'+esc(T('go',{m}))+'</button>':'')+'</div>'}
function hits(){const h=$('[data-vk-hits]');if(!h)return;const db=P(),q=db.norm(st.q);if(q.length<2){h.innerHTML='';return}
 const L=list().map(o=>o.r).filter(r=>db.names(r.id).some(n=>n.includes(q))).sort((a,b)=>db.norm(db.pick(b.n)).startsWith(q)-db.norm(db.pick(a.n)).startsWith(q)||a.e-b.e).slice(0,6);
 h.innerHTML=L.length?L.map(r=>'<button type="button" class="sm" data-geo-place="'+r.id+'" data-vk-go>'+esc(db.pick(r.n))+'</button>').join(''):'<span class="small mute">'+esc(T('none'))+'</span>'}
function refresh(){const p=$('[data-geo-panel]');if(p){p.outerHTML=render(st.raw,st.facts,st.opt)}}
function bind(doc){const pts=new Map();let moved=0,pinch=null;
 const view=e=>e.target.closest?.('[data-vk-view]'),at=(e,v)=>{const b=v.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 doc.addEventListener('pointerdown',e=>{const v=view(e);if(!v||e.target.closest('.vk-zoom'))return;pts.set(e.pointerId,at(e,v));if(pts.size===1)moved=0;pinch=null});
 doc.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId),v=$('[data-vk-view]');if(!p||!v)return;const q=at(e,v);
  if(pts.size===1){st.x+=q[0]-p[0];st.y+=q[1]-p[1];moved+=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);later()}
  pts.set(e.pointerId,q);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinch){st.x+=c[0]-pinch.c[0];st.y+=c[1]-pinch.c[1];zoomAt(st.k*d/pinch.d,...c)}pinch={d,c};moved=99}});
 const up=e=>{pts.delete(e.pointerId);pinch=null};doc.addEventListener('pointerup',up);doc.addEventListener('pointercancel',up);
 doc.addEventListener('wheel',e=>{const v=view(e);if(!v)return;e.preventDefault();zoomAt(st.k*Math.exp(-e.deltaY*.0016),...at(e,v))},{passive:false});
 doc.addEventListener('dblclick',e=>{const v=view(e);if(v&&!e.target.closest('[role=button]'))zoomAt(st.k*1.8,...at(e,v))});
 doc.addEventListener('click',e=>{const pl=e.target.closest?.('[data-geo-place]');if(pl){if(pl.closest('[data-vk-view]')&&moved>9)return;select(pl.dataset.geoPlace,!pl.closest('[data-vk-view]'));if(pl.hasAttribute('data-vk-go')){st.q='';const f=$('[data-vk-find]');if(f)f.value='';hits()}return}
  const b=e.target.closest?.('[data-vk]');if(!b)return;const a=b.dataset.vk,v=b.dataset.v;
  if(a==='in')zoomAt(st.k*1.6);else if(a==='out')zoomAt(st.k/1.6);else if(a==='home'){st.k=1;st.x=st.y=0;later()}else if(a==='deselect'){st.sel='';card();later()}else if(a==='district'){if(moved>9)return;const d=P().DISTRICTS[v];if(d)flyTo(d.x,d.y,2.8)}else if(a==='layer'){st.layer=+v;st.sel='';if(st.layer){st.k=1;st.x=st.y=0}refresh()}});
 doc.addEventListener('input',e=>{if(e.target.matches?.('[data-vk-find]')){st.q=e.target.value;hits()}});
 doc.addEventListener('change',e=>{const t=e.target;if(t.matches?.('[data-vk-kind]')){st.kind=t.value;build();paint()}else if(t.matches?.('[data-vk-lines]')){st.lines=t.checked;$('[data-vk-view]')?.classList.toggle('lines',st.lines&&!st.layer)}else if(t.matches?.('[data-vk-all]')){st.all=t.checked;build();paint();card()}});
 doc.addEventListener('keydown',e=>{const c=(e.key==='Enter'||e.key===' ')&&e.target.closest?.('.vk-view [role=button]');if(c){e.preventDefault();moved=0;c.click();return}if(!e.target.matches?.('[data-vk-view]'))return;const s=size*.18,k={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(k){st.x+=k[0];st.y+=k[1];later()}else if(e.key==='+')zoomAt(st.k*1.5);else if(e.key==='-')zoomAt(st.k/1.5);else return;e.preventDefault()});
 root.addEventListener?.('resize',()=>{if($('[data-vk-view]'))mount()})}
const api={render,refresh,select,state:st,status:(id,raw,facts,all=false,events=[])=>{const o={...st};Object.assign(st,{raw,facts,all,opt:{events,admin:all}});const r=status(P().get(id),visibleState());Object.assign(st,o);return r}};
if(root.document)bind(root.document);
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestCityMap=api;
})(typeof globalThis!=='undefined'?globalThis:this);
