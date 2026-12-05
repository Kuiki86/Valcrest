'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const URL='http://127.0.0.1:8765/index.html',end='\n}\n\n</script>\n</body>\n</html>';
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
  const failed=await page.evaluate(()=>window.__vcEdge.lose());
  assert.equal(failed.combat,false);
  assert.equal(failed.death,false,'forced death rolls should fail');
  assert.ok(failed.rolls.length>=2);
  const respawn=page.locator('#mbox [data-a="respawn"]');
  await respawn.waitFor();
  await respawn.click();
  const revived=await page.evaluate(()=>window.__vcEdge.state());
  assert.equal(revived.dead,false);
  assert.equal(revived.hp,before.hp);
  assert.equal(revived.cu,before.cu);
  assert.equal(revived.day,before.day);
  console.log('PASS failed death saves and real respawn button restore last sleep checkpoint');
  await page.evaluate(()=>window.__vcEdge.prepare());
  await page.evaluate(()=>window.__vcEdge.save());
  const second=await context.newPage();
  await second.goto(URL,{waitUntil:'domcontentloaded'});
  await second.waitForFunction(()=>window.__vcEdge?.ready());
  const tabA=await page.evaluate(()=>window.__vcEdge.fromStorage());
  const tabB=await second.evaluate(()=>window.__vcEdge.fromStorage());
  assert.equal(tabA.rev,tabB.rev);
  assert.equal(tabA.runId,tabB.runId);
  const a=await page.evaluate(()=>window.__vcEdge.forkCredit(30));
  assert.equal(a.status,'ok');
  await page.evaluate(()=>window.__vcEdge.save());
  const newer=await second.evaluate(()=>window.__vcEdge.guard());
  assert.equal(newer,true,'newer revision should block stale tab');
  console.log('PASS saveGuard blocks older transaction revision from second tab');
  // Demonstrate a known unsafe corner case with equal revisions. This is
  // intentionally a detection test, NOT a certification that writes are atomic.
  await second.evaluate(()=>window.__vcEdge.fromStorage());
  const t1=await page.evaluate(()=>window.__vcEdge.fromStorage());
  const t2=await second.evaluate(()=>window.__vcEdge.fromStorage());
  assert.equal(t1.rev,t2.rev);
  await page.evaluate(()=>window.__vcEdge.credit(40));
  await second.evaluate(()=>window.__vcEdge.credit(80));
  const guardEqual=await second.evaluate(()=>window.__vcEdge.guard());
  assert.equal(guardEqual,false,'revision-only guard misses equal-revision fork');
  await page.evaluate(()=>window.__vcEdge.save());
  const fork=await second.evaluate(()=>window.__vcEdge.forkGuard());
  assert.equal(fork,true,'same-revision changed checkpoint must be detected');
  await second.evaluate(()=>window.__vcEdge.save());
  const persisted=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.equal(persisted.hero.cu,t1.cu+40,'second tab must not overwrite first saved change');
  assert.notEqual(persisted.hero.cu,t2.cu+80);
  console.log('PASS equal-revision tab conflict is detected and later save is rejected');
  const freshA=await page.evaluate(()=>window.__vcEdge.fromStorage());
  await second.evaluate(()=>window.__vcEdge.fromStorage());
  const [raceA,raceB]=await Promise.all([
   page.evaluate(async()=>{window.__vcEdge.credit(40);await window.__vcEdge.save();return window.__vcEdge.state()}),
   second.evaluate(async()=>{window.__vcEdge.credit(80);await window.__vcEdge.save();return window.__vcEdge.state()})
  ]);
  const afterRace=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.ok([freshA.cu+40,freshA.cu+80].includes(afterRace.hero.cu),'simultaneous writes must preserve exactly one outcome');
  assert.notEqual(afterRace.hero.cu,freshA.cu+120,'concurrent writes must never combine uncommitted changes');
  console.log('PASS concurrent Chromium tab writes serialize without stale overwrite');
  await second.evaluate(()=>window.__vcEdge.fromStorage());
  await page.evaluate(()=>{
   const x=JSON.parse(localStorage.getItem('valcrest-save'));
   x.persist.run_id='separate-tab-new-run';
   localStorage.setItem('valcrest-save',JSON.stringify(x));
  });
  assert.equal(await second.evaluate(()=>window.__vcEdge.forkGuard()),true,'cross-run replacement must be detected');
  await second.evaluate(()=>window.__vcEdge.save());
  const displaced=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.equal(displaced.persist.run_id,'separate-tab-new-run','stale tab must not overwrite newly created run');
  console.log('PASS stale tab cannot replace a save slot now owned by a different run');
  await context.close();
  console.log('6 R9.4 edge-case checks completed; browser-origin fork handling passed');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
