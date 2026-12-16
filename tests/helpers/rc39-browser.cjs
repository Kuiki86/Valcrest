'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
// Optional touch pass. The original Chromium matrix remains the default.
const ipad=process.env.RC39_IPAD==='1';
module.exports=async function run(label,scenario){
 const browser=await (ipad?webkit:chromium).launch({headless:true});
 try{
  const profile=ipad?devices['iPad Pro 11']:{};
  const screens=ipad?[profile.viewport,{width:profile.viewport.height,height:profile.viewport.width}]
    :[{width:390,height:844},{width:820,height:1180}];
  for(const viewport of screens){
   // WebKit on the CPU-only CI runner draws about one frame per second while the
   // ambient pan and dust particles run at iPad pixel density (measured with the
   // diagnosis below: frames=1 per second, element not moving), so Playwright's
   // stability check for a tap never completes. These scenarios test dialogs,
   // touch and rotation, not the ambient animation (covered in Chromium and by
   // story-ambient-strip-browser), so the iPad pass uses the game's own
   // reduced-motion mode.
   const page=await browser.newPage({...profile,viewport,serviceWorkers:'block',...(ipad?{reducedMotion:'reduce'}:{})}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
   // WebKit reports an in-flight update fetch as a page error on reload.
   // Observe the actual response instead of sleeping or ignoring page errors.
   let checked=false;
   page.on('requestfinished',request=>{
    const url=new URL(request.url());
    if(url.pathname==='/index.html'&&url.searchParams.has('vc_update'))checked=true;
   });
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
   // On a failed press, record why the element never became actionable (frames,
   // animations, element movement, media), then rethrow the original error.
   const diagnose=async locator=>{try{const box=[];for(let i=0;i<5;i++){box.push(await locator.boundingBox({timeout:500}).catch(()=>null));await page.waitForTimeout(100)}
    const d=await page.evaluate(()=>new Promise(done=>{let frames=0;const t0=performance.now();const tick=()=>{frames++;if(performance.now()-t0<1000)requestAnimationFrame(tick)};requestAnimationFrame(tick);
     setTimeout(()=>done({frames,visibility:document.visibilityState,focus:document.hasFocus(),busy:!!U.busy,
      animations:document.getAnimations().filter(a=>a.playState==='running').slice(0,12).map(a=>(a.animationName||a.transitionProperty||a.constructor.name)+'@'+(a.effect?.target?.id||a.effect?.target?.className||a.effect?.target?.tagName||'?')),
      media:[...document.querySelectorAll('audio,video')].map(m=>({paused:m.paused,ready:m.readyState,src:String(m.currentSrc||m.src).split('/').pop()})),
      scroll:{y:scrollY,mbox:document.querySelector('#mbox')?.scrollTop}}),1200)}));
    console.error('RC39 DIAGNOSE '+JSON.stringify({viewport:page.viewportSize(),box,...d}))}catch(e){console.error('RC39 DIAGNOSE failed: '+e.message)}};
   const press=async locator=>{try{return await (ipad?locator.tap({timeout:6000}):locator.click({timeout:6000}))}catch(e){await diagnose(locator);throw e}};
   const click=key=>press(page.locator('#mbox [data-a="'+key+'"]').first());
   const reload=async()=>{
    const slot=await page.evaluate(async()=>{save();await flush();return window.slot39});
    await page.waitForFunction(()=>!saving&&!dirty);
    if(ipad&&!checked){
     await page.waitForFunction(()=>document.getElementById('vcUpd')||
      performance.getEntriesByType('resource').some(r=>{
       const u=new URL(r.name);
       return u.pathname==='/index.html'&&u.searchParams.has('vc_update')&&r.responseEnd>0;
      }),undefined,{timeout:15000});
    }
    await page.reload();
    await press(page.locator('[data-a="continue"][data-n="'+slot+'"]').first());
    await page.waitForFunction(()=>U.screen==='game');
   };
   await scenario(page,click,reload,press);
   assert.deepEqual(errors,[]);
   console.log(label,viewport,browser.browserType().name(),browser.version());
   await page.close();
  }
 }finally{await browser.close()}
};
