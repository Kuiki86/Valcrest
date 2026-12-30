/* ============ Das feine Kleid: Aussehen, Gesten und fühlbare Rückmeldung ============
 * Aussehen in data/ui-fein.css, nur mit html[data-kleid=fein]. Es ist der Standard; der Kopf von index.html setzt es vor dem ersten Bild.
 * Wer es in den Optionen abschaltet, hat vc-kleid='' und behält das alte Kleid. Gesten gehören dazu. Die Vibration gilt immer, wo das Gerät sie kann:
 * Android ja, iPhone und iPad nein (Safari kennt sie nicht). Wahl je Gerät in localStorage, nicht im Spielstand. */
const kleidLies=(k,d)=>{try{return localStorage.getItem('vc-'+k)??d}catch(e){return d}},kleidMerk=(k,v)=>{try{localStorage.setItem('vc-'+k,v)}catch(e){}};
const kleidFein=()=>document.documentElement?.dataset?.kleid==='fein',ruhigeSicht=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
function kleidSetze(an){const d=document.documentElement;if(!d?.dataset)return;if(an)d.dataset.kleid='fein';else delete d.dataset.kleid;kleidMerk('kleid',an?'fein':'')}
/* Vibration: kurze, unterscheidbare Muster in Millisekunden. */
const FUEHL={puls:[7,110,5],tipp:8,wahl:12,rast:5,fest:18,kreis:30,miss:[12,40,12],hit:22,crit:[18,30,55],hurt:[45,30,25],win:[20,60,20,60,70],level:[15,50,15,50,15,50,60],spell:[8,20,14,20,22],coin:[6,30,6],offen:[20,40,60],los:[10,20,30]};
const fuehlKann=()=>typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'&&matchMedia('(pointer:coarse)').matches,fuehlAn=()=>kleidLies('fuehl','1')==='1';
function fuehl(art){if(!fuehlAn()||!fuehlKann())return false;try{return navigator.vibrate(typeof art==='string'?FUEHL[art]||0:art)}catch(e){return false}}
globalThis.vcFuehl=fuehl;
/* Minispiele ohne eigene Töne: ein Blick auf ihren Stand genügt. Leben weg, Treffer dazu, Runde vorbei. Nur ein Spiel zur Zeit. */
let spuerUhr=0;
globalThis.vcSpuere=g=>{clearInterval(spuerUhr);if(!fuehlKann())return;const L=['lives','leben'],F=['fehler'],T=['gut','hits','treffer','punkte'],zahl=K=>K.reduce((a,k)=>a+(typeof g[k]==='number'?g[k]:0),0),bis=Date.now()+9e5;let l=zahl(L),f=zahl(F),t=zahl(T);
 spuerUhr=setInterval(()=>{const l1=zahl(L),f1=zahl(F),t1=zahl(T),aus=g.status&&g.status!=='active';if(aus)fuehl(g.status==='passed'?'win':'hurt');else if(l1<l||f1>f)fuehl('hurt');else if(t1>t)fuehl('fest');l=l1;f=f1;t=t1;if(aus||Date.now()>bis)clearInterval(spuerUhr)},50)};
