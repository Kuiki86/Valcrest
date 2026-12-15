'use strict';
// Run with RC39_IPAD=1 for WebKit touch. No live model or external requests.
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H06 Drehung',async(page,click,reload,press)=>{
 const start=page.viewportSize();
 const turn=async size=>{
  await page.setViewportSize(size);
  await page.waitForFunction(wide=>matchMedia('(orientation: landscape)').matches===wide,size.width>size.height);
  assert.equal(await page.evaluate(()=>{
   const box=document.querySelector('#mbox');
   return box.scrollWidth<=box.clientWidth+1&&box.getBoundingClientRect().width<=innerWidth+1;
  }),true);
 };
 await page.waitForFunction(()=>!U.expAutoP);
 await page.evaluate(()=>{
  S.inv.items=[];give('H06');S.loc='arkanum';S.day=3;
  S.shops.arkanum=[];S.haggle={arkanum:{day:S.day,pct:10}};
  window.calls=0;
  getSample=async()=>async prompt=>{
   const o=JSON.parse(prompt.split('\nSchema ')[1].split('\nDaten ')[0]).rc11_observation;
   calls++;
   return new Promise(resolve=>{window.finish=()=>resolve({text:JSON.stringify({
    rc11_observation:{...o,status:'observed',note:'ZUGESTIMMT'}
   })})});
  };
  modal(shopModal());
 });
 const open=async()=>{
  await press(page.locator('#mbox summary').filter({hasText:'Andere Möglichkeiten'}));
  await click('rc39Favor');
 };
 const send=page.locator('#rc39FavorSend'),field=page.locator('#rc39FavorText');
 await open();
 await field.fill('Bücher sortieren');
 await turn({width:start.height,height:start.width});
 assert.equal(await field.inputValue(),'Bücher sortieren');
 await press(send);
 await page.waitForFunction(()=>calls===1);
 await turn(start);
 assert.equal(await send.isDisabled(),true);
 await click('vcShopBack');
 await page.evaluate(()=>finish());
 await open();
 assert.equal(await field.inputValue(),'');
 assert.equal(await page.evaluate(()=>!!rc39OfferContext().entry),false);
 await field.fill('Regal ordnen');
 await press(send);
 await page.waitForFunction(()=>calls===2);
 await page.evaluate(()=>finish());
 await page.getByText('Gefallen angenommen · Regal ordnen',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>calls),2);
 await reload();
 await page.waitForFunction(()=>!U.busy);
 assert.deepEqual(await page.evaluate(()=>S.rc11Narrative.offers.map(x=>x.favor)),['Regal ordnen']);
}).catch(e=>{console.error(e);process.exitCode=1});
