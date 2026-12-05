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
  const bench=()=>page.locator('#mbox [data-a="dmxBenchOpen"]').click();
  const raw=Array.from({length:39},(_,i)=>[1,2].map(n=>JSON.stringify({id:i.toString(16).padStart(16,'0')+'-'+n,prompt:'Synthetic '+i+' '+n,modelTier:'default'}))).flat().join('\n');
  await bench();
  await page.locator('#v40BenchFile').setInputFiles({name:'requests.jsonl',mimeType:'text/plain',buffer:Buffer.from(raw)});
  await page.locator('#v40BenchStatus').filter({hasText:'geladen und gespeichert'}).waitFor();
  await page.reload({waitUntil:'domcontentloaded'});await open();await bench();
  await page.locator('#v40BenchStatus').filter({hasText:'wiederhergestellt'}).waitFor();
  assert.ok((await page.locator('#mbox').innerText()).includes('78/78 Anfragen geladen'));
  // Seed responses through the real benchmark module, with a strictly local mock.
  await page.evaluate(async()=>{
    const api=globalThis.ValcrestBenchmarkV40, state=api.restore(localStorage);
    const out=await api.run({tasks:state.tasks,provider:'mock',model:'fixed',limit:2,send:async()=>({text:'mock response',usage:{input:10,output:2}})});
    if(!api.save(localStorage,{...state,provider:'mock',model:'fixed',results:out.results}))throw Error('checkpoint failed');
  });
  await page.reload({waitUntil:'domcontentloaded'});await open();await bench();
  assert.ok((await page.locator('#mbox').innerText()).includes('2/78 Antworten'));
  assert.equal(await page.locator('#v40BenchFile').isDisabled(),true);
  const dl=page.waitForEvent('download');await page.locator('[data-a="dmxBenchExport"]').click();
  const download=await dl;assert.equal(download.suggestedFilename(),'valcrest-v40-responses.jsonl');
  const stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);
  const rows=Buffer.concat(chunks).toString('utf8').trim().split('\n').map(JSON.parse);
  assert.equal(rows.length,2);assert.equal(new Set(rows.map(r=>r.id)).size,2);assert.equal(rows[0].usage.input,10);
  page.once('dialog',d=>d.accept());await page.locator('[data-a="dmxBenchReset"]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('valcrest.dmV40.benchmark.v1')),null);
  assert.ok((await page.locator('#mbox').innerText()).includes('0/78 Antworten'));
  assert.deepEqual(errors,[]);
  console.log('V4.0 Chromium: menu, opt-in, persistence, rollback and module load passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
