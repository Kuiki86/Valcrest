'use strict';
// Supplements to the travel guide: found after the ordinary volume, puzzle in the existing puzzle window
// (order, sequence, word), last chapter only after the solution and, for two of them, at a second place;
// one echo, once, also after reload; the adult one only with the adult mode; no narrator call.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const B='data/books/bibliotheca-valcrestis/',M=JSON.parse(fs.readFileSync(B+'special-editions.json','utf8')),L=M.editions.filter(e=>e.raetsel),REG=fs.readFileSync('data/locations/registry.json','utf8');
const ORT={'kir-glaubenslehren':['tempel','Bibliothek der Glaubenslehren'],'kir-samtener-schleier':['tempel','Der Samtene Schleier'],'krh-koenigliches-museum':['kronhuegel','Königliches Museum'],'ark-turmbibliothek':['arkanum','Turmbibliothek'],'haf-kartenhaus':['hafen','Kartenhaus der Kapitäne'],'haf-ertrunkener-koenig':['hafen','Taverne zum Ertrunkenen König'],'tie-archiv-der-alten':['tiefe','Archiv der Alten']};
(async()=>{
 assert.equal(L.length,5);
 for(const e of L){
  const t=fs.readFileSync(B+e.file,'utf8')+e.loesung.text+e.afterword.text+e.raetsel.falsch;
  assert.doesNotMatch(t,/\bEcho|Prozent|%|Initiative|Rüstungsklasse|Belohnung|im Spiel|registriert|Interaktion|KIR-|TIE-|HAF-/,e.id);
  for(const l of [e.locationId,e.zielId].filter(Boolean)){const o=M.locations.find(x=>x.id===l);assert(REG.includes('"'+o.sublocationId+'"'),l);assert(new RegExp(o.scenePattern,'i').test(ORT[l][1]),l)}
 }
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),errors=[];
  page.on('framenavigated',f=>{if(f===page.mainFrame())console.log('Seite geladen:',f.url())}); // on 31.12.2026 the page was once left in mid-test, reason unknown
  page.on('pageerror',e=>errors.push(e.message));await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  const setup=()=>page.evaluate(()=>{tutOpen=()=>{};window.dmN=0;dm=()=>{window.dmN++}});
  await setup();await page.evaluate(()=>{newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};window.dmN=0});
  await page.waitForFunction(()=>!!libEditions);
  const at=l=>page.evaluate(([loc,ort])=>{S.loc=loc;S.scene={loc,ort};U.view='story';render();return {pick:libPick(),dm:libDM({kind:'free',text:'Ich suche nach Büchern.'})}},ORT[l]);
  const bereit=id=>page.waitForFunction(id=>U.book?.id===id&&!U.book.loading&&document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',id,{timeout:20000});
  const open=async id=>{await page.evaluate(id=>{U.view='story';render();return libOpen(id)},id);await bereit(id)};
  const kapitel=()=>page.evaluate(()=>U.book.manuscript.chapters.map(c=>c.id+'|'+c.title)),next=page.locator('[data-folio-nav="next"]');
  const lesen=async()=>{await page.locator('[data-folio-nav="contents"]').click();while(await next.isEnabled())await next.click()};
  const echos=()=>page.evaluate(()=>[...new Set([...H().echoes,...(H().echoBook||[])])]);
  const finish=page.locator('[data-a="libFinish"]'),los=page.locator('[data-a="libRaetsel"]'),shot=async n=>{if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-'+n+'.png'})};
  const rumor=e=>page.locator('[data-lib-status]').filter({hasText:e.rumor}).count();
  // Without the adult mode the supplement that leads to the Velvet Veil does not exist.
  const reif=L.find(e=>e.ab18);await open(reif.titleId);assert.equal(await rumor(reif),0);assert.equal((await at(reif.locationId)).pick.includes(reif.id),false);
  await page.evaluate(()=>{S.mature=true;H().echoes=[];H().echoBook=[];});
  for(const [nr,e] of L.entries()){
   await page.setViewportSize(nr%2?{width:1280,height:800}:{width:390,height:844});
   await page.evaluate(t=>{delete S.libRead[t];H().echoes=[]},e.titleId); // a free slot, so no exchange window opens
   assert.equal((await at(e.locationId)).pick.includes(e.id),false,'ordinary volume first');
   await open(e.titleId);assert.equal(await rumor(e),1);
   const f=await at(e.locationId);assert.equal(f.pick[0],e.id);assert.match(f.dm,/versteckte Beilage/);assert(!/Echo/.test(f.dm));
   if(e.zielId&&e.zielId!=='kir-samtener-schleier')assert.equal((await at(e.zielId)).pick.includes(e.id),false,'second place only after the solution');
   await at(e.locationId);await open(e.id);
   const k0=await kapitel();assert(!k0.some(k=>/^(loesung|nachwort)/.test(k)));assert.equal((await page.locator('#book').textContent()).includes(e.afterword.title),false);
   assert.equal(await los.isDisabled(),true,'read first');assert.equal(await finish.count(),0);
   await page.evaluate(()=>{libRaetsel();libFinish()});assert.equal(await page.evaluate(()=>!!U.pz),false);
   await shot(nr+'-titel');await lesen();assert.equal(await los.isEnabled(),true);
   const xp=await page.evaluate(()=>H().xp);await los.click();await page.waitForSelector('#modal.on.pz');
   assert.equal(await page.locator('#modal [data-v="umweg"]').count(),0);
   // A wrong answer costs nothing and answers in the words of the book.
   const st=e.raetsel.st,waehle=async t=>page.locator('#modal .pz-o').filter({hasText:new RegExp('^'+t+'$')}).click();
   await waehle(st[0].o[0]);await shot(nr+'-raetsel');await page.locator('[data-a="pzCheck"]').click();assert.equal(await page.locator('#modal .pz-msg').innerText(),e.raetsel.falsch);
   // Later: the window closes, the book stays, the puzzle is still open.
   await page.locator('[data-a="pzLater"]').click();await bereit(e.id);await los.click();await page.waitForSelector('#modal.on.pz');
   for(const s of st){if(s.u==='text'){await page.locator('#pzIn').fill(s.s);await page.locator('[data-a="pzCheck"]').click()}else{for(const t of s.a[0].split('|'))await waehle(t);await page.locator('[data-a="pzCheck"]').click()}}
   await page.waitForFunction(()=>!document.querySelector('#modal').classList.contains('on')&&U.book?.manuscript?.chapters.some(c=>c.id==='loesung'));await bereit(e.id);
   assert.match(await page.locator('.folio-field:not(.folio-measure):not([hidden])').allInnerTexts().then(x=>x.join(' ')),/Die Lösung/,'the book opens at the solution');await shot(nr+'-loesung');
   assert((await page.evaluate(()=>H().xp))>=xp);assert.equal(await page.evaluate(()=>window.dmN),0,'no narrator call');assert.equal((await echos()).includes(e.rewards[0].id),false,'the solution alone gives no echo');
   if(e.zielId){
    assert.equal((await kapitel()).some(k=>/^nachwort/.test(k)),false);assert.equal(await page.locator('[data-lib-status]').innerText(),e.spur);assert.equal(await finish.count(),0);
    await page.evaluate(()=>libFinish());assert.equal((await echos()).includes(e.rewards[0].id),false);
    if(e.entdeckt)assert(await page.evaluate(id=>S.locationKnowledge.discovered.includes(id)&&!!S.mapDiscovery[id],e.entdeckt),'the secret place is on the map now');
    assert.equal((await at(e.locationId)).pick.includes(e.id),false);assert((await at(e.zielId)).pick.includes(e.id),'offered at the second place');await open(e.id);
   }
   assert.equal((await kapitel()).at(-1),'nachwort|'+e.afterword.title);assert.equal(await finish.isDisabled(),true);
   await lesen();assert.equal(await finish.isEnabled(),true);await shot(nr+'-ende');await finish.click();
   assert.equal(await page.evaluate(()=>U.view),'story');assert((await echos()).includes(e.rewards[0].id));
   assert.equal((await at(e.zielId||e.locationId)).pick.includes(e.id),false,'no longer offered');
   const vor=await page.evaluate(()=>[H().xp,H().echoes.length]);await open(e.id);assert.equal(await finish.isDisabled(),true);assert.equal(await los.count(),0);
   await page.evaluate(()=>{libFinish();libRaetsel()});assert.deepEqual(await page.evaluate(()=>[H().xp,H().echoes.length]),vor,'only once');
  }
  // Reload: solved stays solved, nothing is granted again.
  const slot=await page.evaluate(()=>U.slot||1),vor=await page.evaluate(()=>[H().xp,H().echoes.length]);
  await page.evaluate(async()=>{U.view='story';render();save();await flush()});await page.waitForFunction(()=>!saving&&!dirty);await page.reload();await setup();
  await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>libAllowed()&&!!libEditions);
  for(const e of L){await open(e.id);assert.equal((await kapitel()).at(-1),'nachwort|'+e.afterword.title);await page.evaluate(()=>libFinish())}
  assert.deepEqual(await page.evaluate(()=>[H().xp,H().echoes.length]),vor);
  // Free text in the story solves it as well.
  const frei=await page.evaluate(()=>{const e=Object.values(libEditions.by).find(b=>b.ed.raetsel?.i==='BB-03');for(const [k,x] of Object.entries(S.pz.i))if(x.v==='BB-03')delete S.pz.i[k];const x=pzNew({kan:'BB-03'},[]);const a=pzFree({kind:'free',text:'Wanderer, Ausgang, Gekerbter Stern'});return {st:S.pz.i[x.id].st,t:a.text,g:libEdGeloest(e)}});
  assert.equal(frei.st,'geloest');assert.equal(frei.g,true);assert.match(frei.t,/erfinde keinen Fund/);
  assert.deepEqual(errors,[]);
  console.log('Beilagen: fünf Rätsel im Rätselfenster, zweiter Fundort, je ein Echo, einmal, 18+ nur auf Wunsch');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
