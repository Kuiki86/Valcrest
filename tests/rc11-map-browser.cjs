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
    const item=makeItem('IX-H04');item.uid='needle';item.placed=true;
    S.inv.items.push(item);
    S.scene={loc:S.loc,ort:'Lager'};
    const action={say:'Ich untersuche die rote Tür.'};
    dmDoorRecord(dmWorldChestTarget(action),action,'verschlossen');
    U.view='map';render();ValcrestCityMap.district('hafen');
    return U.slot||1;
   });
   await page.locator('.vk-area [data-a="go"][data-d="hafen"]').click({timeout:6000});
   await page.evaluate(()=>modal(vcOwnedItemModal(S.inv.items.find(it=>it.uid==='needle'))));
   await page.locator('[data-a="rc11MapCopy"]').first().click({timeout:6000});
   const copy=await page.evaluate(()=>S.rc11Narrative.maps.needle);
   assert.deepEqual(copy.places,['gosse','hafen']);
   assert.equal(copy.doors.length,1);
   await page.evaluate(async()=>{
    S.worldDoors[0].status='offen';
    dm=window.actualDM;
    dmSample=async()=>({j:{narration:'Der Weg führt weiter.',loc:'gosse',options:[]}});
    await dm({kind:'free',text:'Ich bleibe hier.',say:'Ich bleibe hier.'});
   });
   assert.equal(await page.evaluate(()=>S.loc),'hafen');
   await page.evaluate(()=>dm({kind:'travel',text:'Ich gehe in die Gosse.',say:'Ich gehe in die Gosse.'}));
   assert.equal(await page.evaluate(()=>S.loc),'gosse');
   assert.equal(await page.evaluate(()=>S.log.filter(e=>e.text?.startsWith('Die Karte zeigt einen bereits erkundeten Ort:')).length),1);
   await page.evaluate(()=>flush());await page.waitForFunction(()=>!saving&&!dirty);
   await page.reload();
   await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();
   await page.waitForFunction(()=>U.screen==='game');
   assert.deepEqual(await page.evaluate(()=>S.rc11Narrative.maps.needle),copy);
   assert.equal(copy.doors[0].status,'verschlossen');
   assert.deepEqual(errors,[]);
   console.log('H04 Reise, Rückkehr und gespeicherter Türzustand bestanden',viewport);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
