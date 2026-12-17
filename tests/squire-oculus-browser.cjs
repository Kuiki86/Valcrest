'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
const entry='[data-a="lz"][data-v="disciplinae:open"]';
const prefix='disciplinae:oculus:';
const root='[data-squire-oculus]';
const profiles=[
 [chromium,{}, {width:1280,height:900},'desktop'],
 [webkit,devices['iPad Pro 11'],{width:834,height:1194},'ipad-portrait'],
 [webkit,devices['iPad Pro 11'],{width:1194,height:834},'ipad-landscape']
];
async function prepare(page){
 await page.goto(URL);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await page.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Oculus Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();});
 await page.waitForFunction(()=>!saving&&!dirty);
}
async function run(){
 fs.mkdirSync('test-results/squire-oculus',{recursive:true});
 for(const [browserType,profile,viewport,label] of profiles){
  const b=await browserType.launch({headless:true});
  try{
   const ctx=await b.newContext({...profile,viewport,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await prepare(p);
   const press=loc=>profile.hasTouch?loc.tap({timeout:15000}):loc.click({timeout:15000});
   const act=v=>press(p.locator('#mbox [data-v="'+v+'"]'));
   const oc=v=>act(prefix+v);
   const state=()=>p.evaluate(()=>JSON.stringify({hero:H(),inv:S.inv,day:S.day,min:S.min,flags:S.flags,lanze:S.lanze,knowledge:S.rc11Knowledge,persist:S.persist,study:S.study}));
   const before=await state();
   await press(p.locator(entry).first());await p.locator('[data-squire-practice="active"]').waitFor();
   await act('disciplinae:section:wild');await oc('open');await p.locator(root).waitFor();
   await oc('free');await p.locator(root+'[data-oculus-result="active"]').waitFor();
   assert.match(await p.locator('[data-oculus-time]').textContent(),/Ohne Zeitlimit/);
   assert.equal(await p.locator('[data-oculus-target]').count(),4);
   assert.equal(await p.locator('[data-oculus-object]').count(),16);
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('.squire-oculus-object img,.squire-oculus-art img')).every(i=>i.complete&&i.naturalWidth>0));
   assert.equal(await p.locator('[data-oculus-scenery]').count(),4);
   assert.equal(await p.evaluate(()=>Array.from(document.querySelectorAll('[data-oculus-scenery]')).every(e=>e.naturalWidth>0&&getComputedStyle(e).pointerEvents==='none'&&e.closest('.squire-oculus-art').getAttribute('aria-hidden')==='true')),true);
   await p.locator('.squire-oculus-scene').screenshot({path:'test-results/squire-oculus/'+label+'.png'});
   const geometry=()=>p.evaluate(()=>{
    const scene=document.querySelector('.squire-oculus-scene').getBoundingClientRect();
    const boxes=[...document.querySelectorAll('[data-oculus-object]')].map(e=>e.getBoundingClientRect());
    return boxes.every((a,i)=>a.width>=44&&a.height>=44&&a.left>=scene.left-1&&a.top>=scene.top-1&&a.right<=scene.right+1&&a.bottom<=scene.bottom+1&&boxes.every((b,j)=>i===j||a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1));
   });
   assert.equal(await geometry(),true,label+' bounds/non-overlap');
   const targets=()=>p.evaluate(()=>{const r=squirePracticeSession.oculusRound;return r.targets.map(t=>r.objects.find(o=>o.type===t).id);});
   const ids=await targets();
   const miss=await p.evaluate(()=>{const r=squirePracticeSession.oculusRound;return r.objects.find(o=>!r.targets.includes(o.type)).id;});
   await oc('find:'+miss);assert.match(await p.locator('[data-oculus-count]').textContent(),/0 \/ 4 · Fehlversuche: 1/);
   await oc('find:'+ids[0]);assert.match(await p.locator('[data-oculus-count]').textContent(),/1 \/ 4/);
   assert.equal(await p.locator('[data-oculus-object="'+ids[0]+'"]').isDisabled(),true);
   await p.evaluate(id=>lzAct('disciplinae:oculus:find:'+id),ids[0]);assert.match(await p.locator('[data-oculus-count]').textContent(),/1 \/ 4 · Fehlversuche: 1/);
   await oc('zoom:150');assert.equal(await geometry(),true);await oc('zoom:100');
   if(profile.hasTouch){
    await p.setViewportSize({width:viewport.height,height:viewport.width});
    assert.deepEqual(await targets(),ids);assert.match(await p.locator('[data-oculus-count]').textContent(),/1 \/ 4/);
    assert.equal(await geometry(),true,label+' rotation');
   }
   for(const id of ids.slice(1))await oc('find:'+id);
   assert.equal(await p.locator(root).getAttribute('data-oculus-result'),'passed');
   assert.equal(await p.locator('[data-oculus-object]:disabled').count(),16);
   assert.equal(await state(),before,'free mode must not mutate native save');
   await oc('menu');
   // Browser clock fixture fast-forwards the actual host timer without a real 45s delay.
   await p.clock.install();
   await oc('timed');await p.locator(root+'[data-oculus-result="active"]').waitFor();
   assert.match(await p.locator('[data-oculus-time]').textContent(),/Verbleibende Zeit:/);
   const timedIds=await targets();await oc('find:'+timedIds[0]);
   await p.clock.fastForward(46000);
   await p.locator(root+'[data-oculus-result="expired"]').waitFor();
   assert.equal(await p.locator('[data-oculus-object]:disabled').count(),16);
   await p.evaluate(id=>lzAct('disciplinae:oculus:find:'+id),timedIds[1]);
   assert.match(await p.locator('[data-oculus-count]').textContent(),/1 \/ 4/);
   assert.equal(await state(),before,'timed mode must not mutate native save');
   await oc('menu');await oc('timed');await p.locator(root+'[data-oculus-result="active"]').waitFor();
   for(const id of await targets())await oc('find:'+id);
   assert.equal(await p.locator(root).getAttribute('data-oculus-result'),'passed');
   await oc('back');assert.equal(await p.locator(root).count(),0);
   assert.equal(await p.locator('[data-v^="disciplinae:lesson:"]').count(),10);
   await oc('open');await oc('free');await p.locator(root+'[data-oculus-result="active"]').waitFor();
   await press(p.locator('#mbox [data-a="close"]').first());await p.clock.fastForward(1000);
   assert.equal(await p.evaluate(()=>squirePracticeSession.oculusTimer),null);
   assert.equal(await state(),before);assert.deepEqual(errors,[]);
   console.log('PASS native Oculus visual practice',label);
   await ctx.close();
   if(browserType===chromium){
    const offline=await b.newContext({viewport,serviceWorkers:'allow'}),q=await offline.newPage();
    try{
     await q.goto(URL);await q.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
     await q.evaluate(async()=>{await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;});
     await q.waitForFunction(()=>!!navigator.serviceWorker.controller);
     await prepare(q); // controlled boot caches normal host dependencies
     const slot=await q.evaluate(()=>U.slot||1);
     const cached=await q.evaluate(async()=>{const files=['integration/squire/oculus-art.mjs','integration/squire/oculus-venatoris.mjs','assets/combat2/objects/bush.webp','assets/combat2/objects/mushroom.webp','assets/combat2/objects/rock.webp','assets/kampfgelaende-wege/baum_eiche.webp','assets/kampfgelaende-wege/baum_fichte.webp','assets/kampfgelaende-wege/baum_birke.webp','assets/kampfgelaende-wege/baum_totholz.webp'];return Promise.all(files.map(async f=>Boolean(await caches.match(new URL(f,document.baseURI)))));});
     assert.deepEqual(cached,Array(9).fill(true));
     await offline.setOffline(true);await q.reload({waitUntil:'domcontentloaded'});
     await q.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await q.waitForFunction(()=>U.screen==='game');
     await q.locator(entry).first().click();await q.locator('[data-squire-practice="active"]').waitFor();
     for(const v of ['disciplinae:section:wild',prefix+'open',prefix+'free'])await q.locator('#mbox [data-v="'+v+'"]').click();
     await q.locator(root+'[data-oculus-result="active"]').waitFor();
     await q.waitForFunction(()=>Array.from(document.querySelectorAll('.squire-oculus-object img,.squire-oculus-art img')).every(i=>i.complete&&i.naturalWidth>0));
     const offlineIds=await q.evaluate(()=>{const r=squirePracticeSession.oculusRound;return r.targets.map(t=>r.objects.find(o=>o.type===t).id);});
     for(const id of offlineIds)await q.locator('#mbox [data-v="'+prefix+'find:'+id+'"]').click();
     assert.equal(await q.locator(root).getAttribute('data-oculus-result'),'passed');
     console.log('PASS Oculus staged assets and offline first practice after controlled boot');
    }finally{await offline.close();}
   }
  }finally{await b.close();}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
