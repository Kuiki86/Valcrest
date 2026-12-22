'use strict';
// Author 22.12.2026: the incomplete exploration map ("Erkundungskarte", V2.22) is shown to
// admin_dev only. Everyone keeps the district map and the list of known places.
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
    return {exploration:t.includes('Erkundungskarte')||!!document.querySelector('[data-geo-pick]'),known:t.includes('Bekannte Orte'),districts:document.querySelectorAll('[data-a="mapD"],[data-a="dist"],svg [data-d]').length,admin:devIsHero()};
   },heroName);
   const player=await look('Spielerin');
   assert.equal(player.admin,false);
   assert.equal(player.exploration,false,name+': exploration map hidden for players');
   assert.equal(player.known,true,name+': list of known places stays');
   const admin=await look('admin_dev');
   assert.equal(admin.admin,true);
   assert.equal(admin.exploration,true,name+': admin_dev still sees the exploration map');
   assert.deepEqual(errors,[]);
   console.log(name+': Erkundungskarte nur für admin_dev');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
