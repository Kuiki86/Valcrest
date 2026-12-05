'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext();
  // Only local static server is allowed. No provider or remote asset requests.
  await context.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:8765'?route.continue():route.abort());
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
  const open=()=>page.locator('[data-a="dmxOpen"]').first().click({timeout:30000});
  const toggle=page.locator('#mbox [data-a="dmxV40"]');
  await open();await toggle.waitFor({state:'visible'});
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>typeof globalThis.ValcrestPromptV40?.compose),'function');
  await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>localStorage.getItem('valcrest.dmV40.prompt')),'1');
  await page.reload({waitUntil:'domcontentloaded'});await open();
  assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  await page.reload({waitUntil:'domcontentloaded'});await open();
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>localStorage.getItem('valcrest.dmV40.prompt')),'0');
  assert.deepEqual(errors,[]);
  console.log('V4.0 Chromium: menu, opt-in, persistence, rollback and module load passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
