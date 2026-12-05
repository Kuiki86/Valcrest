'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const URL='http://127.0.0.1:8765/index.html',end='\n}\n\n</script>\n</body>\n</html>';
const bridge="window.__vcEdge={\n ready:()=>!U.loading,\n init:()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'EdgeTest',gender:'m',origin:'gosse',st:{STR:10,GES:14,KON:12,INT:10,WEI:12,CHA:13},skills:[],mature:false,look:1});\n S.loc='gosse';S.safe=true;S.min=600;H().cu=10000;S.shops={};U.screen='game';render();return {day:S.day,cu:H().cu};},\n state:()=>({day:S.day,cu:H().cu,hp:H().hp,maxHp:maxHp(),lastSleep:!!S.lastSleep,revision:S.persist?.revision,runId:S.persist?.run_id,shops:Object.keys(S.shops).length,dead:!!U.death}),\n days:(n)=>{const a=[];for(let i=0;i<n;i++){shopStock('messing');sleep();a.push({day:S.day,cu:H().cu,shops:Object.keys(S.shops).length,min:S.min,hp:H().hp});}render();return a;},\n lose:()=>{S.loc='gosse';S.safe=true;S.min=600;startCombat([{name:'Gefahr',level:1,tier:'normal'}]);const r=Math.random;Math.random=()=>0;\n H().hp=0;endCheck();Math.random=r;return {combat:!!S.combat,death:U.death?.ok,rolls:U.death?.rolls,cu:H().cu};},\n prepare:()=>{S.loc='gosse';S.safe=true;S.min=600;H().cu=10000;S.shops={};U.death=null;closeModal();render();save();return S.persist?.revision;},\n save:async()=>{save();await flush();return localStorage.getItem(lkey(U.slot||1))},\n fromStorage:()=>{const t=localStorage.getItem(lkey(U.slot||1));if(!t)throw Error('missing save');S=JSON.parse(t);migrate();U.screen='game';render();return {cu:H().cu,rev:S.persist.revision,runId:S.persist.run_id};},\n credit:(n)=>{H().cu+=n;return {cu:H().cu,rev:S.persist.revision}},\n forkCredit:(n)=>{const p=tx('edge-'+n,{n},()=>{H().cu+=n});save();return {status:p.status,cu:H().cu,rev:S.persist.revision}},\n guard:()=>saveGuard(lkey(U.slot||1))\n};";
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
  assert.equal(guardEqual,false,'same revision is not currently guarded');
  await page.evaluate(()=>window.__vcEdge.save());
  await second.evaluate(()=>window.__vcEdge.save());
  const persisted=JSON.parse(await page.evaluate(()=>localStorage.getItem('valcrest-save')));
  assert.equal(persisted.hero.cu,t2.cu+80);
  assert.notEqual(persisted.hero.cu,t1.cu+40);
  console.log('KNOWN LIMITATION same-revision cross-tab save can overwrite another tab; release blocker');
  await context.close();
  console.log('3 R9.4 edge-case checks completed, one confirmed unresolved race');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