/* Jedes Geräusch bekommt sein Muster, so fühlen sich Kampf und Minispiele an, wie sie klingen. */
{const um=(T,M)=>{for(const [k,a] of Object.entries(M))if(typeof T[k]==='function'){const f=T[k];T[k]=(...x)=>{fuehl(a);return f(...x)}}};
 um(SFX,{hit:'hit',crit:'crit',miss:'miss',coin:'coin',level:'level',spell:'spell',hurt:'hurt',win:'win'});
 um(TASCHE_TON,{herz:'puls',auf:'fest',tasten:'rast',geholt:'fest',ausrede:'miss',fertig:'win',erwischt:'hurt'});
 um(SCHATTEN_TON,{stein:'rast',stutzt:'miss',entdeckt:'hurt',fertig:'win',verloren:'hurt'});um(DACH_TON,{sprung:'rast',rolle:'wahl',daneben:'miss',landen:'fest',sturz:'hurt',bruch:'hit',wind:'miss',fertig:'win',verloren:'hurt'});
 um(SEIL_TON,{seil:'rast',daneben:'miss',gefangen:'fest',rutschen:'miss',bruch:'hit',riss:'hit',sturz:'hurt',fertig:'win',verloren:'hurt'});
 um(ROLLE_TON,{rolle:'wahl',stoss:'miss',schuss:'rast',magie:'rast',treffer:'hurt',splitter:'hit',fertig:'win',verloren:'hurt'})}
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button,[data-a],summary');if(b&&!b.disabled&&e.pointerType!=='mouse')fuehl('tipp')},{capture:true,passive:true});
/* Gerät ohne Vibration: Treffer rucken sichtbar. */
{const f=SFX.hurt;SFX.hurt=(...x)=>{if(!fuehlKann()&&kleidFein()&&!ruhigeSicht()){const b=document.querySelector('.bt-wrap,.bt,main.wrap');if(b){b.classList.remove('vc-ruck');void b.offsetWidth;b.classList.add('vc-ruck');setTimeout(()=>b.classList.remove('vc-ruck'),300)}}return f(...x)}}
/* Lange Erklärungen warten hinter einem kleinen i, sobald darunter etwas zu wählen ist. */
function kleidOrdne(b){if(!kleidFein()||!b||b.querySelector('.vsl,.vta,.vro,canvas'))return;const p=[...b.children].filter(e=>e.tagName==='P'&&/* only explanations, never the telling itself */e.matches('.small,.mute')&&!e.hasAttribute('data-kurz')&&!e.querySelector('button,a,input,b')&&!e.hasAttribute('aria-live')&&!e.hasAttribute('role')&&(e.textContent.match(/\S+/g)||[]).length>12),wahl=b.querySelector('.opts,.pick,.vc-cat-tabs,.card,.tal');
 for(const e of p){if(!wahl||!(e.compareDocumentPosition(wahl)&4))continue;let d=e.previousElementSibling;/* one "i" per box is enough */if(!d?.classList.contains('vc-mehr'))d=[...b.children].find(x=>x.classList.contains('vc-mehr')&&x.nextElementSibling?.hasAttribute('data-kurz'));if(!d){d=document.createElement('details');d.className='vc-mehr';d.innerHTML='<summary aria-label="Erklärung"><span aria-hidden="true">i</span></summary>';e.before(d)}d.append(e)}}
/* Ränge als Steine in ihrer Fassung, leere Fassung für das, was noch fehlt. Der neue Hinweispunkt am Reiter gehört nicht in die Beschriftung. */
function kleidSteine(b){if(!b||!/[◆◇]/.test(b.textContent))return;const w=document.createTreeWalker(b,4),T=[];while(w.nextNode()){const t=w.currentNode;if(/[◆◇]{2,}/.test(t.data)||/[◆◇]/.test(t.data)&&t.parentElement.closest('.tal'))T.push(t)}
 for(const t of T){const f=document.createDocumentFragment();for(const q of t.data.split(/([◆◇]+)/)){if(!/^[◆◇]+$/.test(q)){if(q)f.append(q);continue}const s=document.createElement('span'),v=(q.match(/◆/g)||[]).length;s.className='vc-steine';if(q.length>1){s.setAttribute('role','img');s.setAttribute('aria-label',v+' von '+q.length)}else s.setAttribute('aria-hidden','true');s.innerHTML=[...q].map(c=>`<i class="${c==='◆'?'voll':''}"></i>`).join('');f.append(s)}t.replaceWith(f)}}
