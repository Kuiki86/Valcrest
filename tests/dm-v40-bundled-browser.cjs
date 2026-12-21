'use strict';
// V4.0-Benchmark: mitgelieferte Testdatei per Knopf laden (ohne Dateiauswahl auf dem Handy).
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const ok of [true,false]){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   await context.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.origin!=='http://127.0.0.1:8765')return route.abort();
    if(!ok&&u.pathname.endsWith('/dm-v40-quality/requests.jsonl'))return route.abort();
    return route.continue();
   });
   const page=await context.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{S={...(S||{}),hero:{...(S?.hero||{}),name:'admin_dev'}}});
   await page.locator('[data-a="dmxOpen"]').first().click({timeout:30000});
   await page.locator('#mbox details summary',{hasText:'Entwicklung'}).click();
   await page.locator('#mbox [data-a="dmxBenchOpen"]').click();
   await page.locator('#mbox [data-a="dmxBenchBundled"]').click();
   if(ok){
    await page.locator('#mbox').filter({hasText:'78/78 Anfragen geladen'}).waitFor({timeout:30000});
    assert.equal(await page.evaluate(()=>v40bench.tasks.length),78);
   }else{
    await page.locator('#mbox').filter({hasText:'Mitgelieferte Testdatei nicht erreichbar'}).waitFor({timeout:30000});
    assert.equal(await page.evaluate(()=>v40bench.tasks.length),0);
   }
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('V4.0 Benchmark: mitgelieferte Testdatei lädt per Knopf; Fehlerfall verständlich');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
