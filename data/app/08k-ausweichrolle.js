/* ============ Ausweichrolle (Entscheidung 163) ============
 * Ein Talent, das nur ein Lehrer beibringt: Gegen Fernkampf und Magie rollt sich der Held auf ein freies Feld links oder rechts von der Schusslinie.
 * Regeln und Zahlen in data/rolle/rolle.mjs, Ansicht der Lektion in data/rolle/rolle-ansicht.mjs. Der Wurf kommt nach dem Trefferwurf
 * und vor dem Ausweichen (heldWeichtAus, Entscheidung 162). */
TALENTS.ausweichrolle={n:'Ausweichrolle',o:'lehrer',lehrer:true,sk:[],v:'Nicht dem Pfeil hinterher. Zur Seite, bevor er ankommt.',d:'Rollt sich im Kampf vor Fernkampf und Magie auf ein freies Feld zur Seite.'};
const ROLLE_CHANCE=Object.freeze([0,15,25,40]),ROLLE_LEKTIONEN=Object.freeze([0,1,2,3]),ROLLE_ROEM=['I','II','III'];
// nur die getragene Rüstung selbst zählt, nicht Schild, Schmuck, Geschick oder andere Boni
const rolleRK=()=>S.inv.items.filter(i=>i.placed&&i.dur!==0&&IT[i.def]?.k==='ruestung').reduce((a,i)=>Math.max(a,(IT[i.def].ac||0)+(i.bonus?.ac||0)),0);
const rolleRang=()=>Math.max(0,Math.min(3,talRank('ausweichrolle')));
function rolleChance(){const r=rolleRang();return r?Math.max(0,ROLLE_CHANCE[r]-2*rolleRK()):0}
/* Die beiden Felder quer zur Schusslinie. Frei heißt: betretbar, unbesetzt und nicht gerade am Brennen. */
function rolleSeiten(c,e){if(!c?.g?.h||e?.x==null)return[];const [hx,hy]=c.g.h,[ex,ey]=blickMitte(e);if(ex===hx&&ey===hy)return[];const a=Math.round(Math.atan2(ey-hy,ex-hx)/(Math.PI/4))*Math.PI/4;
 return[-1,1].map(s=>[hx+Math.round(Math.cos(a+s*Math.PI/2)*1.2),hy+Math.round(Math.sin(a+s*Math.PI/2)*1.2)])}
function rolleFelder(c,e){const H0=globalThis.ValcrestCombatHazards,a=c?.g?.combat2,marken=[...(c?.mk?.cells||[]),...(c?.en||[]).flatMap(q=>{const m=(q.krampus||q.sh)?.mark;return!m?[]:Array.isArray(m[0])?m:[m]})].map(([x,y])=>x+','+y);
 return rolleSeiten(c,e).filter(([x,y])=>gFree(x,y)&&!!gStepCost(c.g.h,[x,y])&&!(a&&H0?.exposure(a,[{x,y}]).some(z=>z.damage))&&!marken.includes(x+','+y))}
/* Wahr, wenn die Rolle gelungen ist: Der Angriff geht ins Leere, die Figur steht ein Feld weiter. */
function rolleWeicht(c,e,was){const p=rolleChance();if(!p||!e||H().hp<=0||H().hc?.stunned||H().hc?.frozen)return false;const f=rolleFelder(c,e);if(!f.length||Math.random()*100>=p)return false;
 const nah=([x,y])=>c.en.filter(q=>q.hp>0&&!q.ranged).reduce((n,q)=>Math.min(n,gDistP(x,y,q)),99),von=[...c.g.h],nach=f.length>1&&nah(f[1])>nah(f[0])?f[1]:f[0];
 c.g.h=[...nach];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',von,nach,1,'hero');if(typeof blickHeld==='function')blickHeld(c,blickMitte(e));
 cev({k:'rolle',seite:rolleSeite(von,nach)});rolleVorbereiten();gCombat2EnemyHighlight(c,e,'dodge',was?'power':'ranged',e.el,was||'Ausweichrolle');
 clog(was?`${was} von ${e.name}: Du rollst dich zur Seite, und der Angriff geht ins Leere.`:`Ausweichrolle! Du rollst dich vor ${e.name} zur Seite auf das nächste Feld.`);
 const m=M();e2('dodge',{e,melee:false,rolle:1});if(m.retal&&!c.retU){c.retU=1;c.retB=m.retal}return true}

