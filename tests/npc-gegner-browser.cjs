'use strict';
// Normalgegner aus 80 Familien im echten Spiel: Auftritt, Ausrüstung, Fähigkeiten, Zustände des Helden, Gruppenmaß, Speichern, Beute.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{
 const p=await (await b.newContext({viewport:{width:411,height:870},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/NPC/.test(m.text()))err.push(m.text())});
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(async()=>{window.__noPlay=1;tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};void jagdLaden();for(let i=0;i<40&&!JAG;i++)await new Promise(r=>setTimeout(r,100));
  window.held=(L,o='knappe')=>{if(S)S.combat=null;newGame({name:'Rhea',gender:'w',origin:o,mature:false,look:1,st:{STR:16,GES:14,KON:14,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};H().level=L;S.inv.items=S.inv.items.filter(isClothing);const w=makeItem('langschwert',0);w.x=0;w.y=0;w.placed=true;S.inv.items.push(w);U.mc=null;H().hp=maxHp();H().mana=maxMana();H().cu=500};
  window.auf=(L,fam,v,o)=>{held(L,o);startCombat([{name:'Probe',tier:'normal',element:'phys',level:L}]);const c=S.combat,e=c.en[0],alt=[e.x,e.y];c.en=[];const n=mkEnemy({name:NPC_FAM[fam].n,tier:'normal',element:'phys',level:L});if(!npcAuftritt(n,{fam,var:v}))return null;[n.x,n.y]=alt;n.sz=1;c.en=[n];c.g.h=[2,4];n.x=2;n.y=3;blickEnsure(c);return n};
  window.wuerfel=v=>{const r=Math.random;Math.random=()=>v;return()=>{Math.random=r}}});
 // jede Variante tritt mit gültiger Ausrüstung auf und kämpft zwölf Runden ohne Fehler; ihr Zustand übersteht Speichern und Laden
 const alle=await p.evaluate(()=>{const out={n:0,fehler:[]};for(const [id,f] of Object.entries(NPC_FAM))for(const v of f.v)for(let i=0;i<4;i++){const L=Math.max(f.min,[1,5,8,12][i]);try{const e=auf(L,id,v.k);if(!e){out.fehler.push(id+v.k+' tritt nicht auf');continue}out.n++;
   if(e.max<f.hp*.85+3*(L-1)-1||e.max>f.hp*1.15+3*(L-1)+1)out.fehler.push(id+v.k+' LP '+e.max);if(!npcGearValid(e.npcGear))out.fehler.push(id+v.k+' Ausrüstung');if(!npcProfileCombatStats(e))out.fehler.push(id+v.k+' Waffe');
   const s=JSON.stringify(e);if(JSON.stringify(JSON.parse(s))!==s)out.fehler.push(id+v.k+' nicht speicherbar');
   for(let k=0;k<12&&S.combat;k++){H().hp=maxHp();const c=C();c.rb={};enemyTurn();if(!S.combat||!alive().length)break;c.round++;if(k===4){S.combat=JSON.parse(JSON.stringify(S.combat));U.mc=null}if(k%3===1&&c.g){const z=Object.keys(gReach(...c.g.h,2,'hero'))[0];if(z)gHeroMove(...z.split(',').map(Number),true)}if(k%2&&target())attack(weaponsInBag()[0])}
  }catch(x){out.fehler.push(id+' '+v.k+' '+String(x.stack).slice(0,260))}}S.combat=null;return out});
 A.deepEqual(alle.fehler,[]);A.equal(alle.n,320*4);
 // Namen des Spielleiters finden ihre Familie; Bosse, Untote und unbekannte Namen bleiben, wie sie sind
 A.deepEqual(await p.evaluate(()=>['Schläger','Zwei finstere Banditen','Taschendiebin','Stadtwache','Hafenpirat','Pyromant','Inquisitor Malven','Kopfgeldjäger','Untoter Ritter','Wolf','Mira'].map(n=>npcFamilieZu(n)?.f.n??null)),['Schläger','Bandit','Dieb','Stadtwache','Pirat','Elementarmagier','Bannmagier','Kopfgeldjäger',null,null,null]);
 // unter der Mindeststufe und außerhalb der Erzählung treten keine ausgebildeten Gegner auf
 A.deepEqual(await p.evaluate(()=>{const z=(L,n,o)=>{held(L);startCombat(n.map(x=>({name:x,tier:'normal',element:'phys',level:L})),null,o);const r=S.combat?S.combat.en.map(e=>!!e.npcProfile):[];S.combat=null;return r};return[z(2,['Ritter'],{npc:true}),z(3,['Bandit']),z(1,['Stadtwache'],{npc:true}),z(1,['Bandit','Bandit'],{npc:true}),z(1,['Bandit','Bandit','Bandit'],{npc:true}),z(5,['Stadtwache','Stadtwache'],{npc:true}),z(8,['Bandit','Bandit','Bandit'],{npc:true}),z(12,['Stadtwache','Stadtwache'],{npc:true}),z(12,['Stadtwache','Hexenmeister'],{npc:true})]}),[[false],[false],[true],[true,false],[false,false,false],[true,false],[true,true,true],[true,true],[true,false]]);
 // Rüstungsklasse niedrig, Rüstung mindert nur körperlichen Schaden, Zauber gehen ungemindert durch
 A.deepEqual(await p.evaluate(()=>{const e=auf(6,'NPC-006','SCHWER');e.npcGear.items.find(i=>i.uid===e.npcGear.slots.armor).def='plattenpanzer';e.hp=e.max=200;npcProfileRefreshDefense(e);const f=wuerfel(.99);try{const a=hitEnemy(e,20,'phys',{}),z=hitEnemy(e,20,'arkan',{});return[e.ac<=3,a,z]}finally{f()}}),[true,10,20]);
 // geblendet: der schlechtere von zwei Würfen; verängstigt −2; alles läuft ab und bleibt nie nach dem Kampf
 A.deepEqual(await p.evaluate(()=>{const e=auf(3,'NPC-001','FAUST'),h=H();heroCond('blinded',1,e);heroCond('feared',2,e);const r=[npcHeldWurf(18,18,4),npcHeldAbzug()];npcHeldTick(C());r.push(!!h.hc.blinded,h.hc.feared);heroCond('marked',3,e);S.combat=null;save();r.push(NPC_HELD_ZUSTAND.some(k=>h.hc[k]));return r}),[4,2,false,1,false]);
 // Dieb: gestohlenes Geld kommt beim Sieg zurück und ist bei seiner Flucht weg
 A.deepEqual(await p.evaluate(()=>{const lauf=flucht=>{const e=auf(3,'NPC-003','DOLCH');const f=wuerfel(.05);let nach;try{NPC_K.taschendiebstahl.tu(C(),e,npcZ(e))}finally{f()}nach=H().cu;if(flucht){e.fled=1;e.hp=0}else e.hp=0;npcPhase(C());const r=[nach<500,H().cu===500];S.combat=null;return r};return[lauf(false),lauf(true)]}),[[true,true],[true,false]]);
 // Kampfrune: gewarnt, erst im nächsten Gegnerzug, weggehen hilft
 A.deepEqual(await p.evaluate(()=>{const t=weg=>{const e=auf(5,'NPC-024','RUNENFALLENSTELLER'),c=C();e.y=0;NPC_K.kampfrune.tu(c,e,npcZ(e));const hp=H().hp,r=[c.npcRunen.length];npcPhase(c);r.push(H().hp===hp);c.round++;if(weg)c.g.h=[4,4],c.npcRunen[0].x=0,c.npcRunen[0].y=0;npcPhase(c);r.push(H().hp<hp,c.npcRunen.length);S.combat=null;return r};return[t(false),t(true)]}),[[1,true,true,0],[1,true,false,0]]);
 // Gegenzauber: höchstens ein Versuch je Runde, kostet Mana; Nullzone schluckt Zauber beider Seiten
 A.deepEqual(await p.evaluate(()=>{const e=auf(8,'NPC-028','KONTERMAGIER','novize'),c=C(),m=e.npcProfile.mana,co=CORES.funke;let f=wuerfel(.999);const a=npcGegenzauber(c,{},co);f();const r=[a,m-e.npcProfile.mana,npcGegenzauber(c,{},co)];c.round++;c.npcNull={m:[...c.g.h],bis:c.round+3,von:e.id};r.push(npcGegenzauber(c,{},co),npcZauberStoert(c,e,'Probe'));S.combat=null;return r}),[true,11,false,true,true]);
 // Speerkämpfer stehen von vorn fest, Krafttrank und Rum wirken beim Helden
 A.deepEqual(await p.evaluate(()=>{const e=auf(4,'NPC-011','SCHILD');e.f=[0,1];const v=[e.x,e.y].join();gPush(e,1,'Stoß');const r=[[e.x,e.y].join()===v],s=rc11EffectiveStat(H(),'STR');const k=makeItem('krafttrank',0);S.inv.items.push(k);useItem(k);r.push(rc11EffectiveStat(H(),'STR')-s);S.combat=null;return r}),[true,2]);
 // Elementwechsel: Der Kryoschütze führt zwei Sorten Runenkugeln und lädt um, wenn der Held dem geladenen Element widersteht, nie in das Element, dem er widersteht
 A.deepEqual(await p.evaluate(()=>{const e=auf(6,'NPC-016','KRYO'),c=C(),z=npcZ(e),el=()=>npcGearRangedPlan(c,e)?.element,arten=new Set(e.npcGear.items.filter(i=>/^kugel_/.test(i.def)).map(i=>i.def)),n=JSON.stringify(e.npcGear.items.map(i=>[i.uid,i.units]).sort()),echt=M;z.r=1;const r=[arten.size,el(),NPC_K.elementwechsel.tu(c,e,z)??null];
  M=()=>({...echt(),resist:['frost']});r.push(M().resist.includes('frost'),NPC_K.elementwechsel.tu(c,e,z),el()!=='frost',npcGearValid(e.npcGear),JSON.stringify(e.npcGear.items.map(i=>[i.uid,i.units]).sort())===n);
  z.r=9;const f=wuerfel(0);try{r.push(NPC_K.elementwechsel.tu(c,e,z)??null)}finally{f();M=echt}S.combat=null;return r}),[2,'frost',null,true,'frei',true,true,true,null]);
 // Beute: nur getragene Dinge, höchstens eines, nichts nach Flucht oder Aufgabe
 A.deepEqual(await p.evaluate(()=>{let mehr=0,fremd=0,flucht=0;for(let i=0;i<120;i++){const e=auf(5,'NPC-005','KLINGE'),hat=e.npcGear.items.map(x=>x.uid),vor=S.inv.items.length;e.hp=0;if(i%3===0)e.fled=1;const c=C(),q=npcGearClaimVictory(c);if(q.items.length>1)mehr++;if(q.items.some(x=>!hat.includes(x.uid)))fremd++;if(i%3===0&&q.items.length)flucht++;S.combat=null}return[mehr,fremd,flucht]}),[0,0,0]);
 // der Spielleiter bekommt nur Bezeichnungen, passend zum Bezirk
 A.match(await p.evaluate(()=>{held(5);S.loc='hafen';return npcHinweisDM()}),/Pirat/);A.doesNotMatch(await p.evaluate(()=>npcHinweisDM()),/\d/);
 // Anzeige: Portrait der Familie, sichtbare Ausrüstung, nichts ragt hinaus
 for(const w of [360,820]){await p.setViewportSize({width:w,height:900});A.deepEqual(await p.evaluate(()=>{const e=auf(6,'NPC-012','FECHT');C().target=e.id;U.view='story';render();const t=document.querySelector('.bt-plates').innerText;return[/Fechtmeister · Rapier/.test(t),/typ_duellant/.test(foeImg(e)),document.documentElement.scrollWidth<=innerWidth+1]}),[true,true,true])}
 A.equal(await p.evaluate(async()=>{
  const urls=new Set();
  for(const v of NPC_FAM['NPC-029'].v){
   const e=auf(6,'NPC-029',v.k);C().target=e.id;U.view='story';
   for(const slot of ['m1','m2','w1','w2']){
    e.npcZ.portrait=slot;render();
    const url=foeImg(e),im=new Image();im.src=url;await im.decode();
    if(im.naturalWidth!==384||im.naturalHeight!==384||!document.querySelector('.bt-foe').outerHTML.includes(url))throw Error(url);
    urls.add(url);
   }
  }
  return urls.size;
 }),16);
 A.equal(await p.evaluate(async()=>{
  const urls=new Set();
  for(const [k,prefix] of [['FELDMEDIKUS'],['GIFTMISCHER'],['BOMBENMEISTER'],['MUTAGENIST'],['GIFTMISCHER','infiziert'],['BOMBENMEISTER','fanatisch']]){
   const e=auf(6,'NPC-030',k);C().target=e.id;U.view='story';
   e.npcZ.infiziert=prefix==='infiziert';e.npcZ.fanatisch=prefix==='fanatisch';
   for(const slot of ['m1','m2','w1','w2']){
    e.npcZ.portrait=slot;render();
    const url=foeImg(e),im=new Image();im.src=url;await im.decode();
    if(im.naturalWidth!==384||im.naturalHeight!==384||!document.querySelector('.bt-foe').outerHTML.includes(url))throw Error(url);
    urls.add(url);
   }
  }
  const smoke=new Image();smoke.src=itemPic('rauchbombe');await smoke.decode();
  if(smoke.naturalWidth!==384||smoke.naturalHeight!==384||itemPic('rauchbombe')===itemPic('feuerbombe'))throw Error('Rauchbombe');
  const c=C(),e=c.en[0];e.npcZ.zuendung=c.round+1;render();
  if(document.querySelectorAll('.npc-sprengfeld').length!==npcKreuz(c,e).size)throw Error('Warnfelder');
  e.hp=0;render();
  if(document.querySelector('.npc-sprengfeld'))throw Error('Warnfelder nach Tod');
  return urls.size;
 }),24);
 A.equal(await p.evaluate(async()=>{
  const urls=new Set();
  for(const v of NPC_FAM['NPC-031'].v){
   const e=auf(6,'NPC-031',v.k);C().target=e.id;U.view='story';
   for(const slot of ['m1','m2','w1','w2']){
    e.npcZ.portrait=slot;render();
    const url=foeImg(e),im=new Image();im.src=url;await im.decode();
    if(im.naturalWidth!==384||im.naturalHeight!==384||!document.querySelector('.bt-foe').outerHTML.includes(url))throw Error(url);
    urls.add(url);
   }
   const icon=new Image();icon.src=itemPic(v.extra[0][0]);await icon.decode();
   if(icon.naturalWidth!==256||icon.naturalHeight!==256)throw Error(icon.src);
   urls.add(icon.src);
  }
  return urls.size;
 }),20);
 // Gruppe G: zwei Porträts je Variante, der gerufene Dämon mit eigenem Bild, Bannkreis und Tor auf dem Feld, Weihwasser trifft nur den Dämon
 A.deepEqual(await p.evaluate(async()=>{await weihEnsure();const urls=new Set(),lade=async u=>{const im=new Image();im.src=u;await im.decode();if(im.naturalWidth!==384||im.naturalHeight!==384)throw Error(u);urls.add(u)};let kreis=0,tor=0,licht=[];
  for(const v of NPC_FAM['NPC-032'].v){const e=auf(6,'NPC-032',v.k),c=C();e.y=1;c.target=e.id;U.view='story';for(const s of ['m1','w1']){e.npcZ.portrait=s;render();const u=foeImg(e);await lade(u);if(!document.querySelector('.bt-foe').outerHTML.includes(u))throw Error(u)}
   NPC_K.daemonenruf.tu(c,e,npcZ(e));render();kreis+=document.querySelectorAll('.npc-rune').length;c.round++;npcBundZug(c,e);render();tor+=document.querySelectorAll('.npc-rune').length;const s=npcDaemonVon(c,e);await lade(foeImg(s));
   if(v.k==='IMPMEISTER'){const wurf=t=>{c.target=t.id;const hp=t.hp;t.hp=t.max=99;const it=makeItem('weihwasser');weihWurf(it,IT.weihwasser);return[t.hp<99,!!t.cond.burning]};licht=[wurf(s),wurf(e)]}S.combat=null}
  return[urls.size>=11,kreis,tor,licht]}),[true,4,1,[[true,true],[false,false]]]);
 // NPC-033 bis 080: beide Porträts je Variante, beim Barrikadenläufer nur eines
 A.equal(await p.evaluate(async()=>{const urls=new Set();for(const id of Object.keys(NPC_FAM).filter(k=>k>'NPC-032'))for(const v of NPC_FAM[id].v){const e=auf(6,id,v.k);C().target=e.id;U.view='story';for(const s of ['m1','w1']){e.npcZ.portrait=s;render();const u=foeImg(e),im=new Image();im.src=u;await im.decode();if(im.naturalWidth!==384||!document.querySelector('.bt-foe').outerHTML.includes(u))throw Error(u);urls.add(u)}}S.combat=null;return urls.size}),383);
 // Kriegsrichter: Das Verbot greift bei echtem Angriff, echtem Zauber und echtem Schritt, sonst nicht
 A.deepEqual(await p.evaluate(()=>{const lauf=(art,tu,x=3)=>{const e=auf(6,'NPC-061','URTEIL'),c=C();c.g.t={};c.g.h=[2,2];e.x=x;e.y=2;e.hp=e.max=300;H().hp=maxHp();H().mana=50;c.npcVerbot={art,von:e.id,bis:c.round+1};const f=wuerfel(.6),hp=H().hp;try{tu(c,e)}finally{f()}const r=[H().hp<hp,!c.npcVerbot];S.combat=null;return r};
  const hieb=()=>attack(weaponsInBag()[0]),schritt=()=>gHeroMove(1,2,true);return[lauf('waffe',hieb),lauf('schritt',hieb),lauf('schritt',schritt,4),lauf('waffe',schritt,4)]}),[[true,true],[false,false],[true,true],[false,false]]);
 // Oger, Reiter, Dunkelheit und Flut sind auf dem Feld zu sehen
 A.deepEqual(await p.evaluate(()=>{const r=[];for(const [id,k,tu] of [['NPC-066','KEULE',(c,e)=>{e.npcZ.schlag={x:c.g.h[0],y:c.g.h[1],weit:1}}],['NPC-060','LEICHT',(c,e)=>{e.npcZ.bahn=fusWeg([e.x,e.y],[...c.g.h],2)}],['NPC-067','LICHT',(c,e)=>NPC_K.licht_loeschen.tu(c,e,e.npcZ)],['NPC-068','GEZEITEN',(c,e)=>npcFeldLege(c,e,'flut',[[e.x,e.y]],4)]]){const e=auf(6,id,k),c=C();tu(c,e);c.target=e.id;U.view='story';render();r.push(document.querySelectorAll('.npc-wucht').length>0||!!c.lighting?.dark||/npc-flut|flut/.test(document.querySelector('.gb-scroll,.gb-wrap,.gb')?.outerHTML||document.body.innerHTML));S.combat=null}return r}),[true,true,true,true]);
 // Dämon: Der Knopf „Pakt annehmen“ nennt den Preis, heilt und endet ohne Sieg, wenn er sein Teil holt
 await p.evaluate(()=>{const e=auf(6,'NPC-070','KETTE');H().hp=20;npcPhase(C());npcZug(C(),e,false);C().round++;C().target=e.id;U.view='story';U.cmenu='tak';render()});
 A.match(await p.textContent('[data-a=npcPakt]'),/Pakt annehmen.*Blut/s);await p.click('[data-a=npcPakt]');await p.waitForFunction(()=>!U.busy&&!U.play&&C()?.en[0].npcZ.pakt);
 A.deepEqual(await p.evaluate(()=>{const h0=H().hp;let n=0;while(S.combat&&n++<9){enemyTurn();if(endCheck())break;S.combat.round++}return[h0>20,H().hp<h0,H().hp>0,!S.combat,S.log.slice(-8).some(x=>/Sieg über/.test(x.text||'')),S.log.some(x=>/Pakt ist erfüllt/.test(x.text||''))]}),[true,true,true,true,false,true]);
 // Gestaltwechsler und Schleim mitten im Kampf: speichern, laden und im echten Ablauf zu Ende bringen
 A.deepEqual(await p.evaluate(()=>{const r=[];for(const [id,k] of [['NPC-069','DOPPEL'],['NPC-080','GALLERT'],['NPC-072','GRAB'],['NPC-075','EIDLOS']]){auf(6,id,k);let n=0;while(S.combat&&n++<60){H().hp=maxHp();H().hc={};enemyTurn();if(endCheck())break;S.combat=JSON.parse(JSON.stringify(S.combat));U.mc=null;const c=C();c.round++;const t=alive().sort((a,b)=>dHero(a)-dHero(b))[0];U.view='story';c.target=t.id;render();hitEnemy(t,12,'phys',{});if(endCheck())break}r.push(!S.combat);S.combat=null}return r}),[true,true,true,true]);
 // Traumweber: Der Schlaf kostet im echten Ablauf genau einen Zug, danach ist der Held wach
 A.deepEqual(await p.evaluate(()=>{const e=auf(6,'NPC-039','SCHLAF'),c=C();e.hp=e.max=300;c.npcMuede={von:e.id,r:c.round-1,lp:e.hp};H().hp=maxHp();const f=wuerfel(.01);let r0=c.round;try{enemyTurn();heroTurnStart()}finally{f()}const r=[c.round-r0,!!H().hc.stunned,!!c.npcSchlaf,c.log.some(x=>/Du schläfst und verlierst/.test(x.t||x.text||x))];S.combat=null;return r}),[2,false,false,true]);
 // Boss Der Blob: Die Knöpfe stehen in der letzten Phase unter Taktik, und das Rufen beendet den Kampf im echten Ablauf
 await p.evaluate(()=>{held(6);H().st.WEI=30;startCombat([{name:'Der Blob',tier:'boss',level:6}],null,{npc:true});const c=C(),e=c.en[0];H().hp=maxHp();e.hp=Math.floor(e.max*.25);blobStand(e).p=3;c.g.h=[...gNb(e.x,e.y+1),...gNb(e.x+1,e.y+1)].find(q=>gFree(...q));c.blobDrin={id:e.id,r:c.round,lp:e.hp};c.scRooted=99;c.target=e.id;U.view='story';U.cmenu='tak';render()});
 A.equal(await p.locator('[data-a=blobBefreien]').count(),1);A.match((await p.locator('.bt-plate').allTextContents()).join(' '),/Der alte Wim.*du steckst in ihm/s);
 await p.evaluate(()=>{window.__wurf=Math.random;Math.random=()=>.9});await p.click('[data-a=blobRuf]');await p.waitForFunction(()=>!S.combat&&!U.busy&&!U.play);await p.evaluate(()=>{Math.random=window.__wurf});
 A.deepEqual(await p.evaluate(()=>[S.log.some(x=>x.text==='Der alte Wim ist erlöst.'),S.inv.items.some(i=>i.def==='frucht_schleim')]),[true,true]);
 // Bosse, Paket 1: Jeder neue Knopf unter Taktik läuft im echten Ablauf; Schalter und rote Felder sind sichtbar
 const boss=async(name,f,vor,o={})=>p.evaluate(([name,f,vor,o])=>{/* erst wieder echt würfeln, sonst bekommen neue Gegenstände dieselbe Kennung */if(window.__wurf)Math.random=window.__wurf;S.combat=null;held(12);H().hc={};H().cu=99999;startCombat([{name,tier:'boss',level:12,...o}],null,{npc:true});const c=C(),e=bossIm(c),b=bossZ(e);H().hp=maxHp();H().hc={};e.hp=Math.floor(e.max*f);c.round=3;c.target=e.id;new Function('c','e','b',vor)(c,e,b);window.__wurf||=Math.random;Math.random=()=>.95;U.view='story';U.cmenu='tak';render()},[name,f,vor,o]);
 const ruhe=()=>p.waitForFunction(()=>!U.busy&&!U.play),ende=()=>p.waitForFunction(()=>!S.combat&&!U.busy&&!U.play);
 await boss('Professor Kurbelkopf im Hextech-Mech',.9,"const s=b.schalter.find(s=>gFree(s.x,s.y));c.g.h=[s.x,s.y]");A.ok(await p.locator('.boss-schalter').count()>=2);await p.click('[data-a=bossSchalten]');await ruhe();A.equal(await p.evaluate(()=>!S.combat||bossIm(C()).bz.schalter.some(s=>s.aus)),true);
 await boss('Kriegshäuptling Gorrak Schädelspalter',.9,"c.round=1");const zuvor=await p.evaluate(()=>C().round);await p.click('[data-a=bossZweikampf]');A.deepEqual(await p.evaluate(()=>[bossIm(C()).bz.duell,C().round]),[1,zuvor]);
 await boss('Käpt’n Eisenbart Vorn',.2,"b.p=3;c.g.h=[2,4];e.x=2;e.y=2");A.match((await p.locator('.bt-plate').allTextContents()).join(' '),/Die Sturmflagge/);await p.click('[data-a=bossRede]');await ende();
 await boss('Herzog Corvus Morvaine',.5,"b.p=2;c.g.h=[2,4];e.x=2;e.y=2;b.cd={};bossNeuZug(c,e);c.round++");A.ok(await p.locator('.npc-wucht').count()>=8);await p.click('[data-a=hausBlick]');A.equal(await p.locator('[data-a=hausBlick]').count(),1);A.equal(await p.evaluate(()=>bossIm(C()).bz.droht.z.length),5);
 await boss('Fürst Balthas Drakemoor',.5,"e.x=2;e.y=1;c.g.h=[2,4];bossNeuZug(c,e)");await p.click('[data-a=hausSold]');A.equal(await p.evaluate(()=>bossLeute(C(),bossIm(C())).length),0);
 await boss('Kern der Anlage',.9,"const s=b.schalter.find(s=>s.k==='schild');for(const t of b.schalter)if(t!==s)t.aus=1;delete c.g.t[s.x+','+s.y];c.g.h=[s.x,s.y]",{erledigt:['rinnen']});await p.click('[data-a=bossSchalten]');await ende();
 // Bosse, Paket 2: freie Knöpfe kosten keine Runde, friedliche Wege beenden den Kampf, Dinge auf dem Feld sind angreifbar
 const runde=()=>p.evaluate(()=>C().round),tat=k=>p.click(`[data-a=bossTat][data-v=${k}]`);
 await boss('Der Vollendete',.9,"");let r0=await runde();await tat('herz');A.equal(await runde(),r0);A.match((await p.locator('.bt-plate').allTextContents()).join(' '),/Ziel: Herz/);
 await boss('General der Verschwörer',.9,"b.cd={};c.g.h=[2,4];bossNeuZug(c,e);b.droht.r=c.round");r0=await runde();await tat('ruf');A.equal(await runde(),r0);A.equal(await p.evaluate(()=>!!bossIm(C()).bz.droht),false);
 await boss('Kopfloser Reiter',.9,"e.erledigt=['name','wahrheit'];c.g.h=[2,4];e.x=2;e.y=1");await tat('name');await ende();
 await boss('Baronin Ysmeralda Nachtweih',.2,"b.p=2;c.g.h=[2,4];bossNeuZug(c,e);const s=bossDinge(c,e,'sarg')[0];s.x=1;s.y=4;delete c.g.t['1,4']");A.ok((await p.locator('.bt-tok').count())>=3);await tat('sarg');await ende();
 await boss('Glockenzehrer',.9,"const s=b.schalter[0];b.folge=[s.k,...GLOCKEN.filter(k=>k!==s.k)];delete c.g.t[s.x+','+s.y];c.g.h=[s.x,s.y]");await p.click('[data-a=bossSchalten]');await ruhe();A.equal(await p.evaluate(()=>!S.combat||bossIm(C()).bz.schritt),1);
 // Elitegegner: Rang, Merkmal und angesagte Meistertechnik stehen am Gegner, das Feld leuchtet, die Karte der Erzfeinde passt aufs Handy
 A.deepEqual(await p.evaluate(()=>{if(S.combat)S.combat=null;H().level=10;H().hp=maxHp();S.feindTag=S.day;startCombat([{name:'Vertragsklinge',tier:'elite',level:10}],null,{npc:true});const c=C(),e=c.en.find(x=>x.ez);c.round=5;c.scRooted=0;H().hp=maxHp();for(let i=0;i<6&&dHero(e)>1;i++)gMoveEnemyToward(e,1,1);e.ez.mt='erde';e.ez.cd=0;delete e.ez.droht;eliteZug(c,e);c.target=e.id;U.view='story';render();const t=document.querySelector('.bt').innerText,r=[/Elite/i.test(t),t.includes('gleich: Erderschütterer'),t.includes(ELITE_MK[e.ez.mk[0]].n),document.querySelectorAll('.npc-wucht').length>0];S.combat=null;S.feinde=[{n:'Wulf Krähenfuß',g:'m',art:'Söldner',nr:2,st:'frei',narbe:FEIND_NARBE.feuer}];const d=document.createElement('div');d.innerHTML=feindCard();document.querySelector('main').append(d);r.push(/2-mal entkommen/.test(d.innerText),d.scrollWidth<=d.clientWidth+1);d.remove();delete S.feinde;return r}),[true,true,true,true,true,true]);
 // Bosse, Paket 3: Zuordnen und Freunde im echten Ablauf
 await boss('Der Paradoxritter',.9,"c.g.h=[0,0];b.zu=2");A.equal(await p.locator('.bt-tok').count()>=4,true);await tat('zuordnen');await ende();
 await boss('Gefäß des Dreizehnten',.6,"b.p=2;b.freunde=[{n:'Berta',a:'heilt'}];H().hp=20");r0=await runde();await tat('freund0');A.equal(await runde(),r0);A.ok(await p.evaluate(()=>H().hp>20));A.equal(await p.locator('[data-a=bossTat][data-v=freund0]').count(),0);
 await boss('Naevyra',.1,"b.p=5;b.ruhe=99;b.lp=0;b.schalter=[1,2,3].map(i=>({k:'kette',n:'K',tun:'x',x:i,y:0,aus:1}))");await tat('frei');await ende();
 await p.evaluate(()=>{Math.random=window.__wurf});
 // Geldeintreiber: Der Knopf „Zahlen“ steht oben unter Taktik, kostet genau die Forderung und beendet den Kampf ohne Sieg
 await p.evaluate(()=>{const e=auf(6,'NPC-047','PFAND');H().cu=1000;npcPhase(C());npcZug(C(),e,false);C().round++;C().target=e.id;U.view='story';U.cmenu='tak';render()});
 await p.click('[data-a=npcZahlen]');await p.waitForFunction(()=>!S.combat&&!U.busy&&!U.play);
 A.deepEqual(await p.evaluate(()=>[H().cu,S.log.some(x=>/Du hast bezahlt/.test(x.text||'')),S.log.slice(-6).some(x=>/Sieg über/.test(x.text||''))]),[850,true,false]);
 A.deepEqual(err,[]);console.log(name+': 80 Familien, 320 Varianten im echten Kampf geprüft')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
