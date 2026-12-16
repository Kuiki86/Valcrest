'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
const entry='[data-a="lz"][data-v="disciplinae:open"]';
(async()=>{
 const {createPracticalExamEngine}=await import('../integration/squire/practical-exams.mjs');
 const engine=createPracticalExamEngine();
 for(const [browserType,profile,viewport] of [
  [chromium,{}, {width:1280,height:900}],
  [webkit,devices['iPad Pro 11'],{width:834,height:1194}],
  [webkit,devices['iPad Pro 11'],{width:1194,height:834}]
 ]){
  const browser=await browserType.launch({headless:true});
  try{
   const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(URL);
   await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
   // Fixture only; actual offer rendering, modal, event dispatch, modules, solver and save are unmocked.
   await page.evaluate(()=>{
    dm=()=>{};tutOpen=()=>{};
    newGame({name:'Liber Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
    closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();
   });
   const press=loc=>profile.hasTouch?loc.tap({timeout:15000}):loc.click({timeout:15000});
   const choose=v=>press(page.locator('#mbox [data-a="lz"][data-v="disciplinae:'+v+'"]'));
   const state=()=>page.evaluate(()=>JSON.stringify({hero:H(),inv:S.inv,day:S.day,min:S.min,flags:S.flags,lanze:S.lanze,knowledge:S.rc11Knowledge,study:S.study}));
   const before=await state();
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),12);
   await choose('lesson:WML-01');
   await choose('pick:follow');
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/nicht zulässig/);
   for(const action of engine.solve('WML-01',0,1)[0])await choose('pick:'+action);
   await choose('check');
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/Übung bestanden/);
   await choose('undo');await choose('check');
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/Noch nicht bestanden/);
   await choose('next');await choose('list');
   await choose('section:wild');
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),10);
   await choose('lesson:WILD-L04');
   assert.match(await page.locator('#mbox').textContent(),/Die Quelle des Lebens/);
   assert.equal(await page.locator('#mbox [data-v="disciplinae:check"]').count(),0);
   await choose('list');await choose('section:church');
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),16);
   await page.evaluate(()=>lzAct('disciplinae:lesson:CH-theology-3'));
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),16,'mastery draft must not be selectable');
   await choose('lesson:CH-theology-1');
   assert.match(await page.locator('#mbox').textContent(),/Licht und Glaube/);
   await choose('list');await choose('section:philosophy');
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),18);
   await choose('lesson:PH-justice-1');
   assert.match(await page.locator('#mbox').textContent(),/Liber Aequitas/);
   assert.equal(await page.locator('#mbox [data-v="disciplinae:check"]').count(),0);
   await choose('list');await choose('section:practice');await choose('lesson:WML-12');
   await press(page.locator('#mbox [data-a="close"]').first());
   assert.equal(await state(),before,'practice must not mutate native progression or resources');
   await page.evaluate(()=>{S.loc='hafen';render();});
   assert.equal(await page.locator(entry).count(),0);
   await page.evaluate(()=>lzAct('disciplinae:open'));
   assert.equal(await page.locator('#modal.on').count(),0);
   await page.evaluate(()=>{S.loc='kronhuegel';render();});
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   await press(page.locator('#mbox [data-a="close"]').first());
   const slot=await page.evaluate(async()=>{save();await flush();return U.slot||1;});
   await page.waitForFunction(()=>!saving&&!dirty);
   await page.reload();
   await press(page.locator('[data-a="continue"][data-n="'+slot+'"]').first());
   await page.waitForFunction(()=>U.screen==='game');
   assert.equal(await page.evaluate(()=>H().origin),'knappe');
   assert.equal(await page.evaluate(()=>S.loc),'kronhuegel');
   assert.equal(await page.evaluate(()=>H().xp),JSON.parse(before).hero.xp);
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),12);
   assert.deepEqual(errors,[]);
   console.log('PASS native Liber Disciplinae',browserType.name(),viewport);
   await ctx.close();
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
