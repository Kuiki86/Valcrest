'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:390,height:844},{width:820,height:1180}]){
   const page=await browser.newPage({viewport,serviceWorkers:'block'}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto('http://127.0.0.1:8765/index.html');
   const slot=await page.evaluate(()=>{
    tutOpen=()=>{};window.actualDM=dm;dm=()=>{};
    newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,
     st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});
    closeModal();S.loc='gosse';
    const item=makeItem('IX-H07');item.uid='thread';item.placed=true;
    S.inv.items.push(item);H().mana=5;
    modal(vcOwnedItemModal(item));
    return U.slot||1;
   });
   await page.locator('[data-a="rc11RouteStart"]').first().click({timeout:6000});
   assert.equal(await page.evaluate(()=>H().mana),3);
   await page.evaluate(()=>{closeModal();U.view='map';render();ValcrestCityMap.district('hafen')});
   await page.locator('.vk-area [data-a="go"][data-d="hafen"]').click({timeout:6000});
   const result=await page.evaluate(async()=>{
    const base=chkBonus('Überleben','WEI',false).bonus;
    dm=window.actualDM;
    dmSample=async()=>({j:{narration:'Der Rückweg liegt vor dir.',check:{skill:'Überleben',dc:12},options:[]}});
    await dm({kind:'free',text:'Ich suche den Rückweg.'});
    const diff=chkBonus('Überleben','WEI',false,S.pending.context).bonus-base;
    S.pending=null;S.combat={};
    const flee=consume=>chkBonus('Akrobatik','GES',consume,'rc11-route-flee').bonus;
    const normal=chkBonus('Akrobatik','GES',false).bonus;
    S.combat.duel=true;const duel=flee(true)-normal;S.combat.duel=false;
    const day=[flee(false),flee(false),flee(true),flee(true)].map(v=>v-normal);
    S.day++;const tomorrow=flee(true)-normal;
    S.combat=null;save();
    return {diff,day,tomorrow,duel};
   });
   assert.deepEqual(result,{diff:2,day:[2,2,2,0],tomorrow:2,duel:0});
   await page.evaluate(()=>flush());await page.waitForFunction(()=>!saving&&!dirty);
   await page.reload();
   await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();
   await page.waitForFunction(()=>U.screen==='game');
   assert.deepEqual(await page.evaluate(()=>rc11RoutePath('thread')),['gosse','hafen']);
   assert.equal(await page.evaluate(()=>S.rc11Narrative.routeFleeDay===S.day),true);
   assert.deepEqual(errors,[]);
   console.log('H07 Rückweg, Fluchtbonus und Neuladen bestanden',viewport);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
