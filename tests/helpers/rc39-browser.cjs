'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
module.exports=async function run(label,scenario){
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:390,height:844},{width:820,height:1180}]){
   const page=await browser.newPage({viewport,serviceWorkers:'block'}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.evaluate(()=>{
    tutOpen=()=>{};window.actualDM=dm;dm=()=>{};
    newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,
     st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});
    closeModal();S.loc='gosse';
    dm=window.actualDM;
    window.give=id=>{const it=makeItem('IX-'+id);it.uid=id;it.placed=true;S.inv.items.push(it);return it};
    window.slot39=U.slot||1;
   });
   const click=key=>page.locator('#mbox [data-a="'+key+'"]').first().click({timeout:6000});
   const reload=async()=>{
    const slot=await page.evaluate(async()=>{save();await flush();return window.slot39});
    await page.waitForFunction(()=>!saving&&!dirty);
    await page.reload();
    await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click({timeout:6000});
    await page.waitForFunction(()=>U.screen==='game');
   };
   await scenario(page,click,reload);
   assert.deepEqual(errors,[]);
   console.log(label,viewport);
   await page.close();
  }
 }finally{await browser.close()}
};