function kleidSeite(){if(!kleidFein())return;for(const c of document.querySelectorAll('main.wrap .card'))kleidOrdne(c);kleidSteine(document.querySelector('main.wrap'));kleidPunkte(document.querySelector('main.wrap'));
 for(const k of document.querySelectorAll('.htabs button'))if(/\s•$/.test(k.textContent)){k.textContent=k.textContent.replace(/\s•$/,'');k.classList.add('neu')}
 const an=document.querySelector('.htabs button.on'),r=an?.parentElement;if(r&&r.scrollWidth>r.clientWidth)r.scrollLeft=an.offsetLeft-r.offsetLeft-(r.clientWidth-an.offsetWidth)/2}
{const r0=render;render=(...a)=>{const r=r0(...a);try{kleidSeite()}catch(e){console.error(e)}return r}}
{const m0=modal,kopf=()=>$('#modal').classList.contains('on')?$('#mbox h2')?.textContent:null;modal=html=>{const vor=kopf(),r=m0(html);/* another window starts at its top, the same one stays where it was */if(vor===null||vor!==kopf())$('#mbox').scrollTop=0;kleidOrdne($('#mbox'));if(kleidFein()){kleidSteine($('#mbox'));kleidPunkte($('#mbox'))}return r}}
/* Gesten: wischen wechselt den Reiter, ein Zug am Kopf nach unten schließt ein Fenster, langes Halten zeigt mehr. */
{let g=null,halt=0,lang=false;const X='canvas,input,textarea,select,.bag,.ruck-boden,#ruckLeiste,.htabs,.vc-cat-tabs,[data-vc-map],.sk-buehne,.gb-map,svg,.combat2,.bt-wrap',
 rollt=e=>{for(;e&&e!==document.body;e=e.parentElement)if(e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false};
 const reiter=r=>{const T=Object.keys(TABN),v=T.indexOf(U.view),i=v+r;/* a book is no tab: there the finger turns pages */if(v<0||i<0||i>=T.length||S.combat)return;fuehl('wahl');document.querySelector(`nav.tabs [data-v="${T[i]}"]`)?.click();const w=document.querySelector('main.wrap');if(w)w.classList.add(r>0?'von-rechts':'von-links')};
 /* everything that is played with the finger, known by its surface and not by a list of names */
 const istSpiel=b=>!!b.closest('.pz,.nexus')||!!b.querySelector('canvas,iframe,[data-squire-practice],.vta,.vsl,.vsg,.vdl,.vsi,.vro')||[...b.querySelectorAll('div,svg,section,figure')].some(e=>getComputedStyle(e).touchAction==='none');
 addEventListener('touchstart',e=>{lang=false;clearTimeout(halt);if(!kleidFein()||e.touches.length>1){g=null;return}const t=e.touches[0],z=e.target;g={x:t.clientX,y:t.clientY,t:Date.now(),z,box:z.closest('#mbox')};if(g.box)g.kopf=!!z.closest('h2,.tut-top,.vc-mx')||t.clientY-g.box.getBoundingClientRect().top<56;
  const c=z.closest('button.opt');if(c)halt=setTimeout(()=>{lang=true;fuehl('fest');c.classList.toggle('lang')},480)},{passive:true,capture:true});
 addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0];if(Math.hypot(t.clientX-g.x,t.clientY-g.y)>10)clearTimeout(halt)},{passive:true,capture:true});
 addEventListener('touchend',e=>{clearTimeout(halt);if(!g||lang){g=null;return}const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y,q=g,dt=Date.now()-g.t;g=null;if(dt>650)return;
  if(q.box){/* a game of skill or a riddle is left by its X only: there the finger is busy pulling */if(q.kopf&&dy>90&&dy>2*Math.abs(dx)&&q.box.scrollTop<=0&&!q.z.closest('input,textarea,select')&&!istSpiel(q.box)){const x=q.box.querySelector('.vc-mx,.tut-x');if(x){fuehl('wahl');x.click()}}return}
  if(U.screen!=='game'||document.querySelector('#modal.on')||Math.abs(dx)<70||Math.abs(dx)<2*Math.abs(dy)||q.x<26||q.x>innerWidth-26||q.z.closest(X)||rollt(q.z))return;reiter(dx<0?1:-1)},{passive:true,capture:true});
 addEventListener('touchcancel',()=>{clearTimeout(halt);g=null},{passive:true,capture:true});
 // the click that follows a long hold is not a choice
 addEventListener('click',e=>{if(lang){lang=false;e.preventDefault();e.stopPropagation()}},true);addEventListener('contextmenu',e=>{if(kleidFein()&&e.target.closest?.('button.opt'))e.preventDefault()})}
