'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H06 Unterricht und Gefallen',async(page,click,reload)=>{
 page.setDefaultTimeout(5000);
 await page.waitForFunction(()=>!U.expAutoP);
 const setup=await page.evaluate(()=>{
  S.inv.items=[];give('H06');S.loc='arkanum';S.day=3;
  // Keine zufälligen Waren. Unterricht muss auch bei leerem Laden funktionieren.
  S.shops.arkanum=[];
  S.haggle={arkanum:{day:S.day,pct:10}};
  const h=H();h.util={};h.cu=UTILPRICE;h.mats.staub=1;
  const blocked=rc39Lessons().length;
  h.mats.staub=2;
  const [lesson]=rc39Lessons();window.skill=lesson.k;
  h.cu--;rc39Lesson(lesson.key);h.cu++;
  modal(shopModal());
  return [blocked,!!S.rc11Narrative?.offers];
 });
 assert.deepEqual(setup,[0,false]);
 const expand=()=>page.locator('#mbox summary').filter({hasText:'Andere Möglichkeiten'}).click();
 await expand();
 await page.evaluate(()=>{
  const original=shopModal;
  window.previewRenders=0;
  shopModal=(...args)=>{window.previewRenders++;return original(...args)};
 });
 await click('rc39Lesson');
 assert.equal(await page.evaluate(()=>window.previewRenders),0);
 assert.equal(await page.evaluate(()=>rc39OfferPanel()),'');
 await click('learnUtil');
 assert.deepEqual(await page.evaluate(()=>[H().cu,H().mats.staub,H().util[skill],!!rc39OfferContext().entry.lesson]),[0,0,1,false]);
 assert.deepEqual(await page.evaluate(()=>{
  const h=H();h.cu=UTILUP;h.level=2;h.mats.splitter=1;
  const blocked=rc39Lessons().length;
  h.level=3;S.day++;S.haggle.arkanum.day=S.day;
  modal(shopModal());return [blocked,rc39Lessons().length];
 }),[0,1]);
 await expand();await click('rc39Lesson');await click('upUtil');
 assert.deepEqual(await page.evaluate(()=>[H().cu,H().mats.splitter,H().util[skill]]),[0,0,2]);
 await page.evaluate(()=>{
  window.nextDay=()=>{S.day++;S.haggle.arkanum.day=S.day;modal(shopModal())};
  window.answer='bad';window.calls=0;
  getSample=async()=>async prompt=>{
   calls++;
   const o=JSON.parse(prompt.split('\nSchema ')[1].split('\nDaten ')[0]).rc11_observation;
   if(answer==='stale')S.haggle.arkanum.pct=-10;
   return {text:JSON.stringify({gold:9999,rc11_observation:{...o,status:answer==='no'?'blocked':'observed',
    note:answer==='no'?'ABGELEHNT':answer==='bad'?'Vielleicht':'ZUGESTIMMT'}})};
  };
  nextDay();
 });
 const open=async()=>{await expand();await click('rc39Favor');await page.fill('#rc39FavorText','Bücher sortieren')};
 const send=async()=>{await page.click('#rc39FavorSend');await page.waitForFunction(()=>!document.querySelector('#rc39FavorSend')?.disabled)};
 await open();await send();
 assert.equal(await page.evaluate(()=>!!rc39OfferContext().entry),false);
 await page.evaluate(()=>{answer='stale'});await send();
 assert.equal(await page.evaluate(()=>S.rc11Narrative.offers.some(x=>x.day===S.day)),false);
 await page.evaluate(()=>{S.haggle.arkanum.pct=10;answer='no'});await send();
 assert.match(await page.innerText('#mbox'),/Gefallen abgelehnt/);
 assert.equal(await page.locator('#rc39FavorSend').count(),0);
 await page.evaluate(()=>{nextDay();answer='yes'});await open();await send();
 assert.match(await page.innerText('#mbox'),/Gefallen angenommen/);
 assert.deepEqual(await page.evaluate(()=>{
  const active=()=>rc39ReminderDM({kind:'free'}).includes('Bücher sortieren');
  S.talk={n:MERCH[S.loc][0]};const known=active();S.talk=null;
  return [known,active(),H().cu,calls,S.rc11Narrative.offers.length];
 }),[true,false,0,4,1]);
 await reload();await page.waitForFunction(()=>!U.busy);
 assert.equal(await page.evaluate(()=>rc39OfferContext()?.entry?.favor),'Bücher sortieren');
}).catch(e=>{console.error(e);process.exitCode=1});
