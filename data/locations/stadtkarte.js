/* Stadtkarte: zoombarer Stadtplan mit allen Orten aus der Ortsdatenbank (orte.js), dazu die Ebenen unter der Stadt
   und die Grundrisse der großen Gebäude (ebenen.js). Unter der Stadt und in Gebäuden liegt Nebel über allem Unbekannten.
   Reine Anzeige: liest Entdeckungen, schreibt keinen Spielstand. Namen und Texte folgen der eingestellten Sprache. */
(function(root){'use strict';
const P=()=>root.ValcrestPlaces,LV=()=>root.ValcrestLevels;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RATIO=1.28,MAX=9,Z2=2,Z3=3.6;                       // ab Z2 Orte des Stadtteils, ab Z3 entdeckte Kleinorte
const IMG='img/stadtplan_uebersicht.webp',TILES=[1,2,3,4].map(n=>'img/stadtplan_'+n+'.webp'),LINES='data/locations/hoehenlinien.svg',BORDERS='data/locations/stadtteile.svg';
/* Kriegslage (Autor 26.12.2026): vier durchsichtige Schichten über der Stadt. Welche gilt, sagt das Spiel (opt.war); admin_dev kann jede ansehen. */
const WARS=['krieg','brand','spuren','asche'];
const G={ // 24×24, eine Linie
 gast:'M6 8h9v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3zM15 10h2.5a2 2 0 0 1 0 6H15M6 8c0-3 3-4 4.500-3 1.500-1.500 4.500 0 4.500 3',markt:'M5 9l1.500-4h11L19 9M5 9a2.300 2.300 0 0 0 4.600 0 2.400 2.400 0 0 0 4.800 0A2.300 2.300 0 0 0 19 9M6.500 12v7h11v-7',
 werk:'M5 7h8l3 2v2h-3l-2-1H9v1H5zM10 11l-1 9h3l-1-9',heil:'M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z',bad:'M12 4c3 4 5 6.500 5 9.500a5 5 0 0 1-10 0C7 10.500 9 8 12 4zM9.500 14a2.500 2.500 0 0 0 2 2.500',schule:'M12 7c-2-1.500-4.500-2-7-1.500V18c2.500-.5 5 0 7 1.500 2-1.500 4.500-2 7-1.500V5.500C16.500 5 14 5.500 12 7zM12 7v12.500',
 kultur:'M5 6c4 1.500 10 1.500 14 0 .5 7-2 12-7 13C7 18 4.500 13 5 6zM8.500 10.500h2M13.500 10.500h2M9 14.500c2 1.500 4 1.500 6 0',wache:'M12 4l7 2.500c0 6-2 10.500-7 13-5-2.500-7-7-7-13zM12 8v8M9 11h6',gilde:'M7 4v16M7 5h11l-2.500 3.500L18 12H7',tempel:'M12 4c2.500 3 3.500 4.500 3.500 6.500a3.500 3.500 0 0 1-7 0C8.500 8.500 10.500 7.500 12 4zM8 17h8M10 14.500v2.500M14 14.500v2.500M7 20h10',
 wohnen:'M4.500 12L12 5l7.500 7M7 10v9h10v-9M10.500 19v-5h3v5',platz:'M12 4v16M12 6h6l2 2-2 2h-6M12 12H6l-2 2 2 2h6',natur:'M12 20v-7M12 13c-5 0-7-3-6.500-8 5 0 7 3 6.500 8zM12 15c4 0 6-2.500 5.500-6.500-3.500 0-5.500 2-5.500 6.500z',hafen:'M12 8v12M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8.500 11h7M5 14c.5 4 3.500 6 7 6s6.500-2 7-6',
 industrie:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 4v3M12 17v3M4 12h3M17 12h3M6.300 6.300l2.200 2.200M15.500 15.500l2.200 2.200M17.700 6.300l-2.200 2.200M8.500 15.500l-2.200 2.200',kampf:'M5 4.5l11 11M19 4.5l-11 11M13.5 17.5l4-4M10.5 17.5l-4-4M16 16l3.5 3.5M8 16l-3.5 3.5',zelt:'M12 3v3M12 3l3.5 1.2L12 5.5M12 6c-1.5 4-4.5 6.5-8 7.5l1.5 6.5h13l1.5-6.5c-3.5-1-6.5-3.5-8-7.5zM9.5 20c0-4 1-6 2.5-8 1.5 2 2.5 4 2.5 8',magie:'M12 3.500l2 6.500 6.500 2-6.500 2-2 6.500-2-6.500-6.500-2 6.500-2z',hof:'M5 17l-1-9 4.500 3.500L12 6l3.500 5.500L20 8l-1 9zM5 19.500h14',ruine:'M5 20v-9a7 7 0 0 1 14 0v9M9.500 20v-7a2.500 2.500 0 0 1 5 0v7'};
const st={x:0,y:0,k:0,sel:'',dist:'',map:'',f:0,kind:'',q:'',all:true,fog:false,lines:false,borders:true,war:true,look:'',facts:null,raw:null,opt:{}};   // nur Ansicht, nie im Spielstand
let marks=[],size=0,high=0,raf=0;
/* Verborgenes (unter der Stadt, Räume) sieht admin_dev von Anfang an; ohne Haken bei „Nebel lüften“ gilt die Sicht der Spielenden, bei den übrigen Orten ohne „Alle Orte zeigen“. */
const every=r=>!!(st.opt.admin&&(r&&(r.u!==undefined||r.e===4||r.in)?!st.fog:st.all));
const surface=()=>!st.map&&!st.f;
const war=()=>{const w=st.opt.admin&&st.look||st.opt.war;return WARS.includes(w)?w:''};
const visibleState=()=>{const R=root.ValcrestMapReveal,m=new Map();if(R)for(const r of R.visible(st.raw,st.facts||{}))m.set(r.id,r);return m};
/* Was die Heldin kennt: Stufe 1/2 allgemein, 3/4 nach Entdeckung, 5 nur entdeckt, 6 nur während des Ereignisses. */
function status(r,known){const s=known.get(r.id),adult=r.id==='HAF-001'||r.id==='KIR-002'||r.id==='GIL-053';
 if(adult&&st.facts?.mature!==true)return'';
 if(r.e===6)return(st.opt.events||[]).includes(r.id)||every(r)?'open':'';
 if(s)return s.blocked?'blocked':s.state;
 if(r.u===undefined&&r.e<=2||r.u===1&&r.e===1)return'open';
 return every(r)?'unknown':''}
function list(known=visibleState()){const db=P();return db.rows.map(r=>({r,s:status(r,known)})).filter(o=>o.s)}
/* Ereignisse des Tages: Ausrufezeichen am Stadtteil, goldenes Symbol am Ort, sofern er bekannt ist. */
const events=(k,v)=>(st.opt.marks||[]).filter(e=>e[k]===v);
const say=L=>L.map(e=>P().pick(e.n)).join(', ');
/* Lagen eines Ortes auf der gezeigten Karte und Ebene. */
const spots=r=>st.map?sealed()?[]:LV().inside(st.map,r.id).filter(p=>p.f===st.f):(st.f?r.u===-st.f:r.u===undefined)&&r.x!==undefined&&r.e!==4?[r]:[];
/* Katakomben und Ruinen erscheinen erst, wenn dort ein Ort gefunden ist oder ein Buch davon erzählt; ein versiegeltes Geschoss, sobald sein Zugang bekannt ist (Autor 24.12.2026). */
const knows=id=>{const r=P().get(id);return!!r&&!!status(r,visibleState())};
const sealed=(m=st.map,n=st.f)=>{const f=m&&LV().floor(m,n);return!!f?.x&&!knows(f.x)};
const rises=m=>LV().floors(m).filter(n=>{const f=LV().floor(m,n);return!f.x||knows(f.x)||knows(f.d)});
/* Ein Plan, von dem noch kein Geschoss bekannt ist, taucht nirgends auf: nicht in der Auswahl, nicht als Knopf, nicht als Hinweis auf Räume. */
const hasPlan=m=>!!LV().BAU[m]&&rises(m).length>0;
/* Wo der Held steht (Autor 30.12.2026): erst der Raum auf seinem Plan, dann das Haus auf der Stadtkarte, sonst der Stadtteil. Den Ort nennt das Spiel (opt.here). */
function me(){const db=P(),k=st.facts?.district,r=db.get(st.opt.here?.id),out=[];if(!k)return out;
 if(r){const m=LV().home(r.id),p=m&&hasPlan(m)?LV().inside(m,r.id).find(p=>!sealed(m,p.f)):null;if(p)out.push({m,f:p.f,x:p.x,y:p.y});let q=r;for(let i=0;i<4&&q&&q.x===undefined;i++)q=db.get(q.in);if(q?.x!==undefined)out.push({m:'',f:-(q.u||0),x:q.x,y:q.y})}
 const D=db.DISTRICTS[k];if(!out.length&&D)out.push({m:'',f:k==='tiefe'?-1:0,x:D.x,y:D.y,d:true});return out}
function where(){const db=P(),h=st.opt.here,r=db.get(h?.id),D=db.DISTRICTS[st.facts?.district];return[r?db.pick(r.n):h?.ort,D&&db.pick(D.n)].filter(Boolean).join(' · ')}
function findMe(){const p=me()[0],h=st.opt.here?.id||'';if(!p)return;st.map=p.m;st.f=p.f;st.kind='';st.sel=h;st.dist=h?'':st.facts.district;st.k=0;st.x=st.y=0;refresh();flyTo(p.x,p.y,p.m?1.8:p.d?2.8:4.2);card()}
function levels(){const all=LV().floors(st.map);if(st.map)return rises(st.map);const L=list();return all.filter(n=>n>=-1||L.some(o=>o.r.u===-n))}
const floorName=(m,n)=>m?P().pick(LV().floor(m,n)?.t):n?P().text('u'+-n):P().text('city');
const T=(k,v)=>P().text(k,v);
const icon=(a,c='')=>'<svg viewBox="0 0 24 24" class="'+c+'" aria-hidden="true"><path d="'+(G[a]||G.platz)+'"/></svg>';
const PIN='<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31C5 21 1.5 17 1.5 11.5a10.5 10.5 0 0 1 21 0C22.5 17 19 21 12 31z"/><circle cx="12" cy="8.5" r="3"/><path class="b" d="M6.5 17c.6-3.3 2.7-4.8 5.5-4.8s4.9 1.5 5.5 4.8"/></svg>';
const BOOK='M12 6.5C10 5 7 4.6 3.5 4.8v13.4c3.5-.2 6.5.2 8.5 1.8 2-1.6 5-2 8.5-1.8V4.8C17 4.6 14 5 12 6.5zM12 6.5V20M6 8.6c1.3 0 2.5.2 3.6.6M6 11.8c1.3 0 2.5.2 3.6.6M18 8.6c-1.3 0-2.5.2-3.6.6M18 11.8c-1.3 0-2.5.2-3.6.6';
/* Schlichter Knopf: als div, damit die Schmuckrahmen der Spielknöpfe nicht greifen. */
const knob=(attr,label,c='')=>'<div role="button" tabindex="0" class="vk-b '+c+'" '+attr+'>'+label+'</div>';
function render(raw,facts,opt={}){if(!P())return'';st.raw=raw;st.facts=facts;st.opt=opt;const db=P();
 if(st.map&&!hasPlan(st.map)){st.map='';st.f=0}
 const open_=levels();if(!open_.includes(st.f)){st.f=open_.includes(0)?0:open_[open_.length-1];st.k=0;st.x=st.y=0}
 const L=open_.map(n=>'<div role="button" tabindex="0" class="vk-fl" data-vk="floor" data-v="'+n+'" aria-pressed="'+(st.f===n)+'" aria-label="'+esc(floorName(st.map,n)+(sealed(st.map,n)?' · '+T('sealed'):''))+'"'+(sealed(st.map,n)?' data-sealed':'')+'>'+(n>0?'+':n<0?'−':'')+Math.abs(n)+'</div>').join('');
 const M='<option value="">'+esc(T('city'))+'</option>'+Object.keys(LV().BAU).filter(hasPlan).map(m=>'<option value="'+m+'"'+(st.map===m?' selected':'')+'>'+esc(db.name(m))+'</option>').join('');
 const K='<option value="">'+esc(T('kinds'))+'</option>'+Object.entries(db.KINDS).map(([k,v])=>'<option value="'+k+'"'+(st.kind===k?' selected':'')+'>'+esc(db.pick(v.n))+'</option>').join('');
 setTimeout(mount,0);
 return '<section class="card vk" data-geo-panel lang="'+db.lang()+'"><div class="vk-head"><h3>'+esc(T('title'))+'</h3><select data-vk-map aria-label="'+esc(T('maps'))+'">'+M+'</select>'+(opt.known===undefined?'':'<div role="button" tabindex="0" class="vk-fl vk-cat" data-a="geoKnown" title="'+esc(T('known',{n:opt.known}))+'" aria-label="'+esc(T('known',{n:opt.known}))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+BOOK+'"/></svg></div>')+'</div>'+
 '<div class="vk-lv"><div class="vk-floors" role="group" aria-label="'+esc(T('floors'))+'">'+L+'</div><p class="vk-fname">'+esc(floorName(st.map,st.f))+'</p></div>'+
 '<div class="vk-bar"><input type="search" data-vk-find placeholder="'+esc(T('find'))+'" aria-label="'+esc(T('find'))+'" value="'+esc(st.q)+'" autocomplete="off"><select data-vk-kind aria-label="'+esc(T('kinds'))+'">'+K+'</select></div><div class="vk-hits" data-vk-hits></div>'+
 '<div class="vk-stage"><div class="vk-view" data-vk-view tabindex="0" role="application" aria-label="'+esc(T('title'))+'. '+esc(T('hint'))+'"><div class="vk-plane" data-vk-plane><div class="vk-base">'+base()+'</div><canvas class="vk-fog" width="500" height="640" aria-hidden="true"></canvas></div><div class="vk-marks" data-vk-marks></div>'+
 '<div class="vk-zoom"><div role="button" tabindex="0" data-vk="in" aria-label="'+esc(T('zoomIn'))+'">+</div><div role="button" tabindex="0" data-vk="out" aria-label="'+esc(T('zoomOut'))+'">−</div><div role="button" tabindex="0" data-vk="home" aria-label="'+esc(T('whole'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></div>'+(where()?'<div role="button" tabindex="0" data-vk="me" aria-label="'+esc(T('findme'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></div>':'')+'</div></div><div class="vk-pop" data-vk-card></div></div>'+(where()?'<p class="small vk-where" data-vk-where>'+PIN+'<span>'+esc(T('youat',{p:where()}))+'</span></p>':'')+
 '<div class="vk-bar">'+(surface()?'<label class="small"><input type="checkbox" data-vk-lines'+(st.lines?' checked':'')+'> '+esc(T('heights'))+'</label><label class="small"><input type="checkbox" data-vk-borders'+(st.borders?' checked':'')+'> '+esc(T('borders'))+'</label>'+(war()?'<label class="small"><input type="checkbox" data-vk-war'+(st.war?' checked':'')+'> '+esc(T('war_'+war()))+'</label>':'')+(opt.admin?'<select data-vk-look aria-label="'+esc(T('warlook'))+'"><option value="">'+esc(T('warlook'))+'</option>'+['aus',...WARS].map(w=>'<option value="'+w+'"'+(st.look===w?' selected':'')+'>'+esc(T('war_'+w))+'</option>').join('')+'</select><label class="small"><input type="checkbox" data-vk-all'+(st.all?' checked':'')+'> '+esc(T('all'))+'</label>':''):opt.admin?'<label class="small"><input type="checkbox" data-vk-lift'+(st.fog?'':' checked')+'> '+esc(T('lift'))+'</label>':'')+'</div><p class="small mute vk-note" data-vk-hint></p></section>'}
const base=()=>{const one=src=>'<img src="'+src+'" alt="" draggable="false" decoding="async">';return st.map?one(LV().floor(st.map,st.f).img):st.f?one(LV().UNTER[st.f].img):one(IMG)+TILES.map((t,i)=>'<img class="vk-t vk-t'+(i+1)+'" data-src="'+t+'" alt="" draggable="false" decoding="async">').join('')+(war()?'<img class="vk-war" src="img/krieg_'+war()+'_uebersicht.webp" alt="" draggable="false" decoding="async">'+[1,2,3,4].map(n=>'<img class="vk-t vk-t'+n+' vk-wt" data-src="img/krieg_'+war()+'_'+n+'.webp" alt="" draggable="false" decoding="async">').join(''):'')+'<img class="vk-lines" src="'+LINES+'" alt="" draggable="false"><img class="vk-borders" src="'+BORDERS+'" alt="" draggable="false">'};
const $=s=>root.document?.querySelector(s);
/* Das Fenster ist niedriger als die Karte (Autor 25.12.2026): Die kleinste Stufe zeigt sie ganz und mittig, st.k=0 heißt „ganze Karte“. */
const low=()=>size&&high?Math.min(1,high/(size*RATIO)):1;
const hold=(v,win,len)=>len<=win?(win-len)/2:Math.min(0,Math.max(win-len,v));
function clamp(){st.k=Math.max(low(),st.k);st.x=hold(st.x,size,size*st.k);st.y=hold(st.y,high,size*st.k*RATIO)}
/* Die runden Knöpfe stehen in der Zeile über der Karte und verdecken keine Namen mehr (Autor 30.12.2026). */
function mount(){const v=$('[data-vk-view]');if(!v)return;const Z=v.querySelector('.vk-zoom'),L=$('.vk-lv');if(Z&&L){L.querySelector('.vk-zoom')?.remove();L.append(Z)}const old=size;size=v.clientWidth||old||360;high=v.clientHeight||size*RATIO;if(old&&old!==size){st.x*=size/old;st.y*=size/old}build();paint();card()}
/* Marker nach Vorrang; beim Setzen gewinnt der wichtigere Ort, wenn sich zwei überdecken. */
function build(){const box=$('[data-vk-marks]');if(!box)return;const db=P(),all=list();marks=[];let h='';
 if(surface())for(const[k,d]of Object.entries(db.DISTRICTS))if(k!=='tiefe'){const e=events('d',k);h+='<div role="button" tabindex="0" class="vk-dist'+(st.facts?.district===k?' vk-hero':'')+'" data-vk="district" data-v="'+k+'"'+(e.length?' title="'+esc(say(e))+'" aria-label="'+esc(db.pick(d.n)+': '+say(e))+'"':'')+'>'+esc(db.pick(d.n))+(e.length?'<b class="vk-bang" aria-hidden="true">!</b>':'')+'</div>'}
 const L=all.filter(o=>!st.kind||o.r.a===st.kind).flatMap(o=>spots(o.r).map(p=>({...o,p}))).sort((a,b)=>a.r.e-b.r.e);
 for(const{r,s}of L){const c=db.KINDS[r.a]?.c||'#6f6242',ev=events('id',r.id);h+='<div role="button" tabindex="0" class="vk-m vk-e'+r.e+(s==='unknown'?' vk-un':s==='blocked'?' vk-bl':s==='rumored'?' vk-ru':'')+(st.map?' vk-room':ev.length?' vk-ev':'')+'" data-geo-place="'+r.id+'" style="--c:'+c+'" title="'+esc(db.pick(r.n)+(ev.length?': '+say(ev):''))+'">'+icon(ev[0]?.a||r.a)+'<span>'+esc(db.pick(r.n))+'</span></div>'}
 const W=st.map?(LV().BAU[st.map].w||[]).filter(w=>w.f===st.f&&all.some(o=>o.r.id===w.r&&o.s!=='rumored')):[];   // Altarnamen und Ähnliches, erst wenn der Raum bekannt ist
 for(const w of W)h+='<div class="vk-word">'+esc(w.t)+'</div>';
 if(!surface())h+='<div class="vk-title">'+esc(st.map?db.name(st.map):db.text('u'+-st.f))+'</div>';
 const you=me().find(p=>p.m===st.map&&p.f===st.f);if(you)h+='<div class="vk-you" aria-hidden="true">'+PIN+'</div>';
 box.innerHTML=h;const el=box.children;let i=0;
 if(surface())for(const[k,d]of Object.entries(db.DISTRICTS))if(k!=='tiefe')marks.push({t:'d',x:d.x,y:d.y,el:el[i++]});
 for(const{r,p}of L){const m={t:'m',id:r.id,e:r.e,ev:!st.map&&events('id',r.id).length>0,x:p.x,y:p.y,el:el[i++]};if(st.map){const X=p.p.map(q=>q[0]),Y=p.p.map(q=>q[1]),n=db.pick(r.n);m.room=[...(p.w||[Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y)]),Math.max(...n.split(/[ -]/).map(w=>w.length)),n.length]}marks.push(m)}
 for(const w of W)marks.push({t:'w',x:w.x,y:w.y,el:el[i++]});
 if(!surface()){const s=(st.map?LV().BAU[st.map]:LV().UNTER[st.f]).s,e=el[i];marks.push({t:'s',x:s[0],y:s[1]+2,sw:s[2],n:e.textContent.length,el:e})}
 if(you)marks.push({t:'y',x:you.x,y:you.y,up:you.d?13:st.map?9:12,el:box.lastElementChild});
 for(const m of marks){const b=m.el.getBoundingClientRect();m.w=b.width;m.h=b.height;if(m.t==='m')m.lw=m.el.lastChild.getBoundingClientRect().width}
 fog(all);const hint=$('[data-vk-hint]');if(hint)hint.textContent=T(sealed()?'sealhint':st.map?'inhint':st.f?'under':'hint');
 const v=$('[data-vk-view]');v.classList.toggle('deep',st.f<0);v.classList.toggle('lines',st.lines&&surface());v.classList.toggle('borders',st.borders&&surface());v.classList.toggle('war',st.war&&surface())}
/* Nebel: verdeckt Gänge und Räume, die noch niemand entdeckt hat. Er folgt allein den bekannten Orten und wird nicht gespeichert.
   Besuchte Orte öffnen ein weiteres Stück der Gänge als bloß entdeckte; zwischen zwei besuchten Nachbarn liegt der Weg frei. */
const REACH={open:70,rumored:18,discovered:70,blocked:70,visited:135,mapped:180};
function clear(net,all){const n=net.n.length/2,left=new Array(n).fill(0),to=Array.from({length:n},()=>[]),d=(a,b)=>Math.max(1,Math.hypot(net.n[2*a]-net.n[2*b],net.n[2*a+1]-net.n[2*b+1])),been=new Set();
 for(let i=0;i<net.e.length;i+=2){const a=net.e[i],b=net.e[i+1];to[a].push(b);to[b].push(a)}
 for(const{r,s}of all){const o=net.o[r.id];if(o===undefined||s==='unknown')continue;if(s==='visited'||s==='mapped')been.add(r.id);const go=[[o,REACH[s]||0]];
  while(go.length){const[a,v]=go.pop();if(v<=left[a])continue;left[a]=v;for(const b of to[a]){const w=v-d(a,b);if(w>left[b])go.push([b,w])}}}
 for(const[a,b,w]of net.k)if(been.has(a)&&been.has(b))for(const i of w)left[i]=Math.max(left[i],30);
 return left}
function mist(c){let s=7;const q=()=>(s=(s*16807)%2147483647)/2147483647;c.fillStyle='#2a2219';c.fillRect(0,0,500,640);
 for(let i=0;i<150;i++){const x=q()*500,y=q()*640,r=30+q()*80,g=c.createRadialGradient(x,y,0,x,y,r),a=.03+q()*.06;g.addColorStop(0,'rgba(206,184,140,'+a+')');g.addColorStop(1,'rgba(206,184,140,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}}
/* Das Siegel über einem verschlossenen Geschoss, in den Einheiten der Nebelfläche. */
function seal(c){const s=LV().BAU[st.map].s,X=250,Y=320,R=92,p=(k,r)=>[X+r*Math.sin(k*2*Math.PI/7),Y-r*Math.cos(k*2*Math.PI/7)],ring=(r,w)=>{c.lineWidth=w;c.beginPath();c.arc(X,Y,r,0,7);c.stroke()};
 c.strokeStyle=c.fillStyle='#c9a04a';ring(R,4);ring(R-9,1.2);ring(30,2);c.lineWidth=1.8;c.beginPath();for(let k=0;k<=7;k++){const q=p(k*3%7,R-9);k?c.lineTo(...q):c.moveTo(...q)}c.stroke();for(let k=0;k<7;k++){c.beginPath();c.arc(...p(k,R-9),5,0,7);c.fill()}
 c.beginPath();c.arc(X,Y-5,8,0,7);c.fill();c.beginPath();c.moveTo(X-4,Y-2);c.lineTo(X+4,Y-2);c.lineTo(X+8,Y+16);c.lineTo(X-8,Y+16);c.fill();
 c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fillRect((s[0]-s[2]/2-22)/2,(s[1]-34)/2,(s[2]+44)/2,37)}
function fog(all){const el=$('.vk-fog'),c=el?.getContext?.('2d');if(!c)return;c.globalCompositeOperation='source-over';c.clearRect(0,0,500,640);const off=surface()||st.opt.admin&&!st.fog;el.style.display=off?'none':'';if(off)return;
 c.save();c.lineCap=c.lineJoin='round';const known=new Map(all.map(o=>[o.r.id,o.s]));
 if(sealed()){mist(c);seal(c)}
 else if(st.map){c.scale(.5,.5);c.beginPath();for(const[id,ps]of Object.entries(LV().BAU[st.map].r)){const s=known.get(id);if(s&&s!=='rumored'&&s!=='unknown')continue;for(const p of ps)if(p.f===st.f){p.p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}}
  c.fillStyle=c.strokeStyle='#000';c.lineWidth=5;c.fill();c.stroke();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';mist(c)}
 else{mist(c);const net=LV().UNTER[st.f],left=clear(net,all);c.scale(.5,.5);c.globalCompositeOperation='destination-out';
  for(const[w,a]of[[66,.2],[54,.3],[44,.5],[36,1]]){c.lineWidth=w;c.strokeStyle='rgba(0,0,0,'+a+')';c.beginPath();
   for(let i=0;i<net.e.length;i+=2){const a=net.e[i],b=net.e[i+1];if(left[a]>0&&left[b]>0){c.moveTo(net.n[2*a],net.n[2*a+1]);c.lineTo(net.n[2*b],net.n[2*b+1])}}
   for(const{r,s}of all){const o=net.o[r.id];if(o!==undefined&&s!=='unknown'&&s!=='rumored')c.moveTo(r.x+net.r[r.id],r.y),c.arc(r.x,r.y,net.r[r.id],0,7)}c.stroke();c.fillStyle=c.strokeStyle;if(a===1)c.fill()}
  c.fillStyle='#000';c.beginPath();c.rect(net.s[0]-net.s[2]/2-22,net.s[1]-34,net.s[2]+44,74);c.fill()}
 c.restore()}
function paint(){raf=0;const pl=$('[data-vk-plane]');if(!pl||!size)return;clamp();pl.style.transform='translate('+st.x+'px,'+st.y+'px) scale('+st.k+')';
 const near=size*st.k*(root.devicePixelRatio||1)>1300,sharp=()=>pl.classList.toggle('sharp',size*st.k*(root.devicePixelRatio||1)>1300&&pl.querySelectorAll('.vk-wt[data-ok]').length===4);sharp();   // die Übersicht zeigt die Kriegszeichen größer, die Kacheln in wahrer Größe
 if(near)for(const t of pl.querySelectorAll('img[data-src]')){if(t.matches('.vk-wt'))t.onload=()=>{t.dataset.ok='';sharp()};t.src=t.dataset.src;t.removeAttribute('data-src')}   // scharfe Kacheln erst beim Heranzoomen
 const u=size/1000*st.k,taken=[],hit=(a)=>taken.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]),top=!!(st.kind||!surface());
 const order=marks.slice().sort((a,b)=>(b.id===st.sel)-(a.id===st.sel)||(b.ev===true)-(a.ev===true)||(a.t==='m')-(b.t==='m')||(a.e||0)-(b.e||0));
 for(const m of order){const x=st.x+m.x*u,y=st.y+m.y*u;let on=x>-30&&y>-30&&x<size+30&&y<high+30,lab=false;const s=m.id===st.sel;
  if(m.t==='y'){m.el.style.display=on?'':'none';m.el.style.transform='translate('+x.toFixed(1)+'px,'+(y-m.up).toFixed(1)+'px) translate(-50%,-100%)';continue}
  if(m.t==='w'){const f=Math.min(12*u,17);m.el.style.display=on&&f>=6.6?'':'none';m.el.style.fontSize=f.toFixed(1)+'px';m.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';continue}
  if(m.t==='s'){m.el.style.fontSize=(Math.min(34,m.sw*.84/(m.n*.66))*u).toFixed(2)+'px';m.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';continue}
  if(m.room){   // Raumname als Kartenschrift: so groß, wie er in den Raum passt; sonst nur ein Punkt
   const[w,h,word,len]=m.room,W=w*u*.94;let f=Math.min(26*u,W/(word*.53),18);while(f>6&&Math.ceil(len*.5*f/W)*f*1.1>h*u*.86)f*=.94;const dot=f<6.6;m.el.classList.toggle('dot',dot);m.el.classList.toggle('sel',s);m.el.style.display=on?'':'none';m.el.style.width=dot?'':W.toFixed(1)+'px';m.el.style.fontSize=f.toFixed(1)+'px';m.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';continue}
  if(m.t==='d'){on=on&&st.k<Z2+.6;if(on)taken.push([x-m.w/2+4,y-m.h/2+2,x+m.w/2-4,y+m.h/2-2])}
  else{on=on&&(s||m.ev||top||m.e===1||(m.e===2||m.e===6)&&st.k>=Z2||st.k>=Z3);const r=m.ev?15:m.e===1?12:10,b=[x-r,y-r,x+r,y+r];if(on&&!s&&!m.ev&&hit(b))on=false;
   if(on){taken.push(b);if(s||(m.ev||m.e===1)&&st.k>=1.5||st.k>=Z2+.5||top&&(st.k>=1.5||st.map)){const q=[x-m.lw/2,y+r,x+m.lw/2,y+r+13];lab=s||(!hit(q)&&q[0]>-4&&q[2]<size+4);if(lab)taken.push(q)}}}
  m.el.style.display=on?'':'none';if(on){m.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';m.el.classList.toggle('lab',lab);m.el.classList.toggle('sel',s)}}place()}
const later=()=>{if(!raf)raf=requestAnimationFrame(paint)};
function zoomAt(k,cx=size/2,cy=high/2){k=Math.min(MAX,Math.max(low(),k));const f=k/st.k;st.x=cx-(cx-st.x)*f;st.y=cy-(cy-st.y)*f;st.k=k;later()}
function flyTo(x,y,k){st.k=Math.min(MAX,Math.max(low(),k));const u=size/1000*st.k;st.x=size/2-x*u;st.y=high/2-y*u;clamp();const p=$('[data-vk-plane]');if(p&&!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){p.classList.add('fly');setTimeout(()=>p.classList.remove('fly'),260)}later()}
function select(id,go){const r=P().get(id);if(!r)return;st.sel=id;st.dist='';
 if(go){let p=spots(r)[0];if(!p){const m=r.x===undefined?LV().home(id):'',s=r.x===undefined&&!m?P().get(r.in):r;p=m?LV().inside(m,id)[0]:s;st.map=m;st.f=m?p.f:-(s?.u||0);st.k=0;st.x=st.y=0;refresh()}
  if(p?.x!==undefined)flyTo(p.x,p.y,Math.max(st.k,st.map?1.8:r.e===1?2.6:4.2))}else later();card()}
function open(map,f=0){st.map=map;st.f=f;st.sel=st.dist='';st.kind='';st.k=0;st.x=st.y=0;refresh()}
const now=e=>e.length?'<p class="vk-now small"><b class="vk-bang" aria-hidden="true">!</b>'+esc(say(e))+'</p>':'';
const act=(facts,knobs)=>facts||knobs?'<div class="vk-act"><p class="small mute">'+esc(facts)+'</p>'+knobs+'</div>':'';
/* Das Fenster zum Ort liegt als Popup direkt an ihm (Autor 30.12.2026) und bleibt ganz im Bild: zwischen Kopfleiste und unterer Leiste. Ist die Karte schmal (Handy quer), darf es seitlich über sie hinausragen.
   Es steht über dem Ort, sonst darunter; ohne Punkt auf der Karte (die Tiefe) oben links. */
function anchor(){const db=P(),u=size/1000*st.k,own=me().find(p=>p.m===st.map&&p.f===st.f);let p=null,r=db.get(st.sel);
 if(r){for(let i=0;i<4&&r&&!p;i++){p=spots(r).slice().sort((a,b)=>Math.hypot(st.x+a.x*u-size/2,st.y+a.y*u-high/2)-Math.hypot(st.x+b.x*u-size/2,st.y+b.y*u-high/2))[0];r=db.get(r.in)}}
 else if(surface())p=db.DISTRICTS[st.dist];
 if(!p||p.x===undefined)return null;const mine=own&&Math.abs(own.x-p.x)<1&&Math.abs(own.y-p.y)<1;return{x:st.x+p.x*u,y:st.y+p.y*u,up:mine?50:st.sel?20:22,dn:st.sel&&!st.map?32:22}}
function place(){const c=$('[data-vk-card]'),b=c?.querySelector('.vk-card'),V=$('[data-vk-view]');if(!b||!V)return;
 const v=V.getBoundingClientRect(),W=V.offsetParent?.clientWidth||v.width,dx=V.offsetLeft,H=$('.hdr')?.getBoundingClientRect(),N=$('nav.tabs')?.getBoundingClientRect(),vh=root.innerHeight,lim=(n,a,z)=>Math.max(a,Math.min(n,z));
 let lo=Math.max(0,H?.bottom||0)+6,hi=(N&&N.top>vh/2?N.top:vh)-6;if(Math.min(hi,v.bottom)-Math.max(lo,v.top)<40){lo=v.top+4;hi=v.bottom-4}   // Karte weggescrollt: das Popup geht mit
 b.style.maxHeight=Math.max(80,hi-lo)+'px';for(const m of [300,400,520,680]){b.style.width=Math.min(m,W-12)+'px';if(b.scrollHeight<=b.clientHeight+1)break}   // zu hoch (Handy quer): breiter statt scrollen

 const w=b.offsetWidth,h=b.offsetHeight,a=anchor(),tip=c.querySelector('.vk-tip'),l=Math.max(lo,v.top+4),z=Math.min(hi,v.bottom-4),fit=(y,p,q)=>y>=p&&y+h<=q;let x=dx+6,y=l,side='';
 if(a){const ax=dx+lim(a.x,10,v.width-10),ay=v.top+lim(a.y,0,v.height),over=ay-a.up-h,under=ay+a.dn;side=fit(over,l,z)?'o':fit(under,l,z)?'u':fit(over,lo,hi)?'o':fit(under,lo,hi)?'u':ay-lo>hi-ay?'o':'u';
  x=lim(ax-w/2,6,Math.max(6,W-w-6));const want=side==='o'?over:under;y=want;if(ax<x+12||ax>x+w-12)side='';tip.style.left=(ax-x)+'px'}
 const y2=lim(y,lo,Math.max(lo,hi-h));if(Math.abs(y2-y)>1)side='';c.dataset.side=side;c.style.setProperty('--ph',h+'px');c.style.transform='translate('+x.toFixed(1)+'px,'+(y2-v.top+V.offsetTop).toFixed(1)+'px)'}
/* Karte des Stadtteils; unter der Stadt öffnet sich dort die Tiefe, damit man auch sie als Ziel wählen kann. */
function area(){const k=st.dist,D=k&&P().DISTRICTS[k],i=D&&st.opt.info?.(k);if(!i)return'';const db=P(),here=st.facts?.district===k,m=st.opt.travel?.(k),e=events('d',k);
 const facts=[i.known===1?T('count1'):i.known?T('count',{n:i.known}):'',...i.more,here?T('youhere'):''].filter(Boolean).join(' · ');
 return '<div class="vk-card vk-area" style="--c:#b8975a">'+knob('data-vk="deselect" aria-label="'+esc(T('close'))+'"','×','vk-x')+'<div class="vk-ct">'+(i.img?'<div class="vk-pic" style="background-image:url(\''+esc(i.img)+'\')"></div>':'')+'<div><strong>'+esc(db.pick(D.n))+'</strong><p class="small">'+esc(i.t)+'</p></div></div>'+now(e)+
 act(facts,!here&&st.opt.canGo&&Number.isFinite(m)?knob('data-a="go" data-d="'+k+'"',esc(T('go',{m}))):here&&st.opt.canLook?knob('data-a="geoLook"',esc(T('look'))):'')+'</div>'}
function district(k){const d=P().DISTRICTS[k];if(!d)return;if(!surface()){st.map='';st.f=0;st.k=0;st.x=st.y=0;st.sel='';st.dist=k;refresh()}st.sel='';st.dist=k;flyTo(d.x,d.y,2.8);card()}
function card(){const c=$('[data-vk-card]');if(!c)return;cardText(c);if(c.firstElementChild){c.insertAdjacentHTML('beforeend','<i class="vk-tip" aria-hidden="true"></i>');place()}}
function cardText(c){const db=P(),r=db.get(st.sel);if(!r){c.innerHTML=area();return}
 const known=visibleState(),s=status(r,known);if(!s){c.innerHTML='';return}const l=db.lang(),par=r.in&&db.get(r.in),D=db.DISTRICTS[r.d],rooms=LV().BAU[r.id]&&!hasPlan(r.id)?[]:db.rows.filter(q=>q.in===r.id),seen=rooms.map(q=>({q,s:status(q,known)})).filter(o=>o.s&&o.s!=='rumored'),here=st.facts?.district===r.d,mine=st.opt.here?.id===r.id,m=st.opt.walk?.(r.id);
 const facts=[T(s)+(par?' · '+T('inside',{p:db.pick(par.n)}):''),rooms.length&&!seen.length?T('hidden'):'',mine?T('youhere'):here?T('here'):''].filter(Boolean).join(' · ');
 c.innerHTML='<div class="vk-card" style="--c:'+(db.KINDS[r.a]?.c||'#6f6242')+'">'+knob('data-vk="deselect" aria-label="'+esc(T('close'))+'"','×','vk-x')+'<div class="vk-ct">'+icon(r.a,'vk-ci')+'<div><strong>'+esc(db.pick(r.n))+'</strong><p class="small mute">'+esc([db.pick(db.KINDS[r.a]?.n),db.pick(D?.n),r.h!==undefined&&!r.u?T('height',{h:r.h}):'',l!=='de'&&r.n.de!==db.pick(r.n)?T('de',{n:r.n.de}):''].filter(Boolean).join(' · '))+'</p></div></div>'+now(events('id',r.id))+
 (seen.length?'<div class="vk-rooms"><b class="small">'+esc(T('rooms'))+'</b>'+seen.map(({q})=>knob('data-geo-place="'+q.id+'"',esc(db.pick(q.n)),'vk-s')).join('')+(rooms.length>seen.length?'<span class="small mute">'+esc(T('hidden'))+'</span>':'')+'</div>':'')+
 act(facts,(hasPlan(r.id)&&st.map!==r.id?knob('data-vk="open" data-v="'+r.id+'"',esc(T('plan'))):'')+(mine?st.opt.canLook?knob('data-a="geoLook"',esc(T('look'))):'':st.opt.canGo&&s!=='blocked'&&Number.isFinite(m)?knob('data-a="go" data-d="'+r.d+'" data-p="'+r.id+'"',esc(T(s==='rumored'?'follow':'goto',{m}))):''))+'</div>'}
function hits(){const h=$('[data-vk-hits]');if(!h)return;const db=P(),q=db.norm(st.q);if(q.length<2){h.innerHTML='';return}
 const L=list().map(o=>o.r).filter(r=>db.names(r.id).some(n=>n.includes(q))).sort((a,b)=>db.norm(db.pick(b.n)).startsWith(q)-db.norm(db.pick(a.n)).startsWith(q)||a.e-b.e).slice(0,6);
 h.innerHTML=L.length?L.map(r=>knob('data-geo-place="'+r.id+'" data-vk-go',esc(db.pick(r.n)),'vk-s')).join(''):'<span class="small mute">'+esc(T('none'))+'</span>'}
function refresh(){const p=$('[data-geo-panel]');if(p){p.outerHTML=render(st.raw,st.facts,st.opt)}}
const shut=()=>{st.sel=st.dist='';card();later()};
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
  const b=e.target.closest?.('[data-vk]');if(!b){if(moved<=9&&view(e)&&(st.sel||st.dist))shut();return}const a=b.dataset.vk,v=b.dataset.v;
  if(a==='in')zoomAt(st.k*1.9);else if(a==='out')zoomAt(st.k/1.9);else if(a==='home'){st.k=0;st.x=st.y=0;later()}else if(a==='deselect')shut();else if(a==='district'){if(moved>9)return;district(v)}else if(a==='floor'){const deep=+v<0&&!st.map?'tiefe':'';if(st.f===+v){if(deep){st.sel='';st.dist=st.dist?'':deep;card();later()}}else{st.f=+v;st.sel='';st.dist=deep;if(!st.map&&st.f===0){st.k=0;st.x=st.y=0}refresh();if(!e.detail)$('.vk-fl[aria-pressed=true]')?.focus({preventScroll:true})}}else if(a==='open')open(v);else if(a==='me')findMe()});
 doc.addEventListener('input',e=>{if(e.target.matches?.('[data-vk-find]')){st.q=e.target.value;hits()}});
 doc.addEventListener('change',e=>{const t=e.target;if(t.matches?.('[data-vk-kind]')){st.kind=t.value;build();paint()}else if(t.matches?.('[data-vk-map]'))open(t.value);else if(t.matches?.('[data-vk-lift]')){st.fog=!t.checked;refresh()}else if(t.matches?.('[data-vk-lines]')){st.lines=t.checked;$('[data-vk-view]')?.classList.toggle('lines',st.lines&&surface())}else if(t.matches?.('[data-vk-war]')){st.war=t.checked;$('[data-vk-view]')?.classList.toggle('war',st.war&&surface())}else if(t.matches?.('[data-vk-look]')){st.look=t.value;st.war=true;refresh()}else if(t.matches?.('[data-vk-borders]')){st.borders=t.checked;$('[data-vk-view]')?.classList.toggle('borders',st.borders&&surface())}else if(t.matches?.('[data-vk-all]')){st.all=t.checked;build();paint();card()}});
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&(st.sel||st.dist)&&e.target.closest?.('.vk')){shut();return}const c=(e.key==='Enter'||e.key===' ')&&e.target.closest?.('.vk [role=button],.vk-catalog [role=button]');if(c){e.preventDefault();moved=0;c.click();return}if(!e.target.matches?.('[data-vk-view]'))return;const s=size*.18,k={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(k){st.x+=k[0];st.y+=k[1];later()}else if(e.key==='+')zoomAt(st.k*1.5);else if(e.key==='-')zoomAt(st.k/1.5);else return;e.preventDefault()});
 root.addEventListener?.('scroll',()=>{if(st.sel||st.dist)place()},{passive:true});
 root.addEventListener?.('resize',()=>{if($('[data-vk-view]'))mount()})}
const api={me,findMe,render,refresh,select,district,open,clear,state:st,status:(id,raw,facts,all=false,events=[])=>{const o={...st};Object.assign(st,{raw,facts,all,fog:!all,opt:{events,admin:all}});const r=status(P().get(id),visibleState());Object.assign(st,o);return r}};
if(root.document)bind(root.document);
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestCityMap=api;
})(typeof globalThis!=='undefined'?globalThis:this);
