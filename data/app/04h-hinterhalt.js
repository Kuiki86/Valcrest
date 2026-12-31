/* ============ Blickrichtung und Schleichphase (Entscheidung 156) ============
 * Jeder Kämpfer hat eine Blickrichtung: c.g.hf (Held) und e.f (Gegner), je [dx,dy] im Raster. Ein Pfeil am Boden zeigt sie.
 * Wer im Kampf den Helden sieht, dreht sich mit ihm mit. Im Rücken steht man bei Gegnern, die nichts gemerkt haben, nicht
 * handeln oder nichts sehen können oder gerade mit einem Verbündeten beschäftigt sind.
 * Schleichphase: c.schleich={art,bonus,tat}. Solange sie läuft, sind die Gegner ahnungslos und der Held läuft beliebig weit. */
const blickNorm=(dx,dy)=>[Math.abs(dx)>=Math.abs(dy)/2&&dx?Math.sign(dx):0,Math.abs(dy)>=Math.abs(dx)/2&&dy?Math.sign(dy):0];
const blickMitte=e=>[e.x+((e.sz||1)-1)/2,e.y+((e.sz||1)-1)/2];
const blickOk=f=>Array.isArray(f)&&f.length===2&&(f[0]||f[1]);
const blickZu=(von,zu)=>{const f=blickNorm(zu[0]-von[0],zu[1]-von[1]);return blickOk(f)?f:null};
const blickBlind=e=>!!(e.cond?.stunned||e.cond?.frozen||e.cond?.blinded||e.scStasis);
// die drei Felder im Rücken: genau dahinter und die beiden schräg dahinter
function blickRuecken(e,x,y){if(!e||e.x==null||!blickOk(e.f))return false;const m=blickMitte(e),dx=x-m[0],dy=y-m[1],n=Math.hypot(dx,dy)*Math.hypot(e.f[0],e.f[1]);return n>0&&(dx*e.f[0]+dy*e.f[1])/n<=-.7}
const imRuecken=t=>{const c=C();return!!(c?.g&&t&&blickRuecken(t,c.g.h[0],c.g.h[1]))};
// alle, die den Helden sehen und nicht gebunden sind, wenden sich ihm zu
function blickFolge(c=C()){if(!c?.g||c.schleich)return;for(const e of c.en){if(e.hp<=0||e.x==null||e.bossDing)continue;if(blickOk(e.f)&&(blickBlind(e)||c.scVeil||e.fBund===c.round||bossNeu(e)?.starr))continue;e.f=blickZu(blickMitte(e),c.g.h)||e.f||[0,1]}}
function blickHeld(c,zu){if(!c?.g)return;const f=blickZu(c.g.h,zu);if(f)c.g.hf=f}
// der Held schaut, wohin er gelaufen ist oder wohin der Spieler ihn dreht; nur zum Schlag nach hinten muss er sich umwenden
const heldHinten=(c,e)=>blickRuecken({x:c.g.h[0],y:c.g.h[1],f:c.g.hf},...blickMitte(e));
function blickZiel(c=C()){const t=c?.g&&c.en.some(e=>e.hp>0)?target():null;if(t&&t.x!=null&&(!blickOk(c.g.hf)||heldHinten(c,t)))blickHeld(c,blickMitte(t))}
// ein Nahkämpfer im Rücken des Helden trifft leichter (+2, wie beim Flankieren und nicht zusätzlich dazu)
const blickOffen=e=>{const c=C();return!!(c?.g&&!e.ranged&&dHero(e)<=1&&heldHinten(c,e))};
// ein Gegner greift einen Verbündeten an und kehrt dem Helden womöglich den Rücken
function blickBinde(c,e,a){if(!c?.g||!e||e.x==null||a?.x==null)return;const f=blickZu(blickMitte(e),[a.x,a.y]);if(f){e.f=f;e.fBund=c.round+1}}
function blickEnsure(c){if(!c?.g)return;if(!blickOk(c.g.hf))c.g.hf=[0,-1];for(const e of c.en)if(e.x!=null&&!blickOk(e.f))e.f=c.schleich?SCHLEICH_BLICK[rnd(SCHLEICH_BLICK.length)]:blickZu(blickMitte(e),c.g.h)||[0,1]}
// für die Anzeige; Begleiter und Beschworene schauen zum nächsten Gegner
function blickStand(c){if(!c?.g)return null;blickEnsure(c);const nah=(x,y)=>{const t=c.en.filter(e=>e.hp>0&&e.x!=null).sort((a,b)=>gDistP(x,y,a)-gDistP(x,y,b))[0];return t&&blickZu([x,y],blickMitte(t))||[0,-1]};
 return{h:[...c.g.hf],e:Object.fromEntries(c.en.filter(e=>e.hp>0&&e.x!=null).map(e=>[e.id,[...e.f]])),cp:c.g.cp?nah(...c.g.cp):null,al:Object.fromEntries(allyFigures(c).filter(a=>a.x!=null).map(a=>[a.id,nah(a.x,a.y)]))}}
