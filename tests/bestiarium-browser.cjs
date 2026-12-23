'use strict';
// Bestiarium Valcrestis I, rules in docs/buecher/INTEGRATIONSREGELN.md: the standard edition is
// offered at the booksellers only; reading, re-reading and reloading grant nothing but the read
// mark; no new creature, material or DM-only data reaches the player.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const ID='book-bestiarium-valcrestis.01-bestiae-silvestres';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="500" height="640"><rect width="500" height="640" fill="#dcc9a0"/></svg>';
  await page.route(u=>u.hostname!=='127.0.0.1',r=>r.request().url().startsWith('https://thumb.wikimedia.org/')?r.fulfill({contentType:'image/svg+xml',body:svg}):r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();window.slotB=U.slot||1});
  const at=(loc,ort)=>page.evaluate(([loc,ort,id])=>{S.loc=loc;S.scene={loc,ort};return libHere().some(h=>h.b.id===id)},[loc,ort,ID]);
  assert.equal(await at('gildenring','Gasse der Buchhändler'),true);
  for(const [l,o] of [['hain','Alter Jagdpavillon'],['arkanum','Bibliotheksgalerie'],['steinbezirk','Öffentliche Bibliothek']])assert.equal(await at(l,o),false,o);
  // Everything a reward could touch, except the read mark, the clock-independent view and save bookkeeping.
  const state=()=>page.evaluate(()=>JSON.stringify({h:H(),mats:S.mats,best:S.best,know:S.rc11Knowledge,flags:S.flags,quests:S.quests,sq:S.sq,log:S.log.length,mon:Object.keys(MON),mat:Object.keys(MATS)}));
  // Rendering after the move adds the location strip and the first save fills in default fields; take the baseline after both.
  await page.evaluate(async()=>{U.view='story';render();save();await flush()});
  const before=await state(),open=async()=>{await page.evaluate(id=>{U.view='story';render();return libOpen(id)},ID);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000})};
  await open();
  const r=await page.evaluate(()=>{const b=document.querySelector('#book'),t=b.textContent;return{n:U.book.manuscript.chapters.filter(c=>/^\d\d – /.test(c.title)).length,figs:[...b.querySelectorAll('figure.book-plate img')].filter(i=>/\.jpg$/.test(i.getAttribute('src'))).length,h3:b.querySelectorAll('h3').length,raw:/!\[|\]\(|https?:|###/.test(t),notes:/Vorläufige|noch zu ersetzen|proposal|unverified|Balance|Resistenz|Elementarschwäche|im Spiel|Kampfmechanik/i.test(t),mark:S.libRead}});
  assert.equal(r.n,16);assert.equal(r.figs,16);assert(r.h3>=80,'sub-headings: '+r.h3);assert.equal(r.raw,false);assert.equal(r.notes,false,'no editorial or DM-only data');
  assert.deepEqual(Object.keys(r.mark),[ID]);assert.equal(await state(),before,'reading grants nothing');
  const day=r.mark[ID];await page.evaluate(async()=>{S.day+=1;U.view='story';render();save();await flush()});const later=await state();await open();
  assert.equal(await page.evaluate(id=>S.libRead[id],ID),day,'read mark is set once');assert.equal(await state(),later,'re-reading grants nothing');
  const xp=await page.evaluate(()=>[H().xp,JSON.stringify(H().skills)]),slot=await page.evaluate(async()=>{U.view='story';render();save();await flush();return window.slotB});
  await page.waitForFunction(()=>!saving&&!dirty);await page.reload();
  await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>libAllowed()); // books stay closed while the turn after loading runs
  await open();
  assert.deepEqual(await page.evaluate(()=>[H().xp,JSON.stringify(H().skills)]),xp,'nothing after reload');assert.deepEqual(await page.evaluate(()=>Object.keys(S.libRead)),[ID]);
  assert.deepEqual(errors,[]);
  if(process.env.SHOT){for(let i=0;i<40;i++){if(await page.locator('.folio-field:not(.folio-measure):not([hidden]) figure').count())break;await page.locator('[data-folio-nav="next"]').click();await page.waitForTimeout(700)}await page.screenshot({path:process.env.SHOT})}
  console.log('Bestiarium I: nur beim Buchhändler, 16 Tafeln, Lesen ohne Belohnung, Wiederlesen und Laden neutral');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
