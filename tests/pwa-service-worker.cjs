'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const source=fs.readFileSync('sw.js','utf8');
const builds=['a'.repeat(40),'b'.repeat(40)];
async function run(name,engine,options){
 let release=0,offline=false;
 const hits=new Map();
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  const p=u.pathname;
  hits.set(p,(hits.get(p)||0)+1);
  if(offline){req.socket.destroy();return;}
  res.setHeader('Cache-Control','no-store');
  if(p==='/sw.js'){
   res.setHeader('Content-Type','application/javascript');
   return res.end(source.replace(/const V='[^']+'/,"const V='vc-"+builds[release]+"'").replaceAll("caches.open('vc-media')","caches.open(V)"));
  }
  if(p==='/version.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({build:builds[release]}));}
  if(p==='/'||p==='/index.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><title>Fixture</title><body>release-'+release+'</body>');}
  res.setHeader('Content-Type','text/plain');res.end('asset-'+release);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await engine.launch({headless:true});
  const context=await browser.newContext({...options,serviceWorkers:'allow'});
  const page=await context.newPage();
  const origin='http://127.0.0.1:'+server.address().port;
  await page.goto(origin+'/index.html');
  await page.evaluate(async()=>{window.__vcRegistration=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const workerBuild=()=>page.evaluate(()=>new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>reject(Error('worker build handshake timeout')),5000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage('VC_BUILD_QUERY',[channel.port2]);}));
  assert.equal(await workerBuild(),'vc-'+builds[0]);
  const read=p=>page.evaluate(async p=>{const r=await fetch(p);if(!r.ok)throw Error('HTTP '+r.status);return r.text();},p);
  assert.equal(await read('/data/pz.js'),'asset-0');
  assert.equal(await read('/img/test.webp'),'asset-0');
  assert.equal(await read('/img/test.webp'),'asset-0');
  assert.equal(hits.get('/img/test.webp'),1);
  assert.equal(JSON.parse(await read('/version.json')).build,builds[0]);
  offline=true;
  assert.equal(await read('/data/pz.js'),'asset-0');
  assert.equal(await read('/img/test.webp'),'asset-0');
  await assert.rejects(read('/version.json'));
  offline=false;
  release=1;
  assert.equal(JSON.parse(await read('/version.json')).build,builds[1]);
  // Reacquire the live registration after the simulated network outage.
  // Some browser engines invalidate the retained registration object.
  await page.evaluate(async()=>{
   window.__oldController=navigator.serviceWorker.controller;
   const sw=navigator.serviceWorker;
   let r=await sw.getRegistration(location.href);
   if(!r)r=await sw.register('/sw.js',{updateViaCache:'none'});
   try{await r.update();}catch(e){
    if(!/registration|InvalidState/i.test(String(e)))throw e;
    r=await sw.register('/sw.js',{updateViaCache:'none'});
    await r.update();
   }
   window.__vcRegistration=r;
  });
  await page.waitForFunction(async key=>(await caches.keys()).includes(key)&&!(await caches.keys()).includes('vc-'+ 'a'.repeat(40)),'vc-'+builds[1]);
  await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration(location.origin+'/')||window.__vcRegistration;return r?.active?.state==='activated'&&!r.installing&&!r.waiting&&navigator.serviceWorker.controller===r.active&&navigator.serviceWorker.controller!==window.__oldController;});
  // The registration may report activation before the client's message routing settles.
  const deadline=Date.now()+15000;
  let observed;
  do{
   observed=await workerBuild();
   if(observed==='vc-'+builds[1])break;
   await new Promise(resolve=>setTimeout(resolve,150));
  }while(Date.now()<deadline);
  assert.equal(observed,'vc-'+builds[1],'Client must communicate with the new worker before loading new media');
  const media=await read('/img/test.webp');
  if(media!=='asset-1')console.error('Media diagnostic',JSON.stringify({media,hits:[...hits],cache:await page.evaluate(async()=>{const out={};for(const key of await caches.keys()){const cache=await caches.open(key);const hit=await cache.match('/img/test.webp');out[key]=hit?await hit.text():null;}return out;})}));
  assert.equal(media,'asset-1');
  assert.equal(await read('/data/pz.js'),'asset-1');
  offline=true;
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('body').innerText(),'release-1');
  await context.close();
  console.log(name+': active worker, offline fallback, version bypass and release media refresh passed');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
(async()=>{await run('Chromium',chromium,{});await run('iPad WebKit',webkit,devices['iPad (gen 7)']||{viewport:{width:810,height:1080},isMobile:true,hasTouch:true});})().catch(e=>{console.error(e);process.exitCode=1});