/* ---- Im Kampf weicht die ganze Figur aus: Sie tritt für die Dauer der Bewegung aus ihrem Bildnis. Die Bilder entstehen einmal je Rüstung. ---- */
let rolleBilder={url:null,F:null};
function rolleVorbereiten(){if(U.sim||typeof document==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;const {bild,ersatz}=rolleFigur(),url=bild||ersatz;if(!url)return null;if(rolleBilder.url===url)return rolleBilder.lauf;
 const q=rolleBilder={url,F:null,m:null};q.lauf=(async()=>{const m=await import(new URL('data/rolle/figur.mjs',document.baseURI).href),b=await new Promise((ok,nein)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=nein;i.src=url});q.m=m;q.F=await m.male(b,{hoehe:Math.round(150*Math.min(2,devicePixelRatio||1)),was:['rolle','seite']});return q})().catch(()=>null);return q.lauf}
async function btWeicht(was,seite){const held=$('#btHero');if(!held)return;const ersatz=()=>{if(was==='rolle'){held.style.setProperty('--rolle',seite<0?'-360deg':'360deg');btShake(held,'rolle')}};
 const lauf=rolleVorbereiten();if(!lauf){ersatz();return}const q=rolleBilder.F?rolleBilder:await Promise.race([lauf,new Promise(r=>setTimeout(()=>r(null),350))]);if(!q?.F||!held.isConnected){ersatz();return}
 held.querySelector('.bt-figur')?.remove();const g=held.getBoundingClientRect().width||48,h=g*2.9,b=h*q.m.RAHMEN[0]/q.m.RAHMEN[1],k=Math.min(2,devicePixelRatio||1),cv=document.createElement('canvas');cv.className='bt-figur';cv.setAttribute('aria-hidden','true');cv.width=Math.round(b*k);cv.height=Math.round(h*k);cv.style.cssText=`width:${b}px;height:${h}px;left:${(g-b)/2}px;top:${g*1.02-h*q.m.FUSS}px`;held.append(cv);held.classList.add('weicht');
 const c=cv.getContext('2d');c.scale(k,k);const dauer=was==='rolle'?760:680;let t0=0;const zu=()=>{cv.remove();held.classList.remove('weicht')},bild=t=>{if(!cv.isConnected){held.classList.remove('weicht');return}t0||=t;const u=(t-t0)/dauer;if(u>=1){zu();return}c.clearRect(0,0,b,h);c.globalAlpha=Math.min(1,u*9,(1-u)*7);q.m.zeige(c,q.F,was,u,b/2,h*q.m.FUSS,h,{richtung:seite<0?-1:1});requestAnimationFrame(bild)};requestAnimationFrame(bild);setTimeout(zu,dauer+400)}
// der Schriftzug steht über dem Kopf der ganzen Figur, nicht auf ihr
function btPopUeber(text){const por=$('#btHero .bt-por');if(!por)return;btPop(por,text,'miss');const p=$('#btFx')?.lastElementChild;if(p)p.style.top=Math.max(26,parseFloat(p.style.top)-por.getBoundingClientRect().height*1.75)+'px'}
/* auf dem schrägen Feld entscheidet die Richtung auf dem Bildschirm, wohin sich die Figur neigt */
const rolleSeite=(von,nach)=>Math.sign((nach[0]-nach[1])-(von[0]-von[1]))||1;