const BLICK_WORT={'0,-1':'nach hinten rechts','0,1':'nach vorn links','1,0':'nach vorn rechts','-1,0':'nach hinten links','1,1':'nach vorn','-1,-1':'nach hinten','1,-1':'nach rechts','-1,1':'nach links'};
// der Pfeil liegt in der Rasterebene: Drehung im Feld, danach dieselbe Schrägsicht wie die Kacheln
function blickPfeil(id,art,x,y,f,sz=1,ahnungslos=false){const w=Math.atan2(f[1],f[0])*180/Math.PI,ab=f[0]<0&&f[1]<0?92:f[0]&&f[1]?30:f[0]+f[1]<0?46:32;return`<span class="bk bk-${art}${sz>1?' big':''}${ahnungslos?' ahnungslos':''}${ab>50?' oben':''}" data-bk="${esc(String(id))}" data-sz="${sz}" aria-hidden="true" style="${gPos(x,y,sz)}"><svg viewBox="-50 -50 100 100" preserveAspectRatio="none"><g transform="matrix(.5 .5 -.5 .5 0 0)"><g class="bk-d" style="transform:rotate(${w.toFixed(1)}deg)"><path transform="translate(${ab} 0)" d="M16 -23 L50 0 L16 23 L25 0 Z"/></g></g></svg></span>`}
function blickLayer(c,pos){const b=pos.blick||blickStand(c);if(!b)return'';let o=blickPfeil('hero','held',pos.h[0],pos.h[1],b.h);if(pos.cp&&b.cp)o+=blickPfeil('cp','freund',pos.cp[0],pos.cp[1],b.cp);
 for(const a of pos.al??allyFigures(c))if(a.x!=null&&b.al?.[a.id])o+=blickPfeil('al:'+a.id,'freund',a.x,a.y,b.al[a.id]);
 for(const e of c.en){const p=pos.e?.[e.id],f=b.e[e.id]||(e.hp>0?e.f:null);if(p&&p[0]!=null&&blickOk(f))o+=blickPfeil(e.id,'feind',p[0],p[1],f,e.sz||1,!!c.schleich)}return o}
// während der Wiedergabe: Pfeile wandern und drehen sich mit den Figuren
function blickStep(ps){const h=$('.gb-in .bkfl');if(h&&ps?.blick)h.innerHTML=blickLayer(C(),ps)}

/* ---- Schleichphase ---- */
const SCHLEICH_BLICK=[[0,-1],[0,-1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,1]];
// Unsichtbar durch den Schleierzauber, oder getarnt, weil die letzte Probe eine gelungene Heimlichkeitsprobe war
function schleichEintritt(){const v=typeof spellcraftStoryVeil==='function'?spellcraftStoryVeil():null;if(v)return{art:'unsichtbar',bonus:5+(Number(v.rank)||1)};
 // nur die Probe der letzten Handlung zählt, keine alte aus einer früheren Szene
 let r=null,ich=0;for(const x of S.log.slice(-12).reverse()){if(x.who==='you'&&++ich>1)break;if(x.who==='roll'){r=x;break}}
 return r&&r.ok&&/Heimlichkeit/.test(r.text||'')?{art:'getarnt',bonus:3}:null}
