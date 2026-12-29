/* Fusionszauber: was ein Fusionskern in jeder Form zusätzlich tut (Entscheidung 128).
   Der Kern hinterlässt sein eigenes Bodenfeld, die Form bestimmt, wo es liegt.
   Der Drache fliegt je Kern ein festes Muster; der Hauptschaden bleibt im Mittelpunkt
   und verteilt sich gleichmäßig auf die Sturzflüge. Die Felder treffen nur Gegner.
   muster: x, kreuz, ring, linie, zacken, feld, stern · r: Runden · d: Würfel je Runde */
const FUSF={
 feuersturm:{n:'Brandspur',d:[1,6],cond:'burning',r:2,muster:'x'},
 heiligfeuer:{n:'Weihefeuer',d:[1,6],cond:'burning',r:2,muster:'kreuz',heil:[1,4]},
 lavastrom:{n:'Lava',d:[1,6],cond:'slowed',r:3,muster:'ring'},
 gewitter:{n:'Blitzfeld',d:[1,8],r:2,muster:'zacken'},
 giftnebel:{n:'Giftschwaden',d:[1,4],cond:'poisoned',r:3,muster:'feld'},
 seelenfrost:{n:'Seelenreif',d:[1,4],cond:'slowed',r:2,muster:'linie'},
 dampfstoss:{n:'Dampfschwaden',d:[1,4],cond:'blinded',r:2,muster:'linie',stoss:1},
 leerenblitz:{n:'Leerenriss',d:[1,8],r:2,muster:'x',sog:1},
 blutdornen:{n:'Blutranken',d:[1,4],cond:'bleeding',r:2,muster:'ring',trank:2},
 sternenfall:{n:'Sternsplitter',d:[1,6],r:2,muster:'stern'},
 kochendes_blut:{n:'Brodelndes Blut',d:[1,6],r:2,muster:'kreuz'}};
const FUSM={x:['zwei Sturzflüge im X',2],kreuz:['zwei Sturzflüge im Kreuz',2],ring:['ein Rundflug, dann der Sturz in die Mitte',1],linie:['ein Tiefflug durch die dichteste Reihe',1],zacken:['zwei Zickzackflüge',2],feld:['ein Tiefflug über neun Felder',1],stern:['drei Sturzflüge im Stern',3]};
const fusOf=sp=>sp&&!sp.rc11PrismEl&&Object.hasOwn(FUSF,sp.core)?FUSF[sp.core]:null;
const fusOn=(e,cells)=>eCells(e).some(([a,b])=>cells.some(([x,y])=>a===x&&b===y));
// Feldweg vom Start (ohne ihn) bis zum Ziel; weiter: Felder über das Ziel hinaus
function fusWeg(from,to,weiter=0){const n=cheb(from[0],from[1],to[0],to[1]),o=[];if(!n)return[[...to]];for(let i=1;i<=n+weiter;i++){const x=Math.round(from[0]+(to[0]-from[0])*i/n),y=Math.round(from[1]+(to[1]-from[1])*i/n);if(!inG(x,y))break;o.push([x,y])}return o}
function fusKegel(from,to){const g=Math.atan2(to[1]-from[1],to[0]-from[0]),n=Math.min(4,cheb(from[0],from[1],to[0],to[1])),o=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const l=cheb(x,y,from[0],from[1]);if(!l||l>n)continue;let w=Math.abs(Math.atan2(y-from[1],x-from[0])-g);if(w>Math.PI)w=2*Math.PI-w;if(w<=.5)o.push([x,y,l+w])}return o.sort((a,b)=>a[2]-b[2]).slice(0,8).map(([x,y])=>[x,y])}
// Flugbahnen des Drachen um den Mittelpunkt; jede Bahn enthält ihn
function fusBahnen(muster,[x,y]){const L=(dx,dy,r)=>{const o=[];for(let i=-r;i<=r;i++)o.push([dx*i,dy*i]);return o};let P;
 if(muster==='x')P=[L(1,0,2),L(0,1,2)];else if(muster==='kreuz')P=[L(1,1,2),L(-1,1,2)];/* so, wie man es auf dem schräg gezeichneten Feld sieht */
 else if(muster==='stern')P=[L(1,0,1),L(0,1,1),L(-1,1,2)];
 else if(muster==='zacken'){const z=[[-2,-1],[-1,-1],[-1,0],[0,0],[1,0],[1,1],[2,1]];P=[z,z.map(([a,b])=>[-a,b])]}
 else if(muster==='ring')P=[[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[0,0]]];
 else if(muster==='feld')P=[[[-1,-1],[0,-1],[1,-1],[1,0],[0,0],[-1,0],[-1,1],[0,1],[1,1]]];
 else{const al=alive(),n=([a,b])=>al.filter(e=>fusOn(e,L(a,b,3).map(([p,q])=>[x+p,y+q]))).length;P=[L(...[[1,0],[0,1],[1,1],[1,-1]].sort((a,b)=>n(b)-n(a))[0],3)]}
 return P.map(p=>p.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>inG(a,b)))}
