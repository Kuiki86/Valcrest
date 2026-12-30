"use strict";
// Händler: Kategorien als goldene, runde Symbolknöpfe (Name als Beschriftung/Tooltip), Filter funktioniert.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const host=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
const hook=`window.__shopIco={
open(name){dm=()=>{};tutOpen=()=>{};
 newGame({name,gender:'w',origin:'gosse',st:{STR:10,GES:12,KON:12,INT:12,WEI:12,CHA:10},skills:[],mature:false,look:1});
 try{closeModal()}catch(_){}S.loc=Object.keys(DIST).find(d=>DIST[d].shop==='ruestung')||Object.keys(DIST).find(d=>DIST[d].shop);S.day=2;
 if(typeof restDay==='function'&&restDay())S.day++;
 U.vcShopCat='all';modal(name==='admin_dev'?devShopModal():shopModal());return S.loc;
}};`;
const html=host.replace(end,"\n"+hook+end);
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",deviceScaleFactor:2});
  await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
  await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__shopIco?.open==="function");
  // Every material carries a sign, also the ones that festive clothing adds later; only essences share theirs, in their own colour.
  const signs=await page.evaluate(()=>{schEnsure();return Object.keys(MATS).map(k=>[k,ico(k,matCol(k),16)])});
  assert.ok(signs.length>=35);assert.deepEqual(signs.filter(s=>!s[1]).map(s=>s[0]),[],'Materialien ohne Symbol');
  assert.equal(new Set(signs.filter(s=>s[0]!=='ess_bindung').map(s=>s[1])).size,signs.length-1,'gleiches Symbol in gleicher Farbe');
  for(const name of ['Kaufmann','admin_dev']){
   await page.evaluate(n=>window.__shopIco.open(n),name);
   const tabs=page.locator('#mbox .vc-cat');
   await tabs.first().waitFor();
   const n=await tabs.count();assert.ok(n>=2,name+': mindestens „Alle“ und eine Kategorie');
   for(let i=0;i<n;i++){const t=tabs.nth(i);
    assert.equal((await t.innerText()).trim(),'',name+': nur Symbol, kein Text im Knopf');
    assert.ok(await t.locator('svg path').count(),name+': goldenes Symbol');
    assert.ok((await t.getAttribute('aria-label')).length>1);
    const box=await t.boundingBox();assert.ok(box.width>=44&&Math.abs(box.width-box.height)<1,name+': rund, ≥44 px');}
   assert.equal(await page.locator('#mbox .vc-cat.on').getAttribute('aria-label'),'Alle');
   const second=tabs.nth(1),label=await second.getAttribute('aria-label');
   await second.click();
   await page.locator('#mbox .vc-cat.on').filter({hasNot:page.locator('text=Alle')}).first().waitFor();
   assert.equal(await page.locator('#mbox .vc-cat.on').getAttribute('aria-label'),label);
   assert.equal((await page.locator('#mbox .vc-cat-label').innerText()).trim(),label,'Name der gewählten Kategorie steht darunter');
   if(name!=='admin_dev'){
    // Materialien: eigener Punkt, nicht unter den anderen Kategorien.
    const matTab=page.locator('#mbox .vc-cat[aria-label="Materialien"]');assert.equal(await matTab.count(),1,'Materialien-Tab vorhanden');
    assert.equal(await page.locator('#mbox [data-kind="buyMat"]').count(),0,'keine Materialien unter anderer Kategorie');
    await page.locator('#mbox .vc-cat[aria-label="Alle"]').click();await page.locator('#mbox .vc-cat.on[aria-label="Alle"]').waitFor();
    assert.equal(await page.locator('#mbox [data-kind="buyMat"]').count(),0,'auch nicht unter „Alle“');
    await matTab.click();await page.locator('#mbox .vc-cat.on[aria-label="Materialien"]').waitFor();
    assert.ok(await page.locator('#mbox [data-kind="buyMat"]').count()>0,'Materialien im eigenen Tab');
    assert.equal(await page.locator('#mbox .vc-shop-item').count(),0,'keine Waren im Materialien-Tab');
    assert.equal(await page.locator('#mbox [data-a="vcShopSort"]').count(),0,'kein Sortierknopf bei Materialien');
   }
   if(process.env.SHOT&&name!=='admin_dev')await page.locator('#mbox').screenshot({path:process.env.SHOT});
  }
  // im feinen Kleid ist die Liste offen, ohne Kartenrand
  const fein=await page.evaluate(()=>document.documentElement.dataset.kleid==='fein');
  // Preise bleiben in ihrer Karte, auch neben langem Text (Enthüllungszauber im Arkanum).
  for(const width of [320,360,412]){
   await page.setViewportSize({width,height:844});
   const preise=await page.evaluate(()=>{S.combat=null;S.loc='arkanum';U.vcShopCategory='Alle';modal(shopModal());return [...document.querySelectorAll('#mbox .opt>.chk')].map(c=>{const k=c.parentElement.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(c);return[c.parentElement.dataset.kind||'',Math.round(k.right-r.getBoundingClientRect().right)]})});
   assert.ok(preise.some(x=>x[0]==='learnUtil'),'Enthüllungszauber geprüft');
   assert.deepEqual(preise.filter(x=>x[1]<(fein?3:8)),[],width+' px: Preis ragt an den Kartenrand');
  }
  assert.deepEqual(errors,[]);
  console.log("PASS chromium 390x844 Händler-Kategorien als goldene Symbolknöpfe (Händler und Testhändler)");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