/* Das Gold antwortet auf die Neigung des Geräts, sonst auf das Blättern. Fünf Stufen genügen. */
/* Das zweite Licht der Rahmen wird erst gemischt, wenn alle Bilder da sind; sonst fehlte der Rahmen einen Augenblick lang. */
let kleidLicht=null;const kleidLade=()=>kleidLicht||typeof Image!=='function'&&{}||(kleidLicht=Promise.all(['rahmen','knopf','knopf_haupt','knopf_rot','antwort','antwort_klar','kachel','mulde','schlicht','raute','raute_leer','krone','ring','kreuz'].flatMap(n=>['a','b'].map(k=>new Promise(f=>{const i=new Image();i.onload=i.onerror=f;i.src='assets/ui_v3/'+n+'_'+k+'.webp'})))).then(()=>{kleidLicht.da=1}));
{let l=-1;const licht=v=>{if(!kleidFein()||ruhigeSicht())return;if(!kleidLade().da)return;const n=Math.max(0,Math.min(4,Math.round(v*4)));if(n!==l){l=n;document.documentElement.dataset.l=n}};let kippt=false;
 addEventListener('deviceorientation',e=>{if(e.gamma==null)return;kippt=true;licht(.5+e.gamma/50)},{passive:true});addEventListener('scroll',()=>{if(!kippt)licht(.5-.5*Math.cos(scrollY/170))},{passive:true})}