// Bodenfelder legen und brennbare oder leitende Gegenstände darauf mitreißen; das eigene Feld bleibt frei
function fusFeld(core,cells,el,rounds){const c=C(),f=FUSF[core],[hx,hy]=c.g.h,o=[];for(const [x,y] of cells){if(x===hx&&y===hy||gTer(x,y)==='deckung'||o.some(q=>q.x===x&&q.y===y))continue;o.push({x,y})}if(!o.length)return 0;
 c.fusF=(c.fusF||[]).filter(z=>!o.some(q=>q.x===z.x&&q.y===z.y)||z.core===core&&z.left>(rounds||f.r));for(const q of o)if(!c.fusF.some(z=>z.x===q.x&&z.y===q.y))c.fusF.push({...q,core,el,left:rounds||f.r});
 gCombat2Reaction(el,o);return o.length}
function fusRuck(e,to){if(e.hp<=0||e.tier==='boss'||e.scStasis||e.x==null)return;const x=e.x+Math.sign(to[0]-e.x),y=e.y+Math.sign(to[1]-e.y);if((x===e.x&&y===e.y)||!gFreeFor(e,x,y))return;const from=[e.x,e.y];e.x=x;e.y=y;if(typeof spellcraftWardMove==='function')spellcraftWardMove(C(),'hostile',from,[x,y],e.sz||1,e)}
const fusSagt=(f,n)=>f.n+' auf '+(n===1?'einem Feld':n+' Feldern');
// Einmalige Formen, direkt nach dem Treffer des Kerns. Gibt den Feldweg für die Darstellung zurück.
function fusForm(sp,co,t0,o){const f=fusOf(sp),c=C();if(!f||!c?.g||t0.x==null)return null;const h=c.g.h,z=[t0.x,t0.y];let cells;
 if(sp.form==='strahl'){cells=fusWeg(h,z,1);const hit=alive().filter(e=>!o.reached.has(e)&&fusOn(e,cells)&&!gCombat2Line(c.g.h,e,'spell')?.blocked);for(const e of hit)hitEnemy(e,o.roll()*o.pw*.5,co.el,{...o.opt,src:sp.name+' (Schneise)'});if(f.stoss)for(const e of [t0,...hit])if(e.hp>0&&e.tier!=='boss')gPush(e,1,sp.name)}
 else if(sp.form==='kegel')cells=fusKegel(h,z);
 else if(sp.form==='flaeche')cells=[z,[z[0]+1,z[1]],[z[0]-1,z[1]],[z[0],z[1]+1],[z[0],z[1]-1]].filter(([x,y])=>inG(x,y));
 else if(sp.form==='geschoss'||sp.form==='beruehrung')cells=eCells(t0);
 else return null;
 const n=fusFeld(sp.core,cells,co.el,sp.form==='kegel'?1:0);if(n)clog(`${sp.name} hinterlässt am Boden: ${fusSagt(f,n)}.`);
 if(f.sog&&sp.form!=='geschoss')for(const e of alive())if(e!==t0&&fusOn(e,cells))fusRuck(e,z);
 return sp.form==='geschoss'?fusWeg(h,z):cells}