const SCHLEICH_NAME={unsichtbar:'unsichtbar',getarnt:'getarnt'};
const schleichSG=c=>10+permSk('Heimlichkeit')+c.schleich.bonus+(c.lighting?.dark===true?2:0);
const schleichSinne=e=>Math.floor((e.L||1)/2)+({elite:2,boss:4}[e.tier]||0);
// Wahrnehmungswurf eines Gegners: im Rücken, blind oder (bei Unsichtbaren) taub würfelt er mit Nachteil
function schleichMerkt(c,e){if(e.cond?.stunned||e.cond?.frozen||e.scStasis)return false;const hinten=imRuecken(e),nachteil=hinten||e.cond?.blinded||c.schleich.art==='unsichtbar'&&e.hearing===false,a=1+rnd(20),b=1+rnd(20),n=nachteil?Math.min(a,b):a,m=schleichSinne(e),sg=schleichSG(c),ok=n===20||n!==1&&n+m>=sg;
 clog(`${e.name} ${ok?'bemerkt dich':'bemerkt nichts'}: Wahrnehmung W20 ${n} ${sg0(m)} = ${n+m} gegen deine Heimlichkeit ${sg}${hinten?' (du bist im Rücken: Nachteil)':nachteil?' (Nachteil)':''}.`);return ok}
const sg0=n=>(n<0?'−':'+')+Math.abs(n);
// Wege ohne Bewegungsgrenze; Felder neben Gegnern nur, wenn es keinen anderen Weg gibt
function schleichWege(fx,fy,paths){const c=C(),best={[gk(fx,fy)]:0},q=[[fx,fy]],nah=(x,y)=>c.en.reduce((s,e)=>{if(e.hp<=0||e.x==null||gDistP(x,y,e)>1)return s;return s+(blickRuecken(e,x,y)?100:300)},0),flug=typeof spellcraftFormFlying==='function'&&spellcraftFormFlying();if(paths)paths[gk(fx,fy)]=[];
 while(q.length){q.sort((a,b)=>best[gk(...a)]-best[gk(...b)]);const[x,y]=q.shift();for(const[a,b]of gNb(x,y)){if(!gFree(a,b,'hero')||c.npcTraps?.some(t=>t.state==='armed'&&t.x===a&&t.y===b&&c.npcTrapRevealed?.includes(t.uid)))continue;const st=flug?{cost:1}:gStepCost([x,y],[a,b]);if(!st)continue;const k=best[gk(x,y)]+st.cost+nah(a,b),z=gk(a,b);if(best[z]!=null&&best[z]<=k)continue;best[z]=k;if(paths)paths[z]=[...paths[gk(x,y)],[a,b]];q.push([a,b])}}
 delete best[gk(fx,fy)];return best}
function schleichGeh(x,y){const c=C(),paths={};schleichWege(...c.g.h,paths);const weg=paths[gk(x,y)];if(!weg?.length)return false;
 for(const zu of weg){if(typeof npcGearTrapBeforeStep==='function'&&npcGearTrapBeforeStep(c,'held',zu))return true;const von=c.g.h;c.g.h=[...zu];blickHeld(c,[2*zu[0]-von[0],2*zu[1]-von[1]]);if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',von,c.g.h,1,'hero');
  if(typeof npcGearTrapOnHeroPath==='function')npcGearTrapOnHeroPath(c,[zu]);if(H().hp<=0||c.scRooted>0||c.npcTrapProne)return true;for(const e of alive().filter(e=>gDistP(...c.g.h,e)<=1))if(schleichMerkt(c,e)){schleichBegleiter(c);schleichEnde(c,'bemerkt',e);return true}}
 schleichBegleiter(c);clog(alive().some(e=>dHero(e)<=1)?'Du bist unbemerkt herangeschlichen.':'Du schleichst weiter. Niemand hat dich bemerkt.');return true}
function schleichBegleiter(c){if(!c.g.cp||cheb(...c.g.h,...c.g.cp)<=1)return;const n=gNb(...c.g.h).filter(([a,b])=>gFree(a,b,'cp')).sort((p,q)=>cheb(...p,...c.g.cp)-cheb(...q,...c.g.cp))[0];if(n)c.g.cp=n}
/* Der richtige Kampf beginnt. Angriff: Der Schlag ist schon gefallen, jetzt sind die Gegner am Zug.
   Bemerkt: Initiative wie immer; der Held hat seine Bewegung für diesen Zug verbraucht. */
