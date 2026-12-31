'use strict';
// The harbour table „Der Ertrunkene König" and its prize: stake leaves the purse with the first throw, a reload brings
// nothing back, a win from 5 silver offers money or the special edition of the travel guide. The edition is won once,
// lies in the backpack, and only read to the end gives Gassenwissen +1 (once) and, for adults, the Velvet Veil on the map.
const assert=require('node:assert/strict');const {chromium}=require('playwright');
const ID='sonderausgabe-wege-und-orte-valcrestis.01-kirchenviertel',BAND='book-wege-und-orte-valcrestis.01-kirchenviertel';
(async()=>{const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await page.goto('http://127.0.0.1:8765/index.html');
  const setup=()=>page.evaluate(()=>{tutOpen=()=>{};window.dmN=0;dm=()=>{window.dmN++};window.wurf=[];const alt=Math.random;Math.random=()=>window.wurf.length?(window.wurf.shift()-.5)/6:alt()}),shot=n=>process.env.SHOT?page.screenshot({path:process.env.SHOT+'-'+n+'.png'}):0;
  await setup();await page.evaluate(()=>{newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};S.loc='hafen';S.min=720;H().cu=2000;S.log=[];U.view='story';render()});await page.waitForFunction(()=>!!libEditions);
  const karte=page.locator('.offers [data-a="ht"]'),k=v=>page.locator('#mbox [data-a="ht"][data-v="'+v+'"]'),cu=()=>page.evaluate(()=>H().cu),st=()=>page.evaluate(()=>S.hafentisch?.st||null),wirf=w=>page.evaluate(w=>{window.wurf=w},w),sagt=()=>page.locator('.ht-sagt').innerText();
  // the bank is fair about its rules, and the house keeps a small edge
  const quote=await page.evaluate(()=>{let g=0;const N=40000,w=()=>1+rnd(6);for(let i=0;i<N;i++){let s=0;while(s<=12)s+=w();if(htSieg(s,htSumme(htBank(w))))g++}return[g/N,htSieg(15,15),htSieg(16,17),htSieg(13,12),htSieg(12,16)]});assert(quote[0]>.4&&quote[0]<.5,'win rate '+quote[0]);assert.deepEqual(quote.slice(1),[false,false,true,true]);
  assert.equal(await karte.count(),0,'by day the back room is closed');await page.evaluate(()=>{S.min=1200;render()});assert.equal(await karte.count(),1);await page.evaluate(()=>{S.loc='gosse';render()});assert.equal(await karte.count(),0);await page.evaluate(()=>{S.loc='hafen';render()});
  // the ordinary volume knows the rumour, not the secret; the edition cannot be found or opened unowned
  await page.evaluate(id=>libOpen(id),BAND);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1');assert.match(await page.locator('[data-lib-status]').innerText(),/Ertrunkenen König/);
  assert.equal(await page.evaluate(id=>{U.view='story';S.scene={loc:'hafen',ort:'Taverne zum Ertrunkenen König'};render();return libPick().includes(id)},ID),false);
  await page.evaluate(id=>libOpen(id),ID);assert.match(await page.locator('#app,main').first().innerText(),/konnte nicht geladen werden/);await page.evaluate(()=>{U.view='story';U.book=null;render()});
  // drowned
  await page.evaluate(()=>{window.dmN=0});await karte.click();await shot('start');assert.equal(await k('einsatz:250').getAttribute('aria-pressed'),'true');await k('los').click();assert.equal(await cu(),1750);assert.equal(await k('halt').isDisabled(),true);
  await wirf([6,6,5]);for(let i=0;i<3;i++)await k('wurf').click();assert.match(await sagt(),/Ertrunken/);assert.equal(await cu(),1750);assert.equal(await st(),null);await shot('ertrunken');
  // lost against the bank, tie included
  await wirf([6,6,6,6]);await k('los').click();await k('wurf').click();await k('wurf').click();await shot('zug');await k('halt').click();assert.match(await sagt(),/Gleichstand/);assert.equal(await cu(),1500);
  // small stake: money only
  await k('einsatz:50').click();await wirf([6,6,2,6,6]);await k('los').click();for(let i=0;i<3;i++)await k('wurf').click();await k('halt').click();assert.match(await sagt(),/Gewonnen/);assert.equal(await st(),null);assert.equal(await cu(),1550);
  // the round survives a reload in the middle, the stake stays paid
  await k('einsatz:250').click();await wirf([6,6]);await k('los').click();await k('wurf').click();await k('wurf').click();assert.equal(await cu(),1300);
  assert.equal(await page.evaluate(()=>window.dmN),0,'no narrator call at the table');
  const laden=async()=>{const slot=await page.evaluate(async()=>{save();await flush();return U.slot||1});await page.waitForFunction(()=>!saving&&!dirty);await page.reload();await setup();await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>libAllowed()&&!!libEditions)};
  await laden();assert.equal(await cu(),1300);await karte.click();assert.match(await sagt(),/steht bei 12/);
  // exactly 15 stands by itself; first the money, then in a second win the book
  await wirf([3,6,6]);await k('wurf').click();assert.equal(await st(),'preis');await shot('preis');await k('geld').click();assert.equal(await cu(),1800);assert.equal(await page.evaluate(()=>S.libOwned),undefined);
  await wirf([6,6,3,6,6]);await k('los').click();for(let i=0;i<3;i++)await k('wurf').click();await laden();await karte.click();assert.equal(await st(),'preis','the choice survives a reload');await k('buch').click();assert.equal(await cu(),1800,'the stake comes back');
  assert.deepEqual(await page.evaluate(id=>[!!S.libOwned[id],S.dinge.filter(d=>d.buch===id).length,S.log.filter(e=>e.books?.includes(id)).length],ID),[true,1,1]);
  // owned: from now on only money
  await wirf([6,6,3,6,6]);await k('los').click();for(let i=0;i<3;i++)await k('wurf').click();assert.equal(await st(),null);assert.equal(await cu(),2050);await k('weg').click();
  // from the backpack into the book
  const gw=()=>page.evaluate(()=>permSk('Gassenwissen')),vor=await gw();
  await page.evaluate(()=>{const m=dingModal({v:S.dinge.find(d=>d.buch).id});modal(m)});await page.locator('#mbox [data-a="dingLesen"]').click();
  const bereit=()=>page.waitForFunction(id=>U.book?.id===id&&document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',ID),titel=()=>page.evaluate(()=>U.book.manuscript.chapters.map(c=>c.title)),fertig=page.locator('[data-a="libFinish"]'),next=page.locator('[data-folio-nav="next"]');
  const lesen=async()=>{await page.locator('[data-folio-nav="contents"]').click();while(await next.isEnabled())await next.click()};
  await bereit();assert.equal((await titel()).some(t=>/Samtene/.test(t)),false,'without the adult mode the entry is missing');assert.equal((await titel()).at(-1),'Am Rand, in anderer Tinte');assert.match(await page.locator('#book,.folio-reader').first().textContent(),/Sonderausgabe|Kirchenviertel/);
  assert.equal(await fertig.isDisabled(),true);await page.evaluate(()=>libFinish());assert.equal(await gw(),vor);// headings in brown ink on the paper, and sideways on a phone the book is one wide sheet instead of plain text
  assert.equal(await page.evaluate(()=>{const c=getComputedStyle(document.querySelector('.folio-field:not(.folio-measure) h1')).color.match(/\d+/g).map(Number);return c[0]+c[1]+c[2]<300}),true);
  await page.setViewportSize({width:740,height:340});await page.waitForFunction(()=>{const r=document.querySelector('[data-folio-reader]');return r.dataset.folioReady==='1'&&r.querySelector('.folio-stage').dataset.mode==='wide'});assert.equal(await page.evaluate(()=>{const f=document.querySelector('.folio-field:not(.folio-measure):not([hidden])').getBoundingClientRect(),k=document.querySelector('[data-a="libFinish"]').getBoundingClientRect(),b=document.querySelector('.folio-stage').getBoundingClientRect();return f.width>500&&k.top>=b.bottom-1&&k.right<=innerWidth}),true);
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.folio-stage').dataset.mode==='single'&&document.querySelector('[data-folio-reader]').dataset.folioReady==='1');
  await lesen();await shot('buch');await fertig.click();
  assert.equal(await gw(),vor+1);assert.equal(await page.evaluate(()=>!!S.mapDiscovery?.['KIR-002']||libGateOpen('KIR-002')),false);await shot('danach');
  // once only, also after a reload
  await laden();assert.equal(await gw(),vor+1);await page.evaluate(id=>libOpen(id),ID);await bereit();assert.equal(await fertig.isDisabled(),true);await page.evaluate(()=>libFinish());assert.equal(await gw(),vor+1);assert.match(await page.locator('[data-lib-status]').innerText(),/dauerhaft \+1/);
  // adult mode later: the entry appears, the place is on the map, no invitation comes with it
  await page.evaluate(()=>{U.view='story';U.book=null;S.mature=true;render()});await page.evaluate(id=>libOpen(id),ID);await bereit();assert((await titel()).includes('12. Der Samtene Schleier'));
  assert.deepEqual(await page.evaluate(()=>[libGateOpen('KIR-002'),!!S.mapDiscovery['KIR-002'],!!S.perm?.schleier]),[true,true,false]);
  await page.evaluate(id=>{U.view='story';U.book=null;render();return window.offen=libOpen(id)},BAND);await page.waitForFunction(id=>U.book?.id===id&&document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',BAND);assert.equal((await titel()).some(t=>/Samtene/.test(t)),false,'the ordinary volume never names it');
  // adult from the start: both at once
  await page.evaluate(id=>{U.view='story';U.book=null;newGame({name:'Zwei',gender:'m',origin:'knappe',mature:true,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};U.view='story';htBuchGeben();render();return window.offen=libOpen(id)},ID);await bereit();const v2=await gw();await lesen();await fertig.click();
  assert.deepEqual(await page.evaluate(()=>[libGateOpen('KIR-002'),!!S.mapDiscovery['KIR-002'],S.log.at(-1).chips.length]),[true,true,2]);assert.equal(await gw(),v2+1);
  assert.deepEqual(errors,[]);
  console.log('Hafentisch: Würfeln, Wahl zwischen Geld und Buch, Neuladen, Gassenwissen +1 einmal, Schleier nur für Erwachsene. Siegquote '+(quote[0]*100).toFixed(1)+' %');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
