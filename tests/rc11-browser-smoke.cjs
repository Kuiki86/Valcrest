'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
   const context=await browser.newContext({viewport,serviceWorkers:'block'});
   await context.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'?r.continue():r.abort()});
   // Inject test-only access into the served HTML, never into production files.
   await context.route('**/index.html',async route=>{
    const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
    const anchor='U.loading=true;render();';
    assert.ok(html.includes(anchor));
    const hook=`window.__vcTest={init(){newGame({name:'Regression',gender:'m',origin:'knappe',st:{STR:12,GES:12,KON:12,INT:10,WEI:10,CHA:10},skills:[],mature:false});S.day=1;S.loc='kronhuegel';H().cu=100000;S.shops[S.loc]=[makeItem('IX-B14'),makeItem('holzschild')];U.busy=false;U.screen='game';U.view='story';closeModal()},openShop(){modal(shopModal())},state(){return {cu:H().cu,ids:S.inv.items.map(i=>i.uid),stock:S.shops[S.loc].map(i=>({uid:String(i.uid),def:i.def,price:priceOf(i)}))}},preview(i){modal(vcShopPreview(i))},low(){H().cu=0;modal(vcShopPreview(1))},craftSetup(){closeModal();U.busy=false;H().profs.Schmied={lvl:1,xp:0};H().mats.erz=0;H().mats.holz=0;const r=RCP.find(x=>x.p==='Schmied'&&x.out==='dolch'&&!x.hid);return r.id},craftState(){return {erz:H().mats.erz,holz:H().mats.holz,items:S.inv.items.filter(i=>i.def==='dolch').length}},craftReady(){H().mats.erz=5;H().mats.holz=5;render()},recipe(id){modal(vcRecipeModal(id))},rollSuccess(id){const old=Math.random;let first=true;Math.random=()=>{if(first){first=false;return .9}return old()};try{document.querySelector('#mbox [data-a=craft]').click()}finally{Math.random=old}},inventory(){closeModal();U.view='hero';render();return invView()},saveState(){return {valid:persistValid(S),revision:S.persist.revision,items:S.inv.items.length}},async persistNow(){save();await flush();return JSON.parse(localStorage.getItem(lkey(U.slot||1)))},restoreState(){return {cu:H().cu,ids:S.inv.items.map(i=>String(i.uid)).sort(),revision:S.persist.revision,erz:H().mats.erz,holz:H().mats.holz}},staleGuard(){const key=lkey(U.slot||1),raw=localStorage.getItem(key),next=JSON.parse(raw);next.persist.revision=S.persist.revision+1;localStorage.setItem(key,JSON.stringify(next));try{return saveGuard(key)}finally{localStorage.setItem(key,raw);U.saveConflict=0}}};`;
    new (require('node:vm').Script)(hook);const at=html.lastIndexOf(anchor);assert.ok(at>=0);await route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html.slice(0,at)+hook+html.slice(at)});
   });
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>{errors.push(String(e));console.error('PAGE ERROR',String(e))});
   await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await page.locator('.vc-logo').waitFor();
   await page.locator('[data-a="create"]').first().waitFor({timeout:30000});
   assert.equal(await page.locator('[data-a="create"]').count(),3);
   assert.equal(await page.evaluate(()=>window.VC_RC11.ids.length),108);
   assert.equal(await page.evaluate(()=>window.VC_RC11.ids.every(id=>!window.VC_RC11.canAcquire(id))),true);
   await page.locator('[data-a="create"]').first().click();
   await page.getByRole('heading',{name:'Dein Held'}).waitFor();
   assert.deepEqual(errors,[]);
   await page.waitForFunction(()=>typeof window.__vcTest?.init==='function');
   await page.evaluate(()=>window.__vcTest.init());
   await page.locator('#modal.on.tut').waitFor({timeout:5000});
   await page.keyboard.press('Escape');
   await page.locator('#modal.on.tut').waitFor({state:'hidden'});
   await page.evaluate(()=>window.__vcTest.openShop());
   const before=await page.evaluate(()=>window.__vcTest.state());
   await page.locator('#mbox [data-a="vcShopPreview"][data-i="0"]').click();
   const blocked=page.locator('#mbox [data-a="buy"]');
   assert.equal(await blocked.isDisabled(),true);
   assert.match(await page.locator('#mbox').innerText(),/Erwerbsvoraussetzungen nicht erfüllt/);
   await page.evaluate(()=>{const b=document.querySelector('#mbox [data-a="buy"]');b.disabled=false;b.click()});
   assert.deepEqual(await page.evaluate(()=>window.__vcTest.state()),before);
   await page.evaluate(()=>window.__vcTest.preview(1));
   const buy=page.locator('#mbox [data-a="buy"]');
   assert.equal(await buy.isEnabled(),true);
   await buy.focus();await page.keyboard.press('Enter');
   const after=await page.evaluate(()=>window.__vcTest.state());
   assert.equal(after.cu,before.cu-before.stock[1].price);
   assert.equal(after.stock.length,1);
   assert.equal(after.ids.filter(id=>String(id)===before.stock[1].uid).length,1);
   console.log('PASS actual merchant preview, direct blocked action and keyboard purchase '+JSON.stringify(viewport));
   console.log('PASS browser boot, character creation and tutorial dismissal '+JSON.stringify(viewport));
   const recipe=await page.evaluate(()=>window.__vcTest.craftSetup());
   for(const tab of ['craft','hero','spells','map','story']){
     await page.locator('nav.tabs [data-a="tab"][data-v="'+tab+'"]').click();
     assert.equal(await page.locator('nav.tabs [aria-current="page"]').getAttribute('data-v'),tab);
     assert.ok((await page.locator('main.wrap').innerText()).trim().length>0);
   }
   await page.locator('nav.tabs [data-v="craft"]').click();
   await page.evaluate(id=>window.__vcTest.recipe(id),recipe);
   assert.equal(await page.locator('#mbox [data-a="craft"]').isDisabled(),true);
   assert.match(await page.locator('#mbox').innerText(),/Fehlen:/);
   const empty=await page.evaluate(()=>window.__vcTest.craftState());
   await page.evaluate(()=>{const b=document.querySelector('#mbox [data-a=craft]');b.disabled=false;b.click()});
   assert.deepEqual(await page.evaluate(()=>window.__vcTest.craftState()),empty);
   await page.evaluate(id=>{window.__vcTest.craftReady();window.__vcTest.recipe(id)},recipe);
   assert.equal(await page.locator('#mbox [data-a="craft"]').isEnabled(),true);
   const ready=await page.evaluate(()=>window.__vcTest.craftState());
   await page.evaluate(id=>window.__vcTest.rollSuccess(id),recipe);
   const made=await page.evaluate(()=>window.__vcTest.craftState());
   assert.equal(made.erz,ready.erz-1);assert.equal(made.holz,ready.holz-1);assert.equal(made.items,ready.items+1);
   const inventory=await page.evaluate(()=>window.__vcTest.inventory());
   assert.match(inventory,/data-a="cell"/);
   assert.equal(await page.evaluate(()=>window.__vcTest.saveState().valid),true);
   assert.deepEqual(errors,[]);
   console.log('PASS navigation, craft material gate, forged action, actual crafting, inventory and save schema '+JSON.stringify(viewport));
   const elapsed=await page.evaluate(()=>performance.now());
   for(let round=0;round<5;round++)for(const tab of ['craft','hero','spells','map','story']){
     await page.locator('nav.tabs [data-a="tab"][data-v="'+tab+'"]').click();
     assert.equal(await page.locator('nav.tabs [aria-current="page"]').getAttribute('data-v'),tab);
   }
   console.log('NAVIGATION 25 switches ms',await page.evaluate(t=>performance.now()-t,elapsed));
   const saved=await page.evaluate(()=>window.__vcTest.persistNow());
   assert.ok(saved.persist.revision>0);
   const expected=await page.evaluate(()=>window.__vcTest.restoreState());
   assert.equal(await page.evaluate(()=>window.__vcTest.staleGuard()),true);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('[data-a="continue"][data-n="1"]').first().click();
   await page.locator('nav.tabs').waitFor();
   assert.deepEqual(await page.evaluate(()=>window.__vcTest.restoreState()),expected);
   assert.deepEqual(errors,[]);
   console.log('PASS real local save, stale revision protection, reload and 25 navigation switches '+JSON.stringify(viewport));
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
