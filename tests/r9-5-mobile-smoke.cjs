'use strict';
// R9.5 mobile smoke: real browser layout and legacy/no-Web-Locks capability check.
// This is NOT a cross-device cloud CAS certification.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
(async()=>{
 for(const [name,engine] of [['Chromium Android emulation',chromium],['WebKit iPhone emulation',webkit]]){
  const browser=await engine.launch({headless:true,args:name.startsWith('Chromium')?['--no-sandbox']:[]});
  try{
   for(const noLocks of [false,true]){
    const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    if(noLocks)await context.addInitScript(()=>{
     try{Object.defineProperty(navigator,'locks',{configurable:true,value:undefined})}catch(_){}
    });
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(URL,{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(1000);
    const check=await page.evaluate(()=>{
     const root=document.documentElement;
     const body=document.body;
     return {title:document.title,bodyWidth:body?.scrollWidth||0,
      viewport:innerWidth,docWidth:root.scrollWidth,
      lockAvailable:!!navigator.locks?.request,hasRoot:!!body,
      scripts:document.scripts.length,
      inventoryAssets:[...document.querySelectorAll('link,script,img')].filter(n=>String(n.src||n.href||'').includes('assets/ui_v2')).length};
    });
    assert.ok(check.hasRoot&&check.scripts>0,'Missing host document/scripts');
    assert.equal(errors.length,0,name+' page errors: '+errors.join('; '));
    if(noLocks)assert.equal(check.lockAvailable,false,'Missing-Web-Locks scenario not applied');
    assert.ok(check.docWidth<=check.viewport+40,
      name+' excessive horizontal document overflow ('+check.docWidth+' vs '+check.viewport+')');
    console.log('PASS '+name+(noLocks?' without Web Locks':'')+' mobile smoke');
    await context.close();
   }
  }finally{await browser.close()}
 }
 console.log('Mobile checks are layout/runtime smoke only; device-cloud CAS is a separate release blocker.');
})().catch(e=>{console.error(e);process.exitCode=1});