// Schlange und Wirbel ziehen ihre Spur hinter sich her
function fusSpur(pz,e){const f=fusOf(pz.sp),c=C();if(!f||!c?.g||!e||e.x==null)return;const z=[e.x,e.y],w=pz.mode==='hunt'?fusWeg(pz.at||c.g.h,z).slice(-3):[z];if(pz.mode==='hunt')pz.at=z;fusFeld(pz.sp.core,w,CORES[pz.sp.core].el,1);pz.weg=w}
/* Drache: je Bahn ein Sturzflug. Der Mittelpunkt trägt den vollen Schaden, geteilt durch die Zahl der
   Sturzflüge; wer sonst auf einer Bahn steht, nimmt einmal 55 %. Steht dort niemand, trifft der Odem
   wie bisher einen zweiten Gegner. */
function fusDrache(pz){spellcraftDeferredPreflight(pz);spellcraftAdvancePreflight();pz.left--;const c=C(),f=fusOf(pz.sp),co=CORES[pz.sp.core],st=spellStats(pz.sp),m=M(),t=target()||alive()[0];if(!t)return;
 const roll=()=>dice(st.d,st.s)+m.spellDmg,opt={cond:co.cond,src:pz.sp.name+' (Drache)',tr:pz.sp.traits||[],bind:(pz.sp.runes||[]).includes('bindung')},z=[t.x,t.y],B=fusBahnen(f.muster,z),N=B.length,main=roll()*pz.pw/N,seen=new Set([t]);
 B.forEach((path,i)=>{const v=fxOpen('x:sturz',{el:co.el,core:pz.sp.core,path,mitte:z,flug:i});try{
  const n=fusFeld(pz.sp.core,path,co.el),side=alive().filter(e=>!seen.has(e)&&fusOn(e,path));
  if(t.hp>0)hitEnemy(t,main,co.el,{...opt,src:pz.sp.name+(N>1?` (${i+1}. Sturzflug)`:' (Sturzflug)')});
  for(const e of side){seen.add(e);hitEnemy(e,roll()*pz.pw*.55,co.el,{...opt,src:pz.sp.name+' (Flugbahn)'})}
  if(i===N-1&&seen.size===1){const o=alive().find(e=>e!==t);if(o)hitEnemy(o,roll()*pz.pw*.55,co.el,{...opt,src:pz.sp.name+' (Odem)'})}
  clog(`${N>1?`${i+1}. Sturzflug`:'Sturzflug'}, unter dem Drachen bleibt zurück: ${fusSagt(f,n)}.`);
  for(const e of side){if(f.sog)fusRuck(e,z);if(f.stoss&&e.hp>0&&e.tier!=='boss')gPush(e,1,pz.sp.name)}
 }finally{fxClose(v);if(v)v.miss=0}})}
// Einmal je Gegnerphase, bevor die Gegner handeln
function fusTick(){const c=C();if(!c?.fusF?.length)return;const lv=Math.floor(H().level/4),old=U.e2in;U.e2in=1;try{
  for(const e of alive()){const z=c.fusF.find(z=>eCells(e).some(([x,y])=>x===z.x&&y===z.y));if(!z||!FUSF[z.core])continue;const f=FUSF[z.core];hitEnemy(e,dice(...f.d)+lv,z.el,{src:f.n,cond:f.cond});if(f.trank)healHero(f.trank)}
  const [hx,hy]=c.g.h,w=c.fusF.find(z=>FUSF[z.core]?.heil&&cheb(z.x,z.y,hx,hy)<=1);if(w&&H().hp>0&&H().hp<maxHp()){const n=w.el==='licht'?heiligHeilung(dice(...FUSF[w.core].heil)):dice(...FUSF[w.core].heil);healHero(n);clog(`${FUSF[w.core].n}: Die Wärme heilt dich um ${n} LP.`)}
 }finally{U.e2in=old}
 c.fusF=c.fusF.map(z=>({...z,left:z.left-1})).filter(z=>z.left>0)}
