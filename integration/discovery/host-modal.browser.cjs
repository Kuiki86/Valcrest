'use strict';
// Browser acceptance of native modal mounting with read-only fixture services.
// No deployed authentication, cast, research, GitHub or Save mutation.
const A=require('node:assert/strict');
const {chromium}=require('playwright');
const source=require('../../tests/helpers/game-source.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:385,height:844},{width:1280,height:800}]){
   const context=await browser.newContext({viewport,hasTouch:viewport.width<500,isMobile:viewport.width<500,serviceWorkers:'block'});
   await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await context.route(u=>u.pathname==='/index.html',async route=>{
    const html=source.html(),anchor='U.loading=true;render();',at=html.lastIndexOf(anchor);A.ok(at>=0);
    const hook=`window.__vcDiscoveryTest={calls:0,init(){newGame({name:'Test',gender:'m',origin:'novize',st:Object.fromEntries(ST.map(k=>[k,14])),skills:[],mature:false,look:1});U.busy=false;U.screen='game';U.view='story';closeModal();render()},async open(enabled){const {openDiscoveryHostModal}=await import('/integration/discovery/host-modal.mjs');const row={id:'D1',title:'<img src=x>',intent:'Forschungsversuch',kind:'core',stage:'candidate',stageLabel:'Entdeckung',schoolName:'Arkana',mentorNames:[],questions:[],actions:['classify'],experimental:true};const result=openDiscoveryHostModal({enabled,document,openModal:modal,closeModal,readScreen:async()=>({runId:S.persist.run_id,saveRevision:S.persist.revision,hostReady:false,canCreate:true,schools:[],records:[row]}),execute:async()=>{this.calls++},newId:()=> 'req1'});await result.ready;return result.status},snapshot(){return {revision:S.persist.revision,hero:JSON.stringify(S.hero),calls:this.calls}}};`;
    new (require('node:vm').Script)(hook);
    await route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html.slice(0,at)+hook+html.slice(at)});
   });
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof window.__vcDiscoveryTest?.init==='function');
   await page.evaluate(()=>window.__vcDiscoveryTest.init());
   const before=await page.evaluate(()=>window.__vcDiscoveryTest.snapshot());
   A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.open(false)),'disabled');
   A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.open(true)),'mounted');
   const panel=page.locator('#vc-discovery-panel');
   await panel.getByText('Nur Leseansicht',{exact:false}).waitFor();
   const row=panel.getByRole('button',{name:'<img src=x> · Entdeckung',exact:true});
   if(viewport.width<500)await row.tap();else await row.click();
   A.equal(await panel.locator('img').count(),0);
   A.equal(await panel.getByRole('button',{name:'Einordnen'}).count(),0);
   A.equal(await panel.getByText('Persönlich experimentell freigegeben.').count(),0);
   A.equal(await panel.getByText('Neue Entdeckung').count(),0);
   A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),'layout overflow');
   A.equal(await page.locator('#mbox').getAttribute('aria-labelledby'),'vc-discovery-title');
   await page.keyboard.press('Escape');
   await page.locator('#modal.on').waitFor({state:'hidden'});
   A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.open(true)),'mounted');
   await page.locator('#vc-discovery-panel').getByRole('button',{name:'Schließen',exact:true}).click();
   await page.locator('#modal.on').waitFor({state:'hidden'});
   A.deepEqual(await page.evaluate(()=>window.__vcDiscoveryTest.snapshot()),before);
   A.deepEqual(errors,[]);
   console.log('PASS native Discovery modal, read-only gate, text safety, focus/escape, '+viewport.width+' px');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