/* ---- Lernen: nur beim Lehrer, eine Lektion am Tag, zwei Stunden, jede mit dem Ausweichspiel ---- */
const ROLLE_LEHRER=Object.freeze({
 kira:{n:'Kira Falkenaug',loc:'kronhuegel',o:['knappe','novize'],wo:'auf dem Übungsplatz der Silbernen Lanze',von:480,bis:1200,bild:'npc_kira-falkenaug',spruch:['„Sieh nicht auf den Bolzen. Sieh, wohin er fliegt, und sei woanders.“','„Mira hat mir eine Hextech-Linse gebaut. Magie braucht mehr Platz als ein Bolzen. Und wenn beide Armbrüste schießen, stimmt nur eine Seite.“','„Im Wald schießt nie nur einer. Roll, steh, roll.“']},
 lin:{n:'Krähe Lin',loc:'gosse',o:['gosse'],wo:'in einem Hinterhof der Gosse',von:480,bis:1260,spruch:['„Fallen kannst du schon. Jetzt fall zur Seite, bevor es wehtut.“','„Der Kristall ist von einem Wachmagier. Frag nicht. Roll.“','„Auf den Dächern hast du links die Kante und rechts die Wache. Also rechtzeitig.“']}});
const rolleLehrer=()=>Object.entries(ROLLE_LEHRER).find(([,l])=>l.loc===S.loc&&l.o.includes(H().origin))?.[1]||null;
const rolleStand=()=>{const q=H().rolle;return{n:Math.max(0,q?.n|0),tag:q?.tag??null}};
const rolleDa=()=>{const l=rolleLehrer(),m=S.min??420;return l&&!S.combat&&!S.lanze?.feld&&m>=l.von&&m<l.bis?l:null};
const rolleOffen=()=>!!rolleDa()&&rolleRang()<3&&rolleStand().tag!==S.day;
/* Die eigene Figur in der getragenen Rüstung. Wer keine trägt oder wessen Rüstung noch kein Bild hat, übt in der Kleidung seiner Herkunft, nie in Unterwäsche. */
function rolleFigur(){const g=bodyG(),a=wornArmor(),kleid=H().origin==='novize'?'novizengewand':'lederwams',erste=k=>IMGS.has('char_'+k+'_'+g)?imgPath('char_'+k+'_'+g):null,ersatz=armorImage({def:kleid},g)||erste(H().origin==='novize'?'robe_n':'leder');return{bild:a&&armorImage(a,g)||ersatz,ersatz}}
const rolleId=(r,n)=>'rolle:'+(S.persist?.run_id||'')+':'+r+':'+n;
function rolleChanceText(){const r=rolleRang(),k=rolleRK();return r?`Chance ${rolleChance()} % (${ROLLE_CHANCE[r]} %${k?` − 2 × RK ${k} deiner Rüstung`:', ohne schwere Rüstung'})`:`15, 25 und 40 %, jeweils − 2 × RK der getragenen Rüstung (deine: ${k})`}
function rolleOffers(){const l=rolleDa();if(!l)return[];const r=rolleRang(),q=rolleStand();return[`<button class="opt" data-a="rolleLehre"><span><b>${esc(l.n)}: Ausweichrolle</b><br><span class="small mute">${r>=3?'Gemeistert · üben ohne Belohnung':q.tag===S.day?`Rang ${r?ROLLE_ROEM[r-1]:'0'} · heute schon geübt`:`${r?'Rang '+ROLLE_ROEM[r-1]+', nächste':'Erste'} Lektion · 2 Stunden · rolle selbst zur Seite`}</span></span></button>`]}
function rolleModal(){const l=rolleDa();if(!l)return'<h2>Ausweichrolle</h2><p>Hier ist gerade niemand, der dich unterrichtet.</p><button data-a="close">Schließen</button>';const r=rolleRang(),q=rolleStand(),soll=ROLLE_LEKTIONEN[r+1],bild=l.bild&&imgUrl(l.bild);
 return`<h2>Ausweichrolle</h2><div class="row" style="align-items:center;flex-wrap:nowrap">${bild?`<img src="${bild}" alt="" style="width:76px;height:76px;object-fit:cover;object-position:50% 15%;border-radius:50%;border:2px solid var(--gold);flex:none">`:''}<p style="margin:0"><b>${esc(l.n)}</b> unterrichtet dich ${l.wo}. ${r>=3?'„Mehr kann ich dir nicht zeigen.“':l.spruch[r]}</p></div>
 <p class="small">Trifft dich ein Schuss oder ein Zauber aus der Ferne, rollst du dich mit etwas Glück ein Feld nach links oder rechts. Dafür muss dort ein Feld frei sein. Misslingt die Rolle, kannst du immer noch normal ausweichen.</p>
 <div class="card small"><b>Rang ${r?ROLLE_ROEM[r-1]:'0'}</b> ${'◆'.repeat(r)}${'◇'.repeat(3-r)}<br>${rolleChanceText()}${r<3?`<br>Lektionen für Rang ${ROLLE_ROEM[r]}: ${q.n} von ${soll}`:''}</div>
 ${r<3?q.tag===S.day?'<p>Für heute ist Schluss. Die nächste Lektion gibt es morgen.</p>':`<button class="pri" data-a="rolleLektion">Lektion beginnen · 2 Stunden</button>`:''}
 ${r?`<p class="small mute" style="margin-bottom:4px">Üben, ohne Zeit und Belohnung:</p><div class="row">${ROLLE_ROEM.slice(0,r).map((t,i)=>`<button class="ghost" data-a="rolleUeben" data-v="${i+1}">Stufe ${t}</button>`).join('')}</div>`:''}<button class="ghost" data-a="close">Schließen</button>`}
