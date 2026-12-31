'use strict';
const A=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root='http://127.0.0.1:8765/',button='[data-a="devMaterialsReset"]';
const legacyPage=require('./helpers/legacy-settled.cjs'),quietUpdate=require('./helpers/quiet-update.cjs');
async function ready(page,url){await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)}
async function create(page,name){
 await page.locator('[data-a="create"][data-n="1"]').click();
 await page.evaluate(async name=>{dm=()=>{};tutOpen=()=>{};newGame({name,gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.log=[{who:'dm',text:'Du bist angekommen.'}];S.pending=null;S.talk=null;render();save();await flush()},name);
 await page.waitForFunction(()=>!dirty&&!saving);
}
async function resume(page){await page.locator('[data-a="continue"][data-n="1"]').first().click();await page.waitForFunction(()=>U.screen==='game'&&!U.busy&&!saving&&!dirty)}
const stock=page=>page.evaluate(()=>Object.fromEntries(Object.keys(MATS).map(k=>[k,H().mats[k]??0])));
const all50=async page=>A.ok(Object.values(await stock(page)).every(n=>n===50));
(async()=>{for(const [engine,profile,viewport] of [[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}]]){
 const browser=await engine.launch();try{
  for(const name of ['Normaler Held','admin_dev']){
   const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   const verlassen=quietUpdate(page);await verlassen();
   await legacyPage.watch(page);await ready(page,root+'legacy/index.html');await create(page,name);const original=await stock(page);await legacyPage.settled(page);
   await ready(page,root+'index.html');await resume(page);
   if(name!=='admin_dev'){
    A.equal(await page.locator(button).count(),0);
    A.equal(await page.evaluate(()=>devMaterialsReset()),false);A.equal(await page.evaluate(()=>devMaterialStock()),false);
    // Newly registered glass must be absent/zero for an ordinary old save.
    A.deepEqual(await stock(page),{...original,glas:0,fleisch:0,horn:0});
   }else{
    await all50(page);
    await page.evaluate(async()=>{H().mats.kraeuter=17;H().mats.staub=63;save();render();await flush()});
    await verlassen();await page.reload();await resume(page);A.equal((await stock(page)).kraeuter,17);A.equal((await stock(page)).staub,63);
    await page.evaluate(()=>{if(!document.querySelector('[data-a="devMaterialsReset"]').offsetParent)document.querySelector('.hdr-tog').click()});/* the fine dress keeps the header folded */await page.locator(button).click();await page.waitForFunction(()=>!saving&&!dirty);await all50(page);
    await verlassen();await page.reload();await resume(page);await all50(page);
   }
   A.deepEqual(errors,[]);await ctx.close();
  }
  const fresh=await browser.newContext({...profile,viewport,serviceWorkers:'block'});await fresh.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  const page=await fresh.newPage();await ready(page,root+'index.html');await create(page,'admin_dev');await all50(page);await fresh.close();
  console.log('PASS admin material stock: legacy/fresh/normal isolation, exact 50, refill and reload '+engine.name()+' '+viewport.width+'x'+viewport.height);
 }finally{await browser.close()}
}})().catch(e=>{console.error(e);process.exitCode=1});
