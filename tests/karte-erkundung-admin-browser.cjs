'use strict';
// Author 22./23.12.2026: the redrawn city map (Stadtkarte) stays a preview for admin_dev only. Everyone keeps the district map and the list of known places.
const assert=require('node:assert/strict');
const pw=require('playwright');
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   const look=heroName=>page.evaluate(n=>{
    tutOpen=()=>{};dm=()=>{};
    newGame({name:n,gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();
    U.view='map';render();
    const t=document.body.innerText;
    return {exploration:!!document.querySelector('[data-geo-panel]'),known:t.includes('Bekannte Orte'),districts:document.querySelectorAll('[data-a="mapD"],[data-a="dist"],svg [data-d]').length,admin:devIsHero()};
   },heroName);
   const player=await look('Spielerin');
   assert.equal(player.admin,false);
   assert.equal(player.exploration,false,name+': exploration map hidden for players');
   assert.equal(player.known,true,name+': list of known places stays');
   const admin=await look('admin_dev');
   assert.equal(admin.admin,true);
   assert.equal(admin.exploration,true,name+': admin_dev still sees the exploration map');
   // Names follow the language setting; search, card, layers and zoom work without touching the save.
   await page.waitForSelector('[data-geo-place]',{state:'attached'});
   // Compare only what the map could touch; the host itself adds log entries while rendering.
   const saved=()=>page.evaluate(()=>JSON.stringify([S.loc,S.min,S.day,S.scene,S.mapDiscovery,S.locationKnowledge,S.inv.items.length]));
   const before=await saved();
   const find=async q=>{await page.fill('[data-vk-find]',q);await page.locator('[data-vk-go]').first().click();return page.locator('.vk-card strong').innerText()};
   assert.equal(await find('Lumpen'),'Lumpenmarkt');
   await page.evaluate(()=>{localStorage.setItem('valcrest.dmLang','en');render()});
   await page.waitForFunction(()=>document.querySelector('.vk-card strong')?.textContent==='Rag Market');
   assert.equal(await find('Hospital der Kirche'),'Hospital of the Twelve','old German names still lead to the place');
   await page.evaluate(()=>{localStorage.setItem('valcrest.dmLang','de');render()});
   await page.locator('[data-vk="layer"][data-v="1"]').click();
   await page.waitForFunction(()=>document.querySelector('.vk-view.deep .vk-tunnel path'));
   await page.locator('[data-vk="layer"][data-v="0"]').click();
   await page.locator('[data-vk="in"]').click();
   await page.waitForFunction(()=>ValcrestCityMap.state.k>1.5);
   assert.equal(await saved(),before,name+': the map never writes the save');
   assert.deepEqual(errors,[]);
   console.log(name+': Stadtkarte nur für admin_dev, Namen in Deutsch und Englisch');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