const ROLLE_TON={rolle:()=>noise(.16,.12,500),stoss:()=>noise(.07,.2,260),spannen:()=>noise(.05,.05,1500),laden:()=>tone(420,.3,'sine',.05,0,1.8),schuss:()=>{noise(.07,.2,2200);tone(170,.09,'triangle',.1,0,.6)},magie:()=>tone(760,.32,'sawtooth',.05,0,.4),finte:()=>tone(300,.12,'triangle',.05,0,1.3),vorbei:()=>noise(.06,.1,900),treffer:()=>{noise(.14,.3,380);tone(140,.22,'square',.06,0,.6)},kisten:()=>noise(.12,.2,220),riss:()=>{noise(.09,.24,700);noise(.05,.12,2400)},splitter:()=>{noise(.2,.34,520);noise(.1,.2,2600);tone(110,.14,'triangle',.1,0,.6)},fertig:()=>[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.09,i*.07)),verloren:()=>tone(220,.4,'triangle',.08,0,.6)};
let rolleSpiel=null;
async function rolleOeffne(stufe,id,mache){
 if(U.busy||S.combat)return;const owner=S,slot=U.slot||1,l=rolleLehrer()||ROLLE_LEHRER.kira;rolleSpiel?.dispose();rolleSpiel=null;
 modal('<h2>Ausweichrolle</h2><div data-rolle><p>Wird geladen …</p></div>');
 const root=$('#mbox').querySelector('[data-rolle]'),da=()=>owner===S&&slot===(U.slot||1)&&root.isConnected&&$('#modal').classList.contains('on');
 try{const [rules,view]=await Promise.all(['rolle.mjs','rolle-ansicht.mjs'].map(n=>import(new URL('data/rolle/'+n,document.baseURI).href)));if(!da())return;
  rolleSpiel=view.mountRolle(root,{id,stufe,figur:rolleFigur().bild,ersatz:rolleFigur().ersatz,spruch:l.n+': '+l.spruch[stufe-1],base:new URL('assets/',document.baseURI).href,hof:l.loc==='gosse'?'gosse':'kronhuegel',effekt:k=>IMGS.has('fxa_hit_'+k)?imgPath('fxa_hit_'+k):null,ton:n=>{try{ROLLE_TON[n]?.()}catch(e){}},aktiv:da,...mache(rules,{owner,slot,da})});
 }catch(e){if(root.isConnected)root.innerHTML='<p>Der Übungsplatz ist derzeit nicht verfügbar.</p><button data-a="close">Schließen</button>'}
}
function rolleLektion(){if(!rolleOffen())return;const l=rolleDa(),r=rolleRang(),q0=rolleStand(),stufe=r+1,soll=ROLLE_LEKTIONEN[stufe],id=rolleId(stufe,q0.n);let fertig=null;
 rolleOeffne(stufe,id,(rules,q)=>({onNochmal:rolleLektion,
  onFertig:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(!rolleOffen()||rolleRang()!==r||rolleStand().n!==q0.n||!rules.echt(g,id,stufe))return'Diese Lektion zählt nicht mehr.';
   const ch=[],o=tx('rolle-lektion:'+S.day,{stufe,n:q0.n},()=>{const h=H(),n=q0.n+1,auf=n>=soll;h.rolle={n:auf?0:n,tag:S.day};if(auf){h.talents=h.talents||{};h.talents.ausweichrolle=stufe}gainXP(10*stufe,ch);return{n,auf}},{rev:S.persist.revision});if(o.status!=='ok')return'Die Lektion konnte nicht gespeichert werden.';
   advMin(120);U.mc=null;const auf=rolleRang()===stufe;S.log.push({who:'sys',text:auf?`${l.n} hat dir die Ausweichrolle beigebracht: Rang ${ROLLE_ROEM[stufe-1]}. ${rolleChanceText()}.`:`Ausweichrolle bei ${l.n}: Lektion ${q0.n+1} von ${soll} für Rang ${ROLLE_ROEM[stufe-1]} geschafft.`,chips:ch,relic:auf});save();fertig={auf};
   return(auf?`Rang ${ROLLE_ROEM[stufe-1]} erreicht! ${rolleChanceText()}.`:`Lektion ${q0.n+1} von ${soll} geschafft. Morgen geht es weiter.`)+(ch.length?' '+ch.map(c=>c[0]).join(' · '):'')},
  onBack:()=>{closeModal();render();if(!fertig?.auf||q.owner!==S)return;dm({kind:'visit',say:`Ich lerne bei ${l.n} die Ausweichrolle.`,text:`Übungsstunde bei ${l.n} ${l.wo}. Vom Spiel bestätigt: Der Held hat sich mit eigener Hand vor Bolzen und Hextech-Blitzen zur Seite gerollt und beherrscht die Ausweichrolle jetzt auf Rang ${ROLLE_ROEM[stufe-1]}; keine Probe nötig. Erzähle kurz, wie ${l.n} darauf reagiert.`})}}))}
