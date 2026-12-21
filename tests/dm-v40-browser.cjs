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
  // Since 08.12.2026 the prompt test switch and the benchmark live in the collapsed developer section of the DM settings.
  const admin=async p=>p.evaluate(()=>{S={...(S||{}),hero:{...(S?.hero||{}),name:'admin_dev'}}});
  // Developers can access this panel only when admin_dev is the active character.
  await page.locator('[data-a="dmxOpen"]').first().click();
  assert.equal(await page.locator('#mbox [data-a="dmxBenchOpen"]').count(),0,'Benchmark must be hidden without admin_dev');
  await page.evaluate(()=>closeModal());
  const open=async()=>{await admin(page);await page.locator('[data-a="dmxOpen"]').first().click({timeout:30000});const d=page.locator('#mbox details',{has:page.locator('summary',{hasText:'Entwicklung'})});await d.waitFor();/* the modal may re-render once after opening */for(let i=0;i<10;i++){if(await d.evaluate(e=>e.open).catch(()=>false)){await page.waitForTimeout(150);if(await d.evaluate(e=>e.open).catch(()=>false))break}else await d.locator('summary').click().catch(()=>{});await page.waitForTimeout(150)}};
  const toggle=page.locator('#mbox [data-a="dmxNeu"]');
  await open();await toggle.waitFor({state:'visible'});
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>typeof globalThis.ValcrestPromptOrder?.compose),'function');
  await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>localStorage.getItem('valcrest.dmNeu')),'1');
  await page.reload({waitUntil:'domcontentloaded'});await open();
  assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  await page.reload({waitUntil:'domcontentloaded'});await open();
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>localStorage.getItem('valcrest.dmNeu')),'0');
  const bench=()=>page.locator('#mbox [data-a="dmxBenchOpen"]').click();
  const raw=Array.from({length:39},(_,i)=>[1,2].map(n=>JSON.stringify({id:i.toString(16).padStart(16,'0')+'-'+n,prompt:'Synthetic '+i+' '+n,modelTier:'default'}))).flat().join('\n');
  await bench();
  await page.locator('#v40BenchFile').setInputFiles({name:'requests.jsonl',mimeType:'text/plain',buffer:Buffer.from(raw)});
  await page.locator('#v40BenchStatus').filter({hasText:'geladen und gespeichert'}).waitFor();
  await page.reload({waitUntil:'domcontentloaded'});await open();await bench();
  await page.locator('#v40BenchStatus').filter({hasText:'wiederhergestellt'}).waitFor();
  assert.ok((await page.locator('#mbox').innerText()).includes('78/78 Anfragen geladen'));
  // Intercept the exact provider endpoint; no request is forwarded to the network.
  const calls=[];let failNext=false;
  await context.route('https://api.openai.com/v1/chat/completions',async route=>{
    const body=route.request().postDataJSON();calls.push(body);
    if(failNext){failNext=false;await route.fulfill({status:401,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{message:'mock invalid key'}})});return}
    await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({choices:[{message:{content:'mock response'},finish_reason:'stop'}],usage:{prompt_tokens:10,completion_tokens:2,total_tokens:12}})});
  });
  await page.evaluate(()=>localStorage.setItem('valcrest-dm',JSON.stringify({prov:'openai',key:'sk-test-only',models:{default:'gpt-5-mini'},fx:{noStream:true}})));
  await page.reload({waitUntil:'domcontentloaded'});await open();await bench();
  const run=async n=>{
    page.once('dialog',d=>d.accept());await page.locator('[data-a="dmxBenchRun"]').click();
    await page.locator('#v40BenchStatus').filter({hasText:n+'/78 Antworten lokal gespeichert'}).waitFor();
  };
  // A second tab holding the same origin lock must block all provider calls.
  const second=await context.newPage();
  await second.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
  await second.evaluate(()=>{
    window.lockHeld=false;
    navigator.locks.request('valcrest-benchmark-v40',()=>new Promise(resolve=>{window.releaseBenchLock=resolve;window.lockHeld=true}));
  });
  await second.waitForFunction(()=>window.lockHeld===true);
  await page.locator('[data-a="dmxBenchRun"]').click();
  await page.locator('#v40BenchStatus').filter({hasText:'anderen Tab aktiv'}).waitFor();
  assert.equal(calls.length,0);
  await second.evaluate(()=>window.releaseBenchLock());
  await second.close();
  await run(2);
  assert.equal(calls.length,2);
  // A stale tab must refresh rather than replace newer persisted responses.
  const stale=await context.newPage();
  await stale.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
  await admin(stale);
  await stale.locator('[data-a="dmxOpen"]').first().click();
  await stale.locator('#mbox details summary',{hasText:'Entwicklung'}).click();
  await stale.locator('#mbox [data-a="dmxBenchOpen"]').click();
  await page.reload({waitUntil:'domcontentloaded'});await open();await bench();
  assert.ok((await page.locator('#mbox').innerText()).includes('2/78 Antworten'));
  await run(4);
  assert.equal(calls.length,4);
  await stale.locator('[data-a="dmxBenchRun"]').click();
  await stale.locator('#v40BenchStatus').filter({hasText:'aus anderem Tab aktualisiert'}).waitFor();
  assert.ok((await stale.locator('#mbox').innerText()).includes('4/78 Antworten'));
  assert.equal(calls.length,4);await stale.close();
  assert.equal(new Set(calls.map(x=>x.messages[0].content)).size,4);
  assert.ok(calls.every(x=>x.model==='gpt-5-mini'&&x.max_completion_tokens===4096));
  assert.equal(await page.locator('#v40BenchFile').isDisabled(),true);
  failNext=true;page.once('dialog',d=>d.accept());await page.locator('[data-a="dmxBenchRun"]').click();
  await page.locator('#v40BenchStatus').filter({hasText:'Anbieterfehler:'}).waitFor();
  assert.equal(calls.length,5);
  assert.equal(await page.evaluate(()=>globalThis.ValcrestBenchmarkV40.restore(localStorage).results.length),4);
  const dl=page.waitForEvent('download');await page.locator('[data-a="dmxBenchExport"]').click();
  const download=await dl;assert.equal(download.suggestedFilename(),'valcrest-vergleich-antworten.jsonl');
  const stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);
  const rows=Buffer.concat(chunks).toString('utf8').trim().split('\n').map(JSON.parse);
  assert.equal(rows.length,4);assert.equal(new Set(rows.map(r=>r.id)).size,4);assert.equal(rows[0].usage.input,10);
  page.once('dialog',d=>d.accept());await page.locator('[data-a="dmxBenchReset"]').click();
  await page.waitForFunction(()=>localStorage.getItem('valcrest.dmNeu.benchmark.v2')===null);
  assert.ok((await page.locator('#mbox').innerText()).includes('0/78 Antworten'));
  assert.deepEqual(errors,[]);
  // Real service worker installation and offline reload in an isolated context.
  const offline=await browser.newContext();
  try{
   await offline.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:8765'?route.continue():route.abort());
   const op=await offline.newPage();
   await op.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await op.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});
   await op.waitForFunction(()=>!!navigator.serviceWorker.controller);
   const cached=await op.evaluate(async()=>{
    const names=(await caches.keys()).filter(k=>k.startsWith('vc-')&&k!=='vc-media');
    const paths=(await Promise.all(names.map(async n=>(await (await caches.open(n)).keys()).map(r=>new URL(r.url).pathname)))).flat();
    return paths.filter(p=>p.startsWith('/data/dm-v'));
   });
   assert.equal(new Set(cached).size,11);
   await offline.setOffline(true);
   await op.reload({waitUntil:'domcontentloaded'});
   await admin(op);
   assert.equal(await op.evaluate(()=>typeof globalThis.ValcrestPromptOrder?.compose),'function');
   assert.equal(await op.evaluate(()=>typeof globalThis.ValcrestBenchmarkV40?.restore),'function');
   await op.locator('[data-a="dmxOpen"]').first().click();
   await op.locator('#mbox details summary',{hasText:'Entwicklung'}).click();
   await op.locator('[data-a="dmxBenchOpen"]').click();
   assert.ok((await op.locator('#mbox').innerText()).includes('Vergleich: heute gegen neu'));
   assert.equal(await op.evaluate(async()=>{try{const r=await fetch('/data/nonexistent-dm-test.js');return !r.ok}catch(_){return true}}),true);
  }finally{await offline.close()}
  console.log('V4.0 Chromium: menu, opt-in, persistence, rollback and module load passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
