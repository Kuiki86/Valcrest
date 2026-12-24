'use strict';
// Lock & Seal Engine, step 1 (decision 147), in the real game: Jost's practice lock and the two resonance locks.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/schloss/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['chromium',{viewport:{width:1280,height:800}},'rechner'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{window.erzaehlt=[];dm=a=>{window.erzaehlt.push(a)};tutOpen=()=>{};recapOpen=()=>{}})};
   const laden=async()=>{await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().click();await p.waitForFunction(()=>U.screen==='game')};
   const held=(o,heldName)=>p.evaluate(async([origin,n])=>{newGame({name:n,gender:'w',origin,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.pending=null;S.talk=null;S.opts=[];S.scene={ort:'Markt',anwesend:[]};S.day=2;S.min=600;if(origin==='novize'){ACAD().house='glut';S.flags.hauswahl=0;U.hausWahl=0}U.view='story';render();save();await flush();erzaehlt.length=0},[o,heldName||'Runa']);
   const warte=()=>p.waitForFunction(()=>document.querySelector('#mbox .vsl canvas')&&schlossSpiel),zustand=()=>p.locator('#mbox .vsl').getAttribute('data-vsl-state');
   // the player's finger: real pointer events on the canvas, decided every frame from what is on the canvas
   const spiele=(art='gut',bis='alles')=>p.evaluate(([art,bis])=>new Promise((ok,nein)=>{const cv=document.querySelector('#mbox .vsl canvas'),g=schlossSpiel.stand(),r=()=>cv.getBoundingClientRect(),n0=g.kreis;let unten=false,warten=0,n=0;
     const zeig=(typ,x,y,id=7)=>{const q=r();cv.dispatchEvent(new PointerEvent(typ,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:q.left+x*q.width/560,clientY:q.top+y*q.height/560}))};
     const m=g.p.stifte.length;
     Promise.all([import(new URL('data/schloss/schloss.mjs',document.baseURI)),import(new URL('data/schloss/schloss-ansicht.mjs',document.baseURI))]).then(([L,V])=>{const kx=i=>V.kammerX(i,m);const t0=performance.now(),los=()=>{if(++n>9000||performance.now()-t0>24e4)return nein(Error('zu lange: '+JSON.stringify([n,g.kreis,g.zeit,g.k])));if(g.status!=='spielt'||bis==='kreis'&&g.kreis>n0){return ok(g.status)}
      if(L.teil(g)==='kreise'){const v=L.vorspiel(g),q=g.p.kreise[g.kreis],d=V.bahnRadius(g.p,g.kreis,v.bahn||0)+(v.aus?30:0);for(const typ of ['pointerdown','pointermove'])zeig(typ,280+Math.cos(v.zu)*d,280+Math.sin(v.zu)*d);
       // a second finger follows the stone's colour
       if(q.farben&&v.farbe!==g.k.farbe&&n%4===0)zeig('pointerdown',280,280,9)}
      else if(!unten){if(warten-->0)return requestAnimationFrame(los);const i=g.stifte.findIndex(s=>!s.fest);zeig('pointerdown',kx(i),320);unten=g.halte>=0}
      else{const s=g.p.stifte[g.halte],x=g.stifte[g.halte].x;if(art==='gut'?L.imSpalt(s,x,g.tol*.85):x>.2){zeig('pointerup',kx(g.halte),320);unten=false;warten=25}}
      requestAnimationFrame(los)};los()})}),[art,bis]);
   const passt=async n=>{A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no sideways scrolling');const k=await p.locator('#mbox .vsl canvas').boundingBox();A.ok(k.width>=250&&Math.abs(k.width-k.height)<2,'square and large enough');await p.screenshot({path:out+label+'-'+n+'.png'})};

   const passtModal=async()=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   // ---- Jost's practice lock
   await boot();await held('gosse');await p.evaluate(()=>{S.loc='gosse';S.flags.gaSchule=0;render()});
   A.equal(await p.locator('[data-a="schlossTest"]').count(),0,'the test field is for admin_dev only');A.equal(await p.evaluate(()=>{schlossTest('33');return $('#modal').classList.contains('on')}),false);
   const lage=()=>p.evaluate(()=>({l:GA().prog.schloss||0,trick:!!GA().tricks.schloss,xp:H().xp,min:S.min,tag:!!S.flags.gaSchule,cu:H().cu,items:S.inv.items.length}));
   const schule=()=>p.evaluate(()=>modal(gaSchoolModal())),los=async()=>{await schule();await p.locator('#mbox [data-a="schlossLektion"]').click();await warte()};
   await los();A.equal(await zustand(),'spielt');A.equal(await p.locator('#mbox [data-vsl="wuerfel"]').count(),1,'dice stay a second way');
   const start=await lage();const eins=await p.evaluate(()=>JSON.stringify(schlossSpiel.stand().p));await p.locator('#mbox .vsl[data-vsl-optik="3d"]').waitFor();await passt('stifte');
   // pressing raises the pin; losing focus pauses without a mistake
   const k=await p.locator('#mbox .vsl canvas').boundingBox(),px=await p.evaluate(async()=>(await import(new URL('data/schloss/schloss-ansicht.mjs',document.baseURI))).kammerX(0,schlossSpiel.stand().p.stifte.length));await p.mouse.move(k.x+px*k.width/560,k.y+k.height*.55);await p.mouse.down();await p.waitForFunction(()=>schlossSpiel.stand().stifte[0].x>.02);await p.evaluate(()=>window.dispatchEvent(new Event('blur')));const x1=await p.evaluate(()=>schlossSpiel.stand().zeit);await p.waitForTimeout(250);A.equal(await p.evaluate(()=>schlossSpiel.stand().zeit),x1,'paused');await p.mouse.up();A.equal(await p.evaluate(()=>schlossSpiel.stand().fehler),0);await p.mouse.down();await p.mouse.up();
   // four mistakes jam the lock; nothing is booked, and the next try meets the same lock
   A.equal(await spiele('schlecht'),'verloren');A.equal(await zustand(),'verloren');A.deepEqual(await lage(),start);await p.locator('#mbox [data-vsl="nochmal"]').click();await warte();A.equal(await zustand(),'spielt');A.equal(await p.evaluate(()=>JSON.stringify(schlossSpiel.stand().p)),eins);
   A.equal(await spiele(),'offen');let n=await lage();A.deepEqual([n.l,n.tag,n.min-start.min,n.xp,n.trick,n.cu,n.items],[1,true,90,start.xp,false,start.cu,start.items]);A.match(await p.locator('#mbox .vsl-info').textContent(),/Lektion 1 von 3/);await passt('offen');
   await p.locator('#mbox [data-vsl="zurueck"]').click();A.equal(await p.evaluate(()=>erzaehlt.length),1);A.match(await p.evaluate(()=>erzaehlt[0].text),/mit eigener Hand geöffnet/);
   await schule();A.equal(await p.locator('#mbox [data-a="schlossLektion"]').count(),0,'one lesson a day');await p.evaluate(()=>{closeModal();schlossLektion()});A.equal(await p.evaluate(()=>$('#modal').classList.contains('on')),false);
   await laden();A.equal((await lage()).l,1);
   for(const l of [2,3]){await p.evaluate(()=>{S.day++;S.min=600;S.flags.gaSchule=0;S.loc='gosse';render()});await los();const m=await p.evaluate(()=>[schlossSpiel.stand().p.mech,schlossSpiel.stand().p.stifte.length]);A.deepEqual(m,[l,l+2]);A.equal(await spiele(),'offen');await p.locator('#mbox [data-vsl="zurueck"]').click()}
   n=await lage();A.deepEqual([n.l,n.trick,n.xp-start.xp],[3,true,40]);await schule();A.equal(await p.locator('#mbox [data-a="schlossUeben"]').count(),3);await p.locator('#mbox [data-a="schlossUeben"]').first().click();await warte();const vor=await lage();A.equal(await spiele(),'offen');A.deepEqual(await lage(),vor,'practice changes nothing');await p.locator('#mbox [data-vsl="zurueck"]').click();
   // the diced lesson still works
   await p.evaluate(()=>{const G=GA();delete G.tricks.schloss;G.prog.schloss=0;S.day++;S.min=600;S.flags.gaSchule=0;closeModal()});await los();await p.locator('#mbox [data-vsl="wuerfel"]').click();A.equal(await p.evaluate(()=>S.flags.gaSchule),1);A.match(await p.evaluate(()=>erzaehlt.at(-1).text),/Probe Fingerfertigkeit/);

   // ---- resonance locks: the key gives access, the circles open them
   await held('novize');const ort=(loc,o)=>p.evaluate(([loc,o])=>{S.loc=loc;S.scene={loc,ort:o,anwesend:[]};S.combat=null;erzaehlt.length=0;render()},[loc,o]);
   await ort('messing','Werkstatt der Prothesenmacher');A.deepEqual(await p.evaluate(()=>rc11ResonanceOptions()),[]);await p.evaluate(()=>{schlossSiegel('A23-MES-026-01')});A.equal(await p.evaluate(()=>$('#modal').classList.contains('on')),false,'no key, no lock');
   await p.evaluate(()=>{const it=makeItem('IX-A23',3);S.inv.items.push(it);it.placed=true;if(!VC_RC11.activeArmor(S.inv.items,'A23'))autoPlace(it);U.mc=null});A.equal(await p.evaluate(()=>rc11ResonanceOptions().length),1);
   const offen=()=>p.evaluate(()=>[...(S.rc11Locks?.opened||[])]),auf=async()=>{await p.evaluate(()=>modal(rc11ResonanceModal()));A.equal(await p.locator('#mbox [data-a="rc11ResonanceUse"]').count(),1);await p.locator('#mbox [data-a="schlossSiegel"]').click();await warte()};
   await auf();{const [m,k]=await p.evaluate(()=>[schlossSpiel.stand().p.magie,schlossSpiel.stand().p.kreise.map(k=>k.art)]);A.equal(m,2);A.equal(k[0],'gleichlauf');A.ok(['spiegel','gegenpol'].includes(k[1]))}await spiele('gut','kreis');A.deepEqual(await p.evaluate(()=>S.schloss.teil['A23-MES-026-01']),{kreise:1,stifte:[]});await p.waitForTimeout(150);await passt('kreis2');A.deepEqual(await offen(),[]);
   await laden();await ort('messing','Werkstatt der Prothesenmacher');await auf();A.equal(await p.evaluate(()=>schlossSpiel.stand().kreis),1,'solved circles stay solved after loading');
   A.equal(await spiele(),'offen');A.deepEqual(await offen(),['A23-MES-026-01']);A.equal(await p.evaluate(()=>S.schloss.teil['A23-MES-026-01']),undefined);await p.locator('#mbox [data-vsl="zurueck"]').click();A.match(await p.evaluate(()=>erzaehlt.at(-1).text),/Schloss geöffnet/);A.match(await p.evaluate(()=>rc11ResonanceDM()),/geöffnet/);
   const rev=await p.evaluate(()=>S.persist.revision);await p.evaluate(()=>schlossSiegel('A23-MES-026-01'));A.equal(await p.evaluate(()=>S.persist.revision),rev,'an open lock is not opened twice');
   // a round of another lock, or one that is not solved, opens nothing
   await ort('arkanum','Hextech-Werkstatt');await auf();A.equal(await p.evaluate(()=>schlossSpiel.stand().p.kreise.length),3);A.deepEqual(await p.evaluate(async()=>{const L=await import(new URL('data/schloss/schloss.mjs',document.baseURI)),id='A23-ARK-029-01',r=SCHLOSS_RAENGE[id];return[schlossEcht(L,{status:'offen',p:L.profil('x',r)},id,r),schlossEcht(L,{status:'spielt',p:L.profil(id,r)},id,r),schlossEcht(L,{status:'offen',p:L.profil(id,r)},id,r)]}),[false,false,true]);
   A.deepEqual(await p.evaluate(()=>schlossSpiel.stand().p.kreise.slice(0,2).map(k=>k.art)),['sphaere','waechter']);if(label!=='schmal'){await passt('sphaere');await spiele('gut','kreis');await p.waitForTimeout(200);await passt('waechter');A.equal(await spiele(),'offen');A.equal(await p.evaluate(()=>schlossSpiel.stand().fehler),0)}await laden();A.deepEqual((await offen()).includes('A23-MES-026-01'),true);

   // ---- what the hero brings along: talents show more, the rune scribe lowers a seal, the time spell costs mana, the seal breaker takes the outer circles
   if(label!=='schmal'){await held('novize');await ort('arkanum','Hextech-Werkstatt');
    await p.evaluate(()=>{const it=makeItem('IX-A23',3);S.inv.items.push(it);it.placed=true;if(!VC_RC11.activeArmor(S.inv.items,'A23'))autoPlace(it);U.mc=null;const h=H();h.mana=60;h.maxMana=60;h.cores.push('zeitschleife');h.talents={...h.talents,runenlesen:2};
     S.spellcraft={...S.spellcraft,personal:{...(S.spellcraft?.personal||{}),B:{schemaVersion:1,experimental:true,effectId:'pair:004:015',name:'Siegelbrecher',family:'structureFusion',rank:1,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g1'}}}});
    const brecher=await p.evaluate(()=>schlossBrecherZauber());A.equal(brecher?.rang,1);
    await p.evaluate(()=>modal(rc11ResonanceModal()));await passtModal();const m0=await p.evaluate(()=>H().mana);await p.locator('#mbox [data-a="schlossBrecher"]').click();await warte();A.equal(await p.evaluate(()=>H().mana),m0-brecher.kosten);A.equal(await p.evaluate(()=>schlossSpiel.stand().kreis),1,'the spell broke the outermost circle');A.deepEqual(await offen(),[]);
    A.match(await p.locator('#mbox .vsl-folge').textContent(),/Sphärensprung · Wächterbahn/);
    const m1=await p.evaluate(()=>H().mana);await p.locator('#mbox [data-vsl="zeit"]').click();A.equal(await p.evaluate(()=>H().mana),m1-4);A.ok(await p.evaluate(()=>schlossSpiel.stand().lupe>4));A.ok(await p.locator('#mbox [data-vsl="zeit"]').isDisabled());await p.waitForTimeout(250);await p.screenshot({path:out+label+'-zeit.png'});
    // as a rune scribe the same seal has two circles, the half finished one starts anew; a strong breaker opens it at once
    await p.evaluate(()=>{closeModal();H().profs={...H().profs,Runenschreiber:{lvl:4,xp:0}};modal(rc11ResonanceModal())});A.match(await p.locator('#mbox').textContent(),/für dich als Runenschreiber nur zwei/);await p.locator('#mbox [data-a="schlossSiegel"]').click();await warte();A.deepEqual(await p.evaluate(()=>[schlossSpiel.stand().p.magie,schlossSpiel.stand().kreis]),[2,0]);
    await p.evaluate(()=>{closeModal();S.spellcraft.personal.B.rank=2;H().mana=60;erzaehlt.length=0;modal(rc11ResonanceModal())});await p.locator('#mbox [data-a="schlossBrecher"]').click();A.ok((await offen()).includes('A23-ARK-029-01'));A.match(await p.evaluate(()=>erzaehlt.at(-1).text),/Siegelbrecher des Helden hat das Siegel zerbrochen/);
    // a foreign seal in the story: too strong for the spell, so the inner circles are played; giving up keeps the seal
    const fremd=async()=>{await p.evaluate(()=>{H().profs={};S.spellcraft.personal.B.rank=1;H().mana=60;erzaehlt.length=0;S.schloss.fremd={[schlossFremdOrt()]:{n:0,st:2,kreise:0}};const r=spellcraftStoryCast('B','Ich breche das Siegel der Truhe.',null);schlossFremdesSiegel(r)});await warte()};
    await fremd();A.deepEqual(await p.evaluate(()=>[schlossSpiel.stand().p.magie,schlossSpiel.stand().kreis]),[2,1]);await p.locator('#mbox [data-vsl="zurueck"]').click();A.match(await p.evaluate(()=>erzaehlt.at(-1).text),/Das Siegel hält/);
    await fremd();A.equal(await spiele(),'offen');await p.locator('#mbox [data-vsl="zurueck"]').click();A.match(await p.evaluate(()=>erzaehlt.at(-1).text),/Es zerbricht/);A.equal(await p.evaluate(()=>S.schloss.fremd[schlossFremdOrt()].n),1);await laden();A.equal(await p.evaluate(()=>S.schloss.fremd[schlossFremdOrt()].n),1)}

   // ---- test field: every combination opens, nothing is saved
   await held('knappe','admin_dev');A.equal(await p.evaluate(()=>devOffers().some(x=>x.includes('schlossTest'))),true);await p.evaluate(()=>schlossTest());A.equal(await p.locator('#mbox [data-a="schlossTest"]').count(),41);const s0=await p.evaluate(()=>JSON.stringify([S.schloss,S.rc11Locks,S.persist.revision,S.inv.items.length,S.min,H().xp,H().cu,H().hp,H().mana]));await p.locator('#mbox [data-v="11"]').click();await warte();A.equal(await spiele(),'offen');A.equal(await p.evaluate(()=>JSON.stringify([S.schloss,S.rc11Locks,S.persist.revision,S.inv.items.length,S.min,H().xp,H().cu,H().hp,H().mana])),s0);
   // ranks IV and V: on the phone every circle of rank V on its own and a whole rank IV lock with five pins; the other sizes play a selection
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   for(const [v,art] of [['k50','sphaere'],['k51','waechter'],['k52',null],['k53','gleichlauf'],['k54','labyrinth'],['44',null]].filter(([v])=>({handy:['k50','k51','k52','k53','k54','44'],schmal:['k54'],rechner:['k50','k52'],ipad:['k51','k54']})[label].includes(v))){await p.evaluate(()=>schlossTest());await p.locator('#mbox [data-v="'+v+'"]').click();await warte();if(art)A.equal(await p.evaluate(()=>schlossSpiel.stand().p.kreise[schlossSpiel.stand().kreis].art),art);if(v==='k54'){await p.waitForTimeout(200);await passt('labyrinth')}const t0=Date.now();A.equal(await spiele(),'offen',v);if(process.env.VC_LAUT)console.log(label,v,((Date.now()-t0)/1000).toFixed(1)+' s');A.equal(await p.evaluate(()=>schlossSpiel.stand().fehler),0,v);if(v==='k51')await p.screenshot({path:out+label+'-lauerer.png'})}
   // the stone itself is a button for the colour, and the space bar too
   await p.evaluate(()=>schlossTest('k53'));await warte();{const k=await p.locator('#mbox .vsl canvas').boundingBox();await p.mouse.click(k.x+k.width/2,k.y+k.height/2);await p.waitForTimeout(120);await p.keyboard.press('Space');await p.waitForTimeout(120);await p.evaluate(()=>{const cv=document.querySelector('#mbox .vsl canvas'),q=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:5,bubbles:true,cancelable:true,clientX:q.left+q.width*.9,clientY:q.top+q.height/2}))});await p.waitForTimeout(150);A.equal(await p.evaluate(()=>schlossSpiel.stand().k.farbe),2)}
   // with all talents, as a picture
   await p.evaluate(()=>{schlossTest('h');schlossTest('30')});await p.locator('#mbox .vsl[data-vsl-optik="3d"]').waitFor();await passt('gespuer');await p.evaluate(()=>{schlossTest('k52')});await warte();await p.waitForTimeout(200);await passt('lesen');await p.evaluate(()=>{U.schlossHilfen=false});
   A.equal(await p.evaluate(()=>JSON.stringify([S.schloss,S.rc11Locks,S.persist.revision,S.inv.items.length,S.min,H().xp,H().cu,H().hp,H().mana])),s0);
   A.deepEqual(errors,[]);console.log('PASS Schloss',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
