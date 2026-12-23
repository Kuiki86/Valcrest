'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const source=fs.readFileSync('sw.js','utf8');
const pwa=fs.readFileSync('index.html','utf8').match(/<script>\/\*PWA\*\/[\s\S]*?<\/script>/)[0];
const builds=['a'.repeat(40),'b'.repeat(40)];
async function run(name,engine,options){
 let release=0,offline=false,gateRequested=false,gateOpen=false;
 const waiting=new Set();
 const openGate=()=>{gateOpen=true;for(const res of waiting)res.end('asset-1');waiting.clear()};
 const hits=new Map();
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  const p=u.pathname;
  hits.set(p,(hits.get(p)||0)+1);
  if(offline){req.socket.destroy();return;}
  res.setHeader('Cache-Control','no-store');
  if(p==='/sw.js'){
   res.setHeader('Content-Type','application/javascript');
   return res.end(source.replace(/const V='[^']+'/,"const V='vc-"+builds[release]+"'"));
  }
  // keep.webp has the same content in both releases, change.webp does not; test.webp has no hash.
  if(p==='/data/media.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({'img/keep.webp':'gleich','img/change.webp':'neu'+release}));}
  if(p==='/version.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({build:builds[release]}));}
  if(p==='/'||p==='/index.html'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('<!doctype html><html><head><meta charset="utf-8"><title>Fixture</title>'+pwa.replace(/window\.VC_BUILD='[^']+'/,"window.VC_BUILD='"+builds[release]+"'")+'</head><body>release-'+release+'</body></html>');}
  res.setHeader('Content-Type','text/plain');
  // Simulate a slow iPad/wifi precache: exceeds the old 3.5s+3.5s timeout.
  if(release===1&&p==='/data/pz.js'&&!gateOpen){gateRequested=true;waiting.add(res);res.on('close',()=>waiting.delete(res));return}
  res.end('asset-'+release);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await engine.launch({headless:true});
  const context=await browser.newContext({...options,serviceWorkers:'allow'});
  const page=await context.newPage();
  page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(name+' browser:',m.text())});
  page.on('pageerror',e=>console.error(name+' page error:',e));
  const origin='http://127.0.0.1:'+server.address().port;
  await page.goto(origin+'/index.html');
  assert.equal(await page.evaluate(()=>document.characterSet),'UTF-8','fixture must use the same encoding as the production HTML');
  await page.evaluate(async()=>{window.__vcRegistration=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  // A request always wakes an idle worker, a message alone does not in WebKit.
  const askWorker=()=>page.evaluate(async()=>{await fetch('/img/test.webp').catch(()=>{});return new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>reject(Error('worker build handshake timeout')),5000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage('VC_BUILD_QUERY',[channel.port2]);})});
  // WebKit sometimes drops a message to an idle worker. Ask up to three times; a wrong answer
  // still fails at once, and so does a worker that never answers.
  const workerBuild=async()=>{for(let n=1;;n++)try{return await askWorker()}catch(e){if(n===3||!/handshake timeout/.test(String(e)))throw e;console.log(name+': worker handshake retry '+n)}};
  assert.equal(await workerBuild(),'vc-'+builds[0]);
  const read=p=>page.evaluate(async p=>{const r=await fetch(p);if(!r.ok)throw Error('HTTP '+r.status);return r.text();},p);
  assert.equal(await read('/data/pz.js'),'asset-0');
  assert.equal(await read('/img/test.webp'),'asset-0');
  assert.equal(await read('/img/test.webp'),'asset-0');
  assert.equal(hits.get('/img/test.webp'),1);
  for(const f of ['keep','change'])for(let i=0;i<2;i++)assert.equal(await read('/img/'+f+'.webp'),'asset-0');
  assert.equal(hits.get('/img/keep.webp'),1);
  assert.equal(JSON.parse(await read('/version.json')).build,builds[0]);
  offline=true;
  assert.equal(await read('/data/pz.js'),'asset-0');
  assert.equal(await read('/img/test.webp'),'asset-0');
  await assert.rejects(read('/version.json'));
  offline=false;
  release=1;
  assert.equal(JSON.parse(await read('/version.json')).build,builds[1]);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await page.locator('#vcUpd').waitFor({state:'visible'});
  await page.evaluate(()=>localStorage.setItem('test-save','keep'));
  await page.locator('#vcUpd button').click();
  const gateDeadline=Date.now()+15000;
  while(!gateRequested&&Date.now()<gateDeadline)await new Promise(resolve=>setTimeout(resolve,100));
  const diagnostic=async()=>({url:page.url(),gateRequested,hits:[...hits],state:await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(location.href);return {build:window.VC_BUILD,online:navigator.onLine,controller:!!navigator.serviceWorker.controller,active:r?.active?.state,installing:r?.installing?.state,waiting:r?.waiting?.state,button:document.querySelector('#vcUpd button')?.textContent}}).catch(e=>String(e))});
  try{
   assert(gateRequested,'new worker must actually request the gated core asset');
   await page.waitForTimeout(8500);
   assert(!page.url().includes('vc_reload='),'must not reload while slow worker is installing');
   assert.equal(await page.locator('#vcUpd button').textContent(),'Update lädt…');
   assert.equal(await workerBuild(),'vc-'+builds[0]);
  }catch(e){console.error(name+' slow installation diagnostic',JSON.stringify(await diagnostic()));throw e}
  finally{openGate()}
  // Start the navigation waiter only after the prior assertions have passed
  // so a rejected waiter cannot mask the original failure during cleanup.
  await page.waitForURL(/vc_reload=/,{timeout:65000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('test-save')),'keep');
  assert.equal(await page.evaluate(()=>window.VC_BUILD),builds[1]);
  assert.equal(await page.evaluate(()=>document.characterSet),'UTF-8');
  await page.waitForFunction(async key=>(await caches.keys()).includes(key)&&!(await caches.keys()).includes('vc-'+ 'a'.repeat(40)),'vc-'+builds[1]);
  await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration(location.href);return r?.active?.state==='activated'&&!r.installing&&!r.waiting&&navigator.serviceWorker.controller===r.active;});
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
  assert.equal(await read('/img/keep.webp'),'asset-0');assert.equal(hits.get('/img/keep.webp'),1,'unchanged image is not downloaded again after an update');
  assert.equal(await read('/img/change.webp'),'asset-1','changed image is refreshed');assert.equal(hits.get('/img/change.webp'),2);
  assert.deepEqual(await page.evaluate(async()=>(await(await caches.open('vcm-1')).keys()).map(r=>new URL(r.url).search).sort()),['?h=gleich','?h=neu1'],'old versions are removed');
  assert.equal(await read('/data/pz.js'),'asset-1');
  offline=true;
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('body').innerText(),'release-1');
  await context.close();
  console.log(name+': active worker, offline fallback, version bypass and release media refresh passed');
 }finally{openGate();if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
(async()=>{await run('Chromium',chromium,{});await run('iPad WebKit',webkit,devices['iPad (gen 7)']||{viewport:{width:810,height:1080},isMobile:true,hasTouch:true});})().catch(e=>{console.error(e);process.exitCode=1});