function schleichEnde(c,grund,e=null){if(!c.schleich)return;delete c.schleich;c.target=c.target||e?.id||null;blickFolge(c);if(grund==='angriff'){if(alive().length)clog('Der Angriff verrät dich. Der Kampf beginnt!');return}
 c.moved=1;const i=c.rc11Initiative;clog(`${e?e.name+' schlägt Alarm. ':''}Kampfbeginn! Initiative ${i.own} gegen ${i.enemy}.`);if(e)blickHeld(c,blickMitte(e));
 if(i.own<i.enemy){clog('Die Gegner sind schneller.');enemyTurn();if(S.combat&&H().hp>0&&alive().length)heroTurnStart()}}
// eine Runde vergeht, ohne dass jemand etwas ahnt: Gegner sehen sich um
function schleichRunde(c){for(const e of alive()){if(blickBlind(e))continue;if(rnd(100)<45){const i=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]],n=i.findIndex(f=>f[0]===e.f?.[0]&&f[1]===e.f?.[1]);e.f=[...i[(Math.max(0,n)+(rnd(2)===1?1:7)+(rnd(2)===1?1:0))%8]];clog(`${e.name} sieht sich um.`)}}
 for(const e of alive().filter(e=>dHero(e)<=1))if(schleichMerkt(c,e)){schleichEnde(c,'bemerkt',e);return}}
function schleichWarte(){freeAct(()=>{const c=C();if(!c.schleich)return false;clog('Du verharrst und beobachtest.');c.schleich.runden=(c.schleich.runden||0)+1;schleichRunde(c);if(c.schleich)heroTurnStart();return true})}
function schleichWeg(){const c=C();if(!c?.schleich||U.busy||U.play)return;if(alive().some(e=>dHero(e)<=1)){toast('Entferne dich erst von den Gegnern.');return}
 gCombat2Remember(c);S.combat=null;S.log.push({who:'sys',text:'Du ziehst dich unbemerkt zurück. Es kommt zu keinem Kampf.'});save();dm({kind:'fled',combatFinale:gCombat2Finale(c),text:'Vom Spiel bestätigt: Der Held hat sich unbemerkt zurückgezogen. Niemand hat ihn gesehen, es gab keinen Kampf.'})}
function schleichLeiste(c){const s=c.schleich;if(!s)return'';return`<div class="sl-box" role="status"><p><b>Unentdeckt (${SCHLEICH_NAME[s.art]}).</b> Lauf, so weit du willst. Neben dir würfeln Gegner auf Wahrnehmung, im Rücken mit Nachteil. Dein Angriff beginnt den Kampf.</p><div class="row"><button class="ghost" data-a="slWarte">Abwarten</button><button class="ghost" data-a="slWeg">Davonschleichen</button></div></div>`}

/* ---- Richtungsrose: Feld gedrückt halten (oder Rechtsklick, Umschalt+Eingabe) und die Blickrichtung wählen ----
 * Wer kurz tippt, schaut in Laufrichtung. Auf dem eigenen Feld dreht sich der Held nur um. */
const ROSE_HALTEN=380,ROSE_RICHT=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
const ROSE={t:0,start:null,el:null,feld:null,wahl:-1,stumm:0};
function roseFeld(el){const c=S?.combat;if(!c?.g||U.busy||U.play||c.charging)return null;if(el?.closest?.('#btHero'))return[...c.g.h];const g=el?.closest?.('.gt.mv');return g?[+g.dataset.x,+g.dataset.y]:null}
function roseZu(){clearTimeout(ROSE.t);ROSE.t=0;ROSE.start=null;ROSE.el?.remove();ROSE.el=null;ROSE.feld=null;ROSE.wahl=-1}
function roseAuf(feld,x,y,taste=false){roseZu();const c=C();if(!c?.g)return;ROSE.feld=feld;const selbst=feld[0]===c.g.h[0]&&feld[1]===c.g.h[1],el=document.createElement('div'),r=92;el.className='rose';el.setAttribute('role','dialog');el.setAttribute('aria-label','Blickrichtung wählen');
 const X=clamp(x,r+6,innerWidth-r-6),Y=clamp(y,r+6,innerHeight-r-6);
 el.innerHTML=`<div class="rose-in" style="left:${X}px;top:${Y}px"><span class="rose-m">${selbst?'umdrehen':'hingehen<br>und schauen'}</span>${ROSE_RICHT.map((f,i)=>{const a=i*45-90;return`<button type="button" class="rose-b" data-rose="${i}" aria-label="Blick ${BLICK_WORT[f.join()]}" style="left:${(50+38*Math.cos(a*Math.PI/180)).toFixed(1)}%;top:${(50+38*Math.sin(a*Math.PI/180)).toFixed(1)}%"><svg viewBox="-20 -20 40 40" width="26" height="26" aria-hidden="true"><path transform="rotate(${a})" d="M-10 -12 L14 0 L-10 12 L-4 0 Z"/></svg></button>`}).join('')}</div>`;
 el._m=[X,Y];document.body.append(el);ROSE.el=el;try{navigator.vibrate?.(12)}catch(e){}if(taste)el.querySelector('.rose-b')?.focus()}
