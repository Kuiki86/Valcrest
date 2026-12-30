'use strict';
// Kampflisten zeigen nur Namen, Erklärungen öffnen sich über den i-Knopf; nichts ragt auf schmalen Handys aus dem Bild;
// der verzierte Rahmen bleibt den Hauptaktionen; höchstens drei Meldungen gleichzeitig.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{for(const width of [320,390]){
  const page=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Aria',gender:'w',origin:'knappe',mature:false,look:1,st:{STR:14,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();const h=H();h.level=8;h.path=0;h.sub=0;h.cu=90000;h.mast=Object.fromEntries(Object.keys(WCL).map(k=>[k,{lvl:4,xp:0}]))});
  const over=()=>page.evaluate(()=>{const w=innerWidth;return[...document.querySelectorAll('#app button,#app .chk,#app .bt-cost,#app p,#modal.on .box *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+1||r.left<-1)&&!e.closest('.bt-stage,.vc-map,[data-scroll-x]')&&getComputedStyle(e.parentElement).overflowX==='visible'}).map(e=>(e.dataset.a||e.className||e.tagName)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,6)});
  for(const v of ['story','map','inv','spells','craft','hero']){await page.evaluate(v=>{U.view=v;render()},v);assert.deepEqual(await over(),[],width+' '+v)}
  // Die Heldenseite wiederholt nicht, was schon in der Kopfzeile steht.
  const held=await page.evaluate(()=>{U.view='hero';U.htab='werte';render();const t=document.querySelector('.hero-lead').innerText;return{t,kopf:document.querySelector('header').innerText,namen:[...document.querySelectorAll('h1,h2,h3')].filter(e=>e.textContent.trim()==='Aria'&&!e.closest('header')).length}});
  assert.match(held.t,/Pfad:/);assert.doesNotMatch(held.t,/Aria|Stufe 8|EP/);assert.match(held.kopf,/Aria/);assert.match(held.kopf,/Stufe 8/);assert.match(held.kopf,/EP/);assert.equal(held.namen,0);
  await page.evaluate(()=>{U.view='story';startCombat([{name:'Hafenschläger',tier:'normal',element:'phys',level:7}]);render()});
  await page.waitForFunction(()=>S.combat&&!U.play&&document.querySelector('.bt-cmd'));
  const log=()=>page.evaluate(()=>JSON.stringify([S.combat.round,S.combat.wmU,S.combat.log.length]));
  await page.locator('.bt-cmd[data-v="atk"]').click();
  const rows=await page.evaluate(()=>[...document.querySelectorAll('.bt-row')].map(r=>({t:r.innerText.replace(/\s+/g,' '),h:r.offsetHeight,i:r.querySelector('[data-a="btInfo"]').getBoundingClientRect().width})));
  assert(rows.length>=4);for(const r of rows){assert(r.t.length<34,'nur der Name: '+r.t);assert(r.h<=64);assert(r.i>=44,'i-Knopf groß genug zum Tippen')}
  assert.deepEqual(await over(),[],width+' Angriff');
  const before=await log();
  for(const el of await page.locator('.bt-row [data-a="btInfo"]').all()){await el.click();const t=await page.locator('#mbox').innerText();assert.match(t,/pro Kampf|pro Runde/);assert(t.length>50);await page.locator('#mbox [data-a="close"]').last().click()}
  assert.equal(await log(),before,'Nachlesen kostet keinen Zug');
  await page.locator('.bt-back').click();await page.locator('.bt-cmd[data-v="tak"]').click();assert.deepEqual(await over(),[],width+' Taktik');
  await page.locator('[data-a="btInfo"][data-v="weg"]').click();assert.match(await page.locator('#mbox').innerText(),/Gelegenheitsangriff/);await page.locator('#mbox [data-a="close"]').last().click();
  const skin=await page.evaluate(()=>{const f=q=>getComputedStyle(document.querySelector(q)).backgroundImage.includes('button_');const a=f('.bt-item'),b=f('.bt-back');U.cmenu='';render();return{a,b,flee:f('.bt-flee'),cmd:f('.bt-cmd')}});
  assert.deepEqual(skin,{a:false,b:false,flee:false,cmd:!await page.evaluate(()=>document.documentElement.dataset.kleid==='fein')});
  assert(await page.evaluate(()=>{for(let i=0;i<8;i++)toast('Meldung '+i);return document.querySelectorAll('#toast>div').length})<=3);
  assert.deepEqual(errors,[]);await page.close()}
  console.log('UI: Kampflisten mit i-Popup, nichts ragt hinaus (320/390 px), klare Knopf-Rangfolge, höchstens drei Meldungen');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
