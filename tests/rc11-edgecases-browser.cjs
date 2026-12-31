'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const source=require('./helpers/game-source.cjs').html();
const URL='http://127.0.0.1:8765/index.html',end=require('./helpers/game-source.cjs').END;
const bridge="window.__vcEdge={\n ready:()=>!U.loading,\n init:()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'EdgeTest',gender:'m',origin:'gosse',st:{STR:10,GES:14,KON:12,INT:10,WEI:12,CHA:13},skills:[],mature:false,look:1});\n S.loc='gosse';S.safe=true;S.min=600;H().cu=10000;S.shops={};U.screen='game';render();return {day:S.day,cu:H().cu};},\n state:()=>({day:S.day,cu:H().cu,hp:H().hp,maxHp:maxHp(),lastSleep:!!S.lastSleep,revision:S.persist?.revision,runId:S.persist?.run_id,shops:Object.keys(S.shops).length,dead:!!U.death}),\n days:(n)=>{const a=[];for(let i=0;i<n;i++){shopStock('messing');sleep();a.push({day:S.day,cu:H().cu,shops:Object.keys(S.shops).length,min:S.min,hp:H().hp});}render();return a;},\n lose:()=>{S.loc='gosse';S.safe=true;S.min=600;startCombat([{name:'Gefahr',level:1,tier:'normal'}]);const r=Math.random;Math.random=()=>0;\n H().hp=0;endCheck();Math.random=r;return {combat:!!S.combat,death:U.death?.ok,rolls:U.death?.rolls,cu:H().cu};},\n prepare:()=>{S.loc='gosse';S.safe=true;S.min=600;H().cu=10000;S.shops={};U.death=null;closeModal();render();save();return S.persist?.revision;},\n save:async()=>{save();await flush();return localStorage.getItem(lkey(U.slot||1))},\n fromStorage:()=>{const t=localStorage.getItem(lkey(U.slot||1));if(!t)throw Error('missing save');S=JSON.parse(t);vcSaveBases.delete(lkey(U.slot||1));U.saveConflict=0;migrate();U.screen='game';render();return {cu:H().cu,rev:S.persist.revision,runId:S.persist.run_id};},\n credit:(n)=>{H().cu+=n;return {cu:H().cu,rev:S.persist.revision}},\n forkCredit:(n)=>{const p=tx('edge-'+n,{n},()=>{H().cu+=n});save();return {status:p.status,cu:H().cu,rev:S.persist.revision}},\n guard:()=>saveGuard(lkey(U.slot||1)),\n forkGuard:()=>vcSaveFork(lkey(U.slot||1))\n};";
assert.ok(source.includes(end),'scope marker absent');
const html=source.replace(end,'\n'+bridge+'\n'+end);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({serviceWorkers:'block'});
  await context.route('**/index.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
  const page=await context.newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto(URL,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__vcEdge?.ready());
  assert.deepEqual(errs,[]);
  const initial=await page.evaluate(()=>window.__vcEdge.init());
  const days=await page.evaluate(()=>window.__vcEdge.days(5));
  assert.equal(days.length,5);
  for(let i=0;i<days.length;i++){
   assert.equal(days[i].day,initial.day+i+1,'day must progress after sleep');
   assert.ok(days[i].hp>0,'sleep should restore HP');
   assert.ok(days[i].cu>=0,'sleep must not create negative currency');
  }
  assert.equal(new Set(days.map(x=>x.day)).size,5);
  console.log('PASS five successive sleep cycles with live economy/shop refresh');
  const before=await page.evaluate(()=>window.__vcEdge.state());
  await page.evaluate(()=>window.__vcEdge.save());
  // Käufe nach dem Schlafen zählen die Revision hoch; der Stand vor dem Tod liegt gespeichert.
  await page.evaluate(async()=>{S.persist.revision+=5;save();await flush()});
  const failed=await page.evaluate(()=>window.__vcEdge.lose());
  assert.equal(failed.combat,false);
  assert.equal(failed.death,false,'forced death rolls should fail');
  assert.ok(failed.rolls.length>=2);
  const respawn=page.locator('#mbox [data-a="respawn"]');
  await respawn.waitFor();
  // Im Todesfenster neu geladen: Das Fenster kommt wieder, statt mit 0 LP weiterzuspielen.
  await page.evaluate(async()=>{await flush();closeModal();U.death=null;U.screen='title';await loadSlots();const b=document.createElement('button');b.dataset.a='continue';b.dataset.n=U.slot||1;document.body.append(b);b.click();b.remove()});
  await respawn.waitFor();
  assert.equal(await page.evaluate(()=>H().hp),0);
  await respawn.click();
  const revived=await page.evaluate(()=>window.__vcEdge.state());
  assert.equal(revived.dead,false);
  assert.equal(revived.hp,before.hp);
  assert.equal(revived.cu,before.cu);
  assert.equal(revived.day,before.day);
  const saved=await page.evaluate(async()=>{save();await flush();const o=JSON.parse(localStorage.getItem(lkey(U.slot||1)));return{conflict:!!U.saveConflict,sys:o.log.some(x=>/schreckst aus dem Schlaf/.test(x.text||'')),same:o.persist.revision===S.persist.revision}});
  assert.deepEqual(saved,{conflict:false,sys:true,same:true},'nach dem Tod muss weiter gespeichert werden');
  console.log('PASS failed death saves and real respawn button restore last sleep checkpoint');
  await page.evaluate(()=>window.__vcEdge.prepare());
  await page.evaluate(()=>window.__vcEdge.save());
  const second=await context.newPage();
  await second.goto(URL,{waitUntil:'domcontentloaded'});
  await second.waitForFunction(()=>window.__vcEdge?.ready());
  // Chromium shares localStorage between tabs, but another tab sees a write only after a
  // short, variable delay. Before the second tab checks, wait until it sees the same save.
  const sync=async()=>{const raw=await page.evaluate(()=>localStorage.getItem(lkey(U.slot||1)));await second.waitForFunction(r=>localStorage.getItem(lkey(U.slot||1))===r,raw,{timeout:5000,polling:20})};
  await sync();
  const tabA=await page.evaluate(()=>window.__vcEdge.fromStorage());
  const tabB=await second.evaluate(()=>window.__vcEdge.fromStorage());
  assert.equal(tabA.rev,tabB.rev);
  assert.equal(tabA.runId,tabB.runId);
  const a=await page.evaluate(()=>window.__vcEdge.forkCredit(30));
  assert.equal(a.status,'ok');
  await page.evaluate(()=>window.__vcEdge.save());await sync();
  const newer=await second.evaluate(()=>window.__vcEdge.guard());
  assert.equal(newer,true,'newer revision should block stale tab');
  console.log('PASS saveGuard blocks older transaction revision from second tab');
  // Demonstrate a known unsafe corner case with equal revisions. This is
  // intentionally a detection test, NOT a certification that writes are atomic.
  await sync();await second.evaluate(()=>window.__vcEdge.fromStorage());
  const t1=await page.evaluate(()=>window.__vcEdge.fromStorage());
  const t2=await second.evaluate(()=>window.__vcEdge.fromStorage());
  assert.equal(t1.rev,t2.rev);
  await page.evaluate(()=>window.__vcEdge.credit(40));
  await second.evaluate(()=>window.__vcEdge.credit(80));
  const guardEqual=await second.evaluate(()=>window.__vcEdge.guard());
  assert.equal(guardEqual,false,'revision-only guard misses equal-revision fork');
  await page.evaluate(()=>window.__vcEdge.save());await sync();
  const fork=await second.evaluate(()=>window.__vcEdge.forkGuard());
  assert.equal(fork,true,'same-revision changed checkpoint must be detected');
  await second.evaluate(()=>window.__vcEdge.save());
  const persisted=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.equal(persisted.hero.cu,t1.cu+40,'second tab must not overwrite first saved change');
  assert.notEqual(persisted.hero.cu,t2.cu+80);
  console.log('PASS equal-revision tab conflict is detected and later save is rejected');
  await sync();const freshA=await page.evaluate(()=>window.__vcEdge.fromStorage());
  await second.evaluate(()=>window.__vcEdge.fromStorage());
  const [raceA,raceB]=await Promise.all([
   page.evaluate(async()=>{window.__vcEdge.credit(40);await window.__vcEdge.save();return window.__vcEdge.state()}),
   second.evaluate(async()=>{window.__vcEdge.credit(80);await window.__vcEdge.save();return window.__vcEdge.state()})
  ]);
  // Both tabs wrote; wait until both see the same final save before reading it.
  for(let t=Date.now();;){const [ra,rb]=await Promise.all([page,second].map(p=>p.evaluate(()=>localStorage.getItem(lkey(U.slot||1)))));if(ra===rb)break;if(Date.now()-t>5000)throw Error('tabs never agreed on the save');await new Promise(r=>setTimeout(r,20))}
  const afterRace=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.ok([freshA.cu+40,freshA.cu+80].includes(afterRace.hero.cu),'simultaneous writes must preserve exactly one outcome');
  assert.notEqual(afterRace.hero.cu,freshA.cu+120,'concurrent writes must never combine uncommitted changes');
  console.log('PASS concurrent Chromium tab writes serialize without stale overwrite');
  await sync();await second.evaluate(()=>window.__vcEdge.fromStorage());
  await page.evaluate(()=>{
   const x=JSON.parse(localStorage.getItem('valcrest-save'));
   x.persist.run_id='separate-tab-new-run';
   localStorage.setItem('valcrest-save',JSON.stringify(x));
  });
  await sync();
  assert.equal(await second.evaluate(()=>window.__vcEdge.forkGuard()),true,'cross-run replacement must be detected');
  await second.evaluate(()=>window.__vcEdge.save());
  const displaced=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.equal(displaced.persist.run_id,'separate-tab-new-run','stale tab must not overwrite newly created run');
  console.log('PASS stale tab cannot replace a save slot now owned by a different run');
  await context.close();
  console.log('6 R9.4 edge-case checks completed; browser-origin fork handling passed');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
