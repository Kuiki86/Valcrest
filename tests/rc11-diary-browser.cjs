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
    tutOpen=()=>{};const real=dm;dm=()=>{};
    newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,
     st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});
    dm=real;closeModal();
    const item=makeItem('IX-C12');item.uid='testdiary';item.placed=true;
    S.inv.items.push(item);
    S.npcs.Testfigur={rel:0};S.talk={n:'Testfigur'};
    dmSample=async()=>({j:{narration:'Testgespräch <b>nur Text</b>',options:[]}});
    modal(vcOwnedItemModal(item));
    return U.slot||1;
   });
   const click=key=>page.locator('#mbox [data-a="'+key+'"]').first().click({timeout:6000});
   await click('rc11RecordToggle');
   const rollback=await page.evaluate(()=>{
    const result=tx('diary-rollback',{},()=>{
     rc11RecordConversation({kind:'talk',_eid:'rollback'},{talk:'Testfigur',text:'Rollback'});
     if(rc11DiaryEntries('testdiary').length===1)throw Error('rollback-test');
    });
    return [result.status,result.error,rc11DiaryEntries('testdiary').length];
   });
   assert.deepEqual(rollback,['rollback','rollback-test',0]);
   const recorded=await page.evaluate(async()=>{
    await dm({kind:'free',text:'Testfrage',say:'Testfrage'});
    const it=rc11DiaryItem('testdiary');
    modal(vcOwnedItemModal(it));
    return rc11DiaryEntries(it.uid);
   });
   assert.equal(recorded.length,1);assert.equal(recorded[0].npc,'Testfigur');
   const evidence=await page.evaluate(()=>JSON.stringify(S.srt?.ev));
   await click('rc11RecordRead');
   assert.match(await page.locator('#mbox').innerText(),/<b>nur Text<\/b>/);
   await click('rc11EvidencePin');
   assert.equal(await page.evaluate(()=>JSON.stringify(S.srt?.ev)),evidence);
   await page.evaluate(()=>flush());await page.waitForFunction(()=>!saving&&!dirty);
   await page.reload();
   await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();
   await page.waitForFunction(()=>U.screen==='game');
   assert.deepEqual(await page.evaluate(()=>rc11DiaryEntries('testdiary')),recorded);
   assert.match(await page.evaluate(()=>chronikModal()),/Eigene Gesprächsbelege/);
   await page.evaluate(()=>rc11DiaryRead('testdiary'));
   await click('rc11EvidencePin');
   assert.equal(await page.evaluate(()=>rc11DiaryPins().length),0);
   await click('rc11EvidencePin');
   await page.evaluate(()=>{
    S.inv.items=S.inv.items.filter(it=>it.uid!=='testdiary');
    modal(chronikModal());
   });
   await page.locator('#mbox details').filter({hasText:'Testfigur'}).locator('summary').click({timeout:6000});
   await click('rc11Unpin');
   assert.equal(await page.evaluate(()=>rc11DiaryPins().length),0);
   assert.deepEqual(errors,[]);
   console.log('C12 Gespräch, Beweisbrett und Neuladen bestanden',viewport);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