function rolleUeben(v){const n=Number(v);if(![1,2,3].includes(n)||n>rolleRang()||!rolleDa())return;rolleOeffne(n,'uebung:'+Math.floor(Math.random()*1e9),()=>({onNochmal:()=>rolleUeben(v),onFertig:g=>'Geschafft'+(g.treffer?' mit '+g.treffer+(g.treffer>1?' Treffern':' Treffer'):' ohne einen Treffer')+(g.knapp?', '+g.knapp+'-mal knapp':'')+'.',onBack:()=>modal(rolleModal())}))}
/* Testfeld, nur für admin_dev: nichts wird gespeichert. */
function rolleTest(v){if(!devIsHero()||S.combat)return;const n=Number(v);if(![1,2,3].includes(n)){modal(`<h2>Ausweichrolle · admin_dev</h2><p class="small mute">Nichts wird gespeichert.</p><div class="row">${[1,2,3].map(i=>`<button class="ghost" data-a="rolleTest" data-v="${i}">Stufe ${ROLLE_ROEM[i-1]}</button>`).join('')}</div><button class="ghost" data-a="close">Schließen</button>`);return}
 rolleOeffne(n,'test:'+Math.floor(Math.random()*1e9),()=>({onNochmal:()=>rolleTest(v),onFertig:g=>'Geschafft, '+g.treffer+' Treffer, '+g.knapp+'-mal knapp. Nichts wurde gespeichert.',onBack:()=>rolleTest('')}))}
