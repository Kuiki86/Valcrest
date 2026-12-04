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
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await page.locator('.vc-logo').waitFor();
   await page.locator('[data-a="create"]').first().waitFor({timeout:30000});
   assert.equal(await page.locator('[data-a="create"]').count(),3);
   assert.equal(await page.evaluate(()=>window.VC_RC11.ids.length),108);
   assert.equal(await page.evaluate(()=>window.VC_RC11.ids.every(id=>!window.VC_RC11.canAcquire(id))),true);
   await page.locator('[data-a="create"]').first().click();
   await page.getByRole('heading',{name:'Dein Held'}).waitFor();
   assert.deepEqual(errors,[]);
   console.log('PASS browser boot and character creation '+JSON.stringify(viewport));
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