/* ---------- Anzeige ---------- */
function fusText(core,form){const f=FUSF[core];if(!f)return'';const w=`${f.d[0]}W${f.d[1]}`,k=f.cond?' und '+COND[f.cond]:'';
 const wo={geschoss:'am Ziel',beruehrung:'am Ziel',falle:'am Opfer der Falle',strahl:'auf der ganzen Bahn; wer dort steht, nimmt halben Schaden',kegel:'im Kegel (1 Runde)',flaeche:'auf dem Ziel und den vier Feldern daneben',wirbel:'unter dem Ziel (1 Runde)',schlange:'auf ihrer Spur (1 Runde)',drache:'auf der Flugbahn: '+FUSM[f.muster][0]+', voller Schaden in der Mitte'}[form];if(!wo)return'';
 const x=[f.heil&&'heilt dich in der Nähe',f.trank&&`heilt dich um ${f.trank} je Opfer`,f.sog&&form!=='geschoss'&&'zieht Gegner zur Mitte',f.stoss&&['strahl','drache'].includes(form)&&'stößt Gegner ein Feld zurück'].filter(Boolean).join(', ');
 return`${f.n} ${wo}. ${w}${k} je Runde${x?', '+x:''}.`}
const FUSG={flamme:'M0 6C-9 3-9-8-3-15C-3-9 0-10 0-21C7-13 10-6 7 1C6 5 3 6 0 6Z',splitter:'M-5 5L-2-15L3-20L6 4Z',dorn:'M-7 6C-5-4-2-12 5-19C4-10 5-2 7 6Z',stern:'M0-13L3-4L12-1L3 2L0 11L-3 2L-12-1L-3-4Z',blitz:'M2-19L-7-3L-1-4L-4 9L8-8L1-7Z',riss:'M-15 1L-5-5L1-1L9-7L16-2L7 1L2 6L-6 2Z'};
const FUSV={feuersturm:['flamme','#ff8a2a','#ffd873','#7a1c06'],heiligfeuer:['flamme','#ffd66a','#fff6cf','#8a5a12'],lavastrom:['riss','#ff6a1e','#ffd26a','#3a0f08'],gewitter:['blitz','#ffd94a','#fff9d8','#4a3c0c'],giftnebel:['nebel','#86b83e','#c6e27a','#23380f'],seelenfrost:['splitter','#8fd4f0','#eafaff','#1f4a66'],dampfstoss:['nebel','#c7d6df','#f4f9fb','#4a5d6a'],leerenblitz:['riss','#3fd0a0','#d6fff0','#04201a'],blutdornen:['dorn','#c22440','#ff9a9a','#3b0711'],sternenfall:['stern','#9fb0ff','#f4f0ff','#25245c']};
function fusBild(core){const [g,a,b,d]=FUSV[core]||FUSV.feuersturm,P=[[30,34,.8],[68,31,.75],[50,46,1.05]];const s=g==='nebel'?P.concat([[42,25,.8],[60,42,.9]]).map(([x,y,k],i)=>`<ellipse class="fz z${i%3}" cx="${x}" cy="${y-5}" rx="${17*k}" ry="${9*k}" fill="${i%2?b:a}" opacity=".42"/>`).join(''):P.map(([x,y,k],i)=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="fz z${i}"><path d="${FUSG[g]}" fill="${a}" stroke="${d}" stroke-width="1.6"/><path d="${FUSG[g]}" fill="${b}" transform="translate(0 2) scale(.48)"/></g></g>`).join('');
 return`<svg viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden="true">${core==='seelenfrost'?s+'</svg>':`<path d="M50 3L97 28L50 53L3 28Z" fill="${d}" opacity=".5"/><path d="M50 3L97 28L50 53L3 28Z" fill="${a}" opacity=".26"/><path d="M50 6L91 28L50 50L9 28Z" fill="none" stroke="${a}" stroke-width="1.6" opacity=".8"/>${s}</svg>`}`}
const fusLayer=L=>(L||[]).filter(z=>FUSF[z.core]&&!BODEN_FUS[z.core]).map(z=>`<span class="fusf${z.left<2?' aus':''}" style="${gPos(z.x,z.y)}">${fusBild(z.core)}</span>`).join('');
const fusDetail=(L,x,y)=>{const z=(L||[]).find(z=>z.x===x&&z.y===y);return z&&FUSF[z.core]?[`${FUSF[z.core].n} · ${z.left} ${z.left===1?'Runde':'Runden'}`]:[]};