function roseZeige(x,y){const m=ROSE.el?._m;if(!m)return;const dx=x-m[0],dy=y-m[1],n=Math.hypot(dx,dy);ROSE.wahl=n<26?-1:((Math.round((Math.atan2(dy,dx)*180/Math.PI+90)/45)%8)+8)%8;ROSE.el.querySelectorAll('.rose-b').forEach((b,i)=>b.classList.toggle('an',i===ROSE.wahl))}
function roseWaehle(i){const f=ROSE_RICHT[i],z=ROSE.feld;roseZu();if(!f||!z||!S?.combat?.g)return;freeAct(()=>{const c=C(),still=!!c.schleich;if(z[0]!==c.g.h[0]||z[1]!==c.g.h[1]){const b=rc11MoveBudget();if(!b||gReach(...c.g.h,b,'hero')[gk(...z)]==null)return false;gHeroMove(...z);if(!S.combat||C()!==c||c.g.h[0]!==z[0]||c.g.h[1]!==z[1]||still&&!c.schleich)return true}c.g.hf=[...f];return true})}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('pointerdown',e=>{if(ROSE.el){if(!e.target.closest?.('.rose-b')){ROSE.stumm=Date.now()+400;roseZu();e.preventDefault()}return}if(e.button)return;const z=roseFeld(e.target);if(!z)return;const neu=ROSE.start={id:e.pointerId,x:e.clientX,y:e.clientY};/* Rechnet das Gerät gerade, wartet das Loslassen womöglich noch in der Schlange: erst ein Bild später gilt es als Halten. */ROSE.t=setTimeout(()=>requestAnimationFrame(()=>setTimeout(()=>{const s=ROSE.start;if(s===neu&&!ROSE.el){roseAuf(z,s.x,s.y);ROSE.start=s}},30)),ROSE_HALTEN)},true);
 document.addEventListener('pointermove',e=>{const s=ROSE.start;if(!s||e.pointerId!==s.id)return;if(ROSE.el)roseZeige(e.clientX,e.clientY);else if(Math.hypot(e.clientX-s.x,e.clientY-s.y)>10)roseZu()},true);
 document.addEventListener('pointerup',e=>{const s=ROSE.start;if(!s||e.pointerId!==s.id)return;if(!ROSE.el){roseZu();return}ROSE.start=null;ROSE.stumm=Date.now()+400;if(ROSE.wahl>=0)roseWaehle(ROSE.wahl)},true);
 document.addEventListener('pointercancel',()=>{if(!ROSE.el)roseZu();else ROSE.start=null},true);
 // das Loslassen nach dem Halten ist kein Tippen auf das Feld
 document.addEventListener('click',e=>{const b=e.target.closest?.('.rose-b');if(b&&Date.now()>=ROSE.stumm||b&&!e.detail){e.preventDefault();e.stopImmediatePropagation();roseWaehle(+b.dataset.rose);return}if(b||Date.now()<ROSE.stumm){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('contextmenu',e=>{const z=roseFeld(e.target);if(!z)return;e.preventDefault();if(!ROSE.el&&!ROSE.start)roseAuf(z,e.clientX,e.clientY)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ROSE.el){e.stopImmediatePropagation();roseZu();return}if(e.key==='Enter'&&e.shiftKey){const z=roseFeld(e.target);if(z){e.preventDefault();e.stopImmediatePropagation();const r=e.target.getBoundingClientRect();roseAuf(z,r.left+r.width/2,r.top+r.height/2,true)}}},true);
 document.addEventListener('touchmove',e=>{if(ROSE.el)e.preventDefault()},{passive:false,capture:true});
}