function kleidOptionen(){const f=kleidFein();return`<p class="small" style="margin:12px 0 4px">Oberfläche</p><div class="pick"><button data-a="kleidWahl" data-v="fein" class="${f?'on':''}" aria-pressed="${f}">Feines Kleid</button><button data-a="kleidWahl" data-v="alt" class="${f?'':'on'}" aria-pressed="${!f}">Altes Kleid</button>${fuehlKann()?`<button data-a="fuehlWahl" class="${fuehlAn()?'on':''}" aria-pressed="${fuehlAn()}">Vibration ${fuehlAn()?'an':'aus'}</button>`:''}</div>`}
/* Optionen im feinen Kleid: ein kurzes Menü. Jede Gruppe ist zu und nennt ihren Stand, darin kleine Schalter und Wahlleisten. Die Handlungen sind dieselben wie in der alten Liste. */
function optionenFein(){const E=S.settings||{},von=(W,v)=>(W.find(x=>x[0]===v)||W[0])[1],
  sch=(a,n,ist,info='')=>`<button class="og-s" role="switch" data-a="${a}" aria-checked="${!!ist}"><span>${n}${info?`<small>${info}</small>`:''}</span><i aria-hidden="true"></i></button>`,
  wahl=(n,a,W,ist)=>`<div class="og-w" role="group" aria-label="${n}"><span>${n}</span><div class="og-k">${W.map(([v,t,d])=>`<button data-a="${a}" data-v="${v}" class="${v===ist?'on':''}" aria-pressed="${v===ist}"${d?` title="${esc(d)}"`:''}>${t}</button>`).join('')}</div></div>`,
  weg=(a,n,info='')=>`<button class="og-g" data-a="${a}"><span>${n}${info?`<small>${info}</small>`:''}</span></button>`,
  teil=(n,stand,h)=>`<details class="og" data-og="${n}" ${(U.og||(U.og={}))[n]?'open':''}><summary><h3>${n}</h3><span class="og-st">${stand}</span></summary><div class="og-i">${h}</div></details>`,
  por=Object.entries(PORTRAITS).filter(([k])=>k==='fig'||imgUrl('por_'+k)).map(([k,n])=>[k,k==='fig'?'Figur':n]),mode=dmMode(),lied=trackFor(),FS=[['s','klein'],['m','normal'],['l','groß'],['xl','sehr groß']],VO=[[.3,'leise'],[.7,'mittel'],[1,'laut']],PZ=Object.entries(PZDIFF),test=String(H().name||'').trim()===DEV_NAME;
 return `<div class="og-menu"><button class="og-g og-kopf" data-a="book"><b>Chronik</b><span class="og-st">als Buch lesen</span></button>`+
  teil('Ansicht','Feines Kleid',wahl('Aussehen','kleidWahl',[['fein','Feines Kleid'],['alt','Altes Kleid']],'fein')+sch('ambBg','Lebendiger Hintergrund',E.ambBg!==false)+sch('spellFx','Kampfeffekte',E.spellFx!==false)+(fuehlKann()?sch('fuehlWahl','Vibration',fuehlAn()):'')+(por.length>1?wahl('Porträt','porSel',por,E.por||'fig'):''))+
  teil('Lesen','Schrift '+von(FS,E.fs||'m'),wahl('Schriftgröße','fsz',FS,E.fs||'m')+sch('lh','Weiter Zeilenabstand',E.lh)+sch('serif','Buchschrift',!E.sans)+(U.tts?sch('autoread','Neue Szenen vorlesen',E.autoread)+wahl('Stimme','voice',[['buttery','warm'],['airy','luftig'],['glassy','klar'],['rounded','rund']],E.voice||'buttery'):''))+
  teil('Klang',sndOn()?von(VO,E.vol??.7)+(E.amb===false?', ohne Musik':''):'aus',sch('snd','Geräusche',sndOn())+sch('amb','Musik',E.amb!==false,lied?'♪ '+trkTitle(lied):'')+wahl('Lautstärke','vol',VO,E.vol??.7))+
  teil('Erzähler',esc(dmxLabel()),weg('dmxOpen','KI-Zugang',esc(dmxLabel()))+wahl('Erzählweise','dmModel',Object.entries(DMM).map(([k,[n,d]])=>[k,n,d]),mode)+`<p class="small mute og-t">${mode==='auto'?'Alltag läuft schnell, große Szenen erzählt das starke Modell.':esc(DMM[mode][1])+'.'}</p>`+sch('toggleMature','Reifer Modus (18+)',S.mature)+(S.mature?weg('fskOpen','Erzähler ab 18'):''))+
  teil('Rätsel',von(PZ,pzDiffMode()),wahl('Schwierigkeit','pzDiff',PZ,pzDiffMode())+sch('pzTextPref','Antwort immer als Text',E.pzText))+
  teil('Spielstand',DB?'im Claude-Konto':'nur in diesem Browser',weg('menu','Hauptmenü','Speicherplätze')+weg('editId','Name und Geschlecht')+weg('export','Exportieren','Regelmäßig sichern')+weg('import','Importieren')+weg('reset','Diesen Platz neu beginnen'))+
  teil('Hilfe','Stand '+esc(String(window.VC_BUILD||'').slice(0,8)),weg('tour','Einführung')+weg('updSuche','Nach Update suchen')+weg('updZwang','Neu laden erzwingen')+`<p class="small mute og-t">Icons: <a href="https://game-icons.net">game-icons.net</a> von Lorc, Delapouite und weiteren Autoren, Lizenz <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</p>`)+
  (test?teil('DM-Protokoll',(S.dmGuard||[]).length+' abgefangen',(S.dmGuard||[]).slice().reverse().map(g=>`<p class="small og-t"><span class="mute">Tag ${g.d} · ${esc(g.k)}</span> – ${esc(g.msg)}</p>`).join('')||'<p class="small mute og-t">Noch nichts abgefangen.</p>'):'')+'</div>'}
addEventListener('toggle',e=>{const n=e.target?.dataset?.og;if(n&&U.og)U.og[n]=e.target.open?1:0},true);
/* Ein Trennpunkt, der am Zeilenanfang landet, trennt nichts mehr. */
function kleidPunkte(b){if(!b)return;const L=[...b.querySelectorAll('.small.mute')].filter(e=>e.firstChild?.nodeType===3&&/^\s*·\s/.test(e.firstChild.data)&&e.previousSibling);
 for(const e of L){const r=document.createRange();r.selectNodeContents(e);const q=r.getClientRects()[0];r.setStartBefore(e.parentNode.firstChild);r.setEndBefore(e);const v=[...r.getClientRects()].filter(q=>q.width>1).pop();if(q&&v&&q.top>=v.bottom-3){e.firstChild.data=e.firstChild.data.replace(/^\s*·\s+/,'');e.classList.add('vc-zeile')}}}
if(kleidFein())kleidLade();
