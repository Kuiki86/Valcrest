'use strict';
// Bestiarium Valcrestis I-VIII, rules in docs/buecher/INTEGRATIONSREGELN.md: the volumes are offered
// at the booksellers and at one matching place; reading, re-reading and reloading grant nothing but
// the read mark; no new creature, material or DM-only data reaches the player. Every entry shows the
// author's plate with its own number, and no plate is cut in half.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const ID='book-bestiarium-valcrestis.01-bestiae-silvestres';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const fremd=[];await page.route(u=>u.hostname!=='127.0.0.1',r=>{if(r.request().resourceType()==='image')fremd.push(r.request().url());return r.abort()});
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();window.slotB=U.slot||1});
  const at=(loc,ort)=>page.evaluate(([loc,ort,id])=>{S.loc=loc;S.scene={loc,ort};return libHere().some(h=>h.b.id===id)},[loc,ort,ID]);
  assert.equal(await at('gildenring','Gasse der Buchhändler'),true);
  for(const [l,o] of [['hain','Alter Jagdpavillon'],['arkanum','Bibliotheksgalerie'],['steinbezirk','Öffentliche Bibliothek']])assert.equal(await at(l,o),false,o);
  const bands=(loc,ort)=>page.evaluate(([loc,ort])=>{S.loc=loc;S.scene={loc,ort};return libHere().filter(h=>h.b.s==='bestiarium-valcrestis').map(h=>h.b.n).join(' ')},[loc,ort]);
  for(const [l,o,want] of [['gildenring','Gasse der Buchhändler','I II III IV V VI VII VIII'],['hain','Pilzhöhlen','II'],['tiefe','Unterirdischer Pilzwald','II'],['hafen','Kartenhaus der Kapitäne','III'],['kronhuegel','Falknerei der Krone','IV'],['hafen','Haus der Entdecker','V'],['arkanum','Menagerie der Wunderwesen','VI'],['gildenring','Gildenmuseum','VII'],['gildenring','Auktionshaus der Kuriositäten','VIII'],['kronhuegel','Kaiserliches Museum','VIII'],['arkanum','Bibliotheksgalerie','']])assert.equal(await bands(l,o),want,o);
  // Everything a reward could touch, except the read mark, the clock-independent view and save bookkeeping.
  const state=()=>page.evaluate(()=>JSON.stringify({h:H(),mats:S.mats,best:S.best,know:S.rc11Knowledge,flags:S.flags,quests:S.quests,sq:S.sq,log:S.log.length,mon:Object.keys(MON),mat:Object.keys(MATS)}));
  // Rendering after the move adds the location strip and the first save fills in default fields; take the baseline after both.
  await page.evaluate(async()=>{U.view='story';render();save();await flush()});
  const before=await state(),open=async()=>{await page.evaluate(id=>{U.view='story';render();return window.offen=libOpen(id)},ID);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000})};
  await open();
  const r=await page.evaluate(()=>{const b=document.querySelector('#book'),t=b.textContent;return{n:U.book.manuscript.chapters.filter(c=>/^\d\d – /.test(c.title)).length,figs:[...b.querySelectorAll('figure.book-plate.gemalt img')].filter(i=>/^assets\/bestiarium\/01_\d\d\.webp$/.test(i.getAttribute('src'))).length,h3:b.querySelectorAll('h3').length,raw:/!\[|\]\(|https?:|###/.test(t),notes:/Vorläufige|noch zu ersetzen|proposal|unverified|Balance|Resistenz|Elementarschwäche|im Spiel|Kampfmechanik/i.test(t),mark:S.libRead}});
  assert.equal(r.n,16);assert.equal(r.figs,16);assert(r.h3>=80,'sub-headings: '+r.h3);assert.equal(r.raw,false);assert.equal(r.notes,false,'no editorial or DM-only data');
  assert.deepEqual(Object.keys(r.mark),[ID]);assert.equal(await state(),before,'reading grants nothing');
  const day=r.mark[ID];await page.evaluate(async()=>{S.day+=1;U.view='story';render();save();await flush()});const later=await state();await open();
  assert.equal(await page.evaluate(id=>S.libRead[id],ID),day,'read mark is set once');assert.equal(await state(),later,'re-reading grants nothing');
  const xp=await page.evaluate(()=>[H().xp,JSON.stringify(H().skills)]),slot=await page.evaluate(async()=>{U.view='story';render();save();await flush();return window.slotB});
  await page.waitForFunction(()=>!saving&&!dirty);await page.reload();
  await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>libAllowed()); // books stay closed while the turn after loading runs
  await open();
  assert.deepEqual(await page.evaluate(()=>[H().xp,JSON.stringify(H().skills)]),xp,'nothing after reload');assert.deepEqual(await page.evaluate(()=>Object.keys(S.libRead)),[ID]);
  // The other volumes: complete, without DM-only or editorial data, neutral, every plate whole on its page.
  const ids=await page.evaluate(()=>LIB_BOOKS.filter(b=>b.s==='bestiarium-valcrestis').map(b=>b.id));assert.equal(ids.length,8);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
   await page.setViewportSize(viewport);
   for(const [i,id] of ids.entries()){
    await page.evaluate(async()=>{U.view='story';render();save();await flush()});const vorher=await state();
    await page.evaluate(id=>libOpen(id),id);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000});
    const b=await page.evaluate(()=>{const b=document.querySelector('#book');return{titel:U.book.manuscript.chapters.map(c=>c.title).filter(t=>/^\d\d – /.test(t)),tafeln:[...b.querySelectorAll('figure.book-plate.gemalt img')].map(i=>[i.alt,i.getAttribute('src')]),roh:/!\[|\]\(|https?:|###|Abbildung: Tafel/.test(b.textContent),intern:(b.textContent.match(/Spielleitung|\bDM\b|Loot|Spawn|\bBoss|Freigabe|Kampfwert|Quest|fiktiv|Vorschlag|Freischalt|Belohnung|Talentimpuls|Findelkind|Steinbogen/)||[''])[0]}});
    assert.equal(b.titel.length,16,id);assert.equal(b.roh,false,id);assert.equal(b.intern,'',id+' DM-only data');
    const n=String(i+1).padStart(2,'0');assert.deepEqual(b.tafeln,b.titel.map(t=>[t.slice(5),'assets/bestiarium/'+n+'_'+t.slice(0,2)+'.webp']),id);
    let seen=0;const total=await page.evaluate(()=>+document.querySelector('[data-folio-reader]').dataset.folioPages);
    for(let k=0;k<total;k++){
     await page.waitForFunction(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure.gemalt img')].every(i=>i.complete&&i.naturalWidth));
     const f=await page.evaluate(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure.gemalt')].map(e=>{const a=e.getBoundingClientRect(),b=e.closest('.folio-flow').getBoundingClientRect(),i=e.querySelector('img').getBoundingClientRect();return a.bottom<=b.bottom+1&&a.top>=b.top-1&&i.width>60&&i.height>60&&Math.abs(i.width/i.height-1)<.25?'ok':JSON.stringify([a.top,a.bottom,b.top,b.bottom,i.width,i.height])}));
     seen+=f.length;assert(f.every(x=>x==='ok'),id+' plate cut off, page '+k+' '+f);
     if(process.env.SHOT&&f.length&&seen<3)await page.screenshot({path:process.env.SHOT+'-'+viewport.width+'-'+n+'.png'});
     if(await page.locator('[data-folio-nav="next"]').isDisabled())break;await page.locator('[data-folio-nav="next"]').click();
    }
    assert.equal(seen,16,id+' plates shown');
    await page.evaluate(()=>{U.view='story';render()});assert.equal(await state(),vorher,id+' reading grants nothing');
   }
  }
  assert.deepEqual(fremd,[],'every plate lies in the game itself');
  assert.deepEqual(errors,[]);
  console.log('Bestiarium I–VIII: Fundorte, 128 Tafeln, keine Spielleitungsdaten, Lesen, Wiederlesen und Laden ohne Belohnung');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
